# StyleFit – Smart Outfit Builder

A fashion shopping demo with outfit building, a rule-based stylist, size guidance, return-risk warnings and a wardrobe planner. Built with TanStack Start, React, TypeScript and Tailwind CSS.

## Requirements
Node.js 20.19+ or 22.12+, and [Bun](https://bun.sh).

## Run
    bun install
    bun run dev        # http://localhost:8080
    bun run typecheck
    bun run lint
    bun run test
    bun run build
    bun run start      # serve the production build

## Configuration
Everything works without keys. For optional AI language help, copy `.env.example` to `.env` and set all three `AI_*` values. They are read only on the server. In production, set them in your host's environment (or run `node --env-file=.env .output/server/index.mjs`).

## Deployment
The build output in `.output/` is a Node server. For another host, set `NITRO_PRESET` when building (for example `cloudflare-module`, `vercel` or `netlify`).

## Data and limits
- Bag, wishlist, outfits, wardrobe and fit answers are stored in the browser. There are no accounts or database.
- Checkout is a demo.
- Prices, ratings, review counts, stock, most brand names and the "runs small or large" signals are sample data.

## Image sources
- `public/stylefit/`: photos already in the project.
- Photos supplied by the project owner. Several show third-party brands (Bvlgari, Oroton, Adidas, U.S. Polo Assn.)
  and appear to come from brand or social sites. Confirm you may use them before publishing.
- Clothing, shoe and cap photos from https://github.com/alexeygrigorev/clothing-dataset (free to use, including commercially).
- `public/products/*.svg`: 32 illustrations for accessories with no photo, marked "Illustration" in the shop.
  Replace a file and its path in `src/lib/catalogue.ts` to use a real photo.
