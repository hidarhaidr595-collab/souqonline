import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Textarea } from "@/components/ui/textarea";
import { CheckCircle2, IdCard, User, XCircle } from "lucide-react";
import { Fragment, useState } from "react";
import { toast } from "sonner";
import { useBuyerProfiles, useReviewBuyerKyc } from "../hooks/use-backend";
import { useI18n } from "../i18n";
import type { BuyerProfile, KycStatus } from "../types";

// Sample data to illustrate UI when backend returns empty
const SAMPLE_BUYERS: BuyerProfile[] = [
  {
    id: "buyer-1",
    fullName: "Mohammed Al-Rashid",
    phoneNumber: "+966501234567",
    idPhotoFrontUrl: "",
    idPhotoBackUrl: "",
    kycStatus: "pending",
    submittedAt: BigInt(Date.now() - 3600000) * BigInt(1_000_000),
  },
  {
    id: "buyer-2",
    fullName: "Sara Abdullah",
    phoneNumber: "+966509876543",
    idPhotoFrontUrl: "",
    idPhotoBackUrl: "",
    kycStatus: "approved",
    submittedAt: BigInt(Date.now() - 86400000) * BigInt(1_000_000),
    reviewedAt: BigInt(Date.now() - 43200000) * BigInt(1_000_000),
  },
  {
    id: "buyer-3",
    fullName: "Khalid Omar",
    phoneNumber: "+966512345678",
    idPhotoFrontUrl: "",
    idPhotoBackUrl: "",
    kycStatus: "rejected",
    submittedAt: BigInt(Date.now() - 172800000) * BigInt(1_000_000),
    adminNotes: "Documents unclear / المستندات غير واضحة",
  },
];

function KycBadge({ status }: { status: KycStatus }) {
  const { lang } = useI18n();
  const cfg: Record<KycStatus, { en: string; ar: string; cls: string }> = {
    pending: {
      en: "Pending",
      ar: "قيد المراجعة",
      cls: "border-warning/30 bg-warning/10 text-warning",
    },
    approved: {
      en: "Approved",
      ar: "مقبول",
      cls: "border-success/30 bg-success/10 text-success",
    },
    rejected: {
      en: "Rejected",
      ar: "مرفوض",
      cls: "border-destructive/30 bg-destructive/10 text-destructive",
    },
  };
  const c = cfg[status];
  return (
    <Badge variant="outline" className={`text-xs font-semibold ${c.cls}`}>
      {lang === "ar" ? c.ar : c.en}
    </Badge>
  );
}

function IdThumbnail({
  url,
  label,
  labelAr,
}: {
  url: string;
  label: string;
  labelAr: string;
}) {
  const { lang } = useI18n();
  const [lightbox, setLightbox] = useState(false);

  return (
    <>
      <button
        type="button"
        aria-label={lang === "ar" ? labelAr : label}
        onClick={() => url && setLightbox(true)}
        className={`relative flex flex-col items-center justify-center gap-1 rounded-lg border-2 border-dashed transition-colors ${
          url
            ? "border-border hover:border-accent cursor-pointer bg-muted/30 hover:bg-accent/5"
            : "border-border bg-muted/20 cursor-not-allowed opacity-50"
        } w-[68px] h-[52px] overflow-hidden`}
      >
        {url ? (
          <img
            src={url}
            alt={lang === "ar" ? labelAr : label}
            className="w-full h-full object-cover"
          />
        ) : (
          <>
            <IdCard className="h-4 w-4 text-muted-foreground" />
            <span className="text-[9px] text-muted-foreground leading-tight text-center px-1">
              {lang === "ar" ? labelAr : label}
            </span>
          </>
        )}
      </button>

      {lightbox && url && (
        // biome-ignore lint/a11y/useKeyWithClickEvents: dismisses modal
        // biome-ignore lint/a11y/useSemanticElements: overlay div
        <div
          className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-4"
          onClick={() => setLightbox(false)}
          aria-label={lang === "ar" ? labelAr : label}
        >
          {/* biome-ignore lint/a11y/useKeyWithClickEvents: stops propagation */}
          <div
            className="relative max-w-2xl w-full"
            onClick={(e) => e.stopPropagation()}
          >
            <img
              src={url}
              alt={lang === "ar" ? labelAr : label}
              className="w-full rounded-xl shadow-2xl"
            />
            <button
              type="button"
              className="absolute -top-3 -end-3 rounded-full bg-card p-1 shadow text-muted-foreground hover:text-foreground"
              onClick={() => setLightbox(false)}
              aria-label={lang === "ar" ? "إغلاق" : "Close"}
            >
              <XCircle className="h-5 w-5" />
            </button>
          </div>
        </div>
      )}
    </>
  );
}

export function AdminBuyerKycTable() {
  const { lang } = useI18n();
  const { data: buyers, isLoading } = useBuyerProfiles();
  const reviewMutation = useReviewBuyerKyc();
  const [notes, setNotes] = useState<Record<string, string>>({});
  const [expandedRow, setExpandedRow] = useState<string | null>(null);

  const displayData = buyers && buyers.length > 0 ? buyers : SAMPLE_BUYERS;

  const handleApprove = (id: string) => {
    reviewMutation.mutate(
      { buyerId: id, approved: true, adminNotes: notes[id] },
      {
        onSuccess: () => {
          toast.success(
            lang === "ar" ? "تم قبول طلب KYC" : "KYC request approved",
          );
          setExpandedRow(null);
        },
        onError: () =>
          toast.error(lang === "ar" ? "حدث خطأ" : "An error occurred"),
      },
    );
  };

  const handleReject = (id: string) => {
    reviewMutation.mutate(
      { buyerId: id, approved: false, adminNotes: notes[id] },
      {
        onSuccess: () => {
          toast.success(
            lang === "ar" ? "تم رفض طلب KYC" : "KYC request rejected",
          );
          setExpandedRow(null);
        },
        onError: () =>
          toast.error(lang === "ar" ? "حدث خطأ" : "An error occurred"),
      },
    );
  };

  return (
    <div className="rounded-lg border border-border bg-card overflow-hidden">
      <div className="px-4 py-3 border-b border-border bg-muted/30">
        <h2 className="font-semibold text-foreground">
          {lang === "ar"
            ? "طلبات التحقق من هوية الزبائن"
            : "Buyer KYC Requests"}
        </h2>
        <p className="text-xs text-muted-foreground mt-0.5">
          {lang === "ar"
            ? "مراجعة هويات الزبائن المقدّمة للتحقق"
            : "Review buyer identity documents submitted for verification"}
        </p>
      </div>

      {isLoading ? (
        <div
          className="p-4 space-y-3"
          data-ocid="admin.buyer_kyc.loading_state"
        >
          {[1, 2, 3].map((n) => (
            <Skeleton key={n} className="h-14 w-full" />
          ))}
        </div>
      ) : displayData.length === 0 ? (
        <div
          className="p-10 text-center"
          data-ocid="admin.buyer_kyc.empty_state"
        >
          <User className="h-10 w-10 mx-auto text-muted-foreground mb-3" />
          <p className="text-muted-foreground">
            {lang === "ar" ? "لا توجد طلبات KYC حالياً" : "No KYC requests yet"}
          </p>
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border bg-muted/20">
                <th className="px-4 py-3 text-start font-medium text-muted-foreground">
                  {lang === "ar" ? "الاسم الكامل" : "Full Name"}
                </th>
                <th className="px-4 py-3 text-start font-medium text-muted-foreground">
                  {lang === "ar" ? "رقم الهاتف" : "Phone"}
                </th>
                <th className="px-4 py-3 text-start font-medium text-muted-foreground">
                  {lang === "ar" ? "صور الهوية" : "ID Photos"}
                </th>
                <th className="px-4 py-3 text-start font-medium text-muted-foreground">
                  {lang === "ar" ? "تاريخ التقديم" : "Submitted"}
                </th>
                <th className="px-4 py-3 text-start font-medium text-muted-foreground">
                  {lang === "ar" ? "الحالة" : "Status"}
                </th>
                <th className="px-4 py-3 text-start font-medium text-muted-foreground">
                  {lang === "ar" ? "الإجراءات" : "Actions"}
                </th>
              </tr>
            </thead>
            <tbody>
              {displayData.map((buyer, idx) => (
                <Fragment key={buyer.id}>
                  <tr
                    className="border-b border-border last:border-0 hover:bg-muted/20 transition-colors"
                    data-ocid={`admin.buyer_kyc.item.${idx + 1}`}
                  >
                    {/* Name */}
                    <td className="px-4 py-3 font-medium">
                      <div className="flex items-center gap-2">
                        <div className="h-8 w-8 rounded-full bg-accent/15 flex items-center justify-center shrink-0">
                          <User className="h-4 w-4 text-accent" />
                        </div>
                        <span className="truncate max-w-[140px]">
                          {buyer.fullName}
                        </span>
                      </div>
                    </td>

                    {/* Phone */}
                    <td className="px-4 py-3 text-muted-foreground font-mono text-xs">
                      {buyer.phoneNumber}
                    </td>

                    {/* ID Photos */}
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2">
                        <IdThumbnail
                          url={buyer.idPhotoFrontUrl}
                          label="Front of ID"
                          labelAr="وجه الهوية الأمامي"
                        />
                        <IdThumbnail
                          url={buyer.idPhotoBackUrl}
                          label="Back of ID"
                          labelAr="وجه الهوية الخلفي"
                        />
                      </div>
                    </td>

                    {/* Submitted date */}
                    <td className="px-4 py-3 text-muted-foreground text-xs">
                      {new Date(
                        Number(buyer.submittedAt) / 1_000_000,
                      ).toLocaleDateString(lang === "ar" ? "ar-SA" : "en-US")}
                    </td>

                    {/* Status */}
                    <td className="px-4 py-3">
                      <KycBadge status={buyer.kycStatus} />
                    </td>

                    {/* Actions */}
                    <td className="px-4 py-3">
                      {buyer.kycStatus === "pending" && (
                        <div className="flex items-center gap-2">
                          <Button
                            size="sm"
                            variant="default"
                            className="h-7 gap-1"
                            data-ocid={`admin.buyer_kyc.approve_button.${idx + 1}`}
                            onClick={() =>
                              setExpandedRow(
                                expandedRow === buyer.id ? null : buyer.id,
                              )
                            }
                          >
                            <CheckCircle2 className="h-3.5 w-3.5" />
                            {lang === "ar" ? "قبول" : "Approve"}
                          </Button>
                          <Button
                            size="sm"
                            variant="destructive"
                            className="h-7 gap-1"
                            data-ocid={`admin.buyer_kyc.delete_button.${idx + 1}`}
                            onClick={() => handleReject(buyer.id)}
                            disabled={reviewMutation.isPending}
                          >
                            <XCircle className="h-3.5 w-3.5" />
                            {lang === "ar" ? "رفض" : "Reject"}
                          </Button>
                        </div>
                      )}
                      {buyer.kycStatus !== "pending" && buyer.adminNotes && (
                        <span className="text-xs text-muted-foreground italic">
                          {buyer.adminNotes}
                        </span>
                      )}
                    </td>
                  </tr>

                  {/* Expand row for note + confirm */}
                  {expandedRow === buyer.id && (
                    <tr className="bg-muted/10 border-b border-border">
                      <td colSpan={6} className="px-4 py-3">
                        <div className="flex flex-col gap-2 max-w-lg">
                          <label
                            htmlFor={`kyc-note-${buyer.id}`}
                            className="text-xs font-medium text-muted-foreground"
                          >
                            {lang === "ar"
                              ? "ملاحظة إدارية (اختياري)"
                              : "Admin note (optional)"}
                          </label>
                          <Textarea
                            id={`kyc-note-${buyer.id}`}
                            rows={2}
                            value={notes[buyer.id] ?? ""}
                            onChange={(e) =>
                              setNotes((p) => ({
                                ...p,
                                [buyer.id]: e.target.value,
                              }))
                            }
                            placeholder={
                              lang === "ar"
                                ? "أضف ملاحظة للزبون..."
                                : "Add a note for the buyer..."
                            }
                            data-ocid={`admin.buyer_kyc.note_input.${idx + 1}`}
                          />
                          <div className="flex gap-2">
                            <Button
                              size="sm"
                              onClick={() => handleApprove(buyer.id)}
                              disabled={reviewMutation.isPending}
                              data-ocid={`admin.buyer_kyc.confirm_button.${idx + 1}`}
                            >
                              {lang === "ar"
                                ? "تأكيد القبول"
                                : "Confirm Approval"}
                            </Button>
                            <Button
                              size="sm"
                              variant="ghost"
                              onClick={() => setExpandedRow(null)}
                              data-ocid={`admin.buyer_kyc.cancel_button.${idx + 1}`}
                            >
                              {lang === "ar" ? "إلغاء" : "Cancel"}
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
