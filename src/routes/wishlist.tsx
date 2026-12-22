import { createFileRoute, Link } from "@tanstack/react-router";
import { ProductCard } from "@/components/stylefit/product-card";
import { getProduct } from "@/lib/stylefit-data";
import { useShop } from "@/lib/stylefit-store";

export const Route = createFileRoute("/wishlist")({ component: WishlistPage, head: () => ({ meta: [{ title: "Your wishlist | StyleFit" }] }) });

function WishlistPage() {
  const { wishlist } = useShop();
  const items = wishlist.flatMap((id) => getProduct(id) ?? []);
  return (
    <main className="mx-auto max-w-[1440px] px-4 py-10 sm:px-7 md:px-10">
      <h1 className="font-serif text-4xl">Your wishlist</h1>
      <p className="mt-2 text-sm text-muted-foreground">{items.length} saved {items.length === 1 ? "piece" : "pieces"} · <Link to="/stylist" className="text-primary underline">See favourite outfits</Link></p>
      {items.length === 0 ? <p className="mt-8">Tap the heart on any piece to keep it here. <Link to="/" className="text-primary underline">Browse the shop</Link></p>
        : <div className="mt-6 grid grid-cols-2 gap-x-3 gap-y-8 sm:gap-x-5 lg:grid-cols-4">{items.map((product) => <ProductCard key={product.id} product={product} />)}</div>}
    </main>
  );
}
