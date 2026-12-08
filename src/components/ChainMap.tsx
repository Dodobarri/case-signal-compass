import { ArrowRight } from "lucide-react";
import { chainMap, signals, type ChainNode } from "@/data/caseData";

export type BorderTone = "red" | "green" | "grey";

export const borderClass: Record<BorderTone, string> = {
  red: "border-status-red",
  green: "border-status-green",
  grey: "border-border",
};

// Signals carry no country field, so matching falls back to node (stage) alone.
export const signalsHaveCountry = signals.some(
  (s) => typeof (s as unknown as Record<string, unknown>)["country"] === "string",
);

export function cellState(node: ChainNode): { count: number; tone: BorderTone } {
  const matches = signals.filter((s) => {
    if (s.node.toLowerCase() !== node.stage.toLowerCase()) return false;
    if (!signalsHaveCountry) return true;
    const signalCountry = (s as unknown as Record<string, unknown>)["country"];
    return typeof signalCountry === "string" && signalCountry.toLowerCase() === node.key.toLowerCase();
  });
  if (matches.length === 0) return { count: 0, tone: "grey" };
  const hasRiskUp = matches.some((s) => s.direction === "Risk-up");
  return { count: matches.length, tone: hasRiskUp ? "red" : "green" };
}

export function ChainMap() {
  return (
    <section aria-label="Node-to-node value chains" className="mt-8">
      <h2 className="font-display text-2xl text-foreground">Node-to-node value chains</h2>
      <div className="mt-4 space-y-4">
        {chainMap.map((row) => (
          <div key={row.pool} className="rounded-md border border-border bg-card p-4 shadow-sm">
            <p className="text-sm font-medium text-card-foreground">
              {row.pool} · {row.country} · {row.resource}
            </p>
            <div className="mt-3 flex flex-wrap items-center gap-3">
              {row.nodes.map((node, i) => {
                const { count, tone } = cellState(node);
                return (
                  <div key={node.stage} className="flex items-center gap-3">
                    {i > 0 && <ArrowRight className="h-4 w-4 text-muted-foreground" aria-hidden="true" />}
                    <div
                      className={`rounded-md border-2 bg-card px-4 py-2 ${borderClass[tone]}`}
                      title={`${node.stage}: ${count} signal${count === 1 ? "" : "s"}`}
                    >
                      <div className="text-xs text-muted-foreground">
                        {node.stage} · {node.key}
                      </div>
                      <div className="text-sm font-medium text-card-foreground">
                        {node.label}
                        <span className="ml-2 font-mono text-sm text-muted-foreground">{count}</span>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        ))}
      </div>
      <p className="mt-3 text-sm text-muted-foreground">
        Signals are the input. The risk-ranked chain is the output.
        {!signalsHaveCountry && " Signal counts match on node alone: the signals data has no country field."}
      </p>
    </section>
  );
}
