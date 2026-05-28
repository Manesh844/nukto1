export const APP_NAME = "Nukta.Shop";
export const APP_TAGLINE_EN = "Har Click Ka Nukta";
export const APP_TAGLINE_UR = "ہر کلک کا نکتہ";

export const WHATSAPP_NUMBER = process.env.NEXT_PUBLIC_WHATSAPP_NUMBER || "9203420286170";
export const WHATSAPP_URL =
  "https://wa.me/" +
  WHATSAPP_NUMBER +
  "?text=" +
  encodeURIComponent("Assalam o Alaikum! I need help with Nukta.Shop");

export const HELPLINE_DISPLAY = "0342-0286170";

export const PK_CITIES = [
  "Karachi","Lahore","Islamabad","Rawalpindi","Faisalabad",
  "Peshawar","Quetta","Multan","Sialkot","Gujranwala","Hyderabad","Other",
];

export const PK_PROVINCES = ["Punjab","Sindh","KPK","Balochistan","Islamabad","AJK","GB"];

export const COIN_RATE = 1; // 1 Nukta Coin = 1 PKR
