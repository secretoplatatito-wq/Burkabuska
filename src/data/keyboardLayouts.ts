import type { KeyboardPage, LayoutScheme } from '../types/keyboard';

export interface KeyDefinition {
  id: string;
  label: string;
  secondary?: string;
  alternates?: string[];
  widthWeight?: number;
  kind?: 'char' | 'shift' | 'backspace' | 'space' | 'enter' | 'mode' | 'comma' | 'period' | 'globe';
}

export const LONG_PRESS_ALTERNATES: Record<string, string[]> = {
  a: ['à', 'á', 'â', 'ä', 'æ', 'ã', 'å', 'ā'],
  c: ['ç', 'ć', 'č'],
  e: ['è', 'é', 'ê', 'ë', 'ē', 'ė', 'ę'],
  i: ['î', 'ï', 'í', 'ī', 'į', 'ì'],
  n: ['ñ', 'ń'],
  o: ['ô', 'ö', 'ò', 'ó', 'œ', 'ø', 'ō', 'õ'],
  s: ['ß', 'ś', 'š'],
  u: ['û', 'ü', 'ù', 'ú', 'ū'],
  y: ['ÿ'],
  z: ['ž', 'ź', 'ż'],
  '0': ['°', '∅'],
  '-': ['–', '—', '•'],
  '/': ['\\'],
  '$': ['€', '£', '¥', '₩', '¢'],
  '&': ['§'],
  '"': ['«', '»', '„', '“', '”'],
  '.': ['…', '·', ',', '!', '?'],
  '?': ['¿'],
  '!': ['¡'],
};

const ALPHA_ROWS: Record<LayoutScheme, string[][]> = {
  qwerty: [
    ['q', 'w', 'e', 'r', 't', 'y', 'u', 'i', 'o', 'p'],
    ['a', 's', 'd', 'f', 'g', 'h', 'j', 'k', 'l'],
    ['z', 'x', 'c', 'v', 'b', 'n', 'm'],
  ],
  qwertz: [
    ['q', 'w', 'e', 'r', 't', 'z', 'u', 'i', 'o', 'p'],
    ['a', 's', 'd', 'f', 'g', 'h', 'j', 'k', 'l'],
    ['y', 'x', 'c', 'v', 'b', 'n', 'm'],
  ],
  azerty: [
    ['a', 'z', 'e', 'r', 't', 'y', 'u', 'i', 'o', 'p'],
    ['q', 's', 'd', 'f', 'g', 'h', 'j', 'k', 'l', 'm'],
    ['w', 'x', 'c', 'v', 'b', 'n'],
  ],
};

const NUMBER_ROW_CHARS = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '0'];
const ROW1_SECONDARIES = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '0'];
const ROW2_SECONDARIES = ['@', '#', '$', '_', '&', '-', '+', '(', ')'];
const ROW3_SECONDARIES = ['*', '"', "'", ':', ';', '!', '?'];

export function buildKeyboardRows(
  scheme: LayoutScheme,
  page: KeyboardPage,
  includeNumberRow: boolean,
  shiftActive: boolean
): KeyDefinition[][] {
  if (page === 'numeric') {
    return [
      [
        { id: 'n1', label: '1', widthWeight: 1, kind: 'char' },
        { id: 'n2', label: '2', widthWeight: 1, kind: 'char' },
        { id: 'n3', label: '3', widthWeight: 1, kind: 'char' },
        { id: 'n-minus', label: '-', widthWeight: 0.85, kind: 'char' },
      ],
      [
        { id: 'n4', label: '4', widthWeight: 1, kind: 'char' },
        { id: 'n5', label: '5', widthWeight: 1, kind: 'char' },
        { id: 'n6', label: '6', widthWeight: 1, kind: 'char' },
        { id: 'n-space', label: 'Space', widthWeight: 0.85, kind: 'space' },
      ],
      [
        { id: 'n7', label: '7', widthWeight: 1, kind: 'char' },
        { id: 'n8', label: '8', widthWeight: 1, kind: 'char' },
        { id: 'n9', label: '9', widthWeight: 1, kind: 'char' },
        { id: 'n-bksp', label: '⌫', widthWeight: 0.85, kind: 'backspace' },
      ],
      [
        { id: 'n-abc', label: 'ABC', widthWeight: 1, kind: 'mode' },
        { id: 'n0', label: '0', widthWeight: 1, kind: 'char' },
        { id: 'n-dot', label: '.', widthWeight: 1, kind: 'char' },
        { id: 'n-enter', label: '↵', widthWeight: 0.85, kind: 'enter' },
      ],
    ];
  }

  if (page === 'symbols') {
    return [
      NUMBER_ROW_CHARS.map((n) => ({
        id: `sym-${n}`,
        label: n,
        alternates: LONG_PRESS_ALTERNATES[n],
        widthWeight: 1,
        kind: 'char' as const,
      })),
      ['-', '/', ':', ';', '(', ')', '$', '&', '@', '"'].map((c, idx) => ({
        id: `sym1-${idx}`,
        label: c,
        alternates: LONG_PRESS_ALTERNATES[c],
        widthWeight: 1,
        kind: 'char' as const,
      })),
      [
        { id: 'sym2-toggle', label: '#+=', widthWeight: 1.45, kind: 'mode' as const },
        ...['.', ',', '?', '!', "'"].map((c, idx) => ({
          id: `sym1-b-${idx}`,
          label: c,
          alternates: LONG_PRESS_ALTERNATES[c],
          widthWeight: 1.1,
          kind: 'char' as const,
        })),
        { id: 'sym-bksp', label: '⌫', widthWeight: 1.45, kind: 'backspace' as const },
      ],
      [
        { id: 'abc-back', label: 'ABC', widthWeight: 1.35, kind: 'mode' as const },
        { id: 'sym-globe', label: '🌐', widthWeight: 1.05, kind: 'globe' as const },
        { id: 'sym-space', label: 'space', widthWeight: 4.1, kind: 'space' as const },
        { id: 'sym-dot', label: '.', widthWeight: 1, kind: 'period' as const },
        { id: 'sym-enter', label: '↵', widthWeight: 1.5, kind: 'enter' as const },
      ],
    ];
  }

  if (page === 'symbols2') {
    return [
      ['[', ']', '{', '}', '#', '%', '^', '*', '+', '='].map((c, idx) => ({
        id: `sym2-a-${idx}`,
        label: c,
        widthWeight: 1,
        kind: 'char' as const,
      })),
      ['_', '\\', '|', '~', '<', '>', '€', '£', '¥', '•'].map((c, idx) => ({
        id: `sym2-b-${idx}`,
        label: c,
        widthWeight: 1,
        kind: 'char' as const,
      })),
      [
        { id: 'sym1-toggle', label: '123', widthWeight: 1.45, kind: 'mode' as const },
        ...['.', ',', '?', '!', "'"].map((c, idx) => ({
          id: `sym2-c-${idx}`,
          label: c,
          widthWeight: 1.1,
          kind: 'char' as const,
        })),
        { id: 'sym2-bksp', label: '⌫', widthWeight: 1.45, kind: 'backspace' as const },
      ],
      [
        { id: 'abc-back2', label: 'ABC', widthWeight: 1.35, kind: 'mode' as const },
        { id: 'sym2-globe', label: '🌐', widthWeight: 1.05, kind: 'globe' as const },
        { id: 'sym2-space', label: 'space', widthWeight: 4.1, kind: 'space' as const },
        { id: 'sym2-dot', label: '.', widthWeight: 1, kind: 'period' as const },
        { id: 'sym2-enter', label: '↵', widthWeight: 1.5, kind: 'enter' as const },
      ],
    ];
  }

  const alpha = ALPHA_ROWS[scheme];
  const rows: KeyDefinition[][] = [];

  if (includeNumberRow) {
    rows.push(
      NUMBER_ROW_CHARS.map((n) => ({
        id: `num-${n}`,
        label: n,
        alternates: LONG_PRESS_ALTERNATES[n],
        widthWeight: 1,
        kind: 'char' as const,
      }))
    );
  }

  rows.push(
    alpha[0].map((ch, idx) => ({
      id: `r1-${ch}`,
      label: shiftActive ? ch.toUpperCase() : ch,
      secondary: includeNumberRow ? undefined : ROW1_SECONDARIES[idx],
      alternates: LONG_PRESS_ALTERNATES[ch],
      widthWeight: 1,
      kind: 'char' as const,
    }))
  );

  rows.push(
    alpha[1].map((ch, idx) => ({
      id: `r2-${ch}`,
      label: shiftActive ? ch.toUpperCase() : ch,
      secondary: ROW2_SECONDARIES[idx],
      alternates: LONG_PRESS_ALTERNATES[ch],
      widthWeight: 1,
      kind: 'char' as const,
    }))
  );

  rows.push([
    { id: 'shift', label: '⇧', widthWeight: 1.45, kind: 'shift' },
    ...alpha[2].map((ch, idx) => ({
      id: `r3-${ch}`,
      label: shiftActive ? ch.toUpperCase() : ch,
      secondary: ROW3_SECONDARIES[idx],
      alternates: LONG_PRESS_ALTERNATES[ch],
      widthWeight: 1,
      kind: 'char' as const,
    })),
    { id: 'backspace', label: '⌫', widthWeight: 1.45, kind: 'backspace' },
  ]);

  rows.push([
    { id: 'mode-sym', label: '?123', widthWeight: 1.35, kind: 'mode' },
    { id: 'comma', label: ',', widthWeight: 0.9, kind: 'comma' },
    { id: 'globe', label: '🌐', widthWeight: 0.95, kind: 'globe' },
    { id: 'space', label: 'space', widthWeight: 4.1, kind: 'space' },
    { id: 'period', label: '.', alternates: LONG_PRESS_ALTERNATES['.'], widthWeight: 0.95, kind: 'period' },
    { id: 'enter', label: '↵', widthWeight: 1.5, kind: 'enter' },
  ]);

  return rows;
}

export interface EmojiEntry {
  char: string;
  name: string;
  category: 'Smileys' | 'Gestures' | 'Nature' | 'Food' | 'Objects' | 'Symbols';
  supportsSkinTone?: boolean;
}

export const SKIN_TONES = [
  { id: 'default', label: 'Default', modifier: '', swatch: '#facc15' },
  { id: 'light', label: 'Light', modifier: '\u{1F3FB}', swatch: '#fde2c4' },
  { id: 'med-light', label: 'Med-Light', modifier: '\u{1F3FC}', swatch: '#e5b887' },
  { id: 'medium', label: 'Medium', modifier: '\u{1F3FD}', swatch: '#c68b59' },
  { id: 'med-dark', label: 'Med-Dark', modifier: '\u{1F3FE}', swatch: '#8d5524' },
  { id: 'dark', label: 'Dark', modifier: '\u{1F3FF}', swatch: '#523218' },
];

export const EMOJI_CATALOG: EmojiEntry[] = [
  { char: '😀', name: 'grinning face happy smile', category: 'Smileys' },
  { char: '😂', name: 'joy laugh crying tears', category: 'Smileys' },
  { char: '🥹', name: 'holding back tears touched', category: 'Smileys' },
  { char: '😊', name: 'smiling blush warm happy', category: 'Smileys' },
  { char: '😍', name: 'heart eyes love adore', category: 'Smileys' },
  { char: '😎', name: 'sunglasses cool chill', category: 'Smileys' },
  { char: '🥳', name: 'party celebration birthday', category: 'Smileys' },
  { char: '🤩', name: 'star struck excited', category: 'Smileys' },
  { char: '🤔', name: 'thinking ponder hmm', category: 'Smileys' },
  { char: '🫠', name: 'melting face liquid', category: 'Smileys' },
  { char: '🫡', name: 'saluting face', category: 'Smileys' },
  { char: '🫶', name: 'heart hands love', category: 'Gestures', supportsSkinTone: true },
  { char: '👋', name: 'waving hand hello bye', category: 'Gestures', supportsSkinTone: true },
  { char: '👍', name: 'thumbs up ok yes approve', category: 'Gestures', supportsSkinTone: true },
  { char: '👌', name: 'ok hand perfect', category: 'Gestures', supportsSkinTone: true },
  { char: '🙏', name: 'folded hands please thanks', category: 'Gestures', supportsSkinTone: true },
  { char: '👏', name: 'clapping hands applause', category: 'Gestures', supportsSkinTone: true },
  { char: '✌️', name: 'victory peace hand', category: 'Gestures', supportsSkinTone: true },
  { char: '🔥', name: 'fire flame hot lit', category: 'Nature' },
  { char: '✨', name: 'sparkles magic shine', category: 'Nature' },
  { char: '🌊', name: 'water wave ocean liquid', category: 'Nature' },
  { char: '❄️', name: 'snowflake frost cold ice', category: 'Nature' },
  { char: '🌙', name: 'crescent moon night', category: 'Nature' },
  { char: '☀️', name: 'sun bright daylight', category: 'Nature' },
  { char: '🌸', name: 'cherry blossom flower', category: 'Nature' },
  { char: '☕', name: 'coffee espresso cafe', category: 'Food' },
  { char: '🍵', name: 'matcha tea cup', category: 'Food' },
  { char: '🥐', name: 'croissant pastry', category: 'Food' },
  { char: '🍣', name: 'sushi japanese food', category: 'Food' },
  { char: '🍓', name: 'strawberry fruit', category: 'Food' },
  { char: '💎', name: 'gem diamond crystal glass', category: 'Objects' },
  { char: '📱', name: 'phone mobile smartphone android', category: 'Objects' },
  { char: '⌨️', name: 'keyboard typing', category: 'Objects' },
  { char: '🎧', name: 'headphones audio music', category: 'Objects' },
  { char: '🚀', name: 'rocket launch fast', category: 'Objects' },
  { char: '🎨', name: 'palette art paint studio', category: 'Objects' },
  { char: '❤️', name: 'red heart love', category: 'Symbols' },
  { char: '🩵', name: 'light blue heart glass', category: 'Symbols' },
  { char: '✅', name: 'check mark done verified', category: 'Symbols' },
  { char: '⚡', name: 'lightning bolt fast', category: 'Symbols' },
  { char: '🎵', name: 'musical note audio', category: 'Symbols' },
  { char: '🌐', name: 'globe language world', category: 'Symbols' },
];
