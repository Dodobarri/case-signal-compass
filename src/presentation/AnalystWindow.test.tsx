import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { AnalystWindow } from "./PresentationShell";

vi.mock("./MapPhase", () => ({ MapPhase: () => <div role="status" /> }));

let enterViewport: () => void;

beforeEach(() => {
  vi.useFakeTimers();
  vi.stubGlobal(
    "IntersectionObserver",
    class {
      constructor(callback: IntersectionObserverCallback) {
        enterViewport = () =>
          callback(
            [{ isIntersecting: true } as IntersectionObserverEntry],
            this as unknown as IntersectionObserver,
          );
      }
      observe() {}
      disconnect() {}
      unobserve() {}
    },
  );
});

afterEach(() => {
  cleanup();
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

const startAnalysis = () => {
  act(() => enterViewport());
  fireEvent.click(screen.getByRole("group"));
  fireEvent.click(screen.getByRole("button", { name: "Run analysis" }));
};

describe("scripted analyst playback", () => {
  it("waits for viewport entry and types one character every 32 milliseconds before enabling Run", () => {
    render(<AnalystWindow />);
    act(() => vi.advanceTimersByTime(10000));
    expect(screen.queryByRole("button")).toBeNull();
    act(() => enterViewport());
    act(() => vi.advanceTimersByTime(600));
    const length =
      "We are a downstream buyer of cobalt chemicals. Since the DRC introduced the ARECOMS export quota regime (96,600 t/year cap for 2026-2027), we need to know where we buy and where we go: map the chain from mine to plant, flag the highest-risk signals of the last twelve months, tell us which corridors and refiners are most exposed, and show us which scenario we are drifting toward, quota tightening, quota stability with Indonesian recovery, or escalation, with the triggers we should watch and the chain moves we should make now."
        .length;
    for (let index = 0; index < length - 1; index += 1) {
      act(() => vi.advanceTimersByTime(32));
    }
    expect(screen.queryByRole("button")).toBeNull();
    act(() => vi.advanceTimersByTime(32));
    expect(screen.getByRole("button", { name: "Run analysis" }).hasAttribute("disabled")).toBe(
      false,
    );
  });

  it("checks five items at 1200 milliseconds each and enters the map phase after six seconds", () => {
    render(<AnalystWindow />);
    startAnalysis();
    for (let step = 1; step <= 5; step += 1) {
      act(() => vi.advanceTimersByTime(1199));
      expect(screen.queryAllByRole("listitem", { name: /: complete$/ })).toHaveLength(step - 1);
      act(() => vi.advanceTimersByTime(1));
      expect(screen.queryAllByRole("listitem", { name: /: complete$/ })).toHaveLength(step);
    }
    expect(screen.queryByRole("status")).not.toBeNull();
  });

  it("clicking completes typing immediately and skips running analysis to the map phase", () => {
    render(<AnalystWindow />);
    startAnalysis();
    expect(screen.queryByRole("status")).toBeNull();
    fireEvent.click(screen.getByRole("group"));
    expect(screen.getAllByRole("listitem", { name: /: complete$/ })).toHaveLength(5);
    expect(screen.queryByRole("status")).not.toBeNull();
    act(() => vi.advanceTimersByTime(12000));
    expect(screen.getAllByRole("listitem", { name: /: complete$/ })).toHaveLength(5);
  });
});
