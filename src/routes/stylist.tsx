import { useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { LookCard } from "@/components/stylefit/look-card";
import { BudgetPicker, PreferencesPanel } from "@/components/stylefit/preferences-panel";
import { CompareView, LookList, type Comparable } from "@/components/stylefit/saved-looks";
import { StyleQuiz } from "@/components/stylefit/style-quiz";
import { StylistChat } from "@/components/stylefit/stylist-chat";
import type { Slot } from "@/lib/stylefit-data";
import { useShop } from "@/lib/stylefit-store";
import { generate, type Preferences } from "@/lib/stylist";
import { respond } from "@/lib/stylist-chat";
import { rewriteRequest } from "@/lib/stylist-ai";
import { freshSession, useStylistSession } from "@/lib/stylist-session";

export const Route = createFileRoute("/stylist")({
  component: StylistPage,
  head: () => ({ meta: [{ title: "AI Stylist | StyleFit" }, { name: "description", content: "Personalised outfits from the StyleFit catalogue for your occasion, style and budget." }] }),
});

const tabs = ["Style me", "Budget stylist", "Discover your style", "My outfits"] as const;

function StylistPage() {
  const { savedLooks, generatedLooks, recordGenerated } = useShop();
  const [session, setSession, ready] = useStylistSession();
  const [tab, setTab] = useState<(typeof tabs)[number]>("Style me");
  const [busy, setBusy] = useState(false);
  const [compared, setCompared] = useState<Comparable[]>([]);
  const { prefs, used, looks, chat, message, round } = session;

  const setPrefs = (next: Preferences) => setSession((s) => ({ ...s, prefs: next }));
  const compare = (look: Comparable) => setCompared((list) => (list.some((l) => l.key === look.key) ? list.filter((l) => l.key !== look.key) : [...list.slice(-1), look]));
  const remember = (made: ReturnType<typeof generate>["looks"], occasion: string) => recordGenerated(made.map((look) => ({ name: `${look.direction} for ${occasion}`, selection: look.selection })));

  function run(next: Preferences) {
    const made = generate(next);
    setSession((s) => ({ ...s, prefs: next, used: next, looks: made.looks, message: made.message, round: s.round + 1 }));
    remember(made.looks, next.occasion);
    setCompared([]);
  }

  async function ask(text: string) {
    setBusy(true);
    setSession((s) => ({ ...s, chat: [...s.chat, { from: "you", text }] }));
    let result = respond(text, prefs, looks, 0);
    // Only ask the server for help when the built-in rules did not understand.
    if (result.reply.startsWith("I can change")) {
      try {
        const { command } = await rewriteRequest({ data: { message: text.slice(0, 300) } });
        if (command) result = respond(command, prefs, looks, 0);
      } catch (error) {
        console.error("Stylist AI request failed", error);
      }
    }
    const regenerated = result.looks !== looks && result.edited === undefined;
    setSession((s) => ({
      ...s,
      prefs: result.prefs,
      used: result.prefs,
      looks: result.looks,
      message: "",
      round: regenerated ? s.round + 1 : s.round,
      chat: [...s.chat, { from: "stylist", text: result.reply }],
    }));
    if (regenerated) { remember(result.looks, result.prefs.occasion); setCompared([]); }
    setBusy(false);
  }

  function replace(index: number, slot: Slot, productId: string) {
    setSession((s) => ({ ...s, looks: s.looks.map((look, i) => (i === index ? { ...look, selection: { ...look.selection, [slot]: productId } } : look)) }));
    setCompared((list) => list.filter((l) => l.key !== `current-${index}`));
  }

  const results = (
    <div className="space-y-5">
      <CompareView pair={compared} onClear={() => setCompared([])} />
      {message && <p role="status" className="rounded-2xl border border-dashed border-border p-6 text-sm">{message}</p>}
      {looks.length === 0 && !message && (
        <div className="rounded-[1.5rem] bg-secondary p-8 text-center"><p className="font-serif text-2xl">Your outfits will appear here.</p><p className="mt-2 text-sm text-muted-foreground">Set your preferences, then generate. Every piece comes from the StyleFit catalogue.</p></div>
      )}
      {looks.map((look, index) => (
        <LookCard key={`${round}-${index}`} number={index + 1} look={look} prefs={used} comparing={compared.some((c) => c.key === `current-${index}`)}
          onReplace={(slot, id) => replace(index, slot, id)} onCompare={() => compare({ key: `current-${index}`, name: `Look ${index + 1} · ${look.direction}`, selection: look.selection })} />
      ))}
    </div>
  );

  return (
    <main className="mx-auto max-w-[1440px] px-4 pb-16 pt-8 sm:px-7 md:px-10">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="flex items-center gap-2 text-[10px] font-semibold uppercase tracking-[0.2em] text-primary"><Sparkles className="h-4 w-4" /> Personal fashion assistant</p>
          <h1 className="mt-2 font-serif text-4xl tracking-[-0.04em] sm:text-5xl">AI Stylist</h1>
        </div>
        {(chat.length > 0 || looks.length > 0) && <Button variant="ghost" className="rounded-full" onClick={() => { setSession(freshSession); setCompared([]); }}>Start over</Button>}
      </div>
      <div className="mt-6 flex gap-2 overflow-x-auto pb-1" role="tablist">
        {tabs.map((name) => <button key={name} type="button" role="tab" aria-selected={tab === name} onClick={() => setTab(name)} className={`shrink-0 rounded-full border px-4 py-2 text-sm ${tab === name ? "border-primary bg-primary text-primary-foreground" : "border-border"}`}>{name}</button>)}
      </div>

      {tab === "Discover your style" && <div className="mt-6"><StyleQuiz gender={prefs.gender} onApply={(style) => { setTab("Style me"); run({ ...prefs, styles: [style] }); }} /></div>}

      {tab === "My outfits" && (
        <div className="mt-6 space-y-8">
          <CompareView pair={compared} onClear={() => setCompared([])} />
          <LookList title="Favourite outfits" looks={savedLooks} compared={compared} onCompare={compare} removable />
          <LookList title="Recently generated" looks={generatedLooks} compared={compared} onCompare={compare} />
        </div>
      )}

      {(tab === "Style me" || tab === "Budget stylist") && (
        <>
          <div className="mt-6 grid items-start gap-5 lg:grid-cols-[minmax(0,1.6fr)_minmax(320px,0.9fr)]">
            <div className="space-y-3">
              {tab === "Style me" ? <PreferencesPanel prefs={prefs} onChange={setPrefs} /> : (
                <section className="rounded-[1.5rem] border border-border bg-card p-5 sm:p-7">
                  <h2 className="font-serif text-2xl">Smart budget stylist</h2>
                  <p className="mb-4 mt-1 text-sm text-muted-foreground">The budget covers the whole outfit, not each item. Your style and occasion choices still apply.</p>
                  <BudgetPicker prefs={prefs} onChange={setPrefs} />
                </section>
              )}
              <Button size="lg" disabled={!ready} className="h-12 w-full rounded-full" onClick={() => run(prefs)}><Sparkles className="h-4 w-4" /> Generate my outfit</Button>
            </div>
            <div className="lg:sticky lg:top-24"><StylistChat messages={chat} busy={busy || !ready} onAsk={(text) => void ask(text)} /></div>
          </div>
          <div className="mt-8">{results}</div>
        </>
      )}
    </main>
  );
}
