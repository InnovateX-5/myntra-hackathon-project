import { useEffect, useMemo, useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, Check, Copy, Heart, Plus, Share2, Sparkles } from "lucide-react";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { formatPrice, getOutfitTotal, products, type OutfitSelection, type Product } from "@/lib/stylefit-data";
import { useShop } from "@/lib/stylefit-store";

const initialLook: OutfitSelection = { top: "linen-shirt", bottom: "wide-leg-trouser", footwear: "black-loafer", accessory: "cognac-bag" };
const slots = [
  { key: "top", label: "Top", category: "Tops" },
  { key: "bottom", label: "Bottom", category: "Bottoms" },
  { key: "footwear", label: "Footwear", category: "Footwear" },
  { key: "accessory", label: "Finishing touch", category: "Accessories" },
] as const;
type SlotKey = (typeof slots)[number]["key"];

export const Route = createFileRoute("/studio")({
  validateSearch: z.object({ look: z.string().optional() }),
  component: StudioPage,
  head: () => ({
    meta: [
      { title: "Outfit studio | StyleFit" },
      { name: "description", content: "Mix tops, bottoms, shoes, and accessories into a StyleFit look you can save and share." },
      { property: "og:title", content: "Outfit studio | StyleFit" },
      { property: "og:description", content: "Make a look your own with the StyleFit outfit studio." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
});

function encodeSelection(selection: OutfitSelection): string {
  return [selection.top ?? "", selection.bottom ?? "", selection.footwear ?? "", selection.accessory ?? ""].join("~");
}

function productFor(id: string | undefined): Product | undefined {
  return products.find((product) => product.id === id);
}

function StudioPage() {
  const search = Route.useSearch();
  const { savedLooks, saveLook, addToCart } = useShop();
  const [selection, setSelection] = useState<OutfitSelection>(initialLook);
  const [lookName, setLookName] = useState("");
  const [notice, setNotice] = useState("");
  const [shareValue, setShareValue] = useState("");

  useEffect(() => {
    if (!search.look) return;
    const [top, bottom, footwear, accessory] = search.look.split("~");
    const next: OutfitSelection = {};
    if (top) next.top = top;
    if (bottom) next.bottom = bottom;
    if (footwear) next.footwear = footwear;
    if (accessory) next.accessory = accessory;
    setSelection(next);
  }, [search.look]);

  const total = useMemo(() => getOutfitTotal(selection), [selection]);
  const selectedCount = Object.values(selection).filter(Boolean).length;
  const validLook = Boolean(selection.top && selection.bottom && (selection.footwear || selection.accessory));

  function selectProduct(slot: SlotKey, productId: string) {
    setSelection((current) => ({ ...current, [slot]: productId === "none" ? undefined : productId }));
    setNotice("");
    setShareValue("");
  }

  function handleSave() {
    const saved = saveLook(selection, lookName);
    setNotice(`${saved.name} is saved on this device.`);
    setLookName("");
  }

  async function handleShare() {
    const url = `${window.location.origin}/studio?look=${encodeURIComponent(encodeSelection(selection))}`;
    setShareValue(url);
    try {
      await navigator.clipboard.writeText(url);
      setNotice("Your share link is copied and ready to send.");
    } catch {
      setNotice("Copy the share link below to send your look.");
    }
  }

  function addLookToBag() {
    const ids = [selection.top, selection.bottom, selection.footwear, selection.accessory];
    for (const id of ids) {
      if (id) addToCart(id);
    }
    setNotice("Your selected pieces are in the bag.");
  }

  return (
    <main className="mx-auto max-w-[1440px] px-4 pb-16 pt-8 sm:px-7 md:px-10 md:pt-12">
      <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
        <div><p className="flex items-center gap-2 text-[10px] font-semibold uppercase tracking-[0.2em] text-primary"><Sparkles className="h-4 w-4" /> Outfit studio</p><h1 className="mt-3 font-serif text-4xl leading-tight tracking-[-0.04em] text-foreground sm:text-5xl">Make it your own.</h1><p className="mt-3 max-w-xl text-sm leading-6 text-muted-foreground">Start with the pieces you love. Add a shoe or a finishing touch to complete your look.</p></div>
        <Link to="/size-guide" className="inline-flex items-center gap-2 text-sm font-medium text-primary hover:underline">Not sure about fit? <ArrowRight className="h-4 w-4" /></Link>
      </div>
      <div className="grid gap-5 lg:grid-cols-[0.92fr_1.08fr]">
        <section className="rounded-[1.5rem] bg-secondary p-5 sm:p-7" aria-label="Selected outfit">
          <div className="flex items-center justify-between gap-3"><div><p className="text-[10px] font-semibold uppercase tracking-[0.17em] text-muted-foreground">Your current look</p><h2 className="mt-1 font-serif text-2xl text-foreground">{lookName.trim() || "The everyday edit"}</h2></div><span className="rounded-full bg-background px-3 py-1 text-xs text-muted-foreground">{selectedCount} pieces</span></div>
          <div className="mt-5 grid grid-cols-2 gap-3">
            {slots.map((slot) => {
              const product = productFor(selection[slot.key]);
              return (
                <div key={slot.key} className="overflow-hidden rounded-[1.1rem] bg-background">
                  <div className="relative"><img src={product?.photo ?? "/stylefit/campaign-hero.jpg"} alt={product ? product.name : `Choose a ${slot.label.toLowerCase()}`} loading="lazy" className="aspect-[4/4.5] w-full object-cover" />{!product && <span className="absolute inset-0 flex items-center justify-center bg-foreground/10"><Plus className="h-7 w-7 rounded-full bg-background p-1.5 text-primary" /></span>}</div>
                  <div className="p-3"><p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-muted-foreground">{slot.label}</p><p className="mt-1 truncate text-sm font-medium text-foreground">{product?.name ?? "Choose a piece"}</p><p className="mt-1 text-xs text-muted-foreground">{product ? formatPrice(product.price) : "Optional"}</p></div>
                </div>
              );
            })}
          </div>
          <div className="mt-5 flex items-center justify-between border-t border-border/80 pt-4"><span className="text-sm text-muted-foreground">Total for this look</span><span className="text-xl font-semibold text-foreground">{formatPrice(total)}</span></div>
          <p className="mt-1 text-right text-[11px] text-muted-foreground">Choose a top, a bottom, and either footwear or an accessory.</p>
          <Button className="mt-5 h-11 w-full rounded-full" disabled={!validLook} onClick={addLookToBag}>Add selected pieces to bag <ArrowRight className="h-4 w-4" /></Button>
        </section>
        <section className="rounded-[1.5rem] border border-border bg-card p-5 sm:p-7" aria-label="Choose outfit pieces">
          <div className="mb-5"><p className="text-[10px] font-semibold uppercase tracking-[0.17em] text-primary">Build your combination</p><h2 className="mt-1 font-serif text-2xl text-foreground">Choose your pieces</h2></div>
          <div className="space-y-4">
            {slots.map((slot) => {
              const options = products.filter((product) => product.stock > 0 && (slot.key === "accessory" ? product.category === "Accessories" || product.category === "Bags" : product.category === slot.category));
              const selected = productFor(selection[slot.key]);
              return (
                <div key={slot.key} className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3 rounded-2xl border border-border p-3 sm:p-4">
                  <div className="flex min-w-0 items-center gap-3"><img src={selected?.photo ?? "/stylefit/campaign-hero.jpg"} alt="" loading="lazy" className="h-14 w-12 shrink-0 rounded-lg object-cover" /><div className="min-w-0"><p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-muted-foreground">{slot.label}</p><p className="mt-1 truncate text-sm font-medium text-foreground">{selected?.name ?? "Choose a piece"}</p></div></div>
                  <Select value={selection[slot.key] ?? "none"} onValueChange={(value) => selectProduct(slot.key, value)}>
                    <SelectTrigger aria-label={`Choose ${slot.label}`} className="h-9 w-[118px] rounded-full border-border text-xs sm:w-[146px]"><SelectValue placeholder="Choose" /></SelectTrigger>
                    <SelectContent><SelectItem value="none">Choose</SelectItem>{options.map((product) => <SelectItem key={product.id} value={product.id}>{product.name}</SelectItem>)}</SelectContent>
                  </Select>
                </div>
              );
            })}
          </div>
          <div className="mt-5 grid gap-3 sm:grid-cols-[minmax(0,1fr)_auto]">
            <Input value={lookName} onChange={(event) => setLookName(event.target.value)} aria-label="Name this look" placeholder="Give your look a name (optional)" className="h-11 rounded-full border-border px-4" />
            <Button variant="outline" className="h-11 rounded-full px-5" disabled={!validLook} onClick={handleSave}><Heart className="h-4 w-4" /> Save look</Button>
          </div>
          <div className="mt-3 flex flex-wrap items-center gap-3">
            <Button variant="ghost" className="h-10 rounded-full px-4 text-primary" disabled={!validLook} onClick={() => void handleShare()}><Share2 className="h-4 w-4" /> Share this look</Button>
            {notice && <span role="status" className="text-xs text-muted-foreground">{notice}</span>}
          </div>
          {shareValue && <div className="mt-2 flex items-center gap-2 rounded-xl bg-secondary p-3"><code className="min-w-0 flex-1 truncate text-[11px] text-foreground">{shareValue}</code><Copy className="h-4 w-4 shrink-0 text-muted-foreground" /></div>}
          {savedLooks.length > 0 && <div className="mt-6 border-t border-border pt-5"><div className="flex items-center justify-between"><h3 className="font-serif text-xl text-foreground">Your saved looks</h3><span className="text-xs text-muted-foreground">Kept on this device</span></div><div className="mt-3 space-y-2">{savedLooks.slice(0, 3).map((look) => <div key={look.id} className="flex items-center justify-between gap-3 rounded-xl bg-secondary/60 px-3 py-2.5"><p className="truncate text-sm font-medium text-foreground">{look.name}</p><span className="shrink-0 text-xs text-muted-foreground">{formatPrice(getOutfitTotal(look.selection))}</span></div>)}</div></div>}
          {notice.includes("saved") && <p className="mt-2 inline-flex items-center gap-1 text-xs text-primary"><Check className="h-3.5 w-3.5" />Your look is ready whenever you are.</p>}
        </section>
      </div>
      <div className="mt-6 flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-secondary px-5 py-4"><p className="text-sm text-muted-foreground">Good fit starts with a good guess.</p><Link to="/size-guide" className="inline-flex items-center gap-2 text-sm font-semibold text-primary">Try the size advisor <ArrowRight className="h-4 w-4" /></Link></div>
    </main>
  );
}