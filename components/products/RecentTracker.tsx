"use client";
import { useEffect } from "react";
import { useRecent } from "@/stores/recentStore";

export default function RecentTracker({ productId, title, price, emoji }: { productId: string; title: string; price: number; emoji?: string }) {
  const push = useRecent((s) => s.push);
  useEffect(() => {
    push({ productId, title, price, emoji });
  }, [productId, title, price, emoji, push]);
  return null;
}
