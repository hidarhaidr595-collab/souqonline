import { createActor } from "@/backend";
import type { backendInterface } from "@/backend";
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
import { useActor } from "@caffeineai/core-infrastructure";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

function useBackendActor() {
  const { actor: rawActor, isFetching } = useActor(createActor);
  return { actor: rawActor as backendInterface | null, isFetching };
}

// ─── Queries ───────────────────────────────────────────────────────────────

export function useSellerRequests() {
  const { actor, isFetching } = useBackendActor();
  return useQuery<SellerRequest[]>({
    queryKey: ["sellerRequests"],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getSellerRequests();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useBuyerProfiles() {
  const { actor, isFetching } = useBackendActor();
  return useQuery<BuyerProfile[]>({
    queryKey: ["buyerProfiles"],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getBuyerProfiles();
    },
    enabled: !!actor && !isFetching,
  });
}

export function usePaymentReceipts() {
  const { actor, isFetching } = useBackendActor();
  return useQuery<PaymentReceipt[]>({
    queryKey: ["paymentReceipts"],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getPaymentReceipts();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useAllSellers() {
  const { actor, isFetching } = useBackendActor();
  return useQuery<Seller[]>({
    queryKey: ["allSellers"],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getAllSellers();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useAllProducts() {
  const { actor, isFetching } = useBackendActor();
  return useQuery<Product[]>({
    queryKey: ["allProducts"],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getProducts(null);
    },
    enabled: !!actor && !isFetching,
  });
}

export function useSubscriptions() {
  const { actor, isFetching } = useBackendActor();
  return useQuery<Subscription[]>({
    queryKey: ["subscriptions"],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getSubscriptions();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useAdminSettings() {
  const { actor, isFetching } = useBackendActor();
  return useQuery<AdminSettings>({
    queryKey: ["adminSettings"],
    queryFn: async () => {
      if (!actor) throw new Error("No actor");
      return actor.getAdminSettings();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useAdminRoles() {
  const { actor, isFetching } = useBackendActor();
  return useQuery({
    queryKey: ["adminRoles"],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getAdminRoles();
    },
    enabled: !!actor && !isFetching,
  });
}

// ─── Mutations ─────────────────────────────────────────────────────────────

export function useReviewSellerRequest() {
  const { actor } = useBackendActor();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({
      requestId,
      approved,
      adminNotes,
    }: {
      requestId: bigint;
      approved: boolean;
      adminNotes: string | null;
    }) => {
      if (!actor) throw new Error("No actor");
      return actor.reviewSellerRequest(requestId, approved, adminNotes);
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["sellerRequests"] }),
  });
}

export function useReviewBuyerKyc() {
  const { actor } = useBackendActor();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({
      buyerId,
      approved,
      adminNotes,
    }: {
      buyerId: import("@icp-sdk/core/principal").Principal;
      approved: boolean;
      adminNotes: string | null;
    }) => {
      if (!actor) throw new Error("No actor");
      return actor.reviewBuyerKyc(buyerId, approved, adminNotes);
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["buyerProfiles"] }),
  });
}

export function useReviewPaymentReceipt() {
  const { actor } = useBackendActor();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({
      receiptId,
      status,
      adminNotes,
    }: {
      receiptId: bigint;
      status: ReceiptStatus;
      adminNotes: string | null;
    }) => {
      if (!actor) throw new Error("No actor");
      return actor.reviewPaymentReceipt(receiptId, status, adminNotes);
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["paymentReceipts"] }),
  });
}

export function useDeactivateSeller() {
  const { actor } = useBackendActor();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({
      sellerId,
      active,
    }: {
      sellerId: import("@icp-sdk/core/principal").Principal;
      active: boolean;
    }) => {
      if (!actor) throw new Error("No actor");
      return actor.deactivateSeller(sellerId, active);
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["allSellers"] }),
  });
}

export function useDeleteProductAsAdmin() {
  const { actor } = useBackendActor();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (productId: bigint) => {
      if (!actor) throw new Error("No actor");
      return actor.deleteProductAsAdmin(productId);
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["allProducts"] }),
  });
}

export function useFeatureProduct() {
  const { actor } = useBackendActor();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({
      productId,
      featured,
    }: {
      productId: bigint;
      featured: boolean;
    }) => {
      if (!actor) throw new Error("No actor");
      return actor.featureProduct(productId, featured);
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["allProducts"] }),
  });
}

export function useSetAdminSettings() {
  const { actor } = useBackendActor();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({
      methods,
      categoryFees,
      platformFeeDescription,
    }: {
      methods: string[];
      categoryFees: CategoryFees;
      platformFeeDescription: string;
    }) => {
      if (!actor) throw new Error("No actor");
      return actor.setAdminSettings(
        methods,
        categoryFees,
        platformFeeDescription,
      );
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["adminSettings"] }),
  });
}

export function useSetAdminRole() {
  const { actor } = useBackendActor();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({
      principal,
      role,
    }: {
      principal: import("@icp-sdk/core/principal").Principal;
      role: AdminRole;
    }) => {
      if (!actor) throw new Error("No actor");
      return actor.setAdminRole(principal, role);
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["adminRoles"] }),
  });
}

export function useRemoveAdminRole() {
  const { actor } = useBackendActor();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (
      principal: import("@icp-sdk/core/principal").Principal,
    ) => {
      if (!actor) throw new Error("No actor");
      return actor.removeAdminRole(principal);
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["adminRoles"] }),
  });
}

export function useRenewSubscription() {
  const { actor } = useBackendActor();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({
      sellerId,
      renewalDate,
      paymentMethodNote,
    }: {
      sellerId: import("@icp-sdk/core/principal").Principal;
      renewalDate: bigint;
      paymentMethodNote: string | null;
    }) => {
      if (!actor) throw new Error("No actor");
      return actor.renewSubscription(sellerId, renewalDate, paymentMethodNote);
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["subscriptions"] }),
  });
}
