import { AdminRole } from "@/backend";
import { useAdminAuth } from "@/hooks/use-auth";
import {
  useAdminRoles,
  useAllSellers,
  useBuyerProfiles,
  useDeactivateSeller,
  useRemoveAdminRole,
  useSellerRequests,
  useSetAdminRole,
  useSubscriptions,
} from "@/hooks/use-backend";
import { useI18n } from "@/i18n";
import type { Seller, Subscription } from "@/types";
import { Principal } from "@icp-sdk/core/principal";
import { useMemo, useState } from "react";
import { toast } from "sonner";

type Tab = "sellers" | "buyers" | "admin-roles";

// ─── Helpers ─────────────────────────────────────────────────────────────────

function formatDate(ts: bigint) {
  return new Date(Number(ts / 1_000_000n)).toLocaleDateString();
}

function SubscriptionBadge({ status }: { status: string }) {
  const { t } = useI18n();
  const cls =
    status === "Active"
      ? "status-badge status-active"
      : "status-badge status-expired";
  return (
    <span className={cls}>{status === "Active" ? t.active : t.expired}</span>
  );
}

function KycBadge({ status }: { status: string }) {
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

function RoleBadge({ role }: { role: AdminRole }) {
  const { t } = useI18n();
  const cls =
    role === AdminRole.SuperAdmin
      ? "status-badge status-approved"
      : role === AdminRole.FinanceAdmin
        ? "status-badge status-active"
        : "status-badge status-pending";
  const label =
    role === AdminRole.SuperAdmin
      ? t.superAdmin
      : role === AdminRole.FinanceAdmin
        ? t.financeAdmin
        : t.moderator;
  return <span className={cls}>{label}</span>;
}

function LoadingSkeleton({ ocid }: { ocid: string }) {
  return (
    <div className="space-y-2" data-ocid={ocid}>
      {[1, 2, 3, 4].map((i) => (
        <div
          key={i}
          className="bg-card border border-border rounded-lg h-12 animate-pulse"
        />
      ))}
    </div>
  );
}

function EmptyState({ ocid, message }: { ocid: string; message: string }) {
  return (
    <div
      className="bg-card border border-border rounded-xl p-12 text-center shadow-panel"
      data-ocid={ocid}
    >
      <div className="text-3xl mb-3">🔍</div>
      <p className="text-muted-foreground text-sm">{message}</p>
    </div>
  );
}

// ─── Sellers Tab ─────────────────────────────────────────────────────────────

interface EnrichedSeller extends Seller {
  fullName: string;
  phoneNumber: string;
  subscription: Subscription | null;
}

function SellersTab() {
  const { t } = useI18n();
  const { adminRole } = useAdminAuth();
  const isSuperAdmin = adminRole === "SuperAdmin";

  const { data: sellers = [], isLoading: sellersLoading } = useAllSellers();
  const { data: requests = [], isLoading: requestsLoading } =
    useSellerRequests();
  const { data: subscriptions = [], isLoading: subsLoading } =
    useSubscriptions();
  const deactivateMutation = useDeactivateSeller();

  const [search, setSearch] = useState("");

  const isLoading = sellersLoading || requestsLoading || subsLoading;

  const enriched: EnrichedSeller[] = useMemo(() => {
    return sellers.map((seller) => {
      const req = requests.find(
        (r) =>
          r.principal.toText() === seller.principal.toText() &&
          r.status === "Approved",
      );
      const sub =
        subscriptions.find(
          (s) => s.sellerId.toText() === seller.principal.toText(),
        ) ?? null;
      return {
        ...seller,
        fullName: req?.fullName ?? "-",
        phoneNumber: req?.phoneNumber ?? "-",
        subscription: sub,
      };
    });
  }, [sellers, requests, subscriptions]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return enriched;
    return enriched.filter(
      (s) =>
        s.fullName.toLowerCase().includes(q) ||
        s.phoneNumber.toLowerCase().includes(q) ||
        s.storeName.toLowerCase().includes(q),
    );
  }, [enriched, search]);

  const handleToggle = async (seller: EnrichedSeller) => {
    try {
      await deactivateMutation.mutateAsync({
        sellerId: seller.principal,
        active: !seller.isActive,
      });
      toast.success(t.success);
    } catch {
      toast.error(t.error);
    }
  };

  return (
    <div className="space-y-4">
      <div className="relative">
        <span className="absolute inset-y-0 start-3 flex items-center pointer-events-none text-muted-foreground">
          <svg
            width="14"
            height="14"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
            role="img"
          >
            <circle cx="11" cy="11" r="8" />
            <path d="m21 21-4.35-4.35" />
          </svg>
        </span>
        <input
          type="search"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder={t.searchSellers}
          data-ocid="user_management.sellers.search_input"
          className="w-full max-w-sm border border-input rounded-lg ps-9 pe-3 py-2 text-sm bg-background focus:outline-none focus:ring-2 focus:ring-ring"
        />
      </div>

      {isLoading ? (
        <LoadingSkeleton ocid="user_management.sellers.loading_state" />
      ) : filtered.length === 0 ? (
        <EmptyState
          ocid="user_management.sellers.empty_state"
          message={t.allSellers}
        />
      ) : (
        <div className="bg-card border border-border rounded-xl shadow-panel overflow-hidden">
          <div className="overflow-x-auto">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>{t.storeName}</th>
                  <th>{t.fullName}</th>
                  <th>{t.phoneNumber}</th>
                  <th>{t.subscriptionStatus}</th>
                  <th>{t.renewalDate}</th>
                  {isSuperAdmin && <th>{t.actions}</th>}
                </tr>
              </thead>
              <tbody>
                {filtered.map((seller, i) => (
                  <tr
                    key={seller.principal.toText()}
                    data-ocid={`user_management.sellers.item.${i + 1}`}
                  >
                    <td>
                      <div className="font-medium">{seller.storeName}</div>
                      <div className="text-xs mt-0.5">
                        {seller.isActive ? (
                          <span className="text-success">● {t.active}</span>
                        ) : (
                          <span className="text-muted-foreground">
                            ● {t.inactive}
                          </span>
                        )}
                      </div>
                    </td>
                    <td>{seller.fullName}</td>
                    <td className="font-mono text-xs">{seller.phoneNumber}</td>
                    <td>
                      {seller.subscription ? (
                        <SubscriptionBadge
                          status={seller.subscription.status}
                        />
                      ) : (
                        <span className="status-badge status-expired">
                          {t.noSubscription}
                        </span>
                      )}
                    </td>
                    <td className="text-xs text-muted-foreground">
                      {seller.subscription
                        ? formatDate(seller.subscription.renewalDate)
                        : "-"}
                    </td>
                    {isSuperAdmin && (
                      <td>
                        <button
                          type="button"
                          onClick={() => handleToggle(seller)}
                          disabled={deactivateMutation.isPending}
                          data-ocid={`user_management.sellers.toggle_button.${i + 1}`}
                          className={`text-xs font-medium px-3 py-1.5 rounded-md transition-smooth ${
                            seller.isActive
                              ? "bg-destructive/10 text-destructive hover:bg-destructive/20"
                              : "bg-success/10 text-success hover:bg-success/20"
                          }`}
                        >
                          {seller.isActive ? t.deactivate : t.activate}
                        </button>
                      </td>
                    )}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}

// ─── Buyers Tab ──────────────────────────────────────────────────────────────

function BuyersTab() {
  const { t } = useI18n();
  const { data: buyers = [], isLoading } = useBuyerProfiles();
  const [search, setSearch] = useState("");

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return buyers;
    return buyers.filter(
      (b) =>
        b.fullName.toLowerCase().includes(q) ||
        b.phoneNumber.toLowerCase().includes(q),
    );
  }, [buyers, search]);

  return (
    <div className="space-y-4">
      <div className="relative">
        <span className="absolute inset-y-0 start-3 flex items-center pointer-events-none text-muted-foreground">
          <svg
            width="14"
            height="14"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
            role="img"
          >
            <circle cx="11" cy="11" r="8" />
            <path d="m21 21-4.35-4.35" />
          </svg>
        </span>
        <input
          type="search"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder={t.searchBuyers}
          data-ocid="user_management.buyers.search_input"
          className="w-full max-w-sm border border-input rounded-lg ps-9 pe-3 py-2 text-sm bg-background focus:outline-none focus:ring-2 focus:ring-ring"
        />
      </div>

      {isLoading ? (
        <LoadingSkeleton ocid="user_management.buyers.loading_state" />
      ) : filtered.length === 0 ? (
        <EmptyState
          ocid="user_management.buyers.empty_state"
          message={t.totalBuyers}
        />
      ) : (
        <div className="bg-card border border-border rounded-xl shadow-panel overflow-hidden">
          <div className="overflow-x-auto">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>{t.fullName}</th>
                  <th>{t.phoneNumber}</th>
                  <th>{t.kycStatus}</th>
                  <th>{t.submittedAt}</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((buyer, i) => (
                  <tr
                    key={buyer.id.toText()}
                    data-ocid={`user_management.buyers.item.${i + 1}`}
                  >
                    <td className="font-medium">{buyer.fullName}</td>
                    <td className="font-mono text-xs">{buyer.phoneNumber}</td>
                    <td>
                      <KycBadge status={buyer.kycStatus} />
                    </td>
                    <td className="text-xs text-muted-foreground">
                      {formatDate(buyer.submittedAt)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}

// ─── Admin Roles Tab (SuperAdmin only) ───────────────────────────────────────

function AdminRolesTab() {
  const { t } = useI18n();
  const { data: roles = [], isLoading } = useAdminRoles();
  const setRoleMutation = useSetAdminRole();
  const removeRoleMutation = useRemoveAdminRole();

  const [principalInput, setPrincipalInput] = useState("");
  const [selectedRole, setSelectedRole] = useState<AdminRole>(
    AdminRole.Moderator,
  );

  const handleAdd = async () => {
    const trimmed = principalInput.trim();
    if (!trimmed) return;
    try {
      const principal = Principal.fromText(trimmed);
      await setRoleMutation.mutateAsync({ principal, role: selectedRole });
      toast.success(t.success);
      setPrincipalInput("");
    } catch {
      toast.error(t.error);
    }
  };

  const handleRemove = async (principal: Principal) => {
    try {
      await removeRoleMutation.mutateAsync(principal);
      toast.success(t.success);
    } catch {
      toast.error(t.error);
    }
  };

  return (
    <div className="space-y-6 max-w-2xl">
      <section className="bg-card border border-border rounded-xl p-5 shadow-panel">
        <h2 className="font-semibold text-foreground mb-4 text-sm">
          {t.addAdmin}
        </h2>
        <div className="space-y-3">
          <div>
            <label
              htmlFor="user_management_principal_input"
              className="block text-xs font-semibold text-muted-foreground mb-1"
            >
              {t.principalId}
            </label>
            <input
              id="user_management_principal_input"
              type="text"
              value={principalInput}
              onChange={(e) => setPrincipalInput(e.target.value)}
              data-ocid="user_management.admin_roles.principal_input"
              placeholder="aaaaa-aa..."
              className="w-full border border-input rounded-lg px-3 py-2 text-sm font-mono bg-background focus:outline-none focus:ring-2 focus:ring-ring"
            />
          </div>
          <div>
            <label
              htmlFor="user_management_role_select"
              className="block text-xs font-semibold text-muted-foreground mb-1"
            >
              {t.role}
            </label>
            <select
              id="user_management_role_select"
              value={selectedRole}
              onChange={(e) => setSelectedRole(e.target.value as AdminRole)}
              data-ocid="user_management.admin_roles.role_select"
              className="w-full border border-input rounded-lg px-3 py-2 text-sm bg-background focus:outline-none focus:ring-2 focus:ring-ring"
            >
              <option value={AdminRole.SuperAdmin}>{t.superAdmin}</option>
              <option value={AdminRole.Moderator}>{t.moderator}</option>
              <option value={AdminRole.FinanceAdmin}>{t.financeAdmin}</option>
            </select>
          </div>
          <button
            type="button"
            onClick={handleAdd}
            disabled={!principalInput.trim() || setRoleMutation.isPending}
            data-ocid="user_management.admin_roles.add_button"
            className="w-full bg-primary text-primary-foreground rounded-lg py-2 px-4 text-sm font-medium hover:opacity-90 disabled:opacity-50 transition-smooth"
          >
            {t.addAdmin}
          </button>
        </div>
      </section>

      {isLoading ? (
        <LoadingSkeleton ocid="user_management.admin_roles.loading_state" />
      ) : roles.length === 0 ? (
        <EmptyState
          ocid="user_management.admin_roles.empty_state"
          message={t.adminRoles}
        />
      ) : (
        <div className="bg-card border border-border rounded-xl shadow-panel overflow-hidden">
          <div className="overflow-x-auto">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>{t.principalId}</th>
                  <th>{t.role}</th>
                  <th>{t.assignedAt}</th>
                  <th>{t.actions}</th>
                </tr>
              </thead>
              <tbody>
                {roles.map((entry, i) => (
                  <tr
                    key={entry.principal.toText()}
                    data-ocid={`user_management.admin_roles.item.${i + 1}`}
                  >
                    <td className="font-mono text-xs text-muted-foreground">
                      {entry.principal.toText().slice(0, 20)}...
                    </td>
                    <td>
                      <RoleBadge role={entry.role} />
                    </td>
                    <td className="text-xs text-muted-foreground">
                      {formatDate(entry.assignedAt)}
                    </td>
                    <td>
                      <button
                        type="button"
                        onClick={() => handleRemove(entry.principal)}
                        disabled={removeRoleMutation.isPending}
                        data-ocid={`user_management.admin_roles.remove_button.${i + 1}`}
                        className="text-xs px-2 py-1 rounded bg-destructive/10 text-destructive hover:bg-destructive/20 transition-smooth"
                      >
                        {t.removeAdmin}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}

// ─── Page ─────────────────────────────────────────────────────────────────────

export function SellersPage() {
  const { t } = useI18n();
  const { adminRole } = useAdminAuth();
  const isSuperAdmin = adminRole === "SuperAdmin";

  const [activeTab, setActiveTab] = useState<Tab>("sellers");

  const tabs: { id: Tab; label: string }[] = [
    { id: "sellers", label: t.sellersTab },
    { id: "buyers", label: t.buyersTab },
    ...(isSuperAdmin
      ? [{ id: "admin-roles" as Tab, label: t.adminRoles }]
      : []),
  ];

  return (
    <div data-ocid="user_management.page">
      <div className="mb-6">
        <h1 className="text-xl font-display font-bold text-foreground">
          {t.userManagement}
        </h1>
        <p className="text-sm text-muted-foreground mt-1">
          {t.userManagementDesc}
        </p>
      </div>

      <div
        className="flex gap-1 bg-muted/50 rounded-xl p-1 mb-6 w-fit"
        role="tablist"
      >
        {tabs.map((tab) => (
          <button
            key={tab.id}
            type="button"
            role="tab"
            aria-selected={activeTab === tab.id}
            onClick={() => setActiveTab(tab.id)}
            data-ocid={`user_management.${tab.id}.tab`}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition-smooth ${
              activeTab === tab.id
                ? "bg-card text-foreground shadow-subtle"
                : "text-muted-foreground hover:text-foreground"
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {activeTab === "sellers" && <SellersTab />}
      {activeTab === "buyers" && <BuyersTab />}
      {activeTab === "admin-roles" && isSuperAdmin && <AdminRolesTab />}
    </div>
  );
}
