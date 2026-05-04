import { createActor } from "@/backend";
import type { backendInterface } from "@/backend";
import { useActor, useInternetIdentity } from "@caffeineai/core-infrastructure";
import {
  type ReactNode,
  createContext,
  useContext,
  useEffect,
  useState,
} from "react";
import type { AdminUserRole } from "../types";

interface AdminAuthContextValue {
  isLoggedIn: boolean;
  adminRole: AdminUserRole;
  principalId: string | null;
  isLoading: boolean;
  login: () => void;
  logout: () => void;
}

const AdminAuthContext = createContext<AdminAuthContextValue>({
  isLoggedIn: false,
  adminRole: "none",
  principalId: null,
  isLoading: true,
  login: () => {},
  logout: () => {},
});

export function AdminAuthProvider({ children }: { children: ReactNode }) {
  const { identity, loginStatus, login, clear } = useInternetIdentity();
  const [adminRole, setAdminRole] = useState<AdminUserRole>("none");
  const [isLoading, setIsLoading] = useState(true);

  const isLoggedIn = identity !== undefined && loginStatus !== "logging-in";
  const principalId = identity?.getPrincipal().toText() ?? null;

  useEffect(() => {
    if (identity) {
      setIsLoading(false);
    } else if (!loginStatus || loginStatus === "logging-in") {
      setIsLoading(true);
    } else {
      setAdminRole("none");
      setIsLoading(false);
    }
  }, [loginStatus, identity]);

  const handleLogout = () => {
    clear();
    setAdminRole("none");
  };

  return (
    <AdminAuthContext.Provider
      value={{
        isLoggedIn,
        adminRole,
        principalId,
        isLoading,
        login,
        logout: handleLogout,
      }}
    >
      <AdminRoleSync setAdminRole={setAdminRole} isLoggedIn={isLoggedIn} />
      {children}
    </AdminAuthContext.Provider>
  );
}

function AdminRoleSync({
  setAdminRole,
  isLoggedIn,
}: {
  setAdminRole: (r: AdminUserRole) => void;
  isLoggedIn: boolean;
}) {
  const { actor: rawActor, isFetching } = useActor(createActor);
  const { identity } = useInternetIdentity();
  const actor = rawActor as backendInterface | null;

  useEffect(() => {
    if (!actor || isFetching || !isLoggedIn || !identity) return;
    const callerPrincipal = identity.getPrincipal().toText();
    actor
      .getMyRole()
      .then((role) => {
        if (role === "Admin") {
          return actor.getAdminRoles().then((roles) => {
            const entry = roles.find(
              (r) => r.principal.toText() === callerPrincipal,
            );
            if (!entry) {
              // Logged in as Admin general role but no specific admin sub-role found
              setAdminRole("none");
              return;
            }
            // Map AdminRole enum to AdminUserRole
            if (entry.role === "SuperAdmin") {
              setAdminRole("SuperAdmin");
            } else if (entry.role === "Moderator") {
              setAdminRole("Moderator");
            } else if (entry.role === "FinanceAdmin") {
              setAdminRole("FinanceAdmin");
            } else {
              setAdminRole("none");
            }
          });
        }
        setAdminRole("none");
      })
      .catch(() => setAdminRole("none"));
  }, [actor, isFetching, isLoggedIn, identity, setAdminRole]);

  return null;
}

export function useAdminAuth() {
  return useContext(AdminAuthContext);
}
