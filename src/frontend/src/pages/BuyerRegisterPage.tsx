import { Alert, AlertDescription } from "@/components/ui/alert";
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
import { Progress } from "@/components/ui/progress";
import { useNavigate } from "@tanstack/react-router";
import {
  AlertCircle,
  ArrowRight,
  BadgeCheck,
  Camera,
  CheckCircle2,
  Clock,
  CreditCard,
  IdCard,
  Loader2,
  ShieldCheck,
  Upload,
  User,
  XCircle,
} from "lucide-react";
import { useRef, useState } from "react";
import { toast } from "sonner";
import { Layout } from "../components/Layout";
import { useAuth } from "../hooks/use-auth";
import { useMyBuyerProfile, useRegisterBuyer } from "../hooks/use-backend";
import { useI18n } from "../i18n";

// ─── Upload Zone ──────────────────────────────────────────────────────────────

type UploadState = "idle" | "uploading" | "done" | "error";

function IdPhotoZone({
  label,
  sublabel,
  value,
  onChange,
  ocid,
}: {
  label: string;
  sublabel?: string;
  value: string;
  onChange: (url: string) => void;
  ocid: string;
}) {
  const { isRTL } = useI18n();
  const inputRef = useRef<HTMLInputElement>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [uploadState, setUploadState] = useState<UploadState>("idle");
  const [progress, setProgress] = useState(0);

  const handleFile = async (file: File) => {
    if (!file.type.startsWith("image/")) {
      toast.error(
        isRTL
          ? "يُرجى رفع ملف صورة فقط (PNG, JPG)"
          : "Please upload an image file (PNG, JPG)",
      );
      return;
    }
    if (file.size > 10 * 1024 * 1024) {
      toast.error(
        isRTL
          ? "حجم الصورة يجب أن يكون أقل من 10MB"
          : "Image size must be less than 10MB",
      );
      return;
    }

    setUploadState("uploading");
    setProgress(0);

    try {
      // Simulate upload progress then convert to base64
      const progressInterval = setInterval(() => {
        setProgress((p) => {
          if (p >= 85) {
            clearInterval(progressInterval);
            return p;
          }
          return p + 15;
        });
      }, 100);

      const reader = new FileReader();
      reader.onload = (e) => {
        clearInterval(progressInterval);
        setProgress(100);
        const result = e.target?.result as string;
        onChange(result);
        setUploadState("done");
      };
      reader.onerror = () => {
        clearInterval(progressInterval);
        setUploadState("error");
        toast.error(isRTL ? "فشل في قراءة الملف" : "Failed to read file");
      };
      reader.readAsDataURL(file);
    } catch {
      setUploadState("error");
    }
  };

  return (
    <div className="space-y-2">
      <div className="flex items-center gap-1.5">
        <Label className="text-sm font-semibold">{label}</Label>
        {value && (
          <Badge className="text-xs bg-success/15 text-success border-success/30 gap-1 py-0">
            <CheckCircle2 className="w-3 h-3" />
            {isRTL ? "مرفوع" : "Uploaded"}
          </Badge>
        )}
      </div>
      {sublabel && (
        <p className="text-xs text-muted-foreground -mt-1">{sublabel}</p>
      )}

      {/* biome-ignore lint/a11y/useSemanticElements: needs drag events */}
      <div
        role="button"
        tabIndex={0}
        aria-label={label}
        onClick={() => inputRef.current?.click()}
        onKeyDown={(e) => e.key === "Enter" && inputRef.current?.click()}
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
        className={[
          "relative border-2 border-dashed rounded-2xl cursor-pointer transition-all duration-200 overflow-hidden focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent",
          value
            ? "border-success/40 bg-success/5"
            : isDragging
              ? "border-accent bg-accent/8 scale-[1.01] shadow-md"
              : "border-border hover:border-accent/50 hover:bg-accent/4 bg-muted/30",
        ].join(" ")}
        style={{ minHeight: "9rem" }}
      >
        {value ? (
          <div className="relative w-full h-36">
            <img
              src={value}
              alt={label}
              className="w-full h-full object-cover"
            />
            <div className="absolute inset-0 bg-foreground/30 flex flex-col items-center justify-center opacity-0 hover:opacity-100 transition-opacity">
              <Camera className="w-6 h-6 text-background mb-1" />
              <p className="text-background text-xs font-medium">
                {isRTL ? "انقر للتغيير" : "Click to change"}
              </p>
            </div>
          </div>
        ) : uploadState === "uploading" ? (
          <div className="flex flex-col items-center justify-center gap-3 p-6">
            <Loader2 className="w-8 h-8 text-accent animate-spin" />
            <div className="w-full max-w-[120px] space-y-1">
              <Progress value={progress} className="h-1.5" />
              <p className="text-xs text-center text-muted-foreground">
                {progress}%
              </p>
            </div>
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center gap-2 p-6">
            <div className="w-14 h-14 rounded-2xl bg-accent/10 flex items-center justify-center">
              <Upload className="w-6 h-6 text-accent" />
            </div>
            <p className="text-sm text-muted-foreground text-center font-medium">
              {isRTL
                ? "اسحب الصورة هنا أو انقر للاختيار"
                : "Drag image here or click to choose"}
            </p>
            <p className="text-xs text-muted-foreground/60">
              PNG, JPG, JPEG · max 10MB
            </p>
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
          // Reset so same file can be re-selected
          e.target.value = "";
        }}
      />
    </div>
  );
}

// ─── Step Indicator ───────────────────────────────────────────────────────────

function StepIndicator({
  steps,
  current,
}: {
  steps: { label: string }[];
  current: number;
}) {
  return (
    <div className="flex items-center gap-1">
      {steps.map((s, i) => {
        const num = i + 1;
        const done = current > num;
        const active = current === num;
        return (
          <div
            key={s.label}
            className="flex items-center gap-1 flex-1 last:flex-none"
          >
            <div
              className={[
                "flex items-center gap-2 shrink-0",
                done || active ? "opacity-100" : "opacity-50",
              ].join(" ")}
            >
              <div
                className={[
                  "w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold transition-all",
                  done
                    ? "bg-success text-success-foreground"
                    : active
                      ? "bg-accent text-accent-foreground shadow-md ring-2 ring-accent/30"
                      : "bg-muted text-muted-foreground",
                ].join(" ")}
              >
                {done ? <CheckCircle2 className="w-3.5 h-3.5" /> : num}
              </div>
              <span
                className={[
                  "text-xs font-medium hidden sm:block",
                  active ? "text-foreground" : "text-muted-foreground",
                ].join(" ")}
              >
                {s.label}
              </span>
            </div>
            {i < steps.length - 1 && (
              <div
                className={[
                  "flex-1 h-0.5 mx-2 rounded-full transition-colors",
                  done ? "bg-success" : "bg-border",
                ].join(" ")}
              />
            )}
          </div>
        );
      })}
    </div>
  );
}

// ─── KYC Status Display ───────────────────────────────────────────────────────

function KycStatusView({
  kycStatus,
  isRTL,
  navigate,
}: {
  kycStatus: "pending" | "approved" | "rejected";
  isRTL: boolean;
  navigate: ReturnType<typeof useNavigate>;
}) {
  const configs = {
    pending: {
      icon: Clock,
      bg: "bg-warning/8",
      border: "border-warning/30",
      iconColor: "text-warning",
      iconBg: "bg-warning/10",
      titleAr: "طلبك قيد المراجعة",
      titleEn: "Your application is pending review",
      descAr: "سيتم مراجعة بياناتك خلال 1-3 أيام عمل. سنُبلغك بالنتيجة قريباً.",
      descEn:
        "Your information will be reviewed within 1-3 business days. We'll notify you of the result soon.",
      badgeAr: "قيد المراجعة",
      badgeEn: "Under Review",
      badgeClass: "bg-warning/15 text-warning border-warning/30",
    },
    approved: {
      icon: BadgeCheck,
      bg: "bg-success/8",
      border: "border-success/30",
      iconColor: "text-success",
      iconBg: "bg-success/10",
      titleAr: "تم التحقق من هويتك!",
      titleEn: "Identity Verified!",
      descAr: "مبروك! يمكنك الآن الوصول إلى جميع عروض البائعين وتصفح المنتجات.",
      descEn:
        "Congratulations! You can now access all seller offers and browse products.",
      badgeAr: "موثّق",
      badgeEn: "Verified",
      badgeClass: "bg-success/15 text-success border-success/30",
    },
    rejected: {
      icon: XCircle,
      bg: "bg-destructive/5",
      border: "border-destructive/20",
      iconColor: "text-destructive",
      iconBg: "bg-destructive/10",
      titleAr: "تم رفض طلبك",
      titleEn: "Your application was rejected",
      descAr:
        "للأسف، لم نتمكن من التحقق من هويتك. يمكنك إعادة التسجيل بمعلومات وصور أوضح.",
      descEn:
        "Unfortunately, we were unable to verify your identity. You may re-register with clearer information and photos.",
      badgeAr: "مرفوض",
      badgeEn: "Rejected",
      badgeClass: "bg-destructive/15 text-destructive border-destructive/30",
    },
  };

  const cfg = configs[kycStatus];
  const Icon = cfg.icon;

  return (
    <Layout hideCategoryTabs>
      <div
        className="container max-w-lg py-16 flex flex-col items-center gap-6 text-center"
        data-ocid="buyer_register.status_page"
      >
        <div
          className={`w-20 h-20 rounded-2xl ${cfg.iconBg} flex items-center justify-center shadow-subtle`}
        >
          <Icon className={`w-10 h-10 ${cfg.iconColor}`} />
        </div>

        <div className="space-y-2">
          <div className="flex items-center justify-center gap-2 flex-wrap">
            <h1 className="font-display text-2xl font-bold">
              {isRTL ? cfg.titleAr : cfg.titleEn}
            </h1>
            <Badge className={`${cfg.badgeClass} text-xs`}>
              {isRTL ? cfg.badgeAr : cfg.badgeEn}
            </Badge>
          </div>
          <p className="text-muted-foreground max-w-sm mx-auto">
            {isRTL ? cfg.descAr : cfg.descEn}
          </p>
        </div>

        <div className="flex gap-3 flex-wrap justify-center">
          {kycStatus === "approved" && (
            <Button
              onClick={() => navigate({ to: "/buyer-dashboard" })}
              className="gap-2 bg-accent hover:bg-accent/90 text-accent-foreground"
              data-ocid="buyer_register.go_to_dashboard_button"
            >
              {isRTL ? "لوحة المشتري" : "Buyer Dashboard"}
              <ArrowRight className="w-4 h-4 rtl-flip" />
            </Button>
          )}
          <Button
            variant={kycStatus === "approved" ? "outline" : "default"}
            onClick={() => navigate({ to: "/" })}
            className={
              kycStatus !== "approved"
                ? "gap-2 bg-accent hover:bg-accent/90 text-accent-foreground"
                : ""
            }
            data-ocid="buyer_register.browse_button"
          >
            {isRTL ? "تصفح المنتجات" : "Browse Products"}
          </Button>
        </div>
      </div>
    </Layout>
  );
}

// ─── Page ─────────────────────────────────────────────────────────────────────

type FormStep = 1 | 2 | 3;

export function BuyerRegisterPage() {
  const { t, isRTL } = useI18n();
  const { isLoggedIn, login, isLoading: authLoading } = useAuth();
  const navigate = useNavigate();
  const registerMutation = useRegisterBuyer();
  const { data: buyerProfile, isLoading: profileLoading } = useMyBuyerProfile();

  const [step, setStep] = useState<FormStep>(1);
  const [fullName, setFullName] = useState("");
  const [phoneNumber, setPhoneNumber] = useState("");
  const [idFrontUrl, setIdFrontUrl] = useState("");
  const [idBackUrl, setIdBackUrl] = useState("");
  const [touched, setTouched] = useState<Record<string, boolean>>({});
  const [submitted, setSubmitted] = useState(false);

  const touch = (f: string) => setTouched((p) => ({ ...p, [f]: true }));
  const hasError = (f: string, val: string) => !!(touched[f] && !val.trim());

  // Auth loading state
  if (authLoading) {
    return (
      <Layout hideCategoryTabs>
        <div
          className="container max-w-lg py-24 flex items-center justify-center"
          data-ocid="buyer_register.loading_state"
        >
          <div className="h-8 w-8 rounded-full border-2 border-accent border-t-transparent animate-spin" />
        </div>
      </Layout>
    );
  }

  // Not logged in
  if (!isLoggedIn) {
    return (
      <Layout hideCategoryTabs>
        <div
          className="container max-w-lg py-16 flex flex-col items-center gap-6 text-center"
          data-ocid="buyer_register.page"
        >
          <div className="w-20 h-20 rounded-2xl bg-accent/10 flex items-center justify-center shadow-subtle">
            <ShieldCheck className="w-10 h-10 text-accent" />
          </div>
          <div className="space-y-2">
            <h1 className="font-display text-2xl font-bold">
              {t.buyerRegister}
            </h1>
            <p className="text-muted-foreground max-w-xs mx-auto">
              {t.buyerRegisterDesc}
            </p>
          </div>
          <Alert className="text-start">
            <AlertCircle className="h-4 w-4" />
            <AlertDescription>
              {isRTL
                ? "يجب تسجيل الدخول عبر Internet Identity أولاً للمتابعة."
                : "You need to log in with Internet Identity first to continue."}
            </AlertDescription>
          </Alert>
          <Button
            onClick={login}
            className="gap-2 bg-accent hover:bg-accent/90 text-accent-foreground"
            data-ocid="buyer_register.login_button"
          >
            {t.login} <ArrowRight className="w-4 h-4 rtl-flip" />
          </Button>
        </div>
      </Layout>
    );
  }

  // Profile loading
  if (profileLoading) {
    return (
      <Layout hideCategoryTabs>
        <div
          className="container max-w-lg py-24 flex items-center justify-center"
          data-ocid="buyer_register.loading_state"
        >
          <div className="h-8 w-8 rounded-full border-2 border-accent border-t-transparent animate-spin" />
        </div>
      </Layout>
    );
  }

  // Existing KYC status
  if (buyerProfile && !submitted) {
    return (
      <KycStatusView
        kycStatus={buyerProfile.kycStatus}
        isRTL={isRTL}
        navigate={navigate}
      />
    );
  }

  // Success state after submit
  if (submitted) {
    return (
      <Layout hideCategoryTabs>
        <div
          className="container max-w-lg py-16 flex flex-col items-center gap-6 text-center"
          data-ocid="buyer_register.success_state"
        >
          <div className="w-20 h-20 rounded-2xl bg-success/10 flex items-center justify-center">
            <BadgeCheck className="w-10 h-10 text-success" />
          </div>
          <div className="space-y-2">
            <h1 className="font-display text-2xl font-bold text-success">
              {isRTL ? "تم التسجيل بنجاح!" : "Registration Successful!"}
            </h1>
            <p className="text-muted-foreground max-w-sm mx-auto leading-relaxed">
              {isRTL
                ? "طلبك قيد المراجعة / Your application is pending review. سيتم مراجعة بياناتك خلال 1-3 أيام عمل."
                : "Your application is pending review / طلبك قيد المراجعة. Your data will be reviewed within 1-3 business days."}
            </p>
          </div>
          <div className="flex gap-3 flex-wrap justify-center">
            <Button
              onClick={() => navigate({ to: "/" })}
              className="gap-2 bg-accent hover:bg-accent/90 text-accent-foreground"
              data-ocid="buyer_register.browse_button"
            >
              {isRTL ? "تصفح المنتجات" : "Browse Products"}
              <ArrowRight className="w-4 h-4 rtl-flip" />
            </Button>
            <Button
              variant="outline"
              onClick={() => navigate({ to: "/buyer-dashboard" })}
              data-ocid="buyer_register.dashboard_button"
            >
              {t.buyerDashboard}
            </Button>
          </div>
        </div>
      </Layout>
    );
  }

  // ─── Multi-step form ────────────────────────────────────────────────────────

  const steps = [
    { label: isRTL ? "معلومات شخصية" : "Personal Info" },
    { label: isRTL ? "التحقق من الهوية" : "ID Verification" },
    { label: isRTL ? "مراجعة وإرسال" : "Review & Submit" },
  ];

  const handleSubmit = () => {
    if (!fullName.trim() || !phoneNumber.trim()) {
      setTouched({ fullName: true, phoneNumber: true });
      toast.error(
        isRTL
          ? "يُرجى تعبئة جميع الحقول المطلوبة"
          : "Please fill all required fields",
      );
      return;
    }
    if (!idFrontUrl || !idBackUrl) {
      toast.error(
        isRTL
          ? "يجب رفع صورتي الهوية (الأمامية والخلفية)"
          : "Please upload both sides of your ID",
      );
      return;
    }

    registerMutation.mutate(
      {
        fullName,
        phoneNumber,
        idPhotoFrontUrl: idFrontUrl,
        idPhotoBackUrl: idBackUrl,
      },
      {
        onSuccess: () => {
          setSubmitted(true);
          toast.success(isRTL ? "تم التسجيل بنجاح" : "Registration successful");
        },
        onError: () => toast.error(t.error),
      },
    );
  };

  return (
    <Layout hideCategoryTabs>
      <div className="bg-card border-b border-border">
        <div className="container max-w-2xl py-6">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-accent/10 flex items-center justify-center">
              <ShieldCheck className="w-5 h-5 text-accent" />
            </div>
            <div>
              <h1 className="font-display text-xl font-bold">
                {t.buyerRegister}
              </h1>
              <p className="text-sm text-muted-foreground">
                {t.buyerRegisterDesc}
              </p>
            </div>
          </div>
        </div>
      </div>

      <div className="bg-background">
        <div
          className="container max-w-2xl py-8 space-y-6"
          data-ocid="buyer_register.page"
        >
          {/* Step indicator */}
          <StepIndicator steps={steps} current={step} />

          {/* Step 1: Personal Info */}
          {step === 1 && (
            <Card data-ocid="buyer_register.personal_info_panel">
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
                <div className="space-y-1.5">
                  <Label htmlFor="br-name">
                    {t.fullName} <span className="text-destructive">*</span>
                  </Label>
                  <Input
                    id="br-name"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    onBlur={() => touch("fullName")}
                    placeholder={
                      isRTL ? "محمد عبدالله الأحمدي" : "John Michael Smith"
                    }
                    autoComplete="name"
                    data-ocid="buyer_register.full_name_input"
                    aria-required="true"
                    aria-invalid={hasError("fullName", fullName)}
                  />
                  {hasError("fullName", fullName) && (
                    <p
                      className="text-xs text-destructive"
                      data-ocid="buyer_register.full_name_input.field_error"
                      role="alert"
                    >
                      {t.required}
                    </p>
                  )}
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="br-phone">
                    {t.phoneNumber} <span className="text-destructive">*</span>
                  </Label>
                  <Input
                    id="br-phone"
                    type="tel"
                    value={phoneNumber}
                    onChange={(e) => setPhoneNumber(e.target.value)}
                    onBlur={() => touch("phoneNumber")}
                    placeholder={
                      isRTL ? "+966 5X XXX XXXX" : "+1 (555) 000-0000"
                    }
                    autoComplete="tel"
                    data-ocid="buyer_register.phone_input"
                    aria-required="true"
                    aria-invalid={hasError("phoneNumber", phoneNumber)}
                    dir="ltr"
                  />
                  {hasError("phoneNumber", phoneNumber) && (
                    <p
                      className="text-xs text-destructive"
                      data-ocid="buyer_register.phone_input.field_error"
                      role="alert"
                    >
                      {t.required}
                    </p>
                  )}
                </div>

                <Button
                  type="button"
                  className="w-full gap-2 bg-accent hover:bg-accent/90 text-accent-foreground"
                  disabled={!fullName.trim() || !phoneNumber.trim()}
                  onClick={() => {
                    setTouched({ fullName: true, phoneNumber: true });
                    if (fullName.trim() && phoneNumber.trim()) setStep(2);
                  }}
                  data-ocid="buyer_register.next_step_button"
                >
                  {isRTL ? "التالي" : "Next"}{" "}
                  <ArrowRight className="w-4 h-4 rtl-flip" />
                </Button>
              </CardContent>
            </Card>
          )}

          {/* Step 2: ID Photos */}
          {step === 2 && (
            <Card data-ocid="buyer_register.id_verification_panel">
              <CardHeader>
                <CardTitle className="text-base flex items-center gap-2">
                  <IdCard className="w-4 h-4 text-accent" />
                  {t.verifyIdentity}
                </CardTitle>
                <CardDescription>
                  {isRTL
                    ? "ارفع صورة واضحة لكلا وجهي هويتك الوطنية أو جواز سفرك — تأكد من ظهور جميع البيانات بوضوح"
                    : "Upload a clear photo of both sides of your national ID or passport — ensure all details are clearly visible"}
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-5">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                  <IdPhotoZone
                    label={t.idPhotoFront}
                    sublabel={
                      isRTL
                        ? "الوجه الذي يحتوي على الصورة الشخصية"
                        : "The side with your photo"
                    }
                    value={idFrontUrl}
                    onChange={setIdFrontUrl}
                    ocid="buyer_register.id_front_upload"
                  />
                  <IdPhotoZone
                    label={t.idPhotoBack}
                    sublabel={
                      isRTL
                        ? "الوجه الخلفي أو صفحة المعلومات"
                        : "The back side or info page"
                    }
                    value={idBackUrl}
                    onChange={setIdBackUrl}
                    ocid="buyer_register.id_back_upload"
                  />
                </div>

                <Alert>
                  <ShieldCheck className="h-4 w-4" />
                  <AlertDescription className="text-xs">
                    {isRTL
                      ? "🔒 صورك محمية ومشفّرة بالكامل. لن تُشارَك مع أي جهة خارجية وتُستخدم فقط للتحقق من هويتك."
                      : "🔒 Your photos are fully protected and encrypted. They will not be shared with any third party and are used solely for identity verification."}
                  </AlertDescription>
                </Alert>

                <div className="flex gap-3">
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => setStep(1)}
                    className="flex-1"
                    data-ocid="buyer_register.back_button"
                  >
                    {isRTL ? "رجوع" : "Back"}
                  </Button>
                  <Button
                    type="button"
                    className="flex-1 gap-2 bg-accent hover:bg-accent/90 text-accent-foreground"
                    disabled={!idFrontUrl || !idBackUrl}
                    onClick={() => setStep(3)}
                    data-ocid="buyer_register.review_button"
                  >
                    {isRTL ? "مراجعة" : "Review"}{" "}
                    <ArrowRight className="w-4 h-4 rtl-flip" />
                  </Button>
                </div>
              </CardContent>
            </Card>
          )}

          {/* Step 3: Review */}
          {step === 3 && (
            <Card data-ocid="buyer_register.review_panel">
              <CardHeader>
                <CardTitle className="text-base flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-accent" />
                  {isRTL ? "مراجعة البيانات" : "Review Your Information"}
                </CardTitle>
                <CardDescription>
                  {isRTL
                    ? "تأكد من صحة البيانات قبل الإرسال النهائي"
                    : "Confirm your details before final submission"}
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="rounded-xl border border-border bg-muted/30 p-4 space-y-4">
                  <div className="flex items-start gap-3">
                    <div className="w-8 h-8 rounded-lg bg-accent/10 flex items-center justify-center shrink-0">
                      <User className="w-4 h-4 text-accent" />
                    </div>
                    <div className="min-w-0">
                      <p className="text-xs text-muted-foreground">
                        {t.fullName}
                      </p>
                      <p className="font-semibold truncate">{fullName}</p>
                    </div>
                  </div>

                  <div className="flex items-start gap-3">
                    <div className="w-8 h-8 rounded-lg bg-accent/10 flex items-center justify-center shrink-0">
                      <CreditCard className="w-4 h-4 text-accent" />
                    </div>
                    <div className="min-w-0">
                      <p className="text-xs text-muted-foreground">
                        {t.phoneNumber}
                      </p>
                      <p className="font-semibold" dir="ltr">
                        {phoneNumber}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-start gap-3">
                    <div className="w-8 h-8 rounded-lg bg-accent/10 flex items-center justify-center shrink-0">
                      <IdCard className="w-4 h-4 text-accent" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-xs text-muted-foreground mb-2">
                        {isRTL ? "صور الهوية" : "ID Photos"}
                      </p>
                      <div className="flex gap-2 flex-wrap">
                        {idFrontUrl && (
                          <div className="relative">
                            <img
                              src={idFrontUrl}
                              alt={isRTL ? "الوجه الأمامي" : "Front side"}
                              className="h-20 w-28 object-cover rounded-lg border border-border shadow-sm"
                            />
                            <div className="absolute -top-1.5 -end-1.5">
                              <Badge className="text-xs bg-success/90 text-success-foreground py-0 gap-1">
                                <CheckCircle2 className="w-2.5 h-2.5" />
                                {isRTL ? "أمامي" : "Front"}
                              </Badge>
                            </div>
                          </div>
                        )}
                        {idBackUrl && (
                          <div className="relative">
                            <img
                              src={idBackUrl}
                              alt={isRTL ? "الوجه الخلفي" : "Back side"}
                              className="h-20 w-28 object-cover rounded-lg border border-border shadow-sm"
                            />
                            <div className="absolute -top-1.5 -end-1.5">
                              <Badge className="text-xs bg-success/90 text-success-foreground py-0 gap-1">
                                <CheckCircle2 className="w-2.5 h-2.5" />
                                {isRTL ? "خلفي" : "Back"}
                              </Badge>
                            </div>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                </div>

                <Alert>
                  <ShieldCheck className="h-4 w-4" />
                  <AlertDescription className="text-xs">
                    {isRTL
                      ? "بالضغط على 'إرسال الطلب' فإنك توافق على مراجعة بياناتك من قِبَل فريق الإشراف لدينا."
                      : "By clicking 'Submit', you agree to have your information reviewed by our moderation team."}
                  </AlertDescription>
                </Alert>

                <div className="flex gap-3">
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => setStep(2)}
                    className="flex-1"
                    data-ocid="buyer_register.back_step2_button"
                  >
                    {isRTL ? "رجوع" : "Back"}
                  </Button>
                  <Button
                    type="button"
                    className="flex-1 gap-2 bg-accent hover:bg-accent/90 text-accent-foreground"
                    disabled={registerMutation.isPending}
                    onClick={handleSubmit}
                    data-ocid="buyer_register.submit_button"
                  >
                    {registerMutation.isPending && (
                      <Loader2 className="w-4 h-4 animate-spin" />
                    )}
                    {isRTL ? "إرسال الطلب" : "Submit Application"}
                  </Button>
                </div>
              </CardContent>
            </Card>
          )}

          {/* Trust badges */}
          <div className="grid grid-cols-3 gap-3">
            {[
              {
                icon: ShieldCheck,
                labelAr: "بيانات آمنة",
                labelEn: "Secure Data",
              },
              { icon: Clock, labelAr: "مراجعة سريعة", labelEn: "Quick Review" },
              {
                icon: BadgeCheck,
                labelAr: "حماية الخصوصية",
                labelEn: "Privacy Protected",
              },
            ].map((item) => (
              <div
                key={item.labelEn}
                className="flex flex-col items-center gap-1.5 rounded-xl bg-muted/40 p-3 text-center"
              >
                <item.icon className="w-4 h-4 text-accent" />
                <p className="text-xs text-muted-foreground font-medium">
                  {isRTL ? item.labelAr : item.labelEn}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </Layout>
  );
}
