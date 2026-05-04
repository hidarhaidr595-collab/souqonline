import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Link } from "@tanstack/react-router";
import { LogIn, Search, Sparkles, TrendingUp } from "lucide-react";
import { motion } from "motion/react";
import { useState } from "react";
import { Layout } from "../components/Layout";
import { ProductCard } from "../components/ProductCard";
import { useAuth } from "../hooks/use-auth";
import { useProducts } from "../hooks/use-backend";
import { useI18n } from "../i18n";
import type { Product, ProductCategory } from "../types";

// ─── Sample data (shown while backend loads) ─────────────────────────────────
const SAMPLE_PRODUCTS: Product[] = [
  {
    id: "p1",
    sellerId: "s1",
    sellerName: "متجر النخبة",
    title: "iPhone 15 Pro Max",
    titleAr: "آيفون 15 برو ماكس",
    description: "Latest Apple flagship with titanium design",
    descriptionAr: "أحدث هاتف من آبل بتصميم تيتانيوم",
    price: 5499,
    currency: "SAR",
    category: "electronics",
    images: ["/assets/generated/marketplace-hero.dim_1200x600.jpg"],
    isFeatured: true,
    isActive: true,
    createdAt: BigInt(Date.now()),
    updatedAt: BigInt(Date.now()),
    paymentMethods: ["تحويل بنكي", "نقداً"],
  },
  {
    id: "p2",
    sellerId: "s2",
    sellerName: "دار الأزياء",
    title: "Men's Thobe — Premium",
    titleAr: "ثوب رجالي فاخر",
    description: "Premium Saudi Thobe made from fine fabric",
    descriptionAr: "ثوب سعودي فاخر من أجود الأقمشة",
    price: 380,
    currency: "SAR",
    category: "clothing",
    images: ["/assets/generated/marketplace-hero.dim_1200x600.jpg"],
    isFeatured: true,
    isActive: true,
    createdAt: BigInt(Date.now()),
    updatedAt: BigInt(Date.now()),
    paymentMethods: ["تحويل بنكي"],
  },
  {
    id: "p3",
    sellerId: "s3",
    sellerName: "مطبخ الأصالة",
    title: "Authentic Kabsa Spices",
    titleAr: "بهارات الكبسة الأصيلة",
    description: "Traditional Saudi kabsa spice blend",
    descriptionAr: "خلطة بهارات الكبسة السعودية التقليدية",
    price: 85,
    currency: "SAR",
    category: "food",
    images: ["/assets/generated/marketplace-hero.dim_1200x600.jpg"],
    isFeatured: false,
    isActive: true,
    createdAt: BigInt(Date.now()),
    updatedAt: BigInt(Date.now()),
    paymentMethods: ["نقداً", "STC Pay"],
  },
  {
    id: "p4",
    sellerId: "s4",
    sellerName: "عقارات الريادة",
    title: "Modern Villa in Riyadh",
    titleAr: "فيلا عصرية في الرياض",
    description: "Spacious 5-bedroom villa with private pool",
    descriptionAr: "فيلا فسيحة 5 غرف مع مسبح خاص",
    price: 2800000,
    currency: "SAR",
    category: "real_estate",
    images: ["/assets/generated/marketplace-hero.dim_1200x600.jpg"],
    isFeatured: true,
    isActive: true,
    createdAt: BigInt(Date.now()),
    updatedAt: BigInt(Date.now()),
    paymentMethods: ["تحويل بنكي", "تمويل بنكي"],
  },
  {
    id: "p5",
    sellerId: "s5",
    sellerName: "إلكترونيات الخليج",
    title: "Samsung Galaxy S24 Ultra",
    titleAr: "سامسونج جالكسي S24 الترا",
    description: "Samsung's most powerful smartphone",
    descriptionAr: "أقوى هواتف سامسونج الذكية",
    price: 4299,
    currency: "SAR",
    category: "electronics",
    images: ["/assets/generated/marketplace-hero.dim_1200x600.jpg"],
    isFeatured: false,
    isActive: true,
    createdAt: BigInt(Date.now()),
    updatedAt: BigInt(Date.now()),
    paymentMethods: ["تحويل بنكي", "STC Pay"],
  },
  {
    id: "p6",
    sellerId: "s2",
    sellerName: "دار الأزياء",
    title: "Women's Embroidered Abaya",
    titleAr: "عباية نسائية مطرزة",
    description: "Elegant embroidered abaya for special occasions",
    descriptionAr: "عباية راقية مطرزة للمناسبات الخاصة",
    price: 650,
    currency: "SAR",
    category: "clothing",
    images: ["/assets/generated/marketplace-hero.dim_1200x600.jpg"],
    isFeatured: false,
    isActive: true,
    createdAt: BigInt(Date.now()),
    updatedAt: BigInt(Date.now()),
    paymentMethods: ["نقداً", "تحويل بنكي"],
  },
];

// ─── Category showcase config ─────────────────────────────────────────────────
const CATEGORY_CARDS: {
  key: ProductCategory;
  icon: string;
  color: string;
  bgClass: string;
}[] = [
  {
    key: "clothing",
    icon: "👗",
    color: "text-primary",
    bgClass: "bg-primary/10 border-primary/20",
  },
  {
    key: "food",
    icon: "🍽️",
    color: "text-accent",
    bgClass: "bg-accent/10 border-accent/20",
  },
  {
    key: "electronics",
    icon: "📱",
    color: "text-primary",
    bgClass: "bg-primary/10 border-primary/20",
  },
  {
    key: "real_estate",
    icon: "🏠",
    color: "text-accent",
    bgClass: "bg-accent/10 border-accent/20",
  },
];

type CategoryKey = "all" | ProductCategory;

// ─── Login Banner ─────────────────────────────────────────────────────────────
function LoginBanner() {
  const { t, lang } = useI18n();
  const { login } = useAuth();

  return (
    <motion.div
      initial={{ opacity: 0, y: -8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
      className="border border-accent/30 bg-accent/5 rounded-xl p-4 flex flex-col sm:flex-row items-center justify-between gap-4"
      data-ocid="browse.login_banner"
    >
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 rounded-full bg-accent/15 flex items-center justify-center shrink-0">
          <LogIn className="w-5 h-5 text-accent" />
        </div>
        <div>
          <p className="font-semibold text-foreground text-sm">
            {lang === "ar"
              ? "سجّل دخولك للوصول الكامل"
              : "Log in for full access"}
          </p>
          <p className="text-xs text-muted-foreground">
            {lang === "ar"
              ? "تواصل مع البائعين واحفظ منتجاتك المفضلة"
              : "Contact sellers and save your favourites"}
          </p>
        </div>
      </div>
      <Button
        type="button"
        onClick={login}
        size="sm"
        className="shrink-0 bg-accent hover:bg-accent/90 text-accent-foreground gap-2"
        data-ocid="browse.login_button"
      >
        <LogIn className="w-4 h-4" />
        {t.login}
      </Button>
    </motion.div>
  );
}

// ─── Category Showcase ────────────────────────────────────────────────────────
function CategoryShowcase({
  onSelect,
}: {
  onSelect: (cat: CategoryKey) => void;
}) {
  const { t } = useI18n();

  return (
    <section data-ocid="browse.category_showcase">
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        {CATEGORY_CARDS.map((cat, i) => (
          <motion.button
            key={cat.key}
            type="button"
            onClick={() => onSelect(cat.key)}
            initial={{ opacity: 0, scale: 0.95 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true }}
            transition={{ duration: 0.3, delay: i * 0.07 }}
            whileHover={{ scale: 1.02 }}
            className={`flex flex-col items-center justify-center gap-2 p-5 rounded-xl border text-center transition-smooth cursor-pointer ${cat.bgClass}`}
            data-ocid={`browse.category_card.${cat.key}`}
          >
            <span className="text-3xl">{cat.icon}</span>
            <span className={`font-display font-semibold text-sm ${cat.color}`}>
              {t[cat.key as keyof typeof t] as string}
            </span>
          </motion.button>
        ))}
      </div>
    </section>
  );
}

// ─── Empty State ─────────────────────────────────────────────────────────────
function EmptyState({ hasSearch }: { hasSearch: boolean }) {
  const { t, lang } = useI18n();
  return (
    <div
      className="flex flex-col items-center justify-center py-20 gap-4 text-center"
      data-ocid="browse.empty_state"
    >
      <span className="text-5xl">{hasSearch ? "🔍" : "📦"}</span>
      <p className="text-lg font-semibold text-foreground">{t.noProducts}</p>
      <p className="text-sm text-muted-foreground max-w-xs">
        {t.noProductsDesc}
      </p>
      {hasSearch && (
        <Button
          type="button"
          variant="outline"
          size="sm"
          className="mt-2"
          onClick={() => window.location.reload()}
          data-ocid="browse.clear_search_button"
        >
          {lang === "ar" ? "مسح البحث" : "Clear search"}
        </Button>
      )}
    </div>
  );
}

// ─── Loading Skeleton ─────────────────────────────────────────────────────────
function ProductSkeleton() {
  return (
    <div className="rounded-xl border border-border overflow-hidden bg-card">
      <Skeleton className="aspect-[4/3] w-full" />
      <div className="p-3 flex flex-col gap-2">
        <Skeleton className="h-4 w-2/3" />
        <Skeleton className="h-3 w-full" />
        <Skeleton className="h-3 w-3/4" />
        <div className="flex items-center justify-between pt-1">
          <Skeleton className="h-5 w-20" />
          <Skeleton className="h-7 w-20" />
        </div>
      </div>
    </div>
  );
}

// ─── Main Page ────────────────────────────────────────────────────────────────
export function BrowsePage() {
  const { t, lang } = useI18n();
  const { isLoggedIn, login } = useAuth();
  const [category, setCategory] = useState<CategoryKey>("all");
  const [searchQuery, setSearchQuery] = useState("");

  const { data: backendProducts, isLoading } = useProducts(
    category !== "all" ? category : undefined,
    searchQuery || undefined,
  );

  const rawProducts =
    (backendProducts as Product[] | undefined) ?? SAMPLE_PRODUCTS;

  const filtered = rawProducts.filter((p: Product) => {
    if (!p.isActive) return false;
    if (category !== "all" && p.category !== category) return false;
    if (searchQuery) {
      const q = searchQuery.toLowerCase();
      const inTitle =
        p.title.toLowerCase().includes(q) ||
        p.titleAr.toLowerCase().includes(q);
      const inSeller = p.sellerName.toLowerCase().includes(q);
      if (!inTitle && !inSeller) return false;
    }
    return true;
  });

  const featured = filtered.filter((p: Product) => p.isFeatured);
  const rest = filtered.filter((p: Product) => !p.isFeatured);
  const showingAll = category === "all" && !searchQuery;

  return (
    <Layout
      activeCategory={category}
      onCategoryChange={(cat) => setCategory(cat)}
      onSearch={(q) => setSearchQuery(q)}
    >
      <div className="bg-background min-h-screen" data-ocid="browse.page">
        {/* ── Hero ──────────────────────────────────────────────────────── */}
        <section className="bg-card border-b border-border">
          <div className="container py-8 md:py-12">
            <div className="flex flex-col md:flex-row md:items-center gap-6">
              {/* Left: headline */}
              <div className="flex-1 min-w-0">
                <motion.div
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.4 }}
                  className="flex items-center gap-2 mb-3"
                >
                  <span className="text-2xl">🏪</span>
                  <Badge
                    variant="secondary"
                    className="text-xs font-medium gap-1"
                  >
                    <Sparkles className="w-3 h-3" />
                    {lang === "ar"
                      ? "السوق الرقمي المتكامل"
                      : "The Complete Digital Marketplace"}
                  </Badge>
                </motion.div>
                <motion.h1
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.4, delay: 0.05 }}
                  className="font-display text-3xl md:text-4xl font-bold text-foreground leading-tight mb-3"
                >
                  {t.marketplaceName}
                </motion.h1>
                <motion.p
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.4, delay: 0.1 }}
                  className="text-muted-foreground text-base md:text-lg max-w-md"
                >
                  {t.tagline}
                </motion.p>

                {/* Seller CTA */}
                {!isLoggedIn && (
                  <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ duration: 0.4, delay: 0.2 }}
                    className="flex flex-wrap gap-2 mt-5"
                  >
                    <Button
                      type="button"
                      onClick={login}
                      className="bg-accent hover:bg-accent/90 text-accent-foreground gap-2"
                      data-ocid="browse.hero_login_button"
                    >
                      <LogIn className="w-4 h-4" />
                      {t.login}
                    </Button>
                    <Link to="/seller-register">
                      <Button
                        type="button"
                        variant="outline"
                        className="gap-2"
                        data-ocid="browse.hero_seller_register_link"
                      >
                        {lang === "ar" ? "انضم كبائع" : "Become a Seller"}
                      </Button>
                    </Link>
                  </motion.div>
                )}
              </div>

              {/* Right: stats */}
              <motion.div
                initial={{ opacity: 0, x: lang === "ar" ? -20 : 20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.4, delay: 0.15 }}
                className="grid grid-cols-2 gap-3 md:w-64 shrink-0"
              >
                {[
                  {
                    label: lang === "ar" ? "منتجات" : "Products",
                    value: "١٣٬٢٠٠+",
                    icon: "📦",
                  },
                  {
                    label: lang === "ar" ? "بائع" : "Sellers",
                    value: "٤٢٣+",
                    icon: "🏪",
                  },
                  {
                    label: lang === "ar" ? "فئة" : "Categories",
                    value: "٤",
                    icon: "🗂️",
                  },
                  {
                    label: lang === "ar" ? "مدينة" : "Cities",
                    value: "١٥+",
                    icon: "📍",
                  },
                ].map((stat) => (
                  <div
                    key={stat.label}
                    className="flex flex-col items-center justify-center p-3 rounded-xl bg-muted/50 border border-border text-center"
                  >
                    <span className="text-xl mb-1">{stat.icon}</span>
                    <p className="font-display font-bold text-lg text-foreground leading-none">
                      {stat.value}
                    </p>
                    <p className="text-xs text-muted-foreground mt-0.5">
                      {stat.label}
                    </p>
                  </div>
                ))}
              </motion.div>
            </div>
          </div>
        </section>

        {/* ── Main Content ──────────────────────────────────────────────── */}
        <div className="container py-8 flex flex-col gap-10">
          {/* Login banner for guests */}
          {!isLoggedIn && <LoginBanner />}

          {/* Category showcase (only when browsing all) */}
          {showingAll && (
            <CategoryShowcase onSelect={(cat) => setCategory(cat)} />
          )}

          {/* Loading */}
          {isLoading ? (
            <div
              className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4"
              data-ocid="browse.loading_state"
            >
              {Array.from({ length: 8 }, (_, i) => `sk-${i}`).map((k) => (
                <ProductSkeleton key={k} />
              ))}
            </div>
          ) : filtered.length === 0 ? (
            <EmptyState hasSearch={!!searchQuery} />
          ) : (
            <>
              {/* Featured section */}
              {featured.length > 0 && (
                <section data-ocid="browse.featured_section">
                  <div className="flex items-center justify-between mb-4">
                    <h2 className="font-display text-xl font-bold text-foreground flex items-center gap-2">
                      <Sparkles className="w-5 h-5 text-accent" />
                      {t.featuredProducts}
                    </h2>
                    <Badge variant="secondary" className="text-xs gap-1">
                      <TrendingUp className="w-3 h-3" />
                      {featured.length}
                    </Badge>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                    {featured.map((product: Product, i: number) => (
                      <motion.div
                        key={product.id}
                        initial={{ opacity: 0, y: 16 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true }}
                        transition={{ duration: 0.35, delay: i * 0.07 }}
                      >
                        <ProductCard product={product} index={i + 1} />
                      </motion.div>
                    ))}
                  </div>
                </section>
              )}

              {/* Latest / category products */}
              {rest.length > 0 && (
                <section
                  className="bg-muted/30 rounded-2xl p-6 -mx-2"
                  data-ocid="browse.products_section"
                >
                  <div className="flex items-center justify-between mb-4">
                    <h2 className="font-display text-xl font-bold text-foreground">
                      {category === "all"
                        ? t.latestProducts
                        : (t[category as keyof typeof t] as string)}
                    </h2>
                    <Badge variant="secondary" className="text-xs">
                      {rest.length} {lang === "ar" ? "منتج" : "products"}
                    </Badge>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                    {rest.map((product: Product, i: number) => (
                      <motion.div
                        key={product.id}
                        initial={{ opacity: 0, y: 16 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true }}
                        transition={{ duration: 0.35, delay: i * 0.07 }}
                      >
                        <ProductCard
                          product={product}
                          index={featured.length + i + 1}
                        />
                      </motion.div>
                    ))}
                  </div>
                </section>
              )}
            </>
          )}

          {/* Seller CTA (logged-in buyers) */}
          {isLoggedIn && (
            <motion.section
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.4 }}
              className="border border-primary/20 bg-primary/5 rounded-2xl p-6 flex flex-col sm:flex-row items-center justify-between gap-4"
              data-ocid="browse.seller_cta_section"
            >
              <div>
                <p className="font-display font-bold text-foreground mb-1">
                  {lang === "ar"
                    ? "هل تريد البيع في سوق أونلاين؟"
                    : "Want to sell on SouqOnline?"}
                </p>
                <p className="text-sm text-muted-foreground">
                  {lang === "ar"
                    ? "انضم كبائع وابدأ نشر منتجاتك اليوم"
                    : "Join as a seller and start listing your products today"}
                </p>
              </div>
              <Link to="/seller-register">
                <Button
                  type="button"
                  variant="outline"
                  className="shrink-0 border-primary text-primary hover:bg-primary hover:text-primary-foreground gap-2"
                  data-ocid="browse.become_seller_button"
                >
                  {lang === "ar" ? "انضم كبائع" : "Become a Seller"}
                </Button>
              </Link>
            </motion.section>
          )}
        </div>
      </div>
    </Layout>
  );
}
