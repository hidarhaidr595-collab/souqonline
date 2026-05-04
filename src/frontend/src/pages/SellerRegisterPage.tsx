import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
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
import { Link } from "@tanstack/react-router";
import {
  AlertCircle,
  ArrowRight,
  BadgeCheck,
  CheckCircle2,
  Clock,
  CreditCard,
  FileText,
  IdCard,
  Loader2,
  Phone,
  RefreshCcw,
  ShieldCheck,
  Store,
  Upload,
  User,
  XCircle,
} from "lucide-react";
import { useRef, useState } from "react";
import { toast } from "sonner";
import { Layout } from "../components/Layout";
import { useAuth } from "../hooks/use-auth";
import {
  useAdminPaymentMethods,
  useMySellerRequest,
  useSubmitSellerRequest,
} from "../hooks/use-backend";
import { useI18n } from "../i18n";
import type { ProductCategory, SellerRequestStatus } from "../types";

// ─── Constants ────────────────────────────────────────────────────────────────

const CATEGORIES: ProductCategory[] = [
  "clothing",
  "food",
  "electronics",
  "real_estate",
];

const STATUS_CONFIG: Record<
  SellerRequestStatus,
  {
    icon: React.ReactNode;
    colorClass: string;
    bgClass: string;
    borderClass: string;
  }
> = {
  pending: {
    icon: <Clock className="w-5 h-5" />,
    colorClass: "text-warning-foreground",
    bgClass: "bg-warning/10",
    borderClass: "border-warning/30",
  },
  approved: {
    icon: <CheckCircle2 className="w-5 h-5" />,
    colorClass: "text-success",
    bgClass: "bg-success/10",
    borderClass: "border-success/30",
  },
  rejected: {
    icon: <XCircle className="w-5 h-5" />,
    colorClass: "text-destructive",
    bgClass: "bg-destructive/5",
    borderClass: "border-destructive/20",
  },
};

// ─── Shared Sub-components ────────────────────────────────────────────────────

function RequiredMark() {
  return <span className="text-destructive ms-0.5">*</span>;
}

function StepBadge({
  step,
  active,
  done,
}: { step: number; active: boolean; done: boolean }) {
  return (
    <div
      className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold transition-all ${
        done
          ? "bg-success text-success-foreground"
          : active
            ? "bg-accent text-accent-foreground shadow-md"
            : "bg-muted text-muted-foreground"
      }`}
    >
      {done ? <CheckCircle2 className="w-4 h-4" /> : step}
    </div>
  );
}

function IdPhotoZone({
  label,
  value,
  onChange,
  ocid,
  required,
}: {
  label: string;
  value: string;
  onChange: (url: string) => void;
  ocid: string;
  required?: boolean;
}) {
  const { isRTL } = useI18n();
  const inputRef = useRef<HTMLInputElement>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [isUploading, setIsUploading] = useState(false);

  const handleFile = (file: File) => {
    if (!file.type.startsWith("image/")) {
      toast.error(isRTL ? "يُرجى رفع صورة فقط" : "Please upload an image file");
      return;
    }
    setIsUploading(true);
    const reader = new FileReader();
    reader.onload = (e) => {
      onChange(e.target?.result as string);
      setIsUploading(false);
    };
    reader.onerror = () => {
      toast.error(isRTL ? "فشل في قراءة الملف" : "Failed to read file");
      setIsUploading(false);
    };
    reader.readAsDataURL(file);
  };

  return (
    <div className="space-y-2">
      <Label>
        {label}
        {required && <RequiredMark />}
      </Label>
      {/* biome-ignore lint/a11y/useKeyWithClickEvents: keyboard handled via input */}
      <div
        onClick={() => inputRef.current?.click()}
        onDragOver={(e) => {
          e.preventDefault();
          setIsDragging(true);
        }}
        onDragLeave={() => setIsDragging(false)}
        onDrop={(e) => {
          e.preventDefault();
          setIsDragging(false);
          const f = e.dataTransfer.files[0];
          if (f) handleFile(f);
        }}
        data-ocid={ocid}
        className={`relative border-2 border-dashed rounded-xl cursor-pointer transition-all duration-200 overflow-hidden ${
          value
            ? "border-success/50 bg-success/5"
            : isDragging
              ? "border-accent bg-accent/5 scale-[1.01]"
              : "border-border hover:border-accent/60 hover:bg-accent/5 bg-muted/30"
        }`}
        style={{ minHeight: "8rem" }}
      >
        {value ? (
          <div className="relative w-full h-32">
            <img
              src={value}
              alt={label}
              className="w-full h-full object-cover"
            />
            <div className="absolute inset-0 bg-black/20 flex items-center justify-center opacity-0 hover:opacity-100 transition-opacity">
              <p className="text-white text-sm font-medium">
                {isRTL ? "انقر للتغيير" : "Click to change"}
              </p>
            </div>
            <div className="absolute top-2 end-2">
              <Badge className="bg-success/90 text-success-foreground text-xs gap-1">
                <CheckCircle2 className="w-3 h-3" />
                {isRTL ? "تم الرفع" : "Uploaded"}
              </Badge>
            </div>
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center gap-2 p-6">
            {isUploading ? (
              <Loader2 className="w-8 h-8 text-accent animate-spin" />
            ) : (
              <>
                <div className="w-12 h-12 rounded-xl bg-accent/10 flex items-center justify-center">
                  <Upload className="w-6 h-6 text-accent" />
                </div>
                <p className="text-sm text-muted-foreground text-center">
                  {isRTL
                    ? "اسحب الصورة هنا أو انقر للاختيار"
                    : "Drag image here or click to choose"}
                </p>
                <p className="text-xs text-muted-foreground/70">
                  PNG, JPG, JPEG
                </p>
              </>
            )}
          </div>
        )}
      </div>
      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={(e) => {
          const f = e.target.files?.[0];
          if (f) handleFile(f);
        }}
      />
    </div>
  );
}

// ─── Form State ───────────────────────────────────────────────────────────────

type FormState = {
  // KYC personal info
  fullName: string;
  phoneNumber: string;
  idPhotoFrontUrl: string;
  idPhotoBackUrl: string;
  // Business info
  businessName: string;
  businessNameAr: string;
  description: string;
  descriptionAr: string;
  category: ProductCategory;
  contactPhone: string;
  businessDetails: string;
};

const EMPTY_FORM: FormState = {
  fullName: "",
  phoneNumber: "",
  idPhotoFrontUrl: "",
  idPhotoBackUrl: "",
  businessName: "",
  businessNameAr: "",
  description: "",
  descriptionAr: "",
  category: "electronics",
  contactPhone: "",
  businessDetails: "",
};

type Step = 1 | 2 | 3;

// ─── Page ─────────────────────────────────────────────────────────────────────

export default function SellerRegisterPage() {
  const { t, isRTL } = useI18n();
  const { isLoggedIn, login } = useAuth();

  const { data: paymentMethodStrings, isLoading: pmLoading } =
    useAdminPaymentMethods();
  const { data: existingRequestRaw, isLoading: requestLoading } =
    useMySellerRequest();
  const existingRequest = existingRequestRaw as
    | import("../types").SellerRequest
    | null
    | undefined;
  const submitMutation = useSubmitSellerRequest();

  const [form, setForm] = useState<FormState>(EMPTY_FORM);
  const [touched, setTouched] = useState<Record<string, boolean>>({});
  const [resubmitting, setResubmitting] = useState(false);
  const [step, setStep] = useState<Step>(1);

  const set = (field: keyof FormState, val: string) =>
    setForm((prev) => ({ ...prev, [field]: val }));
  const touch = (field: string) =>
    setTouched((prev) => ({ ...prev, [field]: true }));
  const fieldErr = (f: string, val: string) => !!(touched[f] && !val.trim());

  const steps = [
    { label: isRTL ? "معلومات شخصية" : "Personal Info", icon: User },
    { label: isRTL ? "التحقق من الهوية" : "ID Verification", icon: IdCard },
    { label: isRTL ? "معلومات المتجر" : "Store Info", icon: Store },
  ];

  const handleFinalSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const requiredFields: Array<keyof FormState> = [
      "fullName",
      "phoneNumber",
      "businessName",
      "businessNameAr",
      "description",
      "contactPhone",
    ];
    const allTouched = Object.fromEntries(requiredFields.map((f) => [f, true]));
    setTouched(allTouched);
    if (requiredFields.some((f) => !form[f].trim())) return;
    if (!form.idPhotoFrontUrl || !form.idPhotoBackUrl) {
      toast.error(
        isRTL
          ? "يجب رفع صورتي الهوية (الأمامية والخلفية)"
          : "Please upload both sides of your ID",
      );
      return;
    }
    submitMutation.mutate(form, {
      onSuccess: () => {
        toast.success(
          isRTL ? "تم إرسال طلبك بنجاح" : "Request submitted successfully",
        );
        setResubmitting(false);
      },
      onError: () => toast.error(t.error),
    });
  };

  const handleResubmit = () => {
    setForm(EMPTY_FORM);
    setTouched({});
    setStep(1);
    setResubmitting(true);
  };

  const goNext = (nextStep: Step) => {
    setStep(nextStep);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  // ── Unauthenticated ─────────────────────────────────────────────────────────
  if (!isLoggedIn) {
    return (
      <Layout hideCategoryTabs>
        <div
          className="container max-w-lg py-24 flex flex-col items-center text-center gap-6"
          data-ocid="seller_register.page"
        >
          <div className="w-20 h-20 rounded-2xl bg-accent/10 flex items-center justify-center shadow-subtle">
            <Store className="w-10 h-10 text-accent" />
          </div>
          <div className="space-y-2">
            <h1 className="font-display text-2xl font-bold">
              {t.sellerRegister}
            </h1>
            <p className="text-muted-foreground max-w-xs mx-auto">
              {t.sellerRegisterDesc}
            </p>
          </div>
          <Alert className="text-start">
            <AlertCircle className="h-4 w-4" />
            <AlertDescription>
              {isRTL
                ? "يجب تسجيل الدخول عبر Internet Identity للوصول إلى هذه الصفحة."
                : "You need to log in with Internet Identity to access this page."}
            </AlertDescription>
          </Alert>
          <Button
            onClick={login}
            className="gap-2 bg-accent hover:bg-accent/90 text-accent-foreground"
            data-ocid="seller_register.login_button"
          >
            {t.login}
            <ArrowRight className="w-4 h-4 rtl-flip" />
          </Button>
        </div>
      </Layout>
    );
  }

  // ── Loading ─────────────────────────────────────────────────────────────────
  if (requestLoading) {
    return (
      <Layout hideCategoryTabs>
        <div
          className="container max-w-2xl py-10 flex justify-center"
          data-ocid="seller_register.loading_state"
        >
          <Loader2 className="w-8 h-8 animate-spin text-accent" />
        </div>
      </Layout>
    );
  }

  // ── Existing request status view ────────────────────────────────────────────
  if (existingRequest && !resubmitting) {
    const status = existingRequest.status as SellerRequestStatus;
    const cfg = STATUS_CONFIG[status];

    // Decode KYC data from businessDetails if available
    let kycData: {
      fullName?: string;
      phoneNumber?: string;
      idPhotoFrontUrl?: string;
      idPhotoBackUrl?: string;
    } = {};
    try {
      const parsed = JSON.parse(existingRequest.businessName ? "{}" : "{}");
      kycData = parsed;
    } catch {
      /* ignore */
    }
    // Use direct fields if present (from types.ts KYC fields)
    if (existingRequest.fullName) kycData.fullName = existingRequest.fullName;
    if (existingRequest.phoneNumber)
      kycData.phoneNumber = existingRequest.phoneNumber;
    if (existingRequest.idPhotoFrontUrl)
      kycData.idPhotoFrontUrl = existingRequest.idPhotoFrontUrl;
    if (existingRequest.idPhotoBackUrl)
      kycData.idPhotoBackUrl = existingRequest.idPhotoBackUrl;

    return (
      <Layout hideCategoryTabs>
        <div
          className="container max-w-2xl py-10 space-y-6"
          data-ocid="seller_register.page"
        >
          {/* Page header */}
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-accent/10 flex items-center justify-center">
              <Store className="w-5 h-5 text-accent" />
            </div>
            <div>
              <h1 className="font-display text-xl font-bold">
                {t.sellerRegister}
              </h1>
              <p className="text-sm text-muted-foreground">
                {t.sellerRegisterDesc}
              </p>
            </div>
          </div>

          {/* Status card */}
          <Card className={`border ${cfg.bgClass} ${cfg.borderClass}`}>
            <CardContent className="p-6">
              <div className="flex items-start gap-4">
                <div className={`mt-0.5 ${cfg.colorClass}`}>{cfg.icon}</div>
                <div className="flex-1 min-w-0 space-y-2">
                  <div className="flex items-center gap-2 flex-wrap">
                    <p className="font-semibold text-foreground">
                      {existingRequest.businessName}
                    </p>
                    <Badge
                      variant="secondary"
                      className={`text-xs ${cfg.colorClass}`}
                      data-ocid="seller_register.status_badge"
                    >
                      {t[status as keyof typeof t] as string}
                    </Badge>
                  </div>
                  <p className="text-sm text-muted-foreground">
                    {status === "pending"
                      ? t.requestPending
                      : status === "approved"
                        ? t.requestApproved
                        : t.requestRejected}
                  </p>

                  {/* Submitted KYC info */}
                  {(kycData.fullName || kycData.phoneNumber) && (
                    <div className="mt-3 p-3 rounded-lg bg-background border border-border space-y-2">
                      <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">
                        {isRTL ? "بيانات التحقق المُرسلة" : "Submitted KYC Info"}
                      </p>
                      {kycData.fullName && (
                        <div className="flex items-center gap-2 text-sm">
                          <User className="w-3.5 h-3.5 text-muted-foreground" />
                          <span>{kycData.fullName}</span>
                        </div>
                      )}
                      {kycData.phoneNumber && (
                        <div className="flex items-center gap-2 text-sm">
                          <Phone className="w-3.5 h-3.5 text-muted-foreground" />
                          <span>{kycData.phoneNumber}</span>
                        </div>
                      )}
                      {(kycData.idPhotoFrontUrl || kycData.idPhotoBackUrl) && (
                        <div className="flex gap-2 pt-1">
                          {kycData.idPhotoFrontUrl && (
                            <div className="space-y-0.5">
                              <p className="text-xs text-muted-foreground">
                                {isRTL ? "أمامي" : "Front"}
                              </p>
                              <img
                                src={kycData.idPhotoFrontUrl}
                                alt="ID front"
                                className="kyc-document-thumbnail h-16 w-24 object-cover"
                              />
                            </div>
                          )}
                          {kycData.idPhotoBackUrl && (
                            <div className="space-y-0.5">
                              <p className="text-xs text-muted-foreground">
                                {isRTL ? "خلفي" : "Back"}
                              </p>
                              <img
                                src={kycData.idPhotoBackUrl}
                                alt="ID back"
                                className="kyc-document-thumbnail h-16 w-24 object-cover"
                              />
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                  )}

                  {/* Admin note */}
                  {existingRequest.reviewNote && (
                    <Alert className="mt-3">
                      <FileText className="h-4 w-4" />
                      <AlertTitle>
                        {isRTL ? "ملاحظة الإدارة" : "Admin Note"}
                      </AlertTitle>
                      <AlertDescription>
                        {existingRequest.reviewNote}
                      </AlertDescription>
                    </Alert>
                  )}
                </div>
              </div>
            </CardContent>
          </Card>

          {/* APPROVED: payment instructions + dashboard link */}
          {status === "approved" && (
            <>
              <Card className="border-success/30 bg-success/5">
                <CardHeader className="pb-3">
                  <CardTitle className="text-base flex items-center gap-2 text-success">
                    <BadgeCheck className="w-5 h-5" />
                    {isRTL
                      ? "تم قبولك كبائع!"
                      : "You are approved as a seller!"}
                  </CardTitle>
                  <CardDescription>
                    {isRTL
                      ? "يرجى دفع رسوم الاشتراك الشهري لتفعيل حسابك وبدء نشر منتجاتك."
                      : "Please pay the monthly subscription fee to activate your account and start listing products."}
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-3">
                  {!pmLoading && (
                    <>
                      <p className="text-sm font-medium flex items-center gap-2">
                        <CreditCard className="w-4 h-4 text-accent" />
                        {t.adminPaymentMethods}
                      </p>
                      <div className="space-y-2">
                        {((paymentMethodStrings ?? []) as string[]).length >
                        0 ? (
                          (paymentMethodStrings as string[]).map(
                            (method, idx) => (
                              <div
                                key={method || idx}
                                className="p-3 rounded-lg bg-card border border-border"
                                data-ocid={`seller_register.payment_method.${idx + 1}`}
                              >
                                <p className="text-sm">{method}</p>
                              </div>
                            ),
                          )
                        ) : (
                          <div className="p-3 rounded-lg bg-card border border-border">
                            <p className="text-sm text-muted-foreground">
                              {isRTL
                                ? "تواصل مع الإدارة لمعرفة طرق الدفع المتاحة"
                                : "Contact admin for available payment methods"}
                            </p>
                          </div>
                        )}
                      </div>
                    </>
                  )}
                </CardContent>
              </Card>

              <Button
                asChild
                className="w-full gap-2 bg-accent hover:bg-accent/90 text-accent-foreground"
                data-ocid="seller_register.go_to_dashboard_button"
              >
                <Link to="/seller-dashboard">
                  {isRTL
                    ? "الانتقال إلى لوحة البائع"
                    : "Go to Seller Dashboard"}
                  <ArrowRight className="w-4 h-4 rtl-flip" />
                </Link>
              </Button>
            </>
          )}

          {/* REJECTED: option to resubmit */}
          {status === "rejected" && (
            <div className="flex flex-col items-start gap-3">
              <Alert variant="destructive">
                <XCircle className="h-4 w-4" />
                <AlertTitle>
                  {isRTL ? "تم رفض طلبك" : "Your request was rejected"}
                </AlertTitle>
                <AlertDescription>
                  {isRTL
                    ? "يمكنك مراجعة ملاحظة الإدارة وإعادة تقديم طلب جديد."
                    : "You can review the admin note and submit a new request."}
                </AlertDescription>
              </Alert>
              <Button
                onClick={handleResubmit}
                variant="outline"
                className="gap-2"
                data-ocid="seller_register.resubmit_button"
              >
                <RefreshCcw className="w-4 h-4" />
                {isRTL ? "إعادة تقديم الطلب" : "Resubmit Request"}
              </Button>
            </div>
          )}

          {/* PENDING: info */}
          {status === "pending" && (
            <Alert>
              <Clock className="h-4 w-4" />
              <AlertDescription className="text-sm">
                {isRTL
                  ? "طلبك قيد المراجعة من قِبل الإدارة. سيتم إخطارك عند اتخاذ قرار."
                  : "Your request is under admin review. You will be notified once a decision is made."}
              </AlertDescription>
            </Alert>
          )}
        </div>
      </Layout>
    );
  }

  // ── Registration Form (Multi-Step) ──────────────────────────────────────────
  return (
    <Layout hideCategoryTabs>
      <div
        className="container max-w-2xl py-10 space-y-6"
        data-ocid="seller_register.page"
      >
        {/* Page Header */}
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-accent/10 flex items-center justify-center">
            <Store className="w-5 h-5 text-accent" />
          </div>
          <div>
            <h1 className="font-display text-xl font-bold">
              {resubmitting
                ? isRTL
                  ? "إعادة تقديم طلب البائع"
                  : "Resubmit Seller Request"
                : t.sellerRegister}
            </h1>
            <p className="text-sm text-muted-foreground">
              {t.sellerRegisterDesc}
            </p>
          </div>
        </div>

        {/* Step indicator */}
        <div className="flex items-center gap-2">
          {steps.map((s, i) => (
            <div key={s.label} className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => i + 1 < step && setStep((i + 1) as Step)}
                className="flex items-center gap-2 disabled:pointer-events-none"
                disabled={i + 1 > step}
                data-ocid={`seller_register.step.${i + 1}`}
              >
                <StepBadge
                  step={i + 1}
                  active={step === i + 1}
                  done={step > i + 1}
                />
                <span
                  className={`text-sm font-medium hidden sm:block ${
                    step === i + 1 ? "text-foreground" : "text-muted-foreground"
                  }`}
                >
                  {s.label}
                </span>
              </button>
              {i < steps.length - 1 && (
                <div
                  className={`flex-1 h-0.5 w-8 rounded-full ${
                    step > i + 1 ? "bg-success" : "bg-border"
                  }`}
                />
              )}
            </div>
          ))}
        </div>

        {/* ── Step 1: Personal KYC Info ── */}
        {step === 1 && (
          <Card data-ocid="seller_register.personal_info_panel">
            <CardHeader>
              <CardTitle className="text-base flex items-center gap-2">
                <User className="w-4 h-4 text-accent" />
                {isRTL ? "المعلومات الشخصية" : "Personal Information"}
              </CardTitle>
              <CardDescription>
                {isRTL
                  ? "أدخل اسمك الكامل ورقم هاتفك كما يظهران في الهوية الرسمية"
                  : "Enter your full name and phone number as they appear on your official ID"}
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-5">
              {/* Full Name */}
              <div className="space-y-1.5">
                <Label htmlFor="sr-fullname">
                  {t.fullName}
                  <RequiredMark />
                </Label>
                <Input
                  id="sr-fullname"
                  value={form.fullName}
                  onChange={(e) => set("fullName", e.target.value)}
                  onBlur={() => touch("fullName")}
                  placeholder={
                    isRTL ? "محمد عبدالله الأحمدي" : "John Michael Smith"
                  }
                  data-ocid="seller_register.full_name_input"
                />
                {fieldErr("fullName", form.fullName) && (
                  <p
                    className="text-xs text-destructive"
                    data-ocid="seller_register.full_name_input.field_error"
                  >
                    {t.required}
                  </p>
                )}
              </div>

              {/* Phone Number */}
              <div className="space-y-1.5">
                <Label htmlFor="sr-phonenumber">
                  {t.phoneNumber}
                  <RequiredMark />
                </Label>
                <Input
                  id="sr-phonenumber"
                  type="tel"
                  value={form.phoneNumber}
                  onChange={(e) => set("phoneNumber", e.target.value)}
                  onBlur={() => touch("phoneNumber")}
                  placeholder="+966 5X XXX XXXX"
                  data-ocid="seller_register.phone_number_input"
                />
                {fieldErr("phoneNumber", form.phoneNumber) && (
                  <p
                    className="text-xs text-destructive"
                    data-ocid="seller_register.phone_number_input.field_error"
                  >
                    {t.required}
                  </p>
                )}
              </div>

              <Button
                type="button"
                className="w-full gap-2 bg-accent hover:bg-accent/90 text-accent-foreground"
                disabled={!form.fullName.trim() || !form.phoneNumber.trim()}
                onClick={() => {
                  setTouched({ fullName: true, phoneNumber: true });
                  if (form.fullName.trim() && form.phoneNumber.trim())
                    goNext(2);
                }}
                data-ocid="seller_register.next_step1_button"
              >
                {isRTL ? "التالي" : "Next"}{" "}
                <ArrowRight className="w-4 h-4 rtl-flip" />
              </Button>
            </CardContent>
          </Card>
        )}

        {/* ── Step 2: ID Photo Upload ── */}
        {step === 2 && (
          <Card data-ocid="seller_register.id_verification_panel">
            <CardHeader>
              <CardTitle className="text-base flex items-center gap-2">
                <IdCard className="w-4 h-4 text-accent" />
                {t.verifyIdentity}
              </CardTitle>
              <CardDescription>
                {isRTL
                  ? "ارفع صورة واضحة لكلا وجهي هويتك الوطنية أو جواز السفر"
                  : "Upload a clear photo of both sides of your national ID or passport"}
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-5">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <IdPhotoZone
                  label={t.idPhotoFront}
                  value={form.idPhotoFrontUrl}
                  onChange={(url) => set("idPhotoFrontUrl", url)}
                  ocid="seller_register.id_front_upload"
                  required
                />
                <IdPhotoZone
                  label={t.idPhotoBack}
                  value={form.idPhotoBackUrl}
                  onChange={(url) => set("idPhotoBackUrl", url)}
                  ocid="seller_register.id_back_upload"
                  required
                />
              </div>

              <Alert>
                <ShieldCheck className="h-4 w-4" />
                <AlertDescription className="text-xs">
                  {isRTL
                    ? "صورك محمية ومشفّرة. لن يتم مشاركتها مع أي جهة خارجية."
                    : "Your photos are protected and encrypted. They will not be shared with any third party."}
                </AlertDescription>
              </Alert>

              <div className="flex gap-3">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setStep(1)}
                  className="flex-1"
                  data-ocid="seller_register.back_step1_button"
                >
                  {isRTL ? "رجوع" : "Back"}
                </Button>
                <Button
                  type="button"
                  className="flex-1 gap-2 bg-accent hover:bg-accent/90 text-accent-foreground"
                  disabled={!form.idPhotoFrontUrl || !form.idPhotoBackUrl}
                  onClick={() => goNext(3)}
                  data-ocid="seller_register.next_step2_button"
                >
                  {isRTL ? "التالي" : "Next"}{" "}
                  <ArrowRight className="w-4 h-4 rtl-flip" />
                </Button>
              </div>
            </CardContent>
          </Card>
        )}

        {/* ── Step 3: Business Info + Submit ── */}
        {step === 3 && (
          <>
            {/* Platform fee info */}
            {!pmLoading && (
              <Card className="border-accent/30 bg-accent/5">
                <CardHeader className="pb-3">
                  <CardTitle className="text-base flex items-center gap-2">
                    <CreditCard className="w-4 h-4 text-accent" />
                    {t.adminPaymentMethods}
                  </CardTitle>
                  <CardDescription>
                    {isRTL
                      ? "يرجى دفع رسوم الاشتراك عبر إحدى الطرق التالية قبل أو بعد إرسال طلبك:"
                      : "Please pay the platform subscription fee using one of the methods below before or after submitting:"}
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-2">
                  {((paymentMethodStrings ?? []) as string[]).length > 0
                    ? (paymentMethodStrings as string[]).map((method, idx) => (
                        <div
                          key={method || idx}
                          className="p-3 rounded-lg bg-card border border-border"
                          data-ocid={`seller_register.payment_method.${idx + 1}`}
                        >
                          <p className="font-medium text-sm">{method}</p>
                        </div>
                      ))
                    : [
                        "تحويل بنكي / Bank Transfer",
                        "كاش عند التسليم / Cash on Delivery",
                      ].map((method) => (
                        <div
                          key={method}
                          className="p-3 rounded-lg bg-card border border-border"
                        >
                          <p className="font-medium text-sm">{method}</p>
                        </div>
                      ))}
                </CardContent>
              </Card>
            )}

            <Card data-ocid="seller_register.business_info_panel">
              <CardHeader>
                <CardTitle className="text-base">
                  {isRTL ? "معلومات المتجر" : "Store Information"}
                </CardTitle>
              </CardHeader>
              <CardContent>
                <form
                  onSubmit={handleFinalSubmit}
                  className="space-y-5"
                  noValidate
                >
                  {/* Store Name row */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="space-y-1.5">
                      <Label htmlFor="sr-bn">
                        {t.businessName} (EN)
                        <RequiredMark />
                      </Label>
                      <Input
                        id="sr-bn"
                        value={form.businessName}
                        onChange={(e) => set("businessName", e.target.value)}
                        onBlur={() => touch("businessName")}
                        placeholder="My Store"
                        data-ocid="seller_register.business_name_input"
                      />
                      {fieldErr("businessName", form.businessName) && (
                        <p
                          className="text-xs text-destructive"
                          data-ocid="seller_register.business_name_input.field_error"
                        >
                          {t.required}
                        </p>
                      )}
                    </div>
                    <div className="space-y-1.5">
                      <Label htmlFor="sr-bn-ar">
                        {t.businessNameAr}
                        <RequiredMark />
                      </Label>
                      <Input
                        id="sr-bn-ar"
                        value={form.businessNameAr}
                        onChange={(e) => set("businessNameAr", e.target.value)}
                        onBlur={() => touch("businessNameAr")}
                        placeholder="متجري"
                        className="text-right"
                        data-ocid="seller_register.business_name_ar_input"
                      />
                      {fieldErr("businessNameAr", form.businessNameAr) && (
                        <p
                          className="text-xs text-destructive"
                          data-ocid="seller_register.business_name_ar_input.field_error"
                        >
                          {t.required}
                        </p>
                      )}
                    </div>
                  </div>

                  {/* Description row */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="space-y-1.5">
                      <Label htmlFor="sr-desc">
                        {t.descriptionLabel} (EN)
                        <RequiredMark />
                      </Label>
                      <Textarea
                        id="sr-desc"
                        value={form.description}
                        onChange={(e) => set("description", e.target.value)}
                        onBlur={() => touch("description")}
                        placeholder="Describe your business..."
                        rows={3}
                        data-ocid="seller_register.description_input"
                      />
                      {fieldErr("description", form.description) && (
                        <p
                          className="text-xs text-destructive"
                          data-ocid="seller_register.description_input.field_error"
                        >
                          {t.required}
                        </p>
                      )}
                    </div>
                    <div className="space-y-1.5">
                      <Label htmlFor="sr-desc-ar">
                        {t.descriptionLabel} (AR)
                      </Label>
                      <Textarea
                        id="sr-desc-ar"
                        value={form.descriptionAr}
                        onChange={(e) => set("descriptionAr", e.target.value)}
                        placeholder="وصف نشاطك التجاري..."
                        rows={3}
                        className="text-right"
                        data-ocid="seller_register.description_ar_input"
                      />
                    </div>
                  </div>

                  {/* Category + Contact Phone */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="space-y-1.5">
                      <Label htmlFor="sr-cat">
                        {t.categoryLabel}
                        <RequiredMark />
                      </Label>
                      <Select
                        value={form.category}
                        onValueChange={(v) =>
                          set("category", v as ProductCategory)
                        }
                      >
                        <SelectTrigger
                          id="sr-cat"
                          data-ocid="seller_register.category_select"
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
                    <div className="space-y-1.5">
                      <Label htmlFor="sr-phone">
                        {t.phone}
                        <RequiredMark />
                      </Label>
                      <Input
                        id="sr-phone"
                        type="tel"
                        value={form.contactPhone}
                        onChange={(e) => set("contactPhone", e.target.value)}
                        onBlur={() => touch("contactPhone")}
                        placeholder="+966 5X XXX XXXX"
                        data-ocid="seller_register.phone_input"
                      />
                      {fieldErr("contactPhone", form.contactPhone) && (
                        <p
                          className="text-xs text-destructive"
                          data-ocid="seller_register.phone_input.field_error"
                        >
                          {t.required}
                        </p>
                      )}
                    </div>
                  </div>

                  {/* Business verification details */}
                  <div className="space-y-1.5">
                    <Label htmlFor="sr-details">
                      {isRTL
                        ? "تفاصيل التحقق من النشاط التجاري"
                        : "Business Verification Details"}
                    </Label>
                    <Textarea
                      id="sr-details"
                      value={form.businessDetails}
                      onChange={(e) => set("businessDetails", e.target.value)}
                      placeholder={
                        isRTL
                          ? "رقم السجل التجاري، بيانات الترخيص..."
                          : "Commercial registration number, license details..."
                      }
                      rows={3}
                      data-ocid="seller_register.business_details_input"
                    />
                    <p className="text-xs text-muted-foreground">
                      {isRTL
                        ? "اختياري — يساعد في تسريع مراجعة الطلب"
                        : "Optional — helps speed up the review process"}
                    </p>
                  </div>

                  {/* Navigation + Submit */}
                  <div className="flex gap-3 pt-2">
                    <Button
                      type="button"
                      variant="outline"
                      onClick={() => setStep(2)}
                      className="flex-1"
                      data-ocid="seller_register.back_step2_button"
                    >
                      {isRTL ? "رجوع" : "Back"}
                    </Button>
                    <Button
                      type="submit"
                      disabled={submitMutation.isPending}
                      className="flex-1 gap-2 bg-accent hover:bg-accent/90 text-accent-foreground"
                      data-ocid="seller_register.submit_button"
                    >
                      {submitMutation.isPending && (
                        <Loader2 className="w-4 h-4 animate-spin" />
                      )}
                      {t.submitRequest}
                    </Button>
                  </div>
                </form>
              </CardContent>
            </Card>

            {/* Info footer */}
            <Alert>
              <AlertCircle className="h-4 w-4" />
              <AlertDescription className="text-sm">
                {isRTL
                  ? "بعد إرسال طلبك، سيتم مراجعته من قِبل الإدارة. ستتمكن من نشر منتجاتك بعد الموافقة ودفع رسوم الاشتراك."
                  : "After submitting your request, it will be reviewed by the admin. You can start listing products after approval and subscription payment."}
              </AlertDescription>
            </Alert>
          </>
        )}
      </div>
    </Layout>
  );
}
