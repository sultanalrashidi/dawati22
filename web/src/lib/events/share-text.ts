/**
 * The invitation sentence as ONE readable line, for places that cannot render
 * the card: the WhatsApp message a host sends, the ICS calendar DESCRIPTION,
 * the hand-coded pass cards' `invitationTextAr` prop.
 *
 * Pure and dependency-free on purpose — it is imported from server components,
 * route handlers and client components alike, so it must not pull in the
 * Prisma client (`@/lib/events/service` is `server-only`).
 */

import {
  composeHostLine,
  coupleLineFor,
  INVITE_VERB,
  MILKA_INVITE_VERB,
  namesHost,
  type CoupleInput,
  type InvitationTextFields,
} from "@/lib/themes/builder/content";

/**
 * Anything shaped enough to write the invitation line: the wording columns,
 * the singular couple columns Event has always carried, and (optionally) the
 * EventCouple rows. Every wording field is optional so a query that selected
 * only the legacy columns still compiles — it then gets a host-less line.
 */
export interface ShareTextSource extends Partial<InvitationTextFields> {
  invitationTextAr?: string | null;
  groomNameEn: string;
  brideNameEn: string;
  groomNameAr: string | null;
  groomFamilyAr: string | null;
  brideNameAr: string | null;
  brideFamilyAr: string | null;
  couples?: readonly (CoupleInput & { sortOrder?: number })[] | null;
  /**
   * `ENGAGEMENT` is a عقد قران (ملكة), worded as its card is. Required: a query
   * that left it out compiled, and sent milka guests a wedding's sentence.
   */
  type: string;
}

/**
 * The event's couples, ordered and never empty — the same rule as
 * `couplesFor` in the (server-only) event service, restated here so this file
 * stays importable from the client.
 */
function couplesOf(event: ShareTextSource): CoupleInput[] {
  const rows = event.couples ?? [];
  if (rows.length > 0) {
    return [...rows]
      .sort((a, b) => (a.sortOrder ?? 0) - (b.sortOrder ?? 0))
      .map((couple) => ({
        groomNameEn: couple.groomNameEn,
        brideNameEn: couple.brideNameEn,
        groomNameAr: couple.groomNameAr,
        groomFamilyAr: couple.groomFamilyAr,
        brideNameAr: couple.brideNameAr,
        brideFamilyAr: couple.brideFamilyAr,
      }));
  }
  return [
    {
      groomNameEn: event.groomNameEn,
      brideNameEn: event.brideNameEn,
      groomNameAr: event.groomNameAr,
      groomFamilyAr: event.groomFamilyAr,
      brideNameAr: event.brideNameAr,
      brideFamilyAr: event.brideFamilyAr,
    },
  ];
}

/** Collapse any line breaks and runs of spaces into single spaces. */
function flatten(text: string): string {
  return text.replace(/\s+/g, " ").trim();
}

/**
 * The composed invitation sentence on one line, e.g.
 * "تتشرف أم عبدالله وأم سعد بدعوتكم لحضور حفل زفاف فيصل على نورة".
 * A joint wedding lists its couples separated by "،".
 */
export function composedShareLine(event: ShareTextSource): string {
  const couples = couplesOf(event)
    .map((couple) => flatten(coupleLineFor(couple, event.coupleFormat)))
    .filter(Boolean)
    .join("، ");
  // The message says what the card says: «تتشرف أم سلطان بدعوتكم
  // لحضور عقد قران…» when a host is named, else the family's own «نتشرّف».
  if (event.type === "ENGAGEMENT") {
    const pairs = couplesOf(event)
      .map((couple) => [couple.groomNameAr?.trim() || couple.groomNameEn, couple.brideNameAr?.trim() || couple.brideNameEn].filter(Boolean).join(" و "))
      .filter(Boolean)
      .join("، ");
    const invite = namesHost(event) ? `${flatten(composeHostLine(event))} ${MILKA_INVITE_VERB}` : `نتشرّف ${MILKA_INVITE_VERB}`;
    return [invite, pairs].filter(Boolean).join(" ");
  }
  return [flatten(composeHostLine(event)), INVITE_VERB, couples].filter(Boolean).join(" ");
}

/**
 * What to say for this event in plain text: the composed invitation sentence,
 * and under it the host's own extra text when she wrote one.
 *
 * The field is labelled "نص إضافي" — *additional* text — and the invitation
 * card prints it that way, under the composed line. This used to REPLACE the
 * sentence rather than follow it, so the moment a host typed a few words of
 * her own, every WhatsApp message and every calendar entry went out carrying
 * neither mother's name nor the couple's — from a number most guests have not
 * saved.
 */
export function invitationShareText(event: ShareTextSource): string {
  const own = event.invitationTextAr?.trim();
  return [composedShareLine(event), own].filter(Boolean).join("\n");
}
