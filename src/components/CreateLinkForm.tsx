import { useState, type FormEvent } from "react";
import { createLink, type CreatedLink } from "../api";

interface CreateLinkFormProps {
  onCreated: () => void;
}

export default function CreateLinkForm({ onCreated }: CreateLinkFormProps) {
  const [url, setUrl] = useState("");
  const [customCode, setCustomCode] = useState("");
  const [expiresInDays, setExpiresInDays] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [created, setCreated] = useState<CreatedLink | null>(null);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setCreated(null);
    setSubmitting(true);
    try {
      const result = await createLink({
        url: url.trim(),
        customCode: customCode.trim() || undefined,
        expiresInDays: expiresInDays ? Number(expiresInDays) : undefined,
      });
      setCreated(result);
      setUrl("");
      setCustomCode("");
      setExpiresInDays("");
      onCreated();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form className="create-form" onSubmit={handleSubmit}>
      <h2>Shorten a URL</h2>
      <input
        type="url"
        required
        placeholder="https://example.com/a/very/long/link"
        value={url}
        onChange={(event) => setUrl(event.target.value)}
      />
      <input
        type="text"
        placeholder="Custom code (optional)"
        value={customCode}
        onChange={(event) => setCustomCode(event.target.value)}
      />
      <input
        type="number"
        min={1}
        max={365}
        placeholder="Expires in days, 1-365 (optional)"
        value={expiresInDays}
        onChange={(event) => setExpiresInDays(event.target.value)}
      />
      <button type="submit" disabled={submitting}>
        {submitting ? "Shortening..." : "Shorten"}
      </button>
      {error && <p className="error">{error}</p>}
      {created && (
        <p className="success">
          Short link:{" "}
          <a href={created.short_url} target="_blank" rel="noreferrer">
            {created.short_url}
          </a>
        </p>
      )}
    </form>
  );
}