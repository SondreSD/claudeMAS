import type { ReactNode } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../auth";

export default function Layout({ children }: { children: ReactNode }) {
  const { user, loading } = useAuth();

  return (
    <div className="layout">
      <header className="topbar">
        <div className="brand">
          <Link to="/">claudeMAS</Link>
        </div>
        <nav className="nav">
          <Link to="/">Home</Link>
          {/* cross-app navigation is full-page (separate bundles) */}
          <a href="/app-one/">App One</a>
          <a href="/app-two/">App Two</a>
        </nav>
        <div className="user">
          {loading ? (
            <span>…</span>
          ) : user ? (
            <>
              <span>{user.userDetails}</span>
              <a href="/logout">Sign out</a>
            </>
          ) : (
            <a href="/login">Sign in</a>
          )}
        </div>
      </header>
      <main className="content">{children}</main>
    </div>
  );
}
