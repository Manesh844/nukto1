import type { MetadataRoute } from "next";
import { Products, Categories } from "@/lib/mock-db";

export default function sitemap(): MetadataRoute.Sitemap {
  const base = process.env.NEXT_PUBLIC_APP_URL || "https://nukta.shop";
  const staticPages = ["", "/products", "/cart", "/support", "/terms", "/about", "/login", "/signup"];
  const cats = Categories.list().map(c => `/category/${c.slug}`);
  const products = Products.list().map(p => `/products/${p.id}`);
  return [...staticPages, ...cats, ...products].map(p => ({
    url: base + p,
    lastModified: new Date(),
  }));
}
