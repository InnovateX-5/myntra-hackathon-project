import { formatPrice, getOutfitTotal, getProduct, type OutfitSelection, type Product, type Slot } from "@/lib/stylefit-data";
import {
  alternatives, generate, lookItems, paletteGroups, slotLabels, styleNames,
  type Look, type Preferences, type StyleOccasion,
} from "@/lib/stylist";

export const chatPrompts = [
  "Make this outfit more expensive-looking", "Replace the jeans with black baggy jeans", "Give me a Korean streetwear look",
  "Make it more minimal", "Suggest something under ₹2,000", "I don't like bright colours",
  "Suggest shoes that match these jeans", "Make this outfit suitable for winter", "Give me a better outfit for college",
];

export interface ChatResult {
  reply: string;
  prefs: Preferences;
  looks: Look[];
  /** Index of the look that was edited, when only one piece changed. */
  edited?: number;
}

const slotWords: Array<[RegExp, Slot]> = [
  [/\b(jeans|trousers?|pants|skirt|shorts|cargos?|chinos|joggers|bottoms?)\b/, "bottom"],
  [/\b(shoes?|sneakers?|boots?|heels?|loafers?|sandals?|footwear)\b/, "footwear"],
  [/\bwatch\b/, "watch"],
  [/\b(chain|necklace|earrings?|rings?|bracelet|jewellery|jewelry|accessor(y|ies))\b/, "jewellery"],
  [/\b(bag|backpack|tote|handbag)\b/, "bag"],
  [/\b(jacket|blazer|coat|layer)\b/, "layer"],
  [/\b(dress|kurti|kurta|co-?ord)\b/, "onepiece"],
  [/\b(t-?shirt|tee|shirt|top|hoodie|sweatshirt|polo)\b/, "top"],
];
const occasionWords: Array<[RegExp, StyleOccasion]> = [
  [/farewell/, "College Farewell"], [/college|campus/, "College"], [/interview/, "Interview"], [/meeting/, "Business Meeting"],
  [/office|work\b/, "Office"], [/birthday/, "Birthday"], [/date/, "Date Night"], [/wedding|shaadi/, "Wedding"], [/club/, "Clubbing"],
  [/party/, "Party"], [/festival|diwali|holi|navratri|pooja/, "Festival"], [/travel|trip|flight/, "Travel"], [/vacation|holiday|beach/, "Vacation"],
  [/gym|workout|training/, "Gym"], [/family|function/, "Family Function"], [/daily|everyday/, "Daily Wear"],
];
const colourWords = ["black", "white", "grey", "navy", "blue", "teal", "green", "olive", "beige", "brown", "burgundy", "maroon", "red", "orange", "mustard", "pink", "purple", "gold", "silver"];
const itemWords = ["jeans", "trouser", "skirt", "shorts", "cargo", "jogger", "sneaker", "boot", "heel", "loafer", "sandal", "hoodie", "shirt", "tee", "polo", "chain", "earring", "ring", "bracelet", "necklace", "backpack", "tote", "dress", "kurti", "blazer", "jacket", "sunglasses", "belt", "cap", "perfume", "wallet"];

const describes = (product: Product, word: string) => {
  const text = `${product.name} ${product.subcategory} ${product.tags.join(" ")}`.toLowerCase();
  if (word === "tee") return /\btee\b|t-shirt/.test(text);
  if (word === "shirt") return /(?<!t-)shirt/.test(text);
  if (word === "ring") return /\brings?\b/.test(text);
  return text.includes(word);
};

function swap(slot: Slot, q: string, prefs: Preferences, look: Look): { selection: OutfitSelection; reply: string } | undefined {
  const colour = colourWords.find((c) => new RegExp(`\\b${c}\\b`).test(q));
  const item = itemWords.find((w) => new RegExp(`\\b${w}`).test(q.split(/match|go(?:es)? with/)[0] ?? q));
  const style = ["baggy", "wide", "slim", "straight", "skinny", "oversized"].find((w) => q.includes(w));
  // A named item may live in another slot (sunglasses and perfume are extras).
  const targetSlot: Slot = item && ["sunglasses", "belt", "cap", "perfume", "wallet"].includes(item) ? "extra" : slot;
  const open: Preferences = { ...prefs, jeans: "Any", shoe: "Any", silhouette: "Any", disliked: prefs.disliked.filter((c) => c !== colour) };
  const pool = alternatives(targetSlot, look.selection, open, look.direction);
  const wanted: Array<[string, (p: Product) => boolean]> = [];
  // Colour and cut matter most; the exact garment name gives way first.
  if (colour) wanted.push([colour, (p) => p.colours[0] === colour]);
  if (style) wanted.push([style, (p) => describes(p, style)]);
  if (item) wanted.push([item, (p) => describes(p, item)]);
  let list = pool;
  const missing: string[] = [];
  for (const [label, test] of wanted) {
    const next = list.filter(test);
    if (next.length) list = next;
    else missing.push(label);
  }
  // Alternatives leave out the piece already worn, so check whether it is the best answer.
  const worn = getProduct(look.selection[targetSlot]);
  if (worn && missing.length && (colour || style) && (!colour || worn.colours[0] === colour) && (!style || describes(worn, style))) {
    return { selection: look.selection, reply: `You're already wearing the closest match I have: ${worn.name} by ${worn.brand} (${formatPrice(worn.price)}).` };
  }
  const budget = prefs.budgetMax;
  const current = getProduct(look.selection[targetSlot])?.price ?? 0;
  const rest = getOutfitTotal(look.selection) - current;
  const affordable = budget ? list.filter((p) => rest + p.price <= budget) : list;
  const pick = (affordable.length ? affordable : list)[0];
  if (!pick) return undefined;
  const selection: OutfitSelection = { ...look.selection, [targetSlot]: pick.id };
  if (targetSlot === "onepiece") { delete selection.top; delete selection.bottom; }
  if ((targetSlot === "top" || targetSlot === "bottom") && selection.onepiece) delete selection.onepiece;
  const caveat = missing.length ? ` I couldn't find ${missing.join(" or ")} in stock for you, so this is the closest option.` : "";
  const over = budget && getOutfitTotal(selection) > budget ? ` That takes the look over your ${formatPrice(budget)} budget.` : "";
  return { selection, reply: `Swapped in ${pick.name} by ${pick.brand} (${formatPrice(pick.price)}). The look is now ${formatPrice(getOutfitTotal(selection))}; everything else is unchanged.${caveat}${over}` };
}

/** Rule-based understanding of a shopper's message. Works with no external service. */
export function respond(message: string, prefs: Preferences, looks: Look[], active: number): ChatResult {
  const q = message.toLowerCase().replace(/[’]/g, "'");
  const next: Preferences = { ...prefs };
  const notes: string[] = [];
  const negative = /don'?t|do not|\bno\b|without|dislike|hate|avoid/.test(q);
  // "shoes that match these jeans" is a request for shoes, not jeans.
  const subject = q.split(/match|go(?:es)? with/)[0] ?? q;
  const slot = slotWords.find(([pattern]) => pattern.test(subject))?.[1] ?? slotWords.find(([pattern]) => pattern.test(q))?.[1];
  const current = looks[active] ?? looks[0];

  const wantsSwap = slot && current && !negative && /replace|change|swap|switch|different|another|instead|match|go(es)? with|suggest (some )?(shoes|sneakers|a watch|a bag|jewellery)/.test(q);
  if (wantsSwap) {
    const result = swap(slot, q, prefs, current);
    if (result) {
      const index = looks.indexOf(current);
      return { reply: result.reply, prefs, looks: looks.map((look, i) => (i === index ? { ...look, selection: result.selection } : look)), edited: index };
    }
    return { reply: `I couldn't find another ${slotLabels[slot].toLowerCase()} that fits your preferences. Try allowing more colours.`, prefs, looks };
  }

  const amount = /(?:under|below|within|less than|budget(?: of)?|₹|rs\.?)\s*(?:₹|rs\.?)?\s*([\d,]+)\s*(k)?/.exec(q);
  if (amount?.[1]) {
    next.budgetMax = Number(amount[1].replaceAll(",", "")) * (amount[2] ? 1000 : 1);
    next.budgetMin = 0;
    notes.push(`total within ${formatPrice(next.budgetMax)}`);
  } else if (/cheaper|less expensive|affordable/.test(q) && current) {
    next.budgetMax = Math.max(500, Math.round(getOutfitTotal(current.selection) * 0.75));
    next.budgetMin = 0;
    notes.push(`a lower total, within ${formatPrice(next.budgetMax)}`);
  } else if (/expensive|premium|luxur|classy|rich|elegant/.test(q)) {
    next.styles = ["Quiet Luxury", "Old Money"];
    next.palettes = ["Neutrals"];
    next.budgetMin = 0;
    next.budgetMax = 0;
    notes.push("a polished, quiet-luxury direction in neutrals");
  }

  const wanted = styleNames.filter((style) => q.includes(style.toLowerCase().replace("minimalist", "minimal").replace(" fashion", "")));
  if (wanted.length && !/expensive|premium/.test(q)) {
    next.styles = [...wanted];
    if (wanted.includes("Minimalist")) next.palettes = ["Neutrals"];
    notes.push(`${wanted.join(" + ")} style`);
  }

  const occasion = occasionWords.find(([pattern]) => pattern.test(q))?.[1];
  if (occasion) { next.occasion = occasion; notes.push(`${occasion.toLowerCase()} as the occasion`); }

  const groups = Object.keys(paletteGroups).filter((name) => q.includes(name.toLowerCase().replace(/s$| tones/, "")));
  const named = colourWords.filter((c) => new RegExp(`\\b${c}\\b`).test(q));
  if (negative && (named.length || groups.length)) {
    const banned = [...named, ...groups.flatMap((group) => paletteGroups[group] ?? [])];
    next.disliked = [...new Set([...prefs.disliked, ...banned])];
    next.liked = prefs.liked.filter((c) => !banned.includes(c));
    next.palettes = prefs.palettes.filter((p) => !groups.includes(p));
    notes.push(`no ${[...named, ...groups.map((g) => g.toLowerCase())].join(", ")}`);
  } else {
    if (named.length) { next.liked = named; next.disliked = prefs.disliked.filter((c) => !named.includes(c)); notes.push(`${named.join(", ")} pieces first`); }
    if (groups.length) { next.palettes = groups; notes.push(groups.join(", ").toLowerCase()); }
  }
  if (/monochrome|one colou?r/.test(q)) { next.palettes = ["Monochrome"]; notes.push("a monochrome palette"); }

  if (/winter|cold|chilly/.test(q)) { next.season = "Winter"; next.layering = "Auto"; notes.push("warm layers for winter"); }
  if (/summer|hot weather|humid/.test(q)) { next.season = "Summer"; next.layering = "No layers"; notes.push("light pieces for summer"); }
  if (/loose|baggy|oversized|relaxed/.test(q)) { next.silhouette = "Loose"; notes.push("a looser fit"); }
  if (/fitted|skinny|slim/.test(q)) { next.silhouette = "Fitted"; notes.push("a closer fit"); }
  if (/\bfor (men|him|a man|guys?)\b|menswear/.test(q)) { next.gender = "Male"; notes.push("menswear"); }
  if (/\bfor (women|her|a woman|girls?)\b|womenswear/.test(q)) { next.gender = "Female"; notes.push("womenswear"); }

  if (!notes.length && !/outfit|look|wear|suggest|something|better|new|again/.test(q)) {
    return { reply: "I can change the occasion, style, colours, budget, season or fit, or swap one piece. Try “replace the shoes with white sneakers” or “office look under ₹5,000”.", prefs, looks };
  }
  let made = generate(next);
  if (!made.looks.length && next.budgetMax && !amount) {
    // Keep the new request and drop the earlier budget, saying so, instead of dead-ending.
    notes.push(`lifted your ${formatPrice(next.budgetMax)} budget, which was too tight for this`);
    next.budgetMin = 0;
    next.budgetMax = 0;
    made = generate(next);
  }
  if (!made.looks.length) return { reply: made.message, prefs, looks };
  const first = made.looks[0];
  const names = first ? lookItems(first.selection).map((i) => i.product.name).slice(0, 4).join(", ") : "";
  const lead = notes.length ? `Done: ${notes.join("; ")}.` : "Here is a fresh set.";
  return { reply: `${lead} My top pick is ${names}, ${formatPrice(first ? getOutfitTotal(first.selection) : 0)} in total.`, prefs: next, looks: made.looks };
}
