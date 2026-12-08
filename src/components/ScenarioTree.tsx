import { useEffect, useRef, useState, type KeyboardEvent } from "react";
import { ArrowRight, MapPin } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { signals } from "@/data/caseData";
import {
  currentStage,
  defaultSelectedStage,
  ladder,
  SIGNALS_AS_OF,
  type ScenarioModel,
  type ScenarioStatus,
} from "@/data/scenarios";
import {
  decideBy,
  scenarioEvidence,
  sortActions,
  triggerProgress,
  triggerReadout,
} from "@/lib/scenarioDetail";

const STATUS: Record<ScenarioStatus, { label: string; className: string }> = {
  dormant: { label: "Dormant", className: "border border-border bg-muted text-muted-foreground" },
  approaching: { label: "Approaching", className: "bg-optimal text-card" },
  fired: { label: "Fired", className: "bg-risk text-foreground" },
};

const POOL_FOR_MAP: Record<string, string> = {
  "Indonesian MHP": "Indonesian MHP",
  "Recycled units": "Recycled units",
};
function mapPool(s: ScenarioModel): string {
  return s.chainTo.map((c) => POOL_FOR_MAP[c.node]).find(Boolean) ?? "DRC hydroxide";
}

const stageName = (s: ScenarioModel) => s.stage[0]!.toUpperCase() + s.stage.slice(1);
const NotSet = () => <span className="text-muted-foreground">Not set</span>;

function StatusPill({ s }: { s: ScenarioModel }) {
  const st = STATUS[s.status];
  return (
    <span
      className={`inline-flex items-center gap-1 px-2 py-0.5 text-xs font-semibold ${st.className}`}
    >
      {st.label}
      {s.statusSince ? ` · since ${s.statusSince}` : ""}
    </span>
  );
}

function Detail({
  s,
  onOpenKpi,
  onShowMap,
}: {
  s: ScenarioModel;
  onOpenKpi?: ((k: string) => void) | undefined;
  onShowMap?: ((p: string) => void) | undefined;
}) {
  const ev = scenarioEvidence(s, signals);
  const decide = decideBy(s, null);
  return (
    <section aria-live="polite" className="mt-6 min-w-0 bg-card p-5 text-card-foreground">
      <div className="flex flex-wrap items-center gap-3">
        <h3 className="font-display text-xl">{stageName(s)}</h3>
        <StatusPill s={s} />
      </div>
      <p className="mt-1 text-xs text-muted-foreground">{s.name}</p>
      <p className="mt-2 text-sm text-muted-foreground">{s.condition}</p>

      <h4 className="mt-6 font-mono text-xs uppercase tracking-widest text-muted-foreground">
        Triggers
      </h4>
      {s.triggers.length === 0 && (
        <p className="mt-2 text-sm text-muted-foreground">
          No trigger: this stage holds while none of the others fire.
        </p>
      )}
      {s.triggers.length > 1 && (
        <p className="mt-2 text-xs text-muted-foreground">Fires when ANY of these is met</p>
      )}
      <ul className="mt-2 space-y-4">
        {s.triggers.map((t) => {
          const p = triggerProgress(t);
          return (
            <li key={t.id} className="text-sm">
              <p>{t.label}</p>
              <p className="mt-1 text-xs text-muted-foreground">
                {t.metric}
                {t.operator && t.threshold !== null
                  ? ` ${t.operator} ${t.threshold.toLocaleString("en-GB")}${t.unit ? ` ${t.unit}` : ""}`
                  : ""}
                {t.window ? ` · ${t.window}` : ""}
              </p>
              <div className="mt-2 flex items-center gap-3">
                <div
                  className="h-2 flex-1 bg-background"
                  role="progressbar"
                  aria-label={`${t.metric} progress`}
                  aria-valuemin={0}
                  aria-valuemax={100}
                  aria-valuenow={p === null ? undefined : Math.round(p * 100)}
                >
                  {p !== null && <div className="h-full bg-ice" style={{ width: `${p * 100}%` }} />}
                </div>
                <span
                  className={`shrink-0 font-mono text-xs ${t.currentValue === null ? "text-muted-foreground" : ""}`}
                >
                  {triggerReadout(t)}
                </span>
              </div>
            </li>
          );
        })}
      </ul>

      <h4 className="mt-6 font-mono text-xs uppercase tracking-widest text-muted-foreground">
        Evidence
      </h4>
      {s.signalFilter ? (
        <button
          type="button"
          onClick={() => onOpenKpi?.(s.signalFilter!.kpi)}
          aria-label={`Show signals for ${s.signalFilter.kpi}`}
          className="mt-2 text-left text-sm text-ice underline underline-offset-2 hover:text-foreground"
        >
          {ev.supporting} supporting · {ev.contradicting} contradicting signals (
          {s.signalFilter.kpi})
        </button>
      ) : (
        <p className="mt-2 text-sm text-muted-foreground">No linked KPI.</p>
      )}

      <h4 className="mt-6 font-mono text-xs uppercase tracking-widest text-muted-foreground">
        Chain change
      </h4>
      {s.chainFrom.length === 0 && s.chainTo.length === 0 ? (
        <p className="mt-2 text-sm text-muted-foreground">No change: keep the current chain.</p>
      ) : (
        <div className="mt-2 flex flex-wrap items-center gap-2 text-sm">
          {s.chainFrom.map((c) => (
            <span key={c.node} className="text-muted-foreground line-through">
              {c.node}
            </span>
          ))}
          <ArrowRight className="h-4 w-4 shrink-0" aria-label="becomes" />
          {s.chainTo.map((c) => (
            <span key={c.node} className="chip-neutral px-2 py-0.5 text-xs">
              {c.node} · {c.share === null ? "share not set" : `${c.share}%`}
            </span>
          ))}
          <Button
            size="sm"
            variant="outline"
            className="ml-auto"
            onClick={() => onShowMap?.(mapPool(s))}
          >
            <MapPin aria-hidden="true" />
            Show on map
          </Button>
        </div>
      )}

      <h4 className="mt-6 font-mono text-xs uppercase tracking-widest text-muted-foreground">
        Actions
      </h4>
      {s.actions.length === 0 ? (
        <p className="mt-2 text-sm text-muted-foreground">Monitor the triggers above.</p>
      ) : (
        <div className="mt-2 max-w-full overflow-x-auto">
          <Table className="min-w-[560px]">
            <TableHeader>
              <TableRow>
                <TableHead>Action</TableHead>
                <TableHead>Type</TableHead>
                <TableHead>Lead time</TableHead>
                <TableHead>Reversible</TableHead>
                <TableHead>Owner</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {sortActions(s.actions).map((a) => (
                <TableRow key={a.label}>
                  <TableCell className="whitespace-normal">{a.label}</TableCell>
                  <TableCell>{a.kind === "no-regret" ? "Do now" : "On trigger"}</TableCell>
                  <TableCell>
                    {a.leadTimeWeeks === null ? <NotSet /> : `${a.leadTimeWeeks} wk`}
                  </TableCell>
                  <TableCell>{a.reversible === null ? <NotSet /> : a.reversible}</TableCell>
                  <TableCell>{a.owner === null ? <NotSet /> : a.owner}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      )}

      <p className="mt-6 border-t border-border pt-4 text-sm">
        {decide ? (
          <span className="font-semibold text-status-red">
            Decide by {decide.date}
            {decide.estimated ? " (estimated)" : ""}
          </span>
        ) : (
          <span className="text-muted-foreground">
            Decide-by date not set: add lead times to calculate it
          </span>
        )}
      </p>
    </section>
  );
}

function questionFor(t: ScenarioModel["triggers"][number]): string {
  if (t.operator && t.threshold !== null)
    return `${t.metric} ${t.operator} ${t.threshold.toLocaleString("en-GB")}${t.unit ? ` ${t.unit}` : ""}?`;
  return `${t.metric}?`;
}

const BRANCH: Record<ScenarioStatus, string> = {
  dormant: "border-border",
  approaching: "border-optimal",
  fired: "border-status-red",
};

function LogicTree({
  current,
  selectedId,
  onSelect,
}: {
  current: ScenarioModel;
  selectedId: string;
  onSelect: (id: string) => void;
}) {
  const ends = ladder.filter((s) => s.id !== current.id && s.triggers.length > 0);
  const MAX = 3;
  return (
    <div className="mt-6 min-w-0" role="tree" aria-label="Decision tree">
      <div
        className="inline-block border-2 border-foreground bg-card px-4 py-2"
        role="treeitem"
        aria-selected={false}
      >
        <span className="font-mono text-xs text-muted-foreground">Now · </span>
        <span className="font-display">{stageName(current)}</span>
        <span className="ml-2 text-xs text-muted-foreground">{current.posture}</span>
      </div>
      <ul className="ml-4 mt-2 space-y-3 border-l border-border pl-4" role="group">
        {ends.map((s) => {
          const shown = s.triggers.slice(0, MAX);
          const more = s.triggers.length - shown.length;
          return (
            <li
              key={s.id}
              className="grid gap-2 sm:grid-cols-[minmax(0,1fr)_auto_minmax(0,16rem)] sm:items-center"
              role="treeitem"
              aria-selected={selectedId === s.id}
            >
              <div className="min-w-0 space-y-1">
                {shown.map((t) => (
                  <div
                    key={t.id}
                    className={`border-l-4 bg-card px-3 py-2 text-sm ${BRANCH[s.status]}`}
                  >
                    <span>{questionFor(t)}</span>
                    <span className="ml-2 text-xs text-muted-foreground">
                      Yes → {STATUS[s.status].label}
                    </span>
                  </div>
                ))}
                {more > 0 && (
                  <div className="bg-card px-3 py-2 text-xs text-muted-foreground">
                    +{more} more
                  </div>
                )}
                {s.triggers.length > 1 && (
                  <p className="text-xs text-muted-foreground">Any one is enough</p>
                )}
              </div>
              <ArrowRight className="hidden h-4 w-4 sm:block" aria-hidden="true" />
              <button
                type="button"
                aria-pressed={selectedId === s.id}
                onClick={() => onSelect(s.id)}
                className={`min-w-0 p-3 text-left text-card-foreground ${selectedId === s.id ? "bg-primary" : "bg-card hover:bg-background"}`}
              >
                <span className="block font-display">{stageName(s)}</span>
                <span className="block text-xs">{s.posture}</span>
                <span className="mt-1 block text-xs text-muted-foreground">
                  {s.chainTo.map((c) => c.node).join(" + ") || "Keep current chain"}
                </span>
                <span className="mt-2 inline-block">
                  <StatusPill s={s} />
                </span>
              </button>
            </li>
          );
        })}
      </ul>
      <p className="mt-3 text-xs text-muted-foreground">No → stay at {stageName(current)}.</p>
    </div>
  );
}

export function ScenarioTree({
  onOpenKpi,
  onShowMap,
}: {
  onOpenKpi?: (kpi: string) => void;
  onShowMap?: (pool: string) => void;
}) {
  const current = currentStage();
  const [selectedId, setSelectedId] = useState(defaultSelectedStage().id);
  const refs = useRef<(HTMLButtonElement | null)[]>([]);
  const [logic, setLogic] = useState(false);
  useEffect(() => {
    const sync = () => setLogic(window.location.hash === "#scenarios-logic");
    sync();
    window.addEventListener("hashchange", sync);
    window.addEventListener("popstate", sync);
    return () => {
      window.removeEventListener("hashchange", sync);
      window.removeEventListener("popstate", sync);
    };
  }, []);
  const toggleLogic = () => {
    const next = !logic;
    setLogic(next);
    window.history.replaceState(
      window.history.state,
      "",
      `${window.location.pathname}#${next ? "scenarios-logic" : "scenarios"}`,
    );
  };
  const selected = ladder.find((s) => s.id === selectedId) ?? current;
  const onKey = (e: KeyboardEvent, i: number) => {
    const next =
      e.key === "ArrowRight"
        ? i + 1
        : e.key === "ArrowLeft"
          ? i - 1
          : e.key === "Home"
            ? 0
            : e.key === "End"
              ? ladder.length - 1
              : null;
    if (next === null) return;
    e.preventDefault();
    const n = (next + ladder.length) % ladder.length;
    setSelectedId(ladder[n]!.id);
    refs.current[n]?.focus();
  };
  return (
    <div className="min-w-0">
      <div className="flex flex-wrap items-end justify-between gap-2">
        <div className="min-w-0">
          <h2 className="font-display text-2xl text-foreground">Scenario Tree</h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Where we are on the switching ladder, and what moves the chain.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <Button size="sm" variant="outline" aria-pressed={logic} onClick={toggleLogic}>
            {logic ? "Show ladder" : "Show logic"}
          </Button>
          <p className="font-mono text-xs uppercase tracking-widest text-muted-foreground">
            Signals as of {SIGNALS_AS_OF}
          </p>
        </div>
      </div>
      {logic ? (
        <LogicTree current={current} selectedId={selected.id} onSelect={setSelectedId} />
      ) : (
        <div
          role="group"
          aria-label="Switching ladder"
          className="mt-6 grid grid-cols-2 gap-3 lg:grid-cols-4"
        >
          {ladder.map((s, i) => {
            const isCurrent = s.id === current.id;
            const isSelected = s.id === selected.id;
            return (
              <div key={s.id} className="min-w-0">
                <button
                  ref={(el) => {
                    refs.current[i] = el;
                  }}
                  type="button"
                  aria-pressed={isSelected}
                  onClick={() => setSelectedId(s.id)}
                  onKeyDown={(e) => onKey(e, i)}
                  className={`flex h-full w-full flex-col items-start gap-2 bg-card p-4 text-left text-card-foreground outline-offset-2 focus-visible:outline-2 focus-visible:outline-ring ${isCurrent ? "outline-4 outline-foreground" : ""} ${isSelected ? "bg-primary" : "hover:bg-background"}`}
                >
                  <span className="font-mono text-xs text-muted-foreground">{s.stageOrder}</span>
                  <span className="font-display text-lg leading-tight">{stageName(s)}</span>
                  <span className="text-sm">{s.posture}</span>
                  <StatusPill s={s} />
                </button>
                {isCurrent && (
                  <p className="mt-3 text-xs font-semibold text-foreground">
                    You are here{s.statusSince ? ` since ${s.statusSince}` : ""}
                  </p>
                )}
              </div>
            );
          })}
        </div>
      )}
      <Detail s={selected} onOpenKpi={onOpenKpi} onShowMap={onShowMap} />
    </div>
  );
}
