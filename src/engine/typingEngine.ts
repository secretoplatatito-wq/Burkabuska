import type { InputFieldType, PrivacyConfig, TypingConfig } from '../types/keyboard';

export interface SuggestionItem {
  text: string;
  kind: 'prediction' | 'autocorrect' | 'shortcut' | 'emoji' | 'next-word';
}

export interface KeyPoint {
  char: string;
  x: number;
  y: number;
}

export interface StrokePoint {
  x: number;
  y: number;
}

const CORE_WORDS_EN = [
  'the', 'that', 'this', 'there', 'they', 'their', 'then', 'thank', 'thanks', 'think', 'things',
  'hello', 'help', 'here', 'happy', 'heart', 'home', 'hope', 'have', 'having', 'how',
  'liquid', 'glass', 'keyboard', 'android', 'compose', 'kotlin', 'custom', 'crystal', 'clear',
  'smooth', 'studio', 'swipe', 'style', 'system', 'search', 'settings', 'surface', 'screen',
  'great', 'good', 'going', 'getting', 'glow', 'glassy', 'gradient', 'glide',
  'design', 'dark', 'light', 'layout', 'language', 'letter', 'letters', 'live', 'love',
  'world', 'work', 'working', 'with', 'will', 'would', 'what', 'when', 'where', 'which',
  'please', 'preset', 'presets', 'preview', 'privacy', 'perfect', 'performance', 'pixel',
  'fast', 'fluid', 'font', 'fonts', 'frosted', 'future', 'feature', 'features', 'field',
  'emoji', 'emojis', 'editor', 'blur', 'background', 'opacity', 'refraction', 'reflection',
  'chromatic', 'aberration', 'sticker', 'stickers', 'transparent', 'typography', 'typing',
  'message', 'morning', 'night', 'today', 'tomorrow', 'awesome', 'amazing', 'ready', 'quick',
  'yes', 'you', 'your', 'just', 'make', 'made', 'more', 'most', 'need', 'next', 'now',
  'clean', 'color', 'colors', 'control', 'controls', 'cool', 'create', 'check', 'clipboard',
];

const CORE_WORDS_MULTILINGUAL: Record<'es' | 'fr' | 'de', string[]> = {
  es: ['hola', 'gracias', 'buenos', 'teclado', 'cristal', 'texto', 'pantalla', 'ajustes', 'tiempo', 'siempre'],
  fr: ['bonjour', 'merci', 'clavier', 'verre', 'liquide', 'style', 'rapide', 'message', 'toujours', 'clair'],
  de: ['hallo', 'danke', 'tastatur', 'glas', 'flüssig', 'schrift', 'schnell', 'design', 'klar', 'immer'],
};

const NEXT_WORD_MAP: Record<string, string[]> = {
  hello: ['world', 'there', 'everyone'],
  thank: ['you', 'goodness'],
  thanks: ['for', 'again'],
  good: ['morning', 'night', 'work'],
  liquid: ['glass', 'crystal'],
  glass: ['keyboard', 'surface', 'preset'],
  how: ['are', 'is', 'about'],
  on: ['my', 'the', 'this'],
  my: ['way', 'keyboard', 'phone'],
  this: ['is', 'looks', 'keyboard'],
  i: ['am', 'love', 'need', 'think'],
  we: ['are', 'can', 'need'],
};

const EMOJI_KEYWORD_MAP: Record<string, string[]> = {
  fire: ['🔥'],
  flame: ['🔥'],
  heart: ['❤️', '🩵'],
  love: ['❤️', '😍'],
  happy: ['😊', '😄'],
  smile: ['😊', '🙂'],
  laugh: ['😂', '🤣'],
  cool: ['😎', '✨'],
  glass: ['🪟', '💎'],
  crystal: ['💎', '✨'],
  sparkle: ['✨', '🌟'],
  star: ['⭐', '✨'],
  coffee: ['☕'],
  rocket: ['🚀'],
  check: ['✅'],
  thumbs: ['👍'],
  ok: ['👌', '👍'],
  wave: ['👋'],
  hello: ['👋'],
  hi: ['👋'],
  party: ['🎉'],
  music: ['🎵'],
  sun: ['☀️'],
  moon: ['🌙'],
  rain: ['🌧️'],
  cat: ['🐱'],
  dog: ['🐶'],
};

export function editDistance(a: string, b: string): number {
  const m = a.length;
  const n = b.length;
  if (Math.abs(m - n) > 3) return 4;
  const dp: number[] = Array.from({ length: n + 1 }, (_, j) => j);
  for (let i = 1; i <= m; i++) {
    let prev = dp[0];
    dp[0] = i;
    for (let j = 1; j <= n; j++) {
      const temp = dp[j];
      if (a[i - 1] === b[j - 1]) {
        dp[j] = prev;
      } else {
        dp[j] = 1 + Math.min(prev, dp[j], dp[j - 1]);
      }
      prev = temp;
    }
  }
  return dp[n];
}

export function extractCurrentWordContext(text: string, cursorPos: number): {
  currentWord: string;
  prevWord: string;
  wordStart: number;
} {
  const before = text.slice(0, cursorPos);
  const wordMatch = before.match(/([A-Za-zÀ-ÖØ-öø-ÿ']+)$/);
  const currentWord = wordMatch ? wordMatch[1] : '';
  const wordStart = wordMatch ? before.length - currentWord.length : before.length;
  const prior = before.slice(0, wordStart).trimEnd();
  const prevMatch = prior.match(/([A-Za-zÀ-ÖØ-öø-ÿ']+)$/);
  const prevWord = prevMatch ? prevMatch[1].toLowerCase() : '';
  return { currentWord, prevWord, wordStart };
}

export function getSuggestions(
  text: string,
  cursorPos: number,
  typing: TypingConfig,
  privacy: PrivacyConfig,
  fieldType: InputFieldType
): SuggestionItem[] {
  if (
    fieldType === 'password' &&
    privacy.excludePasswordsFromLearning
  ) {
    return [];
  }
  if (privacy.incognitoMode && !typing.predictiveTyping) {
    return [];
  }
  if (!typing.predictiveTyping) return [];

  const { currentWord, prevWord } = extractCurrentWordContext(text, cursorPos);
  const lower = currentWord.toLowerCase();
  const results: SuggestionItem[] = [];
  const seen = new Set<string>();

  const pushUnique = (item: SuggestionItem) => {
    const key = item.text.toLowerCase();
    if (!seen.has(key) && results.length < 4) {
      seen.add(key);
      results.push(item);
    }
  };

  if (!lower) {
    if (typing.nextWordPrediction && prevWord && NEXT_WORD_MAP[prevWord]) {
      for (const next of NEXT_WORD_MAP[prevWord]) {
        pushUnique({ text: next, kind: 'next-word' });
      }
    }
    if (typing.emojiSuggestions && prevWord && EMOJI_KEYWORD_MAP[prevWord]) {
      for (const emoji of EMOJI_KEYWORD_MAP[prevWord]) {
        pushUnique({ text: emoji, kind: 'emoji' });
      }
    }
    if (results.length === 0) {
      for (const starter of ['Hello', 'Thanks', 'Liquid']) {
        pushUnique({ text: starter, kind: 'next-word' });
      }
    }
    return results;
  }

  // Shortcut check
  if (typing.customShortcuts[lower]) {
    pushUnique({ text: typing.customShortcuts[lower], kind: 'shortcut' });
  }

  // Emoji match
  if (typing.emojiSuggestions && EMOJI_KEYWORD_MAP[lower]) {
    for (const emoji of EMOJI_KEYWORD_MAP[lower]) {
      pushUnique({ text: emoji, kind: 'emoji' });
    }
  }

  // Build candidate pool
  const langWords =
    typing.activeLanguage === 'en'
      ? []
      : CORE_WORDS_MULTILINGUAL[typing.activeLanguage] || [];
  const pool = [...typing.personalDictionary, ...langWords, ...CORE_WORDS_EN];

  // Exact prefix matches first
  for (const word of pool) {
    if (word.toLowerCase().startsWith(lower)) {
      pushUnique({ text: word, kind: 'prediction' });
    }
  }

  // Autocorrect candidates via edit distance if no strong prefix match
  if (typing.autocorrect && lower.length >= 2) {
    const scored = pool
      .map((word) => ({ word, dist: editDistance(lower, word.toLowerCase()) }))
      .filter((x) => x.dist > 0 && x.dist <= 2)
      .sort((a, b) => a.dist - b.dist);
    for (const item of scored) {
      pushUnique({ text: item.word, kind: 'autocorrect' });
    }
  }

  return results;
}

export function decodeSwipePath(
  stroke: StrokePoint[],
  keyPoints: KeyPoint[],
  extraDictionary: string[] = []
): string[] {
  if (stroke.length < 2 || keyPoints.length === 0) return [];

  const nearestChar = (pt: StrokePoint): string => {
    let bestChar = keyPoints[0].char;
    let bestDist = Infinity;
    for (const kp of keyPoints) {
      const dx = pt.x - kp.x;
      const dy = pt.y - kp.y;
      const d = dx * dx + dy * dy;
      if (d < bestDist) {
        bestDist = d;
        bestChar = kp.char;
      }
    }
    return bestChar.toLowerCase();
  };

  // Deduplicate sequential nearest chars along stroke
  const pathChars: string[] = [];
  for (const pt of stroke) {
    const c = nearestChar(pt);
    if (pathChars[pathChars.length - 1] !== c) {
      pathChars.push(c);
    }
  }

  if (pathChars.length === 0) return [];
  const startChar = pathChars[0];
  const endChar = pathChars[pathChars.length - 1];
  const pathStr = pathChars.join('');

  const pool = [...extraDictionary, ...CORE_WORDS_EN];
  const scored: Array<{ word: string; score: number }> = [];

  for (const word of pool) {
    const w = word.toLowerCase();
    if (w.length < 2) continue;
    let score = 0;
    if (w[0] === startChar) score += 4;
    if (w[w.length - 1] === endChar) score += 4;

    // Subsequence alignment count
    let pIdx = 0;
    let matched = 0;
    for (let i = 0; i < w.length; i++) {
      const found = pathStr.indexOf(w[i], pIdx);
      if (found !== -1) {
        matched++;
        pIdx = found;
      }
    }
    score += (matched / w.length) * 6;
    score -= Math.abs(w.length - pathChars.length) * 0.45;
    if (w[0] === startChar && w[w.length - 1] === endChar && matched >= Math.max(2, w.length - 1)) {
      scored.push({ word, score });
    }
  }

  scored.sort((a, b) => b.score - a.score);
  const unique: string[] = [];
  for (const item of scored) {
    if (!unique.includes(item.word)) unique.push(item.word);
    if (unique.length >= 3) break;
  }
  return unique;
}

export function insertTextWithRules(
  text: string,
  cursorPos: number,
  input: string,
  typing: TypingConfig,
  shiftActive: boolean
): { nextText: string; nextCursor: number; consumeShift: boolean } {
  const before = text.slice(0, cursorPos);
  const after = text.slice(cursorPos);

  // Double-space period rule
  if (input === ' ' && typing.doubleSpacePeriod) {
    if (before.length >= 2 && before.endsWith(' ') && !before.endsWith('  ') && /[A-Za-z0-9)]$/.test(before.slice(0, -1))) {
      const replaced = before.slice(0, -1) + '. ';
      return {
        nextText: replaced + after,
        nextCursor: replaced.length,
        consumeShift: false,
      };
    }
  }

  // Shortcut expansion on space or punctuation
  if ((input === ' ' || input === '.' || input === ',' || input === '!') && Object.keys(typing.customShortcuts).length > 0) {
    const match = before.match(/([A-Za-z0-9]+)$/);
    if (match) {
      const token = match[1].toLowerCase();
      const expansion = typing.customShortcuts[token];
      if (expansion) {
        const prefix = before.slice(0, before.length - match[1].length);
        const nextBefore = prefix + expansion + input;
        return {
          nextText: nextBefore + after,
          nextCursor: nextBefore.length,
          consumeShift: false,
        };
      }
    }
  }

  let charToInsert = input;
  let consumeShift = false;
  if (/^[a-z]$/i.test(input)) {
    const shouldAutoCap =
      typing.autoCapitalization &&
      (before.length === 0 || /[.!?]\s+$/.test(before) || before.endsWith('\n'));
    if (shiftActive || shouldAutoCap) {
      charToInsert = input.toUpperCase();
      consumeShift = shiftActive;
    } else {
      charToInsert = input.toLowerCase();
    }
  }

  const nextBefore = before + charToInsert;
  return {
    nextText: nextBefore + after,
    nextCursor: nextBefore.length,
    consumeShift,
  };
}

export function applySuggestionToText(
  text: string,
  cursorPos: number,
  suggestion: string
): { nextText: string; nextCursor: number } {
  const { currentWord, wordStart } = extractCurrentWordContext(text, cursorPos);
  const before = text.slice(0, wordStart);
  const after = text.slice(cursorPos);
  const insert = currentWord.length > 0 ? suggestion + ' ' : suggestion + ' ';
  const nextBefore = before + insert;
  return {
    nextText: nextBefore + after,
    nextCursor: nextBefore.length,
  };
}
