import type { ScheduleItem } from "@/lib/events/types";
import { arabicIncludes, toWesternDigits } from "@/lib/arabic";
import type { SceneCanvas, ScheduleLayer, Transform, TypographyDoc } from "@/lib/themes/builder/types";
import { justifyFor, layerHeightCqw, scaled, textStyleToCss } from "./style";

/**
 * The event-day timeline, positioned as one block.
 *
 * Rows come from the organiser's own schedule, so a design authored here never
 * bakes in "8:00 استقبال" — it lays out however many rows that event carries.
 */

/** Shown while designing, when no event has been attached to the stage yet. */
const SAMPLE_ITEMS: ScheduleItem[] = [
  { time: "8:00 م", labelAr: "استقبال الضيوف" },
  { time: "9:30 م", labelAr: "العشاء" },
  { time: "11:00 م", labelAr: "الزفة" },
];

export function ScheduleContent({
  layer,
  typography,
  transform,
  canvas,
  scheduleItems,
  venue,
  details,
}: {
  layer: ScheduleLayer;
  typography: TypographyDoc;
  transform: Transform;
  canvas: SceneCanvas;
  /**
   * `undefined` means no event is attached — the editor — and the sample rows
   * stand in. `null` or `[]` means this event genuinely has no schedule, and a
   * real guest must not be shown invented times.
   */
  scheduleItems?: ScheduleItem[] | null;
  /** The venue, printed first in the `row` display under a map pin. */
  venue?: string;
  /** The day, date, place and start time for the `details` display. */
  details?: EventDetails;
}) {
  const items = scheduleItems === undefined ? SAMPLE_ITEMS : (scheduleItems ?? []);
  if (layer.display === "row") {
    return <ScheduleRow layer={layer} typography={typography} items={items} venue={venue} />;
  }
  if (layer.display === "details") {
    return <DetailsRow layer={layer} typography={typography} items={items} details={details} />;
  }

  const titleCss = textStyleToCss(layer.titleStyle, typography);
  const timeCss = textStyleToCss(layer.timeStyle, typography);
  const labelCss = textStyleToCss(layer.labelStyle, typography);
  const scrollable = layer.overflow === "scroll";

  // The gap is authored as a share of the layer's own height, so it has to be
  // converted into the stage-relative unit the rest of the block is measured
  // in. A row is roughly one line of its label, which is the height an
  // auto-height block will settle at.
  const naturalHeightPx = Math.max(1, items.length) * layer.labelStyle.fontSize * layer.labelStyle.lineHeight;
  const gap = (layer.rowGap / 100) * layerHeightCqw(transform, canvas, naturalHeightPx);

  return (
    <div
      dir="rtl"
      className={scrollable ? "flex min-h-full w-full flex-col [&>*]:shrink-0" : "flex h-full w-full flex-col"}
      style={{ gap: `${gap}cqw`, justifyContent: scrollable ? "flex-start" : justifyFor(layer.titleStyle.align) }}
    >
      {layer.title && <div className={scrollable ? "break-words" : undefined} style={titleCss}>{layer.title}</div>}
      {items.map((item, index) => (
        <div
          key={`${item.time}-${index}`}
          className="flex w-full items-baseline justify-between"
          style={{ gap: scaled(10) }}
        >
          <span className={scrollable ? "min-w-0 flex-1 whitespace-pre-wrap break-words" : undefined}
            style={{ ...labelCss, textAlign: "start" }}>{item.labelAr}</span>
          <span className={scrollable ? "shrink-0 whitespace-nowrap" : undefined}
            style={{ ...timeCss, textAlign: "end" }}>{item.time}</span>
        </div>
      ))}
    </div>
  );
}

type IconKind = "pin" | "door" | "sparkle" | "cup" | "plate" | "clock" | "calendar";

/** A line icon for a programme item, guessed from its label. */
function iconFor(label: string): IconKind {
  if (arabicIncludes(label, "استقبال") || arabicIncludes(label, "دخول")) return "door";
  if (arabicIncludes(label, "زفة") || arabicIncludes(label, "العروس")) return "sparkle";
  if (arabicIncludes(label, "قهوة") || arabicIncludes(label, "شاي")) return "cup";
  if (arabicIncludes(label, "عشاء") || arabicIncludes(label, "بوفيه")) return "plate";
  return "clock";
}

const ICON_PATHS: Record<IconKind, string> = {
  pin: "M12 21s-6.5-6.1-6.5-11a6.5 6.5 0 0 1 13 0c0 4.9-6.5 11-6.5 11z M12 12.5a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5z",
  door: "M6.5 21V10a5.5 5.5 0 0 1 11 0v11 M4 21h16 M12 4.5V21",
  sparkle: "M12 3l1.7 4.6L18.5 9l-4.8 1.6L12 15l-1.7-4.4L5.5 9l4.8-1.4z M18.5 15l.8 2 2 .8-2 .8-.8 2-.8-2-2-.8 2-.8z",
  cup: "M5 10h11v4.5a4.5 4.5 0 0 1-4.5 4.5h-2A4.5 4.5 0 0 1 5 14.5z M16 11.5h1.5a2.5 2.5 0 0 1 0 5H16 M8.5 3.5c-.8 1 .8 2 0 3 M12 3.5c-.8 1 .8 2 0 3",
  // A covered serving dish (cloche) — the classic sign for dinner.
  plate: "M4.5 17a7.5 7.5 0 0 1 15 0z M12 9.5V8 M10.5 8h3 M2.5 19.5h19",
  clock: "M12 20.5a8.5 8.5 0 1 0 0-17 8.5 8.5 0 0 0 0 17z M12 7.5V12l3 2",
  calendar: "M4.5 6.5h15v13h-15z M4.5 10.5h15 M8.5 4v4 M15.5 4v4",
};

/** The day, date, place and start time the `details` display prints. */
export interface EventDetails {
  weekday: string;
  date: string;
  hijri: string;
  place: string;
  region: string;
  time: string;
}

/**
 * The milka card's strip: three cells under line icons, divided by hairlines —
 * the day and date, the place, then the times (the programme when there is
 * one, else the start time), as on the owner's sample cards.
 */
function DetailsRow({
  layer,
  typography,
  items,
  details,
}: {
  layer: ScheduleLayer;
  typography: TypographyDoc;
  items: ScheduleItem[];
  details?: EventDetails;
}) {
  const timeCss = textStyleToCss(layer.timeStyle, typography);
  const labelCss = textStyleToCss(layer.labelStyle, typography);
  if (!details) return null;
  const times = items.length > 0
    // No-break spaces keep «9:00 م» whole and on the line of its label's last
    // word, so a long label («استقبال الضيوف») wraps before its time, not inside it.
    ? items.slice(0, 3).map((item) => `${item.labelAr} ${toWesternDigits(item.time).replace(/ /g, " ")}`)
    : [toWesternDigits(details.time)];
  // The day and the place lead with a soft line over a firm one; every time
  // line is firm, so a programme of three reads as one list.
  const cells: { icon: IconKind; lines: string[]; firm?: boolean }[] = [
    { icon: "calendar", lines: [details.weekday, details.date, details.hijri].filter(Boolean) },
    { icon: "pin", lines: [details.place, details.region].filter(Boolean) },
    { icon: "clock", lines: times, firm: true },
  ];
  return (
    <div dir="rtl" className="flex h-full w-full items-stretch justify-center">
      {cells.map((cell, index) => (
        <div key={cell.icon} className="flex min-w-0 flex-1 flex-col items-center justify-start text-center"
          style={{ borderInlineStart: index > 0 ? `1px solid ${String(timeCss.color)}` : undefined, paddingInline: scaled(4), gap: scaled(3) }}>
          <span style={{ color: timeCss.color, opacity: 0.85 }}><LineIcon kind={cell.icon} size={scaled(18)} /></span>
          {cell.lines.map((line, i) => (
            <span key={i} className={cell.icon === "calendar" ? "whitespace-nowrap" : "max-w-full break-words"} style={{ ...(i === 0 && !cell.firm ? labelCss : timeCss), lineHeight: 1.3 }}>{line}</span>
          ))}
        </div>
      ))}
    </div>
  );
}

function LineIcon({ kind, size }: { kind: IconKind; size: string }) {
  return (
    <svg viewBox="0 0 24 24" width={size} height={size} fill="none" stroke="currentColor" strokeWidth={1.3}
      strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <path d={ICON_PATHS[kind]} />
    </svg>
  );
}

/**
 * The programme as one strip: the venue, then each item, side by side under a
 * line icon and divided by hairlines. Times print in Latin digits, as the
 * owner's reference card does.
 */
function ScheduleRow({
  layer,
  typography,
  items,
  venue,
}: {
  layer: ScheduleLayer;
  typography: TypographyDoc;
  items: ScheduleItem[];
  venue?: string;
}) {
  const timeCss = textStyleToCss(layer.timeStyle, typography);
  const labelCss = textStyleToCss(layer.labelStyle, typography);
  const cells: { icon: IconKind; label: string; time: string }[] = [
    ...(venue ? [{ icon: "pin" as const, label: venue, time: "" }] : []),
    ...items.map((item) => ({ icon: iconFor(item.labelAr), label: item.labelAr, time: toWesternDigits(item.time) })),
  ];
  return (
    <div dir="rtl" className="flex h-full w-full items-stretch justify-center">
      {cells.map((cell, index) => (
        <div key={`${cell.label}-${index}`} className="flex min-w-0 flex-1 flex-col items-center justify-start text-center"
          style={{ borderInlineStart: index > 0 ? `1px solid ${String(timeCss.color)}` : undefined, paddingInline: scaled(4), gap: scaled(2) }}>
          <span style={{ color: timeCss.color, opacity: 0.85 }}><LineIcon kind={cell.icon} size={scaled(18)} /></span>
          <span className="break-words" style={{ ...labelCss, lineHeight: 1.25 }}>{cell.label}</span>
          {cell.time && <span className="whitespace-nowrap" style={timeCss}>{cell.time}</span>}
        </div>
      ))}
    </div>
  );
}
