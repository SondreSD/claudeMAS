import { useState } from "react";

type ClientPrincipal = {
  identityProvider: string;
  userId: string;
  userDetails: string;
  userRoles: string[];
};

export default function App() {
  const [me, setMe] = useState<ClientPrincipal | null>(null);
  const [error, setError] = useState<string | null>(null);

  const fetchMe = async () => {
    setError(null);
    try {
      const r = await fetch("/api/me");
      if (!r.ok) throw new Error(`HTTP ${r.status}`);
      const data = await r.json();
      setMe(data);
    } catch (e) {
      setError((e as Error).message);
    }
  };

  return (
    <div className="page">
      <header>
        <a href="/">← Portal</a>
        <h1>App Two</h1>
      </header>
      <p>Sample child app. Echoes the signed-in user from the API.</p>

      <button onClick={fetchMe}>Who am I?</button>

      {error && <p className="error">API error: {error}</p>}
      {me && (
        <pre>
          <code>{JSON.stringify(me, null, 2)}</code>
        </pre>
      )}
    </div>
  );
}
