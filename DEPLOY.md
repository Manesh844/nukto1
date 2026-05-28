# 🚀 Nukta.Shop — Deployment Guide

## 1) Push to GitHub

From inside the `nukta-shop` folder on your computer:

```bash
# initialize git in the project folder
git init
git add .
git commit -m "Initial Nukta.Shop build"

# rename branch to main (GitHub default)
git branch -M main

# connect to your GitHub repo (REPLACE the URL below with your actual repo URL)
git remote add origin https://github.com/YOUR-USERNAME/YOUR-REPO-NAME.git

# push
git push -u origin main
```

> If you get an authentication error, GitHub now requires a **Personal Access Token** instead of password:
> 1. Go to https://github.com/settings/tokens → "Generate new token (classic)"
> 2. Tick `repo` scope → generate
> 3. When git asks for password, paste the token instead

---

## 2) Deploy on Vercel

### Step-by-step

1. Go to **https://vercel.com/new**
2. Click **Import** next to your `nukta-shop` repo
3. You'll see a "Configure Project" page — here are the **exact settings**:

| Field | Value |
|---|---|
| **Project Name** | `nukta-shop` (or anything you like) |
| **Framework Preset** | `Next.js` *(auto-detected — leave it)* |
| **Root Directory** | `./` *(leave default)* |
| **Build Command** | *Leave empty (auto: `next build`)* |
| **Output Directory** | *Leave empty (auto: `.next`)* |
| **Install Command** | *Leave empty (auto: `npm install`)* |
| **Node.js Version** | `20.x` *(default — fine)* |

4. **Expand "Environment Variables"** and add ALL of these:

| Name | Value | Required? |
|---|---|---|
| `NEXTAUTH_SECRET` | Run `openssl rand -base64 32` and paste the output | ✅ **Required** |
| `NEXTAUTH_URL` | `https://nukta.shop` (or your Vercel URL like `https://nukta-shop-xxx.vercel.app`) | ✅ **Required** |
| `ADMIN_USERNAME` | Your admin username (change from default!) | ✅ **Required** |
| `ADMIN_PASSWORD` | A strong admin password (change from default!) | ✅ **Required** |
| `NEXT_PUBLIC_APP_NAME` | `Nukta.Shop` | ✅ Required |
| `NEXT_PUBLIC_APP_URL` | Same as `NEXTAUTH_URL` | ✅ Required |
| `NEXT_PUBLIC_WHATSAPP_NUMBER` | `9203420286170` | ✅ Required |
| `EASYPAISA_ACCOUNT` | `03420286170` | ✅ Required |
| `JAZZCASH_ACCOUNT` | `03420286170` | ✅ Required |
| `USDT_WALLET_ADDRESS` | Your USDT TRC20 address | Optional |
| `DATABASE_URL` | *Leave blank for now (connect Supabase/Neon later)* | Optional |

> **The blank page you saw was almost certainly because `NEXTAUTH_SECRET` was missing.**
> Without it, cookie signing throws on every request and the page crashes silently.

#### How to generate `NEXTAUTH_SECRET`:

**On Mac/Linux terminal:**
```bash
openssl rand -base64 32
```

**On Windows PowerShell:**
```powershell
[Convert]::ToBase64String([byte[]](1..32 | %{Get-Random -Max 256}))
```

**Or just use this random one (CHANGE IT for production!):**
```
kJ8mP3vN9qR2wY7tZ5xB4cV6hG1jL0sD
```

5. Click **Deploy**. Wait 60-90 seconds.
6. Done! Vercel gives you a URL like `https://nukta-shop-abc123.vercel.app`.

---

## 3) Connect your `nukta.shop` domain

1. In Vercel → your project → **Settings → Domains**
2. Type `nukta.shop` → **Add**
3. Vercel shows you DNS records. Go to your domain registrar (Namecheap, GoDaddy, etc.) and add them:

| Type | Name | Value |
|---|---|---|
| `A` | `@` | `76.76.21.21` |
| `CNAME` | `www` | `cname.vercel-dns.com` |

4. Wait 5-30 minutes for DNS to propagate. Vercel auto-issues a free SSL certificate.

---

## 4) About those "npm warn" messages

Everything you saw in the build log starting with `npm warn deprecated` is **just informational** — npm telling you that some transitive dependencies are older. **They do not stop the build.** Your build said "Success" at the end.

The two warnings worth attention were:
- ❗ `next@14.2.18 has a security vulnerability` → **FIXED**: bumped to `next@14.2.33` (latest patched 14.2.x).
- ⚠️ `recharts@2.x` is unsupported → cosmetic, charts work perfectly. Will upgrade later.

The rest (`inflight`, `rimraf`, `glob`, `eslint`, etc.) are deep transitive deps in `eslint` and `next` themselves — only the upstream maintainers can fix them. Ignore.

---

## 5) Troubleshooting

### Page is blank after deploy
- **#1 cause:** Missing `NEXTAUTH_SECRET`. Add it in Vercel → Settings → Environment Variables → redeploy.
- **#2 cause:** `NEXT_PUBLIC_APP_URL` set to something invalid. Use just `https://nukta.shop` or your `https://xxx.vercel.app` URL — nothing else.

### Build fails with "Module not found"
- Make sure you committed and pushed **all** files. Check `git status` is clean.

### Admin login doesn't work after deploy
- Did you set `ADMIN_USERNAME` and `ADMIN_PASSWORD` in Vercel? They default to `admin1` / `admin1` **only in dev**. In production they must be set as env vars.

### "Server Error" on cart/checkout
- Make sure `NEXTAUTH_SECRET` is set (sessions need it).
- Check Vercel → your project → **Logs** for the actual error.

### Data resets every few minutes
- **Expected** with the in-memory mock DB. Vercel's serverless functions cold-start and lose memory state. To persist data, connect a real database (Supabase or Neon — see README.md "Connecting PostgreSQL").

---

## 6) After deploy — change defaults!

🔐 **Do these immediately:**
1. Change `ADMIN_USERNAME` and `ADMIN_PASSWORD` to something only you know.
2. Generate a fresh `NEXTAUTH_SECRET`.
3. Visit `/admin/settings` and update your payment account numbers if needed.

---

Need help? WhatsApp `0342-0286170` or open an issue on GitHub.
