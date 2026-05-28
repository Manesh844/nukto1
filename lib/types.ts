// Shared TypeScript types — mirror the Prisma models.

export type Role = "user" | "admin";
export type UserStatus = "active" | "banned";
export type ProductStatus = "active" | "draft";
export type CategoryStatus = "active" | "hidden";
export type PaymentMethod = "nukta_wallet" | "easypaisa" | "jazzcash";
export type PaymentStatus = "pending" | "verified" | "failed";
export type OrderStatus = "pending" | "processing" | "shipped" | "delivered" | "cancelled";
export type DeliveryStatus = "pending" | "dispatched" | "in_transit" | "delivered";
export type TxType = "deposit" | "withdrawal" | "purchase" | "refund" | "affiliate";
export type TxMethod = "easypaisa" | "jazzcash" | "usdt" | "nukta_wallet";
export type TxStatus = "pending" | "approved" | "rejected";

export interface User {
  id: string;
  fullName: string;
  username: string;
  email: string;
  password: string;
  phone: string;
  gender: "Male" | "Female" | "Other";
  dateOfBirth?: string | null;
  city: string;
  avatarUrl?: string | null;
  role: Role;
  status: UserStatus;
  walletBalance: number;
  agreedToTerms: boolean;
  // Affiliate
  referralCode: string;
  referredById?: string | null;
  affiliateEarnings: number;
  createdAt: string;
  updatedAt: string;
}

export interface Category {
  id: string;
  name: string;
  slug: string;
  description?: string;
  imageUrl?: string;
  icon?: string;
  status: CategoryStatus;
  createdAt: string;
}

export interface Product {
  id: string;
  title: string;
  description?: string;
  price: number;
  originalPrice?: number;
  nuktaCoinPrice?: number;
  stock: number;
  images: string[];
  emoji?: string;
  categoryId: string;
  status: ProductStatus;
  createdAt: string;
  updatedAt: string;
}

export interface OrderItem {
  id: string;
  orderId: string;
  productId: string;
  quantity: number;
  price: number;
}

export interface Order {
  id: string;
  userId: string;
  items: OrderItem[];
  totalAmount: number;
  paymentMethod: PaymentMethod;
  paymentStatus: PaymentStatus;
  paymentProofUrl?: string;
  transactionId?: string;
  orderStatus: OrderStatus;
  deliveryName: string;
  deliveryPhone: string;
  deliveryAddress: string;
  deliveryCity: string;
  deliveryProvince: string;
  postalCode?: string;
  deliveryNote?: string;
  deliveryStatus: DeliveryStatus;
  createdAt: string;
  updatedAt: string;
}

export interface Transaction {
  id: string;
  userId: string;
  type: TxType;
  amount: number;
  method?: TxMethod;
  accountNumber?: string;
  transactionRef?: string;
  proofUrl?: string;
  status: TxStatus;
  note?: string;
  createdAt: string;
  updatedAt: string;
}

export interface CartItem {
  productId: string;
  title: string;
  price: number;
  emoji?: string;
  image?: string;
  quantity: number;
}

export interface AffiliateCommission {
  id: string;
  affiliateId: string;
  orderId: string;
  amount: number;
  status: "pending" | "credited" | "cancelled";
  createdAt: string;
}
