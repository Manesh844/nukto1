// Minimal i18n — English + Urdu. Expand the dictionary as needed.

export type Lang = "en" | "ur";

const DICT: Record<string, { en: string; ur: string }> = {
  "nav.home":        { en: "Home",       ur: "ہوم" },
  "nav.products":    { en: "Products",   ur: "پروڈکٹس" },
  "nav.categories":  { en: "Categories", ur: "زمرے" },
  "nav.support":     { en: "Support",    ur: "مدد" },
  "nav.account":     { en: "Account",    ur: "اکاؤنٹ" },
  "nav.login":       { en: "Log in",     ur: "لاگ ان" },
  "nav.signup":      { en: "Sign up",    ur: "اکاؤنٹ بنائیں" },
  "btn.add_to_cart": { en: "Add to Cart", ur: "کارٹ میں ڈالیں" },
  "btn.buy_now":     { en: "Buy Now",     ur: "ابھی خریدیں" },
  "btn.checkout":    { en: "Checkout",    ur: "چیک آؤٹ" },
  "trust.free":      { en: "Free Delivery",  ur: "مفت ڈیلیوری" },
  "trust.secure":    { en: "Secure Payments", ur: "محفوظ پیمنٹس" },
  "trust.support":   { en: "24/7 Support",   ur: "ہمیشہ موجود سپورٹ" },
  "trust.returns":   { en: "Easy Returns",   ur: "آسان ریٹرن" },
  "row.best_sellers":{ en: "🔥 Best Sellers", ur: "🔥 بہترین فروخت" },
  "row.top_deals":   { en: "💰 Top Deals",    ur: "💰 بہترین ڈیلز" },
  "row.trending":    { en: "⚡ Trending Now", ur: "⚡ ابھی مقبول" },
  "row.for_you":     { en: "🎯 For You",      ur: "🎯 آپ کے لیے" },
};

export function t(key: string, lang: Lang = "en"): string {
  return DICT[key]?.[lang] || DICT[key]?.en || key;
}
