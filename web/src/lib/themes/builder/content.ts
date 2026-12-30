/**
 * Design/data separation: the layout document says *where* a field prints, this
 * says *what* it prints. Nothing here is baked into an image, so one design
 * serves every couple.
 *
 * Everything in this file is pure and framework-free: it runs in the guest
 * page (server), the builder editor (client), the WhatsApp/ICS share texts and
 * the OG image alike. The long Arabic strings — the verse, the dua, the
 * standard note lines, the closing presets — live HERE as constants rather
 * than in the i18n dictionaries: they are invitation content, not UI copy,
 * and the same words print whichever language the host's dashboard is in.
 */

import type { ContentField } from "@/lib/themes/builder/types";
import { riyadhDateFormat } from "@/lib/dates";

/**
 * One groom+bride pair. An event carries an ordered list of these — a joint
 * wedding announces more than one couple on the same invitation — with the
 * first treated as primary wherever a single name is needed (the seal
 * monogram, the link preview, the `groomName`/`brideName` fields).
 *
 * The English names are OPTIONAL: "" means "not given", and the Arabic given
 * name stands in wherever a Latin one was expected.
 */
export interface CoupleInput {
  groomNameEn: string;
  brideNameEn: string;
  groomNameAr: string | null;
  groomFamilyAr: string | null;
  brideNameAr: string | null;
  brideFamilyAr: string | null;
}

// ---------------------------------------------------------------------------
// The women's-section wording model
// ---------------------------------------------------------------------------

/** Mirrors the Prisma `InvitationOpening` enum, as plain string literals. */
export type InvitationOpeningKind = "VERSE" | "DUA" | "BASMALA" | "NONE";
export const INVITATION_OPENING_KINDS: readonly InvitationOpeningKind[] = ["VERSE", "DUA", "BASMALA", "NONE"];

/** Mirrors the Prisma `HostMode` enum. */
export type HostModeKind = "TEMPLATE" | "FREE";
export const HOST_MODE_KINDS: readonly HostModeKind[] = ["TEMPLATE", "FREE"];

/** Mirrors the Prisma `CoupleFormat` enum. */
export type CoupleFormatKind = "ALA" | "WAW" | "BRIDE_FOCUS";
export const COUPLE_FORMAT_KINDS: readonly CoupleFormatKind[] = ["ALA", "WAW", "BRIDE_FOCUS"];

/**
 * The event-level columns that drive the composed invitation text. Shaped
 * exactly like the Prisma `Event` columns of the same names so an event row
 * (or a form's parsed values) is assignable without renaming anything.
 */
export interface InvitationTextFields {
  openingKind: InvitationOpeningKind;
  hostMode: HostModeKind;
  /** Kunya of the groom's mother, e.g. "أم عبدالله" — used when hostMode is TEMPLATE. */
  groomMotherAr: string | null;
  /** Kunya of the bride's mother, e.g. "أم سعد" — used when hostMode is TEMPLATE. */
  brideMotherAr: string | null;
  /** The whole host line, printed verbatim — used when hostMode is FREE. */
  hostLineAr: string | null;
  coupleFormat: CoupleFormatKind;
  /** The closing line; null/empty falls back to `DEFAULT_CLOSING`. */
  closingAr: string | null;
  /** The milka card's personal line («لحضورك طابع خاص…»); null/empty prints none. */
  personalNoteAr?: string | null;
}

/** The three standard-note switches on an event. */
export interface StandardNoteFlags {
  noteNoPhotos?: boolean | null;
  noteNoChildren?: boolean | null;
  noteShowPass?: boolean | null;
}

export const DEFAULT_OPENING_KIND: InvitationOpeningKind = "VERSE";
export const DEFAULT_HOST_MODE: HostModeKind = "TEMPLATE";
export const DEFAULT_COUPLE_FORMAT: CoupleFormatKind = "ALA";

export const BASMALA = "بسم الله الرحمن الرحيم";
export const OPENING_VERSE =
  "﴿وَمِنْ آيَاتِهِ أَنْ خَلَقَ لَكُم مِّنْ أَنفُسِكُمْ أَزْوَاجًا لِّتَسْكُنُوا إِلَيْهَا وَجَعَلَ بَيْنَكُم مَّوَدَّةً وَرَحْمَةً﴾";
export const OPENING_DUA = "بارك الله لهما وبارك عليهما وجمع بينهما في خير";

/** The host line's lead, and the roles that stand in only when neither mother is named. */
export const HOST_LINE_LEAD = "تتشرف";
export const HOST_LINE_GROOM_MOTHER = "والدة العريس";
export const HOST_LINE_BRIDE_MOTHER = "والدة العروس";

/** The connector between the host line and the couple line. */
export const INVITE_VERB = "بدعوتكم لحضور حفل زفاف";
/** Printed after the couple line, before the date. */
export const INSHALLAH = "وذلك بمشيئة الله تعالى";

export const CLOSING_PRESETS = ["بحضوركم تكتمل فرحتنا", "دعواتكم لهما بالتوفيق", "نسعد بحضوركم", "وبحضوركم يتم لنا الفرح والسرور"] as const;
export type ClosingPreset = (typeof CLOSING_PRESETS)[number];
export const DEFAULT_CLOSING: ClosingPreset = CLOSING_PRESETS[0];

/**
 * The track every invitation opens with unless the customer picks her own.
 *
 * It starts on the guest's tap that opens the envelope — never on page load,
 * which every mobile browser silently refuses (see background-music.tsx). That
 * tap is a real user gesture, so the sound actually plays, and it begins with
 * the reveal rather than over a closed envelope.
 *
 * The owner's choice since 2026-09-13: a TikTok clip, played as sound only.
 * Stored in the same shape as a customer's song — see lib/music/track.ts.
 */
export const DEFAULT_MUSIC_TRACK = "tiktok:7563365143522970888";

/**
 * House tracks that came before the current one. Drafts were born holding the
 * house track in their song field, so a row still carrying a retired one never
 * chose it — it plays today's house track, and starts with the reveal.
 */
const RETIRED_HOUSE_TRACKS: readonly string[] = ["LDnUX_mwx2Q"];

/**
 * True when the invitation plays the house track because the customer never
 * picked a song: an empty field, or a retired house track left over from the
 * draft she started with. The house track in these cases always starts with
 * the reveal — there is no preference of hers to respect.
 */
export function isUnchosenMusic(stored: string | null | undefined): boolean {
  return !stored || RETIRED_HOUSE_TRACKS.includes(stored);
}

/** The track that actually plays: hers if she chose one, else the house track. */
export function musicToPlay(stored: string | null | undefined): string {
  return isUnchosenMusic(stored) ? DEFAULT_MUSIC_TRACK : (stored as string);
}

// ---------------------------------------------------------------------------
// The card layout (2026-11): the owner's reference card
// ---------------------------------------------------------------------------

/**
 * The short verse that opens the card in place of the Quran verse, one line
 * per line. The tatweel is set by hand so the three lines run to a similar
 * width, the way the calligrapher's reference card justifies them.
 */
export const PRELUDE_LINES = [
  "حلّـت علينـا مناسبـة سعيـدة",
  "فحـقّ علينـا أن ندعوكـم لهـا",
  "بحـروفٍ يملؤهـا الحـبّ والتقديـر",
] as const;

/** Above the two names, by who invites. Third person to the guest ("ابنكم"). */
const TAGS = {
  brideMother: { first: "ابنتي الغالية", second: "ابنكم الكريم" },
  groomMother: { first: "ابني الغالي", second: "ابنتكم الغالية" },
  both: { first: "ابننا الغالي", second: "ابنتنا الغالية" },
} as const;

const TATWEEL = "\u0640";
/** Letters that never join the letter after them — no tatweel can follow them. */
const NON_FORWARD_JOINING = new Set([..."اأإآٱدذرزوؤةء"]);
const ARABIC_LETTER = /[\u0621-\u064A]/;

/**
 * Stretch a name with tatweel (كشيدة) at its LAST joint, as a calligrapher
 * draws a name on a card: «رفيف» → «رفيـــف», «عصام» → «عصـــام»,
 * «أم عبدالله» → «أم عبـــدالله». Only the last word is stretched; the lam-alef
 * pair and the word «الله» are never split, since tatweel would break their
 * ligatures. A name with no joint (all non-joining letters) is returned as is.
 */
export function stretchName(name: string, count = 3): string {
  const words = name.trim().split(/\s+/);
  const word = words[words.length - 1] ?? "";
  const chars = [...word];
  const allah = word.indexOf("الله");
  for (let i = chars.length - 2; i >= 0; i--) {
    const c = chars[i];
    const next = chars[i + 1];
    if (!ARABIC_LETTER.test(c) || !ARABIC_LETTER.test(next)) continue;
    if (NON_FORWARD_JOINING.has(c)) continue;
    if (c === "ل" && "اأإآ".includes(next)) continue;
    if (allah >= 0 && i >= allah) continue;
    chars.splice(i + 1, 0, TATWEEL.repeat(count));
    words[words.length - 1] = chars.join("");
    return words.join(" ");
  }
  return name;
}

/** Who the template host line names: one mother, the other, both, or neither. */
function inviter(input: Partial<InvitationTextFields>): "groomMother" | "brideMother" | "both" | "free" {
  if ((input.hostMode ?? DEFAULT_HOST_MODE) === "FREE") return "free";
  const groom = clean(input.groomMotherAr);
  const bride = clean(input.brideMotherAr);
  if (bride && !groom) return "brideMother";
  if (groom && !bride) return "groomMother";
  return "both";
}

/**
 * The card's host block and the two names under their tags. The inviting
 * mother's own child is named FIRST (on the right) — the owner's decision of
 * 2026-11-27 — so a card from the bride's mother leads with the bride. With
 * both mothers, or neither, the groom leads as before.
 */
export function composeCardParts(input: InvitationContentInput): Pick<
  ResolvedContent,
  "hostLead" | "hostNames" | "firstTag" | "firstName" | "secondTag" | "secondName"
> {
  const who = inviter(input);
  const couple = input.couples[0] ?? EMPTY_COUPLE;
  const groom = stretchName(groomGivenName(couple));
  const bride = stretchName(brideGivenName(couple));
  if (who === "free") {
    return { hostLead: "", hostNames: clean(input.hostLineAr), firstTag: "", firstName: groom, secondTag: "", secondName: bride };
  }
  const mothers = [clean(input.groomMotherAr), clean(input.brideMotherAr)].filter(Boolean);
  const hostNames = mothers.length > 0
    ? mothers.map((m) => stretchName(m)).join(" و ")
    : `${HOST_LINE_GROOM_MOTHER} و${HOST_LINE_BRIDE_MOTHER}`;
  const tags = TAGS[who];
  const brideFirst = who === "brideMother";
  return {
    hostLead: HOST_LINE_LEAD,
    hostNames,
    firstTag: tags.first,
    firstName: brideFirst ? bride : groom,
    secondTag: tags.second,
    secondName: brideFirst ? groom : bride,
  };
}

const WEEKDAY_FORMATTER = riyadhDateFormat("ar-SA", { weekday: "long" });
const HOUR_FORMATTER = riyadhDateFormat("en-GB", { hour: "2-digit", hourCycle: "h23" });
const HIJRI_NUMERIC = riyadhDateFormat("en-u-ca-islamic-umalqura-nu-latn", { day: "2-digit", month: "2-digit", year: "numeric" });
const GREGORIAN_NUMERIC = riyadhDateFormat("en-u-ca-gregory-nu-latn", { day: "2-digit", month: "2-digit", year: "numeric" });

function numericDate(formatter: Intl.DateTimeFormat, date: Date): string {
  const parts = Object.fromEntries(formatter.formatToParts(date).map((p) => [p.type, p.value]));
  return `${parts.day} . ${parts.month} . ${parts.year}`;
}

/** «وذلك بمشيئة الله مساء يوم الجمعة» — morning before noon, evening after. */
export function dateLeadFor(date: Date): string {
  const hour = Number(HOUR_FORMATTER.format(date));
  return `وذلك بمشيئة الله ${hour >= 12 ? "مساء" : "صباح"} يوم ${WEEKDAY_FORMATTER.format(date)}`;
}

/**
 * «06 . 07 . 1447   الموافق   26 . 12 . 2025» in Latin digits. In a
 * right-to-left line the Hijri date sits on the right and reads day first.
 */
export function dateNumericFor(date: Date): string {
  return `${numericDate(HIJRI_NUMERIC, date)}   الموافق   ${numericDate(GREGORIAN_NUMERIC, date)}`;
}

// ---------------------------------------------------------------------------
// The milka (عقد القران) card — trial of 2026-11-28, after the owner's samples
// ---------------------------------------------------------------------------

/**
 * The prelude of a milka card that names no host: it speaks for the family and
 * ends on the invitation itself, as both of the owner's sample cards do.
 */
export const MILKA_PRELUDE_LINES = [
  "حيـن تأتـي مناسباتنـا السعيـدة",
  "نتذكـر من زرع فينا السـرور يومـاً",
  "بحـروفٍ يملؤهـا الحـبّ والتقديـر",
  "نتشـرّف بدعوتكـم لحضـور عقـد قـران",
] as const;

/** The connector on a milka card, and in its share text, after the host's name. */
export const MILKA_INVITE_VERB = "بدعوتكم لحضور عقد قران";

/** Over the bride's name on a milka card, unless her own mother invites. */
const MILKA_BRIDE_TAG = "الغالية";

/** Whether the customer said who invites: a mother's kunya, or her own line. */
export function namesHost(
  input: Pick<Partial<InvitationTextFields>, "hostMode" | "groomMotherAr" | "brideMotherAr" | "hostLineAr">,
): boolean {
  if ((input.hostMode ?? DEFAULT_HOST_MODE) === "FREE") return clean(input.hostLineAr) !== "";
  return clean(input.groomMotherAr) !== "" || clean(input.brideMotherAr) !== "";
}

/**
 * The top of the milka card. With a host it reads as the wedding card does —
 * «تتشرف», her name, the invitation, a tag over each name — and the prelude
 * drops its last line, which would invite a second time. With none, the
 * four-line prelude carries the invitation and the host fields print nothing
 * (the owner's decision of 2026-12-29).
 */
export function composeMilkaParts(input: InvitationContentInput): Pick<
  ResolvedContent,
  | "milkaPreludeOpen" | "milkaPreludeHosted" | "milkaHostLead" | "milkaHostNames"
  | "milkaInviteVerb" | "milkaFirstTag" | "milkaSecondTag"
> {
  if (!namesHost(input)) {
    return {
      milkaPreludeOpen: MILKA_PRELUDE_LINES.join("\n"),
      milkaPreludeHosted: "", milkaHostLead: "", milkaHostNames: "",
      milkaInviteVerb: "", milkaFirstTag: "", milkaSecondTag: "",
    };
  }
  const parts = composeCardParts(input);
  return {
    milkaPreludeOpen: "",
    milkaPreludeHosted: MILKA_PRELUDE_LINES.slice(0, -1).join("\n"),
    milkaHostLead: parts.hostLead,
    milkaHostNames: parts.hostNames,
    milkaInviteVerb: MILKA_INVITE_VERB,
    milkaFirstTag: parts.firstTag,
    // The bride is «الغالية» alone here (the owner's decision of 2026-12-29);
    // her own mother still calls her «ابنتي», and the wedding card is unchanged.
    milkaSecondTag: parts.secondTag === TAGS.groomMother.second || parts.secondTag === TAGS.both.second
      ? MILKA_BRIDE_TAG
      : parts.secondTag,
  };
}

/**
 * Ready-made personal lines for the foot of the milka card; the customer may
 * pick one, write her own, or print none (the owner's decision of 2026-11-28).
 */
export const PERSONAL_NOTE_PRESETS = [
  "لحضورك طابع خاص، لذلك خصصنا هذه الدعوة لك فقط",
  "حضورك يزيد فرحتنا، والدعوة خاصة لشخصك الكريم",
  "دعوتك شخصية، ونسعد بك وحدك بيننا",
] as const;

/** «يوم الخميس», for the date cell of the milka card's details strip. */
export function weekdayLineFor(date: Date): string {
  return `يوم ${WEEKDAY_FORMATTER.format(date)}`;
}

/** «30 . 10 . 2025» — the Gregorian date alone, day first in a right-to-left line. */
export function gregorianNumericFor(date: Date): string {
  return numericDate(GREGORIAN_NUMERIC, date);
}

/** «08 . 05 . 1447 هـ» — the Hijri date alone. */
export function hijriNumericFor(date: Date): string {
  return `${numericDate(HIJRI_NUMERIC, date)} هـ`;
}

export const NOTE_NO_PHOTOS = "نرجو عدم التصوير حفاظاً على خصوصية الحفل";
export const NOTE_NO_CHILDREN = "يرجى عدم اصطحاب الأطفال";
export const NOTE_SHOW_PASS = "الدعوة شخصية — يرجى إبراز رمز الدعوة عند الدخول";

export interface InvitationContentInput extends Partial<InvitationTextFields> {
  guestName: string;
  /** Never empty — callers synthesise a single entry from the legacy columns. */
  couples: CoupleInput[];
  /** Legacy — no longer written by the form. Still printed by the `greeting` field. */
  familiesGreetingAr: string | null;
  /** People on this invitation, the guest included — see `peopleComing`. */
  allowedCount?: number;
  /** Optional extra text under the composed invitation line. */
  invitationTextAr: string;
  /** ISO string — formatted here so server and client agree. */
  eventDate: string;
  locationName: string;
  regionName: string | null;
}

/**
 * The fields that describe ONE couple. Everything else on an invitation is
 * shared, but these six change per pair — so anything printing them has to
 * decide what a joint wedding means, rather than silently showing the first
 * couple and dropping the rest.
 */
export const COUPLE_FIELDS = [
  "groomName",
  "brideName",
  "groomFirstName",
  "brideFirstName",
  "groomNameEn",
  "brideNameEn",
] as const;
export type CoupleField = (typeof COUPLE_FIELDS)[number];

const COUPLE_FIELD_SET: ReadonlySet<string> = new Set(COUPLE_FIELDS);

export function isCoupleField(field: string): field is CoupleField {
  return COUPLE_FIELD_SET.has(field);
}

export type ResolvedContent = Record<ContentField, string> & {
  /**
   * One entry per couple, in order. The flat couple fields above stay pinned
   * to the primary pair — the seal monogram and the link preview genuinely
   * want one name — while anything that should list the whole wedding reads
   * this instead.
   */
  perCouple: Record<CoupleField, string>[];
};

// The full date prints as TWO lines — Hijri (Umm al-Qura) leading with the
// weekday, Gregorian under it — because a Saudi invitation that shows only the
// Gregorian date reads as unfinished. Two lines rather than one long
// "الموافق…" string, so each line stays no wider than the old single-line date
// and existing layouts don't overflow sideways; text layers render `\n` as a
// line break, the same way `coupleNames` grows down the card.
const HIJRI_DATE_FORMATTER = riyadhDateFormat("ar-SA-u-ca-islamic-umalqura", {
  weekday: "long",
  day: "numeric",
  month: "long",
  year: "numeric",
});

const SHORT_DATE_FORMATTER = riyadhDateFormat("ar-SA-u-ca-gregory", {
  day: "numeric",
  month: "long",
  year: "numeric",
});

const TIME_FORMATTER = riyadhDateFormat("ar-SA", {
  hour: "numeric",
  minute: "2-digit",
});

const EMPTY_COUPLE: CoupleInput = {
  groomNameEn: "",
  brideNameEn: "",
  groomNameAr: null,
  groomFamilyAr: null,
  brideNameAr: null,
  brideFamilyAr: null,
};

function clean(value: string | null | undefined): string {
  return value?.trim() ?? "";
}

function joinName(first: string | null, family: string | null, fallback: string): string {
  const parts = [first, family].filter((p): p is string => Boolean(p && p.trim()));
  return parts.length > 0 ? parts.join(" ") : fallback;
}

/** Given name only — Arabic first, English when the Arabic is missing. */
function groomGivenName(couple: CoupleInput): string {
  return clean(couple.groomNameAr) || couple.groomNameEn;
}

function brideGivenName(couple: CoupleInput): string {
  return clean(couple.brideNameAr) || couple.brideNameEn;
}

/**
 * "فيصل العتيبي و نورة القحطاني" for one pair — GROOM FIRST, everywhere the
 * two are printed together.
 */
export function coupleLabel(couple: CoupleInput): string {
  const groom = joinName(couple.groomNameAr, couple.groomFamilyAr, couple.groomNameEn);
  const bride = joinName(couple.brideNameAr, couple.brideFamilyAr, couple.brideNameEn);
  return `${groom} و ${bride}`;
}

// ---------------------------------------------------------------------------
// Composition helpers — shared by the renderer, the share texts and the form
// ---------------------------------------------------------------------------

/**
 * The opening (الافتتاحية) for a kind. VERSE and DUA both lead with the
 * basmala on its own line; NONE prints nothing.
 */
export function openingText(kind: InvitationOpeningKind | null | undefined): string {
  switch (kind ?? DEFAULT_OPENING_KIND) {
    case "VERSE":
      return `${BASMALA}\n${OPENING_VERSE}`;
    case "DUA":
      return `${BASMALA}\n${OPENING_DUA}`;
    case "BASMALA":
      return BASMALA;
    case "NONE":
      return "";
  }
}

/**
 * The host line (سطر الداعي).
 *
 * TEMPLATE composes "تتشرف أم عبدالله وأم سعد" from the two mothers' kunyas,
 * without their roles, as the card does (the owner's decision of 2026-12-29);
 * a missing mother is simply left out. FREE prints `hostLineAr` verbatim.
 * Either way an event with none of it set yields "" — the form makes the
 * fields required, so that only happens for events created before them.
 */
export function composeHostLine(
  input: Pick<Partial<InvitationTextFields>, "hostMode" | "groomMotherAr" | "brideMotherAr" | "hostLineAr">,
): string {
  const mode = input.hostMode ?? DEFAULT_HOST_MODE;
  if (mode === "FREE") return clean(input.hostLineAr);

  const mothers = [clean(input.groomMotherAr), clean(input.brideMotherAr)].filter(Boolean);
  // Neither mother named yet — which is now the normal state of a draft, since
  // the kunyas are no longer asked for before the invitation can be seen.
  // Printing the ROLES alone still yields a complete, correct Arabic sentence
  // ("تتشرف والدة العريس ووالدة العروس بدعوتكم…"), where returning "" would
  // leave the invitation opening with a verb that has no subject.
  if (mothers.length === 0) {
    return `${HOST_LINE_LEAD} ${HOST_LINE_GROOM_MOTHER} و${HOST_LINE_BRIDE_MOTHER}`;
  }
  return `${HOST_LINE_LEAD} ${mothers.join(" و")}`;
}

/**
 * ONE couple's names in the chosen format, groom first:
 *   ALA → "فيصل على نورة"   WAW → "فيصل و نورة"   BRIDE_FOCUS → "فيصل\nعلى نورة"
 * Given names only (Arabic, else English). A pair with only one name filled
 * in prints that name alone instead of a dangling connector.
 */
export function coupleLineFor(couple: CoupleInput, format: CoupleFormatKind | null | undefined): string {
  const bride = brideGivenName(couple);
  const groom = groomGivenName(couple);
  if (!bride || !groom) return bride || groom;
  switch (format ?? DEFAULT_COUPLE_FORMAT) {
    case "ALA":
      return `${groom} على ${bride}`;
    case "WAW":
      return `${groom} و ${bride}`;
    case "BRIDE_FOCUS":
      return `${groom}\nعلى ${bride}`;
  }
}

/** The couple line (سطر العروسين): one line per couple for a joint wedding. */
export function composeCoupleLine(
  input: Pick<InvitationContentInput, "couples"> & Pick<Partial<InvitationTextFields>, "coupleFormat">,
): string {
  return input.couples
    .map((couple) => coupleLineFor(couple, input.coupleFormat))
    .filter(Boolean)
    .join("\n");
}

/**
 * The whole invitation sentence: host line, the fixed verb, the couple line —
 * one per line. An empty host line (legacy event) is skipped rather than left
 * as a blank first line.
 */
export function composeInviteLine(
  input: Pick<InvitationContentInput, "couples"> &
    Pick<Partial<InvitationTextFields>, "hostMode" | "groomMotherAr" | "brideMotherAr" | "hostLineAr" | "coupleFormat">,
): string {
  return [composeHostLine(input), INVITE_VERB, composeCoupleLine(input)].filter(Boolean).join("\n");
}

/** The closing line, with the default preset standing in for an unset one. */
export function closingText(closingAr: string | null | undefined): string {
  return clean(closingAr) || DEFAULT_CLOSING;
}

/**
 * The standard note lines the host switched on, in the order they print:
 * photos, children, entry pass. They go BEFORE the free-text notes.
 */
export function standardNoteLines(flags: StandardNoteFlags | null | undefined): string[] {
  if (!flags) return [];
  const lines: string[] = [];
  if (flags.noteNoPhotos) lines.push(NOTE_NO_PHOTOS);
  if (flags.noteNoChildren) lines.push(NOTE_NO_CHILDREN);
  if (flags.noteShowPass) lines.push(NOTE_SHOW_PASS);
  return lines;
}

/** Standard lines followed by the host's own `notesAr` lines (one per line, blanks dropped). */
export function noteLines(flags: StandardNoteFlags | null | undefined, notesAr: string | null | undefined): string[] {
  const free = (notesAr ?? "")
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean);
  return [...standardNoteLines(flags), ...free];
}

/** The six couple-scoped fields for a single pair. */
function coupleFields(couple: CoupleInput): Record<CoupleField, string> {
  return {
    groomName: joinName(couple.groomNameAr, couple.groomFamilyAr, couple.groomNameEn),
    brideName: joinName(couple.brideNameAr, couple.brideFamilyAr, couple.brideNameEn),
    groomFirstName: groomGivenName(couple),
    brideFirstName: brideGivenName(couple),
    groomNameEn: couple.groomNameEn,
    brideNameEn: couple.brideNameEn,
  };
}

export function resolveContent(input: InvitationContentInput): ResolvedContent {
  const date = new Date(input.eventDate);
  const primary = input.couples[0] ?? EMPTY_COUPLE;
  const groom = joinName(primary.groomNameAr, primary.groomFamilyAr, primary.groomNameEn);
  const bride = joinName(primary.brideNameAr, primary.brideFamilyAr, primary.brideNameEn);
  const perCouple = (input.couples.length > 0 ? input.couples : [EMPTY_COUPLE]).map(coupleFields);
  const hostLine = composeHostLine(input);
  const coupleLine = composeCoupleLine(input);

  return {
    perCouple,
    guestName: input.guestName,
    // A missing/invalid capacity must never become an invented seat count.
    allowedCount: typeof input.allowedCount === "number" && Number.isSafeInteger(input.allowedCount) && input.allowedCount > 0
      ? String(input.allowedCount)
      : "",
    groomName: groom,
    brideName: bride,
    // One pair per line, groom first, so a text layer holding this field grows
    // down the card for a joint wedding instead of running off its edges.
    coupleNames: input.couples.map(coupleLabel).join("\n"),
    // Given name only. The hand-coded pass card prints the couple without
    // family names, so reproducing one needs a field that stops at the first
    // name rather than the joined "name + family" above.
    groomFirstName: groomGivenName(primary),
    brideFirstName: brideGivenName(primary),
    groomNameEn: primary.groomNameEn,
    brideNameEn: primary.brideNameEn,
    // "اسم الداعي" is the composed host line — the two mothers, or the free
    // line. It used to echo the legacy families greeting.
    hostName: hostLine,
    // "هـ" comes from Intl for the Islamic calendar; "م" is appended by hand
    // because Intl leaves the Gregorian year bare, and next to a Hijri line
    // the pair of era marks is what makes each calendar unmistakable.
    eventDate: `${HIJRI_DATE_FORMATTER.format(date)}\n${SHORT_DATE_FORMATTER.format(date)} م`,
    // The full form leads with the weekday and carries both calendars; the
    // compact one is Gregorian only and stays that way — it fills the
    // hand-coded entry pass's narrow date column, where two lines don't fit.
    eventDateShort: SHORT_DATE_FORMATTER.format(date),
    eventTime: TIME_FORMATTER.format(date),
    locationName: input.locationName,
    locationFull: input.regionName ? `${input.locationName} — ${input.regionName}` : input.locationName,
    regionName: input.regionName ?? "",
    invitationText: input.invitationTextAr,
    greeting: input.familiesGreetingAr ?? "",
    opening: openingText(input.openingKind),
    hostLine,
    inviteVerb: INVITE_VERB,
    coupleLine,
    inviteLine: [hostLine, INVITE_VERB, coupleLine].filter(Boolean).join("\n"),
    inshallah: INSHALLAH,
    closing: closingText(input.closingAr),
    prelude: PRELUDE_LINES.join("\n"),
    ...composeCardParts(input),
    inviteVerbShort: INVITE_VERB,
    dateLead: dateLeadFor(date),
    dateNumeric: dateNumericFor(date),
    milkaPrelude: MILKA_PRELUDE_LINES.join("\n"),
    groomStretched: stretchName(groomGivenName(primary)),
    brideStretched: stretchName(brideGivenName(primary)),
    weekdayLine: weekdayLineFor(date),
    dateGregorian: gregorianNumericFor(date),
    dateHijri: hijriNumericFor(date),
    personalNote: clean(input.personalNoteAr),
    ...composeMilkaParts(input),
  };
}

/**
 * Substitute `{field}` placeholders in a static text layer's copy.
 *
 * A template that names couple fields — the entry-pass card's
 * "{brideFirstName} & {groomFirstName}", for instance — is rendered ONCE PER
 * COUPLE and joined with newlines. A joint wedding otherwise printed only the
 * first pair on the pass and quietly dropped the others. With a single couple
 * the output is identical to a plain substitution, so nothing else moves.
 */
export function interpolate(text: string, content: ResolvedContent): string {
  const fill = (source: Record<string, unknown>) =>
    text.replace(/\{(\w+)\}/g, (match, key: string) => {
      const value = source[key];
      return typeof value === "string" ? value : match;
    });

  const keys = [...text.matchAll(/\{(\w+)\}/g)].map(([, key]) => key);
  if (content.perCouple.length > 1 && keys.some(isCoupleField)) {
    return content.perCouple.map((couple) => fill({ ...content, ...couple })).join("\n");
  }
  return fill(content);
}

const COUNT_TOKEN = "{allowedCount}";

/**
 * The lines a static text layer prints: `interpolate`, except for a line that
 * counts people. The invited guest is not her own companion, so a line that
 * says «المرافقين» counts everyone but her, and a guest who comes alone gets
 * no count line at all.
 */
export function staticTextLines(text: string, content: ResolvedContent): string[] {
  const people = Number(content.allowedCount);
  const template = text
    .split("\n")
    .filter((line) => !line.includes(COUNT_TOKEN) || people > 1)
    .map((line) => (line.includes("مرافق") ? line.replaceAll(COUNT_TOKEN, String(people - 1)) : line));
  return template.length > 0 ? interpolate(template.join("\n"), content).split("\n") : [];
}

/**
 * The couple's initials for a seal layer, e.g. "F & N".
 *
 * `maxChars` caps each side, not the whole string — an admin setting 1 wants
 * single letters, and capping the joined result would instead swallow the
 * separator and the second initial.
 *
 * The English names are optional, so a Latin-script seal falls back to the
 * Arabic name's first letter rather than printing a lone separator.
 */
export function initialsFor(
  content: ResolvedContent,
  separator: string,
  maxChars: number,
  script: "latin" | "arabic" = "latin",
  order: "groom-first" | "bride-first" = "groom-first",
): string {
  const groom = script === "latin" ? content.groomNameEn.trim() || content.groomName : content.groomName;
  const bride = script === "latin" ? content.brideNameEn.trim() || content.brideName : content.brideName;
  const cap = Math.max(1, maxChars);
  const initial = (name: string) => [...name.trim()].slice(0, cap).join("");
  const pair = order === "bride-first" ? [bride, groom] : [groom, bride];
  return pair.map(initial).filter(Boolean).join(` ${separator} `);
}

/** Stand-in values so the editor and gallery preview look like a real invitation. */
export const SAMPLE_CONTENT_INPUT: InvitationContentInput = {
  // Not one of the sample mothers below: the host must not be seen inviting herself.
  guestName: "أم فهد",
  allowedCount: 2,
  couples: [
    {
      groomNameEn: "Faisal",
      brideNameEn: "Noura",
      groomNameAr: "فيصل",
      groomFamilyAr: "العتيبي",
      brideNameAr: "نورة",
      brideFamilyAr: "القحطاني",
    },
  ],
  openingKind: "VERSE",
  hostMode: "TEMPLATE",
  groomMotherAr: "أم عبدالله",
  brideMotherAr: "أم سعد",
  hostLineAr: null,
  coupleFormat: "ALA",
  closingAr: "بحضوركم تكتمل فرحتنا",
  familiesGreetingAr: "يسرّ عائلتي العتيبي والقحطاني دعوتكم",
  // The composed invite line replaces the old free text; this is the optional extra.
  invitationTextAr: "",
  eventDate: "2026-11-20T20:00:00.000Z",
  locationName: "قاعة الماسة",
  regionName: "الرياض",
};
