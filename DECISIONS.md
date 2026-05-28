# Decisions

## The three open questions

The spec called out one open question explicitly ("desktop zoom — read the
open questions section first") but did not enumerate the others. I treated
that as the prompt to find and document the rest myself.

### 1. Desktop zoom interaction

**Options:** a magnifier lens that overlays a circle next to the cursor, a
full-screen lightbox modal on click, or in-place background-position shift
on hover.

**Choice:** in-place background-shift. The cursor's relative position over
the main image is mapped to a `background-position` percentage on a layer
that uses the same image scaled to 220%. No extra component, no modal
state, no clipped magnifier.

**Why:** the goal of zoom on a PDP is to confirm material and stitching, not
to enter a separate viewing mode. The lens approach hides half the product
behind a circle, and a modal interrupts the buying flow. The background-
shift technique is the same one Amazon's PDP uses for the same reason: it
gives the user detail without taking them out of the page.

### 2. Variants and stock when the API has none

**Options:** swap to a richer API (Platzi, DummyJSON), generate variants
client-side from a hash of the product id, or build a static overlay keyed
by product id.

**Choice:** static overlay in `src/data/variants.ts`. The spec said *use*
the Fake Store API, not *only* it. The overlay is structured so the API
remains the source of truth for everything it does provide; only the gaps
are filled locally.

**Why:** a randomly-generated stock layout would re-roll on every page load
and break "Only 2 left" credibility. Switching APIs would have meant
ignoring the spec's instruction. The overlay also lets me hand-pick stock
patterns that exercise every UI state (available, low, sold out) so the
review can see them without having to click around.

### 3. Cart destination

**Options:** open a slide-in cart drawer on add, navigate to a cart page,
or just update a header badge with a brief confirmation on the button.

**Choice:** header badge + a 2.5-second "Added to cart ✓" confirmation on
the CTA. No cart page or drawer.

**Why:** the spec specified PDP behaviour but never asked for a cart UI.
Building a drawer would have eaten into time better spent on the PDP itself.
The badge proves persistence; the button confirmation is the immediate
feedback that the action succeeded. A real app would link the badge to a
`/cart` route.

## The architectural call I could have gone either way on

**Should the cart state live in Context or in a hook over `localStorage`?**

Context wins when more than one component reads the cart. Here, only the
header badge and the PDP button do — a `useCart()` hook backed directly by
`localStorage` (via the `storage` event for cross-tab sync) would have been
simpler and saved one provider in the tree.

I picked Context because the spec explicitly said "use Context API for
global state — justify your choice." It also makes the cart trivially
extensible: adding a cart drawer or a mini-cart on hover later becomes a
new consumer, not a refactor of how state is shared. The cost is one extra
component and an effect that mirrors state to storage — small enough to be
worth the future flexibility.

## What I'd clean up with more time

- **Tests.** Vitest + React Testing Library for the variant selector (the
  three states the spec calls out), the quantity cap, and the cart
  persistence round-trip.
- **A real cart drawer.** The badge is honest about what's in the cart but
  doesn't let you see it without opening DevTools.
- **Lighthouse pass.** I haven't run one. The image is full-size from FSA
  and could be served at multiple `srcset` widths; the gallery main image
  also doesn't use `loading="lazy"` for thumbnails below the fold.
- **Real gallery images.** The four-thumbnail row is a placeholder shape
  until we have multiple shots per product.
- **Replace `★` strings with an SVG star component** — the current Unicode
  approach is fragile across fonts and not properly accessible beyond the
  `aria-label`.
