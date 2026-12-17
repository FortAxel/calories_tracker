/**
 * Day view: kcal ring, rating, macro tiles, and meals. Forms open in popups.
 * The shown day lives in state (null is today), so changing day only reloads the day. History opens a day
 * through the navigation state `{ date }`. A macro objective of 0 is counted in the total and shown without a target.
 * @author Axel Fortunato
 */

import { useEffect, useState, type FormEvent, type ReactElement } from "react";
import { useLocation } from "react-router";
import { ConfirmModal } from "../components/ConfirmModal.tsx";
import { FoodForm } from "../components/FoodForm.tsx";
import { Icon, type IconName } from "../components/Icon.tsx";
import { MacroChips } from "../components/Macros.tsx";
import { Modal } from "../components/Modal.tsx";
import { dateKey, dayTitle, gramText, kcalText, MACROS, shiftDay } from "../utils/format.ts";
import { errorText, t } from "../i18n.ts";
import {
  addMeal,
  getDay,
  getFoods,
  getToday,
  optionalAmount,
  removeMeal,
  saveObjective,
  updateMeal,
} from "../services/nutrition.ts";
import type { Macros } from "shared/modules/nutrition/types/macronutrients";
import type { Day } from "shared/modules/nutrition/types/day";
import type { Food } from "shared/modules/nutrition/types/food";
import type { Meal } from "shared/modules/nutrition/types/meal";

const RING = 2 * Math.PI * 52;

const fieldOf = (value: number): string => (value > 0 ? String(value) : "");

const KcalRing = ({ eaten, target }: { eaten: number; target: number }): ReactElement => {
  const ratio = target > 0 ? Math.min(1, eaten / target) : 0;
  const over = target > 0 && eaten > target;

  return (
    <div className="ring">
      <svg viewBox="0 0 120 120" aria-hidden="true">
        <circle className="ring-track" cx="60" cy="60" r="52" />
        <circle
          className={over ? "ring-fill ring-fill--over" : "ring-fill"}
          cx="60"
          cy="60"
          r="52"
          strokeDasharray={RING}
          strokeDashoffset={RING * (1 - ratio)}
        />
      </svg>
      <div className="ring-label">
        <strong>{kcalText(eaten)}</strong>
        <span className="t-footnote t-secondary">
          {target > 0 ? `/ ${kcalText(target)} kcal` : "kcal"}
        </span>
      </div>
    </div>
  );
};

const MacroTile = ({ label, tone, eaten, target }: { label: string; tone: IconName; eaten: number; target: number }): ReactElement => (
  <div className={`tile tile--${tone}`}>
    <span className="tile-label t-footnote t-secondary">
      <Icon name={tone} size={14} />
      {label}
    </span>
    <strong>{gramText(eaten)} g</strong>
    <span className="t-footnote t-secondary">{target > 0 && `/ ${gramText(target)} g`}</span>
    {target > 0 ? (
      <div className="track" role="progressbar" aria-valuemin={0} aria-valuemax={target} aria-valuenow={Math.min(eaten, target)} aria-label={label}>
        <span style={{ width: `${Math.min(100, (eaten / target) * 100)}%` }} />
      </div>
    ) : (
      <div className="track" aria-hidden="true" />
    )}
  </div>
);

type Popup = "objective" | "meal" | null;
type Row = { query: string; grams: string };

const EMPTY_ROW: Row = { query: "", grams: "" };

const dateFrom = (state: unknown): string | null => {
  const date = (state as { date?: unknown } | null)?.date;
  if (typeof date !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(date) || date === dateKey(new Date())) return null;
  return date;
};

// shortcut: a food is picked by exact name, so two foods with the same name resolve to the first one.
const foodByName = (foods: Food[], query: string): Food | undefined =>
  foods.find((food) => food.name.toLocaleLowerCase("fr") === query.trim().toLocaleLowerCase("fr"));

export const HomePage = (): ReactElement => {
  const location = useLocation();
  const [seenKey, setSeenKey] = useState(location.key);
  const [date, setDate] = useState<string | null>(() => dateFrom(location.state));
  const [day, setDay] = useState<Day | null>(null);
  const [foods, setFoods] = useState<Food[]>([]);
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);
  const [popup, setPopup] = useState<Popup>(null);
  const [kcal, setKcal] = useState("");
  const [carbs, setCarbs] = useState("");
  const [proteins, setProteins] = useState("");
  const [fats, setFats] = useState("");
  const [veryGoodRate, setVeryGoodRate] = useState("10");
  const [goodRate, setGoodRate] = useState("20");
  const [rows, setRows] = useState<Row[]>([EMPTY_ROW]);
  const [editing, setEditing] = useState<Meal | null>(null);
  const [creatingFood, setCreatingFood] = useState(false);
  const [deleting, setDeleting] = useState<Meal | null>(null);

  const fillObjective = (next: Day): void => {
    setKcal(fieldOf(next.objective.kcal));
    setCarbs(fieldOf(next.objective.macros.carbs));
    setProteins(fieldOf(next.objective.macros.proteins));
    setFats(fieldOf(next.objective.macros.fats));
    setVeryGoodRate(String(next.objective.veryGoodRate));
    setGoodRate(String(next.objective.goodRate));
  };

  if (seenKey !== location.key) {
    setSeenKey(location.key);
    setDate(dateFrom(location.state));
  }

  useEffect(() => {
    let cancel = false;
    getFoods()
      .then((list) => {
        if (!cancel) setFoods(list);
      })
      .catch((err: unknown) => {
        if (!cancel) setError(errorText(err));
      });
    return () => {
      cancel = true;
    };
  }, []);

  useEffect(() => {
    let cancel = false;
    (date ? getDay(date) : getToday())
      .then((next) => {
        if (cancel) return;
        setDay(next);
        fillObjective(next);
      })
      .catch((err: unknown) => {
        if (!cancel) setError(errorText(err));
      });
    return () => {
      cancel = true;
    };
  }, [date]);

  const open = (next: Popup): void => {
    setError("");
    setPopup(next);
  };

  const run = async (action: () => Promise<void>, next: Popup = null): Promise<void> => {
    setError("");
    setPending(true);
    try {
      await action();
      setPopup(next);
    } catch (err) {
      setError(errorText(err));
    } finally {
      setPending(false);
    }
  };

  const onObjective = (event: FormEvent): void => {
    event.preventDefault();
    const target = optionalAmount(kcal, 10000);
    const next: Macros = {
      carbs: optionalAmount(carbs, 2000) ?? -1,
      proteins: optionalAmount(proteins, 2000) ?? -1,
      fats: optionalAmount(fats, 2000) ?? -1,
    };
    const veryGood = optionalAmount(veryGoodRate, 100);
    const good = optionalAmount(goodRate, 100);
    if (target === null || target <= 0 || next.carbs < 0 || next.proteins < 0 || next.fats < 0 || veryGood === null || good === null) {
      setError(t("error.invalid_objective"));
      return;
    }

    void run(async () => {
      const saved = await saveObjective(target, next, veryGood, good);
      const shown = date ? await getDay(date) : saved;
      setDay(shown);
      fillObjective(shown);
    });
  };

  const openMeal = (meal: Meal | null): void => {
    setEditing(meal);
    setRows(meal ? meal.items.map((item) => ({ query: item.food.name, grams: String(item.grams) })) : [EMPTY_ROW]);
    setCreatingFood(false);
    open("meal");
  };

  const setRow = (index: number, patch: Partial<Row>): void =>
    setRows((current) => current.map((row, at) => (at === index ? { ...row, ...patch } : row)));

  const onMeal = (event: FormEvent): void => {
    event.preventDefault();
    if (!day) return;
    const filled = rows.filter((row) => row.query.trim() || row.grams.trim());
    const items = filled.map((row) => ({ foodId: foodByName(foods, row.query)?.id ?? "", grams: optionalAmount(row.grams, 5000) ?? 0 }));
    if (items.length === 0 || items.some((item) => !item.foodId)) {
      setError(t("error.invalid_meal"));
      return;
    }
    if (items.some((item) => item.grams <= 0)) {
      setError(t("error.invalid_grams"));
      return;
    }

    void run(async () => {
      setDay(editing ? await updateMeal(editing.id, items) : await addMeal(day.date, items));
    });
  };

  const foodCreated = (food: Food): void => {
    setFoods((list) => [...list, food].sort((a, b) => a.name.localeCompare(b.name, "fr")));
    setRows((current) => {
      const empty = current.findIndex((row) => !row.query.trim());
      return empty === -1
        ? [...current, { query: food.name, grams: "" }]
        : current.map((row, at) => (at === empty ? { ...row, query: food.name } : row));
    });
    setCreatingFood(false);
  };

  const mealTitle = (meal: Meal): string => meal.items.map((item) => item.food.name).join(", ");

  const dropMeal = (meal: Meal): void => {
    setDeleting(null);
    void run(async () => setDay(await removeMeal(meal.id)));
  };

  const draft = rows.reduce<Macros>(
    (sum, row) => {
      const food = foodByName(foods, row.query);
      const ratio = (optionalAmount(row.grams, 5000) ?? 0) / 100;
      if (!food) return sum;
      return {
        carbs: sum.carbs + food.macroPer100g.carbs * ratio,
        proteins: sum.proteins + food.macroPer100g.proteins * ratio,
        fats: sum.fats + food.macroPer100g.fats * ratio,
      };
    },
    { carbs: 0, proteins: 0, fats: 0 },
  );

  if (!day) {
    return <p className="t-body">{error || t("app.loading")}</p>;
  }

  const target = day.objective.kcal;
  const left = target - day.eaten.kcal;
  const goTo = (by: number): void => {
    const next = shiftDay(day.date, by);
    setDate(next === dateKey(new Date()) ? null : next);
  };

  return (
    <>
      <div className="page-head">
        <h1 className="t-large-title capitalize">{dayTitle(day.date, day.today)}</h1>
        <div className="day-nav" role="group">
          <button type="button" aria-label={t("day.previous")} onClick={() => goTo(-1)}><Icon name="left" /></button>
          <button type="button" disabled={day.today} onClick={() => setDate(null)}>{t("day.backToday")}</button>
          <button type="button" aria-label={t("day.next")} onClick={() => goTo(1)}><Icon name="right" /></button>
        </div>
      </div>

      <div className="home-grid">
      <div className="stack-lg">
      <section className="card summary" aria-label={t("day.macros")}>
        <KcalRing eaten={day.eaten.kcal} target={target} />
        <div className="verdict">
          {target > 0 ? (
            <>
              <span className={`badge badge--${day.rating}`}>{t(`day.rating.${day.rating}`)}</span>
              <p className="t-body">
                {left >= 0 ? `${kcalText(left)} kcal ${t("day.left")}` : `${kcalText(-left)} kcal ${t("day.over")}`}
              </p>
              <p className="t-footnote t-secondary">{t("day.gap")} {gramText(day.gap)} %</p>
            </>
          ) : (
            <p className="t-footnote t-secondary">{t("day.noTarget")}</p>
          )}
        </div>
        <div className="tiles">
          {MACROS.map((macro) => (
            <MacroTile key={macro.key} label={t(macro.label)} tone={macro.key} eaten={day.eaten[macro.key]} target={day.objective.macros[macro.key]} />
          ))}
        </div>
      </section>

      {day.today && (
        <button className="pill" type="button" onClick={() => open("objective")}>
          <Icon name="target" />
          {t("day.objectives")}
        </button>
      )}
      </div>

      <section className="stack" aria-label={t("day.meals")}>
        <div className="section-head">
          <h2>{t("day.meals")}</h2>
          <button className="pill pill--accent" type="button" onClick={() => openMeal(null)}>
            <Icon name="plus" />
            {t("day.meal")}
          </button>
        </div>
        {error && !popup && <p className="t-footnote error" role="alert">{error}</p>}
        {day.meals.length === 0 ? (
          <button className="card empty empty--action" type="button" onClick={() => openMeal(null)}>
            <Icon name="plus" size={28} />
            <span className="t-body t-secondary">{t("day.noMeals")}</span>
          </button>
        ) : (
          <ul className="card list">
            {day.meals.map((meal) => (
              <li className="row" key={meal.id}>
                <button className="row-main" type="button" onClick={() => openMeal(meal)}>
                  <span className="row-title">{mealTitle(meal)}</span>
                  <MacroChips macros={meal.eaten} kcal={meal.eaten.kcal} />
                </button>
                <div className="row-actions">
                  <button className="icon-btn" type="button" aria-label={`${t("common.edit")} ${mealTitle(meal)}`} onClick={() => openMeal(meal)}>
                    <Icon name="edit" />
                  </button>
                  <button className="icon-btn icon-btn--danger" type="button" aria-label={`${t("common.delete")} ${mealTitle(meal)}`} disabled={pending} onClick={() => setDeleting(meal)}>
                    <Icon name="trash" />
                  </button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>
      </div>

      <ConfirmModal
        open={deleting !== null}
        title={t("day.removeConfirm")}
        message={deleting ? mealTitle(deleting) : ""}
        onConfirm={() => deleting && dropMeal(deleting)}
        onClose={() => setDeleting(null)}
      />

      <Modal open={popup === "meal"} title={editing ? t("day.editMeal") : t("day.addMeal")} onClose={() => setPopup(null)}>
        {creatingFood ? (
          <div className="stack">
            <button className="text-btn" type="button" onClick={() => setCreatingFood(false)}>
              <Icon name="left" />
              {t("day.backToMeal")}
            </button>
            <FoodForm onSaved={foodCreated} />
          </div>
        ) : (
          <form className="stack" onSubmit={onMeal}>
            {rows.map((row, index) => (
              <div className="item-row" key={index}>
                <input
                  className="field"
                  type="search"
                  list="meal-foods"
                  autoComplete="off"
                  placeholder={t("day.searchFood")}
                  aria-label={`${t("day.food")} ${index + 1}`}
                  required={Boolean(row.query.trim() || row.grams.trim())}
                  aria-invalid={row.query.trim() !== "" && !foodByName(foods, row.query)}
                  value={row.query}
                  onChange={(event) => setRow(index, { query: event.target.value })}
                />
                <input
                  className="field grams"
                  type="number"
                  inputMode="decimal"
                  autoComplete="off"
                  placeholder="g"
                  aria-label={`${t("day.grams")} ${index + 1}`}
                  required={Boolean(row.query.trim() || row.grams.trim())}
                  min={0.1}
                  max={5000}
                  step={0.1}
                  value={row.grams}
                  onChange={(event) => setRow(index, { grams: event.target.value })}
                />
                <button
                  className="icon-btn"
                  type="button"
                  aria-label={`${t("day.removeItem")} ${index + 1}`}
                  disabled={rows.length === 1}
                  onClick={() => setRows((current) => current.filter((_, at) => at !== index))}
                >
                  <Icon name="minus" />
                </button>
              </div>
            ))}
            <datalist id="meal-foods">
              {foods.map((food) => <option key={food.id} value={food.name} />)}
            </datalist>
            <div className="actions actions--tight">
              <button className="pill" type="button" onClick={() => setRows((current) => [...current, EMPTY_ROW])}>
                <Icon name="plus" />
                {t("day.addItem")}
              </button>
              <button className="pill" type="button" onClick={() => { setError(""); setCreatingFood(true); }}>
                <Icon name="food" />
                {t("day.newFood")}
              </button>
            </div>
            <div className="draft-total">
              <span className="t-secondary">{t("day.total")}</span>
              <MacroChips macros={draft} />
            </div>
            {error && <p className="t-footnote error" role="alert">{error}</p>}
            <button className="btn btn--prominent btn--block" type="submit" disabled={pending}>
              {editing ? t("day.updateMeal") : t("day.addMeal")}
            </button>
          </form>
        )}
      </Modal>

      <Modal open={popup === "objective"} title={t("day.objectives")} onClose={() => setPopup(null)}>
        <form className="stack" onSubmit={onObjective}>
          <p className="t-footnote t-secondary">{t("day.objectiveHint")}</p>
          <label className="stack">
            <span className="t-footnote t-secondary">{t("day.kcal")}</span>
            <input className="field" type="number" inputMode="numeric" autoComplete="off" min={1} max={10000} step={1} value={kcal} onChange={(event) => setKcal(event.target.value)} required />
          </label>
          <label className="stack">
            <span className="t-footnote t-secondary">{t("day.carbs")}</span>
            <input className="field" type="number" inputMode="decimal" autoComplete="off" placeholder={t("day.none")} min={0} max={2000} step={0.1} value={carbs} onChange={(event) => setCarbs(event.target.value)} />
          </label>
          <label className="stack">
            <span className="t-footnote t-secondary">{t("day.proteins")}</span>
            <input className="field" type="number" inputMode="decimal" autoComplete="off" placeholder={t("day.none")} min={0} max={2000} step={0.1} value={proteins} onChange={(event) => setProteins(event.target.value)} />
          </label>
          <label className="stack">
            <span className="t-footnote t-secondary">{t("day.fats")}</span>
            <input className="field" type="number" inputMode="decimal" autoComplete="off" placeholder={t("day.none")} min={0} max={2000} step={0.1} value={fats} onChange={(event) => setFats(event.target.value)} />
          </label>
          {error && <p className="t-footnote error" role="alert">{error}</p>}
          <button className="btn btn--prominent btn--block" type="submit" disabled={pending}>{t("day.saveObjectives")}</button>
        </form>
      </Modal>

    </>
  );
};
