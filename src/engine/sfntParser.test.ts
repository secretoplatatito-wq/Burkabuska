import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { inspectSfntBuffer } from './sfntParser';

test('rejects invalid / non-SFNT files instead of renaming or pretending valid', () => {
  const bogus = Buffer.from('NOT_A_TTF_FILE_JUST_TEXT');
  const res = inspectSfntBuffer(bogus, 'broken.hwt');
  assert.equal(res.validSfnt, false);
  assert.ok(res.error && res.error.length > 0);
});

test('inspects DroidSansChinese.ttf from repository accurately as CBDT/CBLC color emoji font without ASCII letters', () => {
  const ttfPath = path.resolve(
    process.cwd(),
    'android-app/app/src/main/assets/fonts/DroidSansChinese.ttf'
  );
  assert.equal(fs.existsSync(ttfPath), true);
  const buf = fs.readFileSync(ttfPath);
  const res = inspectSfntBuffer(buf, 'DroidSansChinese.ttf');

  assert.equal(res.validSfnt, true);
  assert.equal(res.sfntFormat, 'TrueType');
  assert.equal(res.hasCbdtCblcEmoji, true);
  assert.equal(res.hasOutlineGlyphs, false);
  assert.equal(res.hasAsciiLetters, false);
  assert.equal(res.numGlyphs, 4531);
  assert.equal(res.mappedCodepoints, 1485);
  assert.equal(res.names.family, 'Apple MFFM Color Emoji');
});
