import type { Metadata, Viewport } from "next";
import "./globals.css";
import { Toaster } from "sonner";
import CartPopup from "@/components/cart/CartPopup";
import PWARegister from "@/components/PWARegister";
import ThemeInit from "@/components/layout/ThemeInit";
import CookieConsent from "@/components/common/CookieConsent";
import ErrorBoundary from "@/components/common/ErrorBoundary";

function safeBase(): URL {
  const raw = process.env.NEXT_PUBLIC_APP_URL || "https://nukta.shop";
  try { return new URL(raw); } catch { return new URL("https://nukta.shop"); }
}
const BASE_URL = safeBase();

export const metadata: Metadata = {
  metadataBase: BASE_URL,
  title: { default: "Nukta.Shop — Har Click Ka Nukta", template: "%s · Nukta.Shop" },
  description: "Pakistan's smartest shopping platform. Free delivery nationwide.",
  manifest: "/manifest.json",
  applicationName: "Nukta.Shop",
  appleWebApp: { capable: true, statusBarStyle: "default", title: "Nukta" },
  icons: {
    icon: [{ url: "/icon-192.svg", sizes: "192x192", type: "image/svg+xml" }],
    apple: "/icon-512.svg",
  },
  openGraph: {
    type: "website",
    siteName: "Nukta.Shop",
    title: "Nukta.Shop — Har Click Ka Nukta",
    description: "Pakistan's smartest shopping platform. Free delivery nationwide.",
    locale: "en_PK",
  },
  robots: { index: true, follow: true },
};

export const viewport: Viewport = {
  themeColor: "#10B981", width: "device-width", initialScale: 1,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head><ThemeInit /></head>
      <body className="min-h-screen">
        <ErrorBoundary>{children}</ErrorBoundary>
        <CartPopup />
        <CookieConsent />
        <PWARegister />
        <Toaster position="bottom-right" toastOptions={{
          style: { background: "var(--bg-elev)", color: "var(--text-primary)", border: "1px solid var(--border)" },
        }} />
      </body>
    </html>
  );
}
