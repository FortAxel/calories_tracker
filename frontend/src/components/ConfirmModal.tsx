/**
 * Asks before a deletion, in place of the browser's confirm().
 * @author Axel Fortunato
 */

import type { ReactElement } from "react";
import { t } from "../i18n.ts";
import { Icon } from "./Icon.tsx";
import { Modal } from "./Modal.tsx";

export const ConfirmModal = ({ open, title, message, onConfirm, onClose }: {
  open: boolean;
  title: string;
  message: string;
  onConfirm: () => void;
  onClose: () => void;
}): ReactElement => (
  <Modal open={open} title={title} onClose={onClose}>
    <p className="t-body confirm-text">{message}</p>
    <div className="confirm-actions">
      <button className="btn btn--tinted" type="button" onClick={onClose}>{t("common.cancel")}</button>
      <button className="btn btn--destructive" type="button" onClick={onConfirm}>
        <Icon name="trash" />
        {t("common.delete")}
      </button>
    </div>
  </Modal>
);
