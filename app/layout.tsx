import type { Metadata, Viewport } from "next";
import "./globals.css";
import { Toaster } from "sonner";
import CartPopup from "@/components/cart/CartPopup";
import PWARegister from "@/components/PWARegister";

// Defensive base URL: never crash even if env is missing or malformed
function safeBase(): URL {
  const raw = process.env.NEXT_PUBLIC_APP_URL || "https://nukta.shop";
  try {
    return new URL(raw);
  } catch {
    return new URL("https://nukta.shop");
  }
}
const BASE_URL = safeBase();
const BASE = BASE_URL.toString().replace(/\/$/, "");

export const metadata: Metadata = {
  metadataBase: BASE_URL,
  title: {
    default: "Nukta.Shop — Har Click Ka Nukta · Free Delivery in Pakistan",
    template: "%s · Nukta.Shop",
  },
  description:
    "Pakistan's smartest shopping platform. Shop premium products, pay with Nukta Coins or EasyPaisa/JazzCash, and get free delivery nationwide.",
  keywords: [
    "Pakistan online shopping", "Nukta", "Nukta Shop", "Nukta Wallet",
    "free delivery Pakistan", "Daraz alternative", "online store Karachi Lahore Islamabad",
    "EasyPaisa shop", "JazzCash shop",
  ],
  authors: [{ name: "Nukta.Shop" }],
  manifest: "/manifest.json",
  applicationName: "Nukta.Shop",
  appleWebApp: {
    capable: true,
    statusBarStyle: "black-translucent",
    title: "Nukta",
  },
  icons: {
    icon: [
      { url: "/icon-192.svg", sizes: "192x192", type: "image/svg+xml" },
      { url: "/icon-512.svg", sizes: "512x512", type: "image/svg+xml" },
    ],
    apple: "/icon-512.svg",
  },
  openGraph: {
    type: "website",
    siteName: "Nukta.Shop",
    title: "Nukta.Shop — Har Click Ka Nukta",
    description: "Pakistan's smartest shopping platform. Free delivery nationwide.",
    locale: "en_PK",
    images: [{ url: "/icon-512.svg", width: 512, height: 512, alt: "Nukta.Shop" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "Nukta.Shop — Har Click Ka Nukta",
    description: "Pakistan's smartest shopping platform. Free delivery nationwide.",
  },
  robots: { index: true, follow: true },
};

export const viewport: Viewport = {
  themeColor: "#10B981",
  width: "device-width",
  initialScale: 1,
  maximumScale: 5,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  const orgJsonLd = {
    "@context": "https://schema.org",
    "@type": "OnlineStore",
    name: "Nukta.Shop",
    url: BASE,
    logo: BASE + "/icon-512.svg",
    sameAs: [],
    contactPoint: [{
      "@type": "ContactPoint",
      telephone: "+923420286170",
      contactType: "customer support",
      areaServed: "PK",
      availableLanguage: ["en", "ur"],
    }],
  };

  return (
    <html lang="en">
      <body className="min-h-screen">
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(orgJsonLd) }} />
        {children}
        <CartPopup />
        <PWARegister />
        <Toaster
          position="bottom-right"
          theme="dark"
          toastOptions={{
            style: {
              background: "rgba(17,24,39,0.95)",
              color: "#F1F5F9",
              border: "1px solid rgba(255,255,255,0.08)",
              backdropFilter: "blur(12px)",
            },
          }}
        />
      </body>
    </html>
  );
}
