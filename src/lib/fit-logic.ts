import { products, type Product, type ProductSize, type ShopSize } from "@/lib/stylefit-data";

export type FitAnswer = "tight" | "perfect" | "loose";
export interface FitState {
  recommended?: ProductSize | undefined;
  pending: Array<{ productId: string; size: ShopSize }>;
  answers: Record<string, FitAnswer>;
  wardrobe: string[];
}

const find = (id: string) => products.find((p) => p.id === id);
export const hasFit = (p: Product) => p.sizes[0] !== "One size";

/** SAMPLE DATA standing in for other buyers' feedback. Replace with real data from a backend. */
function sampleRuns(p: Product): "small" | "large" | undefined {
  if (!hasFit(p)) return undefined;
  const n = [...p.id].reduce((v, c) => (v * 31 + c.charCodeAt(0)) % 100003, 7);
  return n % 6 === 0 ? "small" : n % 11 === 0 ? "large" : undefined;
}

export function returnRisk(p: Product, size: ShopSize, state: FitState) {
  let score = 0;
  const reasons: string[] = [];
  const rec = state.recommended && p.sizes.includes(state.recommended) ? state.recommended : undefined;
  const switchTo = rec && rec !== size ? rec : undefined;
  if (switchTo) { score += 40; reasons.push(`you chose ${size}, but we recommend ${switchTo}`); }

  const own = state.answers[p.id];
  const runs = own ? (own === "tight" ? "small" : own === "loose" ? "large" : undefined) : sampleRuns(p);
  if (runs) { score += 30; reasons.push(own ? `you told us this item ran ${runs}` : `buyers say this item runs ${runs} (sample data)`); }

  const sizeTrouble = Object.entries(state.answers).some(([id, a]) => a !== "perfect" && find(id)?.subcategory === p.subcategory);
  if (sizeTrouble) { score += 20; reasons.push(`${p.subcategory.toLowerCase()} haven't fit you before`); }

  const level: "Low" | "Medium" | "High" = score >= 60 ? "High" : score >= 30 ? "Medium" : "Low";
  return { score, level, reasons, switchTo };
}

export function alreadyOwned(p: Product, colour: string | undefined, wardrobe: string[]) {
  const wanted = colour ?? p.colours[0];
  return wardrobe.map(find).find((o) => o && o.subcategory === p.subcategory && o.colours[0] === wanted);
}

const neutrals = ["black", "white", "grey", "navy", "beige", "brown", "blue"];

function goesWith(a: Product, b: Product) {
  const x = a.colours[0] ?? "";
  const y = b.colours[0] ?? "";
  return (x === y || neutrals.includes(x) || neutrals.includes(y)) && (a.department === b.department || a.department === "Unisex" || b.department === "Unisex");
}

function isOutfit(a: Product, b: Product, c: Product) {
  return goesWith(a, b) && goesWith(a, c) && goesWith(b, c) && a.occasions.some((o) => b.occasions.includes(o) && c.occasions.includes(o));
}

/** Unowned pieces ranked by the number of new top + bottom + footwear outfits each completes. */
export function manyLooks(wardrobe: string[], limit = 6) {
  const owned = wardrobe.flatMap((id) => find(id) ?? []);
  const slots = ["top", "bottom", "footwear"] as const;
  return products
    .filter((p) => p.stock > 0 && slots.some((s) => s === p.slot) && !alreadyOwned(p, p.colours[0], wardrobe))
    .map((product) => {
      const [first = [], second = []] = slots.filter((s) => s !== product.slot).map((s) => owned.filter((o) => o.slot === s));
      const outfits = first.reduce((sum, a) => sum + second.filter((b) => isOutfit(product, a, b)).length, 0);
      return { product, outfits, perOutfit: outfits ? Math.round(product.price / outfits) : 0 };
    })
    .filter((r) => r.outfits > 0)
    .sort((a, b) => b.outfits - a.outfits || a.perOutfit - b.perOutfit)
    .slice(0, limit);
}
