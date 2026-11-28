# Build report — Black Friday Deal Finder (black-friday-deal-finder-01)

Built 28 Nov 2026, finished ~17:35 WIB (before the 18:45 handover target).

## File list (repo root)

- `main.ts` — hand-in program (copies app/ + screenshots/ to /output, writes dossier.json)
- `serve.ts` — local static server (from the kit starter, unchanged)
- `README.md` — from the requirements template (owner balamemas-blip, repo black-friday-deal-finder-01, referral w85gyfdr, run `node serve.ts`)
- `LICENSE` — MIT, copied from the kit starter
- `deals-sources.md` — all 42 deals with store, sale, usual, discount, signal + evidence, and the source page for each
- `app/index.html` (4,084 bytes), `app/style.css`, `app/app.js` (filter/sort/render), `app/deals.js` (all deal data)
- `vendor/makefun-frontend.ts` — kit copy, verified byte-identical (diff clean)
- `screenshots/` — 4 JPEGs (see below)

## Deals

- **42 deals, 8 categories:** Audio 7, TVs 5, Laptops & Tablets 6, Smart Home 6, Kitchen 5, Toys & Gaming 4, Fitness & Wearables 5, Home & Vacuums 4
- **5 stores:** Amazon, Best Buy, Walmart, Target, Google Store
- **Signals:** NEW LOW 20, STRONG PRICE 19, ROUTINE SALE 3, INFLATED 0 (none of the verified deals showed a raised "usual" price; the signal stays in the filter)
- **Biggest discount:** −67% (Beats Studio Pro at Walmart, $99 vs $299; Fire TV Stick 4K, $19.99 vs $59.99). Total saving across all 42 deals: $7,089.47
- Every price was read from a deals source naming the store on 28 Nov 2026 (CNN Underscored, 9to5Toys, DealNews, Bob Vila, DC Rainmaker, Best Buy's own release, etc. — full list in deals-sources.md). Discounts are computed from sale/usual in code, never typed in.

## Screenshots (how taken)

Real renders with headless Chromium via Playwright, using the existing shot-tool install (`~/workspace/makefun/shot-tool/`, driver script `bfdf-shots.mjs` kept there). The site was served locally with `node serve.ts --port 8080`; no page was edited or composited. Verified by opening the images: cover and phone shot both show the real site.

- `1-cover.jpg` — 1280×800, 124,174 bytes — desktop main list, all 42 deals
- `2-filtered.jpg` — 1280×800, 122,932 bytes — desktop, Audio category + 50%+ discount filter (3 deals)
- `3-phone.jpg` — 390×844, 52,076 bytes — phone-size layout
- `4-search.jpg` — 1280×800, 108,680 bytes — desktop, search "airpods" (1 result)

## Local verification

| Check | Result |
|---|---|
| `MAKEFUN_OUTPUT_DIR=/tmp/bfdf-out node main.ts` runs | PASS — /output contains app/, screenshots/, dossier.json |
| Dossier deterministic (two runs byte-identical) | PASS |
| Dossier valid JSON, keys cover/images/schema/text, 577,626 bytes | PASS |
| First load: 4 files, 9,617 bytes gzip-9; app/ total 30,990 bytes (limit 16 MiB); index.html 4,084 bytes (limit 1 MiB) | PASS |
| Zero network requests at runtime (Playwright request log: 0 non-localhost requests) | PASS |
| No external URLs in app/ except store `<a href>` links (grep scan) | PASS |
| Search + filters change visible deals (live browser test: 42 → Audio+50% = 3 cards; "airpods" search = 1 card) | PASS |
| All 4 screenshots open, correct dimensions, each ≤ 256 KiB | PASS |
| vendor/makefun-frontend.ts byte-identical to kit | PASS |

## What did NOT verify / caveats

- Store links point to each store's homepage (amazon.com, bestbuy.com, walmart.com, target.com, store.google.com), not a per-product URL, because no verifiable per-product URL was available from the sources consulted; the exact verification source for every deal is named on its card and in deals-sources.md. A finalist reviewer opening a store link will land on the store, not the product page.
- Prices were verified via reputable deals sources naming the store (not by opening each store product page directly — store pages block/redirect headless fetches). Sources and their check dates are recorded per deal; prices can move or sell out, and the site says so.
- Two deals cross-checked against a second source and the lower verified price used (Insignia 40-inch Fire TV; Dyson V12) — noted in deals-sources.md.
- NOT done (per task): no GitHub push, no bundle, no submit.
