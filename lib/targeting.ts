// Targeting engine — decides which products to show to which user.
import prisma from "./prisma";

interface UserProfile {
  gender?: string | null;
  dateOfBirth?: Date | string | null;
  city?: string | null;
  province?: string | null;
}

interface TargetableProduct {
  targetGender: string;
  targetAgeMin: number;
  targetAgeMax: number;
  targetCities: string[];
  targetProvinces: string[];
}

function calcAge(dob?: Date | string | null): number {
  if (!dob) return 25;
  const d = new Date(dob);
  const today = new Date();
  let age = today.getFullYear() - d.getFullYear();
  const m = today.getMonth() - d.getMonth();
  if (m < 0 || (m === 0 && today.getDate() < d.getDate())) age--;
  return age;
}

export function matchesTarget(p: TargetableProduct, user: UserProfile): boolean {
  const age = calcAge(user.dateOfBirth);

  if (p.targetGender !== "all") {
    const ug = (user.gender || "other").toLowerCase();
    if (p.targetGender.toLowerCase() !== ug) return false;
  }
  if (age < p.targetAgeMin || age > p.targetAgeMax) return false;
  if (p.targetCities.length > 0 && user.city) {
    if (!p.targetCities.includes(user.city)) return false;
  }
  if (p.targetProvinces.length > 0 && user.province) {
    if (!p.targetProvinces.includes(user.province)) return false;
  }
  return true;
}

const INCLUDE = { category: true };

/* ====================== GUEST HOMEPAGE ====================== */
export async function getGuestProducts() {
  const [bestSellers, topDeals, trending, budget] = await Promise.all([
    prisma.product.findMany({
      where: { status: "active" },
      orderBy: [{ totalSold: "desc" }, { createdAt: "desc" }],
      take: 8,
      include: INCLUDE,
    }),
    prisma.product.findMany({
      where: { status: "active", discountPercent: { gt: 0 } },
      orderBy: { discountPercent: "desc" },
      take: 8,
      include: INCLUDE,
    }),
    prisma.product.findMany({
      where: { status: "active" },
      orderBy: [{ totalOrders: "desc" }, { viewCount: "desc" }],
      take: 8,
      include: INCLUDE,
    }),
    prisma.product.findMany({
      where: { status: "active", price: { lte: 3000 } },
      orderBy: { price: "asc" },
      take: 8,
      include: INCLUDE,
    }),
  ]);
  return { bestSellers, topDeals, trending, budget };
}

/* ====================== LOGGED-IN HOMEPAGE ====================== */
export async function getTargetedProducts(user: UserProfile) {
  const allProducts = await prisma.product.findMany({
    where: { status: "active" },
    include: INCLUDE,
  });

  const age = calcAge(user.dateOfBirth);

  // Match score (higher = more relevant)
  function score(p: any): number {
    let s = 0;
    if (matchesTarget(p, user)) s += 10;
    if (p.targetGender.toLowerCase() === (user.gender || "").toLowerCase()) s += 5;
    if (p.targetCities.includes(user.city || "")) s += 4;
    if (p.targetProvinces.includes(user.province || "")) s += 2;
    s += Math.min(p.totalSold, 100) / 10;     // bestseller boost
    s += Math.min(p.discountPercent, 50) / 5; // deal boost
    if (p.isFeatured) s += 2;
    return s;
  }

  const sorted = [...allProducts].sort((a, b) => score(b) - score(a));

  const forYou = sorted.slice(0, 8);

  const bestSellers = [...allProducts]
    .sort((a, b) => b.totalSold - a.totalSold)
    .slice(0, 8);

  const topDeals = allProducts
    .filter((p) => p.discountPercent > 0)
    .sort((a, b) => b.discountPercent - a.discountPercent)
    .slice(0, 8);

  const cityPicks = user.city
    ? allProducts
        .filter((p) => p.targetCities.length === 0 || p.targetCities.includes(user.city!))
        .sort((a, b) => b.totalSold - a.totalSold)
        .slice(0, 8)
    : [];

  const genderPicks = (user.gender && user.gender !== "Other")
    ? allProducts
        .filter((p) => p.targetGender.toLowerCase() === user.gender!.toLowerCase())
        .sort((a, b) => b.totalSold - a.totalSold)
        .slice(0, 8)
    : [];

  return {
    forYou,
    bestSellers,
    topDeals,
    cityPicks,
    genderPicks,
    labels: {
      forYou: "🎯 For You",
      bestSellers: "🔥 Best Sellers",
      topDeals: "💰 Top Deals",
      cityPicks: user.city ? `📍 Popular in ${user.city}` : "📍 Popular",
      genderPicks: user.gender === "Female" ? "👩 Women's Picks" : "👨 Men's Picks",
      ageGroup: age <= 24 ? "✨ Gen Z Favourites" : age <= 34 ? "🌟 Trending" : "⭐ Top Rated",
    },
  };
}

/* ====================== STATS UTILITIES ====================== */
export async function updateProductStats(productId: string, quantity: number) {
  await prisma.product.update({
    where: { id: productId },
    data: {
      totalSold: { increment: quantity },
      totalOrders: { increment: 1 },
    },
  });
}

export function calcDiscountPercent(price: number, originalPrice?: number | null): number {
  if (!originalPrice || originalPrice <= price) return 0;
  return Math.round(((originalPrice - price) / originalPrice) * 100);
}

/* ====================== TARGETING STATS (admin overview) ====================== */
export async function getTargetingOverview() {
  const all = await prisma.product.findMany({
    select: {
      id: true, title: true, targetGender: true,
      targetCities: true, targetProvinces: true,
      targetAgeMin: true, targetAgeMax: true,
    },
  });

  const isUntargeted = (p: any) =>
    p.targetGender === "all" &&
    p.targetAgeMin <= 13 &&
    p.targetAgeMax >= 65 &&
    p.targetCities.length === 0 &&
    p.targetProvinces.length === 0;

  return {
    total: all.length,
    targeted: all.filter((p) => !isUntargeted(p)).length,
    untargeted: all.filter(isUntargeted).length,
    male: all.filter((p) => p.targetGender === "male").length,
    female: all.filter((p) => p.targetGender === "female").length,
    allGenders: all.filter((p) => p.targetGender === "all").length,
    citySpecific: all.filter((p) => p.targetCities.length > 0).length,
    provinceSpecific: all.filter((p) => p.targetProvinces.length > 0).length,
  };
}
