// In-memory mock database that mirrors the Prisma schema.
// Lives in a module-level singleton so it persists across requests within
// the same dev-server process. Swap to real Prisma later — the shape matches.

import type {
  User, Category, Product, Order, OrderItem, Transaction, AffiliateCommission,
} from "./types";
import { cid } from "./utils";

interface DB {
  users: User[];
  categories: Category[];
  products: Product[];
  orders: Order[];
  transactions: Transaction[];
  affiliateCommissions: AffiliateCommission[];
}

const g = globalThis as unknown as { __nuktaDB?: DB };

function seed(): DB {
  const now = new Date().toISOString();

  const categories: Category[] = [
    { id: "cat_mobiles", name: "Mobiles",   slug: "mobiles",   icon: "📱", status: "active", createdAt: now, description: "Latest smartphones" },
    { id: "cat_laptops", name: "Laptops",   slug: "laptops",   icon: "💻", status: "active", createdAt: now, description: "Notebooks & ultrabooks" },
    { id: "cat_audio",   name: "Audio",     slug: "audio",     icon: "🎧", status: "active", createdAt: now, description: "Headphones, earbuds, speakers" },
    { id: "cat_fashion", name: "Fashion",   slug: "fashion",   icon: "👗", status: "active", createdAt: now, description: "Clothing & accessories" },
    { id: "cat_beauty",  name: "Beauty",    slug: "beauty",    icon: "💄", status: "active", createdAt: now, description: "Cosmetics & skincare" },
    { id: "cat_home",    name: "Home",      slug: "home",      icon: "🏠", status: "active", createdAt: now, description: "Home & kitchen" },
    { id: "cat_gaming",  name: "Gaming",    slug: "gaming",    icon: "🎮", status: "active", createdAt: now, description: "Consoles & accessories" },
    { id: "cat_wear",    name: "Wearables", slug: "wearables", icon: "⌚", status: "active", createdAt: now, description: "Smart watches" },
  ];

  const products: Product[] = [
    { id: "p1",  title: "Wireless Earbuds Pro Max",   description: "Premium ANC wireless earbuds with 30hr battery life. Crystal-clear sound, comfortable fit, and IPX5 water resistance.", price: 4999,   originalPrice: 6200,  stock: 42,  images: [], emoji: "🎧", categoryId: "cat_audio",   status: "active", createdAt: now, updatedAt: now },
    { id: "p2",  title: "Smartphone X22 — 128GB",     description: "Flagship smartphone with 6.7\" AMOLED display, 108MP camera, 5000mAh battery and Snapdragon processor.",                price: 49999,                        stock: 18,  images: [], emoji: "📱", categoryId: "cat_mobiles", status: "active", createdAt: now, updatedAt: now },
    { id: "p3",  title: "Runner Sneakers — Unisex",   description: "Lightweight running shoes with memory foam insole. Breathable mesh upper. Sizes UK 6-12.",                                price: 6499,                         stock: 60,  images: [], emoji: "👟", categoryId: "cat_fashion", status: "active", createdAt: now, updatedAt: now },
    { id: "p4",  title: "SmartWatch Series 7",        description: "AMOLED smartwatch with heart-rate, SpO2, GPS, 14-day battery and 100+ workout modes.",                                   price: 8750,   originalPrice: 11000, stock: 25,  images: [], emoji: "⌚", categoryId: "cat_wear",    status: "active", createdAt: now, updatedAt: now },
    { id: "p5",  title: "Matte Lipstick Set (5pcs)",  description: "Long-lasting matte lipsticks. 5 trending shades. Cruelty-free.",                                                        price: 1499,                         stock: 120, images: [], emoji: "💄", categoryId: "cat_beauty",  status: "active", createdAt: now, updatedAt: now },
    { id: "p6",  title: "Wireless Controller Pro",    description: "Pro-grade wireless gaming controller. Compatible with PC, Android, iOS.",                                                price: 5200,                         stock: 30,  images: [], emoji: "🎮", categoryId: "cat_gaming",  status: "active", createdAt: now, updatedAt: now },
    { id: "p7",  title: "Winter Hoodie — Premium",    description: "Fleece-lined hoodie in 4 colors. Sizes S to XXL.",                                                                       price: 2899,   originalPrice: 3800,  stock: 80,  images: [], emoji: "🧥", categoryId: "cat_fashion", status: "active", createdAt: now, updatedAt: now },
    { id: "p8",  title: "Non-Stick Cookware Set",     description: "5-piece non-stick cookware set with bakelite handles. PFOA-free.",                                                       price: 7300,                         stock: 22,  images: [], emoji: "🍳", categoryId: "cat_home",    status: "active", createdAt: now, updatedAt: now },
    { id: "p9",  title: "Gaming Laptop V15 — RTX",    description: "15.6\" 144Hz, Core i7, 16GB RAM, 512GB SSD, RTX 4060.",                                                                  price: 289999,                       stock: 6,   images: [], emoji: "💻", categoryId: "cat_laptops", status: "active", createdAt: now, updatedAt: now },
    { id: "p10", title: "Bluetooth Speaker Boom",     description: "20W portable speaker with 12hr battery and IPX7 waterproof.",                                                            price: 3499,   originalPrice: 4500,  stock: 50,  images: [], emoji: "🔊", categoryId: "cat_audio",   status: "active", createdAt: now, updatedAt: now },
    { id: "p11", title: "Sunglasses Aviator Gold",    description: "UV400 protection, polarized lenses, metal frame.",                                                                      price: 1899,                         stock: 70,  images: [], emoji: "🕶️", categoryId: "cat_fashion", status: "active", createdAt: now, updatedAt: now },
    { id: "p12", title: "Coffee Maker Pro",           description: "Automatic drip coffee maker with thermal carafe.",                                                                       price: 9499,                         stock: 15,  images: [], emoji: "☕", categoryId: "cat_home",    status: "active", createdAt: now, updatedAt: now },
  ];

  return { users: [], categories, products, orders: [], transactions: [], affiliateCommissions: [] };
}

export function db(): DB {
  if (!g.__nuktaDB) g.__nuktaDB = seed();
  return g.__nuktaDB;
}

/* ------------------------------ Products ------------------------------ */
export const Products = {
  list(filter?: { categoryId?: string; q?: string; status?: string }) {
    let res = db().products.slice();
    if (filter?.categoryId) res = res.filter((p) => p.categoryId === filter.categoryId);
    if (filter?.status)     res = res.filter((p) => p.status === filter.status);
    if (filter?.q) {
      const q = filter.q.toLowerCase();
      res = res.filter((p) =>
        p.title.toLowerCase().includes(q) ||
        (p.description || "").toLowerCase().includes(q)
      );
    }
    return res;
  },
  get(id: string) { return db().products.find((p) => p.id === id) || null; },
  create(data: Omit<Product, "id" | "createdAt" | "updatedAt">) {
    const now = new Date().toISOString();
    const p: Product = { ...data, id: cid("p"), createdAt: now, updatedAt: now };
    db().products.push(p);
    return p;
  },
  update(id: string, data: Partial<Product>) {
    const p = Products.get(id); if (!p) return null;
    Object.assign(p, data, { updatedAt: new Date().toISOString() });
    return p;
  },
  remove(id: string) {
    const i = db().products.findIndex((p) => p.id === id);
    if (i < 0) return false;
    db().products.splice(i, 1);
    return true;
  },
};

/* ----------------------------- Categories ----------------------------- */
export const Categories = {
  list() { return db().categories.slice(); },
  get(id: string) { return db().categories.find((c) => c.id === id) || null; },
  getBySlug(slug: string) { return db().categories.find((c) => c.slug === slug) || null; },
  create(data: Omit<Category, "id" | "createdAt">) {
    const c: Category = { ...data, id: cid("cat"), createdAt: new Date().toISOString() };
    db().categories.push(c);
    return c;
  },
  update(id: string, data: Partial<Category>) {
    const c = Categories.get(id); if (!c) return null;
    Object.assign(c, data); return c;
  },
  remove(id: string) {
    const inUse = db().products.some((p) => p.categoryId === id);
    if (inUse) return { ok: false as const, reason: "in_use" };
    const i = db().categories.findIndex((c) => c.id === id);
    if (i < 0) return { ok: false as const, reason: "not_found" };
    db().categories.splice(i, 1);
    return { ok: true as const };
  },
};

/* -------------------------------- Users ------------------------------- */
export const Users = {
  list() { return db().users.slice(); },
  get(id: string) { return db().users.find((u) => u.id === id) || null; },
  getByEmailOrUsername(handle: string) {
    const h = handle.toLowerCase();
    return db().users.find((u) =>
      u.email.toLowerCase() === h || u.username.toLowerCase() === h
    ) || null;
  },
  getByReferralCode(code: string) {
    return db().users.find((u) => u.referralCode === code) || null;
  },
  create(data: Omit<User, "id" | "createdAt" | "updatedAt" | "referralCode" | "affiliateEarnings"> & Partial<Pick<User, "referralCode" | "affiliateEarnings">>) {
    const now = new Date().toISOString();
    const u: User = {
      ...data,
      id: cid("u"),
      referralCode: data.referralCode || cid("ref").replace(/^ref_/, "").toUpperCase().slice(0, 8),
      affiliateEarnings: data.affiliateEarnings || 0,
      createdAt: now,
      updatedAt: now,
    };
    db().users.push(u);
    return u;
  },
  update(id: string, data: Partial<User>) {
    const u = Users.get(id); if (!u) return null;
    Object.assign(u, data, { updatedAt: new Date().toISOString() });
    return u;
  },
  remove(id: string) {
    const i = db().users.findIndex((u) => u.id === id);
    if (i < 0) return false;
    db().users.splice(i, 1);
    return true;
  },
};

/* ------------------------------- Orders ------------------------------- */
export const Orders = {
  list(filter?: { userId?: string }) {
    let res = db().orders.slice().sort((a, b) => b.createdAt.localeCompare(a.createdAt));
    if (filter?.userId) res = res.filter((o) => o.userId === filter.userId);
    return res;
  },
  get(id: string) { return db().orders.find((o) => o.id === id) || null; },
  create(data: Omit<Order, "id" | "createdAt" | "updatedAt" | "items"> & { items: Omit<OrderItem, "id" | "orderId">[] }) {
    const now = new Date().toISOString();
    const id = cid("ord");
    const order: Order = {
      ...data,
      id,
      items: data.items.map((it) => ({ ...it, id: cid("oi"), orderId: id })),
      createdAt: now,
      updatedAt: now,
    };
    db().orders.push(order);
    return order;
  },
  update(id: string, data: Partial<Order>) {
    const o = Orders.get(id); if (!o) return null;
    Object.assign(o, data, { updatedAt: new Date().toISOString() });
    return o;
  },
};

/* ---------------------------- Transactions ---------------------------- */
export const Transactions = {
  list(filter?: { userId?: string; type?: string; status?: string }) {
    let res = db().transactions.slice().sort((a, b) => b.createdAt.localeCompare(a.createdAt));
    if (filter?.userId) res = res.filter((t) => t.userId === filter.userId);
    if (filter?.type)   res = res.filter((t) => t.type === filter.type);
    if (filter?.status) res = res.filter((t) => t.status === filter.status);
    return res;
  },
  get(id: string) { return db().transactions.find((t) => t.id === id) || null; },
  create(data: Omit<Transaction, "id" | "createdAt" | "updatedAt">) {
    const now = new Date().toISOString();
    const t: Transaction = { ...data, id: cid("tx"), createdAt: now, updatedAt: now };
    db().transactions.push(t);
    return t;
  },
  update(id: string, data: Partial<Transaction>) {
    const t = Transactions.get(id); if (!t) return null;
    Object.assign(t, data, { updatedAt: new Date().toISOString() });
    return t;
  },
};

/* ------------------------ Affiliate commissions ----------------------- */
export const AffiliateCommissions = {
  list(filter?: { affiliateId?: string }) {
    let res = db().affiliateCommissions.slice().sort((a, b) => b.createdAt.localeCompare(a.createdAt));
    if (filter?.affiliateId) res = res.filter((c) => c.affiliateId === filter.affiliateId);
    return res;
  },
  create(data: Omit<AffiliateCommission, "id" | "createdAt">) {
    const c: AffiliateCommission = { ...data, id: cid("aff"), createdAt: new Date().toISOString() };
    db().affiliateCommissions.push(c);
    return c;
  },
  update(id: string, data: Partial<AffiliateCommission>) {
    const c = db().affiliateCommissions.find((x) => x.id === id);
    if (!c) return null;
    Object.assign(c, data);
    return c;
  },
};

export const AFFILIATE_RATE = 0.05; // 5%
