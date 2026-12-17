/**
 * Month calendar of logged days, colored by rating. Month and rating filter live in the URL.
 * @author Axel Fortunato
 */

import { useEffect, useState, type ReactElement } from "react";
import { Link, useSearchParams } from "react-router";
import { Icon } from "../components/Icon.tsx";
import { kcalText } from "../utils/format.ts";
import { errorText, t } from "../i18n.ts";
import { getHistory } from "../services/nutrition.ts";
import type { Day, DaySummary } from "shared/modules/nutrition/types/day";

const RATINGS: Day["rating"][] = ["veryGood", "good", "mid"];
const WEEKDAYS = ["L", "M", "M", "J", "V", "S", "D"];

const pad = (value: number): string => String(value).padStart(2, "0");
const monthKey = (date: Date): string => `${date.getFullYear()}-${pad(date.getMonth() + 1)}`;
const shiftMonth = (key: string, by: number): string => {
  const [year, month] = key.split("-").map(Number);
  return monthKey(new Date(year, month - 1 + by, 1));
};

/** Rating key of a day; a day without kcal target is "none". */
const toneOf = (item: DaySummary): Day["rating"] | "none" => (item.targetKcal > 0 ? item.rating : "none");

export const HistoryPage = (): ReactElement => {
  const [params, setParams] = useSearchParams();
  const [days, setDays] = useState<DaySummary[] | null>(null);
  const [error, setError] = useState("");

  const now = new Date();
  const current = monthKey(now);
  const todayKey = `${current}-${pad(now.getDate())}`;
  const month = /^\d{4}-\d{2}$/.test(params.get("month") ?? "") ? params.get("month")! : current;
  const rating = RATINGS.find((item) => item === params.get("rating")) ?? null;

  useEffect(() => {
    let cancel = false;
    getHistory()
      .then((list) => {
        if (!cancel) setDays(list);
      })
      .catch((err: unknown) => {
        if (!cancel) setError(errorText(err));
      });
    return () => {
      cancel = true;
    };
  }, []);

  const go = (next: { month?: string; rating?: string | null }): void => {
    const query = new URLSearchParams(params);
    if (next.month !== undefined) query.set("month", next.month);
    if (next.rating !== undefined) {
      if (next.rating) query.set("rating", next.rating);
      else query.delete("rating");
    }
    setParams(query, { replace: true });
  };

  const [year, monthIndex] = month.split("-").map(Number);
  const first = new Date(year, monthIndex - 1, 1);
  const length = new Date(year, monthIndex, 0).getDate();
  const lead = (first.getDay() + 6) % 7;
  const byDate = new Map((days ?? []).filter((item) => item.date.startsWith(month)).map((item) => [item.date, item]));
  const logged = [...byDate.values()];
  const average = logged.length ? logged.reduce((sum, item) => sum + item.eatenKcal, 0) / logged.length : 0;
  const count = (key: Day["rating"]): number => logged.filter((item) => toneOf(item) === key).length;
  const title = first.toLocaleDateString("fr-FR", { month: "long", year: "numeric" });

  return (
    <>
      <div className="page-head">
        <h1 className="t-large-title">{t("day.history")}</h1>
        {month !== current && (
          <button className="pill" type="button" onClick={() => go({ month: current })}>{t("history.thisMonth")}</button>
        )}
      </div>

      {error && <p className="t-footnote error" role="alert">{error}</p>}

      <div className="history-grid">
      <section className="card calendar" aria-label={title}>
        <div className="cal-head">
          <button className="icon-btn" type="button" aria-label={t("history.previous")} onClick={() => go({ month: shiftMonth(month, -1) })}>
            <Icon name="left" />
          </button>
          <h2 className="capitalize">{title}</h2>
          <button
            className="icon-btn"
            type="button"
            aria-label={t("history.next")}
            onClick={() => go({ month: shiftMonth(month, 1) })}
          >
            <Icon name="right" />
          </button>
        </div>

        <div className="cal-grid">
          {WEEKDAYS.map((label, index) => (
            <span className="cal-weekday t-footnote t-secondary" key={index}>{label}</span>
          ))}
          {Array.from({ length: lead }, (_, index) => <span key={`lead-${index}`} />)}
          {Array.from({ length }, (_, index) => {
            const date = `${month}-${pad(index + 1)}`;
            const item = byDate.get(date);
            const isToday = date === todayKey;
            const faded = rating !== null && (!item || toneOf(item) !== rating);
            const className = [
              "cal-day",
              item ? `cal-day--${toneOf(item)}` : "",
              isToday ? "cal-day--today" : "",
              faded ? "cal-day--faded" : "",
            ].join(" ");
            const content = (
              <>
                <span className="cal-num">{index + 1}</span>
                {item && <span className="cal-kcal">{kcalText(item.eatenKcal)}</span>}
              </>
            );

            return (
              <Link className={className} key={date} to="/" state={isToday ? null : { date }} aria-label={date}>{content}</Link>
            );
          })}
        </div>
      </section>

      <aside className="stack-lg">
      <section className="stack" aria-label={t("history.filters")}>
        <h2>{t("history.filters")}</h2>
        <div className="actions actions--tight">
          <button className="pill" type="button" aria-pressed={rating === null} onClick={() => go({ rating: null })}>
            {t("history.all")} · {logged.length}
          </button>
          {RATINGS.map((key) => (
            <button className={`pill pill--${key}`} type="button" key={key} aria-pressed={rating === key} onClick={() => go({ rating: rating === key ? null : key })}>
              {t(`day.rating.${key}`)} · {count(key)}
            </button>
          ))}
        </div>
      </section>

      <section className="card stats" aria-label={t("history.summary")}>
        <div>
          <strong>{logged.length}</strong>
          <span className="t-footnote t-secondary">{t("history.logged")}</span>
        </div>
        <div>
          <strong>{kcalText(average)}</strong>
          <span className="t-footnote t-secondary">{t("history.average")}</span>
        </div>
        <div>
          <strong>{logged.length ? Math.round((count("veryGood") / logged.length) * 100) : 0} %</strong>
          <span className="t-footnote t-secondary">{t("history.veryGoodShare")}</span>
        </div>
      </section>

      </aside>
      </div>

      {!days && !error && <p className="t-body">{t("app.loading")}</p>}
    </>
  );
};
