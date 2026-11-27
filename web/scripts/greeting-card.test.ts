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
import { applyGreetingCard, GREETING_SCENE } from '../src/lib/themes/builder/greeting-card';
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
