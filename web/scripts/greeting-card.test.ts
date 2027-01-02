import test from 'node:test';
import assert from 'node:assert/strict';
import {
  composeCardParts,
  dateLeadFor,
  dateNumericFor,
  resolveContent,
  SAMPLE_CONTENT_INPUT,
  stretchName,
} from '../src/lib/themes/builder/content';
import { applyGreetingCard, applyMilkaCard, milkaCardLayers, GREETING_SCENE, MILKA_SCENE } from '../src/lib/themes/builder/greeting-card';
import { occasionForEventType, sceneFitsOccasion } from '../src/lib/themes/builder/types';
import { eventNameFor, isCoupleOccasion } from '../src/lib/events/event-name';
import { composedShareLine } from '../src/lib/events/share-text';
import { jasmineReference } from '../src/lib/themes/builder/jasmine-standard';
import { assertLayoutDoc } from '../src/lib/themes/builder/schema';

const K = 'ـــ';

test('a name is stretched at its last joint, as on the reference card', () => {
  assert.equal(stretchName('رفيف'), `رفي${K}ف`);
  assert.equal(stretchName('عصام'), `عص${K}ام`);
  assert.equal(stretchName('نورة'), `ن${K}ورة`);
  assert.equal(stretchName('فيصل'), `فيص${K}ل`);
});

test('only the last word stretches, and «الله» and lam-alef stay whole', () => {
  assert.equal(stretchName('أم عبدالله'), `أم عب${K}دالله`);
  assert.equal(stretchName('هلا'), `ه${K}لا`);
});

test('a name with no joint is left alone', () => {
  assert.equal(stretchName('ود'), 'ود');
  assert.equal(stretchName('دار'), 'دار');
  assert.equal(stretchName(''), '');
});

const base = { ...SAMPLE_CONTENT_INPUT };

test("the bride's mother alone leads with the bride", () => {
  const parts = composeCardParts({ ...base, groomMotherAr: null, brideMotherAr: 'أم سعد' });
  assert.equal(parts.hostLead, 'تتشرف');
  assert.equal(parts.hostNames, `أم سع${K}د`);
  assert.equal(parts.firstTag, 'ابنتي الغالية');
  assert.equal(parts.firstName, `ن${K}ورة`);
  assert.equal(parts.secondTag, 'ابنكم الكريم');
  assert.equal(parts.secondName, `فيص${K}ل`);
});

test("the groom's mother alone leads with the groom", () => {
  const parts = composeCardParts({ ...base, groomMotherAr: 'أم عبدالله', brideMotherAr: null });
  assert.equal(parts.firstTag, 'ابني الغالي');
  assert.equal(parts.firstName, `فيص${K}ل`);
  assert.equal(parts.secondTag, 'ابنتكم الغالية');
});

test('both mothers keep the groom first and name both', () => {
  const parts = composeCardParts({ ...base, groomMotherAr: 'أم عبدالله', brideMotherAr: 'أم سعد' });
  assert.equal(parts.hostNames, `أم عب${K}دالله و أم سع${K}د`);
  assert.equal(parts.firstName, `فيص${K}ل`);
  assert.equal(parts.firstTag, 'ابننا الغالي');
});

test('neither mother named yet still reads as a sentence', () => {
  const parts = composeCardParts({ ...base, groomMotherAr: null, brideMotherAr: null });
  assert.equal(parts.hostNames, 'والدة العريس ووالدة العروس');
  assert.equal(parts.firstName, `فيص${K}ل`);
});

test('a free host line prints as written, with no tags', () => {
  const parts = composeCardParts({ ...base, hostMode: 'FREE', hostLineAr: 'تتشرف عائلة العتيبي' });
  assert.equal(parts.hostLead, '');
  assert.equal(parts.hostNames, 'تتشرف عائلة العتيبي');
  assert.equal(parts.firstTag, '');
  assert.equal(parts.secondTag, '');
});

test('the date reads as one sentence and one numeric line, in Riyadh time', () => {
  // Friday 20 Nov 2026, 20:00 Riyadh = 17:00Z; 10 Jumada al-Akhirah 1448.
  const evening = new Date('2026-11-20T17:00:00.000Z');
  assert.equal(dateLeadFor(evening), 'وذلك بمشيئة الله مساء يوم الجمعة');
  assert.equal(dateNumericFor(evening), '10 . 06 . 1448   الموافق   20 . 11 . 2026');
  // 23:30Z on Thursday is already Friday 02:30 in Riyadh: morning, and Friday.
  assert.equal(dateLeadFor(new Date('2026-11-19T23:30:00.000Z')), 'وذلك بمشيئة الله صباح يوم الجمعة');
});

test('resolveContent carries every card field', () => {
  const content = resolveContent(base);
  for (const field of ['prelude', 'hostLead', 'hostNames', 'inviteVerbShort', 'firstTag', 'firstName', 'secondTag', 'secondName', 'dateLead', 'dateNumeric'] as const) {
    assert.ok(content[field].length > 0, field);
  }
  assert.equal(content.prelude.split('\n').length, 3);
});

test('the card replaces only the greeting screen and survives validation', () => {
  const before = jasmineReference().layout;
  const after = assertLayoutDoc(applyGreetingCard(before));
  const others = (doc: typeof before) => doc.layers.filter(l => l.scene !== GREETING_SCENE);
  assert.deepEqual(others(after), others(before));
  assert.deepEqual(after.scenes, before.scenes);
  const ids = after.layers.filter(l => l.scene === GREETING_SCENE).map(l => l.id);
  assert.equal(new Set(ids).size, ids.length);
  assert.ok(ids.includes('gc_schedule'));
});

// --- The milka (عقد قران) card -------------------------------------------

test('the milka card is its own screen right after the wedding card, each for its occasion', () => {
  const wedding = applyGreetingCard(jasmineReference().layout, 'عروس الياسمين');
  const after = assertLayoutDoc(applyMilkaCard(wedding, 'عروس الياسمين'));
  const ids = after.scenes.map(s => s.id);
  assert.equal(ids[ids.indexOf(GREETING_SCENE) + 1], MILKA_SCENE);
  assert.equal(after.scenes.find(s => s.id === GREETING_SCENE)?.occasion, 'wedding');
  assert.equal(after.scenes.find(s => s.id === MILKA_SCENE)?.occasion, 'milka');
  // Every other screen and layer is untouched.
  const others = (doc: typeof wedding) => doc.layers.filter(l => l.scene !== MILKA_SCENE);
  assert.deepEqual(others(after), others(wedding));
  assert.equal(after.layers.filter(l => l.scene === MILKA_SCENE).length, milkaCardLayers().length);
  assert.ok(after.layers.filter(l => l.scene === MILKA_SCENE).every(l => l.id.startsWith('gm_')));
});

test('applying the milka card twice changes nothing more', () => {
  const once = applyMilkaCard(applyGreetingCard(jasmineReference().layout));
  assert.deepEqual(applyMilkaCard(once), once);
});

test('a guest sees exactly one card: the wedding card for a wedding, the milka card for a عقد قران', () => {
  const layout = applyMilkaCard(applyGreetingCard(jasmineReference().layout));
  const shown = (type: string) => layout.scenes.filter(s => sceneFitsOccasion(s, occasionForEventType(type))).map(s => s.id);
  assert.ok(shown('WEDDING').includes(GREETING_SCENE) && !shown('WEDDING').includes(MILKA_SCENE));
  assert.ok(shown('ENGAGEMENT').includes(MILKA_SCENE) && !shown('ENGAGEMENT').includes(GREETING_SCENE));
  // Every screen without an occasion shows for both.
  assert.equal(shown('WEDDING').length, shown('ENGAGEMENT').length);
});

test('the milka content: stretched names, the day, both dates and the personal line', () => {
  const content = resolveContent({ ...base, personalNoteAr: '  لحضورك طابع خاص  ' });
  assert.equal(content.groomStretched, `فيص${K}ل`);
  assert.equal(content.brideStretched, `ن${K}ورة`);
  assert.equal(content.milkaPrelude.split('\n').length, 4);
  assert.ok(content.milkaPrelude.endsWith('عقـد قـران'));
  assert.equal(content.personalNote, 'لحضورك طابع خاص');
  assert.equal(resolveContent(base).personalNote, '');
  const evening = '2026-11-20T17:00:00.000Z';
  const dated = resolveContent({ ...base, eventDate: evening });
  assert.equal(dated.weekdayLine, 'يوم الجمعة');
  assert.equal(dated.dateGregorian, '20 . 11 . 2026');
  assert.equal(dated.dateHijri, '10 . 06 . 1448 هـ');
});

test('a milka card names the mother who invites, and invites only once', () => {
  const one = resolveContent({ ...base, groomMotherAr: 'أم سلطان', brideMotherAr: null });
  assert.equal(one.milkaHostLead, 'تتشرف');
  assert.equal(one.milkaHostNames, `أم سلط${K}ان`);
  assert.equal(one.milkaInviteVerb, 'بدعوتكم لحضور عقد قران');
  assert.equal(one.milkaFirstTag, 'ابني الغالي');
  assert.equal(one.milkaSecondTag, 'الغالية');
  assert.equal(one.secondTag, 'ابنتكم الغالية');
  assert.equal(one.milkaPreludeOpen, '');
  assert.equal(one.milkaPreludeHosted.split('\n').length, 3);
  assert.ok(!one.milkaPreludeHosted.includes('بدعوتكـم'));
  const both = resolveContent({ ...base, groomMotherAr: 'أم سلطان', brideMotherAr: 'أم رزان' });
  assert.ok(both.milkaHostNames.includes(' و '));
  assert.equal(both.milkaFirstTag, 'ابننا الغالي');
  assert.equal(both.milkaSecondTag, 'الغالية');
  const bride = resolveContent({ ...base, groomMotherAr: null, brideMotherAr: 'أم رزان' });
  assert.equal(bride.milkaFirstTag, 'ابنتي الغالية');
  assert.equal(bride.milkaSecondTag, 'ابنكم الكريم');
  const free = resolveContent({ ...base, hostMode: 'FREE', hostLineAr: 'تتشرف عائلة العتيبي' });
  assert.equal(free.milkaHostNames, 'تتشرف عائلة العتيبي');
  assert.equal(free.milkaHostLead, '');
});

test('a milka card with no host keeps the four-line prelude and prints no host block', () => {
  const content = resolveContent({ ...base, groomMotherAr: ' ', brideMotherAr: null });
  assert.equal(content.milkaPreludeOpen.split('\n').length, 4);
  for (const field of ['milkaPreludeHosted', 'milkaHostLead', 'milkaHostNames', 'milkaInviteVerb', 'milkaFirstTag', 'milkaSecondTag'] as const) {
    assert.equal(content[field], '', field);
  }
});

test('a عقد قران is named and shared as one', () => {
  const couple = { groomNameEn: '', brideNameEn: '', groomNameAr: 'فهد', groomFamilyAr: null, brideNameAr: 'نورة', brideFamilyAr: null };
  assert.equal(eventNameFor({ isWedding: false, isMilka: true, couples: [couple], typed: '' }), 'عقد قران فهد ونورة');
  assert.equal(eventNameFor({ isWedding: true, couples: [couple], typed: '' }), 'حفل زفاف فهد ونورة');
  assert.ok(isCoupleOccasion('ENGAGEMENT') && isCoupleOccasion('WEDDING') && !isCoupleOccasion('GRADUATION'));
  const source = { ...couple, couples: [couple], groomMotherAr: 'أم عبدالله', brideMotherAr: 'أم سعد' };
  assert.equal(composedShareLine({ ...source, type: 'ENGAGEMENT', groomMotherAr: null, brideMotherAr: null }), 'نتشرّف بدعوتكم لحضور عقد قران فهد و نورة');
  assert.equal(composedShareLine({ ...source, type: 'ENGAGEMENT', brideMotherAr: null }), 'تتشرف أم عبدالله بدعوتكم لحضور عقد قران فهد و نورة');
  assert.ok(composedShareLine({ ...source, type: 'WEDDING' }).startsWith('تتشرف أم عبدالله وأم سعد بدعوتكم لحضور حفل زفاف'));
  assert.ok(composedShareLine({ ...source, type: 'WEDDING', groomMotherAr: null }).startsWith('تتشرف أم سعد بدعوتكم لحضور حفل زفاف'));
});
