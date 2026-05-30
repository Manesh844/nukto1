// Brevo (Sendinblue) transactional email — REST API.
// Docs: https://developers.brevo.com/reference/sendtransacemail

const BREVO_API = "https://api.brevo.com/v3/smtp/email";
const APP_URL = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";
const SENDER_EMAIL = process.env.BREVO_SENDER_EMAIL || "noreply@nukta.shop";
const SENDER_NAME = process.env.BREVO_SENDER_NAME || "Nukta.Shop";
const ADMIN_EMAIL = process.env.ADMIN_NOTIFICATION_EMAIL || "admin@nukta.shop";

interface SendArgs {
  to: string;
  toName?: string;
  subject: string;
  html: string;
}

export async function sendEmail({ to, toName, subject, html }: SendArgs): Promise<boolean> {
  const apiKey = process.env.BREVO_API_KEY;
  if (!apiKey) {
    console.warn("[email] BREVO_API_KEY missing — email not sent:", subject, "→", to);
    return false;
  }
  try {
    const r = await fetch(BREVO_API, {
      method: "POST",
      headers: {
        "api-key": apiKey,
        "Content-Type": "application/json",
        "Accept": "application/json",
      },
      body: JSON.stringify({
        sender: { email: SENDER_EMAIL, name: SENDER_NAME },
        to: [{ email: to, name: toName || to }],
        subject,
        htmlContent: html,
      }),
    });
    if (!r.ok) {
      const text = await r.text();
      console.error("[email] Brevo error:", r.status, text);
      return false;
    }
    return true;
  } catch (e: any) {
    console.error("[email] failed:", e.message);
    return false;
  }
}

/* ============== TEMPLATES ============== */

function wrap(content: string, preheader?: string): string {
  return `<!doctype html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"></head>
<body style="margin:0;padding:0;background:#F7F8FA;font-family:-apple-system,Segoe UI,Roboto,Arial,sans-serif;color:#0F172A;">
${preheader ? `<div style="display:none;font-size:1px;line-height:1px;max-height:0;max-width:0;opacity:0;overflow:hidden;">${preheader}</div>` : ""}
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0"><tr><td align="center" style="padding:32px 12px;">
  <table role="presentation" width="600" cellpadding="0" cellspacing="0" border="0" style="max-width:600px;background:#fff;border-radius:16px;overflow:hidden;box-shadow:0 4px 14px rgba(15,23,42,.06);">
    <tr><td style="padding:24px 32px;border-bottom:1px solid #eef2f7;">
      <div style="font-weight:800;font-size:22px;letter-spacing:-0.02em;">
        nukta<span style="display:inline-block;width:8px;height:8px;border-radius:50%;background:#10B981;margin-left:4px;vertical-align:middle;"></span>
      </div>
    </td></tr>
    <tr><td style="padding:32px;">${content}</td></tr>
    <tr><td style="padding:20px 32px;background:#F7F8FA;border-top:1px solid #eef2f7;color:#64748B;font-size:12px;text-align:center;">
      © ${new Date().getFullYear()} Nukta.Shop · Har Click Ka Nukta<br>
      <a href="${APP_URL}" style="color:#10B981;text-decoration:none;">Visit nukta.shop</a> · <a href="${APP_URL}/support" style="color:#10B981;text-decoration:none;">Support</a>
    </td></tr>
  </table>
</td></tr></table></body></html>`;
}

const btn = (href: string, label: string) =>
  `<a href="${href}" style="display:inline-block;background:#10B981;color:#fff;padding:12px 24px;border-radius:10px;text-decoration:none;font-weight:600;">${label}</a>`;

/* ---------- specific emails ---------- */

export function sendVerificationEmail(to: string, name: string, token: string) {
  const link = `${APP_URL}/api/auth/verify-email?token=${token}`;
  return sendEmail({
    to, toName: name,
    subject: "Verify your Nukta.Shop email",
    html: wrap(`
      <h1 style="margin:0 0 12px;font-size:24px;">Hi ${name}, welcome to Nukta.Shop! 🎉</h1>
      <p style="color:#475569;line-height:1.6;">Please verify your email address to activate your account and start shopping.</p>
      <p style="margin:24px 0;">${btn(link, "Verify Email")}</p>
      <p style="color:#94A3B8;font-size:13px;">This link expires in 24 hours. If you didn't sign up, ignore this email.</p>
      <p style="color:#94A3B8;font-size:13px;">Or copy this link: <br><span style="font-family:monospace;font-size:11px;word-break:break-all;">${link}</span></p>
    `, "Confirm your email to get started"),
  });
}

export function sendWelcomeEmail(to: string, name: string) {
  return sendEmail({
    to, toName: name,
    subject: "Welcome to Nukta.Shop 🎉",
    html: wrap(`
      <h1 style="margin:0 0 12px;font-size:24px;">Welcome aboard, ${name}!</h1>
      <p style="color:#475569;line-height:1.6;">Your email is verified. You're all set to shop, earn Nukta Coins, and enjoy free delivery nationwide.</p>
      <p style="margin:24px 0;">${btn(APP_URL + "/products", "Start Shopping")}</p>
      <p style="color:#94A3B8;font-size:13px;">💎 Tip: Top up your Nukta Wallet for instant checkout. 1 Nukta Coin = 1 PKR.</p>
    `),
  });
}

export function sendPasswordResetEmail(to: string, name: string, token: string) {
  const link = `${APP_URL}/reset-password?token=${token}`;
  return sendEmail({
    to, toName: name,
    subject: "Reset your Nukta.Shop password",
    html: wrap(`
      <h1 style="margin:0 0 12px;font-size:24px;">Password reset request</h1>
      <p style="color:#475569;line-height:1.6;">Hi ${name}, click the button below to reset your password. This link expires in 1 hour.</p>
      <p style="margin:24px 0;">${btn(link, "Reset Password")}</p>
      <p style="color:#94A3B8;font-size:13px;">If you didn't request this, you can safely ignore this email.</p>
    `),
  });
}

export function sendOrderConfirmationEmail(to: string, name: string, orderNumber: string, items: any[], total: number) {
  const rows = items.map(it => `
    <tr><td style="padding:8px 0;border-bottom:1px solid #eef2f7;">${it.productName} × ${it.quantity}</td>
    <td style="padding:8px 0;border-bottom:1px solid #eef2f7;text-align:right;">Rs. ${(it.price * it.quantity).toLocaleString("en-PK")}</td></tr>
  `).join("");

  return sendEmail({
    to, toName: name,
    subject: `Order Confirmed · ${orderNumber}`,
    html: wrap(`
      <h1 style="margin:0 0 12px;font-size:24px;">Thanks for your order, ${name}! ✅</h1>
      <p style="color:#475569;line-height:1.6;">We've received your order and are getting it ready. Order number: <strong>${orderNumber}</strong></p>
      <table style="width:100%;border-collapse:collapse;margin:20px 0;font-size:14px;">${rows}
        <tr><td style="padding:12px 0 0;font-weight:700;">Total</td><td style="padding:12px 0 0;text-align:right;font-weight:700;color:#10B981;">Rs. ${total.toLocaleString("en-PK")}</td></tr>
      </table>
      <p style="margin:24px 0;">${btn(APP_URL + "/account/orders", "View Order")}</p>
      <p style="color:#94A3B8;font-size:13px;">Estimated delivery: 3–5 working days nationwide.</p>
    `),
  });
}

export function sendOrderShippedEmail(to: string, name: string, orderNumber: string, tracking?: string) {
  return sendEmail({
    to, toName: name,
    subject: `Your order ${orderNumber} has shipped 🚚`,
    html: wrap(`
      <h1 style="margin:0 0 12px;font-size:24px;">Your order is on the way! 🚚</h1>
      <p style="color:#475569;line-height:1.6;">Order <strong>${orderNumber}</strong> has been dispatched.</p>
      ${tracking ? `<p style="color:#475569;">Tracking number: <strong>${tracking}</strong></p>` : ""}
      <p style="margin:24px 0;">${btn(APP_URL + "/account/orders", "Track Order")}</p>
    `),
  });
}

export function sendOrderDeliveredEmail(to: string, name: string, orderNumber: string) {
  return sendEmail({
    to, toName: name,
    subject: `Order ${orderNumber} delivered ✅`,
    html: wrap(`
      <h1 style="margin:0 0 12px;font-size:24px;">Your order has been delivered! 🎉</h1>
      <p style="color:#475569;line-height:1.6;">We hope you love your purchase. Order <strong>${orderNumber}</strong> is now marked as delivered.</p>
      <p style="margin:24px 0;">${btn(APP_URL + "/account/orders", "Leave a Review")}</p>
      <p style="color:#94A3B8;font-size:13px;">Got an issue? You have 7 days to request a return.</p>
    `),
  });
}

export function sendOrderCancelledEmail(to: string, name: string, orderNumber: string, reason?: string) {
  return sendEmail({
    to, toName: name,
    subject: `Order ${orderNumber} cancelled`,
    html: wrap(`
      <h1 style="margin:0 0 12px;font-size:24px;">Your order has been cancelled</h1>
      <p style="color:#475569;line-height:1.6;">Order <strong>${orderNumber}</strong> has been cancelled.</p>
      ${reason ? `<p style="color:#475569;">Reason: ${reason}</p>` : ""}
      <p style="color:#94A3B8;font-size:13px;">If paid via Nukta Wallet, your balance has been refunded.</p>
    `),
  });
}

export function sendLowStockAlertEmail(productName: string, stock: number) {
  return sendEmail({
    to: ADMIN_EMAIL, toName: "Admin",
    subject: `⚠️ Low stock: ${productName}`,
    html: wrap(`
      <h1 style="margin:0 0 12px;font-size:22px;">Low stock alert</h1>
      <p style="color:#475569;">Product <strong>${productName}</strong> only has <strong style="color:#EF4444;">${stock}</strong> unit(s) left.</p>
      <p style="margin:24px 0;">${btn(APP_URL + "/admin/products", "Manage Products")}</p>
    `),
  });
}

export function sendReturnStatusEmail(to: string, name: string, orderNumber: string, status: string, note?: string) {
  return sendEmail({
    to, toName: name,
    subject: `Return ${status} · order ${orderNumber}`,
    html: wrap(`
      <h1 style="margin:0 0 12px;font-size:24px;">Return ${status}</h1>
      <p style="color:#475569;line-height:1.6;">Your return for order <strong>${orderNumber}</strong> is now <strong>${status}</strong>.</p>
      ${note ? `<p style="color:#475569;">Note: ${note}</p>` : ""}
      <p style="margin:24px 0;">${btn(APP_URL + "/account/orders", "View Order")}</p>
    `),
  });
}

export function sendWalletDepositApprovedEmail(to: string, name: string, amount: number) {
  return sendEmail({
    to, toName: name,
    subject: `✅ Wallet topped up: ${amount} coins`,
    html: wrap(`
      <h1 style="margin:0 0 12px;font-size:24px;">Wallet credited 🪙</h1>
      <p style="color:#475569;">Your deposit of <strong>Rs. ${amount.toLocaleString("en-PK")}</strong> has been approved and added to your Nukta Wallet.</p>
      <p style="margin:24px 0;">${btn(APP_URL + "/account/wallet", "Open Wallet")}</p>
    `),
  });
}

export function sendWalletWithdrawalProcessedEmail(to: string, name: string, amount: number) {
  return sendEmail({
    to, toName: name,
    subject: `✅ Withdrawal processed: Rs. ${amount.toLocaleString("en-PK")}`,
    html: wrap(`
      <h1 style="margin:0 0 12px;font-size:24px;">Withdrawal processed</h1>
      <p style="color:#475569;">Your withdrawal of <strong>${amount.toLocaleString("en-PK")} coins</strong> has been processed.</p>
    `),
  });
}
