-- دعوتي — خط أنحف وأفتح في بطاقة عقد القران، لكل التصاميم
-- 2026-12-29 · يُشغَّل بعد نشر الكود (الدرجة 300 من الخط)، مو قبله
-- يغيّر سماكة ولون نصوص بطاقة عقد القران فقط، ويحفظ نسخة قبلها.
-- تشغيله مرة ثانية ما يغيّر شيء.
BEGIN;

CREATE TABLE IF NOT EXISTS "MilkaLightBackup20261229" (
  "themeId" text PRIMARY KEY, doc jsonb, "takenAt" timestamptz NOT NULL DEFAULT now());
INSERT INTO "MilkaLightBackup20261229" ("themeId", doc)
  SELECT "themeId", doc::jsonb FROM "ThemeLayout"
  WHERE doc::jsonb @> '{"scenes":[{"id":"greetingMilka"}]}' ON CONFLICT DO NOTHING;

WITH next AS (
  SELECT l."themeId", jsonb_set(l.doc::jsonb, '{layers}', jsonb_agg(
    CASE
      WHEN x.v->>'id' IN ('gm_preludeOpen','gm_preludeHosted','gm_firstTag','gm_secondTag')
        THEN jsonb_set(x.v, '{style}', (x.v->'style') || '{"fontWeight":300,"color":"@fgMuted"}')
      WHEN x.v->>'id' IN ('gm_hostLead','gm_inviteVerb','gm_inshallah','gm_personal')
        THEN jsonb_set(x.v, '{style}', (x.v->'style') || '{"fontWeight":300}')
      ELSE x.v
    END ORDER BY x.n)) AS doc
  FROM "ThemeLayout" l, jsonb_array_elements(l.doc::jsonb->'layers') WITH ORDINALITY x(v, n)
  WHERE l.doc::jsonb @> '{"scenes":[{"id":"greetingMilka"}]}'
  GROUP BY l."themeId", l.doc::jsonb
)
UPDATE "ThemeLayout" l SET doc = next.doc, "updatedAt" = now()
  FROM next WHERE next."themeId" = l."themeId" AND l.doc::jsonb <> next.doc;

COMMIT;
