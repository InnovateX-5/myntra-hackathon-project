import { useState } from "react";
import { Link } from "@tanstack/react-router";
import { GitCompare, Heart, RefreshCw, ShoppingBag } from "lucide-react";
import { Button } from "@/components/ui/button";
import { PriceLine } from "@/components/stylefit/product-card";
import { defaultSize, formatPrice, getOutfitTotal, isIllustration, type Product, type ShopSize, type Slot } from "@/lib/stylefit-data";
import { useShop } from "@/lib/stylefit-store";
import { alternatives, explain, lookItems, slotLabels, type Look, type Preferences } from "@/lib/stylist";

const changeLabel = (product: Product, slot: Slot) => {
  if (slot === "bottom") return product.tags.includes("jeans") ? "Change jeans" : product.subcategory === "Skirts" ? "Change skirt" : "Change bottom";
  if (slot === "top") return product.subcategory.includes("T-shirt") ? "Change T-shirt" : "Change top";
  if (slot === "jewellery" || slot === "extra") return "Change accessory";
  return `Change ${slotLabels[slot].toLowerCase()}`;
};

interface Props {
  number: number;
  look: Look;
  prefs: Preferences;
  comparing: boolean;
  onReplace: (slot: Slot, productId: string) => void;
  onCompare: () => void;
}

export function LookCard({ number, look, prefs, comparing, onReplace, onCompare }: Props) {
  const { addToCart, saveLook } = useShop();
  const [open, setOpen] = useState<Slot | null>(null);
  const [chosen, setChosen] = useState<Record<string, ShopSize>>({});
  const [notice, setNotice] = useState("");
  const items = lookItems(look.selection);
  const total = getOutfitTotal(look.selection);
  const original = items.reduce((sum, item) => sum + item.product.originalPrice, 0);
  const about = explain(look, prefs);
  const sizeOf = (product: Product) => chosen[product.id] ?? defaultSize(product, prefs.size);
  const options = open ? alternatives(open, look.selection, prefs, look.direction).slice(0, 12) : [];
  const current = items.find((item) => item.slot === open)?.product.price ?? 0;
  const over = prefs.budgetMax > 0 && total > prefs.budgetMax;

  return (
    <article className="animate-in fade-in slide-in-from-bottom-2 overflow-hidden rounded-[1.5rem] border border-border bg-card duration-500">
      <header className="flex flex-wrap items-end justify-between gap-3 bg-secondary px-5 py-4">
        <div>
          <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-primary">Look {String(number).padStart(2, "0")}</p>
          <h3 className="font-serif text-2xl text-foreground">{look.direction} · {prefs.occasion}</h3>
        </div>
        <p className="text-right"><span className="block text-xl font-semibold" data-testid="look-total">{formatPrice(total)}</span>{original > total && <span className="text-xs text-muted-foreground"><s>{formatPrice(original)}</s> · you save {formatPrice(original - total)}</span>}</p>
      </header>

      <div className="grid gap-5 p-4 sm:p-5 lg:grid-cols-[minmax(0,0.85fr)_minmax(0,1.15fr)]">
        <div>
          <div className={`grid gap-1.5 overflow-hidden rounded-2xl ${items.length === 1 ? "grid-cols-1" : "grid-cols-2"}`} aria-label={`Look ${number} preview`}>
            {items.map(({ slot, product }, index) => (
              <img key={slot} src={product.photo} alt={product.name} className={`h-full w-full object-cover ${items.length % 2 === 1 && index === 0 && items.length > 1 ? "col-span-2 aspect-[8/6]" : "aspect-[4/5]"}`} />
            ))}
          </div>
          <dl className="mt-4 space-y-2 text-sm">
            <div><dt className="font-semibold">Styling</dt><dd className="text-muted-foreground">{about.styling}</dd></div>
            <div><dt className="font-semibold">Colour</dt><dd className="text-muted-foreground">{about.colourNote}</dd></div>
            <div><dt className="font-semibold">Occasion · {about.percent}% match</dt><dd className="text-muted-foreground">{about.occasion}</dd></div>
          </dl>
          {look.notes.length > 0 && <p className="mt-2 text-xs text-muted-foreground">Note: {look.notes.join("; ")}.</p>}
        </div>

        <div>
          <ul className="divide-y divide-border">
            {items.map(({ slot, product }) => (
              <li key={slot} className="py-3 first:pt-0">
                <div className="flex gap-3">
                  <Link to="/product/$id" params={{ id: product.id }} className="shrink-0"><img src={product.photo} alt="" className="h-24 w-20 rounded-xl object-cover" /></Link>
                  <div className="min-w-0 flex-1">
                    <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-muted-foreground">{slotLabels[slot]} · {product.brand}{isIllustration(product) && " · illustration"}</p>
                    <p className="truncate text-sm font-medium">{product.name}</p>
                    <PriceLine product={product} />
                    <div className="mt-1.5 flex flex-wrap items-center gap-2">
                      <label className="text-xs text-muted-foreground">Size{" "}
                        <select aria-label={`Size for ${product.name}`} className="h-8 rounded-full border border-border bg-background px-2 text-xs text-foreground" value={sizeOf(product)}
                          onChange={(e) => { const size = product.sizes.find((s) => s === e.target.value); if (size) setChosen({ ...chosen, [product.id]: size }); }}>
                          {product.sizes.map((s) => <option key={s}>{s}</option>)}
                        </select>
                      </label>
                      <button type="button" aria-expanded={open === slot} onClick={() => setOpen(open === slot ? null : slot)} className="inline-flex h-8 items-center gap-1 rounded-full border border-primary px-3 text-xs font-medium text-primary hover:bg-primary hover:text-primary-foreground">
                        <RefreshCw className="h-3 w-3" />{changeLabel(product, slot)}
                      </button>
                    </div>
                  </div>
                </div>
                {open === slot && (
                  <div className="mt-3 flex snap-x gap-3 overflow-x-auto pb-2" role="list" aria-label={`Alternatives for ${slotLabels[slot]}`}>
                    {options.length === 0 && <p className="text-xs text-muted-foreground">No other options match your colours and clothing preference.</p>}
                    {options.map((option) => {
                      const nextTotal = total - current + option.price;
                      return (
                        <div key={option.id} role="listitem" className="w-28 shrink-0 snap-start"><button type="button" onClick={() => { onReplace(slot, option.id); setOpen(null); setNotice(""); }} className="w-full text-left">
                          <img src={option.photo} alt="" loading="lazy" className="aspect-[4/5] w-full rounded-xl object-cover" />
                          <span className="mt-1 block truncate text-xs font-medium">{option.name}</span>
                          <span className="block text-xs">{formatPrice(option.price)}</span>
                          <span className={`block text-[10px] ${prefs.budgetMax && nextTotal > prefs.budgetMax ? "text-destructive" : "text-muted-foreground"}`}>Look: {formatPrice(nextTotal)}</span>
                        </button></div>
                      );
                    })}
                  </div>
                )}
              </li>
            ))}
          </ul>
          {over && <p className="mt-2 text-xs text-destructive">This look is {formatPrice(total - prefs.budgetMax)} over your budget.</p>}
          <div className="mt-4 flex flex-wrap gap-2">
            <Button className="rounded-full" onClick={() => { for (const { product } of items) addToCart(product.id, sizeOf(product)); setNotice("Added the whole look to your bag."); }}><ShoppingBag className="h-4 w-4" /> Add all to bag</Button>
            <Button variant="outline" className="rounded-full" onClick={() => { saveLook(look.selection, `${look.direction} for ${prefs.occasion}`); setNotice("Saved to favourites."); }}><Heart className="h-4 w-4" /> Save outfit</Button>
            <Button variant={comparing ? "secondary" : "ghost"} className="rounded-full" aria-pressed={comparing} onClick={onCompare}><GitCompare className="h-4 w-4" /> {comparing ? "Comparing" : "Compare"}</Button>
          </div>
          <p role="status" className="mt-2 text-xs text-muted-foreground">{notice}</p>
        </div>
      </div>
    </article>
  );
}
