import { catalogueRows } from "@/lib/catalogue";

export const productCategories = ["Tops", "Bottoms", "Dresses & Sets", "Jackets & Winter", "Footwear", "Bags", "Accessories"] as const;
export type ProductCategory = (typeof productCategories)[number];

export const occasions = ["Everyday", "Work", "Weekend", "Evening"] as const;
export type Occasion = (typeof occasions)[number];

export const sizes = ["XS", "S", "M", "L", "XL", "XXL"] as const;
export type ProductSize = (typeof sizes)[number];
export type ShopSize = ProductSize | `UK ${number}` | "One size";
export type FitPreference = "slim" | "regular" | "relaxed";
export type BudgetRange = "all" | "under-1000" | "under-3000" | "3000-5000" | "above-5000";

export const slotNames = ["onepiece", "top", "layer", "bottom", "footwear", "jewellery", "watch", "bag", "extra"] as const;
export type Slot = (typeof slotNames)[number];
export type Department = "Men" | "Women" | "Unisex";
export const departments: Department[] = ["Men", "Women", "Unisex"];

export const colourHex: Record<string, string> = {
  black: "#1f1e1d", white: "#f3f1ec", grey: "#8b8d90", navy: "#1f2a48", blue: "#3f6fae", teal: "#1f8a87",
  green: "#2f6b4a", olive: "#6b6b3a", beige: "#d6c3a1", brown: "#6f4a34", burgundy: "#6e1f30", maroon: "#7a2434",
  red: "#c4343a", orange: "#cf6a32", mustard: "#c99a2e", pink: "#d8799f", purple: "#77508f", gold: "#c39b45", silver: "#bfc3c8",
};

export interface Product {
  id: string;
  name: string;
  brand: string;
  category: ProductCategory;
  subcategory: string;
  slot: Slot;
  department: Department;
  /** Selling price after discount. */
  price: number;
  originalPrice: number;
  discount: number;
  description: string;
  occasions: Occasion[];
  styles: string[];
  tags: string[];
  sizes: ShopSize[];
  /** The first colour is the one shown in the photo. */
  colours: string[];
  photo: string;
  color: string;
  rating: number;
  reviews: number;
  /** Units available; 0 means sold out. */
  stock: number;
  /** Higher numbers arrived more recently. */
  arrival: number;
  label?: string;
}

function hash(text: string): number {
  let value = 7;
  for (const char of text) value = (value * 31 + char.charCodeAt(0)) % 100003;
  return value;
}

function categoryFor(slot: Slot): ProductCategory {
  if (slot === "top") return "Tops";
  if (slot === "bottom") return "Bottoms";
  if (slot === "onepiece") return "Dresses & Sets";
  if (slot === "layer") return "Jackets & Winter";
  if (slot === "footwear") return "Footwear";
  if (slot === "bag") return "Bags";
  return "Accessories";
}

function sizesFor(slot: Slot, department: Department): ShopSize[] {
  if (slot === "footwear") {
    if (department === "Men") return ["UK 6", "UK 7", "UK 8", "UK 9", "UK 10", "UK 11"];
    if (department === "Women") return ["UK 3", "UK 4", "UK 5", "UK 6", "UK 7", "UK 8"];
    return ["UK 4", "UK 5", "UK 6", "UK 7", "UK 8", "UK 9", "UK 10"];
  }
  if (slot === "top" || slot === "bottom" || slot === "onepiece" || slot === "layer") return [...sizes];
  return ["One size"];
}

const toDepartment = (code: string): Department => (code === "M" ? "Men" : code === "W" ? "Women" : "Unisex");

export const products: Product[] = catalogueRows.map((row, index) => {
  const [id, name, brand, slotName, subcategory, dept, colours, originalPrice, price, styles, when, tags, photo] = row;
  const slot = slotNames.find((item) => item === slotName) ?? "extra";
  const department = toDepartment(dept);
  const seed = hash(id);
  const original = index < 8;
  const stock = original ? 24 : seed % 29 === 0 ? 0 : seed % 11 === 0 ? 3 : 8 + (seed % 40);
  const colour = colours[0] ?? "black";
  const detail = tags.filter((tag) => !["statement", "ethnic", "sport"].includes(tag)).slice(0, 3).join(", ");
  const product: Product = {
    id,
    name,
    brand,
    slot,
    department,
    subcategory,
    category: categoryFor(slot),
    price,
    originalPrice,
    discount: Math.round((1 - price / originalPrice) * 100),
    description: `${brand} ${subcategory.toLowerCase()} in ${colour}${detail ? ` (${detail})` : ""}. Styled for ${styles.slice(0, 2).join(" and ").toLowerCase()} dressing.`,
    occasions: occasions.filter((item) => when.includes(item)),
    styles,
    tags,
    sizes: sizesFor(slot, department),
    colours,
    photo,
    color: colourHex[colour] ?? "#888888",
    rating: Math.round((3.7 + (seed % 13) / 10) * 10) / 10,
    reviews: 18 + (seed % 2400),
    stock,
    arrival: original ? 1000 + index : seed % 1000,
  };
  if (stock === 0) product.label = "Sold out";
  else if (product.reviews > 2000) product.label = "Bestseller";
  else if (product.arrival > 920) product.label = "New";
  return product;
});

const byId = new Map(products.map((product) => [product.id, product]));
export const getProduct = (id: string | undefined): Product | undefined => (id ? byId.get(id) : undefined);
export const brands = [...new Set(products.map((product) => product.brand))].toSorted();
export const subcategories = [...new Set(products.map((product) => product.subcategory))].toSorted();
export const allStyles = [...new Set(products.flatMap((product) => product.styles))].toSorted();
export const allColours = Object.keys(colourHex).filter((colour) => products.some((product) => product.colours.includes(colour)));
export const isIllustration = (product: Product) => product.photo.endsWith(".svg");

export function defaultSize(product: Product, preferred: ProductSize = "M"): ShopSize {
  if (product.sizes.includes(preferred)) return preferred;
  if (product.sizes.includes("UK 7")) return "UK 7";
  return product.sizes[0] ?? "One size";
}

export interface ProductFilters {
  category?: ProductCategory | "all";
  occasion?: Occasion | "all";
  budget?: BudgetRange;
  size?: ShopSize | "all";
  search?: string;
  department?: Department | "all";
  subcategory?: string;
  brand?: string;
  colour?: string;
  style?: string;
}

const any = (value: string | undefined) => !value || value === "all";

export function filterProducts(items: Product[], filters: ProductFilters): Product[] {
  const query = filters.search?.trim().toLowerCase() ?? "";

  return items.filter((product) => {
    const categoryMatches = !filters.category || filters.category === "all" || product.category === filters.category;
    const occasionMatches = !filters.occasion || filters.occasion === "all" || product.occasions.includes(filters.occasion);
    const sizeMatches = !filters.size || filters.size === "all" || product.sizes.includes(filters.size) || product.sizes.includes("One size");
    const attributeMatches =
      (any(filters.department) || product.department === filters.department || product.department === "Unisex") &&
      (any(filters.subcategory) || product.subcategory === filters.subcategory) &&
      (any(filters.brand) || product.brand === filters.brand) &&
      (any(filters.colour) || product.colours.includes(filters.colour ?? "")) &&
      (any(filters.style) || product.styles.includes(filters.style ?? ""));
    const budgetMatches =
      !filters.budget ||
      filters.budget === "all" ||
      (filters.budget === "under-1000" && product.price < 1000) ||
      (filters.budget === "under-3000" && product.price < 3000) ||
      (filters.budget === "3000-5000" && product.price >= 3000 && product.price <= 5000) ||
      (filters.budget === "above-5000" && product.price > 5000);
    const searchMatches =
      !query ||
      `${product.name} ${product.brand} ${product.description} ${product.category} ${product.subcategory} ${product.occasions.join(" ")}`
        .toLowerCase()
        .includes(query);

    return categoryMatches && occasionMatches && sizeMatches && budgetMatches && searchMatches && attributeMatches;
  });
}

/** "accessory" is the studio's single finishing-touch slot; the stylist uses the finer slots. */
export type OutfitSelection = Partial<Record<Slot | "accessory", string>>;

export type SortKey = "popular" | "price-low" | "price-high" | "newest" | "discount";

export function sortProducts(items: Product[], sort: SortKey): Product[] {
  const compare: Record<SortKey, (a: Product, b: Product) => number> = {
    popular: (a, b) => b.reviews - a.reviews,
    "price-low": (a, b) => a.price - b.price,
    "price-high": (a, b) => b.price - a.price,
    newest: (a, b) => b.arrival - a.arrival,
    discount: (a, b) => b.discount - a.discount,
  };
  return items.toSorted(compare[sort]);
}

export function getOutfitTotal(selection: OutfitSelection): number {
  return Object.values(selection).reduce((total, productId) => {
    if (!productId) return total;
    const product = getProduct(productId);
    return total + (product?.price ?? 0);
  }, 0);
}

export interface SizeRecommendation {
  size: ProductSize;
  confidence: number;
}

export function recommendSize(
  heightCm: number,
  weightKg: number,
  fit: FitPreference,
): SizeRecommendation {
  const sizeIndex = weightKg <= 50 ? 0 : weightKg <= 60 ? 1 : weightKg <= 70 ? 2 : weightKg <= 82 ? 3 : 4;
  const fitOffset = fit === "slim" ? -1 : fit === "relaxed" ? 1 : 0;
  const recommendedIndex = Math.min(Math.max(sizeIndex + fitOffset, 0), sizes.length - 1);
  const nearestBand = Math.min(...[50, 60, 70, 82].map((boundary) => Math.abs(weightKg - boundary)));
  const heightAdjustment = heightCm < 155 || heightCm > 185 ? 10 : heightCm < 160 || heightCm > 178 ? 4 : 0;
  const weightAdjustment = nearestBand <= 2 ? 8 : 0;

  return {
    size: sizes[recommendedIndex] ?? "M",
    confidence: Math.max(65, Math.min(96, 88 - heightAdjustment - weightAdjustment)),
  };
}

export function formatPrice(price: number): string {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(price);
}