/**
 * The user's foods: search, add, edit, and delete. A food used by a meal cannot be deleted.
 * @author Axel Fortunato
 */

import { useEffect, useState, type ReactElement } from "react";
import { FoodAvatar } from "../components/FoodAvatar.tsx";
import { ConfirmModal } from "../components/ConfirmModal.tsx";
import { FoodForm } from "../components/FoodForm.tsx";
import { Icon } from "../components/Icon.tsx";
import { MacroChips } from "../components/Macros.tsx";
import { Modal } from "../components/Modal.tsx";
import { errorText, t } from "../i18n.ts";
import { deleteFood, getFoods } from "../services/nutrition.ts";
import type { Food } from "shared/modules/nutrition/types/food";

const byName = (a: Food, b: Food): number => a.name.localeCompare(b.name, "fr");
const fold = (text: string): string => text.normalize("NFD").replace(/\p{Diacritic}/gu, "").toLocaleLowerCase("fr");

export const FoodsPage = (): ReactElement => {
  const [foods, setFoods] = useState<Food[] | null>(null);
  const [query, setQuery] = useState("");
  const [editing, setEditing] = useState<Food | "new" | null>(null);
  const [error, setError] = useState("");
  const [deleting, setDeleting] = useState<Food | null>(null);

  useEffect(() => {
    let cancel = false;
    getFoods()
      .then((list) => {
        if (!cancel) setFoods(list.sort(byName));
      })
      .catch((err: unknown) => {
        if (!cancel) setError(errorText(err));
      });
    return () => {
      cancel = true;
    };
  }, []);

  const saved = (food: Food): void => {
    setFoods((list) => [...(list ?? []).filter((item) => item.id !== food.id), food].sort(byName));
    setEditing(null);
  };

  const remove = async (food: Food): Promise<void> => {
    setDeleting(null);
    setError("");
    try {
      setFoods((await deleteFood(food.id)).sort(byName));
    } catch (err) {
      setError(errorText(err));
    }
  };

  const shown = (foods ?? []).filter((food) => fold(food.name).includes(fold(query.trim())));

  return (
    <>
      <div className="page-head">
        <h1 className="t-large-title">{t("nav.foods")}</h1>
        <button className="pill pill--accent" type="button" onClick={() => setEditing("new")}>
          <Icon name="plus" />
          {t("foods.add")}
        </button>
      </div>

      <label className="search">
        <Icon name="search" />
        <input
          className="field"
          type="search"
          placeholder={t("day.searchFood")}
          aria-label={t("day.searchFood")}
          value={query}
          onChange={(event) => setQuery(event.target.value)}
        />
      </label>

      {error && <p className="t-footnote error" role="alert">{error}</p>}
      {!foods && !error && <p className="t-body">{t("app.loading")}</p>}

      {foods && shown.length === 0 && (
        <div className="empty">
          <p className="t-body t-secondary">{query ? t("foods.noMatch") : t("foods.empty")}</p>
          <button className="pill" type="button" onClick={() => setEditing("new")}>
            <Icon name="plus" />
            {t("foods.add")}
          </button>
        </div>
      )}

      <ul className="food-grid">
        {shown.map((food) => (
          <li className="card food-card" key={food.id}>
            <FoodAvatar key={food.imageUrl} food={food} />
            <div className="food-body">
              <p className="row-title">{food.name}</p>
              <p className="t-footnote t-secondary">{t("foods.per100g")}</p>
            </div>
            <div className="row-actions">
              <button className="icon-btn" type="button" aria-label={`${t("common.edit")} ${food.name}`} onClick={() => setEditing(food)}>
                <Icon name="edit" />
              </button>
              <button className="icon-btn icon-btn--danger" type="button" aria-label={`${t("common.delete")} ${food.name}`} onClick={() => setDeleting(food)}>
                <Icon name="trash" />
              </button>
            </div>
            <MacroChips macros={food.macroPer100g} />
          </li>
        ))}
      </ul>

      <ConfirmModal
        open={deleting !== null}
        title={t("foods.deleteConfirm")}
        message={deleting?.name ?? ""}
        onConfirm={() => deleting && void remove(deleting)}
        onClose={() => setDeleting(null)}
      />

      <Modal open={editing !== null} title={editing === "new" ? t("day.newFood") : t("foods.edit")} onClose={() => setEditing(null)}>
        <FoodForm key={editing === "new" ? "new" : editing?.id} food={editing && editing !== "new" ? editing : undefined} onSaved={saved} />
      </Modal>
    </>
  );
};
