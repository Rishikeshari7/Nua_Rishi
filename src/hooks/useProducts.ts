import { useEffect, useState } from 'react';
import { fetchProducts } from '../data/api';
import type { FakeStoreProduct } from '../types/product';

interface State {
  products: FakeStoreProduct[];
  loading: boolean;
  error: string | null;
}

export function useProducts(): State {
  const [state, setState] = useState<State>({ products: [], loading: true, error: null });

  useEffect(() => {
    const ctrl = new AbortController();
    fetchProducts(ctrl.signal)
      .then((products) => setState({ products, loading: false, error: null }))
      .catch((err: unknown) => {
        if (err instanceof DOMException && err.name === 'AbortError') return;
        const message = err instanceof Error ? err.message : 'Failed to load products';
        setState({ products: [], loading: false, error: message });
      });
    return () => ctrl.abort();
  }, []);

  return state;
}
