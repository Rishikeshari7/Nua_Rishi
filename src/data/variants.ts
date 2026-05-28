// Local variant overlay. Fake Store API returns no colours, sizes, stock,
// sale price, brand, gallery, or specs — this file fills that gap so the PDP
// can render the states the spec requires. See DECISIONS.md (Open Question #2).

import type { VariantOverlay } from '../types/product';

const standardSizes = [
  { id: 'xs', label: 'XS' },
  { id: 's', label: 'S' },
  { id: 'm', label: 'M' },
  { id: 'l', label: 'L' },
  { id: 'xl', label: 'XL' },
];

const earthColors = [
  { id: 'slate', label: 'Slate', hex: '#3d4047' },
  { id: 'moss', label: 'Moss', hex: '#5a6b3e' },
  { id: 'sand', label: 'Sand', hex: '#c9b48a' },
  { id: 'rust', label: 'Rust', hex: '#9b4a2a' },
];

const defaultReviews = [
  {
    id: 'r1',
    author: 'Aarav S.',
    rating: 5,
    title: 'Held up on a wet 4-day trek',
    body: "Took it through the Western Ghats in monsoon. Soaked through once, dried by lunch the next day. No complaints.",
    date: '2025-09-12',
  },
  {
    id: 'r2',
    author: 'Priya K.',
    rating: 4,
    title: 'Sizing runs slightly small',
    body: 'Comfortable once I sized up, but the size guide could be clearer. Fabric quality is excellent.',
    date: '2025-10-03',
  },
  {
    id: 'r3',
    author: 'Devon R.',
    rating: 5,
    title: 'Worth the price',
    body: 'I have cheaper gear that wore through in a season. This still looks new after eighteen months of weekend use.',
    date: '2025-11-21',
  },
];

// Build a stock map with intentional variety so the UI shows every state:
// in stock, low stock ("Only N left"), and sold out.
function makeStock(colors: { id: string }[], pattern: Record<string, number[]>): VariantOverlay['stock'] {
  const stock: VariantOverlay['stock'] = {};
  colors.forEach((c, i) => {
    stock[c.id] = {};
    standardSizes.forEach((s, j) => {
      const row = pattern[c.id] ?? pattern.default ?? [];
      stock[c.id][s.id] = row[j] ?? 5 + ((i + j) % 4);
    });
  });
  return stock;
}

const defaultOverlay = (
  brand: string,
  salePrice: number | undefined,
  specs: { label: string; value: string }[],
  image: string,
): VariantOverlay => ({
  brand,
  salePrice,
  colors: earthColors,
  sizes: standardSizes,
  stock: makeStock(earthColors, {
    slate: [8, 6, 4, 2, 0], // L is low stock, XL sold out
    moss: [0, 3, 7, 5, 2],  // XS sold out, XL low
    sand: [4, 4, 4, 4, 4],
    rust: [2, 0, 1, 3, 6],  // S sold out, XS and M low
    default: [5, 5, 5, 5, 5],
  }),
  galleryImages: [image, image, image, image], // FSA only gives one image; duplicate for layout
  deliveryEstimate: 'Free delivery in 3–5 business days',
  specifications: specs,
  reviews: defaultReviews,
});

// Per-product overrides keyed by FakeStoreAPI product id.
export const variantOverlays: Record<number, VariantOverlay> = {
  1: defaultOverlay('Fjellrand', undefined, [
    { label: 'Material', value: '100% recycled polyester ripstop' },
    { label: 'Weight', value: '420 g (size M)' },
    { label: 'Fit', value: 'Regular' },
    { label: 'Care', value: 'Machine wash cold, line dry' },
    { label: 'Origin', value: 'Made in Vietnam' },
  ], ''),
  2: defaultOverlay('Northbound', 16.99, [
    { label: 'Material', value: 'Brushed cotton flannel' },
    { label: 'Weight', value: '380 g (size M)' },
    { label: 'Fit', value: 'Relaxed' },
    { label: 'Care', value: 'Machine wash warm' },
  ], ''),
  3: defaultOverlay('Cairn & Co.', undefined, [
    { label: 'Material', value: '14 oz waxed canvas' },
    { label: 'Weight', value: '710 g (size M)' },
    { label: 'Lining', value: 'Quilted poly-cotton' },
    { label: 'Pockets', value: '6 (2 chest, 2 hand, 2 inner)' },
  ], ''),
  4: defaultOverlay('Highmark', undefined, [
    { label: 'Material', value: 'Cotton-modal blend' },
    { label: 'Weight', value: '290 g (size M)' },
    { label: 'Fit', value: 'Slim' },
  ], ''),
};

// Fallback for any product id not explicitly mapped.
export function getVariantOverlay(productId: number, image: string): VariantOverlay {
  const found = variantOverlays[productId];
  if (found) {
    // Replace the placeholder empty image with the real one fetched from API.
    return { ...found, galleryImages: [image, image, image, image] };
  }
  return defaultOverlay('Summit', undefined, [
    { label: 'Material', value: 'See product description' },
    { label: 'Care', value: 'Spot clean' },
  ], image);
}
