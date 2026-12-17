/**
 * A food's picture, or its initial when it has none or the picture fails to load.
 * @author Axel Fortunato
 */

import { useState, type ReactElement } from "react";
import type { Food } from "shared/modules/nutrition/types/food";
import { NEUTRAL_IMAGE } from "./FoodForm.tsx";

export const FoodAvatar = ({ food }: { food: Food }): ReactElement => {
  const [broken, setBroken] = useState(false);

  return (
    <span className="avatar" aria-hidden="true">
      {food.imageUrl !== NEUTRAL_IMAGE && !broken ? (
        <img src={food.imageUrl} alt="" loading="lazy" onError={() => setBroken(true)} />
      ) : (
        food.name.slice(0, 1).toLocaleUpperCase("fr")
      )}
    </span>
  );
};
