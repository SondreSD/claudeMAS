import { useEffect, useState } from "react";

type HealthResponse = { status: string; service: string };

export default function Home() {
  const [health, setHealth] = useState<HealthResponse | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetch("/api/health")
      .then((r) => (r.ok ? r.json() : Promise.reject(new Error(`HTTP ${r.status}`))))
      .then(setHealth)
      .catch((e) => setError(e.message));
  }, []);

  return (
    <section>
      <h1>Welcome to the claudeMAS portal</h1>
      <p>
        This is the host shell. The links above navigate to embedded child
        apps, each deployed as part of the same Static Web App.
      </p>

      <h2>API health</h2>
      {error && <p className="error">API error: {error}</p>}
      {health && (
        <pre>
          <code>{JSON.stringify(health, null, 2)}</code>
        </pre>
      )}
      {!health && !error && <p>Checking…</p>}
    </section>
  );
}
