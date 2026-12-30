"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import { useHydrated } from "@/lib/hooks/use-hydrated";

export type CartItem = {
  productId: string;
  slug: string;
  name: string;
  price: number;
  image?: string;
  size: string;
  color: string;
  qty: number;
};

type CartContextValue = {
  items: CartItem[];
  hydrated: boolean;
  count: number;
  subtotal: number;
  add: (item: CartItem) => void;
  remove: (key: string) => void;
  setQty: (key: string, qty: number) => void;
  clear: () => void;
  keyOf: (item: Pick<CartItem, "productId" | "size" | "color">) => string;
};

const STORAGE_KEY = "zetaaxis.cart.v1";
const CartContext = createContext<CartContextValue | null>(null);

export function cartKey(item: Pick<CartItem, "productId" | "size" | "color">): string {
  return `${item.productId}|${item.size}|${item.color}`;
}

function isCartItem(value: unknown): value is CartItem {
  if (!value || typeof value !== "object") return false;
  const item = value as Record<string, unknown>;
  return (
    typeof item.productId === "string" &&
    typeof item.slug === "string" &&
    typeof item.name === "string" &&
    typeof item.price === "number" &&
    typeof item.size === "string" &&
    typeof item.color === "string" &&
    typeof item.qty === "number" &&
    item.qty > 0
  );
}

function readStoredCart(): CartItem[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as unknown;
    return Array.isArray(parsed) ? parsed.filter(isCartItem).slice(0, 50) : [];
  } catch {
    // Corrupt storage is treated as an empty cart.
    return [];
  }
}

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = useState<CartItem[]>(readStoredCart);
  const hydrated = useHydrated();

  useEffect(() => {
    if (!hydrated) return;
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
    } catch {
      // Storage may be full or blocked; the cart still works for this session.
    }
  }, [items, hydrated]);

  const add = useCallback((item: CartItem) => {
    setItems((current) => {
      const key = cartKey(item);
      const existing = current.find((entry) => cartKey(entry) === key);
      if (existing) {
        return current.map((entry) =>
          cartKey(entry) === key
            ? { ...entry, qty: Math.min(20, entry.qty + item.qty) }
            : entry,
        );
      }
      return [...current, item];
    });
  }, []);

  const remove = useCallback((key: string) => {
    setItems((current) => current.filter((entry) => cartKey(entry) !== key));
  }, []);

  const setQty = useCallback((key: string, qty: number) => {
    const next = Math.min(20, Math.max(1, Math.floor(qty)));
    setItems((current) =>
      current.map((entry) => (cartKey(entry) === key ? { ...entry, qty: next } : entry)),
    );
  }, []);

  const clear = useCallback(() => setItems([]), []);

  const value = useMemo<CartContextValue>(
    () => ({
      items,
      hydrated,
      count: items.reduce((sum, item) => sum + item.qty, 0),
      subtotal: items.reduce((sum, item) => sum + item.price * item.qty, 0),
      add,
      remove,
      setQty,
      clear,
      keyOf: cartKey,
    }),
    [items, hydrated, add, remove, setQty, clear],
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart(): CartContextValue {
  const context = useContext(CartContext);
  if (!context) throw new Error("useCart must be used inside <CartProvider>");
  return context;
}
