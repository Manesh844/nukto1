# 🛒 Nukta.Shop

> **Har Click Ka Nukta** (ہر کلک کا نکتہ) — Pakistan's smartest shopping platform.

Full-stack e-commerce on **Next.js 14 · TypeScript · Tailwind · Prisma · Zustand · Framer Motion**. Includes a built-in digital wallet ("Nukta Wallet"), bilingual UI (English + Urdu), affiliate program, PWA support, and a hidden admin panel.

---

## ✨ Features

### 🛍 Shopping
- 🏠 Home with hero, trending categories, featured products, recently viewed, personalized recommendations
- 🛒 Products list (filters, sort, search), single product detail with quantity + buy-now
- ❤️ **Wishlist** — heart any product, dedicated page, move-to-cart
- 👀 **Recently Viewed** — last 10 products on home (localStorage)
- 🎯 **Personalized Recommendations** — based on gender + city
- 📊 **Stock badges** — In Stock / Only X left / Out of Stock (out-of-stock blocked from cart)
- 🏷️ **Discount system** — strike-through original price + auto % badge
- 🔍 **Search with auto-suggestions** — debounced, shows categories + products inline

### 💳 Checkout & Payments
- 🆔 Auth — Signup (PK form with phone validation) + Login + cookie sessions (bcrypt hashed passwords)
- 💳 3-step checkout — delivery → payment → review with the bilingual advance-payment notice
- 💰 Payment methods: **Nukta Wallet** (instant), EasyPaisa, JazzCash
- 📷 **Payment proof upload** — screenshot uploader for EasyPaisa/JazzCash + wallet deposits
- 🚚 FREE delivery messaging across cart, checkout, footer

### 👤 Account
- 📊 Dashboard with stat cards (wallet, orders, wishlist, settings)
- 📦 Orders with visual progress tracker (pending → processing → shipped → delivered)
- 📄 **Order detail page** with **printable invoice** (print/save-PDF button)
- 👛 Wallet — balance card, deposit/withdraw modals (with screenshot upload), transaction history
- ❤️ Wishlist page
- ⚙️ Settings (read-only summary; editable when DB connects)
- 🎁 **Refer & Earn 5%** — referral card with copy/share, automatic commission on referred orders

### 🛡 Admin (`/admin`, **not linked anywhere**)
- 🔐 Login gate using env credentials (`admin1` / `admin1` by default — **change in production!**)
- 📊 Dashboard — 10 stat cards + 5 Recharts charts (revenue line, orders bar, top products, users by city pie, payment methods pie) + recent activity
- 👥 Users, 📦 Products, 📁 Categories, 💰 Pricing, ⚙️ Settings
- 🛒 Orders + **per-order management page** (update status / payment / delivery, view proof, print invoice)
- 🚚 Delivery (click-to-call, full address)
- 👛 Wallet Management — pending deposits/withdrawals, approve/reject, view payment proof in modal

### 🔔 Notifications & UX
- 🍞 Sonner toasts on every cart/wishlist/auth/wallet action
- 🛒 Floating cart popup (auto-hides) + bouncing badge in header
- 💬 WhatsApp pulse button (bottom-right) on every public page
- ⚡ Framer Motion hover animations + spinning gold coin + floating hero cards
- 💎 Glassmorphism cards + dark gradient background (emerald + gold accents)

### 📱 PWA
- `manifest.json` + 192 & 512 SVG icons + apple-touch-icon
- **Service worker** with offline app-shell caching (network-first navigations)
- Installable on Chrome / Safari mobile

### 🔎 SEO
- Dynamic meta titles + descriptions per page
- **Open Graph + Twitter cards**
- **JSON-LD structured data** — `OnlineStore` site-wide + `Product` per detail page (Google rich results)
- `app/sitemap.ts` (dynamic) + `app/robots.ts` (disallows `/admin`, `/api/admin`, `/account`)
- `X-Robots-Tag: noindex, nofollow` on all admin routes via Edge middleware

### 🔐 Security
- ✅ **bcryptjs** for password hashing (auto-migrates old SHA-256 hashes)
- ✅ HMAC-signed session cookies (httpOnly, secure in prod, sameSite=lax, constant-time compare)
- ✅ Admin route hidden + protected by Edge middleware
- ✅ Admin API endpoints checked at both middleware + route level
- ✅ All sensitive values in environment variables
- ✅ File upload: type + size validation (5MB, PNG/JPG/WebP only)

---

## 🛠 Tech stack

| Layer | Tech |
|---|---|
| Framework | Next.js 14 (App Router) + TypeScript |
| Styling | Tailwind CSS + custom design tokens |
| State | Zustand (cart, wishlist, recent, UI) — persisted to localStorage |
| Auth | bcryptjs + HMAC-signed cookies (lib/auth.ts) — swap to NextAuth + Prisma when DB connects |
| Data | In-memory mock DB (`lib/mock-db.ts`) mirroring Prisma schema |
| Charts | Recharts |
| Animations | Framer Motion |
| Icons | Lucide React |
| Toasts | Sonner |
| Middleware | Edge runtime — admin route gating + SEO headers |

---

## 🚀 Run locally

```bash
npm install
cp .env.example .env.local       # defaults work out-of-the-box
npm run dev                       # → http://localhost:3000
```

**Admin** → `http://localhost:3000/admin` → `admin1` / `admin1` (change in `.env.local`).

---

## 📦 Project structure (additions in **bold**)

```
nukta-shop/
├── app/
│   ├── layout.tsx                 # SEO + JSON-LD + Toaster + CartPopup + **PWARegister**
│   ├── page.tsx                   # Home + **Recommendations** + **RecentlyViewed**
│   ├── globals.css
│   ├── **robots.ts**              # Dynamic robots (excludes /admin)
│   ├── sitemap.ts
│   ├── login/ signup/             # **signup reads ?ref= for referrals**
│   ├── products/ category/ cart/ checkout/   # checkout has **proof upload**
│   ├── account/
│   │   ├── page.tsx               # + **ReferralCard**
│   │   ├── **wishlist/page.tsx**  # Wishlist page
│   │   ├── orders/
│   │   │   ├── page.tsx           # Cards link to detail
│   │   │   └── **[id]/page.tsx**  # Order detail + printable invoice
│   │   ├── wallet/                # Deposit modal has **screenshot upload**
│   │   └── settings/
│   ├── admin/                     # Gated by isAdminAuthed()
│   │   ├── orders/
│   │   │   ├── page.tsx           # Click-through rows
│   │   │   └── **[id]/page.tsx**  # Manage + invoice
│   │   ├── wallet/                # **proof viewer modal**
│   │   └── ...rest
│   ├── support/ terms/ about/
│   └── api/
│       ├── **search/route.ts**    # auto-suggest endpoint
│       ├── **upload/route.ts**    # multipart file upload (5MB max)
│       ├── auth/ products/ categories/ orders/ wallet/ admin/...
├── components/
│   ├── layout/                    # Header (with **SearchBar**, wishlist badge, mobile nav)
│   ├── products/                  # ProductCard (wishlist wired), Grid, **RecentTracker**
│   ├── **home/**                  # RecentlyViewed, Recommendations
│   ├── **common/FileUpload.tsx**  # Reusable upload widget
│   ├── **orders/Invoice.tsx**     # Print-friendly invoice
│   ├── cart/CartPopup.tsx
│   └── admin/                     # Sidebar, StatCard, Charts
├── lib/
│   ├── mock-db.ts                 # Now includes **AffiliateCommissions + referral lookup**
│   ├── auth.ts                    # **bcryptjs** + HMAC sessions
│   ├── types.ts utils.ts constants.ts
├── **middleware.ts**              # Edge: admin gating + X-Robots-Tag
├── stores/
│   ├── cartStore.ts uiStore.ts
│   ├── **wishlistStore.ts**       # Persisted to localStorage
│   └── **recentStore.ts**         # Last 10 viewed products
├── prisma/
│   └── schema.prisma              # + **User.referralCode + AffiliateCommission model**
├── public/
│   ├── manifest.json              # Updated for PWA
│   ├── **icon-192.svg, icon-512.svg**  # App icons
│   └── **sw.js**                  # Service worker (network-first, app-shell cache)
├── .env.example
└── README.md
```

---

## 🔌 Connecting PostgreSQL later

1. Provision DB on **Supabase** or **Neon**.
2. Set `DATABASE_URL` in `.env.local`.
3. `npx prisma migrate dev --name init && npx prisma generate`.
4. Replace `Users.*`, `Products.*`, `Orders.*`, `Transactions.*`, `AffiliateCommissions.*` calls in `lib/mock-db.ts` consumers with `prisma.user.*` etc. Same function signatures = easy swap.
5. (Recommended) Replace `lib/auth.ts` with NextAuth Credentials provider + Prisma adapter. Then drop `middleware.ts` admin check in favor of NextAuth's session check.

---

## ☁️ Deploy to Vercel + GitHub

### Push to GitHub
```bash
cd nukta-shop
git init && git add . && git commit -m "Initial Nukta.Shop build"
git branch -M main
git remote add origin https://github.com/<you>/nukta-shop.git
git push -u origin main
```

### Vercel
1. Import the repo → framework auto-detected (Next.js).
2. Add env vars from `.env.example` (especially `NEXTAUTH_SECRET`, `ADMIN_USERNAME`, `ADMIN_PASSWORD`).
3. Deploy.

### Custom domain `nukta.shop`
1. Vercel → Project → Settings → Domains → add `nukta.shop`.
2. DNS at registrar:
   - `A    @    76.76.21.21`
   - `CNAME www  cname.vercel-dns.com`
3. Free SSL auto-issued.

> Note: file uploads use `/public/uploads` locally. On Vercel (read-only FS) it falls back to base64 data URLs — fine for dev. For prod, swap `app/api/upload/route.ts` for Vercel Blob, S3, or Cloudinary.

---

## 🎁 Affiliate Program

- Every user has a unique **`referralCode`** (auto-generated 8-char code).
- Share link: `https://nukta.shop/signup?ref=YOURCODE`
- When the referred user signs up, `referredById` is recorded.
- When an order from a referred user gets `paymentStatus = "verified"` (set by admin):
  - Affiliate's wallet is credited with **5% of `totalAmount`** in Nukta Coins.
  - An `AffiliateCommission` row + a wallet `Transaction` (`type: "affiliate"`) are created.
- Affiliate sees earnings on `/account` via the `ReferralCard`.

---

## ⏭ Future-ready (stubs in place, build when needed)

1. Task/Earn system (captcha, surveys) → Nukta Coins
2. Push notifications (Web Push API)
3. Live chat with admin
4. Full Urdu translation toggle (language switcher)
5. Email/SMS notifications (order confirmation, password reset)
6. Coupon/promo codes
7. Product reviews & ratings (post-delivery)
8. Multi-admin roles

---

## 📞 Support

- WhatsApp helpline: **0342-0286170**
- Email: **support@nukta.shop**

Built with 💚 in Pakistan.
