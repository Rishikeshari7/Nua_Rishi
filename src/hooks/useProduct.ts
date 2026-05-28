import { useEffect, useState } from 'react';
import { fetchProduct } from '../data/api';
import { getVariantOverlay } from '../data/variants';
import type { Product } from '../types/product';

interface State {
  product: Product | null;
  loading: boolean;
  error: string | null;
}

export function useProduct(id: number): State {
  const [state, setState] = useState<State>({ product: null, loading: true, error: null });

  useEffect(() => {
    const ctrl = new AbortController();
    setState({ product: null, loading: true, error: null });

    fetchProduct(id, ctrl.signal)
      .then((base) => {
        const overlay = getVariantOverlay(base.id, base.image);
        setState({ product: { ...base, ...overlay }, loading: false, error: null });
      })
      .catch((err: unknown) => {
        if (err instanceof DOMException && err.name === 'AbortError') return;
        const message = err instanceof Error ? err.message : 'Failed to load product';
        setState({ product: null, loading: false, error: message });
      });

    return () => ctrl.abort();
  }, [id]);

  return state;
}
