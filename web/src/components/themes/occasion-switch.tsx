"use client";

import type { Occasion } from "@/lib/themes/builder/types";

/**
 * «زفاف | عقد قران» — which occasion the gallery is showing. Every design
 * carries both cards, so the switch only changes the wording the previews
 * print and the occasion a draft started from here is born as.
 */
export function OccasionSwitch({
  value,
  onChange,
  labels,
  tone = "light",
}: {
  value: Occasion;
  onChange: (occasion: Occasion) => void;
  labels: Record<Occasion, string>;
  /** `dark` sits on the preview's artwork: white glass instead of the page's own colours. */
  tone?: "light" | "dark";
}) {
  const options: Occasion[] = ["wedding", "milka"];
  return (
    <div
      role="radiogroup"
      className={
        tone === "dark"
          ? "inline-flex rounded-full bg-black/40 p-1 backdrop-blur"
          : "inline-flex rounded-full border border-border bg-surface p-1"
      }
    >
      {options.map((option) => {
        const active = option === value;
        return (
          <button
            key={option}
            type="button"
            role="radio"
            aria-checked={active}
            onClick={() => onChange(option)}
            className={
              "h-9 rounded-full px-5 text-sm font-medium transition-colors " +
              (active
                ? tone === "dark" ? "bg-white text-black" : "bg-accent text-accent-fg"
                : tone === "dark" ? "text-white/80 hover:text-white" : "text-fg-muted hover:text-accent")
            }
          >
            {labels[option]}
          </button>
        );
      })}
    </div>
  );
}
