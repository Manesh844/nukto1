import type { MetadataRoute } from "next";
import prisma from "@/lib/prisma";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = process.env.NEXT_PUBLIC_APP_URL || "https://nukta.shop";
  const staticPages = ["", "/products", "/cart", "/support", "/terms", "/about", "/login", "/signup"];
  try {
    const [cats, products] = await Promise.all([
      prisma.category.findMany({ where: { status: "active" }, select: { slug: true } }),
      prisma.product.findMany({ where: { status: "active" }, select: { id: true } }),
    ]);
    const catUrls = cats.map((c) => `/category/${c.slug}`);
    const prodUrls = products.map((p) => `/products/${p.id}`);
    return [...staticPages, ...catUrls, ...prodUrls].map((p) => ({
      url: base + p,
      lastModified: new Date(),
    }));
  } catch {
    return staticPages.map((p) => ({ url: base + p, lastModified: new Date() }));
  }
}
