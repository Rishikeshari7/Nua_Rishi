import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { CartContext, type CartContextValue } from './cartContext';
import type { CartLine } from '../types/product';

const STORAGE_KEY = 'summit:cart:v1';

function readStorage(): CartLine[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as unknown;
    if (!Array.isArray(parsed)) return [];
    // Light shape check so a corrupted blob doesn't crash the page.
    return parsed.filter((l): l is CartLine =>
      !!l && typeof (l as CartLine).productId === 'number' &&
      typeof (l as CartLine).colorId === 'string' &&
      typeof (l as CartLine).sizeId === 'string' &&
      typeof (l as CartLine).quantity === 'number'
    );
  } catch {
    return [];
  }
}

function lineKey(productId: number, colorId: string, sizeId: string) {
  return `${productId}::${colorId}::${sizeId}`;
}

export function CartProvider({ children }: { children: ReactNode }) {
  const [lines, setLines] = useState<CartLine[]>(() => readStorage());
  const isFirstRun = useRef(true);

  // Persist on every change after initial hydrate.
  useEffect(() => {
    if (isFirstRun.current) {
      isFirstRun.current = false;
      return;
    }
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(lines));
    } catch {
      // Quota or privacy mode — non-fatal.
    }
  }, [lines]);

  const addLine = useCallback((incoming: CartLine) => {
    setLines((prev) => {
      const key = lineKey(incoming.productId, incoming.colorId, incoming.sizeId);
      const idx = prev.findIndex((l) => lineKey(l.productId, l.colorId, l.sizeId) === key);
      if (idx === -1) return [...prev, incoming];
      const next = prev.slice();
      next[idx] = { ...next[idx], quantity: next[idx].quantity + incoming.quantity };
      return next;
    });
  }, []);

  const removeLine = useCallback((productId: number, colorId: string, sizeId: string) => {
    setLines((prev) => prev.filter((l) => lineKey(l.productId, l.colorId, l.sizeId) !== lineKey(productId, colorId, sizeId)));
  }, []);

  const updateQuantity = useCallback((productId: number, colorId: string, sizeId: string, quantity: number) => {
    setLines((prev) => {
      const key = lineKey(productId, colorId, sizeId);
      if (quantity <= 0) return prev.filter((l) => lineKey(l.productId, l.colorId, l.sizeId) !== key);
      return prev.map((l) => (lineKey(l.productId, l.colorId, l.sizeId) === key ? { ...l, quantity } : l));
    });
  }, []);

  const clear = useCallback(() => setLines([]), []);

  const value = useMemo<CartContextValue>(() => {
    const totalQuantity = lines.reduce((acc, l) => acc + l.quantity, 0);
    const totalPrice = lines.reduce((acc, l) => acc + l.quantity * l.unitPrice, 0);
    return { lines, totalQuantity, totalPrice, addLine, removeLine, updateQuantity, clear };
  }, [lines, addLine, removeLine, updateQuantity, clear]);

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}
