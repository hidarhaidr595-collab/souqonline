import { ReceiptStatus } from "@/backend";
import { useAdminAuth } from "@/hooks/use-auth";
import {
  usePaymentReceipts,
  useReviewPaymentReceipt,
} from "@/hooks/use-backend";
import { useI18n } from "@/i18n";
import type { PaymentReceipt } from "@/types";
import { useMemo, useState } from "react";
import { toast } from "sonner";

// ─── Types ──────────────────────────────────────────────────────────────────

type FilterTab = "All" | "Pending" | "Verified" | "Rejected";

// ─── Sub-components ─────────────────────────────────────────────────────────

function StatusBadge({ status }: { status: string }) {
  const { t } = useI18n();
  const cls =
    status === "Pending"
      ? "status-badge status-pending"
      : status === "Verified"
        ? "status-badge status-verified"
        : "status-badge status-rejected";
  const label =
    status === "Pending"
      ? t.pending
      : status === "Verified"
        ? t.verified
        : t.rejected;
  return <span className={cls}>{label}</span>;
}

function CategoryBadge({
  category,
  t,
}: { category: string; t: Record<string, string> }) {
  const map: Record<string, { label: string; color: string }> = {
    Clothing: {
      label: t.clothing,
      color: "bg-info/10 text-info border border-info/20",
    },
    Food: {
      label: t.food,
      color: "bg-success/10 text-success border border-success/20",
    },
    Electronics: {
      label: t.electronics,
      color: "bg-accent/10 text-accent border border-accent/20",
    },
    RealEstate: {
      label: t.realEstate,
      color: "bg-warning/10 text-warning border border-warning/20",
    },
  };
  const entry = map[category] ?? {
    label: category,
    color: "bg-muted text-muted-foreground border border-border",
  };
  return (
    <span
      className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium ${entry.color}`}
    >
      {entry.label}
    </span>
  );
}

function ReceiptThumbnail({
  url,
  onExpand,
  altText,
}: {
  url: string;
  onExpand: () => void;
  altText: string;
}) {
  return (
    <button
      type="button"
      onClick={onExpand}
      aria-label={altText}
      data-ocid="payment_receipts.receipt_image"
      className="block w-16 h-12 border border-border rounded-lg overflow-hidden bg-muted hover:opacity-80 transition-smooth shrink-0"
    >
      <img
        src={url}
        alt={altText}
        className="w-full h-full object-cover"
        onError={(e) => {
          (e.target as HTMLImageElement).style.display = "none";
        }}
      />
    </button>
  );
}

function InfoRow({ label, value }: { label: string; value: React.ReactNode }) {
  return (
    <div className="flex gap-3">
      <span className="text-xs font-semibold text-muted-foreground w-32 shrink-0 pt-0.5">
        {label}
      </span>
      <span className="text-sm text-foreground">{value}</span>
    </div>
  );
}

function LoadingSkeleton() {
  return (
    <div className="space-y-3" data-ocid="payment_receipts.loading_state">
      {[1, 2, 3, 4].map((i) => (
        <div
          key={i}
          className="bg-card border border-border rounded-xl h-20 animate-pulse"
        />
      ))}
    </div>
  );
}

function EmptyState({ label, ocid }: { label: string; ocid: string }) {
  return (
    <div
      className="bg-card border border-border rounded-xl p-16 text-center shadow-panel"
      data-ocid={ocid}
    >
      <div className="text-4xl mb-3">🧾</div>
      <p className="text-muted-foreground text-sm">{label}</p>
    </div>
  );
}

function UnauthorizedState({ message }: { message: string }) {
  return (
    <div
      className="bg-card border border-border rounded-xl p-16 text-center shadow-panel"
      data-ocid="payment_receipts.unauthorized"
    >
      <div className="text-4xl mb-3">🔒</div>
      <p className="text-muted-foreground text-sm font-medium">{message}</p>
    </div>
  );
}

// ─── Main Component ──────────────────────────────────────────────────────────

export function PaymentReceiptsPage() {
  const { t, isRTL } = useI18n();
  const { adminRole } = useAdminAuth();
  const { data: receipts = [], isLoading } = usePaymentReceipts();
  const reviewMutation = useReviewPaymentReceipt();

  const [activeTab, setActiveTab] = useState<FilterTab>("All");
  const [search, setSearch] = useState("");
  const [selected, setSelected] = useState<PaymentReceipt | null>(null);
  const [notesInput, setNotesInput] = useState("");
  const [imageModal, setImageModal] = useState<string | null>(null);

  const filtered = useMemo(() => {
    let result = receipts;
    if (activeTab !== "All")
      result = result.filter((r) => r.status === activeTab);
    if (search.trim()) {
      const q = search.trim().toLowerCase();
      result = result.filter((r) =>
        r.sellerId.toText().toLowerCase().includes(q),
      );
    }
    return result;
  }, [receipts, activeTab, search]);

  // Role guard: only SuperAdmin and FinanceAdmin (after hooks)
  if (adminRole === "Moderator") {
    return <UnauthorizedState message={t.unauthorized} />;
  }

  const tabs: { id: FilterTab; label: string; count: number }[] = [
    { id: "All", label: isRTL ? "الكل" : "All", count: receipts.length },
    {
      id: "Pending",
      label: t.pending,
      count: receipts.filter((r) => r.status === "Pending").length,
    },
    {
      id: "Verified",
      label: t.verified,
      count: receipts.filter((r) => r.status === "Verified").length,
    },
    {
      id: "Rejected",
      label: t.rejected,
      count: receipts.filter((r) => r.status === "Rejected").length,
    },
  ];

  const handleReview = async (status: ReceiptStatus) => {
    if (!selected) return;
    try {
      await reviewMutation.mutateAsync({
        receiptId: selected.id,
        status,
        adminNotes: notesInput.trim() || null,
      });
      toast.success(t.success);
      setSelected(null);
      setNotesInput("");
    } catch {
      toast.error(t.error);
    }
  };

  const openDetail = (rec: PaymentReceipt) => {
    setSelected(rec);
    setNotesInput(rec.adminNotes ?? "");
  };

  const reviewDate = (rec: PaymentReceipt) =>
    rec.reviewedAt != null
      ? new Date(Number(rec.reviewedAt / 1_000_000n)).toLocaleString(
          isRTL ? "ar" : "en",
        )
      : null;

  return (
    <div data-ocid="payment_receipts.page">
      {/* Header */}
      <div className="mb-6">
        <h1 className="text-xl font-display font-bold text-foreground">
          {t.paymentReceipts}
        </h1>
        <p className="text-sm text-muted-foreground mt-1">
          {t.paymentReceiptsDesc}
        </p>
      </div>

      {/* Filter bar */}
      <div className="flex flex-col sm:flex-row gap-3 mb-5">
        {/* Tabs */}
        <div
          className="flex gap-1 bg-muted/40 border border-border rounded-lg p-1 flex-wrap"
          role="tablist"
          aria-label={t.status}
        >
          {tabs.map((tab) => (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={activeTab === tab.id}
              onClick={() => setActiveTab(tab.id)}
              data-ocid={`payment_receipts.filter.${tab.id.toLowerCase()}_tab`}
              className={`px-3 py-1.5 rounded-md text-xs font-medium transition-smooth flex items-center gap-1.5 ${
                activeTab === tab.id
                  ? "bg-card shadow-subtle text-foreground"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              {tab.label}
              <span
                className={`inline-flex items-center justify-center min-w-[18px] h-[18px] rounded-full text-[10px] font-bold ${
                  activeTab === tab.id
                    ? "bg-primary/10 text-primary"
                    : "bg-muted text-muted-foreground"
                }`}
              >
                {tab.count}
              </span>
            </button>
          ))}
        </div>

        {/* Search */}
        <div className="relative flex-1 min-w-[200px]">
          <span
            className={`absolute top-1/2 -translate-y-1/2 text-muted-foreground pointer-events-none text-sm ${
              isRTL ? "right-3" : "left-3"
            }`}
          >
            🔍
          </span>
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={`${t.seller}...`}
            data-ocid="payment_receipts.search_input"
            className={`w-full border border-input rounded-lg py-2 text-sm bg-background focus:outline-none focus:ring-2 focus:ring-ring ${
              isRTL ? "pr-9 pl-3" : "pl-9 pr-3"
            }`}
          />
        </div>
      </div>

      {/* Content */}
      {isLoading ? (
        <LoadingSkeleton />
      ) : filtered.length === 0 ? (
        <EmptyState
          label={t.paymentReceiptsDesc}
          ocid="payment_receipts.empty_state"
        />
      ) : (
        <div className="space-y-2">
          {filtered.map((rec, i) => (
            <ReceiptCard
              key={rec.id.toString()}
              receipt={rec}
              index={i + 1}
              t={t}
              isRTL={isRTL}
              onViewDetail={() => openDetail(rec)}
              onExpandImage={() => setImageModal(rec.receiptImageUrl)}
            />
          ))}
        </div>
      )}

      {/* Detail modal */}
      {selected && (
        <DetailModal
          receipt={selected}
          notesInput={notesInput}
          onNotesChange={setNotesInput}
          isPending={reviewMutation.isPending}
          onVerify={() => handleReview(ReceiptStatus.Verified)}
          onReject={() => handleReview(ReceiptStatus.Rejected)}
          onClose={() => setSelected(null)}
          onExpandImage={() => setImageModal(selected.receiptImageUrl)}
          reviewDate={reviewDate(selected)}
          t={t}
          isRTL={isRTL}
        />
      )}

      {/* Full-size image modal */}
      {imageModal && (
        <div
          className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-foreground/70 cursor-zoom-out"
          onClick={() => setImageModal(null)}
          onKeyDown={(e) => {
            if (e.key === "Enter" || e.key === " ") setImageModal(null);
          }}
          data-ocid="payment_receipts.image_modal"
        >
          <img
            src={imageModal}
            alt="Receipt"
            className="max-w-full max-h-[85vh] rounded-xl shadow-elevated"
          />
        </div>
      )}
    </div>
  );
}

// ─── Receipt Card ────────────────────────────────────────────────────────────

function ReceiptCard({
  receipt,
  index,
  t,
  isRTL,
  onViewDetail,
  onExpandImage,
}: {
  receipt: PaymentReceipt;
  index: number;
  t: Record<string, string>;
  isRTL: boolean;
  onViewDetail: () => void;
  onExpandImage: () => void;
}) {
  const submittedDate = new Date(
    Number(receipt.submittedAt / 1_000_000n),
  ).toLocaleDateString(isRTL ? "ar" : "en");

  return (
    <div
      className="bg-card border border-border rounded-xl px-4 py-3.5 shadow-panel hover:shadow-subtle transition-smooth"
      data-ocid={`payment_receipts.item.${index}`}
    >
      <div className="flex items-center gap-4 flex-wrap">
        {/* Thumbnail */}
        <ReceiptThumbnail
          url={receipt.receiptImageUrl}
          onExpand={onExpandImage}
          altText={t.receiptImage}
        />

        {/* Main info */}
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 flex-wrap mb-1">
            <span className="text-xs font-mono text-muted-foreground truncate max-w-[160px]">
              {receipt.sellerId.toText().slice(0, 20)}…
            </span>
            <CategoryBadge category={receipt.category} t={t} />
          </div>
          <div className="text-xs text-muted-foreground">
            {t.submittedAt}: {submittedDate}
          </div>
        </div>

        {/* Status + Action */}
        <div className="flex items-center gap-3 shrink-0">
          <StatusBadge status={receipt.status} />
          <button
            type="button"
            onClick={onViewDetail}
            data-ocid={`payment_receipts.view_button.${index}`}
            className="text-xs text-primary hover:underline font-medium transition-smooth"
          >
            {t.viewDetails}
          </button>
        </div>
      </div>
    </div>
  );
}

// ─── Detail Modal ────────────────────────────────────────────────────────────

function DetailModal({
  receipt,
  notesInput,
  onNotesChange,
  isPending,
  onVerify,
  onReject,
  onClose,
  onExpandImage,
  reviewDate,
  t,
  isRTL,
}: {
  receipt: PaymentReceipt;
  notesInput: string;
  onNotesChange: (v: string) => void;
  isPending: boolean;
  onVerify: () => void;
  onReject: () => void;
  onClose: () => void;
  onExpandImage: () => void;
  reviewDate: string | null;
  t: Record<string, string>;
  isRTL: boolean;
}) {
  const submittedDate = new Date(
    Number(receipt.submittedAt / 1_000_000n),
  ).toLocaleString(isRTL ? "ar" : "en");

  const _map: Record<string, string> = {
    Clothing: t.clothing,
    Food: t.food,
    Electronics: t.electronics,
    RealEstate: t.realEstate,
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-foreground/40">
      <div
        className="bg-card border border-border rounded-xl shadow-elevated w-full max-w-lg max-h-[90vh] overflow-y-auto"
        data-ocid="payment_receipts.dialog"
      >
        {/* Modal header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-border sticky top-0 bg-card z-10">
          <h2 className="font-display font-bold text-foreground text-base">
            {t.paymentReceipts}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label={t.close}
            data-ocid="payment_receipts.close_button"
            className="p-1.5 rounded-md hover:bg-muted transition-smooth text-muted-foreground hover:text-foreground"
          >
            ✕
          </button>
        </div>

        {/* Modal body */}
        <div className="px-6 py-5 space-y-4">
          {/* Info rows */}
          <InfoRow
            label={t.seller}
            value={
              <span className="font-mono text-xs break-all text-muted-foreground">
                {receipt.sellerId.toText()}
              </span>
            }
          />
          <InfoRow
            label={t.category}
            value={<CategoryBadge category={receipt.category} t={t} />}
          />
          <InfoRow
            label={t.status}
            value={<StatusBadge status={receipt.status} />}
          />
          <InfoRow label={t.submittedAt} value={submittedDate} />
          {reviewDate && <InfoRow label={t.reviewedAt} value={reviewDate} />}
          {receipt.adminNotes && receipt.status !== "Pending" && (
            <InfoRow label={t.adminNotes} value={receipt.adminNotes} />
          )}

          {/* Receipt image preview */}
          <div>
            <p className="text-xs font-semibold text-muted-foreground mb-2">
              {t.receiptImage}
            </p>
            <button
              type="button"
              onClick={onExpandImage}
              aria-label={t.viewImage}
              className="block w-full border border-border rounded-xl overflow-hidden bg-muted hover:opacity-90 transition-smooth"
            >
              <img
                src={receipt.receiptImageUrl}
                alt={t.receiptImage}
                className="w-full max-h-52 object-contain"
                onError={(e) => {
                  (e.target as HTMLImageElement).style.display = "none";
                }}
              />
            </button>
            <p className="text-xs text-muted-foreground mt-1 text-center">
              {t.viewImage} ↗
            </p>
          </div>

          {/* Admin notes (editable for Pending) */}
          {receipt.status === "Pending" && (
            <div>
              <label
                htmlFor="admin-notes-textarea"
                className="block text-xs font-semibold text-muted-foreground mb-1"
              >
                {t.adminNotes}
              </label>
              <textarea
                id="admin-notes-textarea"
                value={notesInput}
                onChange={(e) => onNotesChange(e.target.value)}
                data-ocid="payment_receipts.notes_input"
                rows={3}
                className="w-full border border-input rounded-lg px-3 py-2 text-sm bg-background focus:outline-none focus:ring-2 focus:ring-ring resize-none"
              />
            </div>
          )}

          {/* Action buttons for Pending */}
          {receipt.status === "Pending" && (
            <div className="flex gap-3 pt-1">
              <button
                type="button"
                onClick={onVerify}
                disabled={isPending}
                data-ocid="payment_receipts.approve_button"
                className="flex-1 bg-success text-success-foreground rounded-lg py-2.5 px-4 text-sm font-semibold hover:opacity-90 disabled:opacity-50 transition-smooth"
              >
                {isPending ? "…" : t.approve}
              </button>
              <button
                type="button"
                onClick={onReject}
                disabled={isPending}
                data-ocid="payment_receipts.reject_button"
                className="flex-1 bg-destructive text-destructive-foreground rounded-lg py-2.5 px-4 text-sm font-semibold hover:opacity-90 disabled:opacity-50 transition-smooth"
              >
                {isPending ? "…" : t.reject}
              </button>
            </div>
          )}

          {/* Read-only state for Verified/Rejected */}
          {receipt.status !== "Pending" && (
            <div
              className={`rounded-xl p-4 text-sm font-medium text-center ${
                receipt.status === "Verified"
                  ? "bg-success/10 text-success"
                  : "bg-destructive/10 text-destructive"
              }`}
              data-ocid="payment_receipts.final_status"
            >
              {receipt.status === "Verified"
                ? `✓ ${t.verified}`
                : `✕ ${t.rejected}`}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
