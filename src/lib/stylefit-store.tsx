import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { z } from "zod";
import { defaultSize, getProduct, type OutfitSelection, type ShopSize } from "@/lib/stylefit-data";

export interface CartLine {
  productId: string;
  size: ShopSize;
  quantity: number;
  colour?: string | undefined;
}

export interface SavedLook {
  id: string;
  name: string;
  selection: OutfitSelection;
}

interface ShopContextValue {
  cart: CartLine[];
  savedLooks: SavedLook[];
  wishlist: string[];
  recentlyViewed: string[];
  generatedLooks: SavedLook[];
  orderCount: number;
  feedbackCount: number;
  cartCount: number;
  addToCart: (productId: string, size?: ShopSize, colour?: string) => void;
  removeFromCart: (productId: string, size: ShopSize, colour?: string) => void;
  setCartQuantity: (productId: string, size: ShopSize, quantity: number, colour?: string) => void;
  clearCart: () => void;
  toggleWishlist: (productId: string) => void;
  viewProduct: (productId: string) => void;
  saveLook: (selection: OutfitSelection, name?: string) => SavedLook;
  removeLook: (id: string) => void;
  recordGenerated: (looks: Array<{ name: string; selection: OutfitSelection }>) => void;
  recordOrder: () => void;
  recordFeedback: () => void;
}

const ShopContext = createContext<ShopContextValue | null>(null);

const sizeSchema = z.custom<ShopSize>((value) => typeof value === "string");
const lookSchema = z.object({ id: z.string(), name: z.string(), selection: z.custom<OutfitSelection>((v) => typeof v === "object" && v !== null) });
const storedSchema = z.object({
  cart: z.array(z.object({ productId: z.string(), size: sizeSchema, quantity: z.number().int().positive(), colour: z.string().optional() })),
  savedLooks: z.array(lookSchema),
  wishlist: z.array(z.string()),
  recentlyViewed: z.array(z.string()),
  generatedLooks: z.array(lookSchema),
});
type Stored = z.infer<typeof storedSchema>;

const STORAGE_KEY = "stylefit-shop-v1";
const empty: Stored = { cart: [], savedLooks: [], wishlist: [], recentlyViewed: [], generatedLooks: [] };

function readStored(): Stored {
  try {
    const parsed = storedSchema.safeParse(JSON.parse(window.localStorage.getItem(STORAGE_KEY) ?? "null"));
    return parsed.success ? parsed.data : empty;
  } catch {
    return empty;
  }
}

const sameLine = (line: CartLine, productId: string, size: ShopSize, colour?: string) =>
  line.productId === productId && line.size === size && (colour === undefined || line.colour === colour);

let lookCounter = 0;
const lookId = () => `look-${Date.now()}-${(lookCounter += 1)}`;

export function ShopProvider({ children }: { children: ReactNode }) {
  const [data, setData] = useState<Stored>(empty);
  const [ready, setReady] = useState(false);
  const [orderCount, setOrderCount] = useState(0);
  const [feedbackCount, setFeedbackCount] = useState(0);

  // Read after mount so server and browser render the same first frame.
  useEffect(() => {
    setData(readStored());
    setReady(true);
  }, []);

  useEffect(() => {
    if (!ready) return;
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    } catch {
      // Storage can be full or blocked; the session still works from memory.
    }
  }, [data, ready]);

  const viewProduct = useCallback((productId: string) => {
    setData((d) => ({ ...d, recentlyViewed: [productId, ...d.recentlyViewed.filter((id) => id !== productId)].slice(0, 12) }));
  }, []);

  const recordGenerated = useCallback((looks: Array<{ name: string; selection: OutfitSelection }>) => {
    const added = looks.map((look) => ({ ...look, id: lookId() }));
    setData((d) => ({ ...d, generatedLooks: [...added, ...d.generatedLooks].slice(0, 12) }));
  }, []);

  const value = useMemo<ShopContextValue>(() => ({
    ...data,
    orderCount,
    feedbackCount,
    cartCount: data.cart.reduce((total, line) => total + line.quantity, 0),
    viewProduct,
    recordGenerated,
    addToCart: (productId, size, colour) => {
      const product = getProduct(productId);
      if (!product || product.stock === 0) return;
      const chosenSize = size ?? defaultSize(product);
      const chosenColour = colour ?? product.colours[0];
      setData((d) => {
        const exists = d.cart.some((line) => sameLine(line, productId, chosenSize, chosenColour));
        const cart = exists
          ? d.cart.map((line) => (sameLine(line, productId, chosenSize, chosenColour) ? { ...line, quantity: Math.min(product.stock, line.quantity + 1) } : line))
          : [...d.cart, { productId, size: chosenSize, quantity: 1, colour: chosenColour }];
        return { ...d, cart };
      });
    },
    removeFromCart: (productId, size, colour) => {
      setData((d) => ({ ...d, cart: d.cart.filter((line) => !sameLine(line, productId, size, colour)) }));
    },
    setCartQuantity: (productId, size, quantity, colour) => {
      const stock = getProduct(productId)?.stock ?? 0;
      setData((d) => ({
        ...d,
        cart: quantity <= 0
          ? d.cart.filter((line) => !sameLine(line, productId, size, colour))
          : d.cart.map((line) => (sameLine(line, productId, size, colour) ? { ...line, quantity: Math.min(stock, quantity) } : line)),
      }));
    },
    clearCart: () => setData((d) => ({ ...d, cart: [] })),
    toggleWishlist: (productId) => {
      setData((d) => ({ ...d, wishlist: d.wishlist.includes(productId) ? d.wishlist.filter((id) => id !== productId) : [productId, ...d.wishlist] }));
    },
    saveLook: (selection, name) => {
      const look = { id: lookId(), name: name?.trim() || `Saved look ${data.savedLooks.length + 1}`, selection };
      setData((d) => ({ ...d, savedLooks: [look, ...d.savedLooks] }));
      return look;
    },
    removeLook: (id) => setData((d) => ({ ...d, savedLooks: d.savedLooks.filter((look) => look.id !== id) })),
    recordOrder: () => setOrderCount((current) => current + 1),
    recordFeedback: () => setFeedbackCount((current) => current + 1),
  }), [data, feedbackCount, orderCount, recordGenerated, viewProduct]);

  return <ShopContext.Provider value={value}>{children}</ShopContext.Provider>;
}

export function useShop(): ShopContextValue {
  const value = useContext(ShopContext);
  if (!value) throw new Error("useShop must be used inside ShopProvider");
  return value;
}
