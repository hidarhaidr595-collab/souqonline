import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { Fragment, useState } from "react";
import { toast } from "sonner";
import { useRenewSubscription, useSubscriptions } from "../hooks/use-backend";
import { useI18n } from "../i18n";
import type { Subscription, SubscriptionStatus } from "../types";

const SAMPLE_SUBS: (Subscription & {
  sellerName: string;
  sellerNameAr: string;
})[] = [
  {
    id: "sub-1",
    sellerId: "seller-1",
    sellerName: "Tech Store Pro",
    sellerNameAr: "متجر تيك برو",
    status: "active",
    startDate: BigInt(Date.now() - 604800000) * BigInt(1000000),
    endDate: BigInt(Date.now() + 2160000000) * BigInt(1000000),
    monthlyFee: 150,
    paymentMethod: "bank_transfer",
  },
  {
    id: "sub-2",
    sellerId: "seller-2",
    sellerName: "Fashion World",
    sellerNameAr: "عالم الموضة",
    status: "expired",
    startDate: BigInt(Date.now() - 3024000000) * BigInt(1000000),
    endDate: BigInt(Date.now() - 432000000) * BigInt(1000000),
    monthlyFee: 150,
    paymentMethod: "cash",
  },
  {
    id: "sub-3",
    sellerId: "seller-3",
    sellerName: "Real Estate Hub",
    sellerNameAr: "مركز العقارات",
    status: "pending_payment",
    startDate: BigInt(Date.now() - 86400000) * BigInt(1000000),
    endDate: BigInt(Date.now() + 2592000000) * BigInt(1000000),
    monthlyFee: 200,
    paymentMethod: "bank_transfer",
  },
];

function SubStatusBadge({ status }: { status: SubscriptionStatus }) {
  const { t } = useI18n();
  const map = {
    active: "default",
    expired: "destructive",
    pending_payment: "secondary",
  } as const;
  const label = {
    active: t.active,
    expired: t.expired,
    pending_payment: t.pending,
  };
  return <Badge variant={map[status]}>{label[status]}</Badge>;
}

export function AdminSubscriptionsTable() {
  const { lang, t } = useI18n();
  const { data: subs, isLoading } = useSubscriptions();
  const renewMutation = useRenewSubscription();
  const [renewDate, setRenewDate] = useState<Record<string, string>>({});
  const [expandedRow, setExpandedRow] = useState<string | null>(null);

  type ExtendedSub = Subscription & {
    sellerName?: string;
    sellerNameAr?: string;
  };

  const displayData: ExtendedSub[] =
    subs && subs.length > 0 ? subs : SAMPLE_SUBS;

  const handleRenew = (id: string) => {
    renewMutation.mutate(
      { paymentMethodNote: renewDate[id] ?? "manual", sellerId: id },
      {
        onSuccess: () => {
          toast.success(
            lang === "ar" ? "تم تجديد الاشتراك" : "Subscription renewed",
          );
          setExpandedRow(null);
        },
        onError: () => toast.error(t.error),
      },
    );
  };

  return (
    <div className="rounded-lg border border-border bg-card overflow-hidden">
      <div className="px-4 py-3 border-b border-border bg-muted/30">
        <h2 className="font-semibold text-foreground">
          {lang === "ar" ? "اشتراكات البائعين" : "Seller Subscriptions"}
        </h2>
      </div>

      {isLoading ? (
        <div
          className="p-4 space-y-3"
          data-ocid="admin.subscriptions.loading_state"
        >
          {[1, 2, 3].map((n) => (
            <Skeleton key={n} className="h-12 w-full" />
          ))}
        </div>
      ) : displayData.length === 0 ? (
        <div
          className="p-10 text-center"
          data-ocid="admin.subscriptions.empty_state"
        >
          <p className="text-muted-foreground">
            {lang === "ar" ? "لا توجد اشتراكات" : "No subscriptions found"}
          </p>
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border bg-muted/20">
                <th className="px-4 py-3 text-start font-medium text-muted-foreground">
                  {lang === "ar" ? "اسم البائع" : "Seller Name"}
                </th>
                <th className="px-4 py-3 text-start font-medium text-muted-foreground">
                  {lang === "ar" ? "تاريخ التجديد" : "Renewal Date"}
                </th>
                <th className="px-4 py-3 text-start font-medium text-muted-foreground">
                  {lang === "ar" ? "الرسوم الشهرية" : "Monthly Fee"}
                </th>
                <th className="px-4 py-3 text-start font-medium text-muted-foreground">
                  {t.status}
                </th>
                <th className="px-4 py-3 text-start font-medium text-muted-foreground">
                  {t.actions}
                </th>
              </tr>
            </thead>
            <tbody>
              {displayData.map((sub, idx) => (
                <Fragment key={sub.id}>
                  <tr
                    className="border-b border-border last:border-0 hover:bg-muted/20 transition-colors"
                    data-ocid={`admin.subscriptions.item.${idx + 1}`}
                  >
                    <td className="px-4 py-3 font-medium">
                      {lang === "ar"
                        ? (sub.sellerNameAr ?? sub.sellerId)
                        : (sub.sellerName ?? sub.sellerId)}
                    </td>
                    <td className="px-4 py-3 text-muted-foreground">
                      {new Date(
                        Number(sub.endDate) / 1_000_000,
                      ).toLocaleDateString(lang === "ar" ? "ar-SA" : "en-US")}
                    </td>
                    <td className="px-4 py-3 text-muted-foreground tabular-nums">
                      {sub.monthlyFee} {lang === "ar" ? "ر.س" : "SAR"}
                    </td>
                    <td className="px-4 py-3">
                      <SubStatusBadge status={sub.status} />
                    </td>
                    <td className="px-4 py-3">
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() =>
                          setExpandedRow(expandedRow === sub.id ? null : sub.id)
                        }
                        data-ocid={`admin.subscriptions.renew_button.${idx + 1}`}
                      >
                        {lang === "ar" ? "تجديد يدوي" : "Manual Renew"}
                      </Button>
                    </td>
                  </tr>
                  {expandedRow === sub.id && (
                    <tr className="bg-muted/10 border-b border-border">
                      <td colSpan={5} className="px-4 py-3">
                        <div className="flex flex-col gap-2 max-w-sm">
                          <label
                            htmlFor={`renew-date-${sub.id}`}
                            className="text-xs font-medium text-muted-foreground"
                          >
                            {lang === "ar"
                              ? "تاريخ التجديد الجديد"
                              : "New Renewal Date"}
                          </label>
                          <Input
                            id={`renew-date-${sub.id}`}
                            type="date"
                            value={renewDate[sub.id] ?? ""}
                            onChange={(e) =>
                              setRenewDate((p) => ({
                                ...p,
                                [sub.id]: e.target.value,
                              }))
                            }
                            data-ocid={`admin.subscriptions.date_input.${idx + 1}`}
                          />
                          <div className="flex gap-2">
                            <Button
                              size="sm"
                              onClick={() => handleRenew(sub.id)}
                              disabled={
                                renewMutation.isPending || !renewDate[sub.id]
                              }
                              data-ocid={`admin.subscriptions.confirm_button.${idx + 1}`}
                            >
                              {lang === "ar"
                                ? "تأكيد التجديد"
                                : "Confirm Renewal"}
                            </Button>
                            <Button
                              size="sm"
                              variant="ghost"
                              onClick={() => setExpandedRow(null)}
                              data-ocid={`admin.subscriptions.cancel_button.${idx + 1}`}
                            >
                              {t.cancel}
                            </Button>
                          </div>
                        </div>
                      </td>
                    </tr>
                  )}
                </Fragment>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
