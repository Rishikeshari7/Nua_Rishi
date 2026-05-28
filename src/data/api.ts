import type { FakeStoreProduct } from '../types/product';

const BASE = 'https://fakestoreapi.com';

export async function fetchProduct(id: number, signal?: AbortSignal): Promise<FakeStoreProduct> {
  const res = await fetch(`${BASE}/products/${id}`, { signal });
  if (!res.ok) throw new Error(`Product ${id} failed: ${res.status}`);
  const data = (await res.json()) as FakeStoreProduct | null;
  if (!data || typeof data.id !== 'number') {
    throw new Error(`Product ${id} not found`);
  }
  return data;
}

export async function fetchProducts(signal?: AbortSignal): Promise<FakeStoreProduct[]> {
  const res = await fetch(`${BASE}/products`, { signal });
  if (!res.ok) throw new Error(`Product list failed: ${res.status}`);
  const data = (await res.json()) as unknown;
  if (!Array.isArray(data)) throw new Error('Unexpected products payload');
  return data.filter((p): p is FakeStoreProduct => !!p && typeof (p as FakeStoreProduct).id === 'number');
}
