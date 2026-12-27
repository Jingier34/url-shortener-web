import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import type { Link } from "../api";
import LinkTable from "./LinkTable";

const LINK: Link = {
  short_code: "abc123",
  original_url: "https://example.com/a/long/path",
  created_at: "2026-12-01T10:00:00",
  clicks: 5,
  expires_at: null,
};

describe("LinkTable", () => {
  it("shows a message when there are no links", () => {
    render(<LinkTable links={[]} selectedCode={null} onSelect={vi.fn()} onDelete={vi.fn()} />);

    expect(screen.getByText("No links yet.")).toBeInTheDocument();
  });

  it("shows each link's details", () => {
    render(<LinkTable links={[LINK]} selectedCode={null} onSelect={vi.fn()} onDelete={vi.fn()} />);

    expect(screen.getByRole("link", { name: "abc123" })).toHaveAttribute("href", "http://127.0.0.1:8000/abc123");
    expect(screen.getByText("https://example.com/a/long/path")).toBeInTheDocument();
    expect(screen.getByText("Never")).toBeInTheDocument();
  });

  it("reports which link's buttons were clicked", async () => {
    const onSelect = vi.fn();
    const onDelete = vi.fn();
    const user = userEvent.setup();
    render(<LinkTable links={[LINK]} selectedCode={null} onSelect={onSelect} onDelete={onDelete} />);

    await user.click(screen.getByRole("button", { name: "Stats" }));
    await user.click(screen.getByRole("button", { name: "Delete" }));

    expect(onSelect).toHaveBeenCalledWith("abc123");
    expect(onDelete).toHaveBeenCalledWith("abc123");
  });
});