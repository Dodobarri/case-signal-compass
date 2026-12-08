import { useEffect, useState, type ReactNode } from "react";
import { PresentationShell } from "./PresentationShell";
import { isDashboardLocation } from "@/lib/tabHash";

export function PresentationEntry({ children }: { children: ReactNode }) {
  const [showDashboard, setShowDashboard] = useState(false);

  useEffect(() => {
    const syncHash = () =>
      setShowDashboard(isDashboardLocation(window.location.hash, window.location.search));
    syncHash();
    window.addEventListener("hashchange", syncHash);
    window.addEventListener("popstate", syncHash);
    return () => {
      window.removeEventListener("hashchange", syncHash);
      window.removeEventListener("popstate", syncHash);
    };
  }, []);

  return showDashboard ? children : <PresentationShell dashboard={children} />;
}
