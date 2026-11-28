"use client";

import { useEffect, useRef, useState } from "react";
import type { Dictionary } from "@/lib/i18n/get-dictionary";
import { PERSONAL_NOTE_PRESETS } from "@/lib/themes/builder/content";

const FIELD =
  "h-11 rounded-lg border border-border bg-bg px-3 text-fg outline-none focus:border-accent";

/**
 * The personal line at the foot of the milka card («لحضورك طابع خاص…»): none,
 * one of the ready-made lines, or her own words. The INPUT is what posts
 * (`personalNoteAr`); the select is only a shortcut, as in the closing field.
 *
 * It only means something on a عقد قران, so it follows the form's own `type`
 * field and hides itself — posting nothing — for any other occasion.
 */
export function PersonalNoteField({
  f,
  defaultValue,
  defaultType,
}: {
  f: Dictionary["events"]["form"];
  defaultValue?: string | null;
  defaultType?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [type, setType] = useState(defaultType ?? "WEDDING");
  const presets: readonly string[] = PERSONAL_NOTE_PRESETS;
  const [value, setValue] = useState<string>(() => defaultValue?.trim() ?? "");
  // "Her own words" is a mode, not a value: picking it must open an empty box.
  const [custom, setCustom] = useState(() => Boolean(value) && !presets.includes(value));
  const preset = custom ? "custom" : value;

  // The type is picked elsewhere in the same form (a radio or a select named
  // `type`), so listen to the form rather than threading state through it.
  useEffect(() => {
    const form = ref.current?.closest("form");
    if (!form) return;
    const read = () => {
      const field = new FormData(form).get("type");
      if (typeof field === "string" && field) setType(field);
    };
    read();
    form.addEventListener("change", read);
    return () => form.removeEventListener("change", read);
  }, []);

  const shown = type === "ENGAGEMENT";
  return (
    <div ref={ref} className={shown ? "flex flex-col gap-2 text-sm" : "hidden"}>
      <span className="text-fg-muted">{f.personalNoteLabel}</span>
      <select
        aria-label={f.personalNoteLabel}
        value={preset}
        onChange={(e) => {
          const next = e.target.value;
          setCustom(next === "custom");
          if (next === "custom") setValue(presets.includes(value) ? "" : value);
          else setValue(next);
        }}
        className={FIELD}
      >
        <option value="">{f.personalNoteNone}</option>
        {PERSONAL_NOTE_PRESETS.map((line) => (
          <option key={line} value={line}>
            {line}
          </option>
        ))}
        <option value="custom">{f.personalNoteCustom}</option>
      </select>
      {preset !== "" && (
        <input
          name="personalNoteAr"
          aria-label={f.personalNoteLabel}
          value={value}
          disabled={!shown}
          maxLength={120}
          onChange={(e) => setValue(e.target.value)}
          className={FIELD}
        />
      )}
      <span className="text-xs text-fg-muted">{f.personalNoteHint}</span>
    </div>
  );
}
