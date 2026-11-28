import type { CoupleInput } from "@/lib/themes/builder/content";

/**
 * The occasions the product delivers: a wedding and a عقد قران (ملكة) — the
 * `ENGAGEMENT` type. Both ask for a groom and a bride and use the same designs.
 */
export function isCoupleOccasion(type: string | null | undefined): boolean {
  return type === "WEDDING" || type === "ENGAGEMENT";
}

/**
 * The event's own name, composed from the primary couple — groom first, as
 * everywhere the two are printed together.
 *
 * A draft never asks for an event name: "حفل زفاف فهد ونورة" is what she
 * would type anyway, and one fewer field stands between her and the preview.
 *
 * Arabic writes the "و" joined to the word it links — "فهد ونورة", not
 * "فهد و نورة". It keeps its space only before a name that is not in Arabic
 * script (the English name standing in for a missing Arabic one): "وNoura"
 * would glue a right-to-left letter onto a left-to-right word.
 */
export function composeWeddingName(couples: readonly CoupleInput[], milka = false): string {
  const [couple] = couples;
  const groom = couple.groomNameAr?.trim() || couple.groomNameEn.trim();
  const bride = couple.brideNameAr?.trim() || couple.brideNameEn.trim();
  const and = /^\p{Script=Arabic}/u.test(bride) ? "و" : "و ";
  // A عقد قران (ملكة) is named for what it is: «عقد قران فهد ونورة».
  return `${milka ? "عقد قران" : "حفل زفاف"} ${groom} ${and}${bride}`;
}

/**
 * The name a submitted form saves — composed for a wedding, typed for anything
 * else.
 *
 * A wedding is named after its couple at every door: the draft page, the create
 * form, the customer's edit and support's. It used to be composed on the draft
 * page alone and typed into a field of its own on the other three, and a field
 * is a copy: correcting the groom's name in the admin rewrote him on the
 * invitation, in the share text and on the seal, while `name` kept the name he
 * was entered under. The two places that print `name` rather than the couple —
 * the calendar file's SUMMARY and the wallet pass's "المناسبة" — then went on
 * naming a man the wedding was no longer for.
 *
 * Other occasions keep what was typed: "حفل زفاف" is not a graduation.
 */
export function eventNameFor({
  isWedding,
  isMilka = false,
  couples,
  typed,
}: {
  isWedding: boolean;
  /** A عقد قران (ملكة) is a couple's occasion too, named after them the same way. */
  isMilka?: boolean;
  couples: readonly CoupleInput[];
  typed: string;
}): string {
  if ((isWedding || isMilka) && couples.length > 0) return composeWeddingName(couples, isMilka);
  return typed;
}
