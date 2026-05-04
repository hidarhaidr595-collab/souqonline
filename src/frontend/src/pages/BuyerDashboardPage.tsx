import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { Link, useNavigate } from "@tanstack/react-router";
import {
  ArrowRight,
  BadgeCheck,
  Clock,
  Package,
  Search,
  ShieldCheck,
  ShoppingBag,
  SlidersHorizontal,
  Sparkles,
  XCircle,
} from "lucide-react";
import { motion } from "motion/react";
import { useEffect, useState } from "react";
import { Layout } from "../components/Layout";
import { ProductCard } from "../components/ProductCard";
import { useAuth } from "../hooks/use-auth";
import { useMyBuyerProfile, useProducts } from "../hooks/use-backend";
import { useI18n } from "../i18n";
import type { KycStatus, Product, ProductCategory } from "../types";

// ─── Category tabs config ─────────────────────────────────────────────────────

type CategoryTab = "all" | ProductCategory;

const CATEGORY_TABS: {
  value: CategoryTab;
  labelAr: string;
  labelEn: string;
  emoji: string;
}[] = [
  { value: "all", labelAr: "الكل", labelEn: "All", emoji: "🛍️" },
  { value: "clothing", labelAr: "الملابس", labelEn: "Clothing", emoji: "👗" },
  { value: "food", labelAr: "الطعام", labelEn: "Food", emoji: "🍔" },
  {
    value: "electronics",
    labelAr: "الإلكترونيات",
    labelEn: "Electronics",
    emoji: "📱",
  },
  {
    value: "real_estate",
    labelAr: "العقارات",
    labelEn: "Real Estate",
    emoji: "🏠",
  },
];

// ─── KYC Status Banner ────────────────────────────────────────────────────────

const KYC_STATUS_CONFIG: Record<
  KycStatus,
  {
    icon: React.ReactNode;
    bg: string;
    border: string;
    textColor: string;
    labelAr: string;
    labelEn: string;
    descAr: string;
    descEn: string;
  }
> = {
  pending: {
    icon: <Clock className="w-5 h-5" />,
    bg: "bg-warning/10",
    border: "border-warning/30",
    textColor: "text-warning-foreground",
    labelAr: "طلب التحقق قيد المراجعة",
    labelEn: "Verification Pending Review",
    descAr: "سيتم مراجعة طلبك من قِبل الفريق قريباً",
    descEn: "Your request will be reviewed by our team shortly",
  },
  approved: {
    icon: <BadgeCheck className="w-5 h-5" />,
    bg: "bg-success/10",
    border: "border-success/30",
    textColor: "text-success",
    labelAr: "تم التحقق من هويتك ✓",
    labelEn: "Identity Verified ✓",
    descAr: "يمكنك الآن تصفح جميع عروض البائعين",
    descEn: "You can now browse all seller offers",
  },
  rejected: {
    icon: <XCircle className="w-5 h-5" />,
    bg: "bg-destructive/5",
    border: "border-destructive/20",
    textColor: "text-destructive",
    labelAr: "تم رفض طلب التحقق",
    labelEn: "Verification Rejected",
    descAr: "يُرجى إعادة التقديم مع بيانات صحيحة",
    descEn: "Please resubmit with correct information",
  },
};

function KycStatusCard({ kycStatus }: { kycStatus: KycStatus }) {
  const { isRTL } = useI18n();
  const cfg = KYC_STATUS_CONFIG[kycStatus];
  return (
    <div
      className={`rounded-xl border ${cfg.bg} ${cfg.border} p-4 flex items-start gap-3`}
      data-ocid="buyer_dashboard.kyc_status_banner"
    >
      <div className={`mt-0.5 shrink-0 ${cfg.textColor}`}>{cfg.icon}</div>
      <div className="min-w-0">
        <p className={`font-semibold ${cfg.textColor}`}>
          {isRTL ? cfg.labelAr : cfg.labelEn}
        </p>
        <p className="text-sm text-muted-foreground mt-0.5">
          {isRTL ? cfg.descAr : cfg.descEn}
        </p>
        {kycStatus === "rejected" && (
          <Button
            asChild
            size="sm"
            variant="outline"
            className="mt-2 border-destructive text-destructive hover:bg-destructive hover:text-destructive-foreground"
            data-ocid="buyer_dashboard.resubmit_kyc_button"
          >
            <Link to="/buyer-register">
              {isRTL ? "إعادة التقديم" : "Resubmit"}
            </Link>
          </Button>
        )}
      </div>
    </div>
  );
}

// ─── Category Sidebar (desktop) ───────────────────────────────────────────────

function CategorySidebar({
  active,
  counts,
  onSelect,
}: {
  active: CategoryTab;
  counts: Record<CategoryTab, number>;
  onSelect: (cat: CategoryTab) => void;
}) {
  const { isRTL } = useI18n();
  return (
    <aside className="filter-sidebar hidden lg:block w-52 shrink-0">
      <p className="filter-label text-xs uppercase tracking-wider text-muted-foreground mb-3">
        {isRTL ? "التصنيفات" : "Categories"}
      </p>
      <div className="space-y-1">
        {CATEGORY_TABS.map((tab) => (
          <button
            key={tab.value}
            type="button"
            onClick={() => onSelect(tab.value)}
            className={`w-full flex items-center justify-between gap-2 px-3 py-2 rounded-lg text-sm font-medium transition-colors duration-150 ${
              active === tab.value
                ? "bg-accent text-accent-foreground"
                : "text-foreground hover:bg-muted"
            }`}
            data-ocid={`buyer_dashboard.category_filter.${tab.value}`}
          >
            <span className="flex items-center gap-2">
              <span>{tab.emoji}</span>
              <span>{isRTL ? tab.labelAr : tab.labelEn}</span>
            </span>
            <span
              className={`text-xs px-1.5 py-0.5 rounded-full ${
                active === tab.value
                  ? "bg-accent-foreground/20 text-accent-foreground"
                  : "bg-muted text-muted-foreground"
              }`}
            >
              {counts[tab.value]}
            </span>
          </button>
        ))}
      </div>
    </aside>
  );
}

// ─── Category Tabs (mobile) ───────────────────────────────────────────────────

function CategoryScrollTabs({
  active,
  counts,
  onSelect,
}: {
  active: CategoryTab;
  counts: Record<CategoryTab, number>;
  onSelect: (cat: CategoryTab) => void;
}) {
  const { isRTL } = useI18n();
  return (
    <div className="lg:hidden overflow-x-auto scrollbar-none -mx-4 px-4">
      <div className="flex gap-2 pb-1" style={{ minWidth: "max-content" }}>
        {CATEGORY_TABS.map((tab) => (
          <button
            key={tab.value}
            type="button"
            onClick={() => onSelect(tab.value)}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-sm font-medium whitespace-nowrap border transition-colors duration-150 ${
              active === tab.value
                ? "bg-accent border-accent text-accent-foreground"
                : "bg-card border-border text-foreground hover:bg-muted"
            }`}
            data-ocid={`buyer_dashboard.mobile_category.${tab.value}`}
          >
            <span>{tab.emoji}</span>
            <span>{isRTL ? tab.labelAr : tab.labelEn}</span>
            <span
              className={`text-xs px-1 rounded ${
                active === tab.value ? "opacity-80" : "text-muted-foreground"
              }`}
            >
              {counts[tab.value]}
            </span>
          </button>
        ))}
      </div>
    </div>
  );
}

// ─── Product Grid Skeleton ────────────────────────────────────────────────────

function ProductGridSkeleton() {
  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-4 gap-4">
      {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => (
        <div key={i} className="space-y-3">
          <Skeleton className="w-full aspect-[4/3] rounded-lg" />
          <Skeleton className="h-4 w-3/4" />
          <Skeleton className="h-3 w-1/2" />
          <Skeleton className="h-8 w-full" />
        </div>
      ))}
    </div>
  );
}

// ─── Empty State ──────────────────────────────────────────────────────────────

function EmptyState({ query }: { query: string }) {
  const { isRTL } = useI18n();
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="flex flex-col items-center justify-center py-20 gap-4 text-center"
      data-ocid="buyer_dashboard.empty_state"
    >
      <div className="w-16 h-16 rounded-2xl bg-muted flex items-center justify-center text-3xl">
        🔍
      </div>
      <div>
        <p className="text-lg font-semibold text-foreground">
          {isRTL ? "لا توجد منتجات" : "No products found"}
        </p>
        <p className="text-sm text-muted-foreground mt-1">
          {query
            ? isRTL
              ? `لم يتم العثور على نتائج لـ "${query}"`
              : `No results for "${query}"`
            : isRTL
              ? "لا توجد منتجات في هذه الفئة حالياً"
              : "No products in this category yet"}
        </p>
      </div>
    </motion.div>
  );
}

// ─── Page ─────────────────────────────────────────────────────────────────────

export function BuyerDashboardPage() {
  const { isRTL } = useI18n();
  const { isLoading: authLoading, isLoggedIn } = useAuth();
  const navigate = useNavigate();

  const [activeCategory, setActiveCategory] = useState<CategoryTab>("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [debouncedQuery, setDebouncedQuery] = useState("");

  // debounce search input
  useEffect(() => {
    const timer = setTimeout(() => setDebouncedQuery(searchQuery), 350);
    return () => clearTimeout(timer);
  }, [searchQuery]);

  const { data: buyerProfile, isLoading: profileLoading } = useMyBuyerProfile();

  // Fetch products — search overrides category filter
  const categoryFilter = debouncedQuery
    ? undefined
    : activeCategory === "all"
      ? undefined
      : activeCategory;
  const { data: products, isLoading: productsLoading } = useProducts(
    categoryFilter,
    debouncedQuery || undefined,
  );

  useEffect(() => {
    if (!authLoading && !isLoggedIn) {
      navigate({ to: "/buyer-register" });
    }
  }, [authLoading, isLoggedIn, navigate]);

  if (authLoading) {
    return (
      <Layout hideCategoryTabs>
        <div
          className="container py-16 flex items-center justify-center"
          data-ocid="buyer_dashboard.loading_state"
        >
          <div className="h-8 w-8 rounded-full border-2 border-accent border-t-transparent animate-spin" />
        </div>
      </Layout>
    );
  }

  // Compute per-category counts from full product list (all categories)
  const allProducts = products ?? [];
  const counts: Record<CategoryTab, number> = {
    all: allProducts.length,
    clothing: allProducts.filter((p) => p.category === "clothing").length,
    food: allProducts.filter((p) => p.category === "food").length,
    electronics: allProducts.filter((p) => p.category === "electronics").length,
    real_estate: allProducts.filter((p) => p.category === "real_estate").length,
  };

  // Client-side filter when showing all (to slice by active tab without refetch)
  const displayedProducts: Product[] = debouncedQuery
    ? allProducts
    : activeCategory === "all"
      ? allProducts
      : allProducts.filter((p) => p.category === activeCategory);

  const featuredProducts = displayedProducts.filter((p) => p.isFeatured);
  const regularProducts = displayedProducts.filter((p) => !p.isFeatured);

  return (
    <Layout hideCategoryTabs>
      {/* ── Hero strip ── */}
      <div className="bg-card border-b border-border">
        <div className="container py-6">
          <div className="flex items-start justify-between gap-4 flex-wrap">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-2xl bg-accent/10 flex items-center justify-center shadow-subtle">
                <ShoppingBag className="w-6 h-6 text-accent" />
              </div>
              <div>
                <h1 className="text-2xl font-display font-bold">
                  {isRTL ? "لوحة المشتري" : "Buyer Dashboard"}
                </h1>
                <p className="text-muted-foreground text-sm mt-0.5">
                  {isRTL
                    ? "استعرض عروض البائعين وابدأ التسوق"
                    : "Browse seller offers and start shopping"}
                </p>
              </div>
            </div>
            <Badge
              variant="secondary"
              className="flex items-center gap-1.5 bg-accent/10 text-accent border-accent/30"
            >
              <ShieldCheck className="w-3.5 h-3.5" />
              {isRTL ? "مشتري" : "Buyer"}
            </Badge>
          </div>

          {/* Search bar */}
          <div className="relative mt-4 max-w-xl">
            <Search className="absolute start-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground pointer-events-none" />
            <Input
              type="search"
              placeholder={isRTL ? "ابحث عن منتجات..." : "Search products..."}
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="ps-9 bg-background border-input focus:border-accent"
              data-ocid="buyer_dashboard.search_input"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery("")}
                className="absolute end-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                data-ocid="buyer_dashboard.search_clear_button"
              >
                <XCircle className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>
      </div>

      <div className="bg-background min-h-screen">
        <div
          className="container py-6 space-y-5"
          data-ocid="buyer_dashboard.page"
        >
          {/* KYC status */}
          {profileLoading ? (
            <Skeleton className="h-16 rounded-xl" />
          ) : buyerProfile ? (
            <KycStatusCard kycStatus={buyerProfile.kycStatus} />
          ) : (
            <div
              className="rounded-xl border border-accent/30 bg-accent/5 p-4 flex items-center justify-between gap-4 flex-wrap"
              data-ocid="buyer_dashboard.kyc_pending_banner"
            >
              <div className="flex items-center gap-3">
                <ShieldCheck className="w-5 h-5 text-accent shrink-0" />
                <div>
                  <p className="font-medium">
                    {isRTL
                      ? "لم يتم التحقق من هويتك بعد"
                      : "Identity not verified yet"}
                  </p>
                  <p className="text-sm text-muted-foreground">
                    {isRTL
                      ? "أكمل التحقق للوصول إلى جميع المزايا"
                      : "Complete verification to unlock all features"}
                  </p>
                </div>
              </div>
              <Button
                asChild
                size="sm"
                className="bg-accent hover:bg-accent/90 text-accent-foreground shrink-0"
                data-ocid="buyer_dashboard.verify_button"
              >
                <Link to="/buyer-register">
                  {isRTL ? "التحقق الآن" : "Verify Now"}
                  <ArrowRight className="w-3.5 h-3.5 ms-1.5 rtl-flip" />
                </Link>
              </Button>
            </div>
          )}

          {/* Mobile category tabs */}
          {!debouncedQuery && (
            <CategoryScrollTabs
              active={activeCategory}
              counts={counts}
              onSelect={setActiveCategory}
            />
          )}

          {/* Main layout: sidebar + content */}
          <div className="flex gap-6 items-start">
            {/* Desktop sidebar */}
            {!debouncedQuery && (
              <CategorySidebar
                active={activeCategory}
                counts={counts}
                onSelect={setActiveCategory}
              />
            )}

            {/* Product area */}
            <div className="flex-1 min-w-0 space-y-6">
              {/* Active filter chip */}
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  {debouncedQuery ? (
                    <Badge variant="outline" className="gap-1.5 text-sm">
                      <Search className="w-3 h-3" />
                      {isRTL
                        ? `نتائج: "${debouncedQuery}"`
                        : `Results: "${debouncedQuery}"`}
                    </Badge>
                  ) : activeCategory !== "all" ? (
                    <Badge variant="outline" className="gap-1.5 text-sm">
                      <SlidersHorizontal className="w-3 h-3" />
                      {isRTL
                        ? CATEGORY_TABS.find((t) => t.value === activeCategory)
                            ?.labelAr
                        : CATEGORY_TABS.find((t) => t.value === activeCategory)
                            ?.labelEn}
                      <button
                        type="button"
                        onClick={() => setActiveCategory("all")}
                        className="ms-1 opacity-60 hover:opacity-100"
                        data-ocid="buyer_dashboard.clear_category_button"
                      >
                        ×
                      </button>
                    </Badge>
                  ) : null}
                </div>
                {!productsLoading && (
                  <p className="text-xs text-muted-foreground shrink-0">
                    {displayedProducts.length} {isRTL ? "منتج" : "products"}
                  </p>
                )}
              </div>

              {productsLoading ? (
                <ProductGridSkeleton />
              ) : displayedProducts.length === 0 ? (
                <EmptyState query={debouncedQuery} />
              ) : (
                <>
                  {/* Featured section */}
                  {featuredProducts.length > 0 && (
                    <section data-ocid="buyer_dashboard.featured_section">
                      <div className="flex items-center gap-2 mb-3">
                        <Sparkles className="w-4 h-4 text-accent" />
                        <h2 className="font-display font-bold text-base">
                          {isRTL ? "منتجات مميزة" : "Featured Products"}
                        </h2>
                      </div>
                      <div className="grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-4 gap-4">
                        {featuredProducts.map((product, idx) => (
                          <motion.div
                            key={product.id}
                            initial={{ opacity: 0, y: 16 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: idx * 0.07, duration: 0.35 }}
                          >
                            <ProductCard product={product} index={idx + 1} />
                          </motion.div>
                        ))}
                      </div>
                    </section>
                  )}

                  {/* All / remaining products */}
                  {regularProducts.length > 0 && (
                    <section data-ocid="buyer_dashboard.products_section">
                      {featuredProducts.length > 0 && (
                        <div className="flex items-center gap-2 mb-3">
                          <Package className="w-4 h-4 text-muted-foreground" />
                          <h2 className="font-display font-bold text-base">
                            {isRTL ? "جميع المنتجات" : "All Products"}
                          </h2>
                        </div>
                      )}
                      <div className="grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-4 gap-4">
                        {regularProducts.map((product, idx) => (
                          <motion.div
                            key={product.id}
                            initial={{ opacity: 0, y: 16 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{
                              delay: (featuredProducts.length + idx) * 0.06,
                              duration: 0.35,
                            }}
                          >
                            <ProductCard
                              product={product}
                              index={featuredProducts.length + idx + 1}
                            />
                          </motion.div>
                        ))}
                      </div>
                    </section>
                  )}
                </>
              )}
            </div>
          </div>
        </div>
      </div>
    </Layout>
  );
}
