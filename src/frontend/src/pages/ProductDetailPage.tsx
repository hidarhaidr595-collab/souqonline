import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { Skeleton } from "@/components/ui/skeleton";
import { Link, useParams } from "@tanstack/react-router";
import {
  ArrowLeft,
  ArrowRight,
  Building2,
  CreditCard,
  MapPin,
  Package,
  Phone,
  Star,
  Tag,
} from "lucide-react";
import { motion } from "motion/react";
import { useState } from "react";
import { toast } from "sonner";
import { Layout } from "../components/Layout";
import { ProductCard } from "../components/ProductCard";
import { useAuth } from "../hooks/use-auth";
import { useProduct, useProducts } from "../hooks/use-backend";
import { useI18n } from "../i18n";
import type { Product, ProductCategory } from "../types";

// ─── Category config ─────────────────────────────────────────────────────────
const CATEGORY_STYLE: Record<ProductCategory, string> = {
  clothing: "bg-primary/10 text-primary border-primary/20",
  food: "bg-accent/10 text-accent border-accent/20",
  electronics: "bg-secondary/10 text-secondary border-secondary/20",
  real_estate: "bg-muted text-muted-foreground border-border",
};
const CATEGORY_ICON: Record<ProductCategory, string> = {
  clothing: "👗",
  food: "🍽️",
  electronics: "📱",
  real_estate: "🏠",
};

// ─── Skeleton ─────────────────────────────────────────────────────────────────
function DetailSkeleton() {
  return (
    <div
      className="grid grid-cols-1 lg:grid-cols-2 gap-8"
      data-ocid="product_detail.loading_state"
    >
      <Skeleton className="aspect-square rounded-2xl w-full" />
      <div className="flex flex-col gap-4">
        <Skeleton className="h-8 w-3/4" />
        <Skeleton className="h-4 w-1/3" />
        <Skeleton className="h-10 w-1/4" />
        <Skeleton className="h-24 w-full" />
        <Skeleton className="h-20 w-full" />
        <Skeleton className="h-20 w-full" />
      </div>
    </div>
  );
}

// ─── Not Found ────────────────────────────────────────────────────────────────
function NotFound({ isRTL }: { isRTL: boolean }) {
  return (
    <div
      className="flex flex-col items-center justify-center py-24 gap-5 text-center"
      data-ocid="product_detail.not_found"
    >
      <div className="w-20 h-20 rounded-full bg-muted flex items-center justify-center">
        <Package className="w-10 h-10 text-muted-foreground" />
      </div>
      <div>
        <p className="text-xl font-semibold text-foreground mb-1">
          {isRTL ? "المنتج غير موجود" : "Product not found"}
        </p>
        <p className="text-sm text-muted-foreground">
          {isRTL
            ? "قد يكون المنتج محذوفاً أو غير متاح حالياً"
            : "This product may have been removed or is no longer available"}
        </p>
      </div>
      <Link to="/">
        <Button
          type="button"
          variant="outline"
          className="gap-2"
          data-ocid="product_detail.back_to_browse_button"
        >
          {isRTL ? (
            <ArrowRight className="w-4 h-4" />
          ) : (
            <ArrowLeft className="w-4 h-4" />
          )}
          {isRTL ? "العودة للتصفح" : "Back to Browse"}
        </Button>
      </Link>
    </div>
  );
}

// ─── Related Products ─────────────────────────────────────────────────────────
function RelatedProducts({
  currentId,
  category,
  isRTL,
}: {
  currentId: string;
  category: ProductCategory;
  isRTL: boolean;
}) {
  const { data: allProducts, isLoading } = useProducts(category);

  const related = allProducts
    ?.filter((p) => p.id !== currentId && p.isActive)
    .slice(0, 4);

  if (isLoading) {
    return (
      <section
        className="mt-12 pt-10 border-t border-border"
        data-ocid="related_products.section"
      >
        <Skeleton className="h-7 w-48 mb-6" />
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {[1, 2, 3, 4].map((i) => (
            <Skeleton key={i} className="aspect-[4/5] rounded-xl" />
          ))}
        </div>
      </section>
    );
  }

  if (!related?.length) return null;

  const sectionTitle = isRTL ? "منتجات ذات صلة" : "Related Products";

  return (
    <motion.section
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.4 }}
      className="mt-12 pt-10 border-t border-border"
      data-ocid="related_products.section"
    >
      <div className="flex items-center justify-between mb-6">
        <h2 className="font-display text-xl font-bold text-foreground">
          {sectionTitle}
        </h2>
        <Link to="/">
          <Button
            type="button"
            variant="ghost"
            size="sm"
            className="text-accent hover:text-accent gap-1 text-sm"
            data-ocid="related_products.view_all_button"
          >
            {isRTL ? "عرض الكل" : "View All"}
            {isRTL ? (
              <ArrowLeft className="w-3.5 h-3.5" />
            ) : (
              <ArrowRight className="w-3.5 h-3.5" />
            )}
          </Button>
        </Link>
      </div>
      <div
        className="grid grid-cols-2 md:grid-cols-4 gap-4"
        data-ocid="related_products.list"
      >
        {related.map((product, index) => (
          <ProductCard key={product.id} product={product} index={index + 1} />
        ))}
      </div>
    </motion.section>
  );
}

// ─── Main Page ────────────────────────────────────────────────────────────────
export function ProductDetailPage() {
  const { id } = useParams({ from: "/product/$id" });
  const { t, lang, isRTL } = useI18n();
  const { isLoggedIn } = useAuth();
  const [activeImage, setActiveImage] = useState(0);

  const { data: product, isLoading } = useProduct(id);

  const title = product
    ? lang === "ar" && product.titleAr
      ? product.titleAr
      : product.title
    : "";

  const description = product
    ? lang === "ar" && product.descriptionAr
      ? product.descriptionAr
      : product.description
    : "";

  const displayPrice = product
    ? new Intl.NumberFormat(lang === "ar" ? "ar-SA" : "en-SA", {
        minimumFractionDigits: 0,
        maximumFractionDigits: 2,
      }).format(product.price)
    : "";

  const images =
    product && product.images.length > 0
      ? product.images
      : ["/assets/images/placeholder.svg"];

  return (
    <Layout>
      <div
        className="bg-background min-h-screen"
        data-ocid="product_detail.page"
      >
        <div className="container py-6">
          {/* Back button */}
          <Link to="/">
            <Button
              type="button"
              variant="ghost"
              size="sm"
              className="mb-6 gap-2 text-muted-foreground hover:text-foreground"
              data-ocid="product_detail.back_button"
            >
              {isRTL ? (
                <ArrowRight className="w-4 h-4" />
              ) : (
                <ArrowLeft className="w-4 h-4" />
              )}
              {isRTL ? "العودة للتصفح" : "Back to Browse"}
            </Button>
          </Link>

          {isLoading ? (
            <DetailSkeleton />
          ) : !product ? (
            <NotFound isRTL={isRTL} />
          ) : (
            <>
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-12">
                {/* ── Images ── */}
                <motion.div
                  initial={{ opacity: 0, x: isRTL ? 20 : -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ duration: 0.4 }}
                  className="flex flex-col gap-3"
                >
                  {/* Main image */}
                  <div className="relative rounded-2xl overflow-hidden border border-border bg-muted aspect-square">
                    <img
                      src={images[activeImage] ?? images[0]}
                      alt={title}
                      className="w-full h-full object-cover"
                      onError={(e) => {
                        (e.currentTarget as HTMLImageElement).src =
                          "/assets/images/placeholder.svg";
                      }}
                    />
                    {product.isFeatured && (
                      <div className="absolute top-3 start-3 flex items-center gap-1 rounded-full bg-accent px-3 py-1 text-sm font-semibold text-accent-foreground shadow">
                        <Star className="w-3.5 h-3.5 fill-current" />
                        {lang === "ar" ? "منتج مميز" : "Featured"}
                      </div>
                    )}
                  </div>

                  {/* Thumbnail strip (only when multiple images) */}
                  {images.length > 1 && (
                    <div className="flex gap-2 overflow-x-auto scrollbar-none">
                      {images.map((img, i) => (
                        <button
                          key={img || `img-${i}`}
                          type="button"
                          onClick={() => setActiveImage(i)}
                          className={`shrink-0 w-16 h-16 rounded-lg overflow-hidden border-2 transition-colors duration-200 ${
                            activeImage === i
                              ? "border-accent"
                              : "border-border hover:border-muted-foreground"
                          }`}
                          data-ocid={`product_detail.thumb.${i + 1}`}
                        >
                          <img
                            src={img}
                            alt={`${title} ${i + 1}`}
                            className="w-full h-full object-cover"
                          />
                        </button>
                      ))}
                    </div>
                  )}
                </motion.div>

                {/* ── Details ── */}
                <motion.div
                  initial={{ opacity: 0, x: isRTL ? -20 : 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ duration: 0.4, delay: 0.1 }}
                  className="flex flex-col gap-5"
                >
                  {/* Category badge + ID */}
                  <div className="flex items-center gap-2 flex-wrap">
                    <span
                      className={`inline-flex items-center gap-1.5 text-sm font-medium px-3 py-1 rounded-full border ${
                        CATEGORY_STYLE[product.category]
                      }`}
                      data-ocid="product_detail.category_badge"
                    >
                      <span>{CATEGORY_ICON[product.category]}</span>
                      {t[product.category as keyof typeof t] as string}
                    </span>
                    <Badge
                      variant="secondary"
                      className="text-xs flex items-center gap-1"
                    >
                      <Tag className="w-3 h-3" />#
                      {product.id.slice(0, 8).toUpperCase()}
                    </Badge>
                  </div>

                  {/* Title */}
                  <h1 className="font-display text-2xl md:text-3xl font-bold text-foreground leading-snug">
                    {title}
                  </h1>

                  {/* Price */}
                  <div className="flex items-baseline gap-2">
                    <span
                      className="text-3xl font-bold text-foreground"
                      data-ocid="product_detail.price"
                    >
                      {displayPrice}
                    </span>
                    <span className="text-lg text-muted-foreground">
                      {t.currency}
                    </span>
                  </div>

                  <Separator />

                  {/* Description */}
                  <div>
                    <h3 className="text-sm font-semibold text-muted-foreground uppercase tracking-wide mb-2">
                      {lang === "ar" ? "الوصف" : "Description"}
                    </h3>
                    <p className="text-foreground leading-relaxed text-sm md:text-base break-words">
                      {description}
                    </p>
                  </div>

                  <Separator />

                  {/* Payment methods */}
                  {product.paymentMethods.length > 0 && (
                    <Card
                      className="border border-border bg-muted/30"
                      data-ocid="product_detail.payment_methods"
                    >
                      <CardContent className="p-4">
                        <div className="flex items-center gap-2 mb-3">
                          <CreditCard className="w-4 h-4 text-accent" />
                          <h3 className="text-sm font-semibold text-foreground">
                            {t.paymentMethods}
                          </h3>
                        </div>
                        <div className="flex flex-wrap gap-2">
                          {product.paymentMethods.map((method) => (
                            <Badge
                              key={method}
                              variant="outline"
                              className="text-xs bg-card"
                            >
                              {method}
                            </Badge>
                          ))}
                        </div>
                      </CardContent>
                    </Card>
                  )}

                  {/* Seller info */}
                  <Card
                    className="border border-border bg-card"
                    data-ocid="product_detail.seller_card"
                  >
                    <CardContent className="p-4 flex flex-col gap-3">
                      <div className="flex items-center gap-2">
                        <Building2 className="w-4 h-4 text-accent" />
                        <h3 className="text-sm font-semibold text-foreground">
                          {lang === "ar"
                            ? "معلومات البائع"
                            : "Seller Information"}
                        </h3>
                      </div>
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-full bg-accent/15 flex items-center justify-center shrink-0">
                          <span className="text-lg">🏪</span>
                        </div>
                        <div className="min-w-0">
                          <p className="font-semibold text-foreground truncate">
                            {product.sellerName
                              ? product.sellerName
                              : lang === "ar"
                                ? "بائع مجهول"
                                : "Unknown Seller"}
                          </p>
                          <p className="text-xs text-muted-foreground">
                            {lang === "ar" ? "بائع موثّق" : "Verified Seller"}
                          </p>
                        </div>
                      </div>

                      {isLoggedIn ? (
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          className="gap-2 w-full border-accent/40 text-accent hover:bg-accent hover:text-accent-foreground transition-colors"
                          data-ocid="product_detail.contact_seller_button"
                          onClick={() => {
                            toast(
                              lang === "ar"
                                ? `تواصل مع البائع: ${product.sellerName}`
                                : `Contact Seller: ${product.sellerName}`,
                            );
                          }}
                        >
                          <Phone className="w-4 h-4" />
                          {lang === "ar" ? "تواصل مع البائع" : "Contact Seller"}
                        </Button>
                      ) : (
                        <Link to="/">
                          <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            className="gap-2 w-full"
                            data-ocid="product_detail.login_prompt_button"
                          >
                            {lang === "ar"
                              ? "سجّل دخولك للتواصل مع البائع"
                              : "Login to contact seller"}
                          </Button>
                        </Link>
                      )}
                    </CardContent>
                  </Card>

                  {/* Location pill — real estate only */}
                  {product.category === "real_estate" && (
                    <div className="flex items-center gap-2 text-sm text-muted-foreground">
                      <MapPin className="w-4 h-4 text-accent shrink-0" />
                      <span>
                        {lang === "ar"
                          ? "المملكة العربية السعودية"
                          : "Saudi Arabia"}
                      </span>
                    </div>
                  )}
                </motion.div>
              </div>

              {/* ── Related Products ── */}
              <RelatedProducts
                currentId={product.id}
                category={product.category}
                isRTL={isRTL}
              />
            </>
          )}
        </div>
      </div>
    </Layout>
  );
}
