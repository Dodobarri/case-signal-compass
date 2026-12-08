import { useState } from "react";
import { ArrowDown } from "lucide-react";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetDescription,
} from "@/components/ui/sheet";
import { filterFeedSignals, sortSignalsByDateDesc } from "@/lib/filterSignals";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { signals, type Confidence, type Family, type Signal } from "@/data/caseData";

const familyClass: Record<Family, string> = {
  Political: "text-family-political",
  Societal: "text-family-societal",
  "In-Country": "text-family-incountry",
  "Out-of-Country": "text-family-outcountry",
};

function ConfidenceBadge({ value }: { value: Confidence }) {
  if (value === "High")
    return (
      <Badge className="border-transparent bg-confidence-high text-primary-foreground">High</Badge>
    );
  if (value === "Medium")
    return (
      <Badge variant="outline" className="border-confidence-medium text-foreground">
        Medium
      </Badge>
    );
  return (
    <Badge
      variant="outline"
      className="border-dashed border-confidence-estimate text-muted-foreground"
    >
      Estimate
    </Badge>
  );
}

const families: Family[] = ["Political", "Societal", "In-Country", "Out-of-Country"];
const kpiOptions = [...new Set(signals.map((signal) => signal.kpi_impacted))].sort();
const directionOptions = [...new Set(signals.map((signal) => signal.direction))].sort();
const confidenceOptions: Confidence[] = ["High", "Medium", "Estimate"];

const chipClass: Record<Family, string> = {
  Political: "border-family-political text-family-political data-[on=true]:bg-family-political",
  Societal: "border-family-societal text-family-societal data-[on=true]:bg-family-societal",
  "In-Country": "border-family-incountry text-family-incountry data-[on=true]:bg-family-incountry",
  "Out-of-Country":
    "border-family-outcountry text-family-outcountry data-[on=true]:bg-family-outcountry",
};

function SourceLink({ url }: { url: string }) {
  return (
    <a
      href={url}
      target="_blank"
      rel="noopener noreferrer"
      onClick={(e) => e.stopPropagation()}
      className="text-foreground underline underline-offset-4 hover:text-muted-foreground"
    >
      Open
    </a>
  );
}

export function SignalFeed({
  kpi = null,
  onClearKpi,
  onKpiChange,
}: {
  kpi?: string | null;
  onClearKpi?: () => void;
  onKpiChange: (kpi: string | null) => void;
}) {
  const [selected, setSelected] = useState<Family[]>([]);
  const [active, setActive] = useState<Signal | null>(null);
  const [direction, setDirection] = useState("all");
  const [confidence, setConfidence] = useState("all");
  const rows = sortSignalsByDateDesc(
    filterFeedSignals(signals, selected, kpi, direction, confidence),
  );
  const toggle = (f: Family) =>
    setSelected((cur) => (cur.includes(f) ? cur.filter((x) => x !== f) : [...cur, f]));

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => setSelected([])}
          data-on={selected.length === 0}
          className="rounded-full border border-border px-3 py-1 text-sm text-foreground data-[on=true]:bg-foreground data-[on=true]:text-background"
        >
          All
        </button>
        {families.map((f) => (
          <button
            key={f}
            type="button"
            onClick={() => toggle(f)}
            data-on={selected.includes(f)}
            aria-pressed={selected.includes(f)}
            className={`rounded-full border px-3 py-1 text-sm font-medium data-[on=true]:text-primary-foreground ${chipClass[f]}`}
          >
            {f} ({signals.filter((s) => s.family === f).length})
          </button>
        ))}
      </div>
      <div className="flex flex-wrap items-end gap-3">
        <div className="w-full space-y-1 sm:w-72">
          <label htmlFor="feed-kpi" className="text-xs text-muted-foreground">
            KPI Impacted
          </label>
          <Select
            value={kpi ?? "all"}
            onValueChange={(value) => onKpiChange(value === "all" ? null : value)}
          >
            <SelectTrigger id="feed-kpi" aria-label="KPI Impacted">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All KPIs</SelectItem>
              {kpiOptions.map((value) => (
                <SelectItem key={value} value={value}>
                  {value}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <div className="w-full space-y-1 sm:w-44">
          <label htmlFor="feed-direction" className="text-xs text-muted-foreground">
            Direction
          </label>
          <Select value={direction} onValueChange={setDirection}>
            <SelectTrigger id="feed-direction" aria-label="Signal direction">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All directions</SelectItem>
              {directionOptions.map((value) => (
                <SelectItem key={value} value={value}>
                  {value}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <div className="w-full space-y-1 sm:w-48">
          <label htmlFor="feed-confidence" className="text-xs text-muted-foreground">
            Confidence
          </label>
          <Select value={confidence} onValueChange={setConfidence}>
            <SelectTrigger id="feed-confidence" aria-label="Signal confidence">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All confidence levels</SelectItem>
              {confidenceOptions.map((value) => (
                <SelectItem key={value} value={value}>
                  {value}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <Button
          variant="ghost"
          size="sm"
          disabled={!kpi && selected.length === 0 && direction === "all" && confidence === "all"}
          onClick={() => {
            onKpiChange(null);
            setSelected([]);
            setDirection("all");
            setConfidence("all");
          }}
        >
          Clear filters
        </Button>
      </div>
      {kpi && (
        <div className="flex items-center gap-2 text-sm">
          <span className="text-muted-foreground">KPI impacted:</span>
          <span className="font-medium text-foreground">{kpi}</span>
          <button
            type="button"
            onClick={onClearKpi}
            className="rounded-full border border-border px-3 py-1 text-foreground hover:bg-muted"
          >
            Clear KPI filter
          </button>
        </div>
      )}
      <p className="text-sm text-muted-foreground">{rows.length} signals shown</p>
      {rows.length === 0 ? (
        <p className="text-sm text-muted-foreground">
          {!kpi && direction === "all" && confidence === "all"
            ? "No signals for the selected families."
            : "No signals for the selected filters."}
        </p>
      ) : (
        <div className="rounded-md border border-border bg-card">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Date</TableHead>
                <TableHead>Title</TableHead>
                <TableHead>Family</TableHead>
                <TableHead>Channel</TableHead>
                <TableHead>KPI impacted</TableHead>
                <TableHead>Direction</TableHead>
                <TableHead>Confidence</TableHead>
                <TableHead>Source</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {rows.map((s, i) => (
                <TableRow
                  key={`${s.date}-${i}`}
                  className="cursor-pointer"
                  onClick={() => setActive(s)}
                >
                  <TableCell className="font-mono text-xs">{s.date}</TableCell>
                  <TableCell>{s.title}</TableCell>
                  <TableCell className={`font-medium ${familyClass[s.family]}`}>
                    {s.family}
                  </TableCell>
                  <TableCell>{s.channel}</TableCell>
                  <TableCell>{s.kpi_impacted}</TableCell>
                  <TableCell>{s.direction}</TableCell>
                  <TableCell>
                    <ConfidenceBadge value={s.confidence} />
                  </TableCell>
                  <TableCell>
                    <SourceLink url={s.source_url} />
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      )}
      <Sheet open={active !== null} onOpenChange={(o) => !o && setActive(null)}>
        <SheetContent side="right" className="overflow-y-auto">
          {active && (
            <div className="space-y-6">
              <SheetHeader>
                <p className="font-mono text-xs text-muted-foreground">{active.date}</p>
                <SheetTitle>{active.title}</SheetTitle>
                <SheetDescription>{active.source_publisher}</SheetDescription>
                <div>
                  <ConfidenceBadge value={active.confidence} />
                </div>
              </SheetHeader>
              <div className="px-4">
                <h3 className="mb-3 text-sm font-medium text-foreground">
                  Node-to-node transmission
                </h3>
                <ol className="flex flex-col items-start">
                  {(
                    [
                      ["Node", active.node],
                      ["Family", active.family],
                      ["Channel", active.channel],
                      ["KPI impacted", active.kpi_impacted],
                      ["Direction", active.direction],
                    ] as const
                  ).map(([label, value], i, arr) => (
                    <li key={label} className="flex flex-col items-start">
                      <div className="rounded-md border border-border px-3 py-2">
                        <div className="text-xs text-muted-foreground">{label}</div>
                        <div
                          className={
                            label === "Family"
                              ? `font-medium ${familyClass[active.family]}`
                              : "text-foreground"
                          }
                        >
                          {value}
                        </div>
                      </div>
                      {i < arr.length - 1 && (
                        <ArrowDown className="my-1 ml-4 h-4 w-4 text-muted-foreground" />
                      )}
                    </li>
                  ))}
                </ol>
              </div>
              <div className="px-4 text-sm">
                <span className="text-muted-foreground">Source: </span>
                <SourceLink url={active.source_url} />
              </div>
              <p className="px-4 text-sm text-muted-foreground">
                This signal lands on {active.node} and moves {active.kpi_impacted}.
              </p>
            </div>
          )}
        </SheetContent>
      </Sheet>
    </div>
  );
}
