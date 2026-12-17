/**
 * Profile: shows the account, edits it, changes the password, exports data, or deletes the account.
 * @author Axel Fortunato
 */

import { useState, type FormEvent, type ReactElement } from "react";
import { Icon } from "../components/Icon.tsx";
import { Modal } from "../components/Modal.tsx";
import { errorText, t } from "../i18n.ts";
import {
  exportData,
  passwordChangeError,
  profileError,
  removeAccount,
  updatePassword,
  updateProfile,
} from "../services/auth.ts";
import type { Account } from "shared/modules/auth/types/account";

const bornLabel = (birthDate: string): string => {
  const [year, month, day] = birthDate.split("-").map(Number);
  if (!year || !month || !day) return birthDate;

  return new Date(year, month - 1, day).toLocaleDateString("fr-FR");
};

export const AccountPage = ({
  user,
  onUser,
  onLogout,
}: {
  user: Account;
  onUser: (user: Account) => void;
  onLogout: () => void;
}): ReactElement => {
  const [mail, setMail] = useState(user.mail);
  const [firstName, setFirstName] = useState(user.firstName);
  const [lastName, setLastName] = useState(user.lastName);
  const [birthDate, setBirthDate] = useState(user.birthDate);
  const [currentPassword, setCurrentPassword] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [deletePassword, setDeletePassword] = useState("");
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [pending, setPending] = useState(false);
  const [popup, setPopup] = useState<"profile" | "password" | "delete" | null>(null);

  const open = (next: typeof popup): void => {
    setError("");
    setNotice("");
    setPopup(next);
  };

  const saveProfile = async (event: FormEvent): Promise<void> => {
    event.preventDefault();
    setError("");
    setNotice("");
    const input = {
      mail: mail.trim(),
      firstName: firstName.trim(),
      lastName: lastName.trim(),
      birthDate,
    };
    const code = profileError(input);
    if (code === "invalid_email" || code === "invalid_birth_date" || code === "too_young") {
      setError(t(`error.${code}`));
      return;
    }
    if (code) return;

    setPending(true);
    try {
      onUser(await updateProfile(input));
      setNotice(t("account.saved"));
      setPopup(null);
    } catch (err) {
      setError(errorText(err));
    } finally {
      setPending(false);
    }
  };

  const savePassword = async (event: FormEvent): Promise<void> => {
    event.preventDefault();
    setError("");
    setNotice("");
    const code = passwordChangeError(currentPassword, password, confirm);
    if (code === "password_mismatch") {
      setError(t(`error.${code}`));
      return;
    }
    if (code) return;

    setPending(true);
    try {
      await updatePassword(currentPassword, password, confirm);
      setCurrentPassword("");
      setPassword("");
      setConfirm("");
      setNotice(t("account.passwordSaved"));
      setPopup(null);
    } catch (err) {
      setError(errorText(err));
    } finally {
      setPending(false);
    }
  };

  const download = async (): Promise<void> => {
    setError("");
    setNotice("");
    setPending(true);
    try {
      const data = await exportData();
      const blob = new Blob([JSON.stringify(data, null, 2)], { type: "application/json" });
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = "tempo-donnees.json";
      link.click();
      URL.revokeObjectURL(url);
    } catch (err) {
      setError(errorText(err));
    } finally {
      setPending(false);
    }
  };

  const destroy = async (event: FormEvent): Promise<void> => {
    event.preventDefault();
    setError("");
    setNotice("");

    setPending(true);
    try {
      await removeAccount(deletePassword);
      onLogout();
    } catch (err) {
      setError(errorText(err));
      setPending(false);
    }
  };

  return (
    <>
      <div className="page-head">
        <h1 className="t-large-title">{t("account.title")}</h1>
        <button className="pill" type="button" onClick={onLogout}>
          <Icon name="logout" />
          {t("account.signOut")}
        </button>
      </div>
      {notice && <p className="t-footnote t-secondary">{notice}</p>}
      {error && !popup && <p className="t-footnote error" role="alert">{error}</p>}

      <div className="account-grid">
        <section className="card list" aria-label={t("account.title")}>
          <div className="list-row">
            <span className="t-body">{t("account.name")}</span>
            <span className="t-body t-secondary">{user.firstName} {user.lastName}</span>
          </div>
          <div className="list-row">
            <span className="t-body">{t("account.email")}</span>
            <span className="t-body t-secondary">{user.mail}</span>
          </div>
          <div className="list-row">
            <span className="t-body">{t("account.birthDate")}</span>
            <span className="t-body t-secondary">{bornLabel(user.birthDate)}</span>
          </div>
        </section>

        <ul className="card list">
          <li>
            <button className="row-main row-main--icon" type="button" onClick={() => open("profile")}>
              <Icon name="edit" />
              {t("account.editData")}
            </button>
          </li>
          <li>
            <button className="row-main row-main--icon" type="button" onClick={() => open("password")}>
              <Icon name="lock" />
              {t("account.passwordTitle")}
            </button>
          </li>
          <li>
            <button className="row-main row-main--icon" type="button" disabled={pending} onClick={() => void download()}>
              <Icon name="download" />
              {t("account.export")}
            </button>
          </li>
          <li>
            <button className="row-main row-main--icon row-main--danger" type="button" onClick={() => open("delete")}>
              <Icon name="trash" />
              {t("account.deleteTitle")}
            </button>
          </li>
        </ul>
      </div>

      <Modal open={popup === "profile"} title={t("account.dataTitle")} onClose={() => setPopup(null)}>
        <form className="stack" onSubmit={(event) => void saveProfile(event)}>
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
          </label>
          <label className="stack">
            <span className="t-footnote t-secondary">{t("auth.email")}</span>
            <input className="field" type="email" autoComplete="username" required maxLength={255} pattern={/[^\s@]+@[^\s@]+\.[^\s@]+/.source} value={mail} onChange={(event) => setMail(event.target.value)} />
          </label>
          {error && <p className="t-footnote error" role="alert">{error}</p>}
          <button className="btn btn--prominent btn--block" type="submit" disabled={pending}>{t("account.saveData")}</button>
        </form>
      </Modal>

      <Modal open={popup === "password"} title={t("account.passwordTitle")} onClose={() => setPopup(null)}>
        <form className="stack" onSubmit={(event) => void savePassword(event)}>
          <label className="stack">
            <span className="t-footnote t-secondary">{t("account.currentPassword")}</span>
            <input className="field" type="password" autoComplete="current-password" required minLength={8} maxLength={72} value={currentPassword} onChange={(event) => setCurrentPassword(event.target.value)} />
          </label>
          <label className="stack">
            <span className="t-footnote t-secondary">{t("account.newPassword")}</span>
            <input className="field" type="password" autoComplete="new-password" required minLength={8} maxLength={72} value={password} onChange={(event) => setPassword(event.target.value)} />
          </label>
          <label className="stack">
            <span className="t-footnote t-secondary">{t("auth.confirm")}</span>
            <input className="field" type="password" autoComplete="new-password" required minLength={8} maxLength={72} value={confirm} onChange={(event) => setConfirm(event.target.value)} />
          </label>
          {error && <p className="t-footnote error" role="alert">{error}</p>}
          <button className="btn btn--prominent btn--block" type="submit" disabled={pending}>{t("account.savePassword")}</button>
        </form>
      </Modal>

      <Modal open={popup === "delete"} title={t("account.deleteTitle")} onClose={() => setPopup(null)}>
        <form className="stack" onSubmit={(event) => void destroy(event)}>
          <p className="t-body confirm-text">{t("account.deleteConfirm")}</p>
          <label className="stack">
            <span className="t-footnote t-secondary">{t("auth.password")}</span>
            <input className="field" type="password" autoComplete="current-password" required minLength={8} maxLength={72} value={deletePassword} onChange={(event) => setDeletePassword(event.target.value)} />
          </label>
          {error && <p className="t-footnote error" role="alert">{error}</p>}
          <button className="btn btn--destructive btn--block" type="submit" disabled={pending}>
            <Icon name="trash" />
            {t("account.delete")}
          </button>
        </form>
      </Modal>
    </>
  );
};
