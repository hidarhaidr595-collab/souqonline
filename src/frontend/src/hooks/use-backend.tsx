import { createActor } from "@/backend";
import type {
  BuyerProfile as BackendBuyerProfile,
  Product as BackendProduct,
  SellerRequest as BackendSellerRequest,
  Subscription as BackendSubscription,
  Category,
  Role,
  Seller,
} from "@/backend";
import { useActor } from "@caffeineai/core-infrastructure";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useEffect } from "react";
import type {
  AdminSettings,
  BuyerProfile,
  CategoryFees,
  PaymentMethod,
  Product,
  SellerProfile,
  SellerRequest,
  Subscription,
  UserRole,
} from "../types";
import { useAuth } from "./use-auth";

// ─── Actor Hook ───────────────────────────────────────────────────────────────

export function useBackendActor() {
  return useActor(createActor);
}

// ─── Mappers ──────────────────────────────────────────────────────────────────

function mapRole(role: Role | null): UserRole {
  if (!role) return "buyer";
  if (role === "Admin") return "admin";
  if (role === "Seller") return "seller";
  return "buyer";
}

function mapCategory(cat: Category): import("../types").ProductCategory {
  const map: Record<Category, import("../types").ProductCategory> = {
    Clothing: "clothing",
    Food: "food",
    Electronics: "electronics",
    RealEstate: "real_estate",
  };
  return map[cat];
}

function mapProduct(p: BackendProduct, sellerName = ""): Product {
  return {
    id: p.id.toString(),
    sellerId: p.sellerId.toString(),
    sellerName,
    title: p.title,
    titleAr: p.title,
    description: p.description,
    descriptionAr: p.description,
    price: Number(p.price),
    currency: "SAR",
    category: mapCategory(p.category),
    images: p.imageUrl ? [p.imageUrl] : [],
    isFeatured: p.isFeatured,
    isActive: p.status === "Active",
    createdAt: p.createdAt,
    updatedAt: p.createdAt,
    paymentMethods: p.paymentMethods,
  };
}

function mapSellerRequest(r: BackendSellerRequest): SellerRequest {
  return {
    id: r.id.toString(),
    userId: r.principal.toString(),
    businessName: r.storeName,
    businessNameAr: r.storeName,
    description: r.description,
    descriptionAr: r.description,
    category: "electronics" as import("../types").ProductCategory,
    contactPhone: r.contactInfo,
    status:
      r.status === "Approved"
        ? "approved"
        : r.status === "Rejected"
          ? "rejected"
          : "pending",
    createdAt: r.submittedAt,
    reviewedAt: r.reviewedAt,
    reviewNote: r.adminNotes,
    fullName: r.fullName || undefined,
    phoneNumber: r.phoneNumber || undefined,
    idPhotoFrontUrl: r.idPhotoFrontUrl || undefined,
    idPhotoBackUrl: r.idPhotoBackUrl || undefined,
  };
}

function mapSeller(s: Seller): SellerProfile {
  return {
    id: s.principal.toString(),
    userId: s.principal.toString(),
    businessName: s.storeName,
    businessNameAr: s.storeName,
    description: "",
    descriptionAr: "",
    category: "electronics" as import("../types").ProductCategory,
    contactPhone: "",
    isActive: s.isActive,
    createdAt: BigInt(0),
    paymentMethods: [],
  };
}

function mapSubscription(sub: BackendSubscription): Subscription {
  const thirtyDaysNs = BigInt(30 * 24 * 60 * 60) * BigInt(1_000_000_000);
  return {
    id: sub.sellerId.toString(),
    sellerId: sub.sellerId.toString(),
    status: sub.status === "Active" ? "active" : "expired",
    startDate: sub.renewalDate,
    endDate: sub.renewalDate + thirtyDaysNs,
    monthlyFee: 0,
    paymentMethod: sub.adminPaymentMethodNote ?? "",
    paidAt: undefined,
  };
}

function categoryToBackend(cat: string): Category {
  const map: Record<string, Category> = {
    clothing: "Clothing" as Category,
    food: "Food" as Category,
    electronics: "Electronics" as Category,
    real_estate: "RealEstate" as Category,
  };
  return (map[cat] ?? "Electronics") as Category;
}

function mapKycStatus(
  status: string | undefined,
): import("../types").KycStatus {
  if (!status) return "pending";
  if (status === "Approved") return "approved";
  if (status === "Rejected") return "rejected";
  return "pending";
}

function mapBuyerProfile(b: BackendBuyerProfile): BuyerProfile {
  return {
    id: b.id.toString(),
    fullName: b.fullName,
    phoneNumber: b.phoneNumber,
    idPhotoFrontUrl: b.idPhotoFrontUrl,
    idPhotoBackUrl: b.idPhotoBackUrl,
    kycStatus: mapKycStatus(b.kycStatus),
    submittedAt: b.submittedAt,
    reviewedAt: b.reviewedAt,
    adminNotes: b.adminNotes,
  };
}

// ─── Role / Auth Backend ──────────────────────────────────────────────────────

export function useMyRole() {
  const { actor, isFetching } = useActor(createActor);
  const { isLoggedIn, setRole } = useAuth();

  const query = useQuery<UserRole>({
    queryKey: ["my-role"],
    queryFn: async () => {
      if (!actor) return "buyer";
      try {
        const role = await actor.getMyRole();
        return mapRole(role);
      } catch {
        return "buyer" as UserRole;
      }
    },
    enabled: !!actor && !isFetching && isLoggedIn,
  });

  useEffect(() => {
    if (query.data) setRole(query.data);
  }, [query.data, setRole]);

  return query;
}

// ─── Products ─────────────────────────────────────────────────────────────────

export function useProducts(category?: string, searchQuery?: string) {
  const { actor, isFetching } = useActor(createActor);

  return useQuery<Product[]>({
    queryKey: ["products", category, searchQuery],
    queryFn: async () => {
      if (!actor) return [];
      if (searchQuery?.trim()) {
        const results = await actor.searchProducts(searchQuery.trim());
        return results.map((p) => mapProduct(p));
      }
      const catFilter =
        category && category !== "all" ? categoryToBackend(category) : null;
      const results = await actor.getProducts(catFilter);
      return results.map((p) => mapProduct(p));
    },
    enabled: !!actor && !isFetching,
  });
}

export function useProduct(id: string) {
  const { actor, isFetching } = useActor(createActor);

  return useQuery<Product | null>({
    queryKey: ["product", id],
    queryFn: async () => {
      if (!actor || !id) return null;
      const p = await actor.getProduct(BigInt(id));
      if (!p) return null;
      return mapProduct(p);
    },
    enabled: !!actor && !isFetching && !!id,
  });
}

export function useMyProducts() {
  const { actor, isFetching } = useActor(createActor);
  const { isLoggedIn } = useAuth();

  return useQuery<Product[]>({
    queryKey: ["my-products"],
    queryFn: async () => {
      if (!actor) return [];
      const results = await actor.getMyProducts();
      return results.map((p) => mapProduct(p));
    },
    enabled: !!actor && !isFetching && isLoggedIn,
  });
}

// ─── Seller ───────────────────────────────────────────────────────────────────

export function useMySellerRequest() {
  const { actor, isFetching } = useActor(createActor);
  const { isLoggedIn } = useAuth();

  return useQuery<SellerRequest | null>({
    queryKey: ["my-seller-request"],
    queryFn: async () => {
      if (!actor) return null;
      const r = await actor.getMySellerRequest();
      if (!r) return null;
      return mapSellerRequest(r);
    },
    enabled: !!actor && !isFetching && isLoggedIn,
  });
}

export function useSellerRequests() {
  const { actor, isFetching } = useActor(createActor);
  const { isLoggedIn, role } = useAuth();

  return useQuery<SellerRequest[]>({
    queryKey: ["seller-requests"],
    queryFn: async () => {
      if (!actor) return [];
      const results = await actor.getSellerRequests();
      return results.map(mapSellerRequest);
    },
    enabled: !!actor && !isFetching && isLoggedIn && role === "admin",
  });
}

export function useAllSellers() {
  const { actor, isFetching } = useActor(createActor);
  const { isLoggedIn, role } = useAuth();

  return useQuery<SellerProfile[]>({
    queryKey: ["all-sellers"],
    queryFn: async () => {
      if (!actor) return [];
      const results = await actor.getAllSellers();
      return results.map(mapSeller);
    },
    enabled: !!actor && !isFetching && isLoggedIn && role === "admin",
  });
}

// ─── Subscription ─────────────────────────────────────────────────────────────

export function useMySubscription() {
  const { actor, isFetching } = useActor(createActor);
  const { isLoggedIn } = useAuth();

  return useQuery<Subscription | null>({
    queryKey: ["my-subscription"],
    queryFn: async () => {
      if (!actor) return null;
      const sub = await actor.getMySubscription();
      if (!sub) return null;
      return mapSubscription(sub);
    },
    enabled: !!actor && !isFetching && isLoggedIn,
  });
}

export function useSubscriptions() {
  const { actor, isFetching } = useActor(createActor);
  const { isLoggedIn, role } = useAuth();

  return useQuery<Subscription[]>({
    queryKey: ["subscriptions"],
    queryFn: async () => {
      if (!actor) return [];
      const results = await actor.getSubscriptions();
      return results.map(mapSubscription);
    },
    enabled: !!actor && !isFetching && isLoggedIn && role === "admin",
  });
}

// ─── Admin Payment Methods ───────────────────────────────────────────────────

export function useAdminPaymentMethods() {
  const { actor, isFetching } = useActor(createActor);

  return useQuery<string[]>({
    queryKey: ["admin-payment-methods"],
    queryFn: async () => {
      if (!actor) return [];
      const settings = await actor.getAdminSettings();
      return settings.marketplaceFeePaymentMethods;
    },
    enabled: !!actor && !isFetching,
  });
}

// ─── Mutations ───────────────────────────────────────────────────────────────

export function useSubmitSellerRequest() {
  const { actor } = useActor(createActor);
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (data: {
      businessName: string;
      businessNameAr?: string;
      description: string;
      descriptionAr?: string;
      contactPhone: string;
      businessDetails?: string;
      category?: string;
      fullName?: string;
      phoneNumber?: string;
      idPhotoFrontUrl?: string;
      idPhotoBackUrl?: string;
    }) => {
      if (!actor) throw new Error("Not connected");
      // Encode KYC data into businessDetails as JSON alongside category
      const kycPayload = JSON.stringify({
        category: data.category ?? "electronics",
        fullName: data.fullName ?? "",
        phoneNumber: data.phoneNumber ?? "",
        idPhotoFrontUrl: data.idPhotoFrontUrl ?? "",
        idPhotoBackUrl: data.idPhotoBackUrl ?? "",
        extra: data.businessDetails ?? "",
      });
      return actor.submitSellerRequest(
        data.fullName ?? data.businessName,
        data.phoneNumber ?? data.contactPhone,
        data.businessName,
        data.description,
        data.contactPhone,
        kycPayload,
        data.idPhotoFrontUrl ?? "",
        data.idPhotoBackUrl ?? "",
      );
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["my-seller-request"] });
      queryClient.invalidateQueries({ queryKey: ["my-role"] });
    },
  });
}

export function useAddProduct() {
  const { actor } = useActor(createActor);
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (data: {
      title: string;
      titleAr?: string;
      description: string;
      descriptionAr?: string;
      price: number;
      category: string;
      images?: string[];
      imageUrl?: string;
      paymentMethods: string[];
    }) => {
      if (!actor) throw new Error("Not connected");
      const imageUrl = data.imageUrl ?? data.images?.[0] ?? "";
      return actor.addProduct(
        data.title,
        data.description,
        BigInt(Math.round(data.price)),
        categoryToBackend(data.category),
        imageUrl,
        data.paymentMethods.filter(Boolean),
      );
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["my-products"] });
      queryClient.invalidateQueries({ queryKey: ["products"] });
    },
  });
}

export function useDeleteProduct() {
  const { actor } = useActor(createActor);
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (productId: string) => {
      if (!actor) throw new Error("Not connected");
      return actor.deleteProduct(BigInt(productId));
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["my-products"] });
      queryClient.invalidateQueries({ queryKey: ["products"] });
    },
  });
}

export function useEditProduct() {
  const { actor } = useActor(createActor);
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (data: {
      productId: string;
      title: string;
      titleAr?: string;
      description: string;
      descriptionAr?: string;
      price: number;
      category: string;
      images?: string[];
      imageUrl?: string;
      paymentMethods: string[];
    }) => {
      if (!actor) throw new Error("Not connected");
      const imageUrl = data.imageUrl ?? data.images?.[0] ?? "";
      return actor.editProduct(
        BigInt(data.productId),
        data.title,
        data.description,
        BigInt(Math.round(data.price)),
        categoryToBackend(data.category),
        imageUrl,
        data.paymentMethods.filter(Boolean),
      );
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["my-products"] });
      queryClient.invalidateQueries({ queryKey: ["products"] });
    },
  });
}

export function useReviewSellerRequest() {
  const { actor } = useActor(createActor);
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (data: {
      requestId: string;
      approved: boolean;
      note?: string;
    }) => {
      if (!actor) throw new Error("Not connected");
      return actor.reviewSellerRequest(
        BigInt(data.requestId),
        data.approved,
        data.note ?? null,
      );
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["seller-requests"] });
      queryClient.invalidateQueries({ queryKey: ["all-sellers"] });
      queryClient.invalidateQueries({ queryKey: ["subscriptions"] });
    },
  });
}

export function useRenewSubscription() {
  const { actor } = useActor(createActor);
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (data: {
      sellerId: string;
      paymentMethodNote?: string;
    }) => {
      if (!actor) throw new Error("Not connected");
      const { Principal } = await import("@icp-sdk/core/principal");
      const renewalDate = BigInt(Date.now()) * BigInt(1_000_000);
      return actor.renewSubscription(
        Principal.fromText(data.sellerId),
        renewalDate,
        data.paymentMethodNote ?? null,
      );
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["my-subscription"] });
      queryClient.invalidateQueries({ queryKey: ["subscriptions"] });
    },
  });
}

export function useSetAdminPaymentMethods() {
  const { actor } = useActor(createActor);
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (methods: string[]) => {
      if (!actor) throw new Error("Not connected");
      const currentSettings = await actor.getAdminSettings();
      return actor.setAdminSettings(
        methods.filter(Boolean),
        currentSettings.categoryFees,
        "",
      );
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin-payment-methods"] });
    },
  });
}

export function useRegisterBuyer() {
  const { actor } = useActor(createActor);
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (data: {
      fullName: string;
      phoneNumber: string;
      idPhotoFrontUrl: string;
      idPhotoBackUrl: string;
    }) => {
      if (!actor) throw new Error("Not connected");
      await actor.registerBuyer(
        data.fullName,
        data.phoneNumber,
        data.idPhotoFrontUrl,
        data.idPhotoBackUrl,
      );
      return data; // pass through for optimistic use
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["my-role"] });
      queryClient.invalidateQueries({ queryKey: ["my-buyer-profile"] });
    },
  });
}

// ─── Buyer KYC Hooks ──────────────────────────────────────────────────────────────

export function useMyBuyerProfile() {
  const { actor, isFetching } = useActor(createActor);
  const { isLoggedIn } = useAuth();

  return useQuery<BuyerProfile | null>({
    queryKey: ["my-buyer-profile"],
    queryFn: async (): Promise<BuyerProfile | null> => {
      if (!actor) return null;
      const result = await actor.getMyBuyerProfile();
      if (!result) return null;
      return mapBuyerProfile(result);
    },
    enabled: !!actor && !isFetching && isLoggedIn,
  });
}

export function useBuyerProfiles() {
  const { actor, isFetching } = useActor(createActor);
  const { isLoggedIn, role } = useAuth();

  return useQuery<BuyerProfile[]>({
    queryKey: ["buyer-profiles"],
    queryFn: async (): Promise<BuyerProfile[]> => {
      if (!actor) return [];
      const results = await actor.getBuyerProfiles();
      return results.map(mapBuyerProfile);
    },
    enabled: !!actor && !isFetching && isLoggedIn && role === "admin",
  });
}

export function useReviewBuyerKyc() {
  const { actor } = useActor(createActor);
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (data: {
      buyerId: string;
      approved: boolean;
      adminNotes?: string;
    }): Promise<BuyerProfile | null> => {
      if (!actor) throw new Error("Not connected");
      const { Principal } = await import("@icp-sdk/core/principal");
      const result = await actor.reviewBuyerKyc(
        Principal.fromText(data.buyerId),
        data.approved,
        data.adminNotes ?? null,
      );
      if (!result) return null;
      return mapBuyerProfile(result);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["buyer-profiles"] });
      queryClient.invalidateQueries({ queryKey: ["my-buyer-profile"] });
    },
  });
}

// ─── Admin Settings ──────────────────────────────────────────────────────────────

export function useAdminSettings() {
  const { actor, isFetching } = useActor(createActor);

  return useQuery<AdminSettings>({
    queryKey: ["admin-settings"],
    queryFn: async (): Promise<AdminSettings> => {
      if (!actor)
        return {
          marketplaceFeePaymentMethods: [],
          categoryFees: { clothing: 0, food: 0, electronics: 0, realEstate: 0 },
          platformFeeDescription: "",
        };
      const backendSettings = await actor.getAdminSettings();
      return {
        marketplaceFeePaymentMethods:
          backendSettings.marketplaceFeePaymentMethods,
        categoryFees: {
          clothing: Number(backendSettings.categoryFees.clothing),
          food: Number(backendSettings.categoryFees.food),
          electronics: Number(backendSettings.categoryFees.electronics),
          realEstate: Number(backendSettings.categoryFees.realEstate),
        },
        platformFeeDescription: backendSettings.platformFeeDescription,
      };
    },
    enabled: !!actor && !isFetching,
  });
}

export function useSetAdminSettings() {
  const { actor } = useActor(createActor);
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (settings: AdminSettings) => {
      if (!actor) throw new Error("Not connected");
      const categoryFees: import("@/backend").CategoryFees = {
        clothing: BigInt(Math.round(settings.categoryFees.clothing)),
        food: BigInt(Math.round(settings.categoryFees.food)),
        electronics: BigInt(Math.round(settings.categoryFees.electronics)),
        realEstate: BigInt(Math.round(settings.categoryFees.realEstate)),
      };
      await actor.setAdminSettings(
        settings.marketplaceFeePaymentMethods.filter(Boolean),
        categoryFees,
        settings.platformFeeDescription,
      );
      return settings;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin-settings"] });
      queryClient.invalidateQueries({ queryKey: ["admin-payment-methods"] });
    },
  });
}

export function useDeactivateSeller() {
  const { actor } = useActor(createActor);
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (data: { sellerId: string; deactivate: boolean }) => {
      if (!actor) throw new Error("Not connected");
      const { Principal } = await import("@icp-sdk/core/principal");
      return actor.deactivateSeller(
        Principal.fromText(data.sellerId),
        !data.deactivate,
      );
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["all-sellers"] });
    },
  });
}

export function useDeleteProductAsAdmin() {
  const { actor } = useActor(createActor);
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (productId: string) => {
      if (!actor) throw new Error("Not connected");
      return actor.deleteProductAsAdmin(BigInt(productId));
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["products"] });
    },
  });
}

export function useFeatureProduct() {
  const { actor } = useActor(createActor);
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (data: { productId: string; featured: boolean }) => {
      if (!actor) throw new Error("Not connected");
      return actor.featureProduct(BigInt(data.productId), data.featured);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["products"] });
    },
  });
}

// Re-export PaymentMethod + BuyerProfile + AdminSettings + CategoryFees types for page compatibility
export type { PaymentMethod, BuyerProfile, AdminSettings, CategoryFees };
