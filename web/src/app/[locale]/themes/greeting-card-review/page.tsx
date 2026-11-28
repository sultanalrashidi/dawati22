import fs from 'node:fs';
import { notFound } from 'next/navigation';
import { GreetingCardReview, type GreetingCardDesign } from '@/components/themes/greeting-card-review';
import { applyGreetingCard, applyMilkaCard } from '@/lib/themes/builder/greeting-card';
import { assertLayoutDoc, assertTypographyDoc } from '@/lib/themes/builder/schema';
import { GUEST_PHONES } from '@/lib/themes/builder/stage-size';
import type { LayoutOverrides } from '@/lib/themes/builder/resolve';
import type { VariantPalette } from '@/lib/themes/builder/types';

type CatalogEntry = {
  slug: string;
  themeId: string;
  name: string;
  builder?: { layout: unknown; typography: unknown; palette: VariantPalette; assets: Record<string, string>; overrides?: LayoutOverrides };
};

// Dev-only: every design's live greeting screen (GREETING_CARD_FILE, the public
// catalogue as extract-public-theme-catalog.mjs writes it) next to the new
// card. `?only=slug-suffix,…` picks colours (default: each design's first),
// `?design=name,…` picks designs, `?scenario=bride,groom,both` the inviting
// mother, `?side=after|before` one column, `?phone=` the phone.
export default async function GreetingCardReviewPage({ searchParams }: {
  searchParams: Promise<{ only?: string; design?: string; scenario?: string; side?: string; phone?: string; every?: string; card?: string }>;
}) {
  if (process.env.NODE_ENV !== 'development') notFound();
  const file = process.env.GREETING_CARD_FILE;
  if (!file) notFound();
  const { only, design, scenario, side, phone: phoneId, every, card } = await searchParams;
  const entries = (JSON.parse(fs.readFileSync(file, 'utf8')) as CatalogEntry[]).filter(e => e.builder);
  const slugs = only?.split(',');
  const names = design?.split(',');
  const byTheme = new Map<string, CatalogEntry[]>();
  for (const entry of entries) byTheme.set(entry.themeId, [...(byTheme.get(entry.themeId) ?? []), entry]);
  const designs: GreetingCardDesign[] = [...byTheme.values()].flatMap(group => {
    if (names && !names.includes(group[0].name)) return [];
    const picked = slugs ? group.filter(e => slugs.some(s => e.slug.endsWith(s))) : every === '1' ? group : group.slice(0, 1);
    if (picked.length === 0) return [];
    const live = assertLayoutDoc(group[0].builder!.layout);
    // `?card=milka` compares the wedding card (before) with the milka card.
    const before = card === 'milka' ? assertLayoutDoc(applyGreetingCard(live, group[0].name)) : live;
    return [{
      name: group[0].name,
      before,
      after: assertLayoutDoc(card === 'milka' ? applyMilkaCard(before, group[0].name) : applyGreetingCard(live, group[0].name)),
      afterScene: card === 'milka' ? 'greetingMilka' : 'greeting',
      typography: assertTypographyDoc(group[0].builder!.typography),
      variants: picked.map(e => ({ slug: e.slug, palette: e.builder!.palette, assets: e.builder!.assets, overrides: e.builder!.overrides ?? {} })),
    }];
  });
  if (designs.length === 0) notFound();
  const phone = GUEST_PHONES.find(p => p.id === phoneId) ?? GUEST_PHONES[0];
  const sides = side === 'after' ? ['after' as const] : side === 'before' ? ['before' as const] : ['before' as const, 'after' as const];
  return <GreetingCardReview designs={designs} phone={phone} scenarios={scenario?.split(',')} sides={sides} closingAr={card === 'milka' ? 'وبحضوركم يتم لنا الفرح والسرور' : undefined}
    milka={card === 'milka'} />;
}
