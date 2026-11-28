import type { EventFieldDefaults } from "@/components/events/event-fields";
import { couplesFor, type CouplesSource } from "@/lib/events/service";
import { themeOptionKey } from "@/lib/events/theme-options";
import type { ThemeOption } from "@/components/events/theme-picker";
import type { ScheduleItem } from "@/lib/events/types";
import { toRiyadhDateTimeLocal } from "@/lib/dates";
import { trackUrl } from "@/lib/music/track";
import { isUnchosenMusic, musicToPlay } from "@/lib/themes/builder/content";
import type {
  CoupleFormat,
  EventGuestManagementMode,
  EventType,
  HostMode,
  InvitationOpening,
} from "@/generated/prisma/client";

/**
 * An event row, in the shape the shared field block edits.
 *
 * Extracted because THREE screens now render that block over an existing
 * event: support's admin form, and the customer's own details form before and
 * after payment. Mapping the columns separately in each is how a field ends up
 * saved by one screen and silently ignored by another.
 */

/** Structural, so any query that selected these columns can be passed in. */
export interface EventFieldSource extends CouplesSource {
  type: EventType;
  name: string;
  openingKind: InvitationOpening;
  hostMode: HostMode;
  groomMotherAr: string | null;
  brideMotherAr: string | null;
  hostLineAr: string | null;
  coupleFormat: CoupleFormat;
  invitationTextAr: string;
  eventDate: Date;
  locationName: string;
  regionName: string | null;
  mapUrl: string | null;
  musicYoutubeId: string | null;
  musicAutoplay: boolean;
  scheduleItems: unknown;
  noteNoPhotos: boolean;
  noteNoChildren: boolean;
  noteShowPass: boolean;
  notesAr: string | null;
  closingAr: string | null;
  personalNoteAr: string | null;
  themeId: string;
  themeVariantId: string | null;
  guestManagementMode: EventGuestManagementMode;
  rsvpRequired: boolean;
  allowGuestPartySize: boolean;
}

export function eventFieldDefaults(
  event: EventFieldSource,
  themeOptions: ThemeOption[],
): EventFieldDefaults {
  // Keep the exact colour she chose. Falling back to the design's default
  // colour only when that precise pair is gone, and to the raw key only when
  // the whole design is — so an archived design never silently moves an
  // invitation onto a different one.
  const exactKey = themeOptionKey(event.themeId, event.themeVariantId);
  const themeKey =
    themeOptions.find((option) => option.key === exactKey)?.key ??
    themeOptions.find((option) => option.themeId === event.themeId)?.key ??
    exactKey;

  return {
    type: event.type,
    name: event.name,
    // couplesFor(), not event.couples: an event created before the EventCouple
    // table existed has no rows, and reading them directly would show a blank
    // name field for a wedding whose names sit on the event row itself.
    couples: couplesFor(event),
    openingKind: event.openingKind,
    hostMode: event.hostMode,
    groomMotherAr: event.groomMotherAr ?? "",
    brideMotherAr: event.brideMotherAr ?? "",
    hostLineAr: event.hostLineAr ?? "",
    coupleFormat: event.coupleFormat,
    invitationTextAr: event.invitationTextAr,
    eventDateLocal: toDateTimeLocal(event.eventDate),
    locationName: event.locationName,
    regionName: event.regionName ?? "",
    mapUrl: event.mapUrl ?? "",
    // A draft still holding a retired house track shows the current one — it
    // is what plays — so saving the page never quietly switches back.
    musicUrl: event.musicYoutubeId ? trackUrl(musicToPlay(event.musicYoutubeId)) : "",
    // An unchosen song starts with the reveal whatever the column says; the
    // radio shows what the guest will actually get.
    musicAutoplay: event.musicAutoplay || isUnchosenMusic(event.musicYoutubeId),
    scheduleText: toScheduleText(event.scheduleItems),
    noteNoPhotos: event.noteNoPhotos,
    noteNoChildren: event.noteNoChildren,
    noteShowPass: event.noteShowPass,
    notesAr: event.notesAr ?? "",
    closingAr: event.closingAr ?? "",
    personalNoteAr: event.personalNoteAr ?? "",
    themeKey,
    guestManagementMode: event.guestManagementMode,
    rsvpRequired: event.rsvpRequired,
    allowGuestPartySize: event.allowGuestPartySize,
  };
}

/**
 * `datetime-local`, written in Riyadh's clock — the same clock
 * `readEventForm` reads it back with. Both directions live in `@/lib/dates`;
 * re-exported here because this is where the field block looks for its
 * defaults.
 */
export const toDateTimeLocal = toRiyadhDateTimeLocal;

/** Back to the one-item-per-line `label|time` shape the textarea edits. */
export function toScheduleText(raw: unknown): string {
  if (!Array.isArray(raw)) return "";
  return (raw as ScheduleItem[])
    .filter((item) => item && typeof item.labelAr === "string" && typeof item.time === "string")
    .map((item) => `${item.labelAr}|${item.time}`)
    .join("\n");
}
