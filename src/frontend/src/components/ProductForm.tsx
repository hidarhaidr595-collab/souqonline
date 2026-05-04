import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Loader2, Plus, Trash2 } from "lucide-react";
import { useState } from "react";
import { useI18n } from "../i18n";
import type { Product, ProductCategory } from "../types";

export interface ProductFormValues {
  title: string;
  titleAr: string;
  description: string;
  descriptionAr: string;
  price: string;
  category: ProductCategory;
  imageUrl: string;
  paymentMethods: string[];
}

interface ProductFormProps {
  initialValues?: Partial<ProductFormValues>;
  onSubmit: (values: ProductFormValues) => void;
  onCancel?: () => void;
  isLoading?: boolean;
  submitLabel?: string;
}

const CATEGORIES: ProductCategory[] = [
  "clothing",
  "food",
  "electronics",
  "real_estate",
];

const INITIAL: ProductFormValues = {
  title: "",
  titleAr: "",
  description: "",
  descriptionAr: "",
  price: "",
  category: "electronics",
  imageUrl: "",
  paymentMethods: [""],
};

function fieldError(touched: boolean, value: string) {
  return touched && !value.trim();
}

export function productToFormValues(product: Product): ProductFormValues {
  return {
    title: product.title,
    titleAr: product.titleAr,
    description: product.description,
    descriptionAr: product.descriptionAr,
    price: String(product.price),
    category: product.category,
    imageUrl: product.images[0] ?? "",
    paymentMethods:
      product.paymentMethods.length > 0 ? product.paymentMethods : [""],
  };
}

export function ProductForm({
  initialValues,
  onSubmit,
  onCancel,
  isLoading,
  submitLabel,
}: ProductFormProps) {
  const { t, isRTL } = useI18n();
  const [values, setValues] = useState<ProductFormValues>({
    ...INITIAL,
    ...initialValues,
  });
  const [touched, setTouched] = useState<Record<string, boolean>>({});

  const set = (field: keyof ProductFormValues, val: string) =>
    setValues((prev) => ({ ...prev, [field]: val }));
  const touch = (field: string) =>
    setTouched((prev) => ({ ...prev, [field]: true }));

  const addPaymentMethod = () =>
    setValues((prev) => ({
      ...prev,
      paymentMethods: [...prev.paymentMethods, ""],
    }));

  const removePaymentMethod = (idx: number) =>
    setValues((prev) => ({
      ...prev,
      paymentMethods: prev.paymentMethods.filter((_, i) => i !== idx),
    }));

  const setPaymentMethod = (idx: number, val: string) =>
    setValues((prev) => ({
      ...prev,
      paymentMethods: prev.paymentMethods.map((m, i) => (i === idx ? val : m)),
    }));

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const allTouched: Record<string, boolean> = {
      title: true,
      titleAr: true,
      price: true,
      category: true,
    };
    setTouched(allTouched);
    if (!values.title.trim() || !values.titleAr.trim() || !values.price.trim())
      return;
    if (Number.isNaN(Number(values.price)) || Number(values.price) <= 0) return;
    onSubmit(values);
  };

  const priceInvalid =
    touched.price &&
    (Number.isNaN(Number(values.price)) || Number(values.price) <= 0);

  return (
    <form
      onSubmit={handleSubmit}
      className="space-y-5"
      dir={isRTL ? "rtl" : "ltr"}
    >
      {/* Title row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="space-y-1.5">
          <Label htmlFor="pf-title">
            {t.name} ({"EN"})<span className="text-destructive ms-0.5">*</span>
          </Label>
          <Input
            id="pf-title"
            value={values.title}
            onChange={(e) => set("title", e.target.value)}
            onBlur={() => touch("title")}
            placeholder="Product Title"
            data-ocid="product_form.title_input"
          />
          {fieldError(touched.title ?? false, values.title) && (
            <p
              className="text-xs text-destructive"
              data-ocid="product_form.title_input.field_error"
            >
              {t.required}
            </p>
          )}
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="pf-title-ar">
            {t.name} ({"AR"})<span className="text-destructive ms-0.5">*</span>
          </Label>
          <Input
            id="pf-title-ar"
            value={values.titleAr}
            onChange={(e) => set("titleAr", e.target.value)}
            onBlur={() => touch("titleAr")}
            placeholder="اسم المنتج"
            className="text-right"
            data-ocid="product_form.title_ar_input"
          />
          {fieldError(touched.titleAr ?? false, values.titleAr) && (
            <p
              className="text-xs text-destructive"
              data-ocid="product_form.title_ar_input.field_error"
            >
              {t.required}
            </p>
          )}
        </div>
      </div>

      {/* Description row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="space-y-1.5">
          <Label htmlFor="pf-desc">{t.descriptionLabel} (EN)</Label>
          <Textarea
            id="pf-desc"
            value={values.description}
            onChange={(e) => set("description", e.target.value)}
            placeholder="Product description..."
            rows={3}
            data-ocid="product_form.desc_input"
          />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="pf-desc-ar">{t.descriptionLabel} (AR)</Label>
          <Textarea
            id="pf-desc-ar"
            value={values.descriptionAr}
            onChange={(e) => set("descriptionAr", e.target.value)}
            placeholder="وصف المنتج..."
            rows={3}
            className="text-right"
            data-ocid="product_form.desc_ar_input"
          />
        </div>
      </div>

      {/* Price + Category */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="space-y-1.5">
          <Label htmlFor="pf-price">
            {t.price}
            <span className="text-destructive ms-0.5">*</span>
          </Label>
          <Input
            id="pf-price"
            type="number"
            min="0"
            step="0.01"
            value={values.price}
            onChange={(e) => set("price", e.target.value)}
            onBlur={() => touch("price")}
            placeholder="0.00"
            data-ocid="product_form.price_input"
          />
          {priceInvalid && (
            <p
              className="text-xs text-destructive"
              data-ocid="product_form.price_input.field_error"
            >
              {isRTL ? "يرجى إدخال سعر صحيح" : "Enter a valid price"}
            </p>
          )}
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="pf-category">
            {t.categoryLabel}
            <span className="text-destructive ms-0.5">*</span>
          </Label>
          <Select
            value={values.category}
            onValueChange={(v) => set("category", v as ProductCategory)}
          >
            <SelectTrigger
              id="pf-category"
              data-ocid="product_form.category_select"
            >
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {CATEGORIES.map((cat) => (
                <SelectItem key={cat} value={cat}>
                  {t[cat as keyof typeof t] as string}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      {/* Image URL */}
      <div className="space-y-1.5">
        <Label htmlFor="pf-image">{isRTL ? "رابط الصورة" : "Image URL"}</Label>
        <Input
          id="pf-image"
          value={values.imageUrl}
          onChange={(e) => set("imageUrl", e.target.value)}
          placeholder="https://example.com/image.jpg"
          data-ocid="product_form.image_url_input"
        />
      </div>

      {/* Payment Methods */}
      <div className="space-y-2">
        <Label>{t.paymentMethods}</Label>
        {values.paymentMethods.map((method, idx) => (
          <div key={method || `pm-${idx}`} className="flex items-center gap-2">
            <Input
              value={method}
              onChange={(e) => setPaymentMethod(idx, e.target.value)}
              placeholder={isRTL ? "مثال: تحويل بنكي" : "e.g. Bank Transfer"}
              data-ocid={`product_form.payment_method.${idx + 1}`}
            />
            {values.paymentMethods.length > 1 && (
              <Button
                type="button"
                variant="ghost"
                size="icon"
                onClick={() => removePaymentMethod(idx)}
                className="text-destructive hover:text-destructive shrink-0"
                data-ocid={`product_form.remove_payment.${idx + 1}`}
              >
                <Trash2 className="w-4 h-4" />
              </Button>
            )}
          </div>
        ))}
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={addPaymentMethod}
          className="gap-2 text-muted-foreground"
          data-ocid="product_form.add_payment_button"
        >
          <Plus className="w-4 h-4" />
          {isRTL ? "إضافة طريقة دفع" : "Add Payment Method"}
        </Button>
      </div>

      {/* Actions */}
      <div className="flex items-center gap-3 pt-2">
        <Button
          type="submit"
          disabled={isLoading}
          className="bg-accent hover:bg-accent/90 text-accent-foreground gap-2"
          data-ocid="product_form.submit_button"
        >
          {isLoading && <Loader2 className="w-4 h-4 animate-spin" />}
          {submitLabel ?? t.save}
        </Button>
        {onCancel && (
          <Button
            type="button"
            variant="outline"
            onClick={onCancel}
            data-ocid="product_form.cancel_button"
          >
            {t.cancel}
          </Button>
        )}
      </div>
    </form>
  );
}
