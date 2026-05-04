import type { Principal } from "@icp-sdk/core/principal";
export interface Some<T> {
    __kind__: "Some";
    value: T;
}
export interface None {
    __kind__: "None";
}
export type Option<T> = Some<T> | None;
export type Timestamp = bigint;
export interface Seller {
    principal: UserId;
    isActive: boolean;
    storeName: string;
}
export interface AdminSettings {
    marketplaceFeePaymentMethods: Array<string>;
    categoryFees: CategoryFees;
    platformFeeDescription: string;
}
export interface BuyerProfile {
    id: UserId;
    idPhotoFrontUrl: string;
    fullName: string;
    submittedAt: Timestamp;
    reviewedAt?: Timestamp;
    kycStatus: KycStatus;
    idPhotoBackUrl: string;
    phoneNumber: string;
    adminNotes?: string;
}
export interface Subscription {
    status: SubscriptionStatus;
    sellerId: UserId;
    adminPaymentMethodNote?: string;
    renewalDate: Timestamp;
}
export type UserId = Principal;
export interface CategoryFees {
    clothing: bigint;
    realEstate: bigint;
    food: bigint;
    electronics: bigint;
}
export interface SellerRequest {
    id: bigint;
    status: SellerRequestStatus;
    principal: UserId;
    contactInfo: string;
    idPhotoFrontUrl: string;
    fullName: string;
    submittedAt: Timestamp;
    description: string;
    reviewedAt?: Timestamp;
    businessDetails: string;
    idPhotoBackUrl: string;
    storeName: string;
    phoneNumber: string;
    adminNotes?: string;
}
export interface AdminRoleEntry {
    principal: UserId;
    assignedAt: Timestamp;
    role: AdminRole;
}
export interface PaymentReceipt {
    id: bigint;
    status: ReceiptStatus;
    submittedAt: Timestamp;
    reviewedAt?: Timestamp;
    category: Category;
    sellerId: UserId;
    adminNotes?: string;
    receiptImageUrl: string;
}
export interface Product {
    id: bigint;
    status: ProductStatus;
    title: string;
    createdAt: Timestamp;
    description: string;
    imageUrl: string;
    isFeatured: boolean;
    category: Category;
    sellerId: UserId;
    price: bigint;
    paymentMethods: Array<string>;
}
export enum AdminRole {
    FinanceAdmin = "FinanceAdmin",
    SuperAdmin = "SuperAdmin",
    Moderator = "Moderator"
}
export enum Category {
    RealEstate = "RealEstate",
    Food = "Food",
    Electronics = "Electronics",
    Clothing = "Clothing"
}
export enum ProductStatus {
    Active = "Active",
    Hidden = "Hidden",
    Deleted = "Deleted"
}
export enum ReceiptStatus {
    Rejected = "Rejected",
    Verified = "Verified",
    Pending = "Pending"
}
export enum Role {
    Buyer = "Buyer",
    Seller = "Seller",
    Admin = "Admin"
}
export enum SellerRequestStatus {
    Approved = "Approved",
    Rejected = "Rejected",
    Pending = "Pending"
}
export enum SubscriptionStatus {
    Active = "Active",
    Expired = "Expired"
}
export interface backendInterface {
    addProduct(title: string, description: string, price: bigint, category: Category, imageUrl: string, paymentMethods: Array<string>): Promise<Product>;
    deactivateSeller(sellerId: UserId, active: boolean): Promise<boolean>;
    deleteProduct(productId: bigint): Promise<boolean>;
    deleteProductAsAdmin(productId: bigint): Promise<boolean>;
    editProduct(productId: bigint, title: string, description: string, price: bigint, category: Category, imageUrl: string, paymentMethods: Array<string>): Promise<Product | null>;
    featureProduct(productId: bigint, featured: boolean): Promise<boolean>;
    getAdminRole(principal: UserId): Promise<AdminRole | null>;
    getAdminRoles(): Promise<Array<AdminRoleEntry>>;
    getAdminSettings(): Promise<AdminSettings>;
    getAllSellers(): Promise<Array<Seller>>;
    getBuyerProfiles(): Promise<Array<BuyerProfile>>;
    getMyBuyerProfile(): Promise<BuyerProfile | null>;
    getMyPaymentReceipts(): Promise<Array<PaymentReceipt>>;
    getMyProducts(): Promise<Array<Product>>;
    getMyRole(): Promise<Role | null>;
    getMySellerRequest(): Promise<SellerRequest | null>;
    getMySubscription(): Promise<Subscription | null>;
    getPaymentReceipts(): Promise<Array<PaymentReceipt>>;
    getProduct(productId: bigint): Promise<Product | null>;
    getProducts(categoryFilter: Category | null): Promise<Array<Product>>;
    getSellerRequests(): Promise<Array<SellerRequest>>;
    getSubscriptions(): Promise<Array<Subscription>>;
    registerBuyer(fullName: string, phoneNumber: string, idPhotoFrontUrl: string, idPhotoBackUrl: string): Promise<void>;
    removeAdminRole(principal: UserId): Promise<void>;
    renewSubscription(sellerId: UserId, renewalDate: Timestamp, paymentMethodNote: string | null): Promise<Subscription>;
    reviewBuyerKyc(buyerId: UserId, approved: boolean, adminNotes: string | null): Promise<BuyerProfile | null>;
    reviewPaymentReceipt(receiptId: bigint, status: ReceiptStatus, adminNotes: string | null): Promise<PaymentReceipt | null>;
    reviewSellerRequest(requestId: bigint, approved: boolean, adminNotes: string | null): Promise<SellerRequest | null>;
    searchProducts(searchTerm: string): Promise<Array<Product>>;
    setAdminRole(principal: UserId, role: AdminRole): Promise<void>;
    setAdminSettings(methods: Array<string>, categoryFees: CategoryFees, platformFeeDescription: string): Promise<void>;
    submitPaymentReceipt(category: Category, receiptImageUrl: string): Promise<PaymentReceipt>;
    submitSellerRequest(fullName: string, phoneNumber: string, storeName: string, description: string, contactInfo: string, businessDetails: string, idPhotoFrontUrl: string, idPhotoBackUrl: string): Promise<SellerRequest>;
}
