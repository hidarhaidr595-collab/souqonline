import { useRenewSubscription, useSubscriptions } from "@/hooks/use-backend";
import { useI18n } from "@/i18n";
import type { Subscription } from "@/types";
import { useState } from "react";
import { toast } from "sonner";

export function SubscriptionsPage() {
  const { t } = useI18n();
  const { data: subscriptions = [], isLoading } = useSubscriptions();
  const renewMutation = useRenewSubscription();
  const [selected, setSelected] = useState<Subscription | null>(null);
  const [renewalDateStr, setRenewalDateStr] = useState("");
  const [paymentNote, setPaymentNote] = useState("");

  const handleRenew = async () => {
    if (!selected || !renewalDateStr) return;
    try {
      const ts = BigInt(new Date(renewalDateStr).getTime()) * 1_000_000n;
      await renewMutation.mutateAsync({
        sellerId: selected.sellerId,
        renewalDate: ts,
        paymentMethodNote: paymentNote.trim() || null,
      });
      toast.success(t.success);
      setSelected(null);
    } catch {
      toast.error(t.error);
    }
  };

  return (
    <div data-ocid="subscriptions.page">
      <div className="mb-6">
        <h1 className="text-xl font-display font-bold text-foreground">
          {t.subscriptions}
        </h1>
        <p className="text-sm text-muted-foreground mt-1">
          {t.subscriptionsDesc}
        </p>
      </div>

      {isLoading ? (
        <LoadingSkeleton />
      ) : subscriptions.length === 0 ? (
        <EmptyState ocid="subscriptions.empty_state" />
      ) : (
        <div className="bg-card border border-border rounded-xl shadow-panel overflow-hidden">
          <div className="overflow-x-auto">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>{t.seller}</th>
                  <th>{t.status}</th>
                  <th>{t.renewalDate}</th>
                  <th>{t.actions}</th>
                </tr>
              </thead>
              <tbody>
                {subscriptions.map((sub, i) => (
                  <tr
                    key={sub.sellerId.toText()}
                    data-ocid={`subscriptions.item.${i + 1}`}
                  >
                    <td className="font-mono text-xs text-muted-foreground">
                      {sub.sellerId.toText().slice(0, 18)}...
                    </td>
                    <td>
                      <span
                        className={
                          sub.status === "Active"
                            ? "status-badge status-active"
                            : "status-badge status-expired"
                        }
                      >
                        {sub.status === "Active" ? t.active : t.expired}
                      </span>
                    </td>
                    <td className="text-xs text-muted-foreground">
                      {new Date(
                        Number(sub.renewalDate / 1_000_000n),
                      ).toLocaleDateString()}
                    </td>
                    <td>
                      <button
                        type="button"
                        onClick={() => {
                          setSelected(sub);
                          setRenewalDateStr("");
                          setPaymentNote(sub.adminPaymentMethodNote ?? "");
                        }}
                        data-ocid={`subscriptions.renew_button.${i + 1}`}
                        className="text-xs text-primary hover:underline"
                      >
                        {t.renewSubscription}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {selected && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-foreground/40">
          <div
            className="bg-card border border-border rounded-xl shadow-elevated w-full max-w-md"
            data-ocid="subscriptions.dialog"
          >
            <div className="flex items-center justify-between px-6 py-4 border-b border-border">
              <h2 className="font-display font-bold">{t.renewSubscription}</h2>
              <button
                type="button"
                onClick={() => setSelected(null)}
                data-ocid="subscriptions.close_button"
                className="p-1.5 rounded-md hover:bg-muted"
              >
                ✕
              </button>
            </div>
            <div className="px-6 py-5 space-y-4">
              <div>
                <label
                  htmlFor="subscriptions_renewal_date"
                  className="block text-xs font-semibold text-muted-foreground mb-1"
                >
                  {t.renewalDate}
                </label>
                <input
                  id="subscriptions_renewal_date"
                  type="date"
                  value={renewalDateStr}
                  onChange={(e) => setRenewalDateStr(e.target.value)}
                  data-ocid="subscriptions.renewal_date_input"
                  className="w-full border border-input rounded-lg px-3 py-2 text-sm bg-background focus:outline-none focus:ring-2 focus:ring-ring"
                />
              </div>
              <div>
                <label
                  htmlFor="subscriptions_payment_note"
                  className="block text-xs font-semibold text-muted-foreground mb-1"
                >
                  {t.notes}
                </label>
                <input
                  id="subscriptions_payment_note"
                  type="text"
                  value={paymentNote}
                  onChange={(e) => setPaymentNote(e.target.value)}
                  data-ocid="subscriptions.payment_note_input"
                  className="w-full border border-input rounded-lg px-3 py-2 text-sm bg-background focus:outline-none focus:ring-2 focus:ring-ring"
                />
              </div>
              <button
                type="button"
                onClick={handleRenew}
                disabled={!renewalDateStr || renewMutation.isPending}
                data-ocid="subscriptions.confirm_button"
                className="w-full bg-primary text-primary-foreground rounded-lg py-2 px-4 text-sm font-medium hover:opacity-90 disabled:opacity-50 transition-smooth"
              >
                {t.renewSubscription}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function LoadingSkeleton() {
  return (
    <div className="space-y-2" data-ocid="subscriptions.loading_state">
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
      <p className="text-muted-foreground text-sm">{t.subscriptions}</p>
    </div>
  );
}
