import { useState } from "react";
import { Link } from "@tanstack/react-router";
import { ArrowUpRight, Heart, Menu, ShoppingBag, X } from "lucide-react";
import { useShop } from "@/lib/stylefit-store";

const navItems = [
  { label: "Shop", to: "/" as const },
  { label: "Outfit studio", to: "/studio" as const },
  { label: "Size guide", to: "/size-guide" as const },
  { label: "AI Stylist", to: "/stylist" as const },
  { label: "My wardrobe", to: "/wardrobe" as const },
];

export function SiteHeader() {
  const [menuOpen, setMenuOpen] = useState(false);
  const { cartCount, wishlist } = useShop();

  return (
    <>
      <div className="flex h-8 items-center justify-center bg-primary px-4 text-center text-[10px] font-medium uppercase tracking-[0.18em] text-primary-foreground sm:text-xs">
        A softer take on getting dressed <span className="mx-2 opacity-60">·</span> Complimentary delivery over ₹5,000
      </div>
      <header className="sticky top-0 z-40 border-b border-border/70 bg-background/95 backdrop-blur-md">
        <div className="mx-auto grid h-[76px] max-w-[1440px] grid-cols-[auto_1fr_auto] items-center gap-4 px-4 sm:px-7 lg:px-10">
          <button
            className="inline-flex h-10 w-10 items-center justify-center rounded-full text-foreground md:hidden"
            aria-label={menuOpen ? "Close navigation" : "Open navigation"}
            onClick={() => setMenuOpen((open) => !open)}
          >
            {menuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
          <Link to="/" className="justify-self-start text-2xl font-semibold tracking-[0.17em] text-foreground sm:text-[28px]">
            STYLEFIT<span className="text-primary">.</span>
          </Link>
          <nav className="hidden items-center justify-center gap-7 md:flex lg:gap-10" aria-label="Main navigation">
            {navItems.map((item) => (
              <Link
                key={item.label}
                to={item.to}
                className="group inline-flex items-center gap-1 py-2 text-[13px] font-medium text-muted-foreground transition-colors hover:text-foreground"
              >
                {item.label}
                {item.label === "Outfit studio" && <ArrowUpRight className="h-3.5 w-3.5 opacity-0 transition-opacity group-hover:opacity-100" />}
              </Link>
            ))}
          </nav>
          <div className="flex items-center justify-self-end gap-1 sm:gap-2">
            <Link
              to="/wishlist"
              className="relative inline-flex h-10 w-10 items-center justify-center rounded-full text-foreground transition-colors hover:bg-secondary"
              aria-label={`Wishlist, ${wishlist.length} items`}
            >
              <Heart className="h-[19px] w-[19px]" strokeWidth={1.7} />
              {wishlist.length > 0 && <span className="absolute right-1 top-1 h-2 w-2 rounded-full bg-primary" />}
            </Link>
            <Link
              to="/cart"
              className="relative inline-flex h-10 w-10 items-center justify-center rounded-full text-foreground transition-colors hover:bg-secondary"
              aria-label={`Shopping bag, ${cartCount} items`}
            >
              <ShoppingBag className="h-[19px] w-[19px]" strokeWidth={1.7} />
              {cartCount > 0 && <span className="absolute -right-0.5 -top-0.5 flex h-[18px] min-w-[18px] items-center justify-center rounded-full bg-primary px-1 text-[10px] font-semibold text-primary-foreground">{cartCount}</span>}
            </Link>
          </div>
        </div>
        {menuOpen && (
          <nav className="absolute inset-x-0 top-full flex flex-col gap-1 border-b border-border bg-background px-5 py-4 shadow-lg md:hidden" aria-label="Mobile navigation">
            {navItems.map((item) => (
              <Link key={item.label} to={item.to} onClick={() => setMenuOpen(false)} className="rounded-lg px-3 py-3 text-sm font-medium text-foreground hover:bg-secondary">
                {item.label}
              </Link>
            ))}
          </nav>
        )}
      </header>
    </>
  );
}