import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type KeyboardEvent,
  type PointerEvent as RPointerEvent,
} from "react";
import { scaleLinear, scaleUtc } from "d3-scale";
import { zoom as d3zoom, zoomIdentity, type ZoomBehavior } from "d3-zoom";
import { brushX, type BrushBehavior } from "d3-brush";
import { axisBottom, axisLeft } from "d3-axis";
import { select, pointer } from "d3-selection";
import "d3-transition";
import { line } from "d3-shape";
import { ChevronLeft, ChevronRight, Pause, Play } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { breakingPoints, backtestSignals, PERIOD, priceSeries, regimes } from "@/data/backtest";
import type { Signal } from "@/data/caseData";
import {
  breakingPointStats,
  DAY,
  daysBetween,
  filterBacktestSignals,
  fmtDate,
  lastBreakingPointBefore,
  leadRows,
  leadSummary,
  parseView,
  priceAt,
  regimeAt,
  signalsNear,
  stageLabel,
  toIso,
  toMs,
  triggerFireDates,
  viewSearch,
  type SignalFilter,
} from "@/lib/backtestModel";

const M = { l: 56, r: 12 };
const MAIN_H = 260;
const AXIS_H = 22;
const SIG_H = 44;
const OV_H = 44;
const FULL: [number, number] = [toMs(PERIOD.from), toMs(PERIOD.to)];
const FULL_SPAN = FULL[1] - FULL[0];
const MIN_SPAN = FULL_SPAN / 60;
const VIEWS = [
  { label: "Whole period", d: FULL },
  { label: "Export suspension", d: [toMs("2025-02-01"), toMs("2026-01-05")] as [number, number] },
  { label: "Quota period", d: [toMs("2025-09-01"), toMs("2026-02-05")] as [number, number] },
];
const FILTERS: { id: SignalFilter; label: string }[] = [
  { id: "all", label: "All" },
  { id: "high", label: "High confidence" },
  { id: "riskup", label: "Risk-up only" },
];
const fmtPrice = (v: number) => `$${v.toLocaleString("en-GB")}/t`;
const yPrice = scaleLinear()
  .domain([20000, 60000])
  .range([MAIN_H - 8, 16]);

function clampDomain([a, b]: [number, number]): [number, number] {
  let span = Math.min(FULL_SPAN, Math.max(MIN_SPAN, b - a));
  let s = (a + b) / 2 - span / 2;
  s = Math.max(FULL[0], Math.min(FULL[1] - span, s));
  span = Math.min(span, FULL_SPAN);
  return [s, s + span];
}

function DirectionChip({ s }: { s: Signal }) {
  const up = s.direction === "Risk-up";
  return (
    <span
      className={`shrink-0 px-1.5 py-0.5 text-[10px] font-semibold uppercase ${up ? "chip-risk" : "chip-neutral"}`}
    >
      {up ? "Risk-up ▲" : "Risk-down ▼"}
    </span>
  );
}

function SignalLine({ s }: { s: Signal }) {
  return (
    <li className="flex min-w-0 items-start gap-2 text-sm">
      <DirectionChip s={s} />
      <span className="min-w-0">
        <span className="block">{s.title}</span>
        <span className="block text-xs text-muted-foreground">
          {s.date} · {s.kpi_impacted} ·{" "}
          <a
            href={s.source_url}
            target="_blank"
            rel="noopener noreferrer"
            className="text-ice underline"
          >
            Open
          </a>
        </span>
      </span>
    </li>
  );
}

export function Backtest() {
  const wrapRef = useRef<HTMLDivElement>(null);
  const zoomRectRef = useRef<SVGRectElement>(null);
  const brushRef = useRef<SVGGElement>(null);
  const xAxisRef = useRef<SVGGElement>(null);
  const yAxisRef = useRef<SVGGElement>(null);
  const zoomRef = useRef<ZoomBehavior<SVGRectElement, unknown> | null>(null);
  const brushBeh = useRef<BrushBehavior<unknown> | null>(null);
  const lock = useRef(false);
  const focused = useRef(false);
  const [width, setWidth] = useState(0);
  const [domain, setDomain] = useState<[number, number]>(FULL);
  const domainRef = useRef(domain);
  domainRef.current = domain;
  const [cursor, setCursor] = useState(toMs("2025-12-24"));
  const [selected, setSelected] = useState<number | null>(null);
  const [filter, setFilter] = useState<SignalFilter>("all");
  const [playing, setPlaying] = useState(false);
  const [ready, setReady] = useState(false);

  const w = Math.max(0, width - M.l - M.r);
  const baseX = useMemo(() => scaleUtc().domain(FULL).range([0, w]), [w]);
  const x = useMemo(() => scaleUtc().domain(domain).range([0, w]), [domain, w]);
  const list = useMemo(() => filterBacktestSignals(backtestSignals, filter), [filter]);
  const fires = useMemo(() => triggerFireDates(backtestSignals), []);
  const rows = useMemo(() => leadRows(backtestSignals), []);
  const visibleDays = (domain[1] - domain[0]) / DAY;
  const reduced =
    typeof window !== "undefined" &&
    window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;

  // Measure
  useEffect(() => {
    const el = wrapRef.current;
    if (!el) return;
    const ro = new ResizeObserver(([e]) => e && setWidth(Math.floor(e.contentRect.width)));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const applyDomain = useCallback(
    (d: [number, number], animate = false) => {
      const rect = zoomRectRef.current;
      const z = zoomRef.current;
      if (!rect || !z || w <= 0) {
        setDomain(clampDomain(d));
        return;
      }
      const [a, b] = clampDomain(d);
      const k = FULL_SPAN / (b - a);
      const t = zoomIdentity.scale(k).translate(-baseX(a), 0);
      const sel = select(rect);
      if (animate && !reduced) sel.transition().duration(600).call(z.transform, t);
      else sel.call(z.transform, t);
    },
    [baseX, w, reduced],
  );

  // Zoom + brush (rebuilt on width change; keeps the visible range)
  useEffect(() => {
    if (w <= 0 || !zoomRectRef.current || !brushRef.current) return;
    const z = d3zoom<SVGRectElement, unknown>()
      .scaleExtent([1, 60])
      .extent([
        [0, 0],
        [w, MAIN_H],
      ])
      .translateExtent([
        [0, 0],
        [w, MAIN_H],
      ])
      .filter((ev: Event) => {
        if (ev.type === "wheel") return focused.current || (ev as WheelEvent).ctrlKey;
        return !(ev as MouseEvent).button;
      })
      .on("zoom", (ev) => {
        const nd = ev.transform.rescaleX(baseX).domain().map(Number) as [number, number];
        setDomain(nd);
        if (!lock.current && brushRef.current && brushBeh.current) {
          lock.current = true;
          select(brushRef.current).call(brushBeh.current.move, [baseX(nd[0]), baseX(nd[1])]);
          lock.current = false;
        }
      });
    const b = brushX<unknown>()
      .extent([
        [0, 0],
        [w, OV_H],
      ])
      .on("brush end", (ev) => {
        if (lock.current || !ev.sourceEvent || !ev.selection) return;
        const [a, c] = ev.selection as [number, number];
        if (c - a < 2) return;
        lock.current = true;
        select(zoomRectRef.current!).call(
          z.transform,
          zoomIdentity.scale(w / (c - a)).translate(-a, 0),
        );
        lock.current = false;
      });
    zoomRef.current = z;
    brushBeh.current = b;
    const rect = select(zoomRectRef.current).call(z);
    rect.on("dblclick.zoom", null);
    select(brushRef.current).call(b);
    const [a, c] = clampDomain(domainRef.current);
    rect.call(z.transform, zoomIdentity.scale(FULL_SPAN / (c - a)).translate(-baseX(a), 0));
    setReady(true);
  }, [w, baseX]);

  // Restore from URL once ready
  const restored = useRef(false);
  useEffect(() => {
    if (!ready || restored.current) return;
    restored.current = true;
    const v = parseView(window.location.search);
    if (v.bp !== null) {
      setSelected(v.bp - 1);
      setCursor(toMs(breakingPoints[v.bp - 1]!.date));
    }
    if (v.from && v.to) applyDomain([toMs(v.from), toMs(v.to)]);
  }, [ready, applyDomain]);

  // Save to URL
  useEffect(() => {
    if (!restored.current) return;
    const id = window.setTimeout(() => {
      const s = viewSearch(
        toIso(domain[0]),
        toIso(domain[1]),
        selected === null ? null : selected + 1,
      );
      window.history.replaceState(
        window.history.state,
        "",
        `${window.location.pathname}${s}#backtest`,
      );
    }, 300);
    return () => window.clearTimeout(id);
  }, [domain, selected]);

  // Axes
  useEffect(() => {
    if (w <= 0 || !xAxisRef.current || !yAxisRef.current) return;
    select(xAxisRef.current).call(
      axisBottom(x)
        .ticks(Math.max(2, Math.floor(w / 90)))
        .tickSizeOuter(0),
    );
    select(yAxisRef.current).call(
      axisLeft(yPrice)
        .ticks(5)
        .tickSize(-w)
        .tickFormat((d) => `$${Number(d) / 1000}k`),
    );
  }, [x, w]);

  const goBp = useCallback(
    (i: number) => {
      const bp = breakingPoints[i];
      if (!bp) return;
      const t = toMs(bp.date);
      setSelected(i);
      setCursor(t);
      applyDomain([t - 60 * DAY, t + 30 * DAY], true);
    },
    [applyDomain],
  );
  const step = (dir: 1 | -1) => {
    if (selected === null) {
      const before = lastBreakingPointBefore(cursor);
      const i = before ? breakingPoints.indexOf(before) : -1;
      goBp(Math.max(0, Math.min(breakingPoints.length - 1, dir === 1 ? i + 1 : Math.max(0, i))));
      return;
    }
    goBp(Math.max(0, Math.min(breakingPoints.length - 1, selected + dir)));
  };

  // Tour
  useEffect(() => {
    if (!playing) return;
    const id = window.setInterval(() => {
      setSelected((cur) => {
        const next = cur === null ? 0 : cur + 1;
        if (next >= breakingPoints.length) {
          setPlaying(false);
          return cur;
        }
        const t = toMs(breakingPoints[next]!.date);
        setCursor(t);
        applyDomain([t - 60 * DAY, t + 30 * DAY], true);
        return next;
      });
    }, 4000);
    return () => window.clearInterval(id);
  }, [playing, applyDomain]);
  const togglePlay = () => {
    if (playing) {
      setPlaying(false);
      return;
    }
    if (selected === null || selected >= breakingPoints.length - 1) goBp(0);
    setPlaying(true);
  };

  const moveCursor = (t: number) => {
    const c = Math.max(FULL[0], Math.min(FULL[1], t));
    setCursor(c);
    const [a, b] = domainRef.current;
    if (c < a || c > b) {
      const span = b - a;
      applyDomain([c - span / 2, c + span / 2]);
    }
  };
  const zoomAround = (factor: number) => {
    const [a, b] = domainRef.current;
    const span = Math.min(FULL_SPAN, Math.max(MIN_SPAN, (b - a) / factor));
    const r = (cursor - a) / (b - a);
    applyDomain([cursor - r * span, cursor - r * span + span]);
  };

  const onKey = (e: KeyboardEvent) => {
    const k = e.key;
    if (k === "ArrowLeft" || k === "ArrowRight") {
      e.preventDefault();
      setSelected(null);
      moveCursor(cursor + (k === "ArrowRight" ? 1 : -1) * (e.shiftKey ? 7 : 1) * DAY);
    } else if (k === "+" || k === "=") {
      e.preventDefault();
      zoomAround(1.5);
    } else if (k === "-" || k === "_") {
      e.preventDefault();
      zoomAround(1 / 1.5);
    } else if (k === "0") {
      e.preventDefault();
      applyDomain(FULL, true);
    } else if (k === "PageDown" || k === "]") {
      e.preventDefault();
      step(1);
    } else if (k === "PageUp" || k === "[") {
      e.preventDefault();
      step(-1);
    }
  };

  const onPointerMove = (e: RPointerEvent<SVGRectElement>) => {
    if (e.pointerType !== "mouse" || w <= 0) return;
    const [px] = pointer(e.nativeEvent, e.currentTarget);
    let best: number | null = null;
    let bestD = 6;
    for (const t of [
      ...list.map((s) => toMs(s.date)),
      ...breakingPoints.map((b) => toMs(b.date)),
    ]) {
      const d = Math.abs(x(t) - px);
      if (d <= bestD) {
        bestD = d;
        best = t;
      }
    }
    setCursor(best ?? Math.round(+x.invert(px) / DAY) * DAY);
  };

  // Readouts
  const near = signalsNear(list, cursor);
  const price = priceAt(cursor);
  const shownBp =
    selected !== null ? (breakingPoints[selected] ?? null) : lastBreakingPointBefore(cursor);
  const shownIdx = shownBp ? breakingPoints.indexOf(shownBp) : -1;
  const stats = shownBp ? breakingPointStats(shownBp, list) : null;
  const pricePath =
    line<{ date: string; value: number }>()
      .x((p) => x(toMs(p.date)))
      .y((p) => yPrice(p.value))(priceSeries) ?? "";
  const ovY = scaleLinear()
    .domain([20000, 60000])
    .range([OV_H - 4, 4]);
  const ovPath =
    line<{ date: string; value: number }>()
      .x((p) => baseX(toMs(p.date)))
      .y((p) => ovY(p.value))(priceSeries) ?? "";
  const inView = (t: number) => t >= domain[0] && t <= domain[1];
  const cx = x(cursor);
  const sliderDays = Math.round(FULL_SPAN / DAY);

  return (
    <div className="min-w-0 bg-card p-4 text-card-foreground sm:p-5">
      <h2 className="font-display text-2xl text-foreground">Backtest</h2>
      <p className="mt-2 text-sm text-muted-foreground">Data as of 29 January 2026</p>

      <div
        role="note"
        className="mt-4 border border-status-yellow/40 bg-status-yellow/10 p-3 text-xs leading-relaxed text-foreground"
      >
        <span className="font-semibold">Data honesty:</span> the price series behind this chart is 5
        quoted reference points with linear interpolation between quotes (marked{" "}
        <span className="font-mono">est.</span>), not a licensed tick series. Replace{" "}
        <span className="font-mono">priceSeries</span> in{" "}
        <span className="font-mono">src/data/backtest.ts</span> with a licensed weekly price series
        before any quantitative reliance on the interpolated values.
      </div>

      <div className="mt-4 max-w-full overflow-x-auto">
        <div className="flex w-max gap-2 pb-1">
          {VIEWS.map((v) => (
            <Button
              key={v.label}
              size="sm"
              variant="outline"
              onClick={() => applyDomain(v.d, true)}
            >
              {v.label}
            </Button>
          ))}
          <span className="mx-1 w-px self-stretch bg-border" aria-hidden="true" />
          {FILTERS.map((f) => (
            <Button
              key={f.id}
              size="sm"
              variant={filter === f.id ? "default" : "outline"}
              aria-pressed={filter === f.id}
              onClick={() => setFilter(f.id)}
            >
              {f.label}
            </Button>
          ))}
          <span className="mx-1 w-px self-stretch bg-border" aria-hidden="true" />
          <Button
            size="sm"
            variant="outline"
            onClick={() => step(-1)}
            aria-label="Previous breaking point"
          >
            <ChevronLeft aria-hidden="true" />
            Prev
          </Button>
          <Button size="sm" variant="outline" onClick={togglePlay}>
            {playing ? (
              <>
                <Pause aria-hidden="true" />
                Pause
              </>
            ) : (
              <>
                <Play aria-hidden="true" />
                Play tour
              </>
            )}
          </Button>
          <Button
            size="sm"
            variant="outline"
            onClick={() => step(1)}
            aria-label="Next breaking point"
          >
            Next
            <ChevronRight aria-hidden="true" />
          </Button>
        </div>
      </div>

      <div
        ref={wrapRef}
        tabIndex={0}
        role="application"
        aria-label="Backtest price chart, zoomable. Click or focus, then scroll or pinch to zoom, drag to pan. Keys: Left and Right arrows move the cursor one day, Shift with arrows one week, plus and minus zoom around the cursor, 0 resets, Page Up and Page Down or [ and ] jump between breaking points."
        onKeyDown={onKey}
        onFocus={() => {
          focused.current = true;
        }}
        onBlur={() => {
          focused.current = false;
        }}
        onPointerDown={() => wrapRef.current?.focus({ preventScroll: true })}
        className="relative mt-3 w-full outline-offset-2 focus-visible:outline-2 focus-visible:outline-ring"
      >
        {w > 0 && (
          <>
            <div className="relative h-9" style={{ marginLeft: M.l, width: w }}>
              {breakingPoints.map((bp, i) => {
                const t = toMs(bp.date);
                if (!inView(t)) return null;
                const sel = selected === i;
                const next = breakingPoints
                  .slice(i + 1)
                  .map((n) => toMs(n.date))
                  .find(inView);
                const room = next === undefined ? w - x(t) : x(next) - x(t);
                const showLabel = visibleDays < 200 && room > 40 + bp.shortLabel.length * 6.5;
                return (
                  <div
                    key={bp.id}
                    className="absolute top-0 flex items-center gap-1"
                    style={{ left: x(t) - 16 }}
                  >
                    <button
                      type="button"
                      aria-label={`Breaking point ${i + 1}: ${bp.shortLabel}, ${fmtDate(t)}`}
                      aria-pressed={sel}
                      onClick={() => goBp(i)}
                      style={{ borderRadius: "50%" }}
                      className={`grid h-8 w-8 shrink-0 place-items-center border-2 border-ice font-mono text-xs font-semibold ${sel ? "bg-ice text-card" : "bg-card text-ice"}`}
                    >
                      {i + 1}
                    </button>
                    {showLabel && (
                      <span className="whitespace-nowrap bg-card px-1 text-xs text-foreground">
                        {bp.shortLabel}
                      </span>
                    )}
                  </div>
                );
              })}
            </div>
            <svg
              width={width}
              height={MAIN_H + AXIS_H + SIG_H + OV_H + 16}
              className="block overflow-visible"
              aria-hidden="true"
            >
              <defs>
                <clipPath id="bt-clip-main">
                  <rect width={w} height={MAIN_H} />
                </clipPath>
                <clipPath id="bt-clip-sig">
                  <rect width={w} height={SIG_H} />
                </clipPath>
              </defs>
              <g transform={`translate(${M.l},0)`}>
                <g clipPath="url(#bt-clip-main)">
                  {regimes.map((r, i) => {
                    const a = Math.max(0, x(toMs(r.from)));
                    const b = Math.min(w, x(toMs(r.to)));
                    return (
                      <g key={r.label}>
                        <rect
                          x={a}
                          width={Math.max(0, b - a)}
                          height={MAIN_H}
                          fill="var(--foreground)"
                          opacity={i % 2 ? 0.08 : 0.04}
                        />
                        {b - a > 70 && (
                          <text
                            x={a + 6}
                            y={12}
                            fill="var(--muted-foreground)"
                            fontSize={10}
                            className="uppercase tracking-widest"
                          >
                            {r.label}
                          </text>
                        )}
                      </g>
                    );
                  })}
                </g>
                <g
                  ref={yAxisRef}
                  className="text-muted-foreground [&_.domain]:hidden [&_line]:opacity-20"
                  fontSize={10}
                />
                <g clipPath="url(#bt-clip-main)">
                  {fires.map((f) => (
                    <g key={f.stage}>
                      <line
                        x1={x(toMs(f.date))}
                        x2={x(toMs(f.date))}
                        y1={0}
                        y2={MAIN_H}
                        stroke="var(--corridor-ice)"
                        strokeDasharray="5 4"
                        strokeWidth={1.5}
                      />
                      <text
                        x={x(toMs(f.date)) + 4}
                        y={MAIN_H - 10}
                        fill="var(--corridor-ice)"
                        fontSize={10}
                      >
                        {stageLabel(f.stage)} trigger
                      </text>
                    </g>
                  ))}
                  {breakingPoints.map((bp, i) => (
                    <line
                      key={bp.id}
                      x1={x(toMs(bp.date))}
                      x2={x(toMs(bp.date))}
                      y1={0}
                      y2={MAIN_H}
                      stroke="var(--corridor-ice)"
                      strokeWidth={selected === i ? 3 : 1.5}
                    />
                  ))}
                  <path
                    d={pricePath}
                    fill="none"
                    stroke="var(--foreground)"
                    strokeWidth={2}
                    strokeDasharray="6 4"
                  />
                  {priceSeries.map((p) => (
                    <circle
                      key={p.date}
                      cx={x(toMs(p.date))}
                      cy={yPrice(p.value)}
                      r={4}
                      fill="var(--card)"
                      stroke="var(--foreground)"
                      strokeWidth={2}
                    />
                  ))}
                  <line
                    x1={cx}
                    x2={cx}
                    y1={0}
                    y2={MAIN_H}
                    stroke="var(--foreground)"
                    strokeWidth={1}
                  />
                  <g transform={`translate(${Math.min(Math.max(cx, 44), w - 44)},34)`}>
                    <rect
                      x={-44}
                      y={-10}
                      width={88}
                      height={18}
                      fill="var(--card)"
                      stroke="var(--border)"
                    />
                    <text
                      textAnchor="middle"
                      y={3}
                      fill="var(--foreground)"
                      fontSize={10}
                      fontFamily="var(--font-mono)"
                    >
                      {fmtDate(cursor)}
                    </text>
                  </g>
                </g>
                <rect
                  ref={zoomRectRef}
                  width={w}
                  height={MAIN_H}
                  fill="transparent"
                  style={{ cursor: "grab", touchAction: "pan-y" }}
                  onPointerMove={onPointerMove}
                />
                <g
                  ref={xAxisRef}
                  transform={`translate(0,${MAIN_H})`}
                  className="text-muted-foreground"
                  fontSize={10}
                />
                <g transform={`translate(0,${MAIN_H + AXIS_H})`}>
                  <g clipPath="url(#bt-clip-sig)">
                    <line x1={0} x2={w} y1={SIG_H / 2} y2={SIG_H / 2} stroke="var(--border)" />
                    {list.map((s, i) => {
                      const t = toMs(s.date);
                      const h = s.confidence === "High" ? 18 : 9;
                      const up = s.direction === "Risk-up";
                      return (
                        <line
                          key={i}
                          x1={x(t)}
                          x2={x(t)}
                          y1={SIG_H / 2}
                          y2={SIG_H / 2 + (up ? -h : h)}
                          stroke={up ? "var(--status-red)" : "var(--corridor-ice)"}
                          strokeWidth={2}
                        />
                      );
                    })}
                    {breakingPoints.map((bp, i) => (
                      <line
                        key={bp.id}
                        x1={x(toMs(bp.date))}
                        x2={x(toMs(bp.date))}
                        y1={0}
                        y2={SIG_H}
                        stroke="var(--corridor-ice)"
                        strokeWidth={selected === i ? 3 : 1.5}
                        opacity={0.6}
                      />
                    ))}
                    <line x1={cx} x2={cx} y1={0} y2={SIG_H} stroke="var(--foreground)" />
                  </g>
                  <text x={-6} y={12} textAnchor="end" fill="var(--muted-foreground)" fontSize={9}>
                    up
                  </text>
                  <text
                    x={-6}
                    y={SIG_H - 4}
                    textAnchor="end"
                    fill="var(--muted-foreground)"
                    fontSize={9}
                  >
                    down
                  </text>
                </g>
                <g transform={`translate(0,${MAIN_H + AXIS_H + SIG_H + 12})`}>
                  <rect width={w} height={OV_H} fill="var(--background)" />
                  {breakingPoints.map((bp) => (
                    <line
                      key={bp.id}
                      x1={baseX(toMs(bp.date))}
                      x2={baseX(toMs(bp.date))}
                      y1={0}
                      y2={OV_H}
                      stroke="var(--corridor-ice)"
                      opacity={0.7}
                    />
                  ))}
                  <path
                    d={ovPath}
                    fill="none"
                    stroke="var(--foreground)"
                    strokeWidth={1.5}
                    strokeDasharray="4 3"
                  />
                  <g
                    ref={brushRef}
                    className="[&_.selection]:fill-[var(--corridor-ice)] [&_.selection]:opacity-25 [&_.selection]:stroke-[var(--corridor-ice)]"
                  />
                </g>
              </g>
            </svg>
          </>
        )}
        {w <= 0 && <div style={{ height: MAIN_H + AXIS_H + SIG_H + OV_H + 52 }} />}
      </div>

      <label className="mt-3 block text-xs text-muted-foreground" htmlFor="bt-cursor">
        Cursor date
      </label>
      <input
        id="bt-cursor"
        type="range"
        min={0}
        max={sliderDays}
        step={1}
        value={Math.round((cursor - FULL[0]) / DAY)}
        aria-valuetext={fmtDate(cursor)}
        onChange={(e) => {
          setSelected(null);
          moveCursor(FULL[0] + Number(e.target.value) * DAY);
        }}
        className="mt-1 w-full accent-[var(--corridor-ice)]"
      />

      <ul
        className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-xs text-muted-foreground"
        aria-label="Chart legend"
      >
        <li className="flex items-center gap-1.5">
          <span className="inline-block h-3 w-4 bg-foreground/10" aria-hidden="true" />
          Regime bands (Exports open, Export suspension, Quota exports)
        </li>
        <li className="flex items-center gap-1.5">
          <span className="inline-block h-3 w-0.5 bg-status-red" aria-hidden="true" />
          Risk-up signal (above line; taller = high confidence)
        </li>
        <li className="flex items-center gap-1.5">
          <span className="inline-block h-3 w-0.5 bg-ice" aria-hidden="true" />
          Risk-down signal (below line)
        </li>
        <li className="flex items-center gap-1.5">
          <span
            style={{ borderRadius: "50%" }}
            className="inline-grid h-4 w-4 place-items-center border border-ice text-[9px] text-ice"
            aria-hidden="true"
          >
            n
          </span>
          Breaking point
        </li>
        <li className="flex items-center gap-1.5">
          <span
            className="inline-block h-0 w-4 border-t border-dashed border-ice"
            aria-hidden="true"
          />
          Trigger would have fired
        </li>
        <li className="flex items-center gap-1.5">
          <span
            className="inline-block h-0 w-4 border-t-2 border-dashed border-foreground"
            aria-hidden="true"
          />
          Price ($/t)
        </li>
      </ul>
      <p className="mt-2 text-xs text-muted-foreground">
        Price source: Quoted points from case signals; prices between them are interpolated.
      </p>

      <div aria-live="polite" className="mt-5 grid gap-4 min-[560px]:grid-cols-2">
        <section className="min-w-0 border border-border p-4">
          <h3 className="font-mono text-xs uppercase tracking-widest text-muted-foreground">
            At the cursor
          </h3>
          <p className="mt-2 font-display text-lg">{fmtDate(cursor)}</p>
          <p className="text-sm text-muted-foreground">
            {regimeAt(cursor) ?? "Outside regime data"}
          </p>
          <p className="mt-1 text-sm">
            {price.value === null ? (
              <span className="text-muted-foreground">Price: outside quoted range</span>
            ) : (
              <>
                Price: {fmtPrice(price.value)}
                {price.kind === "est" && <span className="text-muted-foreground"> est.</span>}
              </>
            )}
          </p>
          <ul className="mt-3 space-y-2">
            {near.slice(0, 4).map((s, i) => (
              <SignalLine key={i} s={s} />
            ))}
          </ul>
          {near.length === 0 && (
            <p className="mt-3 text-sm text-muted-foreground">No signals within ±3 days.</p>
          )}
          {near.length > 4 && (
            <p className="mt-2 text-xs text-muted-foreground">+{near.length - 4} more</p>
          )}
        </section>
        <section className="min-w-0 border border-border p-4">
          {shownBp && stats ? (
            <>
              <h3 className="font-mono text-xs uppercase tracking-widest text-muted-foreground">
                Breaking point {shownIdx + 1} of {breakingPoints.length}
              </h3>
              <p className="mt-2 font-display text-lg">{fmtDate(toMs(shownBp.date))}</p>
              {selected === null && (
                <p className="text-xs text-muted-foreground">
                  {daysBetween(shownBp.date, toIso(cursor))} days since
                </p>
              )}
              <p className="mt-1 text-sm">{stats.signal?.title ?? shownBp.shortLabel}</p>
              {stats.signal && (
                <a
                  href={stats.signal.source_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-xs text-ice underline"
                >
                  Open source
                </a>
              )}
              <dl className="mt-3 grid grid-cols-3 gap-2 text-sm">
                <div>
                  <dt className="text-xs text-muted-foreground">Risk-up, 30 days before</dt>
                  <dd className="font-mono">
                    {stats.riskUp}{" "}
                    <span className="text-xs text-muted-foreground">({stats.highRiskUp} high)</span>
                  </dd>
                </div>
                <div>
                  <dt className="text-xs text-muted-foreground">Price at event</dt>
                  <dd className="font-mono">
                    {stats.price === null ? (
                      <span className="text-muted-foreground">n/a</span>
                    ) : (
                      <>
                        {fmtPrice(stats.price)}{" "}
                        <span className="text-xs text-muted-foreground">est.</span>
                      </>
                    )}
                  </dd>
                </div>
                <div>
                  <dt className="text-xs text-muted-foreground">Change 90 days later</dt>
                  <dd className="font-mono">
                    {stats.change90 === null ? (
                      <span className="text-muted-foreground">n/a</span>
                    ) : (
                      <>
                        {stats.change90 > 0 ? "+" : ""}
                        {stats.change90}%{" "}
                        <span className="text-xs text-muted-foreground">est.</span>
                      </>
                    )}
                  </dd>
                </div>
              </dl>
              <h4 className="mt-4 text-xs font-semibold">The warning signs</h4>
              {stats.warnings.length === 0 ? (
                <p className="mt-1 text-sm text-muted-foreground">
                  No high-confidence risk-up signals in the 30 days before.
                </p>
              ) : (
                <ul className="mt-2 space-y-2">
                  {stats.warnings.map((s, i) => (
                    <SignalLine key={i} s={s} />
                  ))}
                </ul>
              )}
            </>
          ) : (
            <p className="text-sm text-muted-foreground">
              No breaking point before the cursor yet.
            </p>
          )}
        </section>
      </div>

      <p className="mt-6 text-sm font-medium text-foreground">{leadSummary(rows)}</p>
      <div className="mt-3 max-w-full overflow-x-auto">
        <Table className="min-w-[720px]">
          <TableHeader>
            <TableRow>
              <TableHead>Event</TableHead>
              <TableHead>Date</TableHead>
              <TableHead>First risk-up warning (60 days before)</TableHead>
              <TableHead>Lead time</TableHead>
              <TableHead>Price change 90 days after</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {rows.map((r) => {
              const isSel =
                r.kind === "breaking" && selected !== null && breakingPoints[selected]?.id === r.id;
              const pick = () => {
                if (r.kind === "breaking") goBp(breakingPoints.findIndex((b) => b.id === r.id));
                else {
                  const t = toMs(r.date);
                  setSelected(null);
                  setCursor(t);
                  applyDomain([t - 60 * DAY, t + 30 * DAY], true);
                }
              };
              return (
                <TableRow
                  key={r.id}
                  tabIndex={0}
                  aria-selected={isSel}
                  onClick={pick}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") {
                      e.preventDefault();
                      pick();
                    }
                  }}
                  className={`cursor-pointer ${isSel ? "bg-primary" : ""}`}
                >
                  <TableCell>{r.label}</TableCell>
                  <TableCell className="font-mono text-xs">{r.date}</TableCell>
                  <TableCell className="whitespace-normal text-xs">
                    {r.firstWarning ? (
                      <>
                        {r.firstWarning.date} · {r.firstWarning.title}
                      </>
                    ) : (
                      <span className="text-muted-foreground">None</span>
                    )}
                  </TableCell>
                  <TableCell>
                    {r.leadDays === null ? (
                      <span className="text-muted-foreground">No early warning</span>
                    ) : (
                      `${r.leadDays} days`
                    )}
                  </TableCell>
                  <TableCell className="font-mono text-xs">
                    {r.change90 === null ? (
                      <span className="text-muted-foreground">n/a</span>
                    ) : (
                      `${r.change90 > 0 ? "+" : ""}${r.change90}% est.`
                    )}
                  </TableCell>
                </TableRow>
              );
            })}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}
