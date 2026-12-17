/**
 * Signed-in shell: app bar with the four tabs (bottom bar on phones) and the page outlet.
 * @author Axel Fortunato
 */

import type { ReactElement } from "react";
import { NavLink, Outlet } from "react-router";
import { t } from "../i18n.ts";
import { Icon, type IconName } from "./Icon.tsx";

const TABS: { to: string; icon: IconName; label: string }[] = [
  { to: "/", icon: "day", label: "nav.day" },
  { to: "/history", icon: "calendar", label: "nav.history" },
  { to: "/foods", icon: "food", label: "nav.foods" },
  { to: "/account", icon: "user", label: "nav.account" },
];

export const Layout = (): ReactElement => {
  return (
    <div className="app">
      <header className="appbar">
        <img className="logo" src="/logo.png" alt={t("app.name")} />
        <nav className="tabs" aria-label={t("nav.label")}>
          {TABS.map((tab) => (
            <NavLink
              key={tab.to}
              to={tab.to}
              end={tab.to === "/"}
              className={({ isActive }) => (isActive ? "tab tab--active" : "tab")}
            >
              <Icon name={tab.icon} />
              <span>{t(tab.label)}</span>
            </NavLink>
          ))}
        </nav>
      </header>
      <main className="page">
        <Outlet />
      </main>
    </div>
  );
};
