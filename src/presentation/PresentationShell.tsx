import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import { ArrowRight, Check, LoaderCircle, RotateCcw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { MapPhase } from "./MapPhase";
import "./presentation.css";

const families = [
  { name: "Political", color: "text-family-political" },
  { name: "Societal", color: "text-family-societal" },
  { name: "In-Country", color: "text-family-incountry" },
  { name: "Out-of-Country", color: "text-family-outcountry" },
];
const channels = ["Policy/Quota", "Cost", "Logistics", "Compliance"];
const nodes = ["Mine", "Corridor", "Refiner", "Plant"];
const upcomingCases = ["Lithium", "Rare earths", "Nickel"];

const analystPrompt =
  "We are a downstream buyer of cobalt chemicals. Since the DRC introduced the ARECOMS export quota regime (96,600 t/year cap for 2026-2027), we need to know where we buy and where we go: map the chain from mine to plant, flag the highest-risk signals of the last twelve months, tell us which corridors and refiners are most exposed, and show us which scenario we are drifting toward, quota tightening, quota stability with Indonesian recovery, or escalation, with the triggers we should watch and the chain moves we should make now.";
const analysisSteps = [
  "Reading the 92-signal frozen corpus",
  "Mapping actors, corridors and pools",
  "Ranking chain nodes by risk concentration",
  "Weighing the three scenario triggers",
  "Opening the live case dashboard",
];

export function AnalystWindow({
  onMapDone = () => {},
  fading = false,
}: { onMapDone?: () => void; fading?: boolean } = {}) {
  const windowRef = useRef<HTMLDivElement>(null);
  const [phase, setPhase] = useState<
    "waiting" | "greeting" | "typing" | "ready" | "running" | "map"
  >("waiting");
  const [characters, setCharacters] = useState(0);
  const [completed, setCompleted] = useState(0);

  useEffect(() => {
    const element = windowRef.current;
    if (!element) return;
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setPhase("greeting");
          observer.disconnect();
        }
      },
      { threshold: 0.15 },
    );
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (phase === "greeting") {
      const timer = window.setTimeout(() => setPhase("typing"), 600);
      return () => window.clearTimeout(timer);
    }
    if (phase === "typing") {
      const timer = window.setTimeout(() => {
        const next = characters + 1;
        setCharacters(next);
        if (next >= analystPrompt.length) setPhase("ready");
      }, 32);
      return () => window.clearTimeout(timer);
    }
    if (phase === "running") {
      const timer = window.setTimeout(() => {
        const next = completed + 1;
        setCompleted(next);
        if (next >= analysisSteps.length) setPhase("map");
      }, 1200);
      return () => window.clearTimeout(timer);
    }
    return undefined;
  }, [phase, characters, completed]);

  const skip = () => {
    if (phase === "greeting" || phase === "typing") {
      setCharacters(analystPrompt.length);
      setPhase("ready");
    } else if (phase === "running") {
      setCompleted(analysisSteps.length);
      setPhase("map");
    }
  };

  return (
    <div
      ref={windowRef}
      id="analyst-window"
      className="analyst-window scroll-mt-6"
      role="group"
      aria-label="Signal Compass — Analyst"
      tabIndex={0}
      onClick={skip}
      onKeyDown={(event) => {
        if (event.target === event.currentTarget && (event.key === "Enter" || event.key === " ")) {
          event.preventDefault();
          skip();
        }
      }}
    >
      <div className="analyst-topbar">
        <div className="analyst-dots" aria-hidden="true">
          <span />
          <span />
          <span />
        </div>
        <span>Signal Compass — Analyst</span>
      </div>
      <div className="analyst-body">
        {phase !== "waiting" && (
          <div className="analyst-assistant">
            Where we buy and where we go, oh captain, oh captain?
          </div>
        )}
        {(phase === "typing" || phase === "ready") && (
          <div className="analyst-input">
            <p className="analyst-message">
              {analystPrompt.slice(0, characters)}
              {phase === "typing" && (
                <span className="analyst-cursor" aria-hidden="true">
                  ▍
                </span>
              )}
            </p>
            {phase === "ready" && (
              <Button
                onClick={(event) => {
                  event.stopPropagation();
                  setPhase("running");
                }}
                className="bg-brand-cobalt text-primary-foreground hover:bg-brand-cobalt/90"
              >
                Run analysis <ArrowRight aria-hidden="true" />
              </Button>
            )}
          </div>
        )}
        {(phase === "running" || phase === "map") && (
          <ol className="analyst-checklist" aria-label="Analysis progress" aria-live="polite">
            {analysisSteps.map((step, index) => (
              <li
                key={step}
                aria-label={`${step}: ${index < completed ? "complete" : index === completed ? "in progress" : "pending"}`}
              >
                {index < completed ? (
                  <Check className="analyst-check" aria-hidden="true" />
                ) : index === completed ? (
                  <LoaderCircle className="analyst-spinner" aria-hidden="true" />
                ) : (
                  <span className="analyst-pending" aria-hidden="true" />
                )}
                <span>{step}</span>
              </li>
            ))}
          </ol>
        )}
        {phase === "map" && <MapPhase onDone={onMapDone} fading={fading} />}
      </div>
    </div>
  );
}

export function PresentationShell({ dashboard }: { dashboard?: ReactNode } = {}) {
  const [demoKey, setDemoKey] = useState(0);
  const [finale, setFinale] = useState<"demo" | "morph" | "done">("demo");
  const [entering, setEntering] = useState(false);
  const onMapDone = useCallback(() => {
    window.scrollTo({ top: 0, behavior: "instant" });
    setFinale("morph");
    setEntering(true);
  }, []);
  useEffect(() => {
    if (finale !== "morph") return undefined;
    const fade = window.setTimeout(() => setFinale("done"), 900);
    const settle = window.setTimeout(() => setEntering(false), 1450);
    return () => {
      window.clearTimeout(fade);
      window.clearTimeout(settle);
    };
  }, [finale]);
  const replay = () => {
    setEntering(false);
    setFinale("demo");
    setDemoKey((value) => value + 1);
  };
  useEffect(() => {
    if (demoKey > 0)
      document
        .getElementById("analyst-window")
        ?.scrollIntoView({ behavior: "instant", block: "start" });
  }, [demoKey]);
  const runDemo = () => {
    document.getElementById("analyst-window")?.scrollIntoView({
      behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches
        ? "instant"
        : "smooth",
      block: "start",
    });
  };

  return (
    <>
      {finale !== "demo" && (
        <div className={entering ? "entered-from-demo" : undefined}>{dashboard}</div>
      )}
      {finale === "done" && (
        <Button variant="outline" size="sm" className="replay-demo" onClick={replay}>
          <RotateCcw aria-hidden="true" />
          Replay demo
        </Button>
      )}
      {finale !== "done" && (
        <div className="corridor-presentation" hidden={finale === "morph"}>
          <header className="presentation-header">
            <div className="presentation-width">
              <img
                src="/corridor-logo.svg"
                alt="CORRIDOR"
                className="presentation-wordmark h-9 w-auto"
              />
            </div>
          </header>
          <main>
            <section className="presentation-hero presentation-width">
              <h1>
                From raw signals to chain decisions: an early-warning layer for critical-input value
                chains.
              </h1>
              <Button
                size="lg"
                onClick={runDemo}
                className="mt-8 bg-brand-cobalt text-primary-foreground hover:bg-brand-cobalt/90"
              >
                Run the demo <ArrowRight aria-hidden="true" />
              </Button>
            </section>
            <section className="presentation-section" aria-labelledby="ontology-heading">
              <div className="presentation-width">
                <h2 id="ontology-heading">Ontology</h2>
                <div className="ontology-flow">
                  <div className="ontology-step">
                    <h3>Signal</h3>
                    <p>An observed event</p>
                    <p>Direction: Risk-up or Risk-down</p>
                    <p>Confidence: High, Medium or Estimate</p>
                  </div>
                  <ArrowRight className="ontology-arrow" aria-hidden="true" />
                  <div className="ontology-step">
                    <h3>Family and Channel</h3>
                  </div>
                  <ArrowRight className="ontology-arrow" aria-hidden="true" />
                  <div className="ontology-step">
                    <h3>Node</h3>
                    <p>Mine → Corridor → Refiner → Plant</p>
                  </div>
                  <ArrowRight className="ontology-arrow" aria-hidden="true" />
                  <div className="ontology-step">
                    <h3>Six KPIs</h3>
                  </div>
                  <ArrowRight className="ontology-arrow" aria-hidden="true" />
                  <div className="ontology-step">
                    <h3>Scenario</h3>
                    <p>Observable trigger</p>
                    <ArrowRight className="my-2 size-4 text-muted-foreground" aria-hidden="true" />
                    <p>Recommended chain move</p>
                  </div>
                </div>
              </div>
            </section>
            <section className="presentation-section" aria-labelledby="taxonomy-heading">
              <div className="presentation-width">
                <h2 id="taxonomy-heading">Taxonomy</h2>
                <div className="taxonomy-grid">
                  <div className="taxonomy-column">
                    <h3>Families</h3>
                    <ul>
                      {families.map((family) => (
                        <li key={family.name} className={family.color}>
                          {family.name}
                        </li>
                      ))}
                    </ul>
                  </div>
                  <div className="taxonomy-column">
                    <h3>Channels</h3>
                    <ul>
                      {channels.map((channel) => (
                        <li key={channel}>{channel}</li>
                      ))}
                    </ul>
                  </div>
                  <div className="taxonomy-column">
                    <h3>Nodes</h3>
                    <ul>
                      {nodes.map((node) => (
                        <li key={node}>{node}</li>
                      ))}
                    </ul>
                  </div>
                  <div className="taxonomy-column">
                    <h3>Metadata</h3>
                    <ul>
                      <li>Direction (Risk-up, Risk-down)</li>
                      <li>Confidence (High, Medium, Estimate)</li>
                      <li>KPI status light (green, yellow, red)</li>
                    </ul>
                  </div>
                </div>
              </div>
            </section>
            <section className="presentation-section" aria-labelledby="case-library-heading">
              <div className="presentation-width">
                <h2 id="case-library-heading">Case library</h2>
                <div className="case-grid">
                  <article className="case-card live-case">
                    <Badge variant="outline" className="border-brand-cobalt text-brand-cobalt">
                      Live case
                    </Badge>
                    <h3>Cobalt — DRC quota regime</h3>
                    <p>92 signals, data as of 29 January 2026</p>
                  </article>
                  {upcomingCases.map((name) => (
                    <article className="case-card" key={name}>
                      <Badge variant="outline" className="text-muted-foreground">
                        Coming soon
                      </Badge>
                      <h3>{name}</h3>
                    </article>
                  ))}
                </div>
                <p className="mt-6 text-sm leading-relaxed text-muted-foreground">
                  Only the cobalt case is live in this prototype; the same method applies to any
                  critical input.
                </p>
                <AnalystWindow key={demoKey} onMapDone={onMapDone} fading={finale === "morph"} />
              </div>
            </section>
          </main>
        </div>
      )}
    </>
  );
}
