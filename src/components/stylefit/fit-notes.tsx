import { Link } from "@tanstack/react-router";
import { Button } from "@/components/ui/button";
import { alreadyOwned, hasFit, returnRisk, type FitAnswer } from "@/lib/fit-logic";
import { updateFit, useFit } from "@/lib/fit-store";
import { getProduct } from "@/lib/stylefit-data";
import { useShop, type CartLine } from "@/lib/stylefit-store";

export function LineNotes({ line }: { line: CartLine }) {
  const state = useFit();
  const { cart, addToCart, removeFromCart, setCartQuantity } = useShop();
  const product = getProduct(line.productId);
  if (!product) return null;
  const risk = returnRisk(product, line.size, state);
  const owned = alreadyOwned(product, line.colour, state.wardrobe);

  const switchSize = () => {
    const to = risk.switchTo;
    if (!to) return;
    const there = cart.find((l) => l.productId === line.productId && l.size === to && l.colour === line.colour)?.quantity ?? 0;
    removeFromCart(line.productId, line.size, line.colour);
    addToCart(line.productId, to, line.colour);
    setCartQuantity(line.productId, to, there + line.quantity, line.colour);
  };

  return (
    <div className="mt-2 space-y-2 text-sm">
      {hasFit(product) && (
        <div role="status" className={`flex flex-wrap items-center justify-between gap-2 rounded-xl px-3 py-2 ${risk.level === "High" ? "bg-destructive/10 text-destructive" : risk.level === "Medium" ? "bg-secondary" : "text-muted-foreground"}`}>
          <p><strong>{risk.level} return risk</strong>{risk.reasons.length > 0 && `: ${risk.reasons.join(", and ")}.`}</p>
          {risk.switchTo && <Button size="sm" className="rounded-full" onClick={switchSize}>Switch to {risk.switchTo}</Button>}
          {!state.recommended && product.sizes.includes("M") && <Link to="/size-guide" className="text-primary underline">Get your size</Link>}
        </div>
      )}
      {owned && <p className="text-muted-foreground">You already own something like this: {owned.name}.</p>}
    </div>
  );
}

const choices: Array<[FitAnswer, string]> = [["tight", "Too tight"], ["perfect", "Perfect"], ["loose", "Too loose"]];

export function FitQuestions() {
  const { pending } = useFit();
  const next = pending[0];
  const product = getProduct(next?.productId);
  if (!next || !product) return null;
  const done = (answer?: FitAnswer) =>
    updateFit((s) => ({ pending: s.pending.slice(1), answers: answer ? { ...s.answers, [next.productId]: answer } : s.answers }));

  return (
    <section className="mt-8 rounded-[1.5rem] bg-secondary p-5">
      <h2 className="font-serif text-2xl">How did it fit?</h2>
      <p className="mt-1 text-sm">{product.name}, size {next.size}</p>
      <div className="mt-3 flex flex-wrap gap-2">
        {choices.map(([value, label]) => <Button key={value} variant="outline" className="rounded-full" onClick={() => done(value)}>{label}</Button>)}
        <Button variant="ghost" onClick={() => done()}>Skip</Button>
      </div>
    </section>
  );
}
