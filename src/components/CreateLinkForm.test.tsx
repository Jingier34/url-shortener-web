import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { ApiError, createLink } from "../api";
import CreateLinkForm from "./CreateLinkForm";

// Replace createLink with a fake, keeping everything else in the module real
vi.mock("../api", async (importOriginal) => {
  const actual = await importOriginal<typeof import("../api")>();
  return { ...actual, createLink: vi.fn() };
});

const mockedCreateLink = vi.mocked(createLink);

beforeEach(() => {
  mockedCreateLink.mockReset();
});

const urlInput = () => screen.getByPlaceholderText("https://example.com/a/very/long/link");
const codeInput = () => screen.getByPlaceholderText("Custom code (optional)");
const daysInput = () => screen.getByPlaceholderText("Expires in days, 1-365 (optional)");

describe("CreateLinkForm", () => {
  it("creates a link, shows it, and clears the form", async () => {
    mockedCreateLink.mockResolvedValue({
      short_code: "abc123",
      short_url: "http://127.0.0.1:8000/abc123",
      expires_at: null,
    });
    const onCreated = vi.fn();
    const user = userEvent.setup();
    render(<CreateLinkForm onCreated={onCreated} />);

    await user.type(urlInput(), "https://www.wikipedia.org");
    await user.click(screen.getByRole("button", { name: "Shorten" }));

    expect(await screen.findByRole("link", { name: "http://127.0.0.1:8000/abc123" })).toBeInTheDocument();
    expect(onCreated).toHaveBeenCalledTimes(1);
    expect(urlInput()).toHaveValue("");
  });

  it("passes the optional custom code and expiration", async () => {
    mockedCreateLink.mockResolvedValue({
      short_code: "my-code",
      short_url: "http://127.0.0.1:8000/my-code",
      expires_at: "2027-01-03T10:00:00",
    });
    const user = userEvent.setup();
    render(<CreateLinkForm onCreated={vi.fn()} />);

    await user.type(urlInput(), "https://example.com");
    await user.type(codeInput(), "my-code");
    await user.type(daysInput(), "7");
    await user.click(screen.getByRole("button", { name: "Shorten" }));

    expect(mockedCreateLink).toHaveBeenCalledWith({
      url: "https://example.com",
      customCode: "my-code",
      expiresInDays: 7,
    });
  });

  it("shows the backend's error and keeps what the user typed", async () => {
    mockedCreateLink.mockRejectedValue(new ApiError(409, "This code is already taken"));
    const onCreated = vi.fn();
    const user = userEvent.setup();
    render(<CreateLinkForm onCreated={onCreated} />);

    await user.type(urlInput(), "https://example.com");
    await user.type(codeInput(), "my-github");
    await user.click(screen.getByRole("button", { name: "Shorten" }));

    expect(await screen.findByText("This code is already taken")).toBeInTheDocument();
    expect(onCreated).not.toHaveBeenCalled();
    expect(urlInput()).toHaveValue("https://example.com");
    expect(codeInput()).toHaveValue("my-github");
  });
});
