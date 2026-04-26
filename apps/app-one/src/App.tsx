import { useEffect, useState } from "react";

type Container = { name: string };
type ContainersResponse = { containers: Container[] };

export default function App() {
  const [data, setData] = useState<ContainersResponse | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetch("/api/lake/containers")
      .then((r) => (r.ok ? r.json() : Promise.reject(new Error(`HTTP ${r.status}`))))
      .then(setData)
      .catch((e) => setError(e.message));
  }, []);

  return (
    <div className="page">
      <header>
        <a href="/">← Portal</a>
        <h1>App One</h1>
      </header>
      <p>Sample child app. Lists data lake containers via the API.</p>

      {error && <p className="error">API error: {error}</p>}
      {data && (
        <ul>
          {data.containers.map((c) => (
            <li key={c.name}>{c.name}</li>
          ))}
          {data.containers.length === 0 && <li className="muted">no containers</li>}
        </ul>
      )}
      {!data && !error && <p>Loading…</p>}
    </div>
  );
}
