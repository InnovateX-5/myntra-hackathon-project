import { describe, expect, it } from "vitest";
import { getOutfitTotal, products } from "@/lib/stylefit-data";
import { budgetPresets, defaults, eligible, generate, lookItems, styleOccasions, type Preferences } from "@/lib/stylist";
import { chatPrompts, respond } from "@/lib/stylist-chat";

const genders = ["Female", "Male", "Unisex"] as const;

describe("catalogue", () => {
  it("has 150+ products with unique ids and unique pictures", () => {
    expect(products.length).toBeGreaterThanOrEqual(150);
    expect(new Set(products.map((p) => p.id)).size).toBe(products.length);
    expect(new Set(products.map((p) => p.photo)).size).toBe(products.length);
    for (const p of products) expect(p.price).toBeLessThan(p.originalPrice);
  });
});

describe("stylist", () => {
  it("never exceeds the budget or shows ineligible pieces, for every gender, occasion and budget", () => {
    for (const gender of genders) for (const occasion of styleOccasions) for (const budget of budgetPresets) {
      const prefs: Preferences = { ...defaults, gender, occasion, budgetMin: budget.min, budgetMax: budget.max, disliked: ["red"] };
      for (const look of generate(prefs).looks) {
        if (budget.max) expect(getOutfitTotal(look.selection)).toBeLessThanOrEqual(budget.max);
        for (const { product } of lookItems(look.selection)) expect(eligible(product, prefs)).toBe(true);
      }
    }
  });

  it("returns 3 or more different looks, including a full outfit under ₹1,000", () => {
    for (const gender of genders) {
      const { looks } = generate({ ...defaults, gender });
      expect(looks.length).toBeGreaterThanOrEqual(3);
      expect(new Set(looks.map((l) => l.direction)).size).toBeGreaterThanOrEqual(3);
      const cheap = generate({ ...defaults, gender, budgetMax: 999 }).looks[0];
      expect(cheap).toBeDefined();
      expect(lookItems(cheap?.selection ?? {}).map((i) => i.slot)).toContain("footwear");
    }
  });

  it("explains itself when a budget is impossible", () => {
    const result = generate({ ...defaults, budgetMax: 100 });
    expect(result.looks).toEqual([]);
    expect(result.message).toContain("₹100");
  });

  it("changes only the jeans when asked to replace them", () => {
    const prefs: Preferences = { ...defaults, gender: "Male" };
    const looks = generate(prefs).looks;
    const before = looks[0]?.selection ?? {};
    const result = respond("Replace the jeans with black baggy jeans", prefs, looks, 0);
    const after = result.looks[0]?.selection ?? {};
    expect(result.edited).toBe(0);
    expect(after.bottom).not.toBe(before.bottom);
    expect({ ...after, bottom: before.bottom }).toEqual(before);
  });

  it("answers every suggested prompt with catalogue products", () => {
    let prefs: Preferences = defaults;
    let looks = generate(prefs).looks;
    for (const prompt of chatPrompts) {
      const result = respond(prompt, prefs, looks, 0);
      expect(result.reply).not.toContain("I can change");
      expect(result.looks.length).toBeGreaterThan(0);
      ({ prefs, looks } = result);
    }
  });
});

describe("stylist chat", () => {
  it("swaps the shoes, not the jeans, when asked for shoes that match them", () => {
    const looks = generate(defaults).looks;
    const before = looks[0]?.selection ?? {};
    const after = respond("Suggest shoes that match these jeans", defaults, looks, 0).looks[0]?.selection ?? {};
    expect(after.footwear).not.toBe(before.footwear);
    expect({ ...after, footwear: before.footwear }).toEqual(before);
  });

  it("lifts a budget that is too tight for a later request, and says so", () => {
    const tight: Preferences = { ...defaults, budgetMax: 1200 };
    const result = respond("Make this outfit suitable for a wedding with boots", { ...tight, shoe: "Boots" }, generate(tight).looks, 0);
    expect(result.looks.length).toBeGreaterThan(0);
    expect(result.reply).toContain("lifted your");
    expect(result.prefs.budgetMax).toBe(0);
  });
});
