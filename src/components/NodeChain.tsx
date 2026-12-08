import { ArrowRight } from "lucide-react";
import { signals } from "@/data/caseData";

const NODES = ["Mine", "Corridor", "Refiner", "Plant"] as const;

type BorderTone = "red" | "green" | "grey";

const chipClass: Record<BorderTone, string> = {
  red: "chip-risk",
  green: "chip-neutral",
  grey: "chip-neutral opacity-60",
};

function nodeState(node: string): { count: number; tone: BorderTone } {
  const matches = signals.filter((s) => s.node.toLowerCase() === node.toLowerCase());
  if (matches.length === 0) return { count: 0, tone: "grey" };
  const hasRiskUp = matches.some((s) => s.direction === "Risk-up");
  return { count: matches.length, tone: hasRiskUp ? "red" : "green" };
}

export function NodeChain() {
  return (
    <section aria-label="Optimized node-to-node chain" className="mt-8">
      <h2 className="font-display text-2xl text-foreground">Optimized node-to-node chain</h2>
      <div className="mt-4 flex flex-wrap items-center gap-3">
        {NODES.map((node, i) => {
          const { count, tone } = nodeState(node);
          return (
            <div key={node} className="flex items-center gap-3">
              {i > 0 && <ArrowRight className="h-4 w-4 text-foreground" aria-hidden="true" />}
              <div
                className={`px-4 py-2 font-semibold ${chipClass[tone]}`}
                title={`${count} signal${count === 1 ? "" : "s"} at ${node}`}
              >
                <span className="text-sm">{node}</span>
                <span className="ml-2 font-mono text-sm">{count}</span>
              </div>
            </div>
          );
        })}
      </div>
      <p className="mt-3 text-sm text-muted-foreground">
        Signals are the input. The risk-ranked chain is the output.
      </p>
    </section>
  );
}
