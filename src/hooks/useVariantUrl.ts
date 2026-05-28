import { useCallback, useEffect, useState } from 'react';
import type { SelectedVariant } from '../types/product';

// Reads `?color=…&size=…` from the URL and keeps it in sync. We use the
// History API directly so we don't need a routing library for one PDP.

function readFromUrl(): Partial<SelectedVariant> {
  if (typeof window === 'undefined') return {};
  const params = new URLSearchParams(window.location.search);
  const colorId = params.get('color') ?? undefined;
  const sizeId = params.get('size') ?? undefined;
  return { colorId, sizeId };
}

export function useVariantUrl() {
  const [variant, setVariant] = useState<Partial<SelectedVariant>>(() => readFromUrl());

  // Stay in sync if the user navigates back/forward.
  useEffect(() => {
    const onPop = () => setVariant(readFromUrl());
    window.addEventListener('popstate', onPop);
    return () => window.removeEventListener('popstate', onPop);
  }, []);

  const setBoth = useCallback((next: Partial<SelectedVariant>) => {
    setVariant((prev) => {
      const merged = { ...prev, ...next };
      const params = new URLSearchParams(window.location.search);
      if (merged.colorId) params.set('color', merged.colorId);
      else params.delete('color');
      if (merged.sizeId) params.set('size', merged.sizeId);
      else params.delete('size');
      const qs = params.toString();
      const url = `${window.location.pathname}${qs ? `?${qs}` : ''}`;
      window.history.replaceState(null, '', url);
      return merged;
    });
  }, []);

  return { variant, setVariant: setBoth };
}
