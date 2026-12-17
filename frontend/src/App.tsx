/**
 * Routes: /login, then inside the tab layout / (day), /history, /foods, /account.
 * Signed-out visitors land on /login.
 * @author Axel Fortunato
 */

import { useEffect, useState, type ReactElement, type ReactNode } from "react";
import { Navigate, Route, Routes } from "react-router";
import { Layout } from "./components/Layout.tsx";
import { t } from "./i18n.ts";
import { AccountPage } from "./pages/AccountPage.tsx";
import { FoodsPage } from "./pages/FoodsPage.tsx";
import { HistoryPage } from "./pages/HistoryPage.tsx";
import { HomePage } from "./pages/HomePage.tsx";
import { LoginPage } from "./pages/LoginPage.tsx";
import { logout, me } from "./services/auth.ts";
import type { Account } from "shared/modules/auth/types/account";
import type { Session } from "shared/modules/auth/types/session";
import { clearToken, readToken, saveToken } from "./services/session.ts";

const App = (): ReactElement => {
  const [token, setToken] = useState<string | null>(() => readToken());
  const [user, setUser] = useState<Account | null>(null);

  useEffect(() => {
    document.title = t("app.name");
  }, []);

  useEffect(() => {
    if (!token) return;
    let cancel = false;
    me()
      .then((account) => {
        if (!cancel) setUser(account);
      })
      .catch(() => {
        clearToken();

        if (!cancel) {
          setToken(null);
          setUser(null);
        }
      });
    return () => {
      cancel = true;
    };
  }, [token]);

  const openSession = (session: Session): void => {
    saveToken(session.token);
    setToken(session.token);
    setUser(session.user);
  };

  const closeSession = async (): Promise<void> => {
    try {
      await logout();
    } catch {
      /* the local token is cleared anyway */
    }

    clearToken();
    setToken(null);
    setUser(null);
  };

  const signedIn = (page: ReactNode): ReactNode => {
    if (!token) return <Navigate to="/login" replace />;
    if (!user) return <p className="t-body page">{t("app.loading")}</p>;
    return page;
  };

  return (
    <Routes>
      <Route path="/login" element={token ? <Navigate to="/" replace /> : <LoginPage onSession={openSession} />} />
      <Route element={signedIn(<Layout />)}>
        <Route path="/" element={<HomePage />} />
        <Route path="/history" element={<HistoryPage />} />
        <Route path="/foods" element={<FoodsPage />} />
        <Route path="/account" element={user && <AccountPage user={user} onUser={setUser} onLogout={() => void closeSession()} />} />
      </Route>
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
};

export default App;
