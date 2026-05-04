import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useNavigate } from "@tanstack/react-router";
import { AlertCircle, Package, ShoppingBag, Users } from "lucide-react";
import { useEffect, useState } from "react";
import { AdminBuyerKycTable } from "../components/AdminBuyerKycTable";
import { AdminListingsTable } from "../components/AdminListingsTable";
import { AdminRequestsTable } from "../components/AdminRequestsTable";
import { AdminSellersTable } from "../components/AdminSellersTable";
import { AdminSettingsPanel } from "../components/AdminSettingsPanel";
import { AdminSubscriptionsTable } from "../components/AdminSubscriptionsTable";
import { Layout } from "../components/Layout";
import { useAuth } from "../hooks/use-auth";
import {
  useAllSellers,
  useBuyerProfiles,
  useProducts,
  useSellerRequests,
  useSubscriptions,
} from "../hooks/use-backend";
import { useI18n } from "../i18n";

const TABS = [
  {
    key: "requests",
    ar: "\u0637\u0644\u0628\u0627\u062a \u0627\u0644\u0628\u0627\u0626\u0639\u064a\u0646",
    en: "Seller Requests",
  },
  {
    key: "buyer_kyc",
    ar: "\u062a\u062d\u0642\u0642 \u0627\u0644\u0632\u0628\u0627\u0626\u0646",
    en: "Buyer KYC",
  },
  {
    key: "sellers",
    ar: "\u0627\u0644\u0628\u0627\u0626\u0639\u0648\u0646",
    en: "Sellers",
  },
  {
    key: "subscriptions",
    ar: "\u0627\u0644\u0627\u0634\u062a\u0631\u0627\u0643\u0627\u062a",
    en: "Subscriptions",
  },
  {
    key: "listings",
    ar: "\u062c\u0645\u064a\u0639 \u0627\u0644\u0645\u0646\u062a\u062c\u0627\u062a",
    en: "All Listings",
  },
  {
    key: "settings",
    ar: "\u0627\u0644\u0625\u0639\u062f\u0627\u062f\u0627\u062a",
    en: "Settings",
  },
] as const;

type TabKey = (typeof TABS)[number]["key"];

function StatCard({
  icon: Icon,
  labelAr,
  labelEn,
  value,
  isLoading,
  accent,
  ocid,
}: {
  icon: React.ElementType;
  labelAr: string;
  labelEn: string;
  value: number | string;
  isLoading: boolean;
  accent?: boolean;
  ocid: string;
}) {
  const { lang } = useI18n();
  return (
    <div
      className={`rounded-xl border border-border bg-card p-5 flex items-start gap-4 ${
        accent ? "border-accent/40 bg-accent/5" : ""
      }`}
      data-ocid={ocid}
    >
      <div
        className={`rounded-lg p-2.5 ${accent ? "bg-accent/15" : "bg-muted"}`}
      >
        <Icon
          className={`h-5 w-5 ${
            accent ? "text-accent" : "text-muted-foreground"
          }`}
        />
      </div>
      <div className="flex-1 min-w-0">
        <p className="text-xs text-muted-foreground font-medium">
          {lang === "ar" ? labelAr : labelEn}
        </p>
        {isLoading ? (
          <Skeleton className="h-7 w-14 mt-1" />
        ) : (
          <p className="text-2xl font-display font-bold text-foreground mt-0.5">
            {value}
          </p>
        )}
      </div>
    </div>
  );
}

export function AdminPage() {
  const { role, isLoading: authLoading } = useAuth();
  const { lang } = useI18n();
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState<TabKey>("requests");

  const { data: requests, isLoading: reqLoading } = useSellerRequests();
  const { data: sellers, isLoading: sellersLoading } = useAllSellers();
  const { data: subs, isLoading: subsLoading } = useSubscriptions();
  const { data: products, isLoading: productsLoading } = useProducts();
  const { data: buyerProfiles } = useBuyerProfiles();

  useEffect(() => {
    if (!authLoading && role !== "admin") {
      navigate({ to: "/" });
    }
  }, [role, authLoading, navigate]);

  if (authLoading) {
    return (
      <Layout hideCategoryTabs>
        <div
          className="container py-16 flex items-center justify-center"
          data-ocid="admin.loading_state"
        >
          <div className="flex flex-col items-center gap-3">
            <div className="h-8 w-8 rounded-full border-2 border-accent border-t-transparent animate-spin" />
            <p className="text-muted-foreground text-sm">
              {lang === "ar" ? "جارٍ التحميل..." : "Loading..."}
            </p>
          </div>
        </div>
      </Layout>
    );
  }

  if (role !== "admin") return null;

  const pendingCount =
    requests?.filter((r) => r.status === "pending").length ?? 0;
  const pendingBuyerKycCount =
    buyerProfiles?.filter((b) => b.kycStatus === "pending").length ?? 0;
  const activeSellerCount = sellers?.filter((s) => s.isActive).length ?? 0;
  const activeSubCount = subs?.filter((s) => s.status === "active").length ?? 0;
  const productCount = products?.length ?? 0;

  return (
    <Layout hideCategoryTabs>
      {/* Page header */}
      <div className="bg-card border-b border-border">
        <div className="container py-6">
          <div className="flex items-start justify-between gap-4 flex-wrap">
            <div>
              <h1 className="text-2xl font-display font-bold text-foreground">
                {lang === "ar" ? "لوحة الإدارة" : "Admin Dashboard"}
              </h1>
              <p className="text-muted-foreground text-sm mt-1">
                {lang === "ar"
                  ? "إدارة البائعين والمنتجات والاشتراكات"
                  : "Manage sellers, products, and subscriptions"}
              </p>
            </div>
            {pendingCount > 0 && (
              <Badge
                variant="secondary"
                className="flex items-center gap-1.5 text-warning border-warning/30 bg-warning/10"
              >
                <AlertCircle className="h-3.5 w-3.5" />
                {pendingCount}{" "}
                {lang === "ar" ? "طلب بانتظار المراجعة" : "pending request(s)"}
              </Badge>
            )}
          </div>

          {/* Stats row */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mt-5">
            <StatCard
              icon={AlertCircle}
              labelAr="طلبات معلّقة"
              labelEn="Pending Requests"
              value={pendingCount}
              isLoading={reqLoading}
              accent={pendingCount > 0}
              ocid="admin.stat.pending_requests"
            />
            <StatCard
              icon={Users}
              labelAr="البائعون النشطون"
              labelEn="Active Sellers"
              value={activeSellerCount}
              isLoading={sellersLoading}
              ocid="admin.stat.active_sellers"
            />
            <StatCard
              icon={ShoppingBag}
              labelAr="الاشتراكات النشطة"
              labelEn="Active Subscriptions"
              value={activeSubCount}
              isLoading={subsLoading}
              ocid="admin.stat.active_subs"
            />
            <StatCard
              icon={Package}
              labelAr="إجمالي المنتجات"
              labelEn="Total Products"
              value={productCount}
              isLoading={productsLoading}
              ocid="admin.stat.total_products"
            />
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="bg-background">
        <div className="container py-6" data-ocid="admin.page">
          <Tabs
            value={activeTab}
            onValueChange={(v) => setActiveTab(v as TabKey)}
          >
            <TabsList className="mb-6 flex-wrap h-auto gap-1 bg-muted/60 p-1">
              {TABS.map((tab) => (
                <TabsTrigger
                  key={tab.key}
                  value={tab.key}
                  data-ocid={`admin.${tab.key}.tab`}
                  className="data-[state=active]:bg-accent data-[state=active]:text-accent-foreground relative"
                >
                  {lang === "ar" ? tab.ar : tab.en}
                  {tab.key === "requests" && pendingCount > 0 && (
                    <span className="absolute -top-1 -end-1 h-4 w-4 rounded-full bg-destructive text-destructive-foreground text-[10px] font-bold flex items-center justify-center">
                      {pendingCount}
                    </span>
                  )}
                  {tab.key === "buyer_kyc" && pendingBuyerKycCount > 0 && (
                    <span className="absolute -top-1 -end-1 h-4 w-4 rounded-full bg-warning text-warning-foreground text-[10px] font-bold flex items-center justify-center">
                      {pendingBuyerKycCount}
                    </span>
                  )}
                </TabsTrigger>
              ))}
            </TabsList>

            <TabsContent value="requests">
              <AdminRequestsTable />
            </TabsContent>

            <TabsContent value="buyer_kyc">
              <AdminBuyerKycTable />
            </TabsContent>

            <TabsContent value="sellers">
              <AdminSellersTable />
            </TabsContent>

            <TabsContent value="subscriptions">
              <AdminSubscriptionsTable />
            </TabsContent>

            <TabsContent value="listings">
              <AdminListingsTable />
            </TabsContent>

            <TabsContent value="settings">
              <AdminSettingsPanel />
            </TabsContent>
          </Tabs>
        </div>
      </div>
    </Layout>
  );
}
