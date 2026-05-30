# 🗄️ Supabase Setup Guide — Database + Storage

This guide walks you through the **full** Supabase setup: Postgres database (for Prisma) **and** image storage (for product photos).

---

## Part 1 — Get your Supabase credentials

In Supabase Dashboard → **Settings → API**, copy these 3 values:

| Where | Value | Env var |
|---|---|---|
| **Project URL** | `https://xxxxx.supabase.co` | `NEXT_PUBLIC_SUPABASE_URL` |
| **anon public** key | `eyJhbGci...` (long) | `NEXT_PUBLIC_SUPABASE_ANON_KEY` |
| **service_role** key | `eyJhbGci...` (long) | `SUPABASE_SERVICE_ROLE_KEY` |

⚠️ **Never expose the service_role key to the browser.** It bypasses all security. Only use it server-side.

In Supabase Dashboard → **Settings → Database → Connection string**:

| Mode | Port | Env var |
|---|---|---|
| **Transaction** (with `?pgbouncer=true`) | 6543 | `DATABASE_URL` |
| **Session** | 5432 | `DIRECT_URL` |

---

## Part 2 — Create `.env.local`

```bash
DATABASE_URL="postgresql://postgres.xxxxx:YOUR_PASS@aws-1-region.pooler.supabase.com:6543/postgres?pgbouncer=true"
DIRECT_URL="postgresql://postgres.xxxxx:YOUR_PASS@aws-1-region.pooler.supabase.com:5432/postgres"

NEXT_PUBLIC_SUPABASE_URL="https://xxxxx.supabase.co"
NEXT_PUBLIC_SUPABASE_ANON_KEY="eyJhbGci..."
SUPABASE_SERVICE_ROLE_KEY="eyJhbGci..."

NEXTAUTH_SECRET="run: openssl rand -base64 32"
NEXTAUTH_URL="http://localhost:3000"

ADMIN_USERNAME="admin1"
ADMIN_PASSWORD="admin1"

NEXT_PUBLIC_APP_NAME="Nukta.Shop"
NEXT_PUBLIC_APP_URL="http://localhost:3000"
NEXT_PUBLIC_WHATSAPP_NUMBER="9203420286170"

EASYPAISA_ACCOUNT="03420286170"
JAZZCASH_ACCOUNT="03420286170"
USDT_WALLET_ADDRESS="TYourUsdtAddressHere"
```

---

## Part 3 — Install + push schema

```bash
cd nukta-shop
npm install
npx prisma generate
npx prisma db push     # creates all 21 tables in Supabase
npm run db:seed        # categories + 12 products + admin user
```

If `db push` fails: double-check `DATABASE_URL` and that your Supabase project is awake (free tier sleeps).

---

## Part 4 — Set up Supabase Storage (for product images)

### Create the bucket

1. Supabase Dashboard → **Storage** (left sidebar)
2. Click **New bucket**
3. **Name:** `product-images`
4. ✅ **Public bucket** (so images load on your website)
5. **File size limit:** `5 MB`
6. **Allowed MIME types:** `image/png, image/jpeg, image/webp`
7. Click **Create**

### Add storage policies

Storage → `product-images` bucket → **Policies** tab → **New policy** → **For full customization**.

Create **three policies** (paste each into the SQL editor or use the UI):

```sql
-- 1. Anyone can VIEW product images
CREATE POLICY "Public read"
ON storage.objects FOR SELECT
USING (bucket_id = 'product-images');

-- 2. Service role can INSERT
CREATE POLICY "Service insert"
ON storage.objects FOR INSERT
WITH CHECK (bucket_id = 'product-images');

-- 3. Service role can DELETE
CREATE POLICY "Service delete"
ON storage.objects FOR DELETE
USING (bucket_id = 'product-images');
```

> Since our app uploads from the server with the `service_role` key, the INSERT/DELETE policies are mostly cosmetic — the service role bypasses RLS. But it's good practice to have them.

### Test it

1. Start dev server: `npm run dev`
2. Go to `http://localhost:3000/admin` → login `admin1` / `admin1`
3. Click **Products** → **+ Add Product**
4. In the **📷 Product Images** section, drop a photo
5. You should see it upload + appear as a thumbnail
6. Click "Save" → check Supabase Storage → `product-images/products/` — your file is there
7. The product card on the homepage now shows the real image

---

## Part 5 — Use the Targeting Manager

Once Supabase is connected:

1. Open `/admin/targeting`
2. You'll see all 12 seeded products with their target audiences
3. Click **Edit Target** on any product → pick gender / age / cities / provinces
4. Use **Category Targeting** to apply settings to all products in a category at once
5. Tick checkboxes on products → use **Bulk Targeting** to update many at once

How it shows up to users:
- **Guests** → 4 product rows: Best Sellers · Top Deals · Trending · Under Rs. 3,000
- **Logged-in users** → 5 personalised rows: For You · Best Sellers · Top Deals · Popular in [their city] · Men's/Women's Picks
- The "For You" row is scored against the user's gender, age (from DOB), city, and province

---

## Part 6 — Deploy to Vercel

In Vercel Dashboard → your project → **Settings → Environment Variables**, add **all** env vars from your `.env.local`.

⚠️ **Critical:** Don't forget `SUPABASE_SERVICE_ROLE_KEY` (needed for image uploads) and `DIRECT_URL` (needed by `prisma generate` at build time).

Then redeploy. The build command (`prisma generate && next build`) will regenerate the Prisma client with your new schema automatically.

---

## 🛠 Useful commands

| Command | What it does |
|---|---|
| `npm run db:push` | Push schema changes to Supabase |
| `npm run db:seed` | Re-seed initial data (won't duplicate — uses upsert) |
| `npm run db:studio` | Open Prisma Studio at http://localhost:5555 — visual DB editor |
| `npx prisma generate` | Regenerate Prisma Client after schema changes |

---

## 🆘 Troubleshooting

| Problem | Fix |
|---|---|
| "Can't reach database server" | Supabase project paused — wake it up in the dashboard |
| "Module @prisma/client not found" on Vercel | Make sure `DATABASE_URL` is set in Vercel env vars (build runs `prisma generate`) |
| Images don't upload | Check `SUPABASE_SERVICE_ROLE_KEY` is set and bucket `product-images` exists |
| Images upload but don't display | Bucket must be **Public**. Re-check in Supabase → Storage → bucket settings |
| Product appears in wrong row on homepage | Check its targeting in `/admin/targeting` — set gender to "All" if you want it everywhere |
| "PrismaClientKnownRequestError: Unique constraint failed" on seed | Already seeded — run `npx prisma db push --force-reset && npm run db:seed` to start fresh |
