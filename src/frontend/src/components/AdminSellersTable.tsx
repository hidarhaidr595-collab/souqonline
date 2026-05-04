import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { toast } from "sonner";
import { useAllSellers, useDeactivateSeller } from "../hooks/use-backend";
import { useI18n } from "../i18n";
import type { SellerProfile } from "../types";

const SAMPLE_SELLERS: SellerProfile[] = [
  {
    id: "seller-1",
    userId: "user-1",
    businessName: "Tech Store Pro",
    businessNameAr: "متجر تيك برو",
    description: "Electronics retailer",
    descriptionAr: "بائع إلكترونيات",
    category: "electronics",
    contactPhone: "+966501234567",
    isActive: true,
    createdAt: BigInt(Date.now() - 2592000000) * BigInt(1000000),
    paymentMethods: ["bank_transfer"],
  },
  {
    id: "seller-2",
    userId: "user-2",
    businessName: "Fashion World",
    businessNameAr: "عالم الموضة",
    description: "Clothing brand",
    descriptionAr: "علامة ملابس",
    category: "clothing",
    contactPhone: "+966509876543",
    isActive: true,
    createdAt: BigInt(Date.now() - 5184000000) * BigInt(1000000),
    paymentMethods: ["cash"],
  },
  {
    id: "seller-3",
    userId: "user-4",
    businessName: "Real Estate Hub",
    businessNameAr: "مركز العقارات",
    description: "Real estate listings",
    descriptionAr: "قوائم عقارية",
    category: "real_estate",
    contactPhone: "+966523456789",
    isActive: false,
    createdAt: BigInt(Date.now() - 7776000000) * BigInt(1000000),
    paymentMethods: ["bank_transfer"],
  },
];

export function AdminSellersTable() {
  const { lang, t } = useI18n();
  const { data: sellers, isLoading } = useAllSellers();
  const deactivateMutation = useDeactivateSeller();

  const displayData = (
    sellers && sellers.length > 0 ? sellers : SAMPLE_SELLERS
  ) as SellerProfile[];

  const handleToggle = (seller: SellerProfile) => {
    deactivateMutation.mutate(
      { sellerId: seller.id, deactivate: seller.isActive },
      {
        onSuccess: () =>
          toast.success(
            seller.isActive
              ? lang === "ar"
                ? "تم إيقاف البائع"
                : "Seller deactivated"
              : lang === "ar"
                ? "تم تفعيل البائع"
                : "Seller activated",
          ),
        onError: () => toast.error(t.error),
      },
    );
  };

  return (
    <div className="rounded-lg border border-border bg-card overflow-hidden">
      <div className="px-4 py-3 border-b border-border bg-muted/30">
        <h2 className="font-semibold text-foreground">
          {lang === "ar" ? "جميع البائعين المعتمدين" : "All Approved Sellers"}
        </h2>
      </div>

      {isLoading ? (
        <div className="p-4 space-y-3" data-ocid="admin.sellers.loading_state">
          {[1, 2, 3].map((n) => (
            <Skeleton key={n} className="h-12 w-full" />
          ))}
        </div>
      ) : displayData.length === 0 ? (
        <div className="p-10 text-center" data-ocid="admin.sellers.empty_state">
          <p className="text-muted-foreground">
            {lang === "ar" ? "لا يوجد بائعون حتى الآن" : "No sellers yet"}
          </p>
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border bg-muted/20">
                <th className="px-4 py-3 text-start font-medium text-muted-foreground">
                  {lang === "ar" ? "اسم المتجر" : "Store Name"}
                </th>
                <th className="px-4 py-3 text-start font-medium text-muted-foreground">
                  {lang === "ar" ? "الفئة" : "Category"}
                </th>
                <th className="px-4 py-3 text-start font-medium text-muted-foreground">
                  {lang === "ar" ? "جهة الاتصال" : "Contact"}
                </th>
                <th className="px-4 py-3 text-start font-medium text-muted-foreground">
                  {t.status}
                </th>
                <th className="px-4 py-3 text-start font-medium text-muted-foreground">
                  {t.actions}
                </th>
              </tr>
            </thead>
            <tbody>
              {displayData.map((seller, idx) => (
                <tr
                  key={seller.id}
                  className="border-b border-border last:border-0 hover:bg-muted/20 transition-colors"
                  data-ocid={`admin.sellers.item.${idx + 1}`}
                >
                  <td className="px-4 py-3 font-medium">
                    {lang === "ar"
                      ? seller.businessNameAr
                      : seller.businessName}
                  </td>
                  <td className="px-4 py-3 text-muted-foreground">
                    {lang === "ar"
                      ? {
                          clothing: "ملابس",
                          food: "طعام",
                          electronics: "إلكترونيات",
                          real_estate: "عقارات",
                        }[seller.category]
                      : seller.category}
                  </td>
                  <td className="px-4 py-3 text-muted-foreground">
                    {seller.contactPhone}
                  </td>
                  <td className="px-4 py-3">
                    <Badge variant={seller.isActive ? "default" : "secondary"}>
                      {seller.isActive
                        ? t.active
                        : lang === "ar"
                          ? "موقوف"
                          : "Deactivated"}
                    </Badge>
                  </td>
                  <td className="px-4 py-3">
                    <Button
                      size="sm"
                      variant={seller.isActive ? "outline" : "default"}
                      onClick={() => handleToggle(seller)}
                      disabled={deactivateMutation.isPending}
                      data-ocid={`admin.sellers.toggle.${idx + 1}`}
                    >
                      {seller.isActive ? t.deactivate : t.activate}
                    </Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
