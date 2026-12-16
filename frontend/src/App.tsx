import { useEffect, useState, type FormEvent } from "react";
import "./index.css";

type Account = { id: string; mail: string };

const TOKEN_KEY = "carnet.token";

async function api<T>(path: string, init?: RequestInit): Promise<T> {
  const headers = new Headers(init?.headers);
  if (init?.body) headers.set("Content-Type", "application/json");
  const token = localStorage.getItem(TOKEN_KEY);
  if (token) headers.set("Authorization", `Bearer ${token}`);
  const res = await fetch(path, { ...init, headers });
  if (res.status === 204) return undefined as T;
  const data = (await res.json().catch(() => ({}))) as { error?: string };
  if (!res.ok) throw new Error(data.error ?? "Erreur");
  return data as T;
}

export default function App() {
  const [token, setToken] = useState<string | null>(() => localStorage.getItem(TOKEN_KEY));
  const [user, setUser] = useState<Account | null>(null);
  const [mode, setMode] = useState<"login" | "register">("login");
  const [mail, setMail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);

  useEffect(() => {
    if (!token) return;
    let cancel = false;
    api<Account>("/api/me")
      .then((account) => {
        if (!cancel) setUser(account);
      })
      .catch(() => {
        localStorage.removeItem(TOKEN_KEY);
        if (!cancel) {
          setToken(null);
          setUser(null);
        }
      });
    return () => {
      cancel = true;
    };
  }, [token]);

  async function submit(event: FormEvent) {
    event.preventDefault();
    setPending(true);
    setError("");
    try {
      const path = mode === "login" ? "/api/auth/login" : "/api/auth/register";
      const result = await api<{ token: string; user: Account }>(path, {
        method: "POST",
        body: JSON.stringify({ mail, password }),
      });
      localStorage.setItem(TOKEN_KEY, result.token);
      setToken(result.token);
      setUser(result.user);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Erreur");
    } finally {
      setPending(false);
    }
  }

  async function logout() {
    try {
      await api<void>("/api/auth/session", { method: "DELETE" });
    } catch {
      /* le jeton local part quand même */
    }
    localStorage.removeItem(TOKEN_KEY);
    setToken(null);
    setUser(null);
  }

  if (user) {
    return (
      <main className="auth">
        <section className="card">
          <p className="word">Carnet</p>
          <h1>{user.mail}</h1>
          <button type="button" onClick={() => void logout()}>
            Sortir
          </button>
        </section>
      </main>
    );
  }

  return (
    <main className="auth">
      <form className="card" onSubmit={(event) => void submit(event)}>
        <p className="word">Carnet</p>
        <h1>{mode === "login" ? "Reprendre le compte" : "Ouvrir un compte"}</h1>
        <label>
          <span>Mail</span>
          <input
            type="email"
            autoComplete="username"
            value={mail}
            onChange={(event) => setMail(event.target.value)}
            required
          />
        </label>
        <label>
          <span>Mot de passe</span>
          <input
            type="password"
            autoComplete={mode === "login" ? "current-password" : "new-password"}
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            required
          />
        </label>
        {error && (
          <p className="error" role="alert">
            {error}
          </p>
        )}
        <button type="submit" disabled={pending}>
          {mode === "login" ? "Entrer" : "Créer le compte"}
        </button>
        <button
          type="button"
          className="quiet"
          onClick={() => {
            setMode(mode === "login" ? "register" : "login");
            setError("");
          }}
        >
          {mode === "login" ? "Créer un compte" : "J'ai déjà un compte"}
        </button>
      </form>
    </main>
  );
}
