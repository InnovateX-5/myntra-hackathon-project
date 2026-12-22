import { describe, expect, it } from "vitest";
import { filterProducts, getOutfitTotal, products, recommendSize } from "@/lib/stylefit-data";

describe("StyleFit shopping rules", () => {
  it("applies category, occasion, budget, size, and search filters together", () => {
    const result = filterProducts(products, {
      category: "Tops",
      occasion: "Work",
      budget: "under-3000",
      size: "M",
      search: "linen",
    });

    expect(result.map((product) => product.id)).toEqual(["linen-shirt"]);
  });

  it("totals each selected outfit piece once", () => {
    expect(getOutfitTotal({ top: "linen-shirt", bottom: "wide-leg-trouser", footwear: "black-loafer" })).toBe(15370);
  });

  it("recommends a size and confidence from height, weight, and regular fit", () => {
    expect(recommendSize(168, 64, "regular")).toEqual({ size: "M", confidence: 88 });
  });

  it("moves one size down for a slim fit and one up for a relaxed fit", () => {
    expect(recommendSize(168, 64, "slim").size).toBe("S");
    expect(recommendSize(168, 64, "relaxed").size).toBe("L");
  });
});