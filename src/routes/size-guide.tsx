import { useState, type FormEvent } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, Check, Ruler, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { updateFit } from "@/lib/fit-store";
import { recommendSize, type FitPreference, type SizeRecommendation } from "@/lib/stylefit-data";

export const Route = createFileRoute("/size-guide")({
  component: SizeGuidePage,
  head: () => ({
    meta: [
      { title: "Smart size guide | StyleFit" },
      { name: "description", content: "Get a starting size recommendation from your height, weight, and preferred fit." },
      { property: "og:title", content: "Smart size guide | StyleFit" },
      { property: "og:description", content: "A quick, friendly size recommendation from StyleFit." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
});

function SizeGuidePage() {
  const [height, setHeight] = useState("");
  const [weight, setWeight] = useState("");
  const [fit, setFit] = useState<FitPreference>("regular");
  const [recommendation, setRecommendation] = useState<SizeRecommendation | null>(null);

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const heightValue = Number(height);
    const weightValue = Number(weight);
    if (heightValue < 130 || heightValue > 220 || weightValue < 35 || weightValue > 200) return;
    const result = recommendSize(heightValue, weightValue, fit);
    setRecommendation(result);
    updateFit(() => ({ recommended: result.size }));
  }

  return (
    <main className="mx-auto max-w-[1180px] px-4 pb-16 pt-8 sm:px-7 md:px-10 md:pt-12">
      <div className="mb-8"><p className="flex items-center gap-2 text-[10px] font-semibold uppercase tracking-[0.2em] text-primary"><Ruler className="h-4 w-4" /> Your fit, made simpler</p><h1 className="mt-3 font-serif text-4xl leading-tight tracking-[-0.04em] text-foreground sm:text-5xl">A better place to start.</h1><p className="mt-3 max-w-2xl text-sm leading-6 text-muted-foreground">Share a little about your proportions and the fit you love. We’ll suggest a size to try first.</p></div>
      <div className="grid gap-5 lg:grid-cols-[1.05fr_0.95fr]">
        <form onSubmit={handleSubmit} className="rounded-[1.5rem] border border-border bg-card p-5 sm:p-8">
          <div className="mb-6"><p className="text-[10px] font-semibold uppercase tracking-[0.17em] text-primary">Quick fit check</p><h2 className="mt-1 font-serif text-2xl text-foreground">Tell us what feels right.</h2></div>
          <div className="grid gap-5 sm:grid-cols-2">
            <label className="flex flex-col gap-2"><span className="text-sm font-medium text-foreground">Height</span><div className="relative"><Input type="number" min="130" max="220" required value={height} onChange={(event) => setHeight(event.target.value)} placeholder="e.g. 168" className="h-12 rounded-xl pr-14" /><span className="absolute right-4 top-1/2 -translate-y-1/2 text-xs text-muted-foreground">cm</span></div><span className="text-xs text-muted-foreground">Between 130 and 220 cm</span></label>
            <label className="flex flex-col gap-2"><span className="text-sm font-medium text-foreground">Weight</span><div className="relative"><Input type="number" min="35" max="200" required value={weight} onChange={(event) => setWeight(event.target.value)} placeholder="e.g. 64" className="h-12 rounded-xl pr-14" /><span className="absolute right-4 top-1/2 -translate-y-1/2 text-xs text-muted-foreground">kg</span></div><span className="text-xs text-muted-foreground">Between 35 and 200 kg</span></label>
          </div>
          <label className="mt-5 flex flex-col gap-2"><span className="text-sm font-medium text-foreground">Your preferred fit</span><Select value={fit} onValueChange={(value) => setFit(value === "slim" || value === "relaxed" ? value : "regular")}><SelectTrigger aria-label="Your preferred fit" className="h-12 rounded-xl"><SelectValue /></SelectTrigger><SelectContent><SelectItem value="slim">Close and streamlined</SelectItem><SelectItem value="regular">Just-right, not too snug</SelectItem><SelectItem value="relaxed">A little extra room</SelectItem></SelectContent></Select></label>
          <Button type="submit" className="mt-7 h-12 w-full rounded-full">Find my starting size <Sparkles className="h-4 w-4" /></Button>
          <p className="mt-4 text-center text-xs leading-5 text-muted-foreground">A helpful estimate, not a guarantee. Cut and fabric can vary by piece.</p>
        </form>
        <section className="flex flex-col justify-between rounded-[1.5rem] bg-secondary p-6 sm:p-8" aria-live="polite">
          {recommendation ? (
            <>
              <div><p className="text-[10px] font-semibold uppercase tracking-[0.17em] text-primary">Your starting point</p><div className="mt-5 flex items-end justify-between gap-3"><div><p className="font-serif text-7xl leading-none text-foreground">{recommendation.size}</p><p className="mt-2 text-sm text-muted-foreground">We’d start here.</p></div><span className="rounded-full bg-background px-3 py-2 text-xs font-semibold text-primary">{recommendation.confidence}% match</span></div></div>
              <div className="mt-8"><div className="mb-2 flex justify-between text-xs text-muted-foreground"><span>Fit confidence</span><span>{recommendation.confidence}%</span></div><div className="h-2 overflow-hidden rounded-full bg-background"><div className="h-full rounded-full bg-primary transition-all" style={{ width: `${recommendation.confidence}%` }} /></div><div className="mt-5 space-y-3 text-sm text-foreground"><p className="flex items-start gap-2"><Check className="mt-0.5 h-4 w-4 shrink-0 text-primary" />Based on your height, weight, and preferred fit.</p><p className="flex items-start gap-2"><Check className="mt-0.5 h-4 w-4 shrink-0 text-primary" />Use the product notes for a final check before ordering.</p></div></div>
              <Link to="/" className="mt-8 inline-flex h-11 items-center justify-center gap-2 rounded-full bg-primary px-5 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary/90">Shop your size <ArrowRight className="h-4 w-4" /></Link>
            </>
          ) : (
            <><div><span className="inline-flex h-12 w-12 items-center justify-center rounded-full bg-background text-primary"><Ruler className="h-5 w-5" /></span><p className="mt-8 text-[10px] font-semibold uppercase tracking-[0.17em] text-primary">Made for your kind of comfort</p><h2 className="mt-2 max-w-sm font-serif text-3xl leading-tight text-foreground">A little guidance goes a long way.</h2><p className="mt-3 max-w-sm text-sm leading-6 text-muted-foreground">Your recommendation will show up here with a confidence score and a few fit notes.</p></div><div className="mt-8 grid grid-cols-3 gap-2 border-t border-border/80 pt-5 text-center"><div><p className="font-serif text-xl text-foreground">01</p><p className="mt-1 text-[10px] uppercase tracking-[0.12em] text-muted-foreground">Height</p></div><div><p className="font-serif text-xl text-foreground">02</p><p className="mt-1 text-[10px] uppercase tracking-[0.12em] text-muted-foreground">Weight</p></div><div><p className="font-serif text-xl text-foreground">03</p><p className="mt-1 text-[10px] uppercase tracking-[0.12em] text-muted-foreground">Your fit</p></div></div></>
          )}
        </section>
      </div>
    </main>
  );
}