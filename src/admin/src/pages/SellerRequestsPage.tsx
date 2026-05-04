import { useAdminAuth } from "@/hooks/use-auth";
import { useReviewSellerRequest, useSellerRequests } from "@/hooks/use-backend";
import { useI18n } from "@/i18n";
import type { SellerRequest } from "@/types";
import { CheckCircle, Eye, Search, ShieldOff, X, XCircle } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

type StatusFilter = "all" | "Pending" | "Approved" | "Rejected";

// ─── Role Guard ───────────────────────────────────────────────────────────────
export function SellerRequestsPage() {
  const { adminRole } = useAdminAuth();
  const { t } = useI18n();

  if (adminRole === "FinanceAdmin") {
    return (
      <div
        className="flex flex-col items-center justify-center py-24 gap-4"
        data-ocid="seller_requests.unauthorized"
      >
        <ShieldOff className="w-12 h-12 text-muted-foreground" />
        <p className="text-muted-foreground text-sm">{t.unauthorized}</p>
      </div>
    );
  }

  return <SellerRequestsContent />;
}

// ─── Main Content ─────────────────────────────────────────────────────────────
function SellerRequestsContent() {
  const { t, isRTL } = useI18n();
  const { data: requests = [], isLoading } = useSellerRequests();
  const reviewMutation = useReviewSellerRequest();

  const [statusFilter, setStatusFilter] = useState<StatusFilter>("all");
  const [search, setSearch] = useState("");
  const [selected, setSelected] = useState<SellerRequest | null>(null);
  const [rejectModal, setRejectModal] = useState<SellerRequest | null>(null);
  const [rejectionReason, setRejectionReason] = useState("");
  const [imgModal, setImgModal] = useState<string | null>(null);

  const filterTabs: { key: StatusFilter; labelKey: keyof typeof t }[] = [
    { key: "all", labelKey: "sellerRequests" },
    { key: "Pending", labelKey: "pending" },
    { key: "Approved", labelKey: "approved" },
    { key: "Rejected", labelKey: "rejected" },
  ];

  const filtered = requests.filter((r) => {
    const matchStatus = statusFilter === "all" || r.status === statusFilter;
    const q = search.toLowerCase().trim();
    const matchSearch =
      !q ||
      r.fullName.toLowerCase().includes(q) ||
      r.phoneNumber.includes(q) ||
      r.storeName.toLowerCase().includes(q);
    return matchStatus && matchSearch;
  });

  const countByStatus = (s: StatusFilter) =>
    s === "all"
      ? requests.length
      : requests.filter((r) => r.status === s).length;

  const handleApprove = async (req: SellerRequest) => {
    try {
      await reviewMutation.mutateAsync({
        requestId: req.id,
        approved: true,
        adminNotes: null,
      });
      toast.success(t.success);
      setSelected(null);
    } catch {
      toast.error(t.error);
    }
  };

  const handleRejectSubmit = async () => {
    if (!rejectModal) return;
    try {
      await reviewMutation.mutateAsync({
        requestId: rejectModal.id,
        approved: false,
        adminNotes: rejectionReason.trim() || null,
      });
      toast.success(t.success);
      setRejectModal(null);
      setRejectionReason("");
      setSelected(null);
    } catch {
      toast.error(t.error);
    }
  };

  const openReject = (req: SellerRequest) => {
    setRejectModal(req);
    setRejectionReason("");
  };

  return (
    <div data-ocid="seller_requests.page" dir={isRTL ? "rtl" : "ltr"}>
      {/* Header */}
      <div className="mb-6">
        <h1 className="text-xl font-display font-bold text-foreground">
          {t.sellerRequests}
        </h1>
        <p className="text-sm text-muted-foreground mt-1">
          {t.sellerRequestsDesc}
        </p>
      </div>

      {/* Toolbar */}
      <div className="flex flex-col sm:flex-row gap-3 mb-5">
        {/* Search */}
        <div className="relative flex-1 max-w-sm">
          <Search
            className={`absolute top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground ${
              isRTL ? "right-3" : "left-3"
            }`}
          />
          <input
            type="text"
            placeholder={`${t.fullName} / ${t.phoneNumber}`}
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            data-ocid="seller_requests.search_input"
            className={`w-full border border-input rounded-lg py-2 text-sm bg-background focus:outline-none focus:ring-2 focus:ring-ring ${
              isRTL ? "pr-9 pl-3" : "pl-9 pr-3"
            }`}
          />
        </div>

        {/* Filter tabs */}
        <div
          className="flex gap-1 bg-muted rounded-lg p-1 overflow-x-auto"
          data-ocid="seller_requests.filter.tab"
        >
          {filterTabs.map(({ key, labelKey }) => (
            <button
              key={key}
              type="button"
              onClick={() => setStatusFilter(key)}
              data-ocid={`seller_requests.filter.${key}`}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium whitespace-nowrap transition-smooth ${
                statusFilter === key
                  ? "bg-card shadow-subtle text-foreground"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              {t[labelKey]}
              <span
                className={`inline-flex items-center justify-center min-w-[18px] h-[18px] rounded-full text-[10px] px-1 ${
                  statusFilter === key
                    ? "bg-primary text-primary-foreground"
                    : "bg-muted-foreground/20 text-muted-foreground"
                }`}
              >
                {countByStatus(key)}
              </span>
            </button>
          ))}
        </div>
      </div>

      {/* Content */}
      {isLoading ? (
        <LoadingSkeleton />
      ) : filtered.length === 0 ? (
        <EmptyState />
      ) : (
        <div className="grid gap-4" data-ocid="seller_requests.list">
          {filtered.map((req, i) => (
            <RequestCard
              key={req.id.toString()}
              req={req}
              index={i + 1}
              onView={() => setSelected(req)}
              onApprove={() => handleApprove(req)}
              onReject={() => openReject(req)}
              isPending={reviewMutation.isPending}
            />
          ))}
        </div>
      )}

      {/* Detail Panel */}
      {selected && (
        <DetailModal
          req={selected}
          onClose={() => setSelected(null)}
          onApprove={() => handleApprove(selected)}
          onReject={() => openReject(selected)}
          onViewImage={setImgModal}
          isPending={reviewMutation.isPending}
        />
      )}

      {/* Reject Reason Modal */}
      {rejectModal && (
        <RejectModal
          req={rejectModal}
          reason={rejectionReason}
          onReasonChange={setRejectionReason}
          onConfirm={handleRejectSubmit}
          onCancel={() => setRejectModal(null)}
          isPending={reviewMutation.isPending}
        />
      )}

      {/* Full-size Image Modal */}
      {imgModal && (
        <div
          className="fixed inset-0 z-[70] flex items-center justify-center p-4 bg-foreground/75 cursor-pointer"
          onClick={() => setImgModal(null)}
          onKeyDown={(e) => {
            if (e.key === "Enter" || e.key === " ") setImgModal(null);
          }}
          data-ocid="seller_requests.image_modal"
        >
          <div
            className="relative"
            onClick={(e) => e.stopPropagation()}
            onKeyDown={(e) => e.stopPropagation()}
          >
            <img
              src={imgModal}
              alt="ID"
              className="max-w-full max-h-[85vh] rounded-xl shadow-elevated"
            />
            <button
              type="button"
              onClick={() => setImgModal(null)}
              data-ocid="seller_requests.image_close_button"
              className="absolute -top-3 -right-3 w-7 h-7 rounded-full bg-card shadow-panel flex items-center justify-center hover:bg-muted transition-smooth"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

// ─── Request Card ─────────────────────────────────────────────────────────────
function RequestCard({
  req,
  index,
  onView,
  onApprove,
  onReject,
  isPending,
}: {
  req: SellerRequest;
  index: number;
  onView: () => void;
  onApprove: () => void;
  onReject: () => void;
  isPending: boolean;
}) {
  const { t } = useI18n();

  return (
    <div
      className="bg-card border border-border rounded-xl shadow-panel hover:shadow-elevated transition-smooth"
      data-ocid={`seller_requests.item.${index}`}
    >
      <div className="p-4 sm:p-5">
        <div className="flex flex-col sm:flex-row sm:items-start gap-4">
          {/* Main info */}
          <div className="flex-1 min-w-0">
            <div className="flex flex-wrap items-center gap-2 mb-2">
              <span className="font-semibold text-foreground text-sm truncate">
                {req.fullName}
              </span>
              <StatusBadge status={req.status} />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-x-6 gap-y-1 text-xs text-muted-foreground">
              <span>
                🏪{" "}
                <span className="text-foreground font-medium">
                  {req.storeName}
                </span>
              </span>
              <span>
                📞 <span className="font-mono">{req.phoneNumber}</span>
              </span>
              <span>
                📅{" "}
                {new Date(
                  Number(req.submittedAt / 1_000_000n),
                ).toLocaleDateString()}
              </span>
            </div>
            {req.description && (
              <p className="mt-2 text-xs text-muted-foreground line-clamp-2">
                {req.description}
              </p>
            )}
            {req.status === "Rejected" && req.adminNotes && (
              <p className="mt-2 text-xs text-destructive bg-destructive/5 rounded-md px-2 py-1">
                {t.adminNotes}: {req.adminNotes}
              </p>
            )}
          </div>

          {/* Actions */}
          <div className="flex items-center gap-2 flex-shrink-0">
            <button
              type="button"
              onClick={onView}
              data-ocid={`seller_requests.view_button.${index}`}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-border text-xs font-medium text-foreground hover:bg-muted transition-smooth"
            >
              <Eye className="w-3.5 h-3.5" />
              {t.viewDetails}
            </button>
            {req.status === "Pending" && (
              <>
                <button
                  type="button"
                  onClick={onApprove}
                  disabled={isPending}
                  data-ocid={`seller_requests.approve_button.${index}`}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-success text-success-foreground text-xs font-medium hover:opacity-90 disabled:opacity-50 transition-smooth"
                >
                  <CheckCircle className="w-3.5 h-3.5" />
                  {t.approve}
                </button>
                <button
                  type="button"
                  onClick={onReject}
                  disabled={isPending}
                  data-ocid={`seller_requests.reject_button.${index}`}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-destructive text-destructive-foreground text-xs font-medium hover:opacity-90 disabled:opacity-50 transition-smooth"
                >
                  <XCircle className="w-3.5 h-3.5" />
                  {t.reject}
                </button>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

// ─── Detail Modal ─────────────────────────────────────────────────────────────
function DetailModal({
  req,
  onClose,
  onApprove,
  onReject,
  onViewImage,
  isPending,
}: {
  req: SellerRequest;
  onClose: () => void;
  onApprove: () => void;
  onReject: () => void;
  onViewImage: (url: string) => void;
  isPending: boolean;
}) {
  const { t, isRTL } = useI18n();

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-foreground/40">
      <div
        className="bg-card border border-border rounded-xl shadow-elevated w-full max-w-2xl max-h-[92vh] flex flex-col"
        dir={isRTL ? "rtl" : "ltr"}
        data-ocid="seller_requests.dialog"
      >
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-border flex-shrink-0">
          <div className="flex items-center gap-2">
            <h2 className="font-display font-bold text-foreground text-base">
              {req.fullName}
            </h2>
            <StatusBadge status={req.status} />
          </div>
          <button
            type="button"
            onClick={onClose}
            data-ocid="seller_requests.close_button"
            className="p-1.5 rounded-md hover:bg-muted transition-smooth text-muted-foreground"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto px-6 py-5 space-y-5">
          {/* Contact & Business Details */}
          <section>
            <SectionTitle>{t.contactInfo}</SectionTitle>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mt-3">
              <InfoRow label={t.fullName} value={req.fullName} />
              <InfoRow
                label={t.phoneNumber}
                value={<span className="font-mono">{req.phoneNumber}</span>}
              />
              <InfoRow label={t.storeName} value={req.storeName} />
              <InfoRow
                label={t.submittedAt}
                value={new Date(
                  Number(req.submittedAt / 1_000_000n),
                ).toLocaleString()}
              />
            </div>
          </section>

          {(req.description || req.businessDetails || req.contactInfo) && (
            <section>
              <SectionTitle>{t.businessDetails}</SectionTitle>
              <div className="mt-3 space-y-3">
                {req.description && (
                  <InfoRow
                    label={t.description}
                    value={req.description}
                    stacked
                  />
                )}
                {req.businessDetails && (
                  <InfoRow
                    label={t.businessDetails}
                    value={req.businessDetails}
                    stacked
                  />
                )}
                {req.contactInfo && (
                  <InfoRow
                    label={t.contactInfo}
                    value={req.contactInfo}
                    stacked
                  />
                )}
              </div>
            </section>
          )}

          {/* KYC Documents */}
          <section>
            <SectionTitle>KYC</SectionTitle>
            <div className="grid grid-cols-2 gap-3 mt-3">
              <IdPhotoCard
                label={t.idFront}
                url={req.idPhotoFrontUrl}
                onView={() =>
                  req.idPhotoFrontUrl && onViewImage(req.idPhotoFrontUrl)
                }
                ocid="seller_requests.id_front"
              />
              <IdPhotoCard
                label={t.idBack}
                url={req.idPhotoBackUrl}
                onView={() =>
                  req.idPhotoBackUrl && onViewImage(req.idPhotoBackUrl)
                }
                ocid="seller_requests.id_back"
              />
            </div>
          </section>

          {/* Admin Notes (read-only for reviewed) */}
          {req.adminNotes && req.status !== "Pending" && (
            <section>
              <SectionTitle>{t.adminNotes}</SectionTitle>
              <p className="mt-2 text-sm text-foreground bg-muted/50 rounded-lg px-4 py-3">
                {req.adminNotes}
              </p>
            </section>
          )}
        </div>

        {/* Footer Actions */}
        {req.status === "Pending" && (
          <div className="flex gap-3 px-6 py-4 border-t border-border flex-shrink-0">
            <button
              type="button"
              onClick={onApprove}
              disabled={isPending}
              data-ocid="seller_requests.approve_button"
              className="flex-1 flex items-center justify-center gap-2 bg-success text-success-foreground rounded-lg py-2.5 px-4 text-sm font-medium hover:opacity-90 disabled:opacity-50 transition-smooth"
            >
              <CheckCircle className="w-4 h-4" />
              {t.approve}
            </button>
            <button
              type="button"
              onClick={onReject}
              disabled={isPending}
              data-ocid="seller_requests.reject_button"
              className="flex-1 flex items-center justify-center gap-2 bg-destructive text-destructive-foreground rounded-lg py-2.5 px-4 text-sm font-medium hover:opacity-90 disabled:opacity-50 transition-smooth"
            >
              <XCircle className="w-4 h-4" />
              {t.reject}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

// ─── Reject Reason Modal ──────────────────────────────────────────────────────
function RejectModal({
  req,
  reason,
  onReasonChange,
  onConfirm,
  onCancel,
  isPending,
}: {
  req: SellerRequest;
  reason: string;
  onReasonChange: (v: string) => void;
  onConfirm: () => void;
  onCancel: () => void;
  isPending: boolean;
}) {
  const { t, isRTL } = useI18n();

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-foreground/50">
      <div
        className="bg-card border border-border rounded-xl shadow-elevated w-full max-w-md"
        dir={isRTL ? "rtl" : "ltr"}
        data-ocid="seller_requests.reject_dialog"
      >
        <div className="flex items-center justify-between px-5 py-4 border-b border-border">
          <h3 className="font-display font-bold text-foreground text-sm">
            {t.reject} — {req.fullName}
          </h3>
          <button
            type="button"
            onClick={onCancel}
            data-ocid="seller_requests.reject_close_button"
            className="p-1.5 rounded-md hover:bg-muted transition-smooth text-muted-foreground"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
        <div className="px-5 py-4 space-y-3">
          <label
            htmlFor="seller_requests_rejection_reason"
            className="block text-xs font-semibold text-muted-foreground"
          >
            {t.adminNotes}{" "}
            <span className="font-normal opacity-70">(optional)</span>
          </label>
          <textarea
            id="seller_requests_rejection_reason"
            value={reason}
            onChange={(e) => onReasonChange(e.target.value)}
            rows={4}
            data-ocid="seller_requests.rejection_reason_textarea"
            className="w-full border border-input rounded-lg px-3 py-2 text-sm bg-background focus:outline-none focus:ring-2 focus:ring-ring resize-none"
          />
        </div>
        <div className="flex gap-3 px-5 py-4 border-t border-border">
          <button
            type="button"
            onClick={onCancel}
            data-ocid="seller_requests.reject_cancel_button"
            className="flex-1 py-2 rounded-lg border border-border text-sm font-medium text-foreground hover:bg-muted transition-smooth"
          >
            {t.cancel}
          </button>
          <button
            type="button"
            onClick={onConfirm}
            disabled={isPending}
            data-ocid="seller_requests.reject_confirm_button"
            className="flex-1 py-2 rounded-lg bg-destructive text-destructive-foreground text-sm font-medium hover:opacity-90 disabled:opacity-50 transition-smooth"
          >
            {t.reject}
          </button>
        </div>
      </div>
    </div>
  );
}

// ─── Sub-components ───────────────────────────────────────────────────────────
function StatusBadge({ status }: { status: string }) {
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

function SectionTitle({ children }: { children: React.ReactNode }) {
  return (
    <h3 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
      {children}
    </h3>
  );
}

function InfoRow({
  label,
  value,
  stacked,
}: {
  label: string;
  value: React.ReactNode;
  stacked?: boolean;
}) {
  if (stacked) {
    return (
      <div>
        <p className="text-xs font-semibold text-muted-foreground mb-0.5">
          {label}
        </p>
        <p className="text-sm text-foreground">{value}</p>
      </div>
    );
  }
  return (
    <div className="flex flex-col gap-0.5">
      <span className="text-xs text-muted-foreground">{label}</span>
      <span className="text-sm font-medium text-foreground">{value}</span>
    </div>
  );
}

function IdPhotoCard({
  label,
  url,
  onView,
  ocid,
}: {
  label: string;
  url: string | null | undefined;
  onView: () => void;
  ocid: string;
}) {
  const { t } = useI18n();
  return (
    <div data-ocid={ocid}>
      <p className="text-xs font-semibold text-muted-foreground mb-1.5">
        {label}
      </p>
      <div
        className="relative border border-border rounded-lg overflow-hidden bg-muted aspect-[4/3] flex items-center justify-center group cursor-pointer"
        onClick={url ? onView : undefined}
        onKeyDown={
          url
            ? (e) => {
                if (e.key === "Enter" || e.key === " ") onView();
              }
            : undefined
        }
        tabIndex={url ? 0 : undefined}
      >
        {url ? (
          <>
            <img src={url} alt={label} className="w-full h-full object-cover" />
            <div className="absolute inset-0 bg-foreground/0 group-hover:bg-foreground/30 transition-smooth flex items-center justify-center">
              <Eye className="w-6 h-6 text-card opacity-0 group-hover:opacity-100 transition-smooth" />
            </div>
          </>
        ) : (
          <span className="text-xs text-muted-foreground">—</span>
        )}
      </div>
      {url && (
        <button
          type="button"
          onClick={onView}
          className="text-xs text-primary hover:underline mt-1 block"
        >
          {t.viewImage}
        </button>
      )}
    </div>
  );
}

function LoadingSkeleton() {
  return (
    <div className="space-y-3" data-ocid="seller_requests.loading_state">
      {[1, 2, 3].map((i) => (
        <div
          key={i}
          className="bg-card border border-border rounded-xl h-20 animate-pulse"
        />
      ))}
    </div>
  );
}

function EmptyState() {
  const { t } = useI18n();
  return (
    <div
      className="bg-card border border-border rounded-xl p-16 text-center shadow-panel"
      data-ocid="seller_requests.empty_state"
    >
      <div className="w-12 h-12 rounded-full bg-muted flex items-center justify-center mx-auto mb-3">
        <Search className="w-5 h-5 text-muted-foreground" />
      </div>
      <p className="text-muted-foreground text-sm">{t.sellerRequests}</p>
    </div>
  );
}
