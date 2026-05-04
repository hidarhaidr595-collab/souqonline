import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Textarea } from "@/components/ui/textarea";
import { IdCard, XCircle } from "lucide-react";
import { Fragment, useState } from "react";
import { toast } from "sonner";
import {
  useReviewSellerRequest,
  useSellerRequests,
} from "../hooks/use-backend";
import { useI18n } from "../i18n";
import type { SellerRequest } from "../types";

const SAMPLE_REQUESTS: SellerRequest[] = [
  {
    id: "req-1",
    userId: "user-1",
    businessName: "Tech Store Pro",
    businessNameAr: "متجر تيك برو",
    description: "Electronics retailer",
    descriptionAr: "بائع إلكترونيات",
    category: "electronics",
    contactPhone: "+966501234567",
    status: "pending",
    createdAt: BigInt(Date.now() - 86400000) * BigInt(1000000),
    fullName: "Ahmed Hassan",
    phoneNumber: "+966501234567",
    idPhotoFrontUrl: "",
    idPhotoBackUrl: "",
  },
  {
    id: "req-2",
    userId: "user-2",
    businessName: "Fashion World",
    businessNameAr: "عالم الموضة",
    description: "Clothing brand",
    descriptionAr: "علامة ملابس",
    category: "clothing",
    contactPhone: "+966509876543",
    status: "pending",
    createdAt: BigInt(Date.now() - 172800000) * BigInt(1000000),
    fullName: "Nora Al-Mutairi",
    phoneNumber: "+966509876543",
    idPhotoFrontUrl: "",
    idPhotoBackUrl: "",
  },
  {
    id: "req-3",
    userId: "user-3",
    businessName: "Gourmet Kitchen",
    businessNameAr: "مطبخ جورميه",
    description: "Premium food products",
    descriptionAr: "منتجات غذائية فاخرة",
    category: "food",
    contactPhone: "+966512345678",
    status: "rejected",
    createdAt: BigInt(Date.now() - 259200000) * BigInt(1000000),
    reviewNote: "Incomplete documents / مستندات غير مكتملة",
    fullName: "Khalid Omar",
    phoneNumber: "+966512345678",
    idPhotoFrontUrl: "",
    idPhotoBackUrl: "",
  },
];

function StatusBadge({ status }: { status: SellerRequest["status"] }) {
  const { lang } = useI18n();
  const cfg: Record<
    SellerRequest["status"],
    { en: string; ar: string; cls: string }
  > = {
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
        } w-[64px] h-[48px] overflow-hidden`}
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

export function AdminRequestsTable() {
  const { lang, t } = useI18n();
  const { data: requests, isLoading } = useSellerRequests();
  const reviewMutation = useReviewSellerRequest();
  const [approveNote, setApproveNote] = useState<Record<string, string>>({});
  const [expandedRow, setExpandedRow] = useState<string | null>(null);

  const displayData = (
    requests && requests.length > 0 ? requests : SAMPLE_REQUESTS
  ) as SellerRequest[];

  const handleApprove = (id: string) => {
    reviewMutation.mutate(
      { requestId: id, approved: true, note: approveNote[id] },
      {
        onSuccess: () => {
          toast.success(lang === "ar" ? "تم قبول الطلب" : "Request approved");
          setExpandedRow(null);
        },
        onError: () => toast.error(t.error),
      },
    );
  };

  const handleReject = (id: string) => {
    reviewMutation.mutate(
      { requestId: id, approved: false, note: approveNote[id] },
      {
        onSuccess: () => {
          toast.success(lang === "ar" ? "تم رفض الطلب" : "Request rejected");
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
          {lang === "ar"
            ? "طلبات التسجيل كبائع"
            : "Seller Registration Requests"}
        </h2>
      </div>

      {isLoading ? (
        <div className="p-4 space-y-3" data-ocid="admin.requests.loading_state">
          {[1, 2, 3].map((n) => (
            <Skeleton key={n} className="h-12 w-full" />
          ))}
        </div>
      ) : displayData.length === 0 ? (
        <div
          className="p-10 text-center"
          data-ocid="admin.requests.empty_state"
        >
          <p className="text-muted-foreground">
            {lang === "ar" ? "لا توجد طلبات حالياً" : "No requests yet"}
          </p>
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border bg-muted/20">
                <th className="px-4 py-3 text-start font-medium text-muted-foreground">
                  {lang === "ar" ? "اسم المتجر" : "Store Name"}
                </th>
                <th className="px-4 py-3 text-start font-medium text-muted-foreground">
                  {lang === "ar" ? "جهة الاتصال" : "Contact"}
                </th>
                <th className="px-4 py-3 text-start font-medium text-muted-foreground">
                  {lang === "ar" ? "صور الهوية" : "ID Photos"}
                </th>
                <th className="px-4 py-3 text-start font-medium text-muted-foreground">
                  {lang === "ar" ? "تاريخ التقديم" : "Submitted"}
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
              {displayData.map((req, idx) => (
                <Fragment key={req.id}>
                  <tr
                    className="border-b border-border last:border-0 hover:bg-muted/20 transition-colors"
                    data-ocid={`admin.requests.item.${idx + 1}`}
                  >
                    <td className="px-4 py-3 font-medium">
                      {lang === "ar" ? req.businessNameAr : req.businessName}
                    </td>
                    <td className="px-4 py-3 text-muted-foreground">
                      {req.contactPhone}
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2">
                        <IdThumbnail
                          url={req.idPhotoFrontUrl ?? ""}
                          label="Front of ID"
                          labelAr="وجه الهوية الأمامي"
                        />
                        <IdThumbnail
                          url={req.idPhotoBackUrl ?? ""}
                          label="Back of ID"
                          labelAr="وجه الهوية الخلفي"
                        />
                      </div>
                    </td>
                    <td className="px-4 py-3 text-muted-foreground">
                      {new Date(
                        Number(req.createdAt) / 1_000_000,
                      ).toLocaleDateString(lang === "ar" ? "ar-SA" : "en-US")}
                    </td>
                    <td className="px-4 py-3">
                      <StatusBadge status={req.status} />
                    </td>
                    <td className="px-4 py-3">
                      {req.status === "pending" && (
                        <div className="flex items-center gap-2">
                          <Button
                            size="sm"
                            variant="default"
                            data-ocid={`admin.requests.approve_button.${idx + 1}`}
                            onClick={() =>
                              setExpandedRow(
                                expandedRow === req.id ? null : req.id,
                              )
                            }
                          >
                            {t.approve}
                          </Button>
                          <Button
                            size="sm"
                            variant="destructive"
                            data-ocid={`admin.requests.delete_button.${idx + 1}`}
                            onClick={() => handleReject(req.id)}
                          >
                            {t.reject}
                          </Button>
                        </div>
                      )}
                      {req.status === "rejected" && req.reviewNote && (
                        <span className="text-xs text-muted-foreground italic">
                          {req.reviewNote}
                        </span>
                      )}
                    </td>
                  </tr>
                  {expandedRow === req.id && (
                    <tr className="bg-muted/10 border-b border-border">
                      <td colSpan={6} className="px-4 py-3">
                        <div className="flex flex-col gap-2 max-w-lg">
                          <label
                            htmlFor={`review-note-${req.id}`}
                            className="text-xs font-medium text-muted-foreground"
                          >
                            {lang === "ar"
                              ? "ملاحظة (اختياري)"
                              : "Note (optional)"}
                          </label>
                          <Textarea
                            id={`review-note-${req.id}`}
                            rows={2}
                            value={approveNote[req.id] ?? ""}
                            onChange={(e) =>
                              setApproveNote((p) => ({
                                ...p,
                                [req.id]: e.target.value,
                              }))
                            }
                            placeholder={
                              lang === "ar"
                                ? "أضف ملاحظة للبائع..."
                                : "Add a note for the seller..."
                            }
                            data-ocid={`admin.requests.note_input.${idx + 1}`}
                          />
                          <div className="flex gap-2">
                            <Button
                              size="sm"
                              onClick={() => handleApprove(req.id)}
                              disabled={reviewMutation.isPending}
                              data-ocid={`admin.requests.confirm_button.${idx + 1}`}
                            >
                              {lang === "ar"
                                ? "تأكيد القبول"
                                : "Confirm Approval"}
                            </Button>
                            <Button
                              size="sm"
                              variant="ghost"
                              onClick={() => setExpandedRow(null)}
                              data-ocid={`admin.requests.cancel_button.${idx + 1}`}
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
