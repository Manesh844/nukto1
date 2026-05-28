"use client";
import { create } from "zustand";
import { persist } from "zustand/middleware";

export interface RecentItem {
  productId: string;
  title: string;
  price: number;
  emoji?: string;
  viewedAt: string;
}

interface RecentState {
  items: RecentItem[];
  push: (item: Omit<RecentItem, "viewedAt">) => void;
  clear: () => void;
}

const MAX = 10;

export const useRecent = create<RecentState>()(
  persist(
    (set, get) => ({
      items: [],
      push: (item) => {
        const filtered = get().items.filter((i) => i.productId !== item.productId);
        set({ items: [{ ...item, viewedAt: new Date().toISOString() }, ...filtered].slice(0, MAX) });
      },
      clear: () => set({ items: [] }),
    }),
    { name: "nukta-recent" }
  )
);
