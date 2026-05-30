# 🔌 Integration Setup — Brevo, Google OAuth, Cloudflare Turnstile

You need to set up 3 third-party services. **All work with the FREE tier.**

---

## 1️⃣ BREVO (transactional emails)

### Get your API key (3 min)
1. Sign up at https://www.brevo.com (free — 300 emails/day)
2. Click your profile (top right) → **SMTP & API** → **API Keys** tab
3. Click **"Generate a new API key"** → name it `nukta-shop` → copy the key (starts with `xkeysib-...`)
4. **Verify a sender email**: left sidebar → **Senders, Domains & Dedicated IPs** → **Senders** → Add a sender (e.g. `noreply@nukta.shop`) → click the verification link in your inbox

### Add to env vars (in `.env.local` AND Vercel)
```
BREVO_API_KEY=xkeysib-...your-key...
BREVO_SENDER_EMAIL=noreply@nukta.shop      # the email you verified
BREVO_SENDER_NAME=Nukta.Shop
ADMIN_NOTIFICATION_EMAIL=admin@nukta.shop  # where low-stock alerts go
```

> ⚠️ Brevo **will not send** until you verify the sender domain/email. Use a real email you can verify.

---

## 2️⃣ GOOGLE OAUTH (Continue with Google)

### Create OAuth client (5 min)
1. Go to https://console.cloud.google.com
2. Create a new project (or pick existing) → top bar **"Select project"** → **New Project**
3. Left menu → **APIs & Services** → **OAuth consent screen**
   - User type: **External** → Create
   - App name: `Nukta.Shop` · User support email: your email · Developer email: your email → Save
   - Scopes: just keep the defaults → Save
   - Test users: add your own Gmail → Save
4. Left menu → **Credentials** → **+ CREATE CREDENTIALS** → **OAuth client ID**
   - Application type: **Web application**
   - Name: `Nukta.Shop Web`
   - **Authorized JavaScript origins**:
     - `http://localhost:3000`
     - `https://nukto1.vercel.app` (your Vercel URL)
     - `https://nukta.shop` (when you connect the domain)
   - **Authorized redirect URIs**:
     - `http://localhost:3000/api/auth/google/callback`
     - `https://nukto1.vercel.app/api/auth/google/callback`
     - `https://nukta.shop/api/auth/google/callback`
   - Click **Create** → copy **Client ID** and **Client secret**

### Add to env vars
```
GOOGLE_CLIENT_ID=xxx.apps.googleusercontent.com
GOOGLE_CLIENT_SECRET=GOCSPX-...
```

> When you go live, click **Publish App** on the OAuth consent screen so anyone (not just test users) can sign in.

---

## 3️⃣ CLOUDFLARE TURNSTILE (captcha)

### Create a site (2 min)
1. Sign up at https://dash.cloudflare.com (free)
2. Left sidebar → **Turnstile** → **Add Site**
3. Site name: `Nukta.Shop`
4. **Domains**:
   - `localhost`
   - `nukto1.vercel.app`
   - `nukta.shop`
5. Widget mode: **Managed** (recommended)
6. Click **Create**
7. Copy **Site Key** and **Secret Key**

### Add to env vars
```
NEXT_PUBLIC_CF_TURNSTILE_SITE_KEY=0x4AAAAAAA...
CF_TURNSTILE_SECRET_KEY=0x4AAAAAAA...
```

> Captcha will auto-show on: signup, login, forgot-password, checkout. If keys are missing, the app gracefully bypasses captcha in dev.

---

## ✅ Add all env vars to Vercel

Vercel Dashboard → your project → **Settings → Environment Variables** → add EACH var for Production + Preview + Development.

After adding, **trigger a redeploy** (Deployments tab → latest → ⋯ → Redeploy).

---

## 🧪 Testing checklist

After deployment, verify:

| Feature | Test |
|---|---|
| Email signup | Sign up → check inbox for verification email |
| Email verify | Click link → should redirect to /login with success toast |
| Forgot password | /forgot-password → enter email → check inbox |
| Google login | Click "Continue with Google" → grant permission → fill profile → land on /account/settings |
| Captcha | Signup form should show captcha widget (no widget = keys missing) |
| Order email | Place order → check inbox for confirmation |
| Coupon | Create `WELCOME10` in /admin/coupons → use it at checkout |
| Return | Order delivered → /account/orders/[id] → request return |
| Image upload | /admin/products/new → drop a photo → save → check Supabase Storage |
| CSV import | /admin/products/import → upload sample CSV |

---

## 🆘 Common issues

| Problem | Fix |
|---|---|
| Emails not arriving | Sender not verified in Brevo. Verify and try again. Check spam folder. |
| "Google session expired" | OAuth redirect URI doesn't match exactly. Update in Google Console. |
| Captcha not loading | Site key wrong or domain not added in Turnstile dashboard |
| "Unauthorized" on cart sync | Make sure user is logged in (cookie present) |
| CSV import errors | Check first row is the header. Category must match an existing category slug or name. |
