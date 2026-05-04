import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Link } from "@tanstack/react-router";
import { Star } from "lucide-react";
import { useI18n } from "../i18n";
import type { Product, ProductCategory } from "../types";

// ─── Category colour map ─────────────────────────────────────────────────────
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

interface ProductCardProps {
  product: Product;
  /** position index for data-ocid */
  index: number;
}

export function ProductCard({ product, index }: ProductCardProps) {
  const { t, lang } = useI18n();

  const title =
    lang === "ar" && product.titleAr ? product.titleAr : product.title;
  const displayPrice = new Intl.NumberFormat(
    lang === "ar" ? "ar-SA" : "en-SA",
    {
      minimumFractionDigits: 0,
      maximumFractionDigits: 2,
    },
  ).format(product.price);

  const coverImage = product.images[0] ?? "/assets/images/placeholder.svg";

  return (
    <Card
      className="group relative overflow-hidden border border-border bg-card hover:shadow-md transition-all duration-300 hover:-translate-y-0.5"
      data-ocid={`product.item.${index}`}
    >
      {/* Featured badge */}
      {product.isFeatured && (
        <div
          className="absolute top-2 start-2 z-10 flex items-center gap-1 rounded-full bg-accent px-2 py-0.5 text-xs font-semibold text-accent-foreground shadow-sm"
          data-ocid={`product.featured_badge.${index}`}
        >
          <Star className="w-3 h-3 fill-current" />
          {lang === "ar" ? "مميز" : "Featured"}
        </div>
      )}

      {/* Product image */}
      <div className="relative overflow-hidden bg-muted aspect-[4/3]">
        <img
          src={coverImage}
          alt={title}
          className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
          onError={(e) => {
            (e.currentTarget as HTMLImageElement).src =
              "/assets/images/placeholder.svg";
          }}
        />
      </div>

      <CardContent className="p-3 flex flex-col gap-2">
        {/* Category + payment icons */}
        <div className="flex items-center justify-between gap-1">
          <span
            className={`inline-flex items-center gap-1 text-xs font-medium px-2 py-0.5 rounded-full border ${
              CATEGORY_STYLE[product.category]
            }`}
          >
            <span>{CATEGORY_ICON[product.category]}</span>
            {t[product.category as keyof typeof t] as string}
          </span>
          {product.paymentMethods.length > 0 && (
            <span className="text-xs text-muted-foreground truncate max-w-[90px]">
              {product.paymentMethods[0]}
              {product.paymentMethods.length > 1 && (
                <span className="text-muted-foreground">
                  {" "}
                  +{product.paymentMethods.length - 1}
                </span>
              )}
            </span>
          )}
        </div>

        {/* Title */}
        <p className="text-sm font-semibold text-foreground leading-snug line-clamp-2 min-h-[2.5rem]">
          {title}
        </p>

        {/* Seller */}
        <p className="text-xs text-muted-foreground truncate">
          {lang === "ar" ? "البائع: " : "Seller: "}
          <span className="font-medium text-foreground">
            {product.sellerName}
          </span>
        </p>

        {/* Price + CTA */}
        <div className="flex items-center justify-between gap-2 pt-1">
          <div className="flex items-baseline gap-1">
            <span className="text-base font-bold text-foreground">
              {displayPrice}
            </span>
            <span className="text-xs text-muted-foreground">{t.currency}</span>
          </div>
          <Link to="/product/$id" params={{ id: product.id }}>
            <Button
              type="button"
              size="sm"
              variant="outline"
              className="text-xs h-7 px-2.5 border-accent text-accent hover:bg-accent hover:text-accent-foreground transition-colors duration-200"
              data-ocid={`product.view_button.${index}`}
            >
              {t.viewDetails}
            </Button>
          </Link>
        </div>
      </CardContent>
    </Card>
  );
}
