import { useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { manyLooks } from "@/lib/fit-logic";
import { updateFit, useFit } from "@/lib/fit-store";
import { formatPrice, productCategories, products } from "@/lib/stylefit-data";

export const Route = createFileRoute("/wardrobe")({ component: WardrobePage, head: () => ({ meta: [{ title: "My wardrobe | StyleFit" }] }) });

function WardrobePage() {
  const { wardrobe } = useFit();
  const [category, setCategory] = useState<string>("Tops");
  const [search, setSearch] = useState("");
  const best = manyLooks(wardrobe);
  const shown = products.filter((p) => p.category === category && `${p.name} ${p.colours[0]}`.toLowerCase().includes(search.toLowerCase()));
  const toggle = (id: string) => updateFit((s) => ({ wardrobe: s.wardrobe.includes(id) ? s.wardrobe.filter((x) => x !== id) : [...s.wardrobe, id] }));

  return (
    <main className="mx-auto max-w-[1200px] px-4 py-10">
      <h1 className="font-serif text-4xl">One buy, many looks</h1>
      <p className="mt-2 text-sm text-muted-foreground">Tick pieces like the ones you own. We’ll find the buy that completes the most new outfits.</p>

      <section className="mt-6 rounded-[1.5rem] bg-secondary p-5" aria-live="polite">
        {best.length === 0 ? (
          <p className="text-sm">Tick at least two of these three: a top, a bottom and footwear. Choose ones that go together.</p>
        ) : (
          <ol className="grid grid-cols-2 gap-3 md:grid-cols-6">
            {best.map(({ product, outfits, perOutfit }) => (
              <li key={product.id} className="rounded-2xl bg-background p-2 text-xs">
                <Link to="/product/$id" params={{ id: product.id }}>
                  <img src={product.photo} alt="" className="aspect-[4/5] w-full rounded-xl object-cover" />
                  <p className="mt-2 font-medium">{product.name}</p>
                  <p className="mt-1 text-base font-semibold">{outfits} new {outfits === 1 ? "outfit" : "outfits"}</p>
                  <p className="text-muted-foreground">{formatPrice(product.price)}, {formatPrice(perOutfit)} per outfit</p>
                </Link>
              </li>
            ))}
          </ol>
        )}
      </section>

      <h2 className="mt-8 font-serif text-2xl">What you own ({wardrobe.length} ticked)</h2>
      <div className="mt-3 flex flex-wrap gap-2">
        {productCategories.map((c) => <button key={c} type="button" aria-pressed={c === category} onClick={() => setCategory(c)} className={`h-9 rounded-full border px-4 text-xs ${c === category ? "border-primary bg-primary text-primary-foreground" : "border-border"}`}>{c}</button>)}
        <input aria-label="Search pieces" placeholder="Search, e.g. blue jeans" value={search} onChange={(e) => setSearch(e.target.value)} className="h-9 rounded-full border border-border bg-background px-4 text-sm" />
      </div>
      <div className="mt-4 grid grid-cols-3 gap-3 md:grid-cols-6">
        {shown.map((p) => (
          <label key={p.id} className={`cursor-pointer rounded-2xl border p-2 text-xs ${wardrobe.includes(p.id) ? "border-primary bg-secondary" : "border-border"}`}>
            <img src={p.photo} alt="" loading="lazy" className="aspect-[4/5] w-full rounded-xl object-cover" />
            <span className="mt-2 flex items-start gap-2"><input type="checkbox" checked={wardrobe.includes(p.id)} onChange={() => toggle(p.id)} />{p.name}</span>
          </label>
        ))}
      </div>
    </main>
  );
}
