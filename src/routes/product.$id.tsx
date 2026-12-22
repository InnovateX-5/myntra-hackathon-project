import { useEffect, useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { ShoppingBag, Star } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ColourDots, PriceLine, ProductRow, WishlistButton } from "@/components/stylefit/product-card";
import { defaultSize, formatPrice, getOutfitTotal, getProduct, isIllustration, type Product, type ShopSize } from "@/lib/stylefit-data";
import { useShop } from "@/lib/stylefit-store";
import { completeTheLook, lookItems, relatedProducts, similarProducts, slotLabels } from "@/lib/stylist";

export const Route = createFileRoute("/product/$id")({
  component: ProductPage,
  head: ({ params }) => ({ meta: [{ title: `${getProduct(params.id)?.name ?? "Product"} | StyleFit` }] }),
});

function ProductPage() {
  const { id } = Route.useParams();
  const product = getProduct(id);
  if (!product) return <main className="px-4 py-20 text-center"><h1 className="font-serif text-3xl">We couldn't find that piece.</h1><Link to="/" className="mt-4 inline-block text-primary underline">Back to the shop</Link></main>;
  return <ProductView key={product.id} product={product} />;
}

function ProductView({ product }: { product: Product }) {
  const { addToCart, viewProduct, saveLook, recentlyViewed } = useShop();
  const [size, setSize] = useState<ShopSize>(() => defaultSize(product));
  const [colour, setColour] = useState(product.colours[0] ?? "");
  const [notice, setNotice] = useState("");

  useEffect(() => { viewProduct(product.id); }, [product.id, viewProduct]);

  const outfit = completeTheLook(product);
  const pieces = lookItems(outfit);
  const similar = similarProducts(product);
  const related = relatedProducts(product, similar.map((p) => p.id));
  const recent = recentlyViewed.filter((id) => id !== product.id).flatMap((id) => getProduct(id) ?? []).slice(0, 4);

  return (
    <main className="mx-auto max-w-[1200px] px-4 pb-16 pt-6 sm:px-7">
      <nav className="mb-4 text-xs text-muted-foreground"><Link to="/" className="hover:underline">Shop</Link> / <Link to="/" search={{ category: product.category }} className="hover:underline">{product.category}</Link> / {product.subcategory}</nav>
      <div className="grid gap-6 md:grid-cols-2">
        <div className="relative">
          <img src={product.photo} alt={`${product.name} by ${product.brand}`} className="aspect-[4/5] w-full rounded-[1.5rem] object-cover" />
          <WishlistButton product={product} className="absolute right-4 top-4" />
        </div>
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-primary">{product.brand}</p>
          <h1 className="mt-1 font-serif text-3xl sm:text-4xl">{product.name}</h1>
          <p className="mt-2 flex items-center gap-1 text-sm text-muted-foreground"><Star className="h-4 w-4 fill-current" />{product.rating} · {product.reviews} ratings · {product.department}</p>
          <div className="mt-3 text-lg"><PriceLine product={product} /></div>
          <p className="mt-4 text-sm leading-6 text-muted-foreground">{product.description}</p>
          {isIllustration(product) && <p className="mt-2 text-xs text-muted-foreground">The picture is an illustration, not a photograph.</p>}
          <div className="mt-5"><p className="mb-2 text-xs font-semibold">Colour</p><ColourDots product={product} selected={colour} onPick={setColour} />{colour !== product.colours[0] && <p className="mt-1 text-xs text-muted-foreground">The photo shows {product.colours[0]}.</p>}</div>
          <div className="mt-5"><div className="mb-2 flex justify-between text-xs font-semibold"><span>Size</span><Link to="/size-guide" className="text-primary">Size guide</Link></div>
            <div className="flex flex-wrap gap-2">{product.sizes.map((s) => <button key={s} type="button" aria-pressed={size === s} onClick={() => setSize(s)} className={`h-10 min-w-10 rounded-full border px-3 text-xs ${size === s ? "border-primary bg-primary text-primary-foreground" : "border-border"}`}>{s}</button>)}</div>
          </div>
          <p className={`mt-4 text-sm ${product.stock < 5 ? "text-destructive" : "text-muted-foreground"}`}>{product.stock === 0 ? "Sold out" : product.stock < 5 ? `Only ${product.stock} left` : "In stock"}</p>
          <Button size="lg" className="mt-3 h-12 w-full rounded-full" disabled={product.stock === 0} onClick={() => { addToCart(product.id, size, colour); setNotice("Added to your bag."); }}><ShoppingBag className="h-4 w-4" /> Add to bag</Button>
          <p role="status" className="mt-2 text-sm">{notice}</p>
        </div>
      </div>

      {pieces.length > 1 && (
        <section className="mt-12 rounded-[1.5rem] bg-secondary p-5 sm:p-7">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <h2 className="font-serif text-2xl sm:text-3xl">Complete the look</h2>
            <p className="font-semibold">{pieces.length} pieces · {formatPrice(getOutfitTotal(outfit))}</p>
          </div>
          <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
            {pieces.map(({ slot, product: piece }) => (
              <Link key={slot} to="/product/$id" params={{ id: piece.id }} className="rounded-2xl bg-background p-2">
                <img src={piece.photo} alt={piece.name} loading="lazy" className="aspect-[4/5] w-full rounded-xl object-cover" />
                <p className="mt-2 truncate text-xs font-medium">{piece.id === product.id ? "This piece" : piece.name}</p>
                <p className="text-xs text-muted-foreground">{slotLabels[slot]} · {formatPrice(piece.price)}</p>
              </Link>
            ))}
          </div>
          <div className="mt-4 flex flex-wrap gap-2">
            <Button className="rounded-full" disabled={product.stock === 0} onClick={() => { for (const piece of pieces) addToCart(piece.product.id, piece.product.id === product.id ? size : undefined, piece.product.id === product.id ? colour : undefined); setNotice("Added the whole look to your bag."); }}>Add look to bag</Button>
            <Button variant="outline" className="rounded-full" onClick={() => { saveLook(outfit, `${product.name} look`); setNotice("Saved to favourite outfits."); }}>Save outfit</Button>
          </div>
        </section>
      )}
      <ProductRow title="Similar products" items={similar} />
      <ProductRow title="You may also like" items={related} />
      <ProductRow title="Recently viewed" items={recent} />
    </main>
  );
}
