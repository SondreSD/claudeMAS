import { useEffect, useState } from "react";

export type ClientPrincipal = {
  identityProvider: string;
  userId: string;
  userDetails: string;
  userRoles: string[];
};

type AuthMeResponse = { clientPrincipal: ClientPrincipal | null };

export function useAuth() {
  const [user, setUser] = useState<ClientPrincipal | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/.auth/me")
      .then((r) => (r.ok ? (r.json() as Promise<AuthMeResponse>) : Promise.reject(r)))
      .then((data) => setUser(data.clientPrincipal))
      .catch(() => setUser(null))
      .finally(() => setLoading(false));
  }, []);

  return { user, loading };
}
