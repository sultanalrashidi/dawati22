'use client';

import { ThemeStage } from './builder/theme-stage';
import { PERSONAL_NOTE_PRESETS, resolveContent, SAMPLE_CONTENT_INPUT, type InvitationContentInput } from '@/lib/themes/builder/content';
import { guestStageWidth, stageKindFor, type GuestPhone } from '@/lib/themes/builder/stage-size';
import type { LayoutDoc, TypographyDoc, VariantPalette } from '@/lib/themes/builder/types';
import type { LayoutOverrides } from '@/lib/themes/builder/resolve';

export type GreetingCardDesign = {
  name: string;
  before: LayoutDoc;
  /** The screen the after column shows: the wedding card, or the milka card. */
  afterScene?: string;
  after: LayoutDoc;
  typography: TypographyDoc;
  variants: { slug: string; palette: VariantPalette; assets: Record<string, string>; overrides: LayoutOverrides }[];
};

const SCENARIOS: { id: string; label: string; input: Partial<InvitationContentInput> }[] = [
  { id: 'bride', label: 'الداعية أم العروس', input: { groomMotherAr: null, brideMotherAr: 'أم سعد' } },
  { id: 'groom', label: 'الداعية أم العريس', input: { groomMotherAr: 'أم عبدالله', brideMotherAr: null } },
  { id: 'both', label: 'الأمّين', input: { groomMotherAr: 'أم عبدالله', brideMotherAr: 'أم سعد' } },
  { id: 'none', label: 'بدون داعية', input: { groomMotherAr: null, brideMotherAr: null } },
];

const MILKA_SCHEDULE = [
  { labelAr: 'الحضور', time: '8:00 م' },
  { labelAr: 'الزفة', time: '10:00 م' },
];

const SCHEDULE = [
  { labelAr: 'الاستقبال', time: '7:30 م' },
  { labelAr: 'الزفة', time: '9:30 م' },
  { labelAr: 'العشاء', time: '10:00 م' },
];

/** Dev-only: the greeting screen before and after the new card, on one phone, per design and scenario. */
export function GreetingCardReview({ designs, phone, scenarios, sides, closingAr, milka }: {
  designs: GreetingCardDesign[];
  phone: GuestPhone;
  scenarios?: string[];
  closingAr?: string;
  /** Sample a عقد قران: a personal line and a two-item programme. */
  milka?: boolean;
  sides: ('before' | 'after')[];
}) {
  return (
    <main dir="rtl" className="flex flex-wrap items-start gap-4 bg-[#f6f2ec] p-4">
      {designs.flatMap(design => design.variants.flatMap(variant => SCENARIOS.filter(s => (scenarios ?? ['bride']).includes(s.id)).flatMap(scenario => sides.map(side => {
        const layout = side === 'before' ? design.before : design.after;
        const sceneId = side === 'before' ? 'greeting' : (design.afterScene ?? 'greeting');
        const scene = layout.scenes.find(s => s.id === sceneId);
        if (!scene) return null;
        const width = guestStageWidth(scene.canvas, stageKindFor(scene.role), phone);
        const content = resolveContent({ ...SAMPLE_CONTENT_INPUT, locationName: 'قاعة الماسة', ...scenario.input, ...(closingAr && { closingAr }), ...(milka && { personalNoteAr: PERSONAL_NOTE_PRESETS[0] }) });
        const background = layout.page.slot ? variant.assets[layout.page.slot] : undefined;
        const key = `${variant.slug}-${scenario.id}-${side}`;
        return (
          <figure key={key} data-card={key} className="m-0 flex flex-col items-center gap-1">
            <figcaption className="text-xs text-neutral-600">{design.name} · {side === 'before' ? 'قبل' : 'بعد'} · {scenario.label}</figcaption>
            <div className="relative isolate flex items-center justify-center overflow-hidden"
              style={{ width: phone.width, height: phone.height, background: variant.palette.bg }}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              {background && <img src={background} alt="" className="absolute inset-0 -z-10 h-full w-full" style={{ objectFit: layout.page.fit }} />}
              {layout.page.overlayOpacity > 0 && <div className="absolute inset-0 -z-10" style={{ background: layout.page.overlayColor, opacity: layout.page.overlayOpacity }} />}
              <div style={{ width }}>
                <ThemeStage scene={sceneId} layout={layout} typography={design.typography} palette={variant.palette}
                  assets={variant.assets} eagerImages overrides={variant.overrides} breakpoint="base"
                  style={{ backgroundColor: 'transparent' }} content={content} eventDateIso={SAMPLE_CONTENT_INPUT.eventDate}
                  scheduleItems={milka ? MILKA_SCHEDULE : SCHEDULE} />
              </div>
            </div>
          </figure>
        );
      }))))}
    </main>
  );
}
