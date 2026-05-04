import type { NavSection } from "@/types";
import { type ReactNode, createContext, useContext, useState } from "react";

interface NavigationContextValue {
  activeSection: NavSection;
  navigate: (section: NavSection) => void;
}

const NavigationContext = createContext<NavigationContextValue>({
  activeSection: "overview",
  navigate: () => {},
});

export function NavigationProvider({ children }: { children: ReactNode }) {
  const [activeSection, setActiveSection] = useState<NavSection>("overview");
  return (
    <NavigationContext.Provider
      value={{ activeSection, navigate: setActiveSection }}
    >
      {children}
    </NavigationContext.Provider>
  );
}

export function useNavigation() {
  return useContext(NavigationContext);
}
