import {
  useAllProducts,
  useDeleteProductAsAdmin,
  useFeatureProduct,
} from "@/hooks/use-backend";
import { useI18n } from "@/i18n";
import { toast } from "sonner";

export function ProductsPage() {
  const { t } = useI18n();
  const { data: products = [], isLoading } = useAllProducts();
  const deleteMutation = useDeleteProductAsAdmin();
  const featureMutation = useFeatureProduct();

  const categoryLabel = (cat: string) => {
    const map: Record<string, string> = {
      Clothing: t.clothing,
      Food: t.food,
      Electronics: t.electronics,
      RealEstate: t.realEstate,
    };
    return map[cat] ?? cat;
  };

  const handleDelete = async (id: bigint) => {
    if (!confirm(t.deleteProduct)) return;
    try {
      await deleteMutation.mutateAsync(id);
      toast.success(t.success);
    } catch {
      toast.error(t.error);
    }
  };

  const handleFeature = async (id: bigint, featured: boolean) => {
    try {
      await featureMutation.mutateAsync({ productId: id, featured });
      toast.success(t.success);
    } catch {
      toast.error(t.error);
    }
  };

  return (
    <div data-ocid="products.page">
      <div className="mb-6">
        <h1 className="text-xl font-display font-bold text-foreground">
          {t.allProducts}
        </h1>
        <p className="text-sm text-muted-foreground mt-1">
          {t.allProductsDesc}
        </p>
      </div>

      {isLoading ? (
        <LoadingSkeleton />
      ) : products.length === 0 ? (
        <EmptyState ocid="products.empty_state" />
      ) : (
        <div className="bg-card border border-border rounded-xl shadow-panel overflow-hidden">
          <div className="overflow-x-auto">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>{t.productTitle}</th>
                  <th>{t.category}</th>
                  <th>{t.price}</th>
                  <th>{t.status}</th>
                  <th>{t.actions}</th>
                </tr>
              </thead>
              <tbody>
                {products.map((product, i) => (
                  <tr
                    key={product.id.toString()}
                    data-ocid={`products.item.${i + 1}`}
                  >
                    <td className="font-medium">{product.title}</td>
                    <td>{categoryLabel(product.category)}</td>
                    <td className="font-mono text-sm">
                      {product.price.toString()} {t.currency}
                    </td>
                    <td>
                      <div className="flex items-center gap-1.5">
                        {product.isFeatured && (
                          <span className="status-badge status-approved text-xs">
                            {t.featured}
                          </span>
                        )}
                        <span
                          className={`status-badge ${
                            product.status === "Active"
                              ? "status-active"
                              : product.status === "Hidden"
                                ? "status-expired"
                                : "status-rejected"
                          }`}
                        >
                          {product.status === "Active"
                            ? t.active
                            : product.status === "Hidden"
                              ? t.hidden
                              : t.deleted}
                        </span>
                      </div>
                    </td>
                    <td>
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() =>
                            handleFeature(product.id, !product.isFeatured)
                          }
                          disabled={featureMutation.isPending}
                          data-ocid={`products.feature_button.${i + 1}`}
                          className="text-xs px-2 py-1 rounded bg-muted hover:bg-muted/80 text-foreground transition-smooth"
                        >
                          {product.isFeatured ? t.unfeature : t.feature}
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDelete(product.id)}
                          disabled={deleteMutation.isPending}
                          data-ocid={`products.delete_button.${i + 1}`}
                          className="text-xs px-2 py-1 rounded bg-destructive/10 text-destructive hover:bg-destructive/20 transition-smooth"
                        >
                          {t.delete}
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}

function LoadingSkeleton() {
  return (
    <div className="space-y-2" data-ocid="products.loading_state">
      {[1, 2, 3].map((i) => (
        <div
          key={i}
          className="bg-card border border-border rounded-lg h-12 animate-pulse"
        />
      ))}
    </div>
  );
}

function EmptyState({ ocid }: { ocid: string }) {
  const { t } = useI18n();
  return (
    <div
      className="bg-card border border-border rounded-xl p-12 text-center shadow-panel"
      data-ocid={ocid}
    >
      <p className="text-muted-foreground text-sm">{t.allProducts}</p>
    </div>
  );
}
