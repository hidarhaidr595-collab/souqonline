import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { Textarea } from "@/components/ui/textarea";
import { DollarSign, Plus, X } from "lucide-react";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { useAdminSettings, useSetAdminSettings } from "../hooks/use-backend";
import { useI18n } from "../i18n";

export function AdminSettingsPanel() {
  const { lang } = useI18n();
  const { data: settings, isLoading } = useAdminSettings();
  const saveMutation = useSetAdminSettings();

  const SAMPLE_METHODS = [
    "Bank Transfer / \u062a\u062d\u0648\u064a\u0644 \u0628\u0646\u0643\u064a",
    "STC Pay",
    "Cash on Delivery / \u0627\u0644\u062f\u0641\u0639 \u0639\u0646\u062f \u0627\u0644\u062a\u0633\u0644\u064a\u0645",
  ];

  const [methods, setMethods] = useState<string[]>(SAMPLE_METHODS);
  const [categoryFees, setCategoryFees] = useState({
    clothing: 0,
    food: 0,
    electronics: 0,
    realEstate: 0,
  });
  const [feeDesc, setFeeDesc] = useState<string>("");
  const [newMethod, setNewMethod] = useState("");
  const [dirty, setDirty] = useState(false);

  // Sync from backend when loaded
  useEffect(() => {
    if (settings && !dirty) {
      if (settings.marketplaceFeePaymentMethods.length > 0)
        setMethods(settings.marketplaceFeePaymentMethods);
      setCategoryFees(settings.categoryFees);
      setFeeDesc(settings.platformFeeDescription);
    }
  }, [settings, dirty]);

  const handleAddMethod = () => {
    if (!newMethod.trim()) return;
    setMethods((prev) => [...prev, newMethod.trim()]);
    setNewMethod("");
    setDirty(true);
  };

  const handleDeleteMethod = (m: string) => {
    setMethods((prev) => prev.filter((x) => x !== m));
    setDirty(true);
  };

  const handleFeeChange = (key: keyof typeof categoryFees, val: number) => {
    setCategoryFees((prev) => ({ ...prev, [key]: val }));
    setDirty(true);
  };

  const handleSave = () => {
    saveMutation.mutate(
      {
        marketplaceFeePaymentMethods: methods,
        categoryFees,
        platformFeeDescription: feeDesc,
      },
      {
        onSuccess: () => {
          toast.success(
            lang === "ar"
              ? "\u062a\u0645 \u062d\u0641\u0638 \u0627\u0644\u0625\u0639\u062f\u0627\u062f\u0627\u062a"
              : "Settings saved",
          );
          setDirty(false);
        },
        onError: () =>
          toast.error(
            lang === "ar"
              ? "\u062d\u062f\u062b \u062e\u0637\u0623 \u0623\u062b\u0646\u0627\u0621 \u0627\u0644\u062d\u0641\u0638"
              : "Failed to save settings",
          ),
      },
    );
  };

  const categoryLabels: Record<string, { en: string; ar: string }> = {
    clothing: { en: "Clothing", ar: "\u0645\u0644\u0627\u0628\u0633" },
    food: { en: "Food", ar: "\u0637\u0639\u0627\u0645" },
    electronics: {
      en: "Electronics",
      ar: "\u0625\u0644\u0643\u062a\u0631\u0648\u0646\u064a\u0627\u062a",
    },
    realEstate: {
      en: "Real Estate",
      ar: "\u0639\u0642\u0627\u0631\u0627\u062a",
    },
  };

  return (
    <div className="space-y-6 max-w-2xl">
      {/* Payment Methods */}
      <div className="rounded-lg border border-border bg-card overflow-hidden">
        <div className="px-4 py-3 border-b border-border bg-muted/30">
          <h2 className="font-semibold text-foreground">
            {lang === "ar"
              ? "\u0637\u0631\u0642 \u062f\u0641\u0639 \u0631\u0633\u0648\u0645 \u0627\u0644\u0645\u0646\u0635\u0629"
              : "Platform Fee Payment Methods"}
          </h2>
          <p className="text-xs text-muted-foreground mt-0.5">
            {lang === "ar"
              ? "\u0637\u0631\u0642 \u0627\u0644\u062f\u0641\u0639 \u0627\u0644\u062a\u064a \u064a\u0633\u062a\u062e\u062f\u0645\u0647\u0627 \u0627\u0644\u0628\u0627\u0626\u0639\u0648\u0646 \u0644\u0633\u062f\u0627\u062f \u0631\u0633\u0648\u0645 \u0627\u0644\u0645\u0646\u0635\u0629"
              : "Payment methods sellers use to pay platform fees"}
          </p>
        </div>

        {isLoading ? (
          <div
            className="p-4 space-y-3"
            data-ocid="admin.settings.loading_state"
          >
            {[1, 2, 3].map((n) => (
              <Skeleton key={n} className="h-12 w-full" />
            ))}
          </div>
        ) : methods.length === 0 ? (
          <div
            className="p-10 text-center"
            data-ocid="admin.settings.empty_state"
          >
            <p className="text-muted-foreground">
              {lang === "ar"
                ? "\u0644\u0627 \u062a\u0648\u062c\u062f \u0637\u0631\u0642 \u062f\u0641\u0639 \u062d\u062a\u0649 \u0627\u0644\u0622\u0646"
                : "No payment methods yet"}
            </p>
          </div>
        ) : (
          <div className="divide-y divide-border">
            {methods.map((method, idx) => (
              <div
                key={method}
                className="flex items-center justify-between gap-3 px-4 py-3 hover:bg-muted/20 transition-colors"
                data-ocid={`admin.settings.method.item.${idx + 1}`}
              >
                <span className="font-medium text-sm flex-1 min-w-0 truncate">
                  {method}
                </span>
                <Button
                  type="button"
                  size="icon"
                  variant="ghost"
                  className="h-7 w-7 text-muted-foreground hover:text-destructive shrink-0"
                  onClick={() => handleDeleteMethod(method)}
                  data-ocid={`admin.settings.delete_button.${idx + 1}`}
                  aria-label={
                    lang === "ar"
                      ? "\u062d\u0630\u0641 \u0637\u0631\u064a\u0642\u0629 \u0627\u0644\u062f\u0641\u0639"
                      : "Delete payment method"
                  }
                >
                  <X className="h-3.5 w-3.5" />
                </Button>
              </div>
            ))}
          </div>
        )}

        {/* Add method inline */}
        <div className="px-4 py-3 border-t border-border bg-muted/10">
          <div className="flex gap-2">
            <Input
              value={newMethod}
              onChange={(e) => setNewMethod(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && handleAddMethod()}
              placeholder={
                lang === "ar"
                  ? "\u0645\u062b\u0627\u0644: \u062a\u062d\u0648\u064a\u0644 \u0628\u0646\u0643\u064a \u2014 IBAN: SA1234..."
                  : "e.g. Bank Transfer \u2014 IBAN: SA1234..."
              }
              className="flex-1 h-8 text-sm"
              data-ocid="admin.settings.method_name.input"
            />
            <Button
              type="button"
              size="sm"
              onClick={handleAddMethod}
              disabled={!newMethod.trim()}
              data-ocid="admin.settings.add_method_button"
            >
              <Plus className="h-4 w-4 me-1" />
              {lang === "ar" ? "\u0625\u0636\u0627\u0641\u0629" : "Add"}
            </Button>
          </div>
        </div>
      </div>

      {/* Per-Category Fees */}
      <div className="rounded-lg border border-border bg-card p-4 space-y-4">
        <div>
          <h3 className="font-semibold text-foreground">
            {lang === "ar"
              ? "\u0631\u0633\u0648\u0645 \u0627\u0644\u0645\u0646\u0635\u0629 \u0644\u0643\u0644 \u0641\u0626\u0629"
              : "Per-Category Platform Fees"}
          </h3>
          <p className="text-xs text-muted-foreground mt-0.5">
            {lang === "ar"
              ? "\u062d\u062f\u062f \u0631\u0633\u0648\u0645 \u0627\u0644\u0627\u0634\u062a\u0631\u0627\u0643 \u0627\u0644\u0634\u0647\u0631\u064a \u0644\u0643\u0644 \u0641\u0626\u0629 \u0628\u0627\u0644\u0631\u064a\u0627\u0644"
              : "Monthly subscription fee per category (in SAR)"}
          </p>
        </div>
        <div className="grid grid-cols-2 gap-3">
          {(Object.keys(categoryFees) as Array<keyof typeof categoryFees>).map(
            (key) => (
              <div key={key} className="space-y-1.5">
                <label
                  htmlFor={`fee-${key}`}
                  className="text-sm font-medium text-foreground"
                >
                  {lang === "ar"
                    ? categoryLabels[key]?.ar
                    : categoryLabels[key]?.en}
                </label>
                <div className="relative">
                  <DollarSign className="absolute start-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                  <Input
                    id={`fee-${key}`}
                    type="number"
                    min={0}
                    step={1}
                    value={categoryFees[key]}
                    onChange={(e) =>
                      handleFeeChange(key, Math.max(0, Number(e.target.value)))
                    }
                    className="ps-9"
                    data-ocid={`admin.settings.fee_${key}.input`}
                  />
                </div>
              </div>
            ),
          )}
        </div>
      </div>

      {/* Platform Fee Description */}
      <div className="rounded-lg border border-border bg-card p-4 space-y-4">
        <div>
          <h3 className="font-semibold text-foreground">
            {lang === "ar"
              ? "\u0648\u0635\u0641 \u0631\u0633\u0648\u0645 \u0627\u0644\u0645\u0646\u0635\u0629"
              : "Platform Fee Description"}
          </h3>
          <p className="text-xs text-muted-foreground mt-0.5">
            {lang === "ar"
              ? "\u0646\u0635 \u064a\u0638\u0647\u0631 \u0644\u0644\u0628\u0627\u0626\u0639\u064a\u0646 \u0641\u064a \u0644\u0648\u062d\u0629 \u062a\u062d\u0643\u0645\u0647\u0645 \u064a\u0634\u0631\u062d \u062a\u0641\u0627\u0635\u064a\u0644 \u0627\u0644\u0631\u0633\u0648\u0645"
              : "Text displayed to sellers in their dashboard explaining fee details"}
          </p>
        </div>
        <Textarea
          rows={3}
          value={feeDesc}
          onChange={(e) => {
            setFeeDesc(e.target.value);
            setDirty(true);
          }}
          placeholder={
            lang === "ar"
              ? "\u0645\u062b\u0627\u0644: \u062a\u062e\u0636\u0639 \u062c\u0645\u064a\u0639 \u0627\u0644\u0645\u0628\u064a\u0639\u0627\u062a \u0644\u0639\u0645\u0648\u0644\u0629 \u0645\u0646\u0635\u0629 \u0628\u0646\u0633\u0628\u0629..."
              : "e.g. All sales are subject to a platform commission of..."
          }
          data-ocid="admin.settings.fee_description.textarea"
        />
      </div>

      {/* Save Button */}
      <div className="flex justify-end">
        <Button
          type="button"
          onClick={handleSave}
          disabled={saveMutation.isPending}
          data-ocid="admin.settings.save_button"
        >
          {saveMutation.isPending
            ? lang === "ar"
              ? "\u062c\u0627\u0631\u064a \u0627\u0644\u062d\u0641\u0638..."
              : "Saving..."
            : lang === "ar"
              ? "\u062d\u0641\u0638 \u0627\u0644\u0625\u0639\u062f\u0627\u062f\u0627\u062a"
              : "Save Settings"}
        </Button>
      </div>
    </div>
  );
}
