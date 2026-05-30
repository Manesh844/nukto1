import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();
const slugify = (s: string) => s.toLowerCase().trim().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");
const calcDisc = (p: number, o?: number | null) => !o || o <= p ? 0 : Math.round(((o - p) / o) * 100);

async function main() {
  console.log("🌱 Seeding Nukta.Shop...\n");

  const categoryData = [
    { name: "Mobiles",   slug: "mobiles",   icon: "📱", sortOrder: 1 },
    { name: "Laptops",   slug: "laptops",   icon: "💻", sortOrder: 2 },
    { name: "Audio",     slug: "audio",     icon: "🎧", sortOrder: 3 },
    { name: "Fashion",   slug: "fashion",   icon: "👗", sortOrder: 4 },
    { name: "Beauty",    slug: "beauty",    icon: "💄", sortOrder: 5 },
    { name: "Home",      slug: "home",      icon: "🏠", sortOrder: 6 },
    { name: "Gaming",    slug: "gaming",    icon: "🎮", sortOrder: 7 },
    { name: "Wearables", slug: "wearables", icon: "⌚", sortOrder: 8 },
  ];
  for (const c of categoryData) await prisma.category.upsert({ where: { slug: c.slug }, update: {}, create: c });
  console.log(`✓ ${categoryData.length} categories`);

  const catMap = Object.fromEntries((await prisma.category.findMany()).map(c => [c.slug, c.id]));

  const productData = [
    { title: "Wireless Earbuds Pro Max",   price: 4999,   originalPrice: 6200, stock: 42,  emoji: "🎧", cat: "audio",     g: "male",   ageMin: 18, ageMax: 28, sold: 35 },
    { title: "Smartphone X22 — 128GB",     price: 49999,                       stock: 18,  emoji: "📱", cat: "mobiles",   g: "all",    ageMin: 18, ageMax: 45, sold: 12 },
    { title: "Runner Sneakers — Unisex",   price: 6499,                        stock: 60,  emoji: "👟", cat: "fashion",   g: "all",    ageMin: 16, ageMax: 30, sold: 22 },
    { title: "SmartWatch Series 7",        price: 8750,   originalPrice: 11000, stock: 25, emoji: "⌚", cat: "wearables", g: "all",    ageMin: 20, ageMax: 40, sold: 18 },
    { title: "Matte Lipstick Set (5pcs)",  price: 1499,                        stock: 120, emoji: "💄", cat: "beauty",    g: "female", ageMin: 16, ageMax: 40, sold: 88 },
    { title: "Wireless Controller Pro",    price: 5200,                        stock: 30,  emoji: "🎮", cat: "gaming",    g: "male",   ageMin: 14, ageMax: 30, sold: 14 },
    { title: "Winter Hoodie — Premium",    price: 2899,   originalPrice: 3800, stock: 80,  emoji: "🧥", cat: "fashion",   g: "all",    ageMin: 16, ageMax: 30, sold: 47 },
    { title: "Non-Stick Cookware Set",     price: 7300,                        stock: 22,  emoji: "🍳", cat: "home",      g: "female", ageMin: 25, ageMax: 55, sold: 9 },
    { title: "Gaming Laptop V15 — RTX",    price: 289999,                      stock: 6,   emoji: "💻", cat: "laptops",   g: "male",   ageMin: 18, ageMax: 35, sold: 3 },
    { title: "Bluetooth Speaker Boom",     price: 3499,   originalPrice: 4500, stock: 50,  emoji: "🔊", cat: "audio",     g: "all",    ageMin: 18, ageMax: 40, sold: 28 },
    { title: "Sunglasses Aviator Gold",    price: 1899,                        stock: 70,  emoji: "🕶️", cat: "fashion",   g: "all",    ageMin: 18, ageMax: 35, sold: 56 },
    { title: "Coffee Maker Pro",           price: 9499,                        stock: 15,  emoji: "☕", cat: "home",      g: "all",    ageMin: 25, ageMax: 55, sold: 7 },
  ];

  for (const p of productData) {
    const slug = slugify(p.title);
    await prisma.product.upsert({
      where: { slug }, update: {},
      create: {
        title: p.title, slug,
        description: `${p.title} — premium quality from Nukta.Shop. Free delivery nationwide.`,
        price: p.price, originalPrice: p.originalPrice ?? null,
        stock: p.stock, emoji: p.emoji, images: [],
        categoryId: catMap[p.cat], status: "active",
        targetGender: p.g, targetAgeMin: p.ageMin, targetAgeMax: p.ageMax,
        targetCities: [], targetProvinces: [],
        totalSold: p.sold, totalOrders: Math.ceil(p.sold / 2),
        discountPercent: calcDisc(p.price, p.originalPrice),
      },
    });
  }
  console.log(`✓ ${productData.length} products`);

  // Sample coupon
  await prisma.coupon.upsert({
    where: { code: "WELCOME10" }, update: {},
    create: {
      code: "WELCOME10", description: "10% off for new customers",
      discountType: "percentage", discountValue: 10,
      minOrderAmount: 1000, maxDiscountAmount: 1500,
      perUserLimit: 1, isActive: true,
    },
  });
  console.log("✓ Sample coupon WELCOME10");

  // Admin user
  const adminUsername = process.env.ADMIN_USERNAME || "admin1";
  const adminPassword = process.env.ADMIN_PASSWORD || "admin1";
  await prisma.user.upsert({
    where: { email: "admin@nukta.shop" }, update: {},
    create: {
      email: "admin@nukta.shop", username: adminUsername,
      fullName: "Nukta Admin",
      password: await bcrypt.hash(adminPassword, 10),
      phone: "03420286170", gender: "Other",
      city: "Karachi", province: "Sindh",
      role: "admin", status: "active",
      agreedToTerms: true,
      isEmailVerified: true, emailVerifiedAt: new Date(),
    },
  });
  console.log(`✓ Admin user (${adminUsername} / admin@nukta.shop)`);

  console.log("\n✅ Seed complete!\n");
}

main()
  .catch((e) => { console.error("❌ Seed failed:", e); process.exit(1); })
  .finally(async () => { await prisma.$disconnect(); });
