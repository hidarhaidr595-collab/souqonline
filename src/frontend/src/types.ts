// ─── Core Domain Types ─────────────────────────────────────────────────────

export type UserRole = "buyer" | "seller" | "admin" | "none";

export type ProductCategory =
  | "clothing"
  | "food"
  | "electronics"
  | "real_estate";

export type SellerRequestStatus = "pending" | "approved" | "rejected";

export type KycStatus = "pending" | "approved" | "rejected";

export type SubscriptionStatus = "active" | "expired" | "pending_payment";

// ─── Product ────────────────────────────────────────────────────────────────

export interface Product {
  id: string;
  sellerId: string;
  sellerName: string;
  title: string;
  titleAr: string;
  description: string;
  descriptionAr: string;
  price: number;
  currency: string;
  category: ProductCategory;
  images: string[];
  isFeatured: boolean;
  isActive: boolean;
  createdAt: bigint;
  updatedAt: bigint;
  paymentMethods: string[];
}

// ─── Seller ─────────────────────────────────────────────────────────────────

export interface SellerRequest {
  id: string;
  userId: string;
  businessName: string;
  businessNameAr: string;
  description: string;
  descriptionAr: string;
  category: ProductCategory;
  contactPhone: string;
  status: SellerRequestStatus;
  createdAt: bigint;
  reviewedAt?: bigint;
  reviewNote?: string;
  // KYC fields
  fullName?: string;
  phoneNumber?: string;
  idPhotoFrontUrl?: string;
  idPhotoBackUrl?: string;
}

export interface SellerProfile {
  id: string;
  userId: string;
  businessName: string;
  businessNameAr: string;
  description: string;
  descriptionAr: string;
  category: ProductCategory;
  contactPhone: string;
  isActive: boolean;
  createdAt: bigint;
  paymentMethods: string[];
}

// ─── Subscription ───────────────────────────────────────────────────────────

export interface Subscription {
  id: string;
  sellerId: string;
  status: SubscriptionStatus;
  startDate: bigint;
  endDate: bigint;
  monthlyFee: number;
  paymentMethod: string;
  paidAt?: bigint;
}

// ─── Payment Methods ────────────────────────────────────────────────────────

export interface PaymentMethod {
  id: string;
  name: string;
  nameAr: string;
  instructions: string;
  instructionsAr: string;
  isActive: boolean;
}

// ─── Buyer KYC ──────────────────────────────────────────────────────────────

export interface BuyerProfile {
  id: string;
  fullName: string;
  phoneNumber: string;
  idPhotoFrontUrl: string;
  idPhotoBackUrl: string;
  kycStatus: KycStatus;
  submittedAt: bigint;
  reviewedAt?: bigint;
  adminNotes?: string;
}

// ─── Admin Settings ──────────────────────────────────────────────────────────

export interface CategoryFees {
  clothing: number;
  food: number;
  electronics: number;
  realEstate: number;
}

export interface AdminSettings {
  marketplaceFeePaymentMethods: string[];
  categoryFees: CategoryFees;
  platformFeeDescription: string;
}

// ─── Auth ────────────────────────────────────────────────────────────────────

export interface AuthState {
  isLoggedIn: boolean;
  role: UserRole;
  principalId: string | null;
  isLoading: boolean;
}

// ─── Search / Filter ─────────────────────────────────────────────────────────

export interface ProductFilters {
  category?: ProductCategory;
  query?: string;
  minPrice?: number;
  maxPrice?: number;
  featured?: boolean;
}
