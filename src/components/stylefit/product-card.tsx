import { useState } from "react";
import { Link } from "@tanstack/react-router";
import { Heart, ShoppingBag, Star } from "lucide-react";
import { colourHex, defaultSize, formatPrice, isIllustration, type Product, type ShopSize } from "@/lib/stylefit-data";
import { useShop } from "@/lib/stylefit-store";

export function ColourDots({ product, selected, onPick }: { product: Product; selected: string; onPick: (colour: string) => void }) {
  return (
    <div className="flex items-center gap-1.5" aria-label={`${product.name} colours`}>
      {product.colours.map((colour) => (
        <button key={colour} type="button" title={colour} aria-label={`${product.name} colour ${colour}`} aria-pressed={selected === colour} onClick={() => onPick(colour)}
          className={`h-5 w-5 rounded-full border transition-transform ${selected === colour ? "scale-110 border-primary ring-2 ring-primary/30" : "border-border"}`} style={{ backgroundColor: colourHex[colour] }} />
      ))}
      <span className="text-[10px] capitalize text-muted-foreground">{selected}</span>
    </div>
  );
}

export function WishlistButton({ product, className = "" }: { product: Product; className?: string }) {
  const { wishlist, toggleWishlist } = useShop();
  const saved = wishlist.includes(product.id);
  return (
    <button type="button" aria-pressed={saved} aria-label={`${saved ? "Remove" : "Add"} ${product.name} ${saved ? "from" : "to"} wishlist`} onClick={() => toggleWishlist(product.id)}
      className={`inline-flex h-9 w-9 items-center justify-center rounded-full bg-background/90 text-foreground shadow-sm transition-transform hover:scale-110 ${className}`}>
      <Heart className={`h-4 w-4 ${saved ? "fill-primary text-primary" : ""}`} />
    </button>
  );
}

export function PriceLine({ product }: { product: Product }) {
  return (
    <p className="flex flex-wrap items-baseline gap-x-2 text-sm">
      <span className="font-semibold text-foreground">{formatPrice(product.price)}</span>
      {product.discount > 0 && <><s className="text-xs text-muted-foreground">{formatPrice(product.originalPrice)}</s><span className="text-xs font-semibold text-destructive">{product.discount}% off</span></>}
    </p>
  );
}

export function ProductCard({ product }: { product: Product }) {
  const { addToCart } = useShop();
  const [size, setSize] = useState<ShopSize>(() => defaultSize(product));
  const [colour, setColour] = useState(product.colours[0] ?? "");
  const [added, setAdded] = useState(false);
  const soldOut = product.stock === 0;

  return (
    <article className="group flex min-w-0 flex-col">
      <div className="relative overflow-hidden rounded-[1.25rem] bg-secondary">
        <Link to="/product/$id" params={{ id: product.id }} aria-label={`View ${product.name}`}>
          <img src={product.photo} alt={`${product.name} by ${product.brand}`} loading="lazy" className="aspect-[4/5] w-full object-cover transition-transform duration-700 group-hover:scale-[1.035]" />
        </Link>
        {product.label && <span className="absolute left-3 top-3 rounded-full bg-background/90 px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.12em] text-foreground">{product.label}</span>}
        <WishlistButton product={product} className="absolute right-3 top-3" />
        {isIllustration(product) && <span className="absolute bottom-14 right-3 rounded-full bg-background/80 px-2 py-0.5 text-[9px] uppercase tracking-wider text-muted-foreground">Illustration</span>}
        <button type="button" disabled={soldOut} onClick={() => { addToCart(product.id, size, colour); setAdded(true); }} aria-label={`Add ${product.name} size ${size} to bag`}
          className="absolute bottom-3 left-3 right-3 inline-flex h-10 items-center justify-center gap-2 rounded-full bg-background/95 text-xs font-semibold text-foreground shadow-sm transition-colors hover:bg-primary hover:text-primary-foreground disabled:pointer-events-none disabled:text-muted-foreground">
          <ShoppingBag className="h-4 w-4" /> {soldOut ? "Sold out" : added ? "Added · add again" : "Add to bag"}
        </button>
      </div>
      <div className="min-w-0 pt-3">
        <p className="truncate text-[10px] font-semibold uppercase tracking-[0.14em] text-muted-foreground">{product.brand}</p>
        <h3 className="truncate text-sm font-medium text-foreground"><Link to="/product/$id" params={{ id: product.id }}>{product.name}</Link></h3>
        <PriceLine product={product} />
        <p className="mt-0.5 flex items-center gap-1 text-[11px] text-muted-foreground"><Star className="h-3 w-3 fill-current" />{product.rating} ({product.reviews}){product.stock > 0 && product.stock < 5 && <span className="ml-1 text-destructive">Only {product.stock} left</span>}</p>
      </div>
      <div className="mt-2"><ColourDots product={product} selected={colour} onPick={setColour} /></div>
      <div className="mt-2 flex min-h-7 flex-wrap items-center gap-1.5" aria-label={`${product.name} sizes`}>
        {product.sizes.map((item) => (
          <button key={item} type="button" aria-label={`${product.name} size ${item}`} aria-pressed={size === item} onClick={() => setSize(item)}
            className={`h-7 min-w-7 rounded-full border px-2 text-[10px] transition-colors ${size === item ? "border-primary bg-primary text-primary-foreground" : "border-border text-muted-foreground hover:border-primary hover:text-foreground"}`}>
            {item}
          </button>
        ))}
      </div>
    </article>
  );
}

export function ProductRow({ title, items }: { title: string; items: Product[] }) {
  if (items.length === 0) return null;
  return (
    <section className="mt-12">
      <h2 className="mb-5 font-serif text-2xl text-foreground sm:text-3xl">{title}</h2>
      <div className="grid grid-cols-2 gap-x-3 gap-y-8 sm:gap-x-5 lg:grid-cols-4">{items.map((product) => <ProductCard key={product.id} product={product} />)}</div>
    </section>
  );
}
