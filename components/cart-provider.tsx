"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import type { ReactNode } from "react";
import { MAX_ITEM_QUANTITY } from "@/lib/cart";
import type { CartItem } from "@/lib/cart";

type CartContextValue = {
  items: CartItem[];
  itemCount: number;
  hydrated: boolean;
  addItem: (slug: string, quantity?: number) => void;
  setQuantity: (slug: string, quantity: number) => void;
  removeItem: (slug: string) => void;
  clearCart: () => void;
};

const CartContext = createContext<CartContextValue | null>(null);
const STORAGE_KEY = "scrummy-cookie-co-cart";

export function CartProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([]);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    try {
      const stored = window.localStorage.getItem(STORAGE_KEY);
      if (stored) {
        const parsed: unknown = JSON.parse(stored);
        if (Array.isArray(parsed)) {
          const valid = parsed.filter((item): item is CartItem =>
            typeof item === "object" && item !== null &&
            typeof item.slug === "string" &&
            Number.isInteger(item.quantity) &&
            item.quantity > 0 && item.quantity <= MAX_ITEM_QUANTITY
          );
          // eslint-disable-next-line react-hooks/set-state-in-effect -- Restore the saved basket after client mount to avoid an SSR hydration mismatch.
          setItems(valid);
        }
      }
    } catch {
      window.localStorage.removeItem(STORAGE_KEY);
    }
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (hydrated) window.localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
  }, [hydrated, items]);

  const addItem = useCallback((slug: string, quantity = 1) => {
    const safeQuantity = Math.max(1, Math.min(MAX_ITEM_QUANTITY, Math.floor(quantity)));
    setItems((current) => {
      const existing = current.find((item) => item.slug === slug);
      if (existing) return current.map((item) => item.slug === slug
        ? { ...item, quantity: Math.min(MAX_ITEM_QUANTITY, item.quantity + safeQuantity) }
        : item);
      return [...current, { slug, quantity: safeQuantity }];
    });
  }, []);

  const setQuantity = useCallback((slug: string, quantity: number) => {
    if (quantity <= 0) {
      setItems((current) => current.filter((item) => item.slug !== slug));
      return;
    }
    const safeQuantity = Math.min(MAX_ITEM_QUANTITY, Math.floor(quantity));
    setItems((current) => current.map((item) => item.slug === slug ? { ...item, quantity: safeQuantity } : item));
  }, []);

  const removeItem = useCallback((slug: string) => {
    setItems((current) => current.filter((item) => item.slug !== slug));
  }, []);

  const clearCart = useCallback(() => setItems([]), []);
  const itemCount = items.reduce((total, item) => total + item.quantity, 0);
  const value = useMemo(() => ({ items, itemCount, hydrated, addItem, setQuantity, removeItem, clearCart }), [items, itemCount, hydrated, addItem, setQuantity, removeItem, clearCart]);

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const context = useContext(CartContext);
  if (!context) throw new Error("useCart must be used inside CartProvider");
  return context;
}
