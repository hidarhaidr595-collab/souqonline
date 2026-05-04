import { createActor } from "@/backend";
import type { backendInterface } from "@/backend";
import { useActor, useInternetIdentity } from "@caffeineai/core-infrastructure";
import { useNavigate } from "@tanstack/react-router";
import {
  type ReactNode,
  createContext,
  useContext,
  useEffect,
  useState,
} from "react";
import type { UserRole } from "../types";

// ─── Types ───────────────────────────────────────────────────────────────────

interface AuthContextValue {
  isLoggedIn: boolean;
  role: UserRole;
  principalId: string | null;
  isLoading: boolean;
  login: () => void;
  logout: () => void;
  setRole: (role: UserRole) => void;
}

// ─── Context ─────────────────────────────────────────────────────────────────

const AuthContext = createContext<AuthContextValue>({
  isLoggedIn: false,
  role: "none",
  principalId: null,
  isLoading: true,
  login: () => {},
  logout: () => {},
  setRole: () => {},
});

// ─── Provider ─────────────────────────────────────────────────────────────────

export function AuthProvider({ children }: { children: ReactNode }) {
  const { identity, loginStatus, login, clear } = useInternetIdentity();
  const [role, setRole] = useState<UserRole>("none");
  const [isLoading, setIsLoading] = useState(true);

  const isLoggedIn = identity !== undefined && loginStatus !== "logging-in";
  const principalId = identity?.getPrincipal().toText() ?? null;

  useEffect(() => {
    if (identity) {
      setIsLoading(false);
    } else if (!loginStatus || loginStatus === "logging-in") {
      setIsLoading(true);
    } else {
      setRole("none");
      setIsLoading(false);
    }
  }, [loginStatus, identity]);

  const handleLogout = () => {
    clear();
    setRole("none");
  };

  return (
    <AuthContext.Provider
      value={{
        isLoggedIn,
        role,
        principalId,
        isLoading,
        login,
        logout: handleLogout,
        setRole,
      }}
    >
      <RoleSync setRole={setRole} isLoggedIn={isLoggedIn} />
      {children}
    </AuthContext.Provider>
  );
}

// ─── Role Sync ───────────────────────────────────────────────────────────────

function RoleSync({
  setRole,
}: { setRole: (r: UserRole) => void; isLoggedIn: boolean }) {
  const { actor: rawActor, isFetching } = useActor(createActor);
  const actor = rawActor as backendInterface | null;
  const navigate = useNavigate();

  useEffect(() => {
    if (!actor || isFetching) return;
    actor
      .getMyRole()
      .then((role) => {
        if (role === "Admin") setRole("admin");
        else if (role === "Seller") setRole("seller");
        else if (role === "Buyer") setRole("buyer");
        else {
          // New user — send to buyer registration
          setRole("none");
          navigate({ to: "/buyer-register" });
        }
      })
      .catch(() => setRole("buyer"));
  }, [actor, isFetching, setRole, navigate]);

  return null;
}

// ─── Hook ─────────────────────────────────────────────────────────────────────

export function useAuth() {
  return useContext(AuthContext);
}
