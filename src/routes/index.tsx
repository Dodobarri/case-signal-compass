import { useEffect, useRef, useState } from "react";
import {
  STATUS_LABEL,
  TABS,
  tabFromHash,
  tabFromLocation,
  tabTitle,
  type TabValue,
} from "@/lib/tabHash";
import { ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { splitKpiValue } from "@/lib/overviewPresentation";
import { createFileRoute } from "@tanstack/react-router";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { GeoChainMap } from "@/components/GeoChainMap";
import { NodeChain } from "@/components/NodeChain";
import { SignalFeed } from "@/components/SignalFeed";
import { ScenarioTree } from "@/components/ScenarioTree";
import { Backtest } from "@/components/Backtest";
import { kpis, type KpiStatus } from "@/data/caseData";
import { kpiTriggerText } from "@/data/scenarios";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Case Overview — Risk Dashboard" },
      {
        name: "description",
        content:
          "Case 01 (Cobalt, DRC quota regime): 92 source-linked signals, six KPIs, a four-stage scenario ladder and a price backtest. Early-warning intelligence for critical mineral supply chains.",
      },
      { property: "og:title", content: "Case Signal Compass — Cobalt under the DRC quota regime" },
      {
        property: "og:description",
        content:
          "Early-warning intelligence for critical mineral supply chains: source-linked signals, KPI triggers, scenario escalation and backtest.",
      },
      { property: "og:type", content: "website" },
      { property: "og:site_name", content: "Case Signal Compass" },
      { property: "og:image", content: "/og-image.png" },
      { property: "og:image:width", content: "1200" },
      { property: "og:image:height", content: "630" },
      { name: "twitter:card", content: "summary_large_image" },
      { name: "twitter:title", content: "Case Signal Compass — Cobalt under the DRC quota regime" },
      {
        name: "twitter:description",
        content:
          "Early-warning intelligence for critical mineral supply chains: source-linked signals, KPI triggers, scenario escalation and backtest.",
      },
      { name: "twitter:image", content: "/og-image.png" },
    ],
  }),
  component: Index,
});

const statusClass: Record<KpiStatus, string> = {
  green: "bg-status-green",
  yellow: "bg-status-yellow",
  red: "bg-status-red",
};

function Index() {
  const [tab, setTabState] = useState<TabValue>("overview");
  const [kpiFilter, setKpiFilter] = useState<string | null>(null);
  const listRef = useRef<HTMLDivElement>(null);
  const [mapPool, setMapPool] = useState("DRC hydroxide");
  const setTab = (v: TabValue) => {
    setTabState(v);
    if (v === "overview" && window.location.hash === "#dashboard") return;
    if (tabFromHash(window.location.hash) === v) return;
    // Backtest keeps its saved view in the query; other tabs drop it.
    const search = v === "backtest" ? window.location.search : "";
    window.history.pushState(null, "", `${window.location.pathname}${search}#${v}`);
  };
  useEffect(() => {
    const sync = () => {
      const t = tabFromLocation(window.location.hash, window.location.search);
      if (t) setTabState(t);
    };
    sync();
    window.addEventListener("hashchange", sync);
    window.addEventListener("popstate", sync);
    return () => {
      window.removeEventListener("hashchange", sync);
      window.removeEventListener("popstate", sync);
    };
  }, []);
  useEffect(() => {
    document.title = tabTitle(tab);
    listRef.current
      ?.querySelector<HTMLElement>('[data-state="active"]')
      ?.scrollIntoView({ block: "nearest", inline: "nearest" });
  }, [tab]);
  const onTabChange = (v: string) => {
    setKpiFilter(null);
    setTab(v as TabValue);
  };
  const openKpi = (name: string) => {
    setKpiFilter(name);
    setTab("signals");
  };
  return (
    <main className="mx-auto min-h-screen max-w-6xl overflow-x-clip px-6 py-10">
      <Tabs value={tab} onValueChange={onTabChange}>
        <div ref={listRef} className="mb-8 max-w-full overflow-x-auto">
          <TabsList className="w-max">
            {TABS.map((t) => (
              <TabsTrigger key={t.value} value={t.value}>
                {t.label}
              </TabsTrigger>
            ))}
          </TabsList>
        </div>

        <TabsContent value="overview">
          <h1 className="font-display text-4xl text-foreground">
            Cobalt supply chain under DRC quota regime
          </h1>
          <p className="mt-2 font-mono text-xs uppercase tracking-widest text-muted-foreground">
            Data as of 29 January 2026
          </p>
          <GeoChainMap pool={mapPool} onPoolChange={setMapPool} />
          <NodeChain />
          <p className="mt-8 text-xs text-muted-foreground">
            Status:{" "}
            <span
              aria-hidden="true"
              className="ml-1 inline-block h-2 w-2 rounded-full bg-status-green"
            />{" "}
            Normal ·{" "}
            <span
              aria-hidden="true"
              className="inline-block h-2 w-2 rounded-full bg-status-yellow"
            />{" "}
            Elevated ·{" "}
            <span aria-hidden="true" className="inline-block h-2 w-2 rounded-full bg-status-red" />{" "}
            Critical
          </p>
          <div className="mt-3 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {kpis.map((k) => {
              const { headline, remainder } = splitKpiValue(k.value);
              return (
                <Button
                  variant="outline"
                  type="button"
                  key={k.name}
                  onClick={() => openKpi(k.name)}
                  aria-label={`Show signals for ${k.name}`}
                  className="relative flex h-64 w-full flex-col items-stretch justify-start gap-0 whitespace-normal rounded-md border border-border bg-card p-5 text-left shadow-sm transition-shadow hover:bg-card hover:shadow-md"
                >
                  <div className="flex items-start justify-between gap-3">
                    <p className="text-sm font-medium text-card-foreground">{k.name}</p>
                    <span className="flex shrink-0 items-center gap-2 text-xs text-muted-foreground">
                      <span
                        role="img"
                        className={`h-3 w-3 shrink-0 rounded-full ring-4 ring-muted ${statusClass[k.status]}`}
                        aria-label={`Status: ${STATUS_LABEL[k.status]}`}
                        title={STATUS_LABEL[k.status]}
                      />
                      <span aria-hidden="true">{STATUS_LABEL[k.status]}</span>
                    </span>
                  </div>
                  <p className="mt-4 text-lg font-semibold text-foreground">{headline}</p>
                  {remainder && <p className="mt-2 text-xs text-muted-foreground">{remainder}</p>}
                  <div className="mt-auto flex items-end gap-2 pt-3">
                    <p className="line-clamp-2 flex-1 text-xs text-muted-foreground">
                      Trigger: {kpiTriggerText(k.name)}
                    </p>
                    <ChevronRight className="shrink-0 text-muted-foreground" aria-hidden="true" />
                  </div>
                </Button>
              );
            })}
          </div>
          <section
            aria-labelledby="case-file-heading"
            className="mt-8 border-t border-border py-5 text-sm text-muted-foreground"
          >
            <h2 id="case-file-heading" className="font-medium">
              This is one case file
            </h2>
            <div className="mt-4 space-y-2 leading-relaxed">
              <p>The same method applies to any mineral, corridor or regime.</p>
              <p>Every signal is linked to its source — no black-box scores.</p>
              <p>Status lights trigger on observable events, not on opinion.</p>
            </div>
          </section>
        </TabsContent>
        <TabsContent value="signals">
          <SignalFeed
            kpi={kpiFilter}
            onClearKpi={() => setKpiFilter(null)}
            onKpiChange={setKpiFilter}
          />
        </TabsContent>
        <TabsContent value="scenarios">
          <ScenarioTree
            onOpenKpi={openKpi}
            onShowMap={(p) => {
              setMapPool(p);
              setTab("overview");
            }}
          />
        </TabsContent>
        <TabsContent value="backtest">
          <Backtest />
        </TabsContent>
      </Tabs>
    </main>
  );
}
