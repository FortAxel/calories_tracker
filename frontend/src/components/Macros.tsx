/**
 * The chip row that shows kcal and macros, each with its icon, everywhere in the app.
 * @author Axel Fortunato
 */

import type { ReactElement } from "react";
import { gramText, kcalOf, kcalText, MACROS } from "../utils/format.ts";
import { t } from "../i18n.ts";
import type { Macros } from "shared/modules/nutrition/types/macronutrients";
import { Icon } from "./Icon.tsx";

/** kcal then each macro in grams. Without `kcal`, it is estimated from the macros (4/4/9). */
export const MacroChips = ({ macros, kcal = kcalOf(macros) }: { macros: Macros; kcal?: number }): ReactElement => (
  <span className="macro-chips t-footnote">
    <span className="chip chip--kcal">
      <Icon name="kcal" size={14} />
      {kcalText(kcal)} kcal
    </span>
    {MACROS.map((macro) => (
      <span className={`chip chip--${macro.key}`} key={macro.key} title={t(macro.label)}>
        <Icon name={macro.key} size={14} />
        <span className="sr-only">{t(macro.label)}</span>
        {gramText(macros[macro.key])} g
      </span>
    ))}
  </span>
);
