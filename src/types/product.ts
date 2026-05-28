// Domain types. The base product comes from Fake Store API; everything below
// (variants, stock, sale price, gallery) is overlaid locally — see
// src/data/variants.ts and DECISIONS.md.

export interface FakeStoreProduct {
  id: number;
  title: string;
  price: number;
  description: string;
  category: string;
  image: string;
  rating: { rate: number; count: number };
}

export interface ColorOption {
  id: string;
  label: string;
  hex: string;
}

export interface SizeOption {
  id: string;
  label: string;
}

export type StockMap = Record<string, Record<string, number>>;

export interface VariantOverlay {
  brand: string;
  salePrice?: number;
  colors: ColorOption[];
  sizes: SizeOption[];
  // stock[colorId][sizeId] = units available. 0 = sold out.
  stock: StockMap;
  galleryImages: string[];
  deliveryEstimate?: string;
  specifications: { label: string; value: string }[];
  reviews: { id: string; author: string; rating: number; title: string; body: string; date: string }[];
}

export interface Product extends FakeStoreProduct, VariantOverlay {}

export interface SelectedVariant {
  colorId: string;
  sizeId: string;
}

export interface CartLine {
  productId: number;
  colorId: string;
  sizeId: string;
  quantity: number;
  // Snapshot fields so the cart still renders if the product is later removed.
  title: string;
  image: string;
  unitPrice: number;
}
