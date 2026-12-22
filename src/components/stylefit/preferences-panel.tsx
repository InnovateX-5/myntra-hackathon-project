import type { ReactNode } from "react";
import { brands, colourHex, formatPrice, getProduct, sizes } from "@/lib/stylefit-data";
import { accessoryKinds, budgetPresets, isSize, paletteGroups, scopes, styleNames, styleOccasions, type Preferences } from "@/lib/stylist";

const styleCards: Record<(typeof styleNames)[number], string> = {
  "Streetwear": "boxy-photo-print-tee", "Old Money": "gold-button-navy-blazer", "Quiet Luxury": "noir-turtleneck-knit", "Minimalist": "midnight-oversized-tee",
  "Casual": "classic-denim-jacket", "Smart Casual": "midnight-pinstripe-shirt", "Formal": "double-breasted-blazer-dress", "Korean Fashion": "sage-drop-shoulder-sweatshirt",
  "Y2K": "cropped-heather-hoodie", "Vintage": "meadow-floral-midi", "Sporty": "volt-half-zip-training-top", "Athleisure": "motion-track-joggers",
  "Preppy": "campus-plaid-shirt", "Indie": "bagru-print-tiered-skirt", "Grunge": "ripped-boyfriend-jeans", "Luxury Fashion": "cherry-patent-point-mules", "Business Casual": "charcoal-tailored-blazer",
};

const chip = (on: boolean) => `rounded-full border px-3 py-1.5 text-xs transition-colors ${on ? "border-primary bg-primary text-primary-foreground" : "border-border hover:border-primary"}`;
const field = "h-10 w-full rounded-full border border-border bg-background px-3 text-sm";
const toggle = (list: string[], item: string) => (list.includes(item) ? list.filter((x) => x !== item) : [...list, item]);

function Chips({ label, items, selected, onPick }: { label: string; items: readonly string[]; selected: readonly string[]; onPick: (item: string) => void }) {
  return (
    <fieldset className="min-w-0">
      <legend className="mb-2 text-[10px] font-semibold uppercase tracking-[0.16em] text-muted-foreground">{label}</legend>
      <div className="flex flex-wrap gap-2">{items.map((item) => <button key={item} type="button" aria-pressed={selected.includes(item)} className={chip(selected.includes(item))} onClick={() => onPick(item)}>{item}</button>)}</div>
    </fieldset>
  );
}

function Choose({ label, value, options, onChange }: { label: string; value: string; options: readonly string[]; onChange: (value: string) => void }) {
  return (
    <label className="block min-w-0 text-[10px] font-semibold uppercase tracking-[0.16em] text-muted-foreground">{label}
      <select className={`${field} mt-1 font-normal normal-case tracking-normal text-foreground`} value={value} onChange={(e) => onChange(e.target.value)}>
        {options.map((option) => <option key={option}>{option}</option>)}
      </select>
    </label>
  );
}

function Section({ title, hint, open, children }: { title: string; hint: string; open?: boolean; children: ReactNode }) {
  return (
    <details open={open} className="group rounded-[1.25rem] border border-border bg-card">
      <summary className="flex cursor-pointer list-none items-center justify-between gap-3 px-5 py-4">
        <span className="font-serif text-xl">{title}</span>
        <span className="truncate text-xs text-muted-foreground">{hint}</span>
      </summary>
      <div className="space-y-5 border-t border-border px-5 py-5">{children}</div>
    </details>
  );
}

function Swatches({ label, selected, crossed, onPick }: { label: string; selected: string[]; crossed?: boolean; onPick: (colour: string) => void }) {
  return (
    <fieldset>
      <legend className="mb-2 text-[10px] font-semibold uppercase tracking-[0.16em] text-muted-foreground">{label}</legend>
      <div className="flex flex-wrap gap-2.5">
        {Object.entries(colourHex).map(([name, hex]) => {
          const on = selected.includes(name);
          return (
            <button key={name} type="button" title={name} aria-label={`${label}: ${name}`} aria-pressed={on} onClick={() => onPick(name)}
              className={`flex h-8 w-8 items-center justify-center rounded-full border text-sm font-bold transition-transform hover:scale-110 ${on ? "scale-110 border-primary ring-2 ring-primary ring-offset-2" : "border-border"}`} style={{ backgroundColor: hex }}>
              {on && <span className="rounded-full bg-background px-1 text-[10px] leading-4 text-foreground">{crossed ? "✕" : "✓"}</span>}
            </button>
          );
        })}
      </div>
      {selected.length > 0 && <p className="mt-2 text-xs capitalize text-muted-foreground">{selected.join(", ")}</p>}
    </fieldset>
  );
}

export function BudgetPicker({ prefs, onChange }: { prefs: Preferences; onChange: (next: Preferences) => void }) {
  const preset = budgetPresets.find((b) => b.min === prefs.budgetMin && b.max === prefs.budgetMax);
  return (
    <div>
      <div className="flex flex-wrap gap-2">
        {budgetPresets.map((b) => <button key={b.label} type="button" aria-pressed={preset === b} className={chip(preset === b)} onClick={() => onChange({ ...prefs, budgetMin: b.min, budgetMax: b.max })}>{b.label}</button>)}
      </div>
      <label className="mt-3 block max-w-xs text-xs text-muted-foreground">Custom budget (maximum total, ₹)
        <input type="number" min={0} step={100} inputMode="numeric" aria-label="Custom budget" className={`${field} mt-1 text-foreground`} value={preset || !prefs.budgetMax ? "" : prefs.budgetMax} placeholder="e.g. 4200"
          onChange={(e) => onChange({ ...prefs, budgetMin: 0, budgetMax: Math.max(0, Math.floor(Number(e.target.value) || 0)) })} />
      </label>
      <p className="mt-2 text-xs text-muted-foreground">{prefs.budgetMax ? `The whole outfit will total no more than ${formatPrice(prefs.budgetMax)}.` : "No limit on the outfit total."}</p>
    </div>
  );
}

export function PreferencesPanel({ prefs, onChange }: { prefs: Preferences; onChange: (next: Preferences) => void }) {
  const set = <K extends keyof Preferences>(key: K, value: Preferences[K]) => onChange({ ...prefs, [key]: value });
  return (
    <div className="space-y-3">
      <Section title="About you" hint={`${prefs.gender} · ${prefs.size} · ${prefs.fit}`} open>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
          <Choose label="Shop for" value={prefs.gender} options={["Female", "Male", "Unisex"]} onChange={(v) => set("gender", v === "Male" ? "Male" : v === "Unisex" ? "Unisex" : "Female")} />
          <Choose label="Age group" value={prefs.age} options={["13–17", "18–24", "25–34", "35–44", "45+"]} onChange={(v) => set("age", v)} />
          <label className="block text-[10px] font-semibold uppercase tracking-[0.16em] text-muted-foreground">Height (cm)
            <input type="number" min={130} max={220} className={`${field} mt-1 font-normal text-foreground`} value={prefs.height || ""} onChange={(e) => set("height", Number(e.target.value))} />
          </label>
          <Choose label="Clothing size" value={prefs.size} options={sizes} onChange={(v) => set("size", isSize(v) ?? "M")} />
          <Choose label="Body fit" value={prefs.fit} options={["Slim", "Regular", "Relaxed", "Oversized"]} onChange={(v) => set("fit", v)} />
        </div>
        <Chips label="Preferred brands" items={brands} selected={prefs.brands} onPick={(b) => set("brands", toggle(prefs.brands, b))} />
        <div><p className="mb-2 text-[10px] font-semibold uppercase tracking-[0.16em] text-muted-foreground">Budget range</p><BudgetPicker prefs={prefs} onChange={onChange} /></div>
      </Section>

      <Section title="Style" hint={prefs.styles.join(", ") || "Pick any number"} open>
        <div className="grid grid-cols-3 gap-2 sm:grid-cols-4 lg:grid-cols-6">
          {styleNames.map((style) => {
            const on = prefs.styles.includes(style);
            return (
              <button key={style} type="button" aria-pressed={on} onClick={() => set("styles", toggle(prefs.styles, style))} className={`relative overflow-hidden rounded-2xl border-2 text-left transition-all ${on ? "border-primary shadow-lg" : "border-transparent hover:-translate-y-0.5"}`}>
                <img src={getProduct(styleCards[style])?.photo ?? "/stylefit/campaign-hero.jpg"} alt="" loading="lazy" className="aspect-[4/5] w-full object-cover" />
                <span className={`absolute inset-x-0 bottom-0 px-2 py-1.5 text-[11px] font-semibold leading-tight ${on ? "bg-primary text-primary-foreground" : "bg-background/90 text-foreground"}`}>{on ? "✓ " : ""}{style}</span>
              </button>
            );
          })}
        </div>
      </Section>

      <Section title="Occasion" hint={prefs.occasion} open>
        <Chips label="Where are you going?" items={styleOccasions} selected={[prefs.occasion]} onPick={(v) => set("occasion", styleOccasions.find((o) => o === v) ?? prefs.occasion)} />
      </Section>

      <Section title="Colours" hint={[...prefs.palettes, ...prefs.liked].join(", ") || "Anything goes"}>
        <Chips label="Palettes" items={[...Object.keys(paletteGroups), "Monochrome"]} selected={prefs.palettes} onPick={(p) => set("palettes", toggle(prefs.palettes, p))} />
        <Swatches label="Favourite colours" selected={prefs.liked} onPick={(c) => onChange({ ...prefs, liked: toggle(prefs.liked, c), disliked: prefs.disliked.filter((x) => x !== c) })} />
        <Swatches label="Colours you dislike" crossed selected={prefs.disliked} onPick={(c) => onChange({ ...prefs, disliked: toggle(prefs.disliked, c), liked: prefs.liked.filter((x) => x !== c) })} />
      </Section>

      <Section title="Outfit details" hint={prefs.scope}>
        <Chips label="What do you need?" items={scopes} selected={[prefs.scope]} onPick={(v) => set("scope", scopes.find((s) => s === v) ?? "Full outfit")} />
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          <Choose label="Loose or fitted" value={prefs.silhouette} options={["Any", "Loose", "Fitted"]} onChange={(v) => set("silhouette", v)} />
          <Choose label="Layering" value={prefs.layering} options={["Auto", "Layered", "No layers"]} onChange={(v) => set("layering", v)} />
          <Choose label="Sleeve length" value={prefs.sleeve} options={["Any", "Sleeveless", "Short", "Long"]} onChange={(v) => set("sleeve", v)} />
          <Choose label="Neck style" value={prefs.neck} options={["Any", "Crew", "V", "Polo", "Collar", "Turtle", "Square", "Halter", "Off-shoulder", "Hood"]} onChange={(v) => set("neck", v)} />
          <Choose label="Jeans fitting" value={prefs.jeans} options={["Any", "Baggy", "Straight", "Slim", "Wide"]} onChange={(v) => set("jeans", v)} />
          <Choose label="Shoe type" value={prefs.shoe} options={["Any", "Sneakers", "Running", "Formal", "Loafers", "Boots", "Sandals", "Heels"]} onChange={(v) => set("shoe", v)} />
          <Choose label="Season" value={prefs.season} options={["Any", "Summer", "Winter"]} onChange={(v) => set("season", v)} />
        </div>
        <Chips label="Accessories" items={accessoryKinds} selected={prefs.accessories} onPick={(a) => set("accessories", toggle(prefs.accessories, a))} />
      </Section>
    </div>
  );
}
