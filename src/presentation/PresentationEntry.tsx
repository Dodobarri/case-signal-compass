import { useEffect, useState, type ReactNode } from "react";
import { PresentationShell } from "./PresentationShell";
import { isDemoLocation } from "@/lib/tabHash";

// The dashboard is the default at /; the scripted presentation shows only for #demo.
export function PresentationEntry({ children }: { children: ReactNode }) {
  const [showDashboard, setShowDashboard] = useState(true);

  useEffect(() => {
    const syncHash = () => setShowDashboard(!isDemoLocation(window.location.hash));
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
