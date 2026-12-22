import { Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { formatPrice, getOutfitTotal, type OutfitSelection } from "@/lib/stylefit-data";
import { useShop, type SavedLook } from "@/lib/stylefit-store";
import { lookItems, slotLabels } from "@/lib/stylist";

export interface Comparable { key: string; name: string; selection: OutfitSelection }

export function CompareView({ pair, onClear }: { pair: Comparable[]; onClear: () => void }) {
  if (pair.length === 0) return null;
  const [first, second] = pair;
  const difference = first && second ? getOutfitTotal(first.selection) - getOutfitTotal(second.selection) : 0;
  return (
    <section aria-label="Outfit comparison" className="rounded-[1.5rem] border-2 border-primary bg-card p-4 sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="font-serif text-2xl">Compare outfits</h2>
        <Button variant="ghost" className="rounded-full" onClick={onClear}>Clear comparison</Button>
      </div>
      {!second && <p className="text-sm text-muted-foreground">Choose one more outfit to compare with {first?.name}.</p>}
      {first && second && <p className="mt-1 text-sm font-medium" data-testid="compare-verdict">{difference === 0 ? "Both cost the same." : `${difference < 0 ? first.name : second.name} is ${formatPrice(Math.abs(difference))} cheaper.`}</p>}
      <div className="mt-4 grid grid-cols-2 gap-3 sm:gap-6">
        {pair.map((look) => {
          const items = lookItems(look.selection);
          const styles = items.flatMap((i) => i.product.styles);
          const top = [...new Set(styles)].toSorted((a, b) => styles.filter((s) => s === b).length - styles.filter((s) => s === a).length).slice(0, 3);
          const rating = items.reduce((sum, i) => sum + i.product.rating, 0) / Math.max(1, items.length);
          return (
            <div key={look.key} className="min-w-0 text-sm">
              <h3 className="truncate font-serif text-lg">{look.name}</h3>
              <p className="text-xl font-semibold">{formatPrice(getOutfitTotal(look.selection))}</p>
              <p className="text-xs text-muted-foreground">{items.length} pieces · rated {rating.toFixed(1)}</p>
              <p className="mt-1 text-xs"><strong>Style:</strong> {top.join(", ")}</p>
              <p className="text-xs capitalize"><strong>Colours:</strong> {[...new Set(items.map((i) => i.product.colours[0]))].join(", ")}</p>
              <ul className="mt-3 space-y-2">{items.map(({ slot, product }) => <li key={slot} className="flex items-center gap-2"><img src={product.photo} alt="" className="h-14 w-11 shrink-0 rounded-lg object-cover" /><span className="min-w-0 text-xs"><span className="block truncate font-medium">{product.name}</span><span className="text-muted-foreground">{slotLabels[slot]} · {formatPrice(product.price)}</span></span></li>)}</ul>
            </div>
          );
        })}
      </div>
    </section>
  );
}

export function LookList({ title, looks, compared, onCompare, removable }: { title: string; looks: SavedLook[]; compared: Comparable[]; onCompare: (look: Comparable) => void; removable?: boolean }) {
  const { removeLook, addToCart } = useShop();
  return (
    <section>
      <h2 className="font-serif text-2xl">{title}</h2>
      {looks.length === 0 && <p className="mt-2 text-sm text-muted-foreground">Nothing here yet. Generate an outfit and it will show up.</p>}
      <ul className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {looks.map((look) => {
          const items = lookItems(look.selection);
          const on = compared.some((c) => c.key === look.id);
          return (
            <li key={look.id} className="rounded-2xl border border-border bg-card p-3">
              <div className="flex gap-1">{items.slice(0, 4).map(({ slot, product }) => <img key={slot} src={product.photo} alt={product.name} className="aspect-[4/5] w-1/4 rounded-lg object-cover" />)}</div>
              <p className="mt-2 truncate text-sm font-medium">{look.name}</p>
              <p className="text-sm font-semibold">{formatPrice(getOutfitTotal(look.selection))}</p>
              <div className="mt-2 flex flex-wrap gap-2">
                <Button size="sm" className="rounded-full" onClick={() => { for (const { product } of items) addToCart(product.id); }}>Add to bag</Button>
                <Button size="sm" variant={on ? "secondary" : "outline"} className="rounded-full" aria-pressed={on} onClick={() => onCompare({ key: look.id, name: look.name, selection: look.selection })}>{on ? "Comparing" : "Compare"}</Button>
                {removable && <Button size="sm" variant="ghost" className="rounded-full" aria-label={`Remove ${look.name}`} onClick={() => removeLook(look.id)}><Trash2 className="h-4 w-4" /></Button>}
              </div>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
