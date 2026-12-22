import { useEffect, useMemo, useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { z } from "zod";
import { ArrowRight, Check, Search, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { ProductCard, ProductRow } from "@/components/stylefit/product-card";
import {
  allColours,
  allStyles,
  brands,
  departments,
  filterProducts,
  getProduct,
  occasions,
  productCategories,
  products,
  sizes,
  sortProducts,
  subcategories,
  type BudgetRange,
  type ProductFilters,
  type ShopSize,
  type SortKey,
} from "@/lib/stylefit-data";
import { useShop } from "@/lib/stylefit-store";

const searchSchema = z.object({
  category: z.string().optional(),
  occasion: z.string().optional(),
  budget: z.string().optional(),
  size: z.string().optional(),
  q: z.string().optional(),
  dept: z.string().optional(),
  type: z.string().optional(),
  brand: z.string().optional(),
  colour: z.string().optional(),
  style: z.string().optional(),
  sort: z.string().optional(),
});

const budgetKeys: BudgetRange[] = ["all", "under-1000", "under-3000", "3000-5000", "above-5000"];
const sortOptions: Array<{ value: SortKey; label: string }> = [
  { value: "popular", label: "Popularity" },
  { value: "newest", label: "Newest arrivals" },
  { value: "price-low", label: "Price: low to high" },
  { value: "price-high", label: "Price: high to low" },
  { value: "discount", label: "Biggest discount" },
];
const allSizes: ShopSize[] = [...sizes, "UK 3", "UK 4", "UK 5", "UK 6", "UK 7", "UK 8", "UK 9", "UK 10", "UK 11"];
const PAGE = 24;
const withAll = (label: string, items: readonly string[]) => [{ value: "all", label }, ...items.map((item) => ({ value: item, label: item.charAt(0).toUpperCase() + item.slice(1) }))];

export const Route = createFileRoute("/")({
  validateSearch: searchSchema,
  component: Index,
  head: () => ({
    meta: [
      { title: "Shop the edit | StyleFit" },
      { name: "description", content: "Shop versatile fashion, discover your fit, and build outfits you love at StyleFit." },
      { property: "og:title", content: "Shop the edit | StyleFit" },
      { property: "og:description", content: "Discover considered pieces for real-life plans, with thoughtful fit guidance." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
});

type SearchKey = keyof z.infer<typeof searchSchema>;

function FilterSelect({
  label,
  value,
  options,
  onChange,
}: {
  label: string;
  value: string;
  options: Array<{ value: string; label: string }>;
  onChange: (value: string) => void;
}) {
  return (
    <label className="flex min-w-0 flex-col gap-1.5">
      <span className="text-[10px] font-semibold uppercase tracking-[0.16em] text-muted-foreground">{label}</span>
      <Select value={value} onValueChange={onChange}>
        <SelectTrigger aria-label={label} className="h-10 rounded-full border-border bg-background px-4 text-xs sm:text-sm">
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          {options.map((option) => <SelectItem key={option.value} value={option.value}>{option.label}</SelectItem>)}
        </SelectContent>
      </Select>
    </label>
  );
}

function Index() {
  const search = Route.useSearch();
  const navigate = Route.useNavigate();
  const [searchText, setSearchText] = useState(search.q ?? "");

  const [shown, setShown] = useState(PAGE);
  const { recentlyViewed } = useShop();

  const filters = useMemo<ProductFilters>(() => ({
    category: productCategories.find((item) => item === search.category) ?? "all",
    occasion: occasions.find((item) => item === search.occasion) ?? "all",
    budget: budgetKeys.find((item) => item === search.budget) ?? "all",
    size: allSizes.find((item) => item === search.size) ?? "all",
    department: departments.find((item) => item === search.dept) ?? "all",
    subcategory: search.type ?? "all",
    brand: search.brand ?? "all",
    colour: search.colour ?? "all",
    style: search.style ?? "all",
    search: search.q ?? "",
  }), [search]);
  const sort = sortOptions.find((item) => item.value === search.sort)?.value ?? "popular";
  // The eight signature pieces lead the default view.
  const visibleProducts = useMemo(() => {
    const matched = filterProducts(products, filters);
    return search.sort ? sortProducts(matched, sort) : matched;
  }, [filters, search.sort, sort]);
  const recent = recentlyViewed.flatMap((id) => getProduct(id) ?? []).slice(0, 4);

  useEffect(() => { setShown(PAGE); }, [filters, sort]);

  function updateSearch(key: SearchKey, value: string) {
    void navigate({
      search: (previous) => {
        const next = { ...previous };
        if (!value || value === "all") delete next[key];
        else next[key] = value;
        return next;
      },
    }).catch(() => undefined);
  }

  return (
    <main>
      <section className="mx-auto grid max-w-[1440px] grid-cols-1 gap-4 px-4 pb-10 pt-5 sm:px-7 md:grid-cols-[0.95fr_1.05fr] md:gap-6 md:px-10 md:pb-16 md:pt-8">
        <div className="flex min-h-[440px] flex-col justify-center rounded-[1.6rem] bg-secondary px-7 py-10 sm:px-12 md:min-h-[590px] md:px-14 lg:px-[4.5rem]">
          <p className="mb-5 flex items-center gap-2 text-[10px] font-semibold uppercase tracking-[0.21em] text-primary sm:text-xs"><Sparkles className="h-4 w-4" /> The new season edit</p>
          <h1 className="max-w-[600px] font-serif text-[clamp(3.2rem,7vw,6.8rem)] leading-[0.96] tracking-[-0.055em] text-foreground">Get dressed for <span className="italic text-primary">all of you.</span></h1>
          <p className="mt-6 max-w-md text-sm leading-7 text-muted-foreground sm:text-base">Easy pieces, thoughtful fits, and a little more joy in getting ready.</p>
          <div className="mt-8 flex flex-wrap items-center gap-3">
            <a href="#collection"><Button size="lg" className="h-12 rounded-full px-6">Shop the edit <ArrowRight className="h-4 w-4" /></Button></a>
            <Link to="/studio"><Button variant="outline" size="lg" className="h-12 rounded-full border-foreground/20 bg-transparent px-6">Build an outfit</Button></Link>
          </div>
          <div className="mt-10 flex flex-wrap gap-x-6 gap-y-2 text-[11px] text-muted-foreground">
            <span className="inline-flex items-center gap-2"><Check className="h-3.5 w-3.5 text-primary" />Complimentary delivery over ₹5,000</span>
            <span className="inline-flex items-center gap-2"><Check className="h-3.5 w-3.5 text-primary" />Made for repeat wear</span>
          </div>
        </div>
        <div className="relative min-h-[420px] overflow-hidden rounded-[1.6rem] bg-accent md:min-h-[590px]">
          <img src="/stylefit/campaign-hero.jpg" alt="StyleFit campaign look in warm ivory and cocoa tones" fetchPriority="high" className="absolute inset-0 h-full w-full object-cover object-center" />
          <div className="absolute bottom-5 left-5 right-5 flex items-end justify-between gap-3 rounded-2xl bg-background/85 p-4 backdrop-blur-sm sm:bottom-7 sm:left-7 sm:right-7 sm:p-5">
            <div className="min-w-0"><p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-primary">A little more you</p><p className="mt-1 truncate font-serif text-xl text-foreground sm:text-2xl">The everyday, reimagined</p></div>
            <Link to="/studio" aria-label="Open the outfit studio" className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-primary text-primary-foreground transition-transform hover:scale-105"><ArrowRight className="h-4 w-4" /></Link>
          </div>
        </div>
      </section>

      <section id="collection" className="mx-auto max-w-[1440px] px-4 pb-14 pt-2 sm:px-7 md:px-10 md:pb-20">
        <div className="mb-7 flex flex-wrap items-end justify-between gap-4">
          <div><p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-primary">Find your next favorite</p><h2 className="mt-2 font-serif text-4xl tracking-[-0.035em] text-foreground sm:text-5xl">The considered edit</h2></div>
          <p className="text-sm text-muted-foreground">{visibleProducts.length} pieces to make your own</p>
        </div>
        <div className="mb-8 grid grid-cols-2 gap-3 rounded-[1.4rem] border border-border bg-card p-4 sm:grid-cols-3 sm:gap-4 sm:p-5 lg:grid-cols-6">
          <FilterSelect label="Department" value={filters.department ?? "all"} onChange={(value) => updateSearch("dept", value)} options={withAll("Everyone", departments)} />
          <FilterSelect label="Category" value={filters.category ?? "all"} onChange={(value) => updateSearch("category", value)} options={withAll("All pieces", productCategories)} />
          <FilterSelect label="Type" value={filters.subcategory ?? "all"} onChange={(value) => updateSearch("type", value)} options={withAll("All types", subcategories)} />
          <FilterSelect label="Brand" value={filters.brand ?? "all"} onChange={(value) => updateSearch("brand", value)} options={withAll("All brands", brands)} />
          <FilterSelect label="Style" value={filters.style ?? "all"} onChange={(value) => updateSearch("style", value)} options={withAll("Any style", allStyles)} />
          <FilterSelect label="Colour" value={filters.colour ?? "all"} onChange={(value) => updateSearch("colour", value)} options={withAll("Any colour", allColours)} />
          <FilterSelect label="Occasion" value={filters.occasion ?? "all"} onChange={(value) => updateSearch("occasion", value)} options={withAll("Any occasion", occasions)} />
          <FilterSelect label="Budget" value={filters.budget ?? "all"} onChange={(value) => updateSearch("budget", value)} options={[{ value: "all", label: "Any price" }, { value: "under-1000", label: "Under ₹1,000" }, { value: "under-3000", label: "Under ₹3,000" }, { value: "3000-5000", label: "₹3,000–₹5,000" }, { value: "above-5000", label: "₹5,000+" }]} />
          <FilterSelect label="Size" value={filters.size ?? "all"} onChange={(value) => updateSearch("size", value)} options={withAll("All sizes", allSizes)} />
          <FilterSelect label="Sort by" value={sort} onChange={(value) => updateSearch("sort", value)} options={sortOptions} />
          <form onSubmit={(event) => { event.preventDefault(); updateSearch("q", searchText.trim()); }} className="col-span-2 flex min-w-0 flex-col gap-1.5 sm:col-span-2">
            <label htmlFor="catalog-search" className="text-[10px] font-semibold uppercase tracking-[0.16em] text-muted-foreground">Search</label>
            <div className="relative"><Search className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" /><Input id="catalog-search" value={searchText} onChange={(event) => setSearchText(event.target.value)} placeholder="Try linen, sneakers..." className="h-10 rounded-full border-border bg-background pl-10 pr-4 text-sm" /><button type="submit" className="sr-only">Search products</button></div>
          </form>
        </div>
        {visibleProducts.length > 0 ? (
          <>
            <div className="grid grid-cols-2 gap-x-3 gap-y-8 sm:gap-x-5 sm:gap-y-10 lg:grid-cols-4 lg:gap-x-6">
              {visibleProducts.slice(0, shown).map((product) => <ProductCard key={product.id} product={product} />)}
            </div>
            {shown < visibleProducts.length && <div className="mt-10 text-center"><Button variant="outline" className="rounded-full px-8" onClick={() => setShown((count) => count + PAGE)}>Show more ({visibleProducts.length - shown} left)</Button></div>}
          </>
        ) : (
          <div className="rounded-[1.4rem] border border-dashed border-border bg-card px-6 py-16 text-center">
            <p className="font-serif text-2xl text-foreground">No pieces found just yet.</p><p className="mt-2 text-sm text-muted-foreground">Try adjusting a filter or searching for something else.</p>
            <Button variant="outline" className="mt-5 rounded-full" onClick={() => { setSearchText(""); void navigate({ search: {} }).catch(() => undefined); }}>Clear all filters</Button>
          </div>
        )}
        <ProductRow title="Recently viewed" items={recent} />
      </section>

      <section className="mx-4 mb-14 rounded-[1.6rem] bg-primary px-6 py-10 text-primary-foreground sm:mx-7 sm:px-10 md:mx-10 md:mb-20 md:flex md:items-center md:justify-between md:gap-8 md:px-14 md:py-12">
        <div className="max-w-2xl"><p className="text-[10px] font-semibold uppercase tracking-[0.2em] opacity-75">Your wardrobe, your rules</p><h2 className="mt-3 font-serif text-3xl leading-tight sm:text-4xl">Good pieces. Better combinations.</h2><p className="mt-3 max-w-lg text-sm leading-6 opacity-80">Put together a look, find the right size, and save the outfits you want to come back to.</p></div>
        <div className="mt-6 flex shrink-0 flex-wrap gap-3 md:mt-0"><Link to="/studio"><Button variant="secondary" size="lg" className="h-12 rounded-full px-6">Open outfit studio <ArrowRight className="h-4 w-4" /></Button></Link><Link to="/size-guide" className="inline-flex h-12 items-center px-2 text-sm font-medium text-primary-foreground underline-offset-4 hover:underline">Find your size</Link></div>
      </section>
      <footer className="border-t border-border px-4 py-8 text-center text-xs text-muted-foreground sm:px-7 md:px-10"><span className="font-semibold tracking-[0.16em] text-foreground">STYLEFIT</span><span className="mx-2">·</span>Style that feels like you.</footer>
    </main>
  );
}
