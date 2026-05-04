import { useAdminAuth } from "@/hooks/use-auth";
import { useBuyerProfiles, useReviewBuyerKyc } from "@/hooks/use-backend";
import { useI18n } from "@/i18n";
import type { BuyerProfile } from "@/types";
import { useEffect, useMemo, useState } from "react";
import { toast } from "sonner";

type StatusFilter = "all" | "Pending" | "Approved" | "Rejected";

// ─── Role Guard ─────────────────────────────────────────────────────────────

function useRoleGuard() {
  const { adminRole } = useAdminAuth();
  const [redirected, setRedirected] = useState(false);
  useEffect(() => {
    if (adminRole === "FinanceAdmin") {
      setRedirected(true);
    }
  }, [adminRole]);
  return redirected;
}

// ─── Status Badge ────────────────────────────────────────────────────────────

function StatusBadge({ status }: { status: KycStatus }) {
  const { t } = useI18n();
  const cls =
    status === "Pending"
      ? "status-badge status-pending"
      : status === "Approved"
        ? "status-badge status-approved"
        : "status-badge status-rejected";
  const label =
    status === "Pending"
      ? t.pending
      : status === "Approved"
        ? t.approved
        : t.rejected;
  return <span className={cls}>{label}</span>;
}

type KycStatus = "Pending" | "Approved" | "Rejected";

// ─── ID Photo Thumbnail ───────────────────────────────────────────────────────

function IdPhoto({
  label,
  url,
  onView,
}: {
  label: string;
  url: string;
  onView: () => void;
}) {
  const { t } = useI18n();
  return (
    <div>
      <p className="text-xs font-semibold text-muted-foreground mb-1.5">
        {label}
      </p>
      <div className="border border-border rounded-lg overflow-hidden bg-muted aspect-video flex items-center justify-center">
        {url ? (
          <img src={url} alt={label} className="w-full h-full object-cover" />
        ) : (
          <span className="text-xs text-muted-foreground">—</span>
        )}
      </div>
      {url && (
        <button
          type="button"
          onClick={onView}
          data-ocid="buyer_requests.view_image_button"
          className="text-xs text-primary hover:underline mt-1"
        >
          {t.viewImage}
        </button>
      )}
    </div>
  );
}

// ─── Info Row ────────────────────────────────────────────────────────────────

function InfoRow({ label, value }: { label: string; value: React.ReactNode }) {
  return (
    <div className="flex gap-3">
      <span className="text-xs font-semibold text-muted-foreground w-32 shrink-0 pt-0.5">
        {label}
      </span>
      <span className="text-sm text-foreground min-w-0 break-words">
        {value}
      </span>
    </div>
  );
}

// ─── Loading Skeleton ─────────────────────────────────────────────────────────

function LoadingSkeleton() {
  return (
    <div className="space-y-3" data-ocid="buyer_requests.loading_state">
      {[1, 2, 3, 4].map((i) => (
        <div
          key={i}
          className="bg-card border border-border rounded-xl h-24 animate-pulse"
        />
      ))}
    </div>
  );
}

// ─── Empty State ──────────────────────────────────────────────────────────────

function EmptyState({ label }: { label: string }) {
  return (
    <div
      className="bg-card border border-border rounded-xl p-14 text-center shadow-panel"
      data-ocid="buyer_requests.empty_state"
    >
      <div className="text-3xl mb-3">🪪</div>
      <p className="text-muted-foreground text-sm">{label}</p>
    </div>
  );
}

// ─── Reject Modal ─────────────────────────────────────────────────────────────

function RejectModal({
  buyer,
  isPending,
  onConfirm,
  onCancel,
  isRTL,
}: {
  buyer: BuyerProfile;
  isPending: boolean;
  onConfirm: (notes: string) => void;
  onCancel: () => void;
  isRTL: boolean;
}) {
  const { t } = useI18n();
  const [notes, setNotes] = useState("");

  return (
    <div className="fixed inset-0 z-[70] flex items-center justify-center p-4 bg-foreground/40">
      <div
        className="bg-card border border-border rounded-xl shadow-elevated w-full max-w-md"
        dir={isRTL ? "rtl" : "ltr"}
        data-ocid="buyer_requests.reject_dialog"
      >
        <div className="flex items-center justify-between px-6 py-4 border-b border-border">
          <h3 className="font-display font-bold text-foreground">
            {t.reject} — {buyer.fullName}
          </h3>
          <button
            type="button"
            onClick={onCancel}
            data-ocid="buyer_requests.reject_close_button"
            className="p-1.5 rounded-md hover:bg-muted transition-smooth text-muted-foreground"
          >
            ✕
          </button>
        </div>
        <div className="px-6 py-5 space-y-4">
          <div>
            <label
              htmlFor="buyer_requests_reject_notes"
              className="block text-xs font-semibold text-muted-foreground mb-1.5"
            >
              {t.adminNotes}
            </label>
            <textarea
              id="buyer_requests_reject_notes"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              data-ocid="buyer_requests.reject_notes_textarea"
              rows={4}
              placeholder={isRTL ? "ملاحظات اختيارية..." : "Optional notes..."}
              className="w-full border border-input rounded-lg px-3 py-2 text-sm bg-background focus:outline-none focus:ring-2 focus:ring-ring resize-none"
            />
          </div>
          <div className="flex gap-3 pt-1">
            <button
              type="button"
              onClick={() => onConfirm(notes)}
              disabled={isPending}
              data-ocid="buyer_requests.reject_confirm_button"
              className="flex-1 bg-destructive text-destructive-foreground rounded-lg py-2 px-4 text-sm font-medium hover:opacity-90 disabled:opacity-50 transition-smooth"
            >
              {isPending ? t.loading : t.reject}
            </button>
            <button
              type="button"
              onClick={onCancel}
              data-ocid="buyer_requests.reject_cancel_button"
              className="flex-1 border border-border rounded-lg py-2 px-4 text-sm font-medium hover:bg-muted transition-smooth"
            >
              {t.cancel}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

// ─── Request Card ─────────────────────────────────────────────────────────────

function RequestCard({
  buyer,
  index,
  onView,
}: {
  buyer: BuyerProfile;
  index: number;
  onView: (b: BuyerProfile) => void;
}) {
  const { t, isRTL } = useI18n();
  const date = new Date(
    Number(buyer.submittedAt / 1_000_000n),
  ).toLocaleDateString(isRTL ? "ar-SA" : "en-GB");

  return (
    <div
      className="bg-card border border-border rounded-xl p-5 shadow-panel hover:shadow-elevated transition-smooth"
      data-ocid={`buyer_requests.item.${index}`}
    >
      <div className="flex items-start justify-between gap-4">
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2 mb-1 flex-wrap">
            <span className="font-semibold text-foreground truncate">
              {buyer.fullName}
            </span>
            <StatusBadge status={buyer.kycStatus as KycStatus} />
          </div>
          <p className="text-xs text-muted-foreground font-mono mb-2">
            {buyer.phoneNumber}
          </p>
          <p className="text-xs text-muted-foreground">
            {t.submittedAt}: {date}
          </p>
          {buyer.adminNotes && (
            <p className="text-xs text-muted-foreground mt-1 italic truncate">
              {t.adminNotes}: {buyer.adminNotes}
            </p>
          )}
        </div>
        <button
          type="button"
          onClick={() => onView(buyer)}
          data-ocid={`buyer_requests.view_button.${index}`}
          className="shrink-0 text-xs font-medium text-primary border border-primary/30 rounded-lg px-3 py-1.5 hover:bg-primary/10 transition-smooth"
        >
          {t.viewDetails}
        </button>
      </div>
    </div>
  );
}

// ─── Main Page ────────────────────────────────────────────────────────────────

export function BuyerRequestsPage() {
  const { t, isRTL } = useI18n();
  const isRedirected = useRoleGuard();
  const { data: buyers = [], isLoading } = useBuyerProfiles();
  const reviewMutation = useReviewBuyerKyc();

  const [filter, setFilter] = useState<StatusFilter>("all");
  const [search, setSearch] = useState("");
  const [selected, setSelected] = useState<BuyerProfile | null>(null);
  const [rejectTarget, setRejectTarget] = useState<BuyerProfile | null>(null);
  const [imgModal, setImgModal] = useState<string | null>(null);

  const filtered = useMemo(() => {
    return buyers.filter((b) => {
      const matchStatus = filter === "all" || b.kycStatus === filter;
      const q = search.trim().toLowerCase();
      const matchSearch =
        !q || b.fullName.toLowerCase().includes(q) || b.phoneNumber.includes(q);
      return matchStatus && matchSearch;
    });
  }, [buyers, filter, search]);

  const counts = useMemo(
    () => ({
      all: buyers.length,
      Pending: buyers.filter((b) => b.kycStatus === "Pending").length,
      Approved: buyers.filter((b) => b.kycStatus === "Approved").length,
      Rejected: buyers.filter((b) => b.kycStatus === "Rejected").length,
    }),
    [buyers],
  );

  const handleApprove = async (buyer: BuyerProfile) => {
    try {
      await reviewMutation.mutateAsync({
        buyerId: buyer.id,
        approved: true,
        adminNotes: null,
      });
      toast.success(t.success);
      setSelected(null);
    } catch {
      toast.error(t.error);
    }
  };

  const handleRejectConfirm = async (notes: string) => {
    if (!rejectTarget) return;
    try {
      await reviewMutation.mutateAsync({
        buyerId: rejectTarget.id,
        approved: false,
        adminNotes: notes.trim() || null,
      });
      toast.success(t.success);
      setRejectTarget(null);
      setSelected(null);
    } catch {
      toast.error(t.error);
    }
  };

  if (isRedirected) {
    return (
      <div
        className="flex items-center justify-center min-h-[40vh]"
        data-ocid="buyer_requests.error_state"
      >
        <p className="text-muted-foreground text-sm">{t.unauthorized}</p>
      </div>
    );
  }

  const tabs: { key: StatusFilter; label: string }[] = [
    { key: "all", label: isRTL ? "الكل" : "All" },
    { key: "Pending", label: t.pending },
    { key: "Approved", label: t.approved },
    { key: "Rejected", label: t.rejected },
  ];

  return (
    <div data-ocid="buyer_requests.page" dir={isRTL ? "rtl" : "ltr"}>
      {/* Header */}
      <div className="mb-6">
        <h1 className="text-xl font-display font-bold text-foreground">
          {t.buyerRequests}
        </h1>
        <p className="text-sm text-muted-foreground mt-1">
          {t.buyerRequestsDesc}
        </p>
      </div>

      {/* Filters row */}
      <div className="flex flex-col sm:flex-row gap-3 mb-5">
        {/* Status tabs */}
        <div
          className="flex gap-1 bg-muted/50 rounded-lg p-1"
          data-ocid="buyer_requests.filter.tab"
        >
          {tabs.map((tab) => (
            <button
              key={tab.key}
              type="button"
              onClick={() => setFilter(tab.key)}
              data-ocid={`buyer_requests.tab_${tab.key}`}
              className={`px-3 py-1.5 rounded-md text-xs font-medium transition-smooth ${
                filter === tab.key
                  ? "bg-card shadow-sm text-foreground"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              {tab.label}
              {counts[tab.key as keyof typeof counts] > 0 && (
                <span
                  className={`ms-1.5 px-1.5 py-0.5 rounded-full text-[10px] font-semibold ${
                    filter === tab.key
                      ? "bg-primary/15 text-primary"
                      : "bg-muted text-muted-foreground"
                  }`}
                >
                  {counts[tab.key as keyof typeof counts]}
                </span>
              )}
            </button>
          ))}
        </div>

        {/* Search */}
        <div className="relative flex-1 max-w-xs">
          <span
            className={`absolute top-1/2 -translate-y-1/2 text-muted-foreground pointer-events-none ${
              isRTL ? "right-3" : "left-3"
            }`}
          >
            🔍
          </span>
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={
              isRTL ? "بحث بالاسم أو الهاتف" : "Search by name or phone"
            }
            data-ocid="buyer_requests.search_input"
            className={`w-full border border-input rounded-lg py-1.5 text-sm bg-background focus:outline-none focus:ring-2 focus:ring-ring ${
              isRTL ? "pr-8 pl-3" : "pl-8 pr-3"
            }`}
          />
        </div>
      </div>

      {/* Content */}
      {isLoading ? (
        <LoadingSkeleton />
      ) : filtered.length === 0 ? (
        <EmptyState
          label={
            buyers.length === 0
              ? t.buyerRequestsDesc
              : isRTL
                ? "لا توجد نتائج"
                : "No results found"
          }
        />
      ) : (
        <div className="space-y-3">
          {filtered.map((buyer, i) => (
            <RequestCard
              key={buyer.id.toText()}
              buyer={buyer}
              index={i + 1}
              onView={setSelected}
            />
          ))}
        </div>
      )}

      {/* Detail Modal */}
      {selected && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-foreground/40">
          <div
            className="bg-card border border-border rounded-xl shadow-elevated w-full max-w-lg max-h-[90vh] overflow-y-auto"
            dir={isRTL ? "rtl" : "ltr"}
            data-ocid="buyer_requests.dialog"
          >
            {/* Modal Header */}
            <div className="flex items-center justify-between px-6 py-4 border-b border-border">
              <h2 className="font-display font-bold text-foreground">
                {selected.fullName}
              </h2>
              <button
                type="button"
                onClick={() => setSelected(null)}
                data-ocid="buyer_requests.close_button"
                className="p-1.5 rounded-md hover:bg-muted transition-smooth text-muted-foreground"
              >
                ✕
              </button>
            </div>

            {/* Modal Body */}
            <div className="px-6 py-5 space-y-4">
              <InfoRow label={t.fullName} value={selected.fullName} />
              <InfoRow label={t.phoneNumber} value={selected.phoneNumber} />
              <InfoRow
                label={t.kycStatus}
                value={<StatusBadge status={selected.kycStatus as KycStatus} />}
              />
              <InfoRow
                label={t.submittedAt}
                value={new Date(
                  Number(selected.submittedAt / 1_000_000n),
                ).toLocaleDateString(isRTL ? "ar-SA" : "en-GB")}
              />
              {selected.reviewedAt && (
                <InfoRow
                  label={t.reviewedAt}
                  value={new Date(
                    Number(selected.reviewedAt / 1_000_000n),
                  ).toLocaleDateString(isRTL ? "ar-SA" : "en-GB")}
                />
              )}
              {selected.adminNotes && (
                <InfoRow label={t.adminNotes} value={selected.adminNotes} />
              )}

              {/* ID Photos */}
              <div>
                <p className="text-xs font-semibold text-muted-foreground mb-2">
                  {isRTL ? "وثائق الهوية" : "Identity Documents"}
                </p>
                <div className="grid grid-cols-2 gap-3">
                  <IdPhoto
                    label={t.idFront}
                    url={selected.idPhotoFrontUrl}
                    onView={() => setImgModal(selected.idPhotoFrontUrl)}
                  />
                  <IdPhoto
                    label={t.idBack}
                    url={selected.idPhotoBackUrl}
                    onView={() => setImgModal(selected.idPhotoBackUrl)}
                  />
                </div>
              </div>

              {/* Action buttons for pending */}
              {selected.kycStatus === "Pending" && (
                <div className="flex gap-3 pt-2">
                  <button
                    type="button"
                    onClick={() => handleApprove(selected)}
                    disabled={reviewMutation.isPending}
                    data-ocid="buyer_requests.approve_button"
                    className="flex-1 bg-success text-success-foreground rounded-lg py-2 px-4 text-sm font-medium hover:opacity-90 disabled:opacity-50 transition-smooth"
                  >
                    {reviewMutation.isPending ? t.loading : t.approve}
                  </button>
                  <button
                    type="button"
                    onClick={() => setRejectTarget(selected)}
                    disabled={reviewMutation.isPending}
                    data-ocid="buyer_requests.reject_button"
                    className="flex-1 bg-destructive text-destructive-foreground rounded-lg py-2 px-4 text-sm font-medium hover:opacity-90 disabled:opacity-50 transition-smooth"
                  >
                    {t.reject}
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Reject Notes Modal */}
      {rejectTarget && (
        <RejectModal
          buyer={rejectTarget}
          isPending={reviewMutation.isPending}
          onConfirm={handleRejectConfirm}
          onCancel={() => setRejectTarget(null)}
          isRTL={isRTL}
        />
      )}

      {/* Full-size Image Modal */}
      {imgModal && (
        <div
          className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-foreground/70 cursor-zoom-out"
          onClick={() => setImgModal(null)}
          onKeyDown={(e) => {
            if (e.key === "Enter" || e.key === " ") setImgModal(null);
          }}
          data-ocid="buyer_requests.image_modal"
        >
          <img
            src={imgModal}
            alt="ID document"
            className="max-w-full max-h-[85vh] rounded-lg shadow-elevated"
          />
        </div>
      )}
    </div>
  );
}
