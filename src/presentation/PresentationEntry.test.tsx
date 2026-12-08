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
  it("renders the dashboard for exactly #dashboard", () => {
    window.history.replaceState(null, "", "/#dashboard");
    render(
      <PresentationEntry>
        <div data-testid="dashboard" />
      </PresentationEntry>,
    );
    expect(screen.queryByTestId("dashboard")).not.toBeNull();
    expect(screen.queryByTestId("presentation")).toBeNull();
  });

  it("renders the presentation for other hashes and no hash", () => {
    for (const hash of ["", "#Dashboard", "#dashboard-extra", "#analyst-window", "#Signals"]) {
      window.history.replaceState(null, "", `/${hash}`);
      render(
        <PresentationEntry>
          <div data-testid="dashboard" />
        </PresentationEntry>,
      );
      expect(screen.queryByTestId("presentation")).not.toBeNull();
      expect(screen.queryByTestId("dashboard")).toBeNull();
      cleanup();
    }
  });

  it("switches both ways when the hash changes", () => {
    render(
      <PresentationEntry>
        <div data-testid="dashboard" />
      </PresentationEntry>,
    );
    act(() => {
      window.history.replaceState(null, "", "/#dashboard");
      window.dispatchEvent(new HashChangeEvent("hashchange"));
    });
    expect(screen.queryByTestId("dashboard")).not.toBeNull();
    act(() => {
      window.history.replaceState(null, "", "/");
      window.dispatchEvent(new HashChangeEvent("hashchange"));
    });
    expect(screen.queryByTestId("presentation")).not.toBeNull();
    expect(screen.queryByTestId("dashboard")).toBeNull();
  });
});
