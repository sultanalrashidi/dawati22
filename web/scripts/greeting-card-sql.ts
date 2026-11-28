import { readFileSync, writeFileSync } from 'node:fs';
import { isDeepStrictEqual } from 'node:util';
import { applyGreetingCard, applyMilkaCard, GREETING_SCENE, MILKA_SCENE } from '../src/lib/themes/builder/greeting-card';
import { assertLayoutDoc } from '../src/lib/themes/builder/schema';
import type { LayoutDoc } from '../src/lib/themes/builder/types';

/**
 * The new invitation card (greeting screen) for every published design, as
 * the SQL the owner runs in the Neon console AFTER the code is live — the old
 * code does not know the card's fields and would reject the layouts.
 *
 *   npx tsx scripts/greeting-card-sql.ts <catalog-resolved.json> <out.sql>
 *
 * The input is a fresh read of www.dawati.store/ar/themes through
 * extract-public-theme-catalog.mjs, with its `$6:…:themes:N:builder:key`
 * references resolved. Every layout is backed up first and every UPDATE is
 * guarded on the value it was built from: if any design moved in production
 * since that read, the whole file stops, names it, and writes nothing.
 */
type Entry = { themeId: string; name: string; builder?: { layout: unknown } };

// `milka` adds the عقد قران card as its own screen instead (run on a read
// taken after the wedding card is live): npx tsx … <catalog> <out.sql> milka
const [catalogFile, out, modeArg] = process.argv.slice(2);
if (!catalogFile || !out) throw new Error('usage: greeting-card-sql.ts <catalog-resolved.json> <out.sql> [milka]');
const milka = modeArg === 'milka';
const CARD_SCENE = milka ? MILKA_SCENE : GREETING_SCENE;
const BACKUP = milka ? 'MilkaCardBackup20261128' : 'GreetingCardBackup20261127';
const catalog = JSON.parse(readFileSync(catalogFile, 'utf8')) as Entry[];

const literal = (value: unknown) => {
  const json = JSON.stringify(value);
  if (json.includes('$dw$')) throw new Error('document contains the quote tag');
  return `$dw$${json}$dw$::jsonb`;
};
const id = (value: string) => { if (!/^[\w-]+$/.test(value)) throw new Error(`unexpected id ${value}`); return `'${value}'`; };
const text = (value: string) => `'${value.replace(/'/g, "''")}'`;

const updates: string[] = [];
const themeIds: string[] = [];
const seen = new Set<string>();
for (const entry of catalog) {
  if (!entry.builder || seen.has(entry.themeId)) continue;
  seen.add(entry.themeId);
  const before = entry.builder.layout;
  if (typeof before !== 'object') throw new Error(`unresolved layout for ${entry.name}`);
  // Both documents must pass the same validation the site runs on every read.
  // The stored document is written back as stored apart from the greeting
  // screen — never the validator's normalised copy of it.
  assertLayoutDoc(before);
  const after = milka ? applyMilkaCard(before as LayoutDoc, entry.name) : applyGreetingCard(before as LayoutDoc, entry.name);
  assertLayoutDoc(after);
  const others = (doc: LayoutDoc) => doc.layers.filter(l => l.scene !== CARD_SCENE);
  if (!isDeepStrictEqual(others(before as LayoutDoc), others(after))) throw new Error(`${entry.name}: other screens moved`);
  if (!isDeepStrictEqual({ ...(before as LayoutDoc), layers: [], scenes: [] }, { ...after, layers: [], scenes: [] })) throw new Error(`${entry.name}: document moved`);
  // The screens themselves: unchanged, except the milka card added after the
  // wedding card and the two marked with their occasion.
  const plain = (doc: LayoutDoc) => doc.scenes.filter(s => s.id !== MILKA_SCENE).map(s => { const scene = { ...s }; delete scene.occasion; return scene; });
  if (!isDeepStrictEqual(plain(before as LayoutDoc), plain(after))) throw new Error(`${entry.name}: screens moved`);
  if (milka && after.layers.filter(l => l.scene === MILKA_SCENE).length !== 8) throw new Error(`${entry.name}: milka card incomplete`);
  if (isDeepStrictEqual(before, after)) continue;
  themeIds.push(entry.themeId);
  updates.push(`  UPDATE "ThemeLayout" SET doc = ${literal(after)}, "updatedAt" = now()
    WHERE "themeId" = ${id(entry.themeId)} AND doc::jsonb = ${literal(before)};
  GET DIAGNOSTICS n = ROW_COUNT; IF n <> 1 THEN missed := missed || ${text(entry.name)}::text; END IF;`);
}

const sql = `-- دعوتي — ${milka ? "بطاقة عقد القران (الملكة) شاشة جديدة" : "بطاقة الدعوة الجديدة (شاشة الترحيب والأسماء)"} في كل التصاميم
-- ${new Date().toISOString().slice(0, 10)} · يُشغَّل بعد نشر الكود، مو قبله
--
-- بُني من التصاميم المنشورة كما هي الآن في www.dawati.store.
-- ${updates.length} تصميم. الظرف وفتحه وباقي الشاشات ما تتغير.
-- يحفظ نسخة احتياطية أولًا في "${BACKUP}".
-- كل تعديل مشروط بالقيمة الحالية: لو تغيّر أي تصميم بعد إعداد الملف
-- يتوقف الملف كله ويذكر اسم التصميم، وما ينكتب شيء.

BEGIN;

CREATE TABLE IF NOT EXISTS "${BACKUP}" (
  "themeId" text PRIMARY KEY, doc jsonb, "takenAt" timestamptz NOT NULL DEFAULT now());
INSERT INTO "${BACKUP}" ("themeId", doc)
  SELECT "themeId", doc::jsonb FROM "ThemeLayout" WHERE "themeId" IN (${themeIds.map(id).join(', ')}) ON CONFLICT DO NOTHING;

DO $body$
DECLARE
  missed text[] := '{}';
  n int;
BEGIN
${updates.join('\n')}
  IF array_length(missed, 1) > 0 THEN
    RAISE EXCEPTION 'تغيّر في الموقع بعد إعداد الملف، وما انكتب شيء: %', array_to_string(missed, '، ');
  END IF;
END
$body$;

COMMIT;

SELECT 'تم: ${updates.length} تصميم' AS "النتيجة";
`;
writeFileSync(out, sql);
console.log(`${updates.length} layouts, ${(sql.length / 1024).toFixed(0)} KB → ${out}`);
