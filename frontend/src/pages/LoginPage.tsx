/**
 * Sign-in and sign-up form. Register asks for name, birth date, and a repeated password.
 * @author Axel Fortunato
 */

import { useState, type FormEvent, type ReactElement } from "react";
import { errorText, t } from "../i18n.ts";
import { credentialError, login, register, registerError } from "../services/auth.ts";
import type { Session } from "shared/modules/auth/types/session";

export const LoginPage = ({ onSession }: { onSession: (session: Session) => void }): ReactElement => {
  const [mode, setMode] = useState<"login" | "register">("login");
  const [mail, setMail] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [birthDate, setBirthDate] = useState("");
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);

  const submit = async (event: FormEvent): Promise<void> => {
    event.preventDefault();
    setError("");
    const email = mail.trim();

    if (mode === "login") {
      const code = credentialError(email, password);
      if (code === "invalid_email") {
        setError(t(`error.${code}`));
        return;
      }
      if (code) return;
    } else {
      const code = registerError({
        mail: email,
        password,
        confirm,
        firstName: firstName.trim(),
        lastName: lastName.trim(),
        birthDate,
      });
      if (code === "password_mismatch" || code === "too_young" || code === "invalid_email" || code === "invalid_birth_date") {
        setError(t(`error.${code}`));
        return;
      }
      if (code) return;
    }

    setPending(true);
    try {
      const session = mode === "login"
        ? await login(email, password)
        : await register({
          mail: email,
          password,
          confirm,
          firstName: firstName.trim(),
          lastName: lastName.trim(),
          birthDate,
        });
      onSession(session);
    } catch (err) {
      setError(errorText(err));
    } finally {
      setPending(false);
    }
  };

  return (
    <main className="screen login">
      <h1 className="brand" aria-label={t("app.name")}>
        <img src="/logo.png" alt="" />
      </h1>
      <p className="t-body t-secondary tagline">{t("app.tagline")}</p>
      <div className="segmented" role="group" aria-label={t("auth.chooseAction")}>
        <button
          type="button"
          aria-pressed={mode === "login"}
          onClick={() => {
            setMode("login");
            setError("");
          }}
        >
          {t("auth.signIn")}
        </button>
        <button
          type="button"
          aria-pressed={mode === "register"}
          onClick={() => {
            setMode("register");
            setError("");
          }}
        >
          {t("auth.signUp")}
        </button>
      </div>
      <form className="form" onSubmit={(event) => void submit(event)}>
        {mode === "register" && (
          <>
            <label className="stack">
              <span className="t-footnote t-secondary">{t("auth.firstName")}</span>
              <input className="field" autoComplete="given-name" required minLength={1} maxLength={80} pattern={/.*\S.*/.source} value={firstName} onChange={(event) => setFirstName(event.target.value)} />
            </label>
            <label className="stack">
              <span className="t-footnote t-secondary">{t("auth.lastName")}</span>
              <input className="field" autoComplete="family-name" required minLength={1} maxLength={80} pattern={/.*\S.*/.source} value={lastName} onChange={(event) => setLastName(event.target.value)} />
            </label>
            <label className="stack">
              <span className="t-footnote t-secondary">{t("auth.birthDate")}</span>
              <input className="field" type="date" autoComplete="bday" required value={birthDate} onChange={(event) => setBirthDate(event.target.value)} />
              <span className="t-footnote t-secondary">{t("auth.ageHint")}</span>
            </label>
          </>
        )}
        <label className="stack">
          <span className="t-footnote t-secondary">{t("auth.email")}</span>
          <input
            className="field"
            type="email"
            autoComplete="username"
            required
            maxLength={255}
            pattern={/[^\s@]+@[^\s@]+\.[^\s@]+/.source}
            value={mail}
            onChange={(event) => setMail(event.target.value)}
          />
        </label>
        <label className="stack">
          <span className="t-footnote t-secondary">{t("auth.password")}</span>
          <input
            className="field"
            type="password"
            autoComplete={mode === "login" ? "current-password" : "new-password"}
            required
            minLength={8}
            maxLength={72}
            value={password}
            onChange={(event) => setPassword(event.target.value)}
          />
        </label>
        {mode === "register" && (
          <label className="stack">
            <span className="t-footnote t-secondary">{t("auth.confirm")}</span>
            <input
              className="field"
              type="password"
              autoComplete="new-password"
              required
              minLength={8}
              maxLength={72}
              value={confirm}
              onChange={(event) => setConfirm(event.target.value)}
            />
          </label>
        )}
        {error && (
          <p className="t-footnote error" role="alert">
            {error}
          </p>
        )}
        <button className="btn btn--prominent btn--block" type="submit" disabled={pending}>
          {pending ? t("auth.pending") : mode === "login" ? t("auth.submitSignIn") : t("auth.submitSignUp")}
        </button>
      </form>
    </main>
  );
};
