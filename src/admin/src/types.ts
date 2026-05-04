import type {
  AdminRole,
  AdminSettings,
  BuyerProfile,
  CategoryFees,
  PaymentReceipt,
  Product,
  ReceiptStatus,
  Seller,
  SellerRequest,
  Subscription,
} from "@/backend";

export type {
  AdminRole,
  AdminSettings,
  BuyerProfile,
  CategoryFees,
  PaymentReceipt,
  Product,
  ReceiptStatus,
  Seller,
  SellerRequest,
  Subscription,
};

export type AdminUserRole =
  | "SuperAdmin"
  | "Moderator"
  | "FinanceAdmin"
  | "none";

export interface AdminAuthState {
  isLoggedIn: boolean;
  adminRole: AdminUserRole;
  principalId: string | null;
  isLoading: boolean;
}

export type NavSection =
  | "overview"
  | "seller-requests"
  | "buyer-requests"
  | "payment-receipts"
  | "sellers"
  | "products"
  | "subscriptions"
  | "settings"
  | "admin-roles";
