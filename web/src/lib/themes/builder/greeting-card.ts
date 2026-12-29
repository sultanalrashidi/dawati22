/**
 * The invitation card's text, rearranged after the owner's reference card
 * (2026-11-27): a calligraphic «دعوة خاصة», a three-line prelude in place of
 * the verse, «تتشرف» small over the inviting mother's name stretched large, the
 * two names side by side under their tags with a faint «و» between them, the
 * date as one sentence and one numeric line, the programme as an icon strip,
 * and the closing in Ruqaa.
 *
 * Only the `greeting` scene is touched: the envelope, its opening and every
 * other screen keep their layers exactly as they are.
 */

import type { ContentField, LayoutDoc, Layer, SceneDef, ScheduleLayer, TextLayer, TextStyle, Transform } from "@/lib/themes/builder/types";

export const GREETING_SCENE = "greeting";

const BODY = "IBM Plex Sans Arabic";
const RUQAA = "Aref Ruqaa";

function style(partial: Partial<TextStyle>): TextStyle {
  return { font: BODY, fontSize: 14, fontWeight: 400, color: "@fg", align: "center", lineHeight: 1.5, letterSpacing: 0, ...partial };
}

function box(x: number, y: number, width: number, height: number, opacity = 1) {
  return { x, y, width, height, scale: 1, rotation: 0, opacity };
}

let z = 0;
function text(id: string, name: string, base: ReturnType<typeof box>, s: Partial<TextStyle>, content: { fields?: ContentField[]; text?: string }): TextLayer {
  return {
    id: `gc_${id}`,
    name,
    scene: GREETING_SCENE,
    z: z++,
    visible: true,
    locked: false,
    base,
    type: "text",
    source: content.fields ? "content" : "static",
    text: content.text ?? "",
    fields: content.fields ?? [],
    style: style(s),
  };
}

/** The new card's layers, top to bottom. */
export function greetingCardLayers(): Layer[] {
  z = 0;
  const schedule: ScheduleLayer = {
    id: "gc_schedule",
    name: "المواعيد",
    scene: GREETING_SCENE,
    z: 20,
    visible: true,
    locked: false,
    base: box(50, 64, 84, 10),
    type: "schedule",
    display: "row",
    title: "",
    titleStyle: style({}),
    timeStyle: style({ fontSize: 12, fontWeight: 600, color: "@fg" }),
    labelStyle: style({ fontSize: 12, fontWeight: 500, color: "@fgMuted" }),
    rowGap: 0,
  };
  return [
    text("title", "دعوة خاصة", box(50, 6, 60, 7), { font: RUQAA, fontSize: 32, fontWeight: 700, lineHeight: 1.2 }, { text: "دعوة خاصة" }),
    text("prelude", "المقدمة", box(50, 14.8, 72, 11), { fontSize: 13, lineHeight: 1.7, color: "@fgMuted" }, { fields: ["prelude"] }),
    text("hostLead", "تتشرف", box(50, 22.6, 40, 3.5), { fontSize: 13 }, { fields: ["hostLead"] }),
    text("hostNames", "الداعية", box(50, 27, 76, 6), { font: "Amiri", fontSize: 28, fontWeight: 700, lineHeight: 1.25 }, { fields: ["hostNames"] }),
    text("inviteVerb", "بدعوتكم لحضور حفل زفاف", box(50, 31.8, 72, 3.5), { fontSize: 13.5 }, { fields: ["inviteVerbShort"] }),
    text("firstTag", "وصف الاسم الأول", box(69, 38, 34, 3.5), { fontSize: 12.5, color: "@fgMuted" }, { fields: ["firstTag"] }),
    text("secondTag", "وصف الاسم الثاني", box(31, 38, 34, 3.5), { fontSize: 12.5, color: "@fgMuted" }, { fields: ["secondTag"] }),
    text("and", "و", box(50, 44, 16, 11, 0.45), { font: RUQAA, fontSize: 64, fontWeight: 700, color: "@accent", lineHeight: 1 }, { text: "و" }),
    text("firstName", "الاسم الأول", box(69, 44, 36, 8), { font: "Amiri", fontSize: 34, fontWeight: 700, lineHeight: 1.2 }, { fields: ["firstName"] }),
    text("secondName", "الاسم الثاني", box(31, 44, 36, 8), { font: "Amiri", fontSize: 34, fontWeight: 700, lineHeight: 1.2 }, { fields: ["secondName"] }),
    text("dateLead", "وذلك بمشيئة الله", box(50, 52.2, 76, 3.5), { fontSize: 13.5 }, { fields: ["dateLead"] }),
    text("dateNumeric", "التاريخ بالأرقام", box(50, 56.4, 76, 3.5), { fontSize: 13, fontWeight: 600 }, { fields: ["dateNumeric"] }),
    schedule,
    text("closing", "الخاتمة", box(50, 75, 76, 6), { font: RUQAA, fontSize: 22, fontWeight: 400, lineHeight: 1.3 }, { fields: ["closing"] }),
  ];
}

/**
 * The milka (عقد القران) card, after the owner's sample cards: the prelude, the
 * couple side by side round a faint «و», «وذلك بمشيئة الله تعالى», the
 * day/place/time strip, and the closing in Ruqaa. When a host is named her
 * block sits between a shorter prelude and the couple, worded as on the wedding
 * card; when none is, those layers are empty and the four-line prelude takes
 * the same space. Drawn for the same standard frame as the wedding card.
 *
 * The type at the top is set large on purpose: the stage itself shrinks to
 * about two thirds on a phone (see stage-size.ts), which turned the first
 * version's 14.5px prelude into 9px on screen. Its light weight and softer ink
 * are the owner's choice from a side-by-side (2026-12-29).
 */
export function milkaCardLayers(): Layer[] {
  z = 0;
  const details: ScheduleLayer = {
    id: "gc_details",
    name: "اليوم والمكان والوقت",
    scene: GREETING_SCENE,
    z: 20,
    visible: true,
    locked: false,
    base: box(50, 58.5, 90, 13),
    type: "schedule",
    display: "details",
    title: "",
    titleStyle: style({}),
    timeStyle: style({ fontSize: 13, fontWeight: 600, color: "@fg" }),
    labelStyle: style({ fontSize: 13, fontWeight: 500, color: "@fgMuted" }),
    rowGap: 0,
  };
  const layers = [
    text("preludeOpen", "مقدمة بدون داعية", box(50, 14, 86, 22), { fontSize: 18.5, fontWeight: 300, lineHeight: 1.8, color: "@fgMuted" }, { fields: ["milkaPreludeOpen"] }),
    text("preludeHosted", "مقدمة مع داعية", box(50, 9, 86, 15), { fontSize: 18.5, fontWeight: 300, lineHeight: 1.6, color: "@fgMuted" }, { fields: ["milkaPreludeHosted"] }),
    text("hostLead", "تتشرف", box(50, 19, 40, 3.6), { fontSize: 15.5, fontWeight: 300 }, { fields: ["milkaHostLead"] }),
    text("hostNames", "الداعية", box(50, 23.6, 84, 6), { font: "Amiri", fontSize: 30, fontWeight: 700, lineHeight: 1.2 }, { fields: ["milkaHostNames"] }),
    text("inviteVerb", "بدعوتكم لحضور عقد قران", box(50, 28.6, 80, 4), { fontSize: 16.5, fontWeight: 300 }, { fields: ["milkaInviteVerb"] }),
    text("firstTag", "وصف الاسم الأول", box(71, 33.4, 38, 3.6), { fontSize: 14, fontWeight: 300, color: "@fgMuted" }, { fields: ["milkaFirstTag"] }),
    text("secondTag", "وصف الاسم الثاني", box(29, 33.4, 38, 3.6), { fontSize: 14, fontWeight: 300, color: "@fgMuted" }, { fields: ["milkaSecondTag"] }),
    text("and", "و", box(50, 38.5, 18, 15, 0.45), { font: RUQAA, fontSize: 84, fontWeight: 700, color: "@accent", lineHeight: 1 }, { text: "و" }),
    text("firstName", "الاسم الأول", box(71, 39.3, 38, 9), { font: "Amiri", fontSize: 38, fontWeight: 700, lineHeight: 1.2 }, { fields: ["firstName"] }),
    text("secondName", "الاسم الثاني", box(29, 39.3, 38, 9), { font: "Amiri", fontSize: 38, fontWeight: 700, lineHeight: 1.2 }, { fields: ["secondName"] }),
    text("inshallah", "وذلك بمشيئة الله تعالى", box(50, 48, 76, 4), { fontSize: 15, fontWeight: 300 }, { fields: ["inshallah"] }),
    details,
    text("closing", "الخاتمة", box(50, 70.5, 80, 6.5), { font: RUQAA, fontSize: 25, fontWeight: 400, lineHeight: 1.3 }, { fields: ["closing"] }),
    // Her own line, or a ready-made one — empty prints nothing.
    text("personal", "السطر الشخصي", box(50, 77, 80, 5), { fontSize: 12.5, fontWeight: 300, lineHeight: 1.6, color: "@fgMuted" }, { fields: ["personalNote"] }),
  ];
  // Its own screen, its own ids: a design carries both cards side by side.
  return layers.map((layer) => ({ ...layer, id: layer.id.replace(/^gc_/, "gm_"), scene: MILKA_SCENE }));
}

/** The milka card's screen, shown in place of the wedding card for a عقد قران. */
export const MILKA_SCENE = "greetingMilka";



/**
 * Per-design nudges, by the design's Arabic name: a layer id (without `gc_`)
 * → the parts of its box that differ from the standard card. The art differs
 * from design to design (عروس الياسمين's bride stands in the lower left), so
 * the same text has to step round it.
 */
const DESIGN_NUDGES: Record<string, Record<string, Partial<ReturnType<typeof box>>>> = {
  "عروس الياسمين": { schedule: { x: 57, width: 68 }, details: { x: 57, y: 56.5, width: 80 }, closing: { x: 62, width: 56 }, personal: { x: 62, width: 56, height: 7 } },
  "ندى الكريستال": { preludeOpen: { x: 54 } },
  "تموّجات اللؤلؤ": { personal: { x: 41 } },
};

/**
 * The part of the screen a design leaves free for text, in stage %: from
 * `top` to `bottom`, `width` wide round `cx`. The standard card is drawn for
 * `STANDARD_FRAME`; a design whose art takes the top (a chandelier), a side
 * (flowers) or the foot (a couple) gets the whole card fitted into its own
 * frame — moved, and shrunk as a block, type included, when the frame is
 * smaller — so the arrangement keeps its proportions everywhere.
 */
export interface CardFrame {
  top: number;
  bottom: number;
  cx: number;
  width: number;
}

export const STANDARD_FRAME: CardFrame = { top: 2.5, bottom: 78.5, cx: 50, width: 88 };

const DESIGN_FRAMES: Record<string, CardFrame> = {
  "شقائق الرخام": { top: 14, bottom: 86, cx: 50, width: 86 },
  "شموع الورد": { top: 11, bottom: 83, cx: 50, width: 86 },
  "عروس الياقوت": { top: 15, bottom: 83, cx: 50, width: 84 },
  "شرابة الذهب": { top: 24, bottom: 93, cx: 50, width: 84 },
  "تموّجات اللؤلؤ": { top: 14, bottom: 83, cx: 52, width: 82 },
  "ندى الكريستال": { top: 7, bottom: 84, cx: 60, width: 68 },
  "أزهار الخليج": { top: 3, bottom: 61, cx: 50, width: 88 },
  "حمام الوصل": { top: 17, bottom: 90, cx: 47, width: 80 },
  "ورد وفراشات": { top: 4, bottom: 88, cx: 63, width: 64 },
};

/**
 * Where the milka card needs its own frame: its larger prelude would otherwise
 * print its first line across the crystal band of تموّجات اللؤلؤ.
 */
const MILKA_FRAMES: Record<string, CardFrame> = {
  "تموّجات اللؤلؤ": { top: 19, bottom: 87.5, cx: 53, width: 82 },
};

/** Fit a box drawn for the standard frame into `frame`. */
function fitBox(base: Transform, frame: CardFrame): Transform {
  const sy = (frame.bottom - frame.top) / (STANDARD_FRAME.bottom - STANDARD_FRAME.top);
  const sx = frame.width / STANDARD_FRAME.width;
  return {
    ...base,
    x: frame.cx + (base.x - STANDARD_FRAME.cx) * sx,
    y: frame.top + (base.y - STANDARD_FRAME.top) * sy,
    width: base.width * sx,
    height: base.height === null ? null : base.height * sy,
  };
}

/** Type shrinks with the frame's tighter side, never grows past the standard. */
function fitStyle(style: TextStyle, scale: number): TextStyle {
  return scale >= 1 ? style : { ...style, fontSize: Math.round(style.fontSize * scale * 10) / 10 };
}

/** A card's layers fitted into one design's frame, with its nudges applied. */
function fitCard(layers: Layer[], design?: string, frames = DESIGN_FRAMES): Layer[] {
  const nudges = (design && DESIGN_NUDGES[design]) || {};
  const frame = (design && frames[design]) || STANDARD_FRAME;
  const scale = Math.min(
    (frame.bottom - frame.top) / (STANDARD_FRAME.bottom - STANDARD_FRAME.top),
    frame.width / STANDARD_FRAME.width,
  );
  return layers.map((layer): Layer => {
    const nudge = nudges[layer.id.replace(/^g[cm]_/, "")];
    const base = fitBox({ ...layer.base, ...nudge }, frame);
    if (layer.type === "text") return { ...layer, base, style: fitStyle(layer.style, scale) };
    if (layer.type === "schedule") {
      return { ...layer, base, timeStyle: fitStyle(layer.timeStyle, scale), labelStyle: fitStyle(layer.labelStyle, scale) };
    }
    return { ...layer, base };
  });
}

/** The layout with its `greeting` scene's layers replaced by the new card. */
export function applyGreetingCard(layout: LayoutDoc, design?: string): LayoutDoc {
  return {
    ...layout,
    layers: [...layout.layers.filter((layer) => layer.scene !== GREETING_SCENE), ...fitCard(greetingCardLayers(), design)],
  };
}

/**
 * The layout with the milka card added as its own screen, right after the
 * wedding card: the wedding card is marked for weddings and the milka card
 * for a عقد قران, so each guest sees exactly one of them. Running it again
 * replaces the milka card rather than adding a second.
 */
export function applyMilkaCard(layout: LayoutDoc, design?: string): LayoutDoc {
  const greeting = layout.scenes.find((scene) => scene.id === GREETING_SCENE);
  if (!greeting) throw new Error(`${design ?? "design"}: no greeting screen to pair the milka card with`);
  const milka: SceneDef = { ...greeting, id: MILKA_SCENE, name: "بطاقة عقد القران", occasion: "milka" };
  const scenes = layout.scenes
    .filter((scene) => scene.id !== MILKA_SCENE)
    .flatMap((scene) => (scene.id === GREETING_SCENE ? [{ ...scene, occasion: "wedding" as const }, milka] : [scene]));
  return {
    ...layout,
    scenes,
    layers: [...layout.layers.filter((layer) => layer.scene !== MILKA_SCENE), ...fitCard(milkaCardLayers(), design, { ...DESIGN_FRAMES, ...MILKA_FRAMES })],
  };
}
