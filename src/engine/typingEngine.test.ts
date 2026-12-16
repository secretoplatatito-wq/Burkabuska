import test from 'node:test';
import assert from 'node:assert/strict';
import {
  DEFAULT_PRIVACY_CONFIG,
  DEFAULT_TYPING_CONFIG,
} from '../data/presets';
import {
  applySuggestionToText,
  decodeSwipePath,
  getSuggestions,
  insertTextWithRules,
} from './typingEngine';

test('excludes predictions when active field is password and privacy protection is enabled', () => {
  const suggestions = getSuggestions(
    'liq',
    3,
    DEFAULT_TYPING_CONFIG,
    DEFAULT_PRIVACY_CONFIG,
    'password'
  );
  assert.deepEqual(suggestions, []);
});

test('returns prefix predictions, autocorrect, and emoji suggestions for normal text fields', () => {
  const prefix = getSuggestions(
    'liq',
    3,
    DEFAULT_TYPING_CONFIG,
    DEFAULT_PRIVACY_CONFIG,
    'messaging'
  );
  assert.ok(prefix.some((s) => s.text.toLowerCase() === 'liquid'));

  const typo = getSuggestions(
    'keyborad',
    8,
    DEFAULT_TYPING_CONFIG,
    DEFAULT_PRIVACY_CONFIG,
    'messaging'
  );
  assert.ok(typo.some((s) => s.text.toLowerCase() === 'keyboard'));

  const emoji = getSuggestions(
    'fire',
    4,
    DEFAULT_TYPING_CONFIG,
    DEFAULT_PRIVACY_CONFIG,
    'messaging'
  );
  assert.ok(emoji.some((s) => s.text === '🔥'));
});

test('expands custom text replacement shortcuts and handles double-space period', () => {
  const shortcutRes = insertTextWithRules(
    'omw',
    3,
    ' ',
    DEFAULT_TYPING_CONFIG,
    false
  );
  assert.equal(shortcutRes.nextText, 'On my way! ');

  const doubleSpace = insertTextWithRules(
    'Hello ',
    6,
    ' ',
    DEFAULT_TYPING_CONFIG,
    false
  );
  assert.equal(doubleSpace.nextText, 'Hello. ');
});

test('applies suggestion cleanly replacing current partial word', () => {
  const applied = applySuggestionToText('Testing liq', 11, 'liquid');
  assert.equal(applied.nextText, 'Testing liquid ');
});

test('decodes glide swipe path across QWERTY key coordinates', () => {
  const row = [
    { char: 'q', x: 15, y: 20 },
    { char: 'w', x: 45, y: 20 },
    { char: 'e', x: 75, y: 20 },
    { char: 'r', x: 105, y: 20 },
    { char: 't', x: 135, y: 20 },
    { char: 'y', x: 165, y: 20 },
    { char: 'u', x: 195, y: 20 },
    { char: 'i', x: 225, y: 20 },
    { char: 'o', x: 255, y: 20 },
    { char: 'p', x: 285, y: 20 },
    { char: 'a', x: 30, y: 60 },
    { char: 's', x: 60, y: 60 },
    { char: 'd', x: 90, y: 60 },
    { char: 'f', x: 120, y: 60 },
    { char: 'g', x: 150, y: 60 },
    { char: 'h', x: 180, y: 60 },
    { char: 'j', x: 210, y: 60 },
    { char: 'k', x: 240, y: 60 },
    { char: 'l', x: 270, y: 60 },
  ];
  // Swipe G -> L -> A -> S -> S
  const stroke = [
    { x: 150, y: 60 },
    { x: 270, y: 60 },
    { x: 30, y: 60 },
    { x: 60, y: 60 },
  ];
  const candidates = decodeSwipePath(stroke, row);
  assert.ok(candidates.includes('glass'));
});
