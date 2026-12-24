import { useCallback, useEffect, useState } from "react";
import { fetchLinks, type Link } from "./api";
import CreateLinkForm from "./components/CreateLinkForm";
import LinkTable from "./components/LinkTable";
import "./App.css";

function App() {
  const [links, setLinks] = useState<Link[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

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

  return (
    <main className="container">
      <h1>URL Shortener</h1>
      <CreateLinkForm onCreated={loadLinks} />

      <h2>All links</h2>
      {loading && <p>Loading links...</p>}
      {error && <p className="error">{error}</p>}
      {!loading && !error && <LinkTable links={links} />}
    </main>
  );
}

export default App;