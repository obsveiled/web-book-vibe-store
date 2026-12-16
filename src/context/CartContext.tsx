'use client';

import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import {
  calculateCartTotal,
  removeCartItem,
  updateCartItemQuantity,
  upsertCartItem,
} from '@/lib/domain';
import type { CartItem } from '@/types/store';

interface CartContextValue {
  items: CartItem[];
  isOpen: boolean;
  totalCount: number;
  totalAmount: number;
  openCart: () => void;
  closeCart: () => void;
  addToCart: (item: CartItem) => void;
  updateQty: (productId: string, quantity: number) => void;
  removeItem: (productId: string) => void;
  clearCart: () => void;
}

const CartContext = createContext<CartContextValue | null>(null);
const STORAGE_KEY = 'atelier_buku_cart_v1';

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([]);
  const [isOpen, setIsOpen] = useState(false);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        setItems(JSON.parse(saved) as CartItem[]);
      }
    } catch {
      // ignore storage errors
    }
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
    } catch {
      // ignore storage errors
    }
  }, [items, hydrated]);

  const value = useMemo<CartContextValue>(
    () => ({
      items,
      isOpen,
      totalCount: items.reduce((sum, i) => sum + i.quantity, 0),
      totalAmount: calculateCartTotal(items),
      openCart: () => setIsOpen(true),
      closeCart: () => setIsOpen(false),
      addToCart: (item) => {
        setItems((prev) => upsertCartItem(prev, item));
        setIsOpen(true);
      },
      updateQty: (productId, qty) => {
        setItems((prev) => updateCartItemQuantity(prev, productId, qty));
      },
      removeItem: (productId) => {
        setItems((prev) => removeCartItem(prev, productId));
      },
      clearCart: () => setItems([]),
    }),
    [items, isOpen]
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error('useCart must be used within CartProvider');
  return ctx;
}
