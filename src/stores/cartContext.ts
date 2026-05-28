import { createContext } from 'react';
import type { CartLine } from '../types/product';

export interface CartContextValue {
  lines: CartLine[];
  totalQuantity: number;
  totalPrice: number;
  addLine: (line: CartLine) => void;
  removeLine: (productId: number, colorId: string, sizeId: string) => void;
  updateQuantity: (productId: number, colorId: string, sizeId: string, quantity: number) => void;
  clear: () => void;
}

export const CartContext = createContext<CartContextValue | null>(null);
