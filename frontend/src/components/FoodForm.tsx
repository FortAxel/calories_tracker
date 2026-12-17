/**
 * Creates a food, or edits one when `food` is given. Macros are typed for a label portion and stored per 100 g.
 * @author Axel Fortunato
 */

import { useState, type FormEvent, type ReactElement } from "react";
import { errorText, t } from "../i18n.ts";
import { createFood, per100g, requiredAmount, updateFood } from "../services/nutrition.ts";
import type { Macros } from "shared/modules/nutrition/types/macronutrients";
import type { Food } from "shared/modules/nutrition/types/food";

export const NEUTRAL_IMAGE = "https://example.com/tempo-food";

export const FoodForm = ({ food, onSaved }: { food?: Food; onSaved: (food: Food) => void }): ReactElement => {
  const [name, setName] = useState(food?.name ?? "");
  const [image, setImage] = useState(food && food.imageUrl !== NEUTRAL_IMAGE ? food.imageUrl : "");
  const [portion, setPortion] = useState("100");
  const [carbs, setCarbs] = useState(food ? String(food.macroPer100g.carbs) : "");
  const [proteins, setProteins] = useState(food ? String(food.macroPer100g.proteins) : "");
  const [fats, setFats] = useState(food ? String(food.macroPer100g.fats) : "");
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);

  const submit = async (event: FormEvent): Promise<void> => {
    event.preventDefault();
    setError("");
    const size = requiredAmount(portion);
    const label = { carbs: requiredAmount(carbs), proteins: requiredAmount(proteins), fats: requiredAmount(fats) };
    let macroPer100g: Macros | null = null;
    if (size !== null && label.carbs !== null && label.proteins !== null && label.fats !== null) {
      const scaled = { carbs: per100g(label.carbs, size), proteins: per100g(label.proteins, size), fats: per100g(label.fats, size) };
      if (scaled.carbs !== null && scaled.proteins !== null && scaled.fats !== null) {
        macroPer100g = { carbs: scaled.carbs, proteins: scaled.proteins, fats: scaled.fats };
      }
    }
    const trimmed = name.trim();
    let imageUrl = image.trim();
    if (imageUrl) {
      try {
        imageUrl = new URL(imageUrl).href;
      } catch {
        setError(t("error.invalid_food"));
        return;
      }
    }
    if (!trimmed || trimmed.length > 255 || !macroPer100g) {
      setError(t("error.invalid_food"));
      return;
    }

    setPending(true);
    try {
      const input = { name: trimmed, imageUrl: imageUrl || NEUTRAL_IMAGE, macroPer100g };
      onSaved(food ? await updateFood(food.id, input) : await createFood(input));
    } catch (err) {
      setError(errorText(err));
    } finally {
      setPending(false);
    }
  };

  return (
    <form className="stack" onSubmit={(event) => void submit(event)}>
      <label className="stack">
        <span className="t-footnote t-secondary">{t("day.foodName")}</span>
        <input className="field" required maxLength={255} pattern={/.*\S.*/.source} value={name} onChange={(event) => setName(event.target.value)} />
      </label>
      <label className="stack">
        <span className="t-footnote t-secondary">{t("day.portion")}</span>
        <input className="field" type="number" inputMode="decimal" autoComplete="off" required min={0} step="any" value={portion} onChange={(event) => setPortion(event.target.value)} />
        <span className="t-footnote t-secondary">{t("day.portionHint")}</span>
      </label>
      <div className="trio">
        <label className="stack">
          <span className="t-footnote t-secondary">{t("day.carbs")}</span>
          <input className="field" type="number" inputMode="decimal" autoComplete="off" required min={0} step="any" value={carbs} onChange={(event) => setCarbs(event.target.value)} />
        </label>
        <label className="stack">
          <span className="t-footnote t-secondary">{t("day.proteins")}</span>
          <input className="field" type="number" inputMode="decimal" autoComplete="off" required min={0} step="any" value={proteins} onChange={(event) => setProteins(event.target.value)} />
        </label>
        <label className="stack">
          <span className="t-footnote t-secondary">{t("day.fats")}</span>
          <input className="field" type="number" inputMode="decimal" autoComplete="off" required min={0} step="any" value={fats} onChange={(event) => setFats(event.target.value)} />
        </label>
      </div>
      <label className="stack">
        <span className="t-footnote t-secondary">{t("day.image")}</span>
        <input className="field" type="url" inputMode="url" placeholder="https://" value={image} onChange={(event) => setImage(event.target.value)} />
      </label>
      {error && <p className="t-footnote error" role="alert">{error}</p>}
      <button className="btn btn--prominent btn--block" type="submit" disabled={pending}>{t("day.saveFood")}</button>
    </form>
  );
};
