/**
 * The app's single icon set: 24px stroke icons drawn with currentColor.
 * @author Axel Fortunato
 */

import type { ReactElement } from "react";

const PATHS = {
  plus: "M12 5v14M5 12h14",
  edit: "M12 20h9M16.5 3.5a2.12 2.12 0 0 1 3 3L7 19l-4 1 1-4Z",
  trash: "M3 6h18M8 6V4h8v2M19 6l-1 14H6L5 6M10 11v6M14 11v6",
  search: "M11 18a7 7 0 1 0 0-14 7 7 0 0 0 0 14ZM21 21l-4.3-4.3",
  close: "M18 6 6 18M6 6l12 12",
  minus: "M5 12h14",
  left: "M15 18l-6-6 6-6",
  right: "M9 18l6-6-6-6",
  day: "M3 10.5 12 3l9 7.5V21h-6v-6H9v6H3Z",
  calendar: "M5 5h14a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2ZM3 10h18M8 3v4M16 3v4",
  food: "M7 3v18M4 3v5a3 3 0 0 0 6 0V3M17 21V3c-2.2 0-4 2.7-4 6.5S14.8 15 17 15",
  user: "M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8ZM4 21a8 8 0 0 1 16 0",
  target: "M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18ZM12 16a4 4 0 1 0 0-8 4 4 0 0 0 0 8ZM12 12h.01",
  lock: "M6 11h12a2 2 0 0 1 2 2v6a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2v-6a2 2 0 0 1 2-2ZM8 11V7a4 4 0 0 1 8 0v4",
  download: "M12 3v12M7 10l5 5 5-5M5 21h14",
  logout: "M15 3h4a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-4M10 17l5-5-5-5M15 12H3",
  kcal: "M12 22a7 7 0 0 0 7-7c0-4-3-6.5-4.5-9.5-.7 2.2-1.8 3.5-3.5 3.5 0-2.7-1-5-3-7 0 4-3 6.5-3 13a7 7 0 0 0 7 7Z",
  carbs: "M4 19h16a1 1 0 0 0 1-1v-2c0-5-4-9-9-9s-9 4-9 9v2a1 1 0 0 0 1 1ZM8 10.5l1.5 3M12 9.5v3.5M16 10.5l-1.5 3",
  proteins: "M6 6v12M18 6v12M3 9v6M21 9v6M6 12h12",
  fats: "M12 2c-3 0-5 4.5-6 8.5C5 15 6.5 22 12 22s7-7 6-11.5C17 6.5 15 2 12 2ZM12 18a3 3 0 1 0 0-6 3 3 0 0 0 0 6Z",
} as const;

export type IconName = keyof typeof PATHS;

export const Icon = ({ name, size = 20 }: { name: IconName; size?: number }): ReactElement => (
  <svg
    className="icon"
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth={2}
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    <path d={PATHS[name]} />
  </svg>
);
