# Summit Outdoor — Product Detail Page

A product detail page for a premium outdoor gear store, built as a take-home
for a frontend developer role. React 19 + TypeScript + Vite + Sass modules.

**Live site:** https://nua-rishi.vercel.app

## Lighthouse

Run against the deployed home page on desktop (Chrome DevTools, mobile
emulation off, no throttling). Screenshot in [`lighthouse-score/lighthouse.png`](./lighthouse-score/lighthouse.png).

| Performance | Accessibility | Best Practices | SEO |
| --- | --- | --- | --- |
| 90 | 100 | 81 | 91 |

![Lighthouse scores](./lighthouse-score/lighthouse.png)

The PDP renders a single product fetched from the Fake Store API, with
colour swatches, size buttons (available / low stock / sold out), a
stock-capped quantity picker, an Add to Cart flow persisted to `localStorage`,
and a gallery with desktop hover-zoom and a mobile dot-indicator. The
selected variant is reflected in the URL (`?color=…&size=…`) so the page
is deep-linkable.

## Quick start

Requires Node 18+ (developed against Node 22).

```bash
npm install
npm run dev      # → http://localhost:5173
npm run build    # type-checks via tsc -b and bundles via Vite
npm run preview  # serve the production build
```

A different product id can be loaded via `?id=N` in the URL (1–4 have
hand-tuned variant overlays — see below).

## What the spec asked for vs. what's here

| Spec item | Where |
| --- | --- |
| Image gallery, thumbnail row, active state | `src/components/Gallery/` |
| Desktop hover-zoom | `Gallery.tsx` → `DesktopGallery` |
| Mobile horizontal scroll + dot indicator | `Gallery.tsx` → `MobileGallery` |
| Product name / brand / price / sale strikethrough | `InfoPanel`, `Price` |
| Colour swatches | `ColorPicker` |
| Size buttons with low-stock / sold-out states | `SizePicker` |
| Quantity picker capped at stock | `QuantityPicker` + `InfoPanel` |
| Add to Cart, disabled when sold out | `InfoPanel` |
| Cart persisted in `localStorage` | `stores/CartProvider.tsx` |
| Delivery estimate (conditional) | `InfoPanel` (hidden when sold out) |
| Tabs / accordion details | `Details.tsx` (tabs on desktop, accordion on mobile) |
| Two-column desktop, single-column mobile | `pages/ProductPage.module.scss` |
| Variant in URL | `hooks/useVariantUrl.ts` |
| Context API for global state | `stores/CartProvider.tsx` |

## Folder structure

```
src/
  components/       # UI components, each in its own folder with a .module.scss
    Gallery/
    InfoPanel/
    Price/
    ColorPicker/
    SizePicker/
    QuantityPicker/
    Details/
    SiteHeader/
  hooks/            # useProduct, useCart, useVariantUrl, useMediaQuery
  stores/           # CartContext + CartProvider
  data/             # Fake Store API client + local variant overlay
  pages/            # ProductPage (the PDP)
  styles/           # tokens, mixins, global styles
  types/            # Domain types
```

## Data — Fake Store API + local overlay

Fake Store API returns only `title / price / description / category / image / rating`.
The spec requires colours, sizes, stock, sale price, brand, multiple gallery
images, and specs — none of which the API exposes.

`src/data/variants.ts` overlays this missing data locally, keyed by product
id, with stock values picked deliberately so the UI shows every state
(in stock, "Only N left", sold out). The gallery duplicates the single API
image four times so the layout is real even though the visual variety isn't.

This trade-off is discussed in `DECISIONS.md` (Open Question #2).

## State

- **Cart** is a `useContext` provider that mirrors its state to
  `localStorage` on every change and rehydrates on mount.
- **Selected variant** lives in the URL via `history.replaceState` so the
  page is shareable and back/forward works.
- **No router** — there's only one route. A real app would add `react-router`.

## Decisions

See `DECISIONS.md` for the three open questions in the spec and the
architectural call I had to make.

## Known trade-offs

- Single product per page; no PLP, cart page, or checkout — out of scope.
- No tests yet (bonus skipped to keep the core polished within the time box).
- One image per product means the "gallery" is currently four identical
  thumbnails. The variant overlay is structured to drop in a real image set
  per product as soon as one is available.
