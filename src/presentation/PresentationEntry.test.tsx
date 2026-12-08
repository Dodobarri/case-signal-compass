import { act, cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { PresentationEntry } from "./PresentationEntry";

vi.mock("./PresentationShell", () => ({
  PresentationShell: () => <div data-testid="presentation" />,
}));

afterEach(() => {
  cleanup();
  window.history.replaceState(null, "", "/");
});

describe("presentation entry selection", () => {
  it("renders the dashboard by default and for tab hashes", () => {
    for (const hash of ["", "#dashboard", "#signals", "#backtest", "#analyst-window", "#Signals"]) {
      window.history.replaceState(null, "", `/${hash}`);
      render(
        <PresentationEntry>
          <div data-testid="dashboard" />
        </PresentationEntry>,
      );
      expect(screen.queryByTestId("dashboard")).not.toBeNull();
      expect(screen.queryByTestId("presentation")).toBeNull();
      cleanup();
    }
  });

  it("renders the presentation only for exactly #demo", () => {
    for (const hash of ["#demo", "#Demo", "#demo-extra"]) {
      window.history.replaceState(null, "", `/${hash}`);
      render(
        <PresentationEntry>
          <div data-testid="dashboard" />
        </PresentationEntry>,
      );
      const expectedDemo = hash === "#demo";
      expect(screen.queryByTestId("presentation") !== null).toBe(expectedDemo);
      expect(screen.queryByTestId("dashboard") !== null).toBe(!expectedDemo);
      cleanup();
    }
  });

  it("switches both ways when the hash changes", () => {
    render(
      <PresentationEntry>
        <div data-testid="dashboard" />
      </PresentationEntry>,
    );
    expect(screen.queryByTestId("dashboard")).not.toBeNull();
    act(() => {
      window.history.replaceState(null, "", "/#demo");
      window.dispatchEvent(new HashChangeEvent("hashchange"));
    });
    expect(screen.queryByTestId("presentation")).not.toBeNull();
    expect(screen.queryByTestId("dashboard")).toBeNull();
    act(() => {
      window.history.replaceState(null, "", "/#signals");
      window.dispatchEvent(new HashChangeEvent("hashchange"));
    });
    expect(screen.queryByTestId("dashboard")).not.toBeNull();
    expect(screen.queryByTestId("presentation")).toBeNull();
  });
});
