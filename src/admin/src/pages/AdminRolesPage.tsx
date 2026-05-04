import { AdminRole } from "@/backend";
import {
  useAdminRoles,
  useRemoveAdminRole,
  useSetAdminRole,
} from "@/hooks/use-backend";
import { useI18n } from "@/i18n";
import { Principal } from "@icp-sdk/core/principal";
import { useState } from "react";
import { toast } from "sonner";

export function AdminRolesPage() {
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

  const handleRemove = async (
    principal: import("@icp-sdk/core/principal").Principal,
  ) => {
    try {
      await removeRoleMutation.mutateAsync(principal);
      toast.success(t.success);
    } catch {
      toast.error(t.error);
    }
  };

  const roleLabel = (role: AdminRole) => {
    const map: Record<AdminRole, string> = {
      [AdminRole.SuperAdmin]: t.superAdmin,
      [AdminRole.Moderator]: t.moderator,
      [AdminRole.FinanceAdmin]: t.financeAdmin,
    };
    return map[role] ?? role;
  };

  const roleColorClass = (role: AdminRole) => {
    if (role === AdminRole.SuperAdmin) return "status-badge status-approved";
    if (role === AdminRole.FinanceAdmin) return "status-badge status-active";
    return "status-badge status-pending";
  };

  return (
    <div data-ocid="admin_roles.page" className="max-w-2xl">
      <div className="mb-6">
        <h1 className="text-xl font-display font-bold text-foreground">
          {t.adminRoles}
        </h1>
        <p className="text-sm text-muted-foreground mt-1">{t.adminRolesDesc}</p>
      </div>

      {/* Add Admin Form */}
      <section className="bg-card border border-border rounded-xl p-5 shadow-panel mb-6">
        <h2 className="font-semibold text-foreground mb-4 text-sm">
          {t.addAdmin}
        </h2>
        <div className="space-y-3">
          <div>
            <label
              htmlFor="admin_roles_principal_input"
              className="block text-xs font-semibold text-muted-foreground mb-1"
            >
              {t.principalId}
            </label>
            <input
              id="admin_roles_principal_input"
              type="text"
              value={principalInput}
              onChange={(e) => setPrincipalInput(e.target.value)}
              data-ocid="admin_roles.principal_input"
              placeholder="aaaaa-aa..."
              className="w-full border border-input rounded-lg px-3 py-2 text-sm font-mono bg-background focus:outline-none focus:ring-2 focus:ring-ring"
            />
          </div>
          <div>
            <label
              htmlFor="admin_roles_role_select"
              className="block text-xs font-semibold text-muted-foreground mb-1"
            >
              {t.role}
            </label>
            <select
              id="admin_roles_role_select"
              value={selectedRole}
              onChange={(e) => setSelectedRole(e.target.value as AdminRole)}
              data-ocid="admin_roles.role_select"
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
            data-ocid="admin_roles.add_button"
            className="w-full bg-primary text-primary-foreground rounded-lg py-2 px-4 text-sm font-medium hover:opacity-90 disabled:opacity-50 transition-smooth"
          >
            {t.addAdmin}
          </button>
        </div>
      </section>

      {/* Roles Table */}
      {isLoading ? (
        <LoadingSkeleton />
      ) : roles.length === 0 ? (
        <EmptyState ocid="admin_roles.empty_state" />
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
                    data-ocid={`admin_roles.item.${i + 1}`}
                  >
                    <td className="font-mono text-xs text-muted-foreground">
                      {entry.principal.toText().slice(0, 20)}...
                    </td>
                    <td>
                      <span className={roleColorClass(entry.role)}>
                        {roleLabel(entry.role)}
                      </span>
                    </td>
                    <td className="text-xs text-muted-foreground">
                      {new Date(
                        Number(entry.assignedAt / 1_000_000n),
                      ).toLocaleDateString()}
                    </td>
                    <td>
                      <button
                        type="button"
                        onClick={() => handleRemove(entry.principal)}
                        disabled={removeRoleMutation.isPending}
                        data-ocid={`admin_roles.remove_button.${i + 1}`}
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

function LoadingSkeleton() {
  return (
    <div className="space-y-2" data-ocid="admin_roles.loading_state">
      {[1, 2, 3].map((i) => (
        <div
          key={i}
          className="bg-card border border-border rounded-lg h-12 animate-pulse"
        />
      ))}
    </div>
  );
}

function EmptyState({ ocid }: { ocid: string }) {
  const { t } = useI18n();
  return (
    <div
      className="bg-card border border-border rounded-xl p-12 text-center shadow-panel"
      data-ocid={ocid}
    >
      <p className="text-muted-foreground text-sm">{t.adminRoles}</p>
    </div>
  );
}
