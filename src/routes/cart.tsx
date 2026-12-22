import { useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { Button } from "@/components/ui/button";
import { formatPrice, products } from "@/lib/stylefit-data";
import { FitQuestions, LineNotes } from "@/components/stylefit/fit-notes";
import { updateFit } from "@/lib/fit-store";
import { useShop } from "@/lib/stylefit-store";

export const Route = createFileRoute("/cart")({ component: CartPage, head: () => ({ meta: [{ title: "Your bag | StyleFit" }] }) });

function CartPage() {
  const { cart, removeFromCart, setCartQuantity, clearCart, recordOrder } = useShop();
  const [placed, setPlaced] = useState(false);
  const total = cart.reduce((sum, line) => sum + (products.find((p) => p.id === line.productId)?.price ?? 0) * line.quantity, 0);

  return (
    <main className="mx-auto max-w-[800px] px-4 py-10">
      <h1 className="font-serif text-4xl">Your bag</h1>
      {cart.length === 0 && <p className="mt-6">{placed ? "Demo order placed." : "Your bag is empty."} <Link to="/" className="text-primary underline">Keep shopping</Link></p>}
      {cart.map((line) => {
        const product = products.find((p) => p.id === line.productId);
        if (!product) return null;
        return (
          <div key={`${line.productId}-${line.size}-${line.colour ?? ""}`} className="mt-4 border-b border-border pb-4">
          <div className="flex items-center gap-4">
            <img src={product.photo} alt={product.name} className="h-24 w-20 rounded-xl object-cover" />
            <div className="min-w-0 flex-1 text-sm"><p className="font-medium">{product.name}</p><p className="capitalize">Size {line.size}{line.colour ? ` · ${line.colour}` : ""} · {formatPrice(product.price)}</p></div>
            <input type="number" min={1} aria-label={`Quantity of ${product.name}`} value={line.quantity} onChange={(e) => setCartQuantity(line.productId, line.size, Math.max(1, Math.floor(Number(e.target.value)) || 1), line.colour)} className="h-9 w-16 rounded-full border border-border bg-background px-3 text-sm" />
            <Button variant="ghost" onClick={() => removeFromCart(line.productId, line.size, line.colour)}>Remove</Button>
          </div>
          <LineNotes line={line} />
          </div>
        );
      })}
      {cart.length > 0 && <div className="mt-6 flex items-center justify-between"><p className="text-lg font-semibold">Total {formatPrice(total)}</p><Button className="rounded-full" onClick={() => { updateFit((s) => ({ pending: [...s.pending, ...cart.filter((l) => l.size !== "One size").map((l) => ({ productId: l.productId, size: l.size }))] })); recordOrder(); clearCart(); setPlaced(true); }}>Place demo order</Button></div>}
      <FitQuestions />
    </main>
  );
}
