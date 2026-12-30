import assert from "node:assert/strict";
import test from "node:test";
import { peopleComing } from "../src/lib/invitations/party";
import { resolveContent, SAMPLE_CONTENT_INPUT, staticTextLines } from "../src/lib/themes/builder/content";

const lines = (text: string, allowedCount: number | undefined) =>
  staticTextLines(text, resolveContent({ ...SAMPLE_CONTENT_INPUT, allowedCount }));

test("the guest is not counted as her own companion", () => {
  assert.deepEqual(lines("عدد المرافقين: {allowedCount}", 1), []);
  assert.deepEqual(lines("عدد المرافقين: {allowedCount}", 2), ["عدد المرافقين: 1"]);
  assert.deepEqual(lines("عدد المرافقين: {allowedCount}", 4), ["عدد المرافقين: 3"]);
});

test("a line that counts people counts her too, and is left out when she is alone", () => {
  assert.deepEqual(lines("عدد الأشخاص: {allowedCount}", 1), []);
  assert.deepEqual(lines("عدد الأشخاص: {allowedCount}", 3), ["عدد الأشخاص: 3"]);
  assert.deepEqual(lines("عدد الأشخاص: {allowedCount}", undefined), []);
});

test("every other line prints as it did", () => {
  assert.deepEqual(lines("{guestName}\nعدد المرافقين: {allowedCount}", 1), [SAMPLE_CONTENT_INPUT.guestName]);
  assert.deepEqual(lines("بطاقة الدخول\n\nأهلاً", 1), ["بطاقة الدخول", "", "أهلاً"]);
});

test("the pass follows her answer only when the event lets her choose", () => {
  assert.equal(peopleComing({ allowedCount: 3, allowGuestPartySize: true, replied: 1 }), 1);
  assert.equal(peopleComing({ allowedCount: 3, allowGuestPartySize: true, replied: null }), 3);
  assert.equal(peopleComing({ allowedCount: 2, allowGuestPartySize: true, replied: 3 }), 2);
  assert.equal(peopleComing({ allowedCount: 3, allowGuestPartySize: false, replied: 1 }), 3);
});
