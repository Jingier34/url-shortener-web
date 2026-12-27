import { act, render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { fetchStats, type LinkStats } from "../api";
import StatsPanel from "./StatsPanel";

vi.mock("../api", async (importOriginal) => {
  const actual = await importOriginal<typeof import("../api")>();
  return { ...actual, fetchStats: vi.fn() };
});

const mockedFetchStats = vi.mocked(fetchStats);

beforeEach(() => {
  mockedFetchStats.mockReset();
});

function makeStats(code: string, overrides: Partial<LinkStats> = {}): LinkStats {
  return {
    short_code: code,
    original_url: `https://example.com/${code}`,
    created_at: "2026-12-01T10:00:00",
    clicks: 3,
    expires_at: null,
    daily_clicks: { "2026-12-25": 1, "2026-12-26": 2 },
    ...overrides,
  };
}

// A promise the test resolves by hand, to control the order in which responses arrive
function deferred<T>() {
  let resolve!: (value: T) => void;
  const promise = new Promise<T>((done) => {
    resolve = done;
  });
  return { promise, resolve };
}

describe("StatsPanel", () => {
  it("shows the totals and a bar for each day", async () => {
    mockedFetchStats.mockResolvedValue(makeStats("abc123"));
    render(<StatsPanel code="abc123" />);

    expect(await screen.findByRole("heading", { name: "Stats for abc123" })).toBeInTheDocument();
    expect(screen.getByText(/3 total clicks/)).toBeInTheDocument();
    expect(screen.getByText("2026-12-25")).toBeInTheDocument();
    expect(screen.getByText("2026-12-26")).toBeInTheDocument();
    // Every click is in the daily history, so there is nothing to explain
    expect(screen.queryByText(/before daily tracking/)).not.toBeInTheDocument();
  });

  it("explains clicks that happened before daily tracking", async () => {
    mockedFetchStats.mockResolvedValue(makeStats("old", { clicks: 4, daily_clicks: { "2026-12-26": 1 } }));
    render(<StatsPanel code="old" />);

    expect(await screen.findByText(/before daily tracking/)).toBeInTheDocument();
  });

  it("ignores a response for a link that is no longer selected", async () => {
    const first = deferred<LinkStats>();
    const second = deferred<LinkStats>();
    mockedFetchStats.mockImplementation((code) => (code === "first" ? first.promise : second.promise));

    const { rerender } = render(<StatsPanel code="first" />);
    rerender(<StatsPanel code="second" />);

    // The newer request finishes first, and the older one arrives late
    await act(async () => {
      second.resolve(makeStats("second"));
    });
    await act(async () => {
      first.resolve(makeStats("first"));
    });

    expect(screen.getByRole("heading", { name: "Stats for second" })).toBeInTheDocument();
    expect(screen.queryByRole("heading", { name: "Stats for first" })).not.toBeInTheDocument();
  });
});