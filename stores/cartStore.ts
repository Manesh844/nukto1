"use client";
import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { CartItem } from "@/lib/types";

interface CartState {
  items: CartItem[];
  add: (item: Omit<CartItem, "quantity">, qty?: number) => void;
  remove: (productId: string) => void;
  setQty: (productId: string, qty: number) => void;
  clear: () => void;
  count: () => number;
  subtotal: () => number;
}

export const useCart = create<CartState>()(
  persist(
    (set, get) => ({
      items: [],
      add: (item, qty = 1) => {
        const existing = get().items.find(i => i.productId === item.productId);
        if (existing) {
          set({ items: get().items.map(i => i.productId === item.productId ? { ...i, quantity: i.quantity + qty } : i) });
        } else {
          set({ items: [...get().items, { ...item, quantity: qty }] });
        }
      },
      remove: (productId) => set({ items: get().items.filter(i => i.productId !== productId) }),
      setQty: (productId, qty) => {
        if (qty <= 0) return get().remove(productId);
        set({ items: get().items.map(i => i.productId === productId ? { ...i, quantity: qty } : i) });
      },
      clear: () => set({ items: [] }),
      count: () => get().items.reduce((n, i) => n + i.quantity, 0),
      subtotal: () => get().items.reduce((s, i) => s + i.price * i.quantity, 0),
    }),
    { name: "nukta-cart" }
  )
);
