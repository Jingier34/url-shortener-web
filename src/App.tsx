import { useCallback, useEffect, useState } from "react";
import { deleteLink, fetchLinks, type Link } from "./api";
import CreateLinkForm from "./components/CreateLinkForm";
import LinkTable from "./components/LinkTable";
import StatsPanel from "./components/StatsPanel";
import "./App.css";

function App() {
  const [links, setLinks] = useState<Link[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);
  const [selectedCode, setSelectedCode] = useState<string | null>(null);
  // Bumped on every Stats click, so the panel reloads even when the same link is selected again
  const [statsVersion, setStatsVersion] = useState(0);

  const loadLinks = useCallback(() => {
    fetchLinks()
      .then((data) => {
        setLinks(data);
        setError(null);
      })
      .catch((err: Error) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    loadLinks();
  }, [loadLinks]);

  function handleSelect(code: string) {
    setSelectedCode(code);
    setStatsVersion((version) => version + 1);
    // Refresh the table too, since click counts may have changed
    loadLinks();
  }

  function handleDelete(code: string) {
    if (!window.confirm(`Delete short link "${code}"? This cannot be undone.`)) {
      return;
    }
    setActionError(null);
    deleteLink(code)
      .then(() => {
        if (selectedCode === code) {
          setSelectedCode(null);
        }
        loadLinks();
      })
      .catch((err: Error) => setActionError(err.message));
  }

  return (
    <main className="container">
      <h1>URL Shortener</h1>
      <CreateLinkForm onCreated={loadLinks} />

      <h2>All links</h2>
      {actionError && <p className="error">{actionError}</p>}
      {loading && <p>Loading links...</p>}
      {error && <p className="error">{error}</p>}
      {!loading && !error && (
        <LinkTable links={links} selectedCode={selectedCode} onSelect={handleSelect} onDelete={handleDelete} />
      )}

      {selectedCode && <StatsPanel key={`${selectedCode}-${statsVersion}`} code={selectedCode} />}
    </main>
  );
}

export default App;