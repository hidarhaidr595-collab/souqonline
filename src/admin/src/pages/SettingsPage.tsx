import { useAdminAuth } from "@/hooks/use-auth";
import { useAdminSettings, useSetAdminSettings } from "@/hooks/use-backend";
import { useI18n } from "@/i18n";
import type { CategoryFees } from "@/types";
import {
  AlertCircle,
  CreditCard,
  FileText,
  LayoutGrid,
  PlusCircle,
  Save,
  Trash2,
} from "lucide-react";
import { useEffect, useState } from "react";
import { toast } from "sonner";

const CATEGORY_ICONS: Record<keyof CategoryFees, string> = {
  clothing: "👗",
  food: "🍽️",
  electronics: "💻",
  realEstate: "🏢",
};

export function SettingsPage() {
  const { t, isRTL } = useI18n();
  const { adminRole } = useAdminAuth();
  const { data: settings, isLoading } = useAdminSettings();
  const saveMutation = useSetAdminSettings();

  const [methods, setMethods] = useState<string[]>([]);
  const [newMethod, setNewMethod] = useState("");
  const [description, setDescription] = useState("");
  const [fees, setFees] = useState<CategoryFees>({
    clothing: 0n,
    food: 0n,
    electronics: 0n,
    realEstate: 0n,
  });

  // Role guard — Moderators cannot access settings
  const canAccess = adminRole === "SuperAdmin" || adminRole === "FinanceAdmin";

  useEffect(() => {
    if (!settings) return;
    setMethods(settings.marketplaceFeePaymentMethods);
    setDescription(settings.platformFeeDescription);
    setFees(settings.categoryFees);
  }, [settings]);

  const handleAddMethod = () => {
    const trimmed = newMethod.trim();
    if (!trimmed || methods.includes(trimmed)) return;
    setMethods([...methods, trimmed]);
    setNewMethod("");
  };

  const handleRemoveMethod = (m: string) => {
    setMethods(methods.filter((x) => x !== m));
  };

  const handleSave = async () => {
    try {
      await saveMutation.mutateAsync({
        methods,
        categoryFees: fees,
        platformFeeDescription: description,
      });
      toast.success(t.success);
    } catch {
      toast.error(t.error);
    }
  };

  const feeCategories: { key: keyof CategoryFees; label: string }[] = [
    { key: "clothing", label: t.clothing },
    { key: "food", label: t.food },
    { key: "electronics", label: t.electronics },
    { key: "realEstate", label: t.realEstate },
  ];

  if (!canAccess) {
    return (
      <div
        data-ocid="settings.unauthorized"
        className="flex flex-col items-center justify-center py-24 text-center gap-4"
      >
        <div className="w-16 h-16 rounded-full bg-destructive/10 flex items-center justify-center">
          <AlertCircle className="w-8 h-8 text-destructive" />
        </div>
        <div>
          <p className="text-base font-semibold text-foreground">
            {t.unauthorized}
          </p>
          <p className="text-sm text-muted-foreground mt-1">
            {isRTL
              ? "هذه الصفحة متاحة للمدراء الماليين والمدراء العامين فقط"
              : "This page is only accessible to Finance Admins and Super Admins"}
          </p>
        </div>
      </div>
    );
  }

  if (isLoading) {
    return (
      <div className="space-y-4" data-ocid="settings.loading_state">
        <div className="h-7 w-48 bg-muted rounded-lg animate-pulse" />
        {[1, 2, 3].map((i) => (
          <div
            key={i}
            className="bg-card border border-border rounded-xl h-32 animate-pulse"
          />
        ))}
      </div>
    );
  }

  return (
    <div data-ocid="settings.page" className="max-w-2xl space-y-6">
      {/* Page header */}
      <div>
        <h1 className="text-xl font-display font-bold text-foreground">
          {t.settings}
        </h1>
        <p className="text-sm text-muted-foreground mt-1">{t.settingsDesc}</p>
      </div>

      {/* ── Category Fees ─────────────────────────────── */}
      <section
        data-ocid="settings.fees_section"
        className="bg-card border border-border rounded-xl shadow-panel overflow-hidden"
      >
        <div className="flex items-center gap-2.5 px-5 py-4 border-b border-border bg-muted/30">
          <LayoutGrid className="w-4 h-4 text-primary shrink-0" />
          <h2 className="font-semibold text-foreground text-sm">
            {t.categoryFees}
          </h2>
        </div>
        <div className="divide-y divide-border">
          {feeCategories.map(({ key, label }) => (
            <div
              key={key}
              className="flex items-center gap-4 px-5 py-3.5 hover:bg-muted/20 transition-smooth"
            >
              <span
                className="text-xl w-7 text-center shrink-0"
                aria-hidden="true"
              >
                {CATEGORY_ICONS[key]}
              </span>
              <span className="text-sm font-medium text-foreground flex-1 min-w-0">
                {label}
              </span>
              <div className="flex items-center gap-2 shrink-0">
                <div className="relative flex items-center">
                  <label
                    htmlFor={`settings_fee_${key}_input`}
                    className="sr-only"
                  >
                    {label}
                  </label>
                  <input
                    id={`settings_fee_${key}_input`}
                    type="number"
                    min="0"
                    step="1"
                    value={fees[key].toString()}
                    onChange={(e) =>
                      setFees((prev) => ({
                        ...prev,
                        [key]: BigInt(
                          Math.max(0, Number.parseInt(e.target.value || "0")),
                        ),
                      }))
                    }
                    data-ocid={`settings.fee_${key}_input`}
                    className="w-28 border border-input rounded-lg px-3 py-1.5 text-sm font-mono bg-background focus:outline-none focus:ring-2 focus:ring-ring text-end"
                    style={{ fontFamily: "var(--font-mono)" }}
                  />
                </div>
                <span className="text-xs font-medium text-muted-foreground w-8">
                  {t.currency}
                </span>
              </div>
            </div>
          ))}
        </div>
        <div className="px-5 py-3 bg-muted/20 border-t border-border">
          <p className="text-xs text-muted-foreground">
            {isRTL
              ? "هذه الرسوم تُطبَّق شهرياً على كل بائع حسب فئة منتجاته"
              : "These fees are applied monthly per seller based on their product category"}
          </p>
        </div>
      </section>

      {/* ── Payment Methods ───────────────────────────── */}
      <section
        data-ocid="settings.payment_methods_section"
        className="bg-card border border-border rounded-xl shadow-panel overflow-hidden"
      >
        <div className="flex items-center gap-2.5 px-5 py-4 border-b border-border bg-muted/30">
          <CreditCard className="w-4 h-4 text-primary shrink-0" />
          <h2 className="font-semibold text-foreground text-sm">
            {t.paymentMethods}
          </h2>
          {methods.length > 0 && (
            <span className="ms-auto inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium bg-primary/10 text-primary">
              {methods.length}
            </span>
          )}
        </div>

        {methods.length === 0 ? (
          <div
            data-ocid="settings.methods_empty_state"
            className="flex flex-col items-center justify-center py-10 gap-2 text-center px-6"
          >
            <CreditCard className="w-8 h-8 text-muted-foreground/40" />
            <p className="text-sm text-muted-foreground">
              {isRTL ? "لم تُضَف طرق دفع بعد" : "No payment methods added yet"}
            </p>
          </div>
        ) : (
          <ul className="divide-y divide-border">
            {methods.map((m, idx) => (
              <li
                key={m}
                data-ocid={`settings.method_item.${idx + 1}`}
                className="flex items-center justify-between px-5 py-3 hover:bg-muted/20 transition-smooth gap-3"
              >
                <div className="flex items-center gap-2 min-w-0">
                  <span
                    className="w-1.5 h-1.5 rounded-full bg-primary shrink-0"
                    aria-hidden="true"
                  />
                  <span className="text-sm text-foreground truncate">{m}</span>
                </div>
                <button
                  type="button"
                  onClick={() => handleRemoveMethod(m)}
                  data-ocid={`settings.remove_method_button.${idx + 1}`}
                  aria-label={`${t.removePaymentMethod} ${m}`}
                  className="shrink-0 flex items-center gap-1 text-xs text-destructive hover:text-destructive/80 transition-smooth px-2 py-1 rounded-md hover:bg-destructive/10"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>{t.removePaymentMethod}</span>
                </button>
              </li>
            ))}
          </ul>
        )}

        <div className="px-5 py-4 border-t border-border bg-muted/10">
          <div className="flex gap-2">
            <input
              type="text"
              value={newMethod}
              onChange={(e) => setNewMethod(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && handleAddMethod()}
              data-ocid="settings.new_method_input"
              placeholder={
                isRTL
                  ? "مثال: محفظة إلكترونية، بنك التجاري..."
                  : "e.g. Bank Transfer, STC Pay..."
              }
              className="flex-1 min-w-0 border border-input rounded-lg px-3 py-2 text-sm bg-background focus:outline-none focus:ring-2 focus:ring-ring"
            />
            <button
              type="button"
              onClick={handleAddMethod}
              disabled={!newMethod.trim()}
              data-ocid="settings.add_method_button"
              className="shrink-0 flex items-center gap-1.5 px-3.5 py-2 bg-primary text-primary-foreground rounded-lg text-sm font-medium hover:opacity-90 disabled:opacity-40 transition-smooth"
            >
              <PlusCircle className="w-4 h-4" />
              <span>{isRTL ? "إضافة" : "Add"}</span>
            </button>
          </div>
        </div>
      </section>

      {/* ── Platform Fee Description ──────────────────── */}
      <section
        data-ocid="settings.description_section"
        className="bg-card border border-border rounded-xl shadow-panel overflow-hidden"
      >
        <div className="flex items-center gap-2.5 px-5 py-4 border-b border-border bg-muted/30">
          <FileText className="w-4 h-4 text-primary shrink-0" />
          <h2 className="font-semibold text-foreground text-sm">
            {t.platformFeeDescription}
          </h2>
        </div>
        <div className="p-5">
          <textarea
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            data-ocid="settings.description_textarea"
            rows={4}
            placeholder={
              isRTL
                ? "أدخل التعليمات التي ستظهر للبائعين حول كيفية دفع رسوم المنصة..."
                : "Enter instructions shown to sellers about how to pay platform fees..."
            }
            className="w-full border border-input rounded-lg px-3 py-2.5 text-sm bg-background focus:outline-none focus:ring-2 focus:ring-ring resize-none leading-relaxed"
          />
          <p className="text-xs text-muted-foreground mt-2">
            {isRTL
              ? "هذا النص يظهر للبائعين في صفحة دفع رسوم الاشتراك"
              : "This text is shown to sellers on the subscription fee payment page"}
          </p>
        </div>
      </section>

      {/* ── Save ──────────────────────────────────────── */}
      <div className="flex items-center justify-end gap-3 pb-4">
        {saveMutation.isSuccess && (
          <span
            data-ocid="settings.success_state"
            className="text-sm text-success flex items-center gap-1.5"
          >
            <span className="w-1.5 h-1.5 rounded-full bg-success inline-block" />
            {t.success}
          </span>
        )}
        {saveMutation.isError && (
          <span
            data-ocid="settings.error_state"
            className="text-sm text-destructive flex items-center gap-1.5"
          >
            <AlertCircle className="w-3.5 h-3.5" />
            {t.error}
          </span>
        )}
        <button
          type="button"
          onClick={handleSave}
          disabled={saveMutation.isPending}
          data-ocid="settings.save_button"
          className="flex items-center gap-2 bg-primary text-primary-foreground rounded-lg py-2.5 px-6 text-sm font-medium hover:opacity-90 disabled:opacity-50 transition-smooth shadow-subtle"
        >
          {saveMutation.isPending ? (
            <>
              <span className="w-4 h-4 border-2 border-primary-foreground border-t-transparent rounded-full animate-spin" />
              <span>{t.loading}</span>
            </>
          ) : (
            <>
              <Save className="w-4 h-4" />
              <span>{t.save}</span>
            </>
          )}
        </button>
      </div>
    </div>
  );
}
