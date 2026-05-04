import type { BuyerProfile, PaymentReceipt, SellerRequest } from "@/backend";
import { useAdminAuth } from "@/hooks/use-auth";
import {
  useAllSellers,
  useBuyerProfiles,
  usePaymentReceipts,
  useSellerRequests,
} from "@/hooks/use-backend";
import { useNavigation } from "@/hooks/use-navigation";
import { useI18n } from "@/i18n";
import type { NavSection } from "@/types";
import {
  AlertCircle,
  ArrowRight,
  CheckCircle2,
  Clock,
  FileCheck,
  ShoppingBag,
  TrendingUp,
  Users,
} from "lucide-react";

// ─── Stat Card ──────────────────────────────────────────────────────────────

type CardVariant = "warning" | "success" | "info" | "primary";

interface StatCardProps {
  icon: React.ComponentType<{ className?: string }>;
  labelAr: string;
  labelEn: string;
  value: number;
  badgeCount?: number;
  badgeLabelAr?: string;
  badgeLabelEn?: string;
  variant: CardVariant;
  isLoading: boolean;
  ocid: string;
  onAction?: () => void;
  actionLabelAr?: string;
  actionLabelEn?: string;
}

const variantStyles: Record<
  CardVariant,
  { icon: string; badge: string; bar: string }
> = {
  warning: {
    icon: "text-warning bg-warning/10",
    badge: "bg-warning/10 text-warning",
    bar: "bg-warning",
  },
  success: {
    icon: "text-success bg-success/10",
    badge: "bg-success/10 text-success",
    bar: "bg-success",
  },
  info: {
    icon: "text-info bg-info/10",
    badge: "bg-info/10 text-info",
    bar: "bg-info",
  },
  primary: {
    icon: "text-primary bg-primary/10",
    badge: "bg-primary/10 text-primary",
    bar: "bg-primary",
  },
};

function StatCard({
  icon: Icon,
  labelAr,
  labelEn,
  value,
  badgeCount,
  badgeLabelAr,
  badgeLabelEn,
  variant,
  isLoading,
  ocid,
  onAction,
  actionLabelAr,
  actionLabelEn,
}: StatCardProps) {
  const { lang, isRTL } = useI18n();
  const styles = variantStyles[variant];
  const label = lang === "ar" ? labelAr : labelEn;
  const actionLabel = lang === "ar" ? actionLabelAr : actionLabelEn;
  const badgeLabel = lang === "ar" ? badgeLabelAr : badgeLabelEn;

  return (
    <div
      className="bg-card border border-border rounded-2xl p-5 shadow-panel flex flex-col gap-3 hover:shadow-elevated transition-smooth"
      data-ocid={ocid}
    >
      <div className="flex items-start justify-between">
        <div className={`p-2.5 rounded-xl ${styles.icon}`}>
          <Icon className="w-5 h-5" />
        </div>
        {badgeCount !== undefined && badgeCount > 0 && (
          <span
            className={`text-xs font-semibold px-2 py-0.5 rounded-full ${styles.badge}`}
          >
            {badgeCount} {badgeLabel}
          </span>
        )}
      </div>

      <div>
        {isLoading ? (
          <>
            <div className="h-8 w-16 bg-muted animate-pulse rounded mb-1" />
            <div className="h-4 w-24 bg-muted animate-pulse rounded" />
          </>
        ) : (
          <>
            <p className="text-3xl font-bold font-display text-foreground leading-none">
              {value}
            </p>
            <p className="text-sm text-muted-foreground mt-1 font-medium">
              {label}
            </p>
          </>
        )}
      </div>

      {onAction && actionLabel && (
        <button
          type="button"
          onClick={onAction}
          className={`mt-auto flex items-center gap-1.5 text-xs font-semibold transition-smooth hover:opacity-80 ${
            isRTL ? "flex-row-reverse" : ""
          } ${styles.badge.split(" ")[1]}`}
          data-ocid={`${ocid}.action_button`}
        >
          {actionLabel}
          <ArrowRight className={`w-3.5 h-3.5 ${isRTL ? "rotate-180" : ""}`} />
        </button>
      )}
    </div>
  );
}

// ─── Quick Action Button ─────────────────────────────────────────────────────

interface QuickActionProps {
  icon: React.ComponentType<{ className?: string }>;
  labelAr: string;
  labelEn: string;
  count: number;
  variant: CardVariant;
  section: NavSection;
  ocid: string;
}

function QuickAction({
  icon: Icon,
  labelAr,
  labelEn,
  count,
  variant,
  section,
  ocid,
}: QuickActionProps) {
  const { lang } = useI18n();
  const { navigate } = useNavigation();
  const styles = variantStyles[variant];
  const label = lang === "ar" ? labelAr : labelEn;

  return (
    <button
      type="button"
      onClick={() => navigate(section)}
      className="flex items-center gap-3 bg-card border border-border rounded-xl px-4 py-3 hover:shadow-panel hover:border-primary/30 transition-smooth group w-full text-start"
      data-ocid={ocid}
    >
      <div
        className={`p-2 rounded-lg ${styles.icon} group-hover:scale-110 transition-smooth`}
      >
        <Icon className="w-4 h-4" />
      </div>
      <div className="flex-1 min-w-0">
        <p className="text-sm font-semibold text-foreground truncate">
          {label}
        </p>
        {count > 0 && (
          <p className={`text-xs font-medium ${styles.badge.split(" ")[1]}`}>
            {count}
          </p>
        )}
      </div>
      <ArrowRight className="w-4 h-4 text-muted-foreground group-hover:text-foreground transition-smooth shrink-0" />
    </button>
  );
}

// ─── Recent List Items ────────────────────────────────────────────────────────

function RecentSellerRequests({
  requests,
  isLoading,
}: { requests: SellerRequest[]; isLoading: boolean }) {
  const { t, lang } = useI18n();
  const { navigate } = useNavigation();
  const pending = requests.filter((r) => r.status === "Pending").slice(0, 5);
  const emptyLabel =
    lang === "ar" ? "لا توجد طلبات معلقة" : "No pending requests";
  const viewAllLabel = lang === "ar" ? "عرض الكل" : "View all";

  return (
    <div
      className="bg-card border border-border rounded-2xl shadow-panel overflow-hidden"
      data-ocid="overview.pending_sellers"
    >
      <div className="px-5 py-4 border-b border-border flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="p-1.5 rounded-lg bg-warning/10 text-warning">
            <Clock className="w-4 h-4" />
          </div>
          <h2 className="font-semibold text-foreground text-sm">
            {t.sellerRequests}
          </h2>
          {pending.length > 0 && (
            <span className="bg-warning/10 text-warning text-xs font-bold px-2 py-0.5 rounded-full">
              {pending.length}
            </span>
          )}
        </div>
        <button
          type="button"
          onClick={() => navigate("seller-requests")}
          className="text-xs text-primary hover:underline font-medium"
          data-ocid="overview.pending_sellers.view_all_button"
        >
          {viewAllLabel}
        </button>
      </div>

      {isLoading ? (
        <ul className="divide-y divide-border">
          {[1, 2, 3].map((i) => (
            <li key={i} className="px-5 py-3 flex items-center gap-3">
              <div className="w-8 h-8 bg-muted rounded-full animate-pulse" />
              <div className="flex-1">
                <div className="h-3.5 bg-muted rounded w-32 animate-pulse mb-1" />
                <div className="h-3 bg-muted rounded w-20 animate-pulse" />
              </div>
            </li>
          ))}
        </ul>
      ) : pending.length === 0 ? (
        <div
          className="px-5 py-10 text-center"
          data-ocid="overview.pending_sellers.empty_state"
        >
          <CheckCircle2 className="w-8 h-8 text-success mx-auto mb-2 opacity-60" />
          <p className="text-sm text-muted-foreground">{emptyLabel}</p>
        </div>
      ) : (
        <ul className="divide-y divide-border">
          {pending.map((req, i) => (
            <li
              key={req.id.toString()}
              className="px-5 py-3 flex items-center justify-between hover:bg-muted/30 transition-smooth"
              data-ocid={`overview.pending_sellers.item.${i + 1}`}
            >
              <div className="flex items-center gap-3 min-w-0">
                <div className="w-8 h-8 rounded-full bg-primary/10 text-primary flex items-center justify-center text-xs font-bold shrink-0">
                  {req.fullName.charAt(0).toUpperCase()}
                </div>
                <div className="min-w-0">
                  <p className="text-sm font-medium text-foreground truncate">
                    {req.fullName}
                  </p>
                  <p className="text-xs text-muted-foreground truncate">
                    {req.storeName}
                  </p>
                </div>
              </div>
              <span className="status-badge status-pending shrink-0 ms-2">
                {t.pending}
              </span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

function RecentReceipts({
  receipts,
  isLoading,
}: { receipts: PaymentReceipt[]; isLoading: boolean }) {
  const { t, lang } = useI18n();
  const { navigate } = useNavigation();
  const pending = receipts.filter((r) => r.status === "Pending").slice(0, 5);
  const emptyLabel =
    lang === "ar" ? "لا توجد إيصالات معلقة" : "No pending receipts";
  const viewAllLabel = lang === "ar" ? "عرض الكل" : "View all";

  const categoryLabel = (cat: string) => {
    const map: Record<string, string> = {
      Clothing: lang === "ar" ? t.clothing : "Clothing",
      Food: lang === "ar" ? t.food : "Food",
      Electronics: lang === "ar" ? t.electronics : "Electronics",
      RealEstate: lang === "ar" ? t.realEstate : "Real Estate",
    };
    return map[cat] ?? cat;
  };

  return (
    <div
      className="bg-card border border-border rounded-2xl shadow-panel overflow-hidden"
      data-ocid="overview.pending_receipts"
    >
      <div className="px-5 py-4 border-b border-border flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="p-1.5 rounded-lg bg-warning/10 text-warning">
            <FileCheck className="w-4 h-4" />
          </div>
          <h2 className="font-semibold text-foreground text-sm">
            {t.paymentReceipts}
          </h2>
          {pending.length > 0 && (
            <span className="bg-warning/10 text-warning text-xs font-bold px-2 py-0.5 rounded-full">
              {pending.length}
            </span>
          )}
        </div>
        <button
          type="button"
          onClick={() => navigate("payment-receipts")}
          className="text-xs text-primary hover:underline font-medium"
          data-ocid="overview.pending_receipts.view_all_button"
        >
          {viewAllLabel}
        </button>
      </div>

      {isLoading ? (
        <ul className="divide-y divide-border">
          {[1, 2, 3].map((i) => (
            <li key={i} className="px-5 py-3 flex items-center gap-3">
              <div className="w-8 h-8 bg-muted rounded-full animate-pulse" />
              <div className="flex-1">
                <div className="h-3.5 bg-muted rounded w-32 animate-pulse mb-1" />
                <div className="h-3 bg-muted rounded w-20 animate-pulse" />
              </div>
            </li>
          ))}
        </ul>
      ) : pending.length === 0 ? (
        <div
          className="px-5 py-10 text-center"
          data-ocid="overview.pending_receipts.empty_state"
        >
          <CheckCircle2 className="w-8 h-8 text-success mx-auto mb-2 opacity-60" />
          <p className="text-sm text-muted-foreground">{emptyLabel}</p>
        </div>
      ) : (
        <ul className="divide-y divide-border">
          {pending.map((rec, i) => (
            <li
              key={rec.id.toString()}
              className="px-5 py-3 flex items-center justify-between hover:bg-muted/30 transition-smooth"
              data-ocid={`overview.pending_receipts.item.${i + 1}`}
            >
              <div className="flex items-center gap-3 min-w-0">
                <div className="w-8 h-8 rounded-full bg-warning/10 text-warning flex items-center justify-center shrink-0">
                  <FileCheck className="w-3.5 h-3.5" />
                </div>
                <div className="min-w-0">
                  <p className="text-sm font-medium text-foreground truncate font-mono text-xs">
                    {rec.sellerId.toText().slice(0, 14)}…
                  </p>
                  <p className="text-xs text-muted-foreground">
                    {categoryLabel(rec.category)}
                  </p>
                </div>
              </div>
              <span className="status-badge status-pending shrink-0 ms-2">
                {t.pending}
              </span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

// ─── Main Page ───────────────────────────────────────────────────────────────

export function OverviewPage() {
  const { lang } = useI18n();
  const { navigate } = useNavigation();
  const { adminRole } = useAdminAuth();

  const { data: sellers = [], isLoading: sellersLoading } = useAllSellers();
  const { data: sellerRequests = [], isLoading: srLoading } =
    useSellerRequests();
  const { data: buyers = [], isLoading: buyersLoading } = useBuyerProfiles();
  const { data: receipts = [], isLoading: receiptsLoading } =
    usePaymentReceipts();

  const pendingSellerRequests = sellerRequests.filter(
    (r) => r.status === "Pending",
  ).length;
  const pendingBuyerKyc = buyers.filter(
    (b) => b.kycStatus === "Pending",
  ).length;
  const activeSellers = sellers.filter((s) => s.isActive).length;
  const pendingReceipts = receipts.filter((r) => r.status === "Pending").length;

  const isModerator = adminRole === "Moderator";
  const isFinanceAdmin = adminRole === "FinanceAdmin";
  const isSuperAdmin = adminRole === "SuperAdmin" || adminRole === "none";

  const showSellerBuyer = isSuperAdmin || isModerator;
  const showFinance = isSuperAdmin || isFinanceAdmin;

  const headingAr = "مرحباً بك في لوحة الإدارة";
  const headingEn = "Welcome to Admin Dashboard";
  const subAr = "نظرة شاملة على نشاط المنصة في الوقت الفعلي";
  const subEn = "A real-time overview of platform activity";

  return (
    <div className="max-w-6xl mx-auto space-y-8" data-ocid="overview.page">
      {/* Header */}
      <div className="flex items-start justify-between">
        <div>
          <h1 className="text-2xl font-display font-bold text-foreground">
            {lang === "ar" ? headingAr : headingEn}
          </h1>
          <p className="text-sm text-muted-foreground mt-1">
            {lang === "ar" ? subAr : subEn}
          </p>
        </div>
        <div className="flex items-center gap-2 bg-success/10 text-success border border-success/20 rounded-full px-3 py-1.5">
          <TrendingUp className="w-3.5 h-3.5" />
          <span className="text-xs font-semibold">
            {lang === "ar" ? "مباشر" : "Live"}
          </span>
        </div>
      </div>

      {/* Stat Cards */}
      <div
        className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4"
        data-ocid="overview.stats_grid"
      >
        {showSellerBuyer && (
          <>
            <StatCard
              icon={AlertCircle}
              labelAr="طلبات بائعين معلقة"
              labelEn="Pending Seller Requests"
              value={pendingSellerRequests}
              badgeCount={pendingSellerRequests}
              badgeLabelAr="معلق"
              badgeLabelEn="pending"
              variant="warning"
              isLoading={srLoading}
              ocid="overview.stat.pending_sellers"
              onAction={() => navigate("seller-requests")}
              actionLabelAr="مراجعة الطلبات"
              actionLabelEn="Review requests"
            />
            <StatCard
              icon={Users}
              labelAr="تحقق زبائن معلق"
              labelEn="Pending Buyer KYC"
              value={pendingBuyerKyc}
              badgeCount={pendingBuyerKyc}
              badgeLabelAr="معلق"
              badgeLabelEn="pending"
              variant="info"
              isLoading={buyersLoading}
              ocid="overview.stat.pending_buyers"
              onAction={() => navigate("buyer-requests")}
              actionLabelAr="مراجعة الزبائن"
              actionLabelEn="Review buyers"
            />
            <StatCard
              icon={ShoppingBag}
              labelAr="البائعون النشطون"
              labelEn="Active Sellers"
              value={activeSellers}
              variant="success"
              isLoading={sellersLoading}
              ocid="overview.stat.active_sellers"
              onAction={() => navigate("sellers")}
              actionLabelAr="إدارة البائعين"
              actionLabelEn="Manage sellers"
            />
          </>
        )}
        {showFinance && (
          <StatCard
            icon={FileCheck}
            labelAr="إيصالات دفع معلقة"
            labelEn="Pending Payment Receipts"
            value={pendingReceipts}
            badgeCount={pendingReceipts}
            badgeLabelAr="تحتاج مراجعة"
            badgeLabelEn="need review"
            variant="warning"
            isLoading={receiptsLoading}
            ocid="overview.stat.pending_receipts"
            onAction={() => navigate("payment-receipts")}
            actionLabelAr="مراجعة الإيصالات"
            actionLabelEn="Review receipts"
          />
        )}
      </div>

      {/* Quick Actions */}
      <div data-ocid="overview.quick_actions">
        <h2 className="text-sm font-semibold text-muted-foreground mb-3 uppercase tracking-wider">
          {lang === "ar" ? "إجراءات سريعة" : "Quick Actions"}
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {showSellerBuyer && (
            <>
              <QuickAction
                icon={AlertCircle}
                labelAr="طلبات البائعين"
                labelEn="Seller Requests"
                count={pendingSellerRequests}
                variant="warning"
                section="seller-requests"
                ocid="overview.quick_action.seller_requests"
              />
              <QuickAction
                icon={Users}
                labelAr="طلبات الزبائن"
                labelEn="Buyer KYC"
                count={pendingBuyerKyc}
                variant="info"
                section="buyer-requests"
                ocid="overview.quick_action.buyer_requests"
              />
              <QuickAction
                icon={ShoppingBag}
                labelAr="إدارة البائعين"
                labelEn="Manage Sellers"
                count={activeSellers}
                variant="success"
                section="sellers"
                ocid="overview.quick_action.sellers"
              />
            </>
          )}
          {showFinance && (
            <QuickAction
              icon={FileCheck}
              labelAr="إيصالات الدفع"
              labelEn="Payment Receipts"
              count={pendingReceipts}
              variant="warning"
              section="payment-receipts"
              ocid="overview.quick_action.payment_receipts"
            />
          )}
        </div>
      </div>

      {/* Recent Activity */}
      {(showSellerBuyer || showFinance) && (
        <div data-ocid="overview.recent_activity">
          <h2 className="text-sm font-semibold text-muted-foreground mb-3 uppercase tracking-wider">
            {lang === "ar" ? "النشاط الأخير" : "Recent Activity"}
          </h2>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            {showSellerBuyer && (
              <RecentSellerRequests
                requests={sellerRequests}
                isLoading={srLoading}
              />
            )}
            {showFinance && (
              <RecentReceipts receipts={receipts} isLoading={receiptsLoading} />
            )}
          </div>
        </div>
      )}
    </div>
  );
}
