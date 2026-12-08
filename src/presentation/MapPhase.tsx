import { lazy, Suspense, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { ClientOnly } from "@tanstack/react-router";
import { dashboardAt, playbackAt, pulsesEnd } from "./mapPlayback";
import "./live-map.css";

const DemoWorldMap = lazy(() => import("./DemoWorldMap"));

/** Full-screen, deterministic, run-once finale. Calls onDone after the closing pause. */
export function MapPhase({
  onDone = () => {},
  fading = false,
}: {
  onDone?: () => void;
  fading?: boolean;
}) {
  const [elapsed, setElapsed] = useState(0);
  const [ready, setReady] = useState(false);
  const [mounted, setMounted] = useState(false);
  const doneRef = useRef(false);
  const state = playbackAt(elapsed);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (!ready || state.dashboard) return undefined;
    const timer = window.setInterval(
      () => setElapsed((value) => Math.min(dashboardAt, value + 100)),
      100,
    );
    return () => window.clearInterval(timer);
  }, [ready, state.dashboard]);

  useEffect(() => {
    if (state.dashboard && !doneRef.current) {
      doneRef.current = true;
      onDone();
    }
  }, [state.dashboard, onDone]);

  const animating = elapsed < pulsesEnd;
  const overlay = (
    <section
      className={`finale-canvas${fading ? " finale-fading" : ""}`}
      aria-label="Mapping the case"
      role="status"
    >
      <h2 className="finale-title">Mapping the case</h2>
      <div className="finale-map">
        <ClientOnly fallback={<div className="finale-loading" />}>
          <Suspense fallback={<div className="finale-loading" />}>
            <DemoWorldMap elapsed={elapsed} onReady={() => setReady(true)} />
          </Suspense>
        </ClientOnly>
      </div>
      <div className="finale-pools">
        <span className="pool-drc">
          <i />
          DRC hydroxide
        </span>
        <span className="pool-indonesian">
          <i />
          Indonesian MHP
        </span>
        <span className="pool-recycled">
          <i />
          Recycled units
        </span>
      </div>
      {animating && (
        <button type="button" className="finale-skip" onClick={() => setElapsed(pulsesEnd)}>
          Skip
        </button>
      )}
    </section>
  );
  return mounted ? createPortal(overlay, document.body) : null;
}
