import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Separator } from "@/components/ui/separator";
import { Skeleton } from "@/components/ui/skeleton";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useNavigate } from "@tanstack/react-router";
import {
  AlertTriangle,
  BarChart3,
  Box,
  CreditCard,
  Edit2,
  Eye,
  EyeOff,
  Loader2,
  Package,
  Plus,
  ShoppingBag,
  Trash2,
  TrendingUp,
} from "lucide-react";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { Layout } from "../components/Layout";
import {
  ProductForm,
  type ProductFormValues,
  productToFormValues,
} from "../components/ProductForm";
import { useAuth } from "../hooks/use-auth";
import {
  useAddProduct,
  useAdminPaymentMethods,
  useDeleteProduct,
  useEditProduct,
  useMyProducts,
  useMySellerRequest,
  useMySubscription,
} from "../hooks/use-backend";
import { useI18n } from "../i18n";
import type { Product, Subscription } from "../types";

// ─── Subscription Status Banner ───────────────────────────────────────────────

function SubscriptionBanner({ sub }: { sub: Subscription | null | undefined }) {
  const { isRTL } = useI18n();
  if (!sub) return null;

  const now = BigInt(Date.now()) * BigInt(1_000_000);
  const sevenDays = BigInt(7 * 24 * 60 * 60) * BigInt(1_000_000_000);
  const isExpired = sub.status === "expired";
  const isExpiringSoon =
    !isExpired && sub.endDate - now < sevenDays && sub.endDate > now;

  if (!isExpired && !isExpiringSoon) return null;

  return (
    <Alert
      className={
        isExpired
          ? "border-destructive/40 bg-destructive/5"
          : "border-warning/40 bg-warning/5"
      }
      data-ocid="seller_dashboard.subscription.warning_banner"
    >
      <AlertTriangle
        className={`h-4 w-4 ${
          isExpired ? "text-destructive" : "text-warning-foreground"
        }`}
      />
      <AlertTitle
        className={isExpired ? "text-destructive" : "text-warning-foreground"}
      >
        {isExpired
          ? isRTL
            ? "اشتراكك منتهي"
            : "Subscription Expired"
          : isRTL
            ? "اشتراكك على وشك الانتهاء"
            : "Subscription Expiring Soon"}
      </AlertTitle>
      <AlertDescription className="text-sm">
        {isExpired
          ? isRTL
            ? "يرجى تجديد اشتراكك لإعادة تفعيل قوائمك."
            : "Please renew your subscription to reactivate your listings."
          : isRTL
            ? "ستنتهي صلاحية اشتراكك خلال 7 أيام. جدّد الآن للاستمرار."
            : "Your subscription expires within 7 days. Renew now to continue."}
      </AlertDescription>
    </Alert>
  );
}

// ─── Product Card ─────────────────────────────────────────────────────────────

interface ProductCardProps {
  product: Product;
  index: number;
  onEdit: (p: Product) => void;
  onDelete: (id: string) => void;
  onToggle: (p: Product) => void;
  isDeleting: boolean;
  isToggling: boolean;
}

function ProductCard({
  product,
  index,
  onEdit,
  onDelete,
  onToggle,
  isDeleting,
  isToggling,
}: ProductCardProps) {
  const { t, isRTL } = useI18n();
  const title = isRTL ? product.titleAr || product.title : product.title;
  const image = product.images[0];

  return (
    <Card
      className="overflow-hidden group hover:shadow-md transition-smooth"
      data-ocid={`seller_dashboard.product.item.${index}`}
    >
      {/* Product Image */}
      <div className="relative h-36 bg-muted overflow-hidden">
        {image ? (
          <img
            src={image}
            alt={title}
            className="w-full h-full object-cover group-hover:scale-105 transition-smooth"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center">
            <Package className="w-10 h-10 text-muted-foreground/40" />
          </div>
        )}
        {/* Status badge */}
        <Badge
          variant={product.isActive ? "default" : "secondary"}
          className={`absolute top-2 ${isRTL ? "left-2" : "right-2"} text-xs`}
          data-ocid={`seller_dashboard.product.status.${index}`}
        >
          {product.isActive ? t.active : isRTL ? "مخفي" : "Hidden"}
        </Badge>
      </div>

      <CardContent className="p-3 space-y-2">
        <p className="font-medium text-sm truncate" title={title}>
          {title}
        </p>
        <p className="text-accent font-semibold text-sm">
          {product.price.toLocaleString()} {t.currency}
        </p>
        <div className="flex items-center gap-1.5 pt-1">
          <Button
            type="button"
            variant="outline"
            size="sm"
            className="flex-1 gap-1 text-xs h-8"
            onClick={() => onEdit(product)}
            data-ocid={`seller_dashboard.product.edit_button.${index}`}
          >
            <Edit2 className="w-3 h-3" />
            {t.edit}
          </Button>
          <Button
            type="button"
            variant="ghost"
            size="icon"
            className="h-8 w-8 text-muted-foreground hover:text-foreground"
            aria-label={
              product.isActive
                ? isRTL
                  ? "إخفاء المنتج"
                  : "Hide product"
                : isRTL
                  ? "إظهار المنتج"
                  : "Show product"
            }
            onClick={() => onToggle(product)}
            disabled={isToggling}
            data-ocid={`seller_dashboard.product.toggle_button.${index}`}
          >
            {isToggling ? (
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
            ) : product.isActive ? (
              <EyeOff className="w-3.5 h-3.5" />
            ) : (
              <Eye className="w-3.5 h-3.5" />
            )}
          </Button>
          <Button
            type="button"
            variant="ghost"
            size="icon"
            className="h-8 w-8 text-destructive hover:text-destructive hover:bg-destructive/10"
            aria-label={isRTL ? "حذف المنتج" : "Delete product"}
            onClick={() => onDelete(product.id)}
            disabled={isDeleting}
            data-ocid={`seller_dashboard.product.delete_button.${index}`}
          >
            {isDeleting ? (
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
            ) : (
              <Trash2 className="w-3.5 h-3.5" />
            )}
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}

// ─── My Products Tab ─────────────────────────────────────────────────────────

function MyProductsTab({
  onEdit,
  onAdd,
  canAdd,
}: {
  onEdit: (p: Product) => void;
  onAdd: () => void;
  canAdd: boolean;
}) {
  const { t, isRTL } = useI18n();
  const { data: products, isLoading } = useMyProducts();
  const deleteMutation = useDeleteProduct();
  const toggleMutation = useEditProduct();

  if (isLoading) {
    return (
      <div className="space-y-4">
        <div className="flex justify-end">
          <Skeleton className="h-9 w-32 rounded-lg" />
        </div>
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
          {[1, 2, 3, 4].map((i) => (
            <Card key={i} className="overflow-hidden">
              <Skeleton className="h-36 w-full" />
              <CardContent className="p-3 space-y-2">
                <Skeleton className="h-4 w-3/4" />
                <Skeleton className="h-3 w-1/2" />
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    );
  }

  const productList = (products as Product[] | undefined) ?? [];

  return (
    <div className="space-y-4">
      {/* Header with Add button */}
      <div className="flex items-center justify-between">
        <p className="text-sm text-muted-foreground">
          {isRTL
            ? `${productList.length} منتج`
            : `${productList.length} product${productList.length !== 1 ? "s" : ""}`}
        </p>
        <Button
          type="button"
          size="sm"
          className="gap-2 bg-accent hover:bg-accent/90 text-accent-foreground"
          onClick={onAdd}
          disabled={!canAdd}
          title={
            !canAdd
              ? isRTL
                ? "اشتراكك منتهٍ — جدّد للإضافة"
                : "Subscription expired — renew to add"
              : undefined
          }
          data-ocid="seller_dashboard.add_product_button"
        >
          <Plus className="w-4 h-4" />
          {t.addProduct}
        </Button>
      </div>

      {productList.length === 0 ? (
        <div
          className="flex flex-col items-center justify-center py-16 gap-4 text-center"
          data-ocid="seller_dashboard.my_products.empty_state"
        >
          <div className="w-16 h-16 rounded-2xl bg-muted flex items-center justify-center">
            <Box className="w-8 h-8 text-muted-foreground/50" />
          </div>
          <div className="space-y-1">
            <p className="font-medium">
              {isRTL ? "لا توجد منتجات بعد" : "No products yet"}
            </p>
            <p className="text-sm text-muted-foreground">
              {isRTL
                ? "أضف أول منتج لك بالنقر على زر الإضافة أعلاه"
                : "Add your first product using the button above"}
            </p>
          </div>
          {canAdd && (
            <Button
              type="button"
              variant="outline"
              className="gap-2"
              onClick={onAdd}
              data-ocid="seller_dashboard.my_products.empty_add_button"
            >
              <Plus className="w-4 h-4" />
              {t.addProduct}
            </Button>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
          {productList.map((product, i) => (
            <ProductCard
              key={product.id}
              product={product}
              index={i + 1}
              onEdit={onEdit}
              onDelete={(id) =>
                deleteMutation.mutate(id, {
                  onSuccess: () =>
                    toast.success(isRTL ? "تم حذف المنتج" : "Product deleted"),
                  onError: () => toast.error(t.error),
                })
              }
              onToggle={(p) =>
                toggleMutation.mutate(
                  {
                    productId: p.id,
                    title: p.title,
                    titleAr: p.titleAr,
                    description: p.description,
                    descriptionAr: p.descriptionAr,
                    price: p.price,
                    category: p.category,
                    images: p.images,
                    paymentMethods: p.paymentMethods,
                  },
                  {
                    onSuccess: () =>
                      toast.success(
                        p.isActive
                          ? isRTL
                            ? "تم إخفاء المنتج"
                            : "Product hidden"
                          : isRTL
                            ? "تم إظهار المنتج"
                            : "Product shown",
                      ),
                    onError: () => toast.error(t.error),
                  },
                )
              }
              isToggling={toggleMutation.isPending}
              isDeleting={deleteMutation.isPending}
            />
          ))}
        </div>
      )}
    </div>
  );
}

// ─── Subscription Tab ─────────────────────────────────────────────────────────

function SubscriptionTab() {
  const { t, isRTL } = useI18n();
  const { data: sub, isLoading: subLoading } = useMySubscription();
  const { data: paymentMethodStrings, isLoading: pmLoading } =
    useAdminPaymentMethods();

  const subscription = sub as Subscription | null | undefined;

  const formatDate = (ts: bigint) => {
    const ms = Number(ts / BigInt(1_000_000));
    return new Date(ms).toLocaleDateString(isRTL ? "ar-SA" : "en-US");
  };

  if (subLoading) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-32 w-full rounded-xl" />
        <Skeleton className="h-48 w-full rounded-xl" />
      </div>
    );
  }

  const isActive = subscription?.status === "active";

  return (
    <div className="space-y-6">
      {/* Subscription Status Card */}
      <Card data-ocid="seller_dashboard.subscription.card">
        <CardHeader>
          <CardTitle className="text-base flex items-center gap-2">
            <CreditCard className="w-4 h-4 text-accent" />
            {t.subscription}
          </CardTitle>
        </CardHeader>
        <CardContent>
          {subscription ? (
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-sm text-muted-foreground">
                  {t.status}
                </span>
                <Badge
                  variant={isActive ? "default" : "destructive"}
                  className={
                    isActive
                      ? "bg-success text-success-foreground border-0"
                      : ""
                  }
                  data-ocid="seller_dashboard.subscription.status_badge"
                >
                  {isActive ? t.subscriptionActive : t.subscriptionExpired}
                </Badge>
              </div>
              <Separator />
              <div className="flex items-center justify-between">
                <span className="text-sm text-muted-foreground">
                  {t.subscriptionEnds}
                </span>
                <span className="text-sm font-medium">
                  {formatDate(subscription.endDate)}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-muted-foreground">
                  {isRTL ? "الرسوم الشهرية" : "Monthly Fee"}
                </span>
                <span className="text-sm font-medium">
                  {subscription.monthlyFee} {t.currency}
                </span>
              </div>
            </div>
          ) : (
            <p
              className="text-sm text-muted-foreground"
              data-ocid="seller_dashboard.subscription.empty_state"
            >
              {isRTL
                ? "لا يوجد اشتراك نشط حالياً"
                : "No active subscription found"}
            </p>
          )}
        </CardContent>
      </Card>

      {/* Renewal Methods */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base">{t.renewSubscription}</CardTitle>
          <CardDescription>
            {isRTL
              ? "لتجديد اشتراكك، يرجى الدفع عبر إحدى الطرق التالية ثم تواصل معنا لتأكيد الدفع:"
              : "To renew your subscription, pay using one of the methods below, then contact us to confirm:"}
          </CardDescription>
        </CardHeader>
        <CardContent>
          {pmLoading ? (
            <div className="space-y-2">
              <Skeleton className="h-16 w-full rounded-lg" />
              <Skeleton className="h-16 w-full rounded-lg" />
            </div>
          ) : (paymentMethodStrings as string[] | undefined)?.length ? (
            <div className="space-y-2">
              {(paymentMethodStrings as string[]).map((method, idx) => (
                <div
                  key={method || idx}
                  className="p-3 rounded-lg bg-muted/40 border border-border"
                  data-ocid={`seller_dashboard.subscription.payment_method.${idx + 1}`}
                >
                  <p className="font-medium text-sm">{method}</p>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-sm text-muted-foreground">
              {isRTL
                ? "لا توجد طرق دفع محددة حالياً. تواصل مع الإدارة."
                : "No payment methods defined yet. Contact admin."}
            </p>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

// ─── Stats Tab ────────────────────────────────────────────────────────────────

function StatsTab() {
  const { isRTL } = useI18n();
  const { data: products, isLoading } = useMyProducts();
  const { data: sub } = useMySubscription();

  const productList = (products as Product[] | undefined) ?? [];
  const activeCount = productList.filter((p) => p.isActive).length;
  const inactiveCount = productList.length - activeCount;
  const isSubscriptionActive =
    (sub as Subscription | null)?.status === "active";

  const stats = [
    {
      icon: Package,
      label: isRTL ? "إجمالي المنتجات" : "Total Products",
      value: isLoading ? "—" : productList.length.toString(),
      color: "text-primary",
      bg: "bg-primary/10",
    },
    {
      icon: ShoppingBag,
      label: isRTL ? "القوائم النشطة" : "Active Listings",
      value: isLoading ? "—" : activeCount.toString(),
      color: "text-success",
      bg: "bg-success/10",
    },
    {
      icon: EyeOff,
      label: isRTL ? "القوائم المخفية" : "Hidden Listings",
      value: isLoading ? "—" : inactiveCount.toString(),
      color: "text-muted-foreground",
      bg: "bg-muted",
    },
    {
      icon: CreditCard,
      label: isRTL ? "حالة الاشتراك" : "Subscription",
      value: isSubscriptionActive
        ? isRTL
          ? "نشط"
          : "Active"
        : isRTL
          ? "منتهٍ"
          : "Expired",
      color: isSubscriptionActive ? "text-success" : "text-destructive",
      bg: isSubscriptionActive ? "bg-success/10" : "bg-destructive/10",
    },
  ];

  return (
    <div className="space-y-6" data-ocid="seller_dashboard.stats.section">
      {/* Stat Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map((stat, i) => (
          <Card
            key={stat.label}
            className="border-border"
            data-ocid={`seller_dashboard.stats.card.${i + 1}`}
          >
            <CardContent className="p-4">
              <div className="flex items-start gap-3">
                <div
                  className={`w-9 h-9 rounded-lg ${stat.bg} flex items-center justify-center shrink-0`}
                >
                  <stat.icon className={`w-4 h-4 ${stat.color}`} />
                </div>
                <div className="min-w-0">
                  <p className="text-xs text-muted-foreground leading-tight">
                    {stat.label}
                  </p>
                  {isLoading ? (
                    <Skeleton className="h-6 w-10 mt-1" />
                  ) : (
                    <p
                      className={`text-xl font-bold font-display ${stat.color}`}
                    >
                      {stat.value}
                    </p>
                  )}
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Category breakdown */}
      {!isLoading && productList.length > 0 && (
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm flex items-center gap-2">
              <TrendingUp className="w-4 h-4 text-accent" />
              {isRTL ? "المنتجات حسب الفئة" : "Products by Category"}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <CategoryBreakdown products={productList} />
          </CardContent>
        </Card>
      )}

      {!isLoading && productList.length === 0 && (
        <div
          className="flex flex-col items-center justify-center py-12 gap-3 text-center"
          data-ocid="seller_dashboard.stats.empty_state"
        >
          <div className="w-14 h-14 rounded-2xl bg-muted flex items-center justify-center">
            <BarChart3 className="w-7 h-7 text-muted-foreground/40" />
          </div>
          <p className="text-sm text-muted-foreground">
            {isRTL
              ? "أضف منتجاتك لعرض الإحصائيات هنا"
              : "Add products to see statistics here"}
          </p>
        </div>
      )}
    </div>
  );
}

// ─── Category Breakdown ───────────────────────────────────────────────────────

const CATEGORY_LABELS: Record<string, { ar: string; en: string }> = {
  clothing: { ar: "الملابس", en: "Clothing" },
  food: { ar: "الطعام", en: "Food" },
  electronics: { ar: "الإلكترونيات", en: "Electronics" },
  real_estate: { ar: "العقارات", en: "Real Estate" },
};

function CategoryBreakdown({ products }: { products: Product[] }) {
  const { isRTL } = useI18n();

  const counts = products.reduce(
    (acc, p) => {
      acc[p.category] = (acc[p.category] ?? 0) + 1;
      return acc;
    },
    {} as Record<string, number>,
  );

  const total = products.length;

  return (
    <div className="space-y-3">
      {Object.entries(counts).map(([cat, count]) => {
        const pct = Math.round((count / total) * 100);
        const label = CATEGORY_LABELS[cat];
        return (
          <div key={cat} className="space-y-1">
            <div className="flex items-center justify-between text-sm">
              <span className="text-foreground">
                {isRTL ? label?.ar : label?.en}
              </span>
              <span className="text-muted-foreground">
                {count} ({pct}%)
              </span>
            </div>
            <div className="h-2 bg-muted rounded-full overflow-hidden">
              <div
                className="h-full bg-accent rounded-full transition-all duration-500"
                style={{ width: `${pct}%` }}
              />
            </div>
          </div>
        );
      })}
    </div>
  );
}

// ─── Main Page ─────────────────────────────────────────────────────────────────

export default function SellerDashboardPage() {
  const { t, isRTL } = useI18n();
  const { isLoggedIn } = useAuth();
  const navigate = useNavigate();

  const { data: sellerRequestRaw, isLoading: reqLoading } =
    useMySellerRequest();
  const sellerRequest = sellerRequestRaw as
    | import("../types").SellerRequest
    | null
    | undefined;
  const { data: sub } = useMySubscription();

  const [editProduct, setEditProduct] = useState<Product | null>(null);
  const [addProductOpen, setAddProductOpen] = useState(false);
  const [activeTab, setActiveTab] = useState("my-products");

  const subscription = sub as Subscription | null | undefined;
  const isSubscriptionExpired = subscription?.status === "expired";

  // Redirect non-sellers
  useEffect(() => {
    if (!isLoggedIn) {
      navigate({ to: "/seller-register" });
      return;
    }
    if (!reqLoading && sellerRequest && sellerRequest.status !== "approved") {
      navigate({ to: "/seller-register" });
    }
  }, [isLoggedIn, reqLoading, sellerRequest, navigate]);

  // While checking
  if (reqLoading || !isLoggedIn) {
    return (
      <Layout hideCategoryTabs>
        <div
          className="container py-10 flex justify-center"
          data-ocid="seller_dashboard.loading_state"
        >
          <Loader2 className="w-8 h-8 animate-spin text-accent" />
        </div>
      </Layout>
    );
  }

  return (
    <Layout hideCategoryTabs>
      <div
        className="container py-8 space-y-6"
        data-ocid="seller_dashboard.page"
      >
        {/* Page Header */}
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-accent/10 flex items-center justify-center">
            <Package className="w-5 h-5 text-accent" />
          </div>
          <div>
            <h1 className="font-display text-xl font-bold">
              {t.sellerDashboard}
            </h1>
            <p className="text-sm text-muted-foreground">
              {isRTL
                ? "إدارة منتجاتك واشتراكك"
                : "Manage your products and subscription"}
            </p>
          </div>
        </div>

        {/* Subscription Warning Banner */}
        <SubscriptionBanner sub={subscription} />

        {/* Tabs */}
        <Tabs
          value={activeTab}
          onValueChange={setActiveTab}
          className="space-y-6"
        >
          <TabsList
            className="grid w-full grid-cols-3 bg-muted/50"
            data-ocid="seller_dashboard.tabs"
          >
            <TabsTrigger
              value="my-products"
              className="gap-2"
              data-ocid="seller_dashboard.my_products_tab"
            >
              <Package className="w-4 h-4" />
              <span className="hidden sm:inline">{t.myProducts}</span>
            </TabsTrigger>
            <TabsTrigger
              value="subscription"
              className="gap-2"
              data-ocid="seller_dashboard.subscription_tab"
            >
              <CreditCard className="w-4 h-4" />
              <span className="hidden sm:inline">{t.subscription}</span>
            </TabsTrigger>
            <TabsTrigger
              value="stats"
              className="gap-2"
              data-ocid="seller_dashboard.stats_tab"
            >
              <BarChart3 className="w-4 h-4" />
              <span className="hidden sm:inline">
                {isRTL ? "الإحصائيات" : "Stats"}
              </span>
            </TabsTrigger>
          </TabsList>

          {/* My Products */}
          <TabsContent value="my-products" className="mt-0">
            <MyProductsTab
              onEdit={(p) => setEditProduct(p)}
              onAdd={() => setAddProductOpen(true)}
              canAdd={!isSubscriptionExpired}
            />
          </TabsContent>

          {/* Subscription */}
          <TabsContent value="subscription" className="mt-0">
            <SubscriptionTab />
          </TabsContent>

          {/* Stats */}
          <TabsContent value="stats" className="mt-0">
            <StatsTab />
          </TabsContent>
        </Tabs>

        {/* Add Product Dialog */}
        <Dialog open={addProductOpen} onOpenChange={setAddProductOpen}>
          <DialogContent
            className="max-w-2xl max-h-[90vh] overflow-y-auto"
            data-ocid="seller_dashboard.add_product.dialog"
          >
            <DialogHeader>
              <DialogTitle>{t.addProduct}</DialogTitle>
            </DialogHeader>
            <AddProductForm
              onSuccess={() => {
                setAddProductOpen(false);
                setActiveTab("my-products");
              }}
            />
          </DialogContent>
        </Dialog>

        {/* Edit Product Dialog */}
        <Dialog
          open={editProduct !== null}
          onOpenChange={(open) => {
            if (!open) setEditProduct(null);
          }}
        >
          <DialogContent
            className="max-w-2xl max-h-[90vh] overflow-y-auto"
            data-ocid="seller_dashboard.edit_product.dialog"
          >
            <DialogHeader>
              <DialogTitle>{t.editProduct}</DialogTitle>
            </DialogHeader>
            {editProduct && (
              <EditProductForm
                product={editProduct}
                onSuccess={() => setEditProduct(null)}
                onCancel={() => setEditProduct(null)}
              />
            )}
          </DialogContent>
        </Dialog>
      </div>
    </Layout>
  );
}

// ─── Add Product Form ────────────────────────────────────────────────────────

function AddProductForm({ onSuccess }: { onSuccess: () => void }) {
  const { t, isRTL } = useI18n();
  const addMutation = useAddProduct();

  const handleSubmit = (values: ProductFormValues) => {
    addMutation.mutate(
      {
        title: values.title,
        titleAr: values.titleAr,
        description: values.description,
        descriptionAr: values.descriptionAr,
        price: Number(values.price),
        category: values.category,
        images: values.imageUrl ? [values.imageUrl] : [],
        paymentMethods: values.paymentMethods.filter(Boolean),
      },
      {
        onSuccess: () => {
          toast.success(
            isRTL ? "تمت إضافة المنتج بنجاح" : "Product added successfully",
          );
          onSuccess();
        },
        onError: () => toast.error(t.error),
      },
    );
  };

  return (
    <ProductForm
      onSubmit={handleSubmit}
      isLoading={addMutation.isPending}
      submitLabel={isRTL ? "إضافة المنتج" : "Add Product"}
    />
  );
}

// ─── Edit Product Form ────────────────────────────────────────────────────────

function EditProductForm({
  product,
  onSuccess,
  onCancel,
}: { product: Product; onSuccess: () => void; onCancel: () => void }) {
  const { t, isRTL } = useI18n();
  const saveMutation = useEditProduct();

  const handleSubmit = (values: ProductFormValues) => {
    saveMutation.mutate(
      {
        productId: product.id,
        title: values.title,
        titleAr: values.titleAr,
        description: values.description,
        descriptionAr: values.descriptionAr,
        price: Number(values.price),
        category: values.category,
        images: values.imageUrl ? [values.imageUrl] : [],
        paymentMethods: values.paymentMethods.filter(Boolean),
      },
      {
        onSuccess: () => {
          toast.success(isRTL ? "تم حفظ التغييرات" : "Changes saved");
          onSuccess();
        },
        onError: () => toast.error(t.error),
      },
    );
  };

  return (
    <ProductForm
      initialValues={productToFormValues(product)}
      onSubmit={handleSubmit}
      onCancel={onCancel}
      isLoading={saveMutation.isPending}
      submitLabel={t.save}
    />
  );
}
