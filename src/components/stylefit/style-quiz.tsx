import { useState } from "react";
import { Button } from "@/components/ui/button";
import { ProductCard } from "@/components/stylefit/product-card";
import { colourHex, products } from "@/lib/stylefit-data";
import { profileFor, quiz, quizResult } from "@/lib/style-quiz";

export function StyleQuiz({ gender, onApply }: { gender: "Female" | "Male" | "Unisex"; onApply: (style: string) => void }) {
  const [answers, setAnswers] = useState<number[]>([]);
  const question = quiz[answers.length];

  if (question) {
    return (
      <section className="mx-auto max-w-2xl rounded-[1.5rem] border border-border bg-card p-6 sm:p-8">
        <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-primary">Discover your style · {answers.length + 1} of {quiz.length}</p>
        <div className="mt-3 h-1.5 rounded-full bg-secondary"><div className="h-full rounded-full bg-primary transition-all" style={{ width: `${(answers.length / quiz.length) * 100}%` }} /></div>
        <h2 className="mt-5 font-serif text-2xl sm:text-3xl">{question.question}</h2>
        <div className="mt-5 grid gap-3 sm:grid-cols-2">
          {question.options.map((option, index) => <button key={option.label} type="button" onClick={() => setAnswers([...answers, index])} className="rounded-2xl border border-border p-4 text-left text-sm transition-all hover:-translate-y-0.5 hover:border-primary hover:bg-secondary">{option.label}</button>)}
        </div>
        {answers.length > 0 && <Button variant="ghost" className="mt-4 rounded-full" onClick={() => setAnswers(answers.slice(0, -1))}>Back</Button>}
      </section>
    );
  }

  const style = quizResult(answers);
  const profile = profileFor(style);
  const picks = products.filter((p) => p.styles.includes(style) && p.stock > 0 && !p.tags.includes("statement") && (gender === "Unisex" ? p.department === "Unisex" : p.department !== (gender === "Male" ? "Women" : "Men"))).toSorted((a, b) => b.rating - a.rating || b.reviews - a.reviews);
  // One pick per slot first, so the recommendations are not eight of the same thing.
  const varied = [...new Map(picks.toReversed().map((p) => [p.slot, p])).values()].toReversed().slice(0, 8);

  return (
    <section>
      <div className="rounded-[1.5rem] bg-secondary p-6 sm:p-10">
        <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-primary">Your style profile</p>
        <h2 className="mt-2 font-serif text-4xl sm:text-5xl">{profile.title}</h2>
        <p className="mt-3 max-w-xl text-sm text-muted-foreground">{profile.about}</p>
        <div className="mt-4 flex items-center gap-2">{profile.colours.map((c) => <span key={c} title={c} className="h-8 w-8 rounded-full border border-border" style={{ backgroundColor: colourHex[c] }} />)}<span className="ml-1 text-xs capitalize text-muted-foreground">{profile.colours.join(" · ")}</span></div>
        <div className="mt-6 flex flex-wrap gap-3">
          <Button className="rounded-full" onClick={() => onApply(style)}>Style me this way</Button>
          <Button variant="outline" className="rounded-full" onClick={() => setAnswers([])}>Retake quiz</Button>
        </div>
      </div>
      <h3 className="mb-4 mt-8 font-serif text-2xl">Picked for you</h3>
      <div className="grid grid-cols-2 gap-x-3 gap-y-8 sm:gap-x-5 lg:grid-cols-4">{varied.map((p) => <ProductCard key={p.id} product={p} />)}</div>
    </section>
  );
}
