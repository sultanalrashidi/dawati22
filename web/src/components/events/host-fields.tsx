"use client";

import { useState } from "react";
import { useEventType } from "@/components/events/event-type-gate";
import type { Dictionary } from "@/lib/i18n/get-dictionary";
import { DEFAULT_HOST_MODE, type HostModeKind } from "@/lib/themes/builder/content";

const FIELD =
  "h-11 rounded-lg border border-border bg-bg px-3 text-fg outline-none focus:border-accent";
const AREA = "rounded-lg border border-border bg-bg px-3 py-2 text-fg outline-none focus:border-accent";

/** What the host block starts out holding when the form is an edit. */
export interface HostValues {
  hostMode: HostModeKind;
  groomMotherAr: string;
  brideMotherAr: string;
  hostLineAr: string;
}

/** Who invites in the template mode: both mothers, or one of them alone. */
type Inviter = "both" | "bride" | "groom";
const INVITERS: readonly Inviter[] = ["both", "bride", "groom"];

/** An edit opens on whichever mothers the saved invitation names. */
function inviterOf(defaults: HostValues | undefined): Inviter {
  const groom = defaults?.groomMotherAr.trim() ?? "";
  const bride = defaults?.brideMotherAr.trim() ?? "";
  if (bride && !groom) return "bride";
  if (groom && !bride) return "groom";
  return "both";
}

/**
 * The host (الداعي) block. The host of a women's-section invitation is always
 * the two mothers, so the default mode asks only for their kunyas and the
 * server composes "تتشرف والدة العريس … ووالدة العروس …" from them; the free
 * mode is for a family that wants the line worded its own way.
 *
 * Both modes' inputs stay mounted and post together — a mother's name typed
 * before switching to free text is still there on switching back — and only
 * the visible mode's inputs carry `required` and `minLength`: a hidden
 * field that fails validation would block the whole form from submitting
 * with nothing on screen to explain why (the browser cannot focus it). The server keeps the chosen
 * mode's fields and nulls the other's (`readHost` in lib/events/form.ts).
 */
export function HostFields({
  f,
  defaults,
}: {
  f: Dictionary["events"]["form"];
  defaults?: HostValues;
}) {
  const [mode, setMode] = useState<HostModeKind>(defaults?.hostMode ?? DEFAULT_HOST_MODE);
  // A عقد قران may name no host: its card then invites as «نتشرّف بدعوتكم».
  const milka = useEventType() === "ENGAGEMENT";
  const template = mode === "TEMPLATE";
  const [who, setWho] = useState<Inviter>(() => inviterOf(defaults));
  const askGroomMother = template && who !== "bride";
  const askBrideMother = template && who !== "groom";

  return (
    <fieldset className="flex flex-col gap-4 rounded-xl border border-border p-4">
      <legend className="px-1 text-xs text-fg-muted">{f.hostHeading}</legend>

      <div className="flex flex-col gap-2 text-sm">
        <span className="text-fg-muted">{f.hostModeLabel}</span>
        <label className="flex items-center gap-2">
          <input
            type="radio"
            name="hostMode"
            value="TEMPLATE"
            checked={template}
            onChange={() => setMode("TEMPLATE")}
          />
          {f.hostModeTemplate}
        </label>
        <label className="flex items-center gap-2">
          <input
            type="radio"
            name="hostMode"
            value="FREE"
            checked={!template}
            onChange={() => setMode("FREE")}
          />
          {f.hostModeFree}
        </label>
      </div>

      <div className={template ? "flex flex-col gap-2 text-sm" : "hidden"}>
        <span className="text-fg-muted">{f.hostWhoLabel}</span>
        <div className="flex flex-wrap gap-x-5 gap-y-2">
          {INVITERS.map((option) => (
            <label key={option} className="flex items-center gap-2">
              <input type="radio" name="hostWho" value={option} checked={who === option} onChange={() => setWho(option)} />
              {option === "both" ? f.hostWhoBoth : option === "bride" ? f.hostWhoBride : f.hostWhoGroom}
            </label>
          ))}
        </div>
      </div>

      <div className={template ? "flex flex-col gap-2 text-sm" : "hidden"}>
        <div className={askGroomMother && askBrideMother ? "grid grid-cols-2 gap-4" : "grid grid-cols-1 gap-4"}>
          <label className={askGroomMother ? "flex flex-col gap-1.5" : "hidden"}>
            <span className="text-fg-muted">{f.groomMotherLabel}</span>
            <input
              name="groomMotherAr"
              // A mother who is not inviting is not posted at all, so the
              // server stores her as null and the card names the other alone.
              disabled={!askGroomMother}
              required={askGroomMother && !milka}
              minLength={askGroomMother ? 2 : undefined}
              placeholder={f.groomMotherPlaceholder}
              defaultValue={defaults?.groomMotherAr ?? ""}
              className={FIELD}
            />
          </label>
          <label className={askBrideMother ? "flex flex-col gap-1.5" : "hidden"}>
            <span className="text-fg-muted">{f.brideMotherLabel}</span>
            <input
              name="brideMotherAr"
              disabled={!askBrideMother}
              required={askBrideMother && !milka}
              minLength={askBrideMother ? 2 : undefined}
              placeholder={f.brideMotherPlaceholder}
              defaultValue={defaults?.brideMotherAr ?? ""}
              className={FIELD}
            />
          </label>
        </div>
        <span className="text-xs text-fg-muted">{milka ? f.hostTemplateHintMilka : f.hostTemplateHint}</span>
      </div>

      <label className={template ? "hidden" : "flex flex-col gap-1.5 text-sm"}>
        <span className="text-fg-muted">{f.hostLineLabel}</span>
        <textarea
          name="hostLineAr"
          required={!template}
          minLength={template ? undefined : 5}
          rows={2}
          placeholder={f.hostLinePlaceholder}
          defaultValue={defaults?.hostLineAr ?? ""}
          className={AREA}
        />
        <span className="text-xs text-fg-muted">{f.hostLineHint}</span>
      </label>
    </fieldset>
  );
}
