import {
  formatPrice, getOutfitTotal, getProduct, products, sizes,
  type Occasion, type OutfitSelection, type Product, type ProductSize, type Slot,
} from "@/lib/stylefit-data";

export const styleNames = ["Streetwear", "Old Money", "Quiet Luxury", "Minimalist", "Casual", "Smart Casual", "Formal", "Korean Fashion", "Y2K", "Vintage", "Sporty", "Athleisure", "Preppy", "Indie", "Grunge", "Luxury Fashion", "Business Casual"] as const;

interface OccasionRule { base: Occasion; styles: string[]; ethnic?: boolean; strict?: "sport" | "office" }
export const occasionRules = {
  "College": { base: "Everyday", styles: ["Casual", "Streetwear", "Korean Fashion", "Indie", "Preppy"] },
  "Office": { base: "Work", styles: ["Business Casual", "Smart Casual", "Minimalist", "Formal", "Old Money"], strict: "office" },
  "College Farewell": { base: "Evening", styles: ["Old Money", "Formal", "Luxury Fashion", "Korean Fashion", "Vintage"], ethnic: true },
  "Birthday": { base: "Evening", styles: ["Y2K", "Smart Casual", "Luxury Fashion", "Vintage", "Korean Fashion"] },
  "Date Night": { base: "Evening", styles: ["Smart Casual", "Vintage", "Quiet Luxury", "Luxury Fashion", "Minimalist"] },
  "Wedding": { base: "Evening", styles: ["Formal", "Luxury Fashion", "Old Money", "Vintage", "Indie"], ethnic: true },
  "Party": { base: "Evening", styles: ["Y2K", "Luxury Fashion", "Streetwear", "Grunge", "Smart Casual"] },
  "Clubbing": { base: "Evening", styles: ["Y2K", "Grunge", "Luxury Fashion", "Streetwear", "Minimalist"] },
  "Festival": { base: "Weekend", styles: ["Indie", "Vintage", "Casual", "Y2K", "Streetwear"], ethnic: true },
  "Travel": { base: "Weekend", styles: ["Athleisure", "Casual", "Streetwear", "Minimalist", "Sporty"] },
  "Vacation": { base: "Weekend", styles: ["Casual", "Vintage", "Indie", "Preppy", "Smart Casual"] },
  "Gym": { base: "Everyday", styles: ["Sporty", "Athleisure"], strict: "sport" },
  "Daily Wear": { base: "Everyday", styles: ["Casual", "Minimalist", "Smart Casual", "Athleisure", "Streetwear"] },
  "Business Meeting": { base: "Work", styles: ["Formal", "Business Casual", "Old Money", "Quiet Luxury", "Minimalist"], strict: "office" },
  "Interview": { base: "Work", styles: ["Formal", "Business Casual", "Minimalist", "Quiet Luxury", "Old Money"], strict: "office" },
  "Family Function": { base: "Evening", styles: ["Smart Casual", "Indie", "Formal", "Old Money", "Vintage"], ethnic: true },
} satisfies Record<string, OccasionRule>;
export type StyleOccasion = keyof typeof occasionRules;
export const styleOccasions = Object.keys(occasionRules).filter((key): key is StyleOccasion => key in occasionRules);

export const paletteGroups: Record<string, string[]> = {
  Neutrals: ["black", "white", "grey", "beige", "navy", "brown", "silver"],
  Brights: ["red", "orange", "mustard", "pink", "blue", "teal", "purple", "green"],
  Pastels: ["pink", "beige", "white", "purple"],
  "Earthy tones": ["brown", "olive", "beige", "mustard", "orange", "maroon", "green"],
};
const quietColours = new Set(["black", "white", "grey", "beige", "navy", "brown", "silver", "gold"]);

export const scopes = ["Full outfit", "Upper wear", "Lower wear", "Shoes", "Accessories", "Complete makeover"] as const;
export const accessoryKinds = ["Jewellery", "Watch", "Bag", "Extras"] as const;
export const budgetPresets = [
  { label: "Any budget", min: 0, max: 0 },
  { label: "Under ₹1,000", min: 0, max: 999 },
  { label: "₹1,000–₹2,000", min: 1000, max: 2000 },
  { label: "₹2,000–₹3,000", min: 2000, max: 3000 },
  { label: "₹3,000–₹5,000", min: 3000, max: 5000 },
  { label: "₹5,000–₹10,000", min: 5000, max: 10000 },
];

export interface Preferences {
  gender: "Female" | "Male" | "Unisex";
  age: string;
  height: number;
  size: ProductSize;
  fit: string;
  brands: string[];
  budgetMin: number;
  budgetMax: number;
  styles: string[];
  occasion: StyleOccasion;
  liked: string[];
  disliked: string[];
  palettes: string[];
  scope: (typeof scopes)[number];
  silhouette: string;
  layering: string;
  sleeve: string;
  neck: string;
  jeans: string;
  shoe: string;
  accessories: string[];
  season: string;
}

export const defaults: Preferences = {
  gender: "Female", age: "18–24", height: 165, size: "M", fit: "Regular", brands: [], budgetMin: 0, budgetMax: 0,
  styles: [], occasion: "College", liked: [], disliked: [], palettes: [], scope: "Full outfit", silhouette: "Any",
  layering: "Auto", sleeve: "Any", neck: "Any", jeans: "Any", shoe: "Any", accessories: ["Jewellery", "Watch", "Bag"], season: "Any",
};

export const slotLabels: Record<Slot, string> = {
  onepiece: "Dress / set", top: "Top", layer: "Layer", bottom: "Bottom", footwear: "Shoes",
  jewellery: "Jewellery", watch: "Watch", bag: "Bag", extra: "Extra",
};
export const slotOrder: Slot[] = ["onepiece", "top", "layer", "bottom", "footwear", "jewellery", "watch", "bag", "extra"];
const accessorySlot: Record<string, Slot> = { Jewellery: "jewellery", Watch: "watch", Bag: "bag", Extras: "extra" };

export interface Look {
  selection: OutfitSelection;
  direction: string;
  notes: string[];
}

const has = (product: Product, tag: string) => product.tags.includes(tag);

/** Hard rules: things the shopper must never be shown. */
export function eligible(product: Product, prefs: Preferences): boolean {
  if (product.stock === 0) return false;
  if (prefs.gender === "Female" && product.department === "Men") return false;
  if (prefs.gender === "Male" && product.department === "Women") return false;
  if (prefs.gender === "Unisex" && product.department !== "Unisex") return false;
  if (prefs.disliked.includes(product.colours[0] ?? "")) return false;
  if (has(product, "statement") && product.price > prefs.budgetMax) return false;
  if (prefs.age === "13–17" && (has(product, "halter") || has(product, "off-shoulder") || product.subcategory === "Perfumes")) return false;
  return true;
}

function suitsOccasion(product: Product, rule: OccasionRule): boolean {
  if (rule.strict === "sport" && ["top", "bottom", "footwear", "onepiece"].includes(product.slot)) {
    return product.styles.includes("Sporty") || product.styles.includes("Athleisure");
  }
  if (rule.strict === "office") {
    const casualCut = product.subcategory === "Shorts" || has(product, "sport") || has(product, "sandals") || has(product, "halter") || has(product, "cap") || has(product, "hood");
    return !casualCut;
  }
  return true;
}

function itemScore(product: Product, prefs: Preferences, direction: string): number {
  const rule: OccasionRule = occasionRules[prefs.occasion];
  const colour = product.colours[0] ?? "";
  let score = 6 + product.rating / 2;
  if (product.styles.includes(direction)) score += 9;
  score += product.styles.filter((style) => prefs.styles.includes(style)).length * 3;
  if (product.occasions.includes(rule.base)) score += 5;
  if (rule.ethnic && has(product, "ethnic")) score += 6;
  if (!rule.ethnic && has(product, "ethnic")) score -= 3;
  if (rule.strict !== "sport" && has(product, "sport")) score -= 6;
  if (rule.ethnic && (has(product, "sneakers") || has(product, "cap"))) score -= 12;
  if (prefs.liked.includes(colour)) score += 7;
  if (prefs.palettes.some((palette) => paletteGroups[palette]?.includes(colour))) score += 4;
  if (prefs.brands.includes(product.brand)) score += 8;
  if (product.tags.includes(prefs.fit.toLowerCase())) score += 3;
  if (prefs.height < 160 && has(product, "oversized")) score -= 2;
  if (prefs.height > 175 && (has(product, "wide") || has(product, "baggy"))) score += 2;
  return score;
}

const loose = ["relaxed", "oversized", "baggy", "wide"];
const fitted = ["slim", "skinny"];

/** Soft rules: applied only when at least one product can satisfy them. */
function detailRules(slot: Slot, prefs: Preferences): Array<[string, (product: Product) => boolean]> {
  const rules: Array<[string, (product: Product) => boolean]> = [];
  const clothing = slot === "top" || slot === "bottom" || slot === "onepiece" || slot === "layer";
  if (clothing && slot !== "layer" && prefs.silhouette !== "Any") {
    const wanted = prefs.silhouette === "Loose" ? loose : fitted;
    rules.push([`${prefs.silhouette.toLowerCase()} silhouette`, (p) => p.tags.some((tag) => wanted.includes(tag))]);
  }
  if (slot === "top" || slot === "onepiece") {
    if (prefs.sleeve !== "Any") rules.push([`${prefs.sleeve.toLowerCase()} sleeves`, (p) => has(p, prefs.sleeve.toLowerCase())]);
    if (prefs.neck !== "Any") rules.push([`${prefs.neck.toLowerCase()} neck`, (p) => has(p, prefs.neck.toLowerCase())]);
  }
  if (slot === "bottom" && prefs.jeans !== "Any") rules.push([`${prefs.jeans.toLowerCase()} jeans`, (p) => has(p, "jeans") ? has(p, prefs.jeans.toLowerCase()) : prefs.jeans === "Wide" && has(p, "wide")]);
  if (slot === "footwear" && prefs.shoe !== "Any") rules.push([prefs.shoe.toLowerCase(), (p) => has(p, prefs.shoe.toLowerCase())]);
  if (clothing || slot === "footwear") {
    if (prefs.season === "Summer") rules.push(["summer pieces", (p) => !has(p, "winter")]);
    if (prefs.season === "Winter" && slot !== "bottom") rules.push(["winter pieces", (p) => has(p, "winter") || (!has(p, "summer") && !has(p, "sleeveless") && !has(p, "sandals"))]);
    if (prefs.season === "Winter" && slot === "bottom") rules.push(["winter pieces", (p) => !has(p, "summer")]);
  }
  return rules;
}

export function candidates(slot: Slot, prefs: Preferences, notes?: Set<string>): Product[] {
  const rule: OccasionRule = occasionRules[prefs.occasion];
  let list = products.filter((p) => p.slot === slot && eligible(p, prefs));
  const suited = list.filter((p) => suitsOccasion(p, rule));
  if (suited.length) list = suited;
  else if (list.length) notes?.add(`no ${slotLabels[slot].toLowerCase()} made for ${prefs.occasion.toLowerCase()}`);
  for (const [label, test] of detailRules(slot, prefs)) {
    const matching = list.filter(test);
    if (matching.length) list = matching;
    else if (list.length) notes?.add(`no ${label} available`);
  }
  return list;
}

interface Plan { slot: Slot; optional: boolean }

const need = (slot: Slot): Plan => ({ slot, optional: false });
const maybe = (slot: Slot): Plan => ({ slot, optional: true });

function plansFor(prefs: Preferences): Plan[][] {
  const extras = prefs.accessories.flatMap((kind) => { const slot = accessorySlot[kind]; return slot ? [maybe(slot)] : []; });
  const wantsLayer = prefs.layering === "Layered" || (prefs.layering === "Auto" && (prefs.season === "Winter" || prefs.scope === "Complete makeover"));
  const layer = prefs.layering === "No layers" || !wantsLayer ? [] : [prefs.layering === "Layered" ? need("layer") : maybe("layer")];
  if (prefs.scope === "Upper wear") return [[need("top"), ...layer]];
  if (prefs.scope === "Lower wear") return [[need("bottom")]];
  if (prefs.scope === "Shoes") return [[need("footwear")]];
  if (prefs.scope === "Accessories") {
    const kinds = extras.length ? extras : [maybe("jewellery"), maybe("watch"), maybe("bag"), maybe("extra")];
    return [kinds];
  }
  const rest = [need("footwear"), ...(prefs.scope === "Complete makeover" ? [maybe("jewellery"), maybe("watch"), maybe("bag"), maybe("extra")] : extras)];
  const separates = [need("top"), ...layer, need("bottom"), ...rest];
  const onepiece = [need("onepiece"), ...layer, ...rest];
  return prefs.gender === "Female" ? [separates, onepiece] : [separates];
}

interface Partial_ { selection: OutfitSelection; score: number; total: number; accents: string[] }

function harmony(accents: string[], colour: string, prefs: Preferences): number {
  if (prefs.palettes.includes("Monochrome")) return accents.length === 0 || accents.includes(colour) ? 6 : -4;
  if (quietColours.has(colour)) return 2;
  const others = accents.filter((c) => !quietColours.has(c) && c !== colour);
  return others.length === 0 ? 2 : others.length === 1 ? -4 : -9;
}

function search(plan: Plan[], prefs: Preferences, direction: string, used: Set<string>, notes: Set<string>): Partial_[] {
  const pools = plan.map(({ slot, optional }) => {
    const ranked = candidates(slot, prefs, notes)
      .map((product) => ({ product, score: itemScore(product, prefs, direction) - (used.has(product.id) ? 30 : 0) }))
      .toSorted((a, b) => b.score - a.score);
    // Keep the best matches plus the cheapest, so tight budgets still have something to pick.
    const cheapest = ranked.toSorted((a, b) => a.product.price - b.product.price).slice(0, 6);
    return { optional, items: [...new Set([...ranked.slice(0, 24), ...cheapest])] };
  });
  if (pools.some((pool) => !pool.optional && pool.items.length === 0)) return [];
  const floor = pools.map((pool) => (pool.optional ? 0 : Math.min(...pool.items.map((i) => i.product.price))));
  let beam: Partial_[] = [{ selection: {}, score: 0, total: 0, accents: [] }];
  for (const [index, pool] of pools.entries()) {
    const stillNeeded = floor.slice(index + 1).reduce((sum, price) => sum + price, 0);
    const slot = plan[index]?.slot ?? "extra";
    const next: Partial_[] = pool.optional ? [...beam] : [];
    for (const partial of beam) {
      for (const { product, score } of pool.items) {
        const total = partial.total + product.price;
        if (prefs.budgetMax && total + stillNeeded > prefs.budgetMax) continue;
        const colour = product.colours[0] ?? "";
        next.push({ selection: { ...partial.selection, [slot]: product.id }, score: partial.score + score + harmony(partial.accents, colour, prefs), total, accents: [...partial.accents, colour] });
      }
    }
    beam = next.toSorted((a, b) => b.score - a.score).slice(0, 160);
  }
  return beam.filter((b) => b.total > 0);
}

export function directionsFor(prefs: Preferences): string[] {
  const rule: OccasionRule = occasionRules[prefs.occasion];
  return [...new Set([...prefs.styles, ...rule.styles])].slice(0, Math.max(5, prefs.styles.length));
}

export interface Generation { looks: Look[]; message: string }

export function generate(prefs: Preferences, count = 4): Generation {
  const plans = plansFor(prefs);
  const directions = directionsFor(prefs);
  const used = new Set<string>();
  const looks: Look[] = [];
  for (let index = 0; index < count; index += 1) {
    const direction = directions[index % directions.length] ?? "Casual";
    const notes = new Set<string>();
    const results = plans.flatMap((plan, planIndex) => {
      // Alternate between separates and dresses so both show up.
      const bonus = plans.length > 1 && planIndex === index % plans.length ? 12 : 0;
      return search(plan, prefs, direction, used, notes).map((r) => ({ ...r, score: r.score / Math.sqrt(plan.length) + bonus }));
    });
    const inRange = results.filter((r) => r.total >= prefs.budgetMin);
    const best = (inRange.length ? inRange : results).toSorted((a, b) => b.score - a.score)[0];
    if (!best) break;
    if (looks.some((look) => Object.values(look.selection).toSorted().join() === Object.values(best.selection).toSorted().join())) continue;
    if (!inRange.length && prefs.budgetMin) notes.add(`best match totals less than ${formatPrice(prefs.budgetMin)}`);
    for (const id of Object.values(best.selection)) used.add(id);
    looks.push({ selection: best.selection, direction, notes: [...notes] });
  }
  if (looks.length) return { looks, message: "" };
  const floor = Math.min(...plans.map((plan) => plan.filter((step) => !step.optional).reduce((sum, step) => sum + Math.min(...candidates(step.slot, prefs).map((p) => p.price)), 0)));
  const from = Number.isFinite(floor) && floor > 0 ? ` The cheapest complete option is ${formatPrice(floor)}.` : "";
  return { looks, message: prefs.budgetMax ? `Nothing complete fits under ${formatPrice(prefs.budgetMax)} with these choices.${from} Raise the budget, choose fewer pieces or allow more colours.` : "No products match these choices. Allow more colours or switch the clothing preference." };
}

export function lookItems(selection: OutfitSelection): Array<{ slot: Slot; product: Product }> {
  return slotOrder.flatMap((slot) => {
    const product = getProduct(selection[slot]) ?? (slot === "extra" ? getProduct(selection.accessory) : undefined);
    return product ? [{ slot: selection[slot] ? slot : product.slot, product }] : [];
  });
}

export function explain(look: Look, prefs: Preferences) {
  const items = lookItems(look.selection);
  const rule: OccasionRule = occasionRules[prefs.occasion];
  const colours = [...new Set(items.map((i) => i.product.colours[0] ?? ""))];
  const accents = colours.filter((c) => !quietColours.has(c));
  const anchor = items[0]?.product;
  const finish = items.slice(1).map((i) => i.product.name);
  const styling = anchor
    ? `${anchor.name} sets a ${look.direction.toLowerCase()} tone${finish.length ? `, carried through by ${finish.slice(0, 2).join(" and ")}` : ""}.`
    : "";
  const colourNote = colours.length === 1
    ? `A tonal ${colours[0]} look, which reads long and pulled together.`
    : accents.length === 0
      ? `${colours.join(", ")}: all neutrals, so every piece works with every other.`
      : accents.length === 1
        ? `${accents[0]} is the single accent against ${colours.filter((c) => c !== accents[0]).join(" and ")}.`
        : `${accents.join(" and ")} together make a bold mix; swap one for a neutral to calm it.`;
  const matching = items.filter((i) => i.product.occasions.includes(rule.base)).length;
  const percent = items.length ? Math.round((matching / items.length) * 100) : 0;
  return { styling, colourNote, colours, percent, occasion: `${matching} of ${items.length} pieces are made for ${prefs.occasion.toLowerCase()} wear.` };
}

/** Options for swapping one piece while keeping the rest of the look. */
export function alternatives(slot: Slot, selection: OutfitSelection, prefs: Preferences, direction: string): Product[] {
  const accents = lookItems(selection).filter((i) => i.slot !== slot).map((i) => i.product.colours[0] ?? "");
  return candidates(slot, prefs)
    .filter((p) => p.id !== selection[slot])
    .map((product) => ({ product, score: itemScore(product, prefs, direction) + harmony(accents, product.colours[0] ?? "", prefs) }))
    .toSorted((a, b) => b.score - a.score)
    .map((entry) => entry.product);
}

export function completeTheLook(anchor: Product): OutfitSelection {
  const gender = anchor.department === "Men" ? "Male" : "Female";
  const prefs: Preferences = { ...defaults, gender, styles: anchor.styles.slice(0, 2), occasion: anchor.styles.includes("Formal") ? "Office" : anchor.styles.includes("Sporty") ? "Gym" : "Daily Wear" };
  const direction = anchor.styles[0] ?? "Casual";
  const needed: Slot[] = anchor.slot === "onepiece" ? ["footwear", "bag", "jewellery"] : (["top", "bottom", "footwear", "bag"] as Slot[]).filter((slot) => slot !== anchor.slot);
  let selection: OutfitSelection = { [anchor.slot]: anchor.id };
  for (const slot of needed) {
    const pick = alternatives(slot, selection, prefs, direction)[0];
    if (pick) selection = { ...selection, [slot]: pick.id };
  }
  return selection;
}

export function similarProducts(product: Product, count = 4): Product[] {
  const near = (p: Product) => (p.subcategory === product.subcategory ? 6 : 0) + p.styles.filter((s) => product.styles.includes(s)).length + (p.colours[0] === product.colours[0] ? 2 : 0) - Math.abs(p.price - product.price) / 2000;
  return products.filter((p) => p.id !== product.id && p.slot === product.slot && (p.department === product.department || p.department === "Unisex" || product.department === "Unisex")).toSorted((a, b) => near(b) - near(a)).slice(0, count);
}

export function relatedProducts(product: Product, exclude: string[], count = 4): Product[] {
  const near = (p: Product) => p.styles.filter((s) => product.styles.includes(s)).length * 2 + (p.brand === product.brand ? 3 : 0) + p.rating;
  return products.filter((p) => p.id !== product.id && !exclude.includes(p.id) && p.slot !== product.slot && (p.department === product.department || p.department === "Unisex") && !p.tags.includes("statement")).toSorted((a, b) => near(b) - near(a)).slice(0, count);
}

export const isSize = (value: string): ProductSize | undefined => sizes.find((size) => size === value);
export const lookTotal = getOutfitTotal;
