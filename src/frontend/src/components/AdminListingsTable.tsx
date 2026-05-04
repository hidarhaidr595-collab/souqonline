import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Switch } from "@/components/ui/switch";
import { toast } from "sonner";
import {
  useDeleteProductAsAdmin,
  useFeatureProduct,
  useProducts,
} from "../hooks/use-backend";
import { useI18n } from "../i18n";
import type { Product } from "../types";

const SAMPLE_PRODUCTS: Product[] = [
  {
    id: "prod-1",
    sellerId: "seller-1",
    sellerName: "Tech Store Pro",
    title: "iPhone 15 Pro Max",
    titleAr: "آيفون 15 برو ماكس",
    description: "Latest iPhone model",
    descriptionAr: "أحدث إصدار من آيفون",
    price: 4999,
    currency: "SAR",
    category: "electronics",
    images: [],
    isFeatured: true,
    isActive: true,
    createdAt: BigInt(Date.now() - 86400000) * BigInt(1000000),
    updatedAt: BigInt(Date.now() - 86400000) * BigInt(1000000),
    paymentMethods: ["bank_transfer"],
  },
  {
    id: "prod-2",
    sellerId: "seller-2",
    sellerName: "Fashion World",
    title: "Designer Abaya",
    titleAr: "عباية مصممة",
    description: "Premium quality abaya",
    descriptionAr: "عباية فاخرة عالية الجودة",
    price: 350,
    currency: "SAR",
    category: "clothing",
    images: [],
    isFeatured: false,
    isActive: true,
    createdAt: BigInt(Date.now() - 172800000) * BigInt(1000000),
    updatedAt: BigInt(Date.now() - 172800000) * BigInt(1000000),
    paymentMethods: ["cash"],
  },
  {
    id: "prod-3",
    sellerId: "seller-1",
    sellerName: "Tech Store Pro",
    title: "Samsung Galaxy S24",
    titleAr: "سامسونج جلاكسي S24",
    description: "Latest Samsung flagship",
    descriptionAr: "أحدث هاتف سامسونج الرائد",
    price: 3799,
    currency: "SAR",
    category: "electronics",
    images: [],
    isFeatured: false,
    isActive: false,
    createdAt: BigInt(Date.now() - 345600000) * BigInt(1000000),
    updatedAt: BigInt(Date.now() - 345600000) * BigInt(1000000),
    paymentMethods: ["bank_transfer"],
  },
];

export function AdminListingsTable() {
  const { lang, t } = useI18n();
  const { data: products, isLoading } = useProducts();
  const deleteMutation = useDeleteProductAsAdmin();
  const featureMutation = useFeatureProduct();

  const displayData = (
    products && products.length > 0 ? products : SAMPLE_PRODUCTS
  ) as Product[];

  const handleDelete = (id: string) => {
    deleteMutation.mutate(id, {
      onSuccess: () =>
        toast.success(lang === "ar" ? "تم حذف المنتج" : "Product deleted"),
      onError: () => toast.error(t.error),
    });
  };

  const handleFeatureToggle = (id: string, featured: boolean) => {
    featureMutation.mutate(
      { productId: id, featured: !featured },
      {
        onSuccess: () =>
          toast.success(
            !featured
              ? lang === "ar"
                ? "تم تمييز المنتج"
                : "Product featured"
              : lang === "ar"
                ? "تم إلغاء التمييز"
                : "Featured removed",
          ),
        onError: () => toast.error(t.error),
      },
    );
  };

  return (
    <div className="rounded-lg border border-border bg-card overflow-hidden">
      <div className="px-4 py-3 border-b border-border bg-muted/30">
        <h2 className="font-semibold text-foreground">
          {lang === "ar" ? "جميع المنتجات المدرجة" : "All Listed Products"}
        </h2>
      </div>

      {isLoading ? (
        <div className="p-4 space-y-3" data-ocid="admin.listings.loading_state">
          {[1, 2, 3].map((n) => (
            <Skeleton key={n} className="h-12 w-full" />
          ))}
        </div>
      ) : displayData.length === 0 ? (
        <div
          className="p-10 text-center"
          data-ocid="admin.listings.empty_state"
        >
          <p className="text-muted-foreground">
            {lang === "ar" ? "لا توجد منتجات حتى الآن" : "No products yet"}
          </p>
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border bg-muted/20">
                <th className="px-4 py-3 text-start font-medium text-muted-foreground">
                  {lang === "ar" ? "عنوان المنتج" : "Title"}
                </th>
                <th className="px-4 py-3 text-start font-medium text-muted-foreground">
                  {t.seller}
                </th>
                <th className="px-4 py-3 text-start font-medium text-muted-foreground">
                  {lang === "ar" ? "الفئة" : "Category"}
                </th>
                <th className="px-4 py-3 text-start font-medium text-muted-foreground">
                  {t.status}
                </th>
                <th className="px-4 py-3 text-start font-medium text-muted-foreground">
                  {lang === "ar" ? "مميز" : "Featured"}
                </th>
                <th className="px-4 py-3 text-start font-medium text-muted-foreground">
                  {t.actions}
                </th>
              </tr>
            </thead>
            <tbody>
              {displayData.map((product, idx) => (
                <tr
                  key={product.id}
                  className="border-b border-border last:border-0 hover:bg-muted/20 transition-colors"
                  data-ocid={`admin.listings.item.${idx + 1}`}
                >
                  <td className="px-4 py-3 font-medium max-w-[180px] truncate">
                    {lang === "ar" ? product.titleAr : product.title}
                  </td>
                  <td className="px-4 py-3 text-muted-foreground">
                    {product.sellerName}
                  </td>
                  <td className="px-4 py-3 text-muted-foreground">
                    {lang === "ar"
                      ? {
                          clothing: "ملابس",
                          food: "طعام",
                          electronics: "إلكترونيات",
                          real_estate: "عقارات",
                        }[product.category]
                      : product.category}
                  </td>
                  <td className="px-4 py-3">
                    <Badge variant={product.isActive ? "default" : "secondary"}>
                      {product.isActive
                        ? t.active
                        : lang === "ar"
                          ? "مخفي"
                          : "Hidden"}
                    </Badge>
                  </td>
                  <td className="px-4 py-3">
                    <Switch
                      checked={product.isFeatured}
                      onCheckedChange={() =>
                        handleFeatureToggle(product.id, product.isFeatured)
                      }
                      disabled={featureMutation.isPending}
                      data-ocid={`admin.listings.featured_toggle.${idx + 1}`}
                    />
                  </td>
                  <td className="px-4 py-3">
                    <Button
                      size="sm"
                      variant="destructive"
                      onClick={() => handleDelete(product.id)}
                      disabled={deleteMutation.isPending}
                      data-ocid={`admin.listings.delete_button.${idx + 1}`}
                    >
                      {t.delete}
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
