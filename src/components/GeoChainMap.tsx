import { lazy, Suspense, useState } from "react";
import { ClientOnly } from "@tanstack/react-router";
import { ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { chainMap } from "@/data/caseData";
import { geoMap } from "@/data/geoMap";
import { signals } from "@/data/caseData";
import { filterMapSignals, stageSummary } from "@/lib/overviewPresentation";

const Inner = lazy(() => import("./GeoChainMapInner"));

const TOGGLES = [
  { label: "DRC", pool: "DRC hydroxide" },
  { label: "Indonesia", pool: "Indonesian MHP" },
  { label: "Recycled", pool: "Recycled units" },
];

export function GeoChainMap({
  pool,
  onPoolChange,
}: { pool?: string; onPoolChange?: (pool: string) => void } = {}) {
  const [ownSelected, setOwnSelected] = useState<string>("DRC hydroxide");
  const selected = pool ?? ownSelected;
  const setSelected = (p: string) => {
    setOwnSelected(p);
    onPoolChange?.(p);
  };
  const [direction, setDirection] = useState("all");
  const [confidence, setConfidence] = useState("all");
  const matchedSignals = filterMapSignals(signals, direction, confidence);
  const [focus, setFocus] = useState<{ id: string; n: number } | null>(null);
  const row = chainMap.find((r) => r.pool === selected);
  const fallback = <div className="h-[480px] w-full rounded-md bg-muted" />;
  const focusStage = (stage: string) => {
    const node = geoMap.nodes.find(
      (g) => g.pools.includes(selected) && g.stage.toLowerCase() === stage.toLowerCase(),
    );
    if (node) setFocus((f) => ({ id: node.id, n: (f?.n ?? 0) + 1 }));
  };
  return (
    <section aria-label="Node-to-node value chains" className="mt-8">
      <h2 className="font-display text-2xl text-foreground">Node-to-node value chains</h2>
      <div className="mt-3 flex flex-wrap gap-2">
        {TOGGLES.map((t) => (
          <Button
            key={t.label}
            size="sm"
            variant={selected === t.pool ? "default" : "outline"}
            onClick={() => {
              setSelected(t.pool);
              setFocus(null);
            }}
          >
            {t.label}
          </Button>
        ))}
      </div>
      <div className="mt-3 flex flex-wrap items-end gap-3">
        <div className="w-44 space-y-1">
          <label htmlFor="map-direction" className="text-xs text-muted-foreground">
            Direction
          </label>
          <Select value={direction} onValueChange={setDirection}>
            <SelectTrigger id="map-direction" aria-label="Map direction">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All directions</SelectItem>
              <SelectItem value="Risk-up">Risk-up</SelectItem>
              <SelectItem value="Risk-down">Risk-down</SelectItem>
            </SelectContent>
          </Select>
        </div>
        <div className="w-44 space-y-1">
          <label htmlFor="map-confidence" className="text-xs text-muted-foreground">
            Confidence
          </label>
          <Select value={confidence} onValueChange={setConfidence}>
            <SelectTrigger id="map-confidence" aria-label="Map confidence">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All confidence levels</SelectItem>
              <SelectItem value="High">High</SelectItem>
              <SelectItem value="Medium">Medium</SelectItem>
              <SelectItem value="Estimate">Estimate</SelectItem>
            </SelectContent>
          </Select>
        </div>
        <Button
          variant="ghost"
          size="sm"
          disabled={direction === "all" && confidence === "all"}
          onClick={() => {
            setDirection("all");
            setConfidence("all");
          }}
        >
          Clear map filters
        </Button>
      </div>
      <div className="relative z-0 mt-3 overflow-hidden rounded-md border border-border">
        <ClientOnly fallback={fallback}>
          <Suspense fallback={fallback}>
            <Inner selected={selected} focus={focus} matchedSignals={matchedSignals} />
          </Suspense>
        </ClientOnly>
        {row && (
          <div className="border-t border-border bg-card px-3 py-2">
            <div className="flex items-center gap-2 overflow-x-auto">
              {row.nodes.map((node, i) => {
                const { count, tone } = stageSummary(matchedSignals, node.stage);
                return (
                  <div key={node.stage} className="flex shrink-0 items-center gap-2">
                    {i > 0 && (
                      <ArrowRight className="h-4 w-4 text-muted-foreground" aria-hidden="true" />
                    )}
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() => focusStage(node.stage)}
                      className={
                        tone === "red"
                          ? "chip-risk border-0 hover:bg-destructive hover:text-destructive-foreground"
                          : "chip-neutral hover:bg-background hover:text-foreground"
                      }
                    >
                      {node.stage}
                      <span className="font-mono text-muted-foreground">{count}</span>
                    </Button>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>
      <p className="mt-2 text-sm text-muted-foreground">
        Stylized routes, indicative positions. Signal counts per node from the frozen corpus.
      </p>
    </section>
  );
}
