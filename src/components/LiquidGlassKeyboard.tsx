import React, { useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Clipboard,
  Delete,
  Globe,
  Grid,
  GripHorizontal,
  Maximize2,
  Minimize2,
  Palette,
  Pin,
  Search,
  Settings,
  Smile,
  Sparkles,
  Sticker,
  Trash2,
  Type,
  Languages,
} from 'lucide-react';
import {
  buildKeyboardRows,
  EMOJI_CATALOG,
  SKIN_TONES,
  type KeyDefinition,
} from '../data/keyboardLayouts';
import { computeGlassStyles } from '../engine/glassMath';
import {
  decodeSwipePath,
  type KeyPoint,
  type StrokePoint,
  type SuggestionItem,
} from '../engine/typingEngine';
import type {
  AnimationConfig,
  BackgroundConfig,
  ClipboardEntry,
  ExperiencePresetId,
  FontConfig,
  InputFieldType,
  KeyboardPage,
  LayoutConfig,
  LiquidGlassConfig,
  PerformanceConfig,
  PrivacyConfig,
  TypingConfig,
} from '../types/keyboard';
import { MonochromeStickerSvg } from './MonochromeStickerSvg';

type ActiveSubPanel = 'keys' | 'emoji' | 'clipboard' | 'stickers' | 'gif' | 'text-edit';

interface LiquidGlassKeyboardProps {
  experience: ExperiencePresetId;
  isDarkSurface: boolean;
  glass: LiquidGlassConfig;
  background: BackgroundConfig;
  font: FontConfig;
  layout: LayoutConfig;
  typing: TypingConfig;
  animations: AnimationConfig;
  performance: PerformanceConfig;
  privacy: PrivacyConfig;
  fieldType: InputFieldType;
  suggestions: SuggestionItem[];
  clipboardHistory: ClipboardEntry[];
  recentEmojis: string[];
  onKeyPress: (char: string) => void;
  onBackspace: () => void;
  onEnter: () => void;
  onSpace: () => void;
  onSelectSuggestion: (text: string) => void;
  onInsertEmoji: (emoji: string) => void;
  onPasteClipboard: (text: string) => void;
  onTogglePinClipboard: (id: string) => void;
  onDeleteClipboard: (id: string) => void;
  onClearClipboard: () => void;
  onSwitchLanguage: () => void;
  onMoveCursor: (delta: number) => void;
  onTextAction: (action: 'select-all' | 'copy' | 'cut' | 'paste') => void;
  onOpenSection: (section: 'presets' | 'glass-editor' | 'fonts-emoji' | 'layout') => void;
  onUpdateLayoutPosition: (pos: LayoutConfig['keyboardPosition']) => void;
}

const BUILTIN_STICKER_PACK = [
  { id: 's1', label: 'Crystal', glyph: '💎' },
  { id: 's2', label: 'Frost', glyph: '❄️' },
  { id: 's3', label: 'Wave', glyph: '🌊' },
  { id: 's4', label: 'Sparkle', glyph: '✨' },
  { id: 's5', label: 'Blossom', glyph: '🌸' },
  { id: 's6', label: 'Fire', glyph: '🔥' },
];

const BUILTIN_GIF_LOOPS = [
  { id: 'g1', title: 'Liquid Ripple', text: '[GIF: Liquid Ripple 🌊]', hue: 'from-sky-400/40 to-indigo-400/40' },
  { id: 'g2', title: 'Prism Refraction', text: '[GIF: Prism Refraction 💎]', hue: 'from-cyan-400/40 to-blue-500/40' },
  { id: 'g3', title: 'Glass Pulse', text: '[GIF: Glass Pulse ✨]', hue: 'from-slate-300/40 to-sky-300/40' },
];

export const LiquidGlassKeyboard: React.FC<LiquidGlassKeyboardProps> = ({
  experience,
  isDarkSurface,
  glass,
  background,
  font,
  layout,
  typing,
  animations,
  performance,
  privacy,
  fieldType,
  suggestions,
  clipboardHistory,
  recentEmojis,
  onKeyPress,
  onBackspace,
  onEnter,
  onSpace,
  onSelectSuggestion,
  onInsertEmoji,
  onPasteClipboard,
  onTogglePinClipboard,
  onDeleteClipboard,
  onClearClipboard,
  onSwitchLanguage,
  onMoveCursor,
  onTextAction,
  onOpenSection,
  onUpdateLayoutPosition,
}) => {
  const [page, setPage] = useState<KeyboardPage>('letters');
  const [shiftActive, setShiftActive] = useState(false);
  const [capsLock, setCapsLock] = useState(false);
  const [subPanel, setSubPanel] = useState<ActiveSubPanel>('keys');
  const [pressedKeyId, setPressedKeyId] = useState<string | null>(null);
  const [alternatesKey, setAlternatesKey] = useState<{
    key: KeyDefinition;
    items: string[];
  } | null>(null);

  // Emoji Picker state
  const [emojiSearch, setEmojiSearch] = useState('');
  const [emojiCategory, setEmojiCategory] = useState<'Recent' | 'Smileys' | 'Gestures' | 'Nature' | 'Food' | 'Objects' | 'Symbols'>('Smileys');
  const [skinToneIdx, setSkinToneIdx] = useState(0);

  // Swipe / Glide typing state
  const keyboardRef = useRef<HTMLDivElement | null>(null);
  const keyButtonRefs = useRef<Map<string, HTMLButtonElement>>(new Map());
  const longPressTimerRef = useRef<number | null>(null);
  const [swipePoints, setSwipePoints] = useState<StrokePoint[]>([]);
  const [isSwiping, setIsSwiping] = useState(false);
  const [swipeCandidates, setSwipeCandidates] = useState<string[]>([]);

  // Floating drag offset
  const [floatingOffset, setFloatingOffset] = useState({ x: 0, y: 0 });
  const dragStartRef = useRef<{ x: number; y: number; ox: number; oy: number } | null>(null);

  const computed = useMemo(
    () =>
      computeGlassStyles(
        glass,
        background,
        performance,
        isDarkSurface,
        layout.keyColor,
        layout.specialKeyColor
      ),
    [glass, background, performance, isDarkSurface, layout.keyColor, layout.specialKeyColor]
  );

  const effectiveNumRow =
    layout.numberRow || (experience === 'gboard' && layout.numberRow);

  const rows = useMemo(
    () => buildKeyboardRows(layout.scheme, page, effectiveNumRow, shiftActive || capsLock),
    [layout.scheme, page, effectiveNumRow, shiftActive, capsLock]
  );

  const fontFamilyCss = useMemo(() => {
    const base =
      font.textFont === 'custom' && font.customFontName
        ? `"${font.customFontName}"`
        : font.textFont === 'manrope'
        ? '"Manrope"'
        : font.textFont === 'system'
        ? '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif'
        : '"Plus Jakarta Sans"';
    if (font.useRepoEmojiFont) {
      return `${base}, "Apple MFFM Color Emoji", "Apple Color Emoji", "Segoe UI Emoji", "Noto Color Emoji", sans-serif`;
    }
    return `${base}, "Apple Color Emoji", "Segoe UI Emoji", "Noto Color Emoji", sans-serif`;
  }, [font.textFont, font.customFontName, font.useRepoEmojiFont]);

  const shapeRadiusPx =
    layout.keyShape === 'pill'
      ? 999
      : layout.keyShape === 'sharp'
      ? 4
      : layout.keyShape === 'squircle'
      ? Math.max(8, glass.keyCornerRadius - 2)
      : glass.keyCornerRadius;

  const filteredEmojis = useMemo(() => {
    const q = emojiSearch.trim().toLowerCase();
    if (q) {
      return EMOJI_CATALOG.filter((e) => e.name.includes(q) || e.category.toLowerCase().includes(q));
    }
    if (emojiCategory === 'Recent') {
      return recentEmojis.map((char) => ({
        char,
        name: 'recent',
        category: 'Smileys' as const,
        supportsSkinTone: false,
      }));
    }
    return EMOJI_CATALOG.filter((e) => e.category === emojiCategory);
  }, [emojiSearch, emojiCategory, recentEmojis]);

  const widthStyle =
    layout.keyboardPosition === 'one-handed-left' ||
    layout.keyboardPosition === 'one-handed-right'
      ? '84%'
      : layout.keyboardPosition === 'floating'
      ? '88%'
      : `${layout.keyboardWidth}%`;

  const alignmentClass =
    layout.keyboardPosition === 'one-handed-left'
      ? 'mr-auto'
      : layout.keyboardPosition === 'one-handed-right'
      ? 'ml-auto'
      : 'mx-auto';

  const clearLongPress = () => {
    if (longPressTimerRef.current !== null) {
      window.clearTimeout(longPressTimerRef.current);
      longPressTimerRef.current = null;
    }
  };

  const triggerKeyCommit = (key: KeyDefinition) => {
    if (key.kind === 'shift') {
      if (shiftActive) {
        setCapsLock((prev) => !prev);
      } else {
        setShiftActive(true);
      }
      return;
    }
    if (key.kind === 'backspace') {
      onBackspace();
      return;
    }
    if (key.kind === 'enter') {
      onEnter();
      return;
    }
    if (key.kind === 'space') {
      onSpace();
      return;
    }
    if (key.kind === 'globe') {
      onSwitchLanguage();
      return;
    }
    if (key.kind === 'mode') {
      if (key.label === '?123' || key.label === '123') setPage('symbols');
      else if (key.label === '#+=') setPage('symbols2');
      else setPage('letters');
      return;
    }
    onKeyPress(key.label);
    if (shiftActive && !capsLock) {
      setShiftActive(false);
    }
  };

  const handlePointerDownKey = (key: KeyDefinition, e: React.PointerEvent) => {
    setPressedKeyId(key.id);
    setAlternatesKey(null);
    clearLongPress();

    if (key.alternates && key.alternates.length > 0) {
      longPressTimerRef.current = window.setTimeout(() => {
        setAlternatesKey({ key, items: key.alternates! });
      }, typing.longPressDelayMs);
    }

    if (typing.swipeTyping && page === 'letters' && key.kind === 'char' && keyboardRef.current) {
      const rect = keyboardRef.current.getBoundingClientRect();
      setSwipePoints([{ x: e.clientX - rect.left, y: e.clientY - rect.top }]);
      setIsSwiping(false);
    }
  };

  const handlePointerMoveKeyboard = (e: React.PointerEvent) => {
    if (!typing.swipeTyping || swipePoints.length === 0 || !keyboardRef.current) return;
    const rect = keyboardRef.current.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    const first = swipePoints[0];
    const distSq = (x - first.x) ** 2 + (y - first.y) ** 2;
    if (distSq > 324) {
      clearLongPress();
      setIsSwiping(true);
    }
    setSwipePoints((prev) => [...prev.slice(-48), { x, y }]);
  };

  const handlePointerUpKeyboard = () => {
    clearLongPress();
    if (isSwiping && swipePoints.length >= 3 && keyboardRef.current) {
      const boardRect = keyboardRef.current.getBoundingClientRect();
      const keyCenters: KeyPoint[] = [];
      keyButtonRefs.current.forEach((btn, id) => {
        if (!id.startsWith('r1-') && !id.startsWith('r2-') && !id.startsWith('r3-')) return;
        const r = btn.getBoundingClientRect();
        const ch = btn.dataset.char || '';
        if (ch) {
          keyCenters.push({
            char: ch,
            x: r.left - boardRect.left + r.width / 2,
            y: r.top - boardRect.top + r.height / 2,
          });
        }
      });
      const decoded = decodeSwipePath(swipePoints, keyCenters, typing.personalDictionary);
      setSwipeCandidates(decoded);
      if (decoded.length > 0) {
        onSelectSuggestion(decoded[0]);
      }
    }
    setIsSwiping(false);
    setSwipePoints([]);
    setPressedKeyId(null);
  };

  const renderToolbarIcon = (id: string) => {
    switch (id) {
      case 'emoji':
        return <Smile className="w-4 h-4" />;
      case 'stickers':
        return <Sticker className="w-4 h-4" />;
      case 'gif':
        return <Sparkles className="w-4 h-4" />;
      case 'clipboard':
        return <Clipboard className="w-4 h-4" />;
      case 'text-edit':
        return <Type className="w-4 h-4" />;
      case 'one-handed':
        return layout.keyboardPosition.startsWith('one-handed') ? (
          <Maximize2 className="w-4 h-4" />
        ) : (
          <Minimize2 className="w-4 h-4" />
        );
      case 'floating':
        return <Grid className="w-4 h-4" />;
      case 'themes':
        return <Palette className="w-4 h-4" />;
      case 'translate':
        return <Languages className="w-4 h-4" />;
      case 'search':
        return <Search className="w-4 h-4" />;
      default:
        return <Settings className="w-4 h-4" />;
    }
  };

  const handleToolbarAction = (id: string) => {
    if (id === 'emoji' || id === 'clipboard' || id === 'stickers' || id === 'gif' || id === 'text-edit') {
      setSubPanel((prev) => (prev === id ? 'keys' : (id as ActiveSubPanel)));
      return;
    }
    if (id === 'one-handed') {
      onUpdateLayoutPosition(
        layout.keyboardPosition === 'one-handed-right' ? 'bottom' : 'one-handed-right'
      );
      return;
    }
    if (id === 'floating') {
      setFloatingOffset({ x: 0, y: 0 });
      onUpdateLayoutPosition(layout.keyboardPosition === 'floating' ? 'bottom' : 'floating');
      return;
    }
    if (id === 'themes') {
      onOpenSection('presets');
      return;
    }
    if (id === 'translate') {
      onSwitchLanguage();
      return;
    }
    if (id === 'search') {
      setSubPanel('emoji');
      return;
    }
    onOpenSection('glass-editor');
  };

  const toolbarRow = (
    <div className="flex items-center justify-between gap-1 px-2 py-1.5 border-b border-white/15">
      <div className="flex items-center gap-1 overflow-x-auto no-scrollbar">
        {layout.toolbarButtons
          .filter((b) => b.enabled)
          .map((btn) => {
            const active = subPanel === btn.id;
            return (
              <button
                key={btn.id}
                type="button"
                aria-label={`Keyboard tool: ${btn.label}`}
                title={btn.label}
                onClick={() => handleToolbarAction(btn.id)}
                className={`inline-flex items-center justify-center p-1.5 rounded-lg transition-transform active:scale-95 shrink-0 ${
                  active
                    ? isDarkSurface
                      ? 'bg-white/20 text-white'
                      : 'bg-slate-900/12 text-slate-950'
                    : isDarkSurface
                    ? 'text-slate-200/85 hover:bg-white/10'
                    : 'text-slate-700 hover:bg-slate-900/8'
                }`}
              >
                {renderToolbarIcon(btn.id)}
              </button>
            );
          })}
      </div>
      <span
        className={`text-[11px] font-medium px-2 whitespace-nowrap shrink-0 ${
          isDarkSurface ? 'text-slate-300/80' : 'text-slate-600'
        }`}
      >
        {experience === 'ios' ? 'iOS' : experience === 'swiftkey' ? 'SwiftKey' : 'Gboard'} ·{' '}
        {typing.activeLanguage.toUpperCase()}
      </span>
    </div>
  );

  const suggestionStrip = layout.suggestionBarVisible && (
    <div
      className={`flex items-center gap-1.5 px-2.5 py-1.5 min-h-[38px] ${
        experience === 'ios' ? 'divide-x divide-slate-400/25' : ''
      }`}
    >
      {fieldType === 'password' && privacy.excludePasswordsFromLearning ? (
        <div
          className={`w-full text-center text-xs ${
            isDarkSurface ? 'text-slate-300/75' : 'text-slate-600'
          }`}
        >
          Suggestions paused in password field
        </div>
      ) : (
        (swipeCandidates.length > 0 && suggestions.length === 0
          ? swipeCandidates.map((w) => ({ text: w, kind: 'prediction' as const }))
          : suggestions
        ).map((item, i) => (
          <button
            key={`${item.text}-${i}`}
            type="button"
            onClick={() => {
              onSelectSuggestion(item.text);
              setSwipeCandidates([]);
            }}
            style={{ fontFamily: fontFamilyCss }}
            className={`flex-1 py-1 px-2 text-sm truncate transition-all active:scale-95 ${
              experience === 'ios' ? 'rounded-none first:rounded-l-lg last:rounded-r-lg' : 'rounded-lg'
            } ${
              i === 0 && item.kind === 'autocorrect'
                ? 'font-semibold underline decoration-sky-400/70'
                : 'font-medium'
            } ${
              isDarkSurface
                ? 'text-slate-100 hover:bg-white/10'
                : 'text-slate-900 hover:bg-white/40'
            }`}
          >
            {item.text}
          </button>
        ))
      )}
    </div>
  );

  const transitionDuration = animations.reducedMotion ? 0 : animations.panelTransitionMs;

  return (
    <div className="relative w-full select-none" data-testid="liquid-glass-keyboard-wrapper">
      {/* SVG Optical Refraction Filter */}
      <svg className="absolute w-0 h-0 pointer-events-none" aria-hidden="true">
        <defs>
          <filter id="liquid-glass-refract" x="-10%" y="-10%" width="120%" height="120%">
            <feTurbulence
              type="fractalNoise"
              baseFrequency="0.014 0.022"
              numOctaves="2"
              result="noise"
            />
            <feDisplacementMap
              in="SourceGraphic"
              in2="noise"
              scale={computed.refractionScale}
              xChannelSelector="R"
              yChannelSelector="G"
            />
          </filter>
        </defs>
      </svg>

      {/* Main Keyboard Shell */}
      <div
        ref={keyboardRef}
        onPointerMove={handlePointerMoveKeyboard}
        onPointerUp={handlePointerUpKeyboard}
        onPointerCancel={handlePointerUpKeyboard}
        style={{
          width: widthStyle,
          borderRadius: `${glass.keyboardCornerRadius}px`,
          border: computed.containerBorder,
          boxShadow: computed.containerShadow,
          transform:
            layout.keyboardPosition === 'floating'
              ? `translate3d(${floatingOffset.x}px, ${floatingOffset.y}px, 0)`
              : undefined,
          transition: `border-radius ${transitionDuration}ms cubic-bezier(0.16, 1, 0.3, 1), width ${transitionDuration}ms cubic-bezier(0.16, 1, 0.3, 1)`,
        }}
        className={`relative overflow-hidden ${alignmentClass}`}
      >
        {/* Background Layer (Never destructively alters original image) */}
        <div
          aria-hidden="true"
          className="absolute inset-0 pointer-events-none overflow-hidden"
          style={{
            opacity: background.opacity / 100,
            filter: [
              `blur(${background.blur}px)`,
              `brightness(${(background.brightness * glass.backgroundBrightness) / 10000})`,
              `saturate(${background.saturation / 100})`,
              `contrast(${background.contrast / 100})`,
            ].join(' '),
          }}
        >
          {background.mode === 'image' && (
            <img
              src={background.imageUrl}
              alt=""
              referrerPolicy="no-referrer"
              className="w-full h-full"
              style={{
                objectFit: background.fit,
                objectPosition: `${background.posX}% ${background.posY}%`,
                transform: `scale(${background.scale / 100})`,
              }}
            />
          )}
          {background.mode === 'gradient' && (
            <div className="w-full h-full" style={{ background: background.gradientCss }} />
          )}
          {background.mode === 'solid' && (
            <div className="w-full h-full" style={{ backgroundColor: background.solidColor }} />
          )}
          {background.mode === 'animated' && (
            <div
              className="w-full h-full animate-pulse"
              style={{
                background:
                  'radial-gradient(circle at 22% 28%, rgba(125,211,252,0.75), transparent 52%), radial-gradient(circle at 80% 72%, rgba(165,180,252,0.72), transparent 55%), linear-gradient(135deg, #e2e8f0 0%, #cbd5e1 100%)',
              }}
            />
          )}
        </div>

        {/* Dimming & Chromatic Tint Layer */}
        <div
          aria-hidden="true"
          className="absolute inset-0 pointer-events-none"
          style={{
            backgroundColor: computed.dimmingOverlayCss,
            boxShadow: `inset 0 0 0 9999px ${computed.tintLayerCss}`,
          }}
        />

        {/* Frosted Liquid Glass Optical Surface */}
        <div
          className="relative z-[2]"
          style={{
            backgroundColor: computed.containerBg,
            backdropFilter: `blur(${computed.effectiveBlurPx}px) saturate(${glass.saturation}%)`,
            WebkitBackdropFilter: `blur(${computed.effectiveBlurPx}px) saturate(${glass.saturation}%)`,
            filter: computed.filterString,
          }}
        >
          {/* Transparent PNG / Monochrome Sticker Layer (preserves alpha = 0 regions above backdrop, beneath keys) */}
          {background.sticker.enabled && (
            <div
              aria-hidden="true"
              className="absolute pointer-events-none z-[1]"
              style={{
                left: `${background.sticker.posX}%`,
                top: `${background.sticker.posY}%`,
                width: `${Math.round((background.sticker.scale / 100) * 140)}px`,
                height: `${Math.round((background.sticker.scale / 100) * 140)}px`,
                opacity: background.sticker.opacity / 100,
                transform: 'translate(-50%, -50%)',
                color: isDarkSurface ? '#f1f5f9' : '#0f172a',
              }}
            >
              <MonochromeStickerSvg
                presetId={background.sticker.presetId}
                customDataUrl={background.sticker.customDataUrl}
                monochrome={background.sticker.monochrome}
                className="w-full h-full"
              />
            </div>
          )}
          {/* Floating Drag Bar */}
          {layout.keyboardPosition === 'floating' && (
            <div
              onPointerDown={(e) => {
                dragStartRef.current = {
                  x: e.clientX,
                  y: e.clientY,
                  ox: floatingOffset.x,
                  oy: floatingOffset.y,
                };
                const onMove = (ev: PointerEvent) => {
                  if (!dragStartRef.current) return;
                  setFloatingOffset({
                    x: Math.max(-140, Math.min(140, dragStartRef.current.ox + ev.clientX - dragStartRef.current.x)),
                    y: Math.max(-140, Math.min(140, dragStartRef.current.oy + ev.clientY - dragStartRef.current.y)),
                  });
                };
                const onUp = () => {
                  dragStartRef.current = null;
                  window.removeEventListener('pointermove', onMove);
                  window.removeEventListener('pointerup', onUp);
                };
                window.addEventListener('pointermove', onMove);
                window.addEventListener('pointerup', onUp);
              }}
              className="flex items-center justify-center py-1 cursor-grab active:cursor-grabbing border-b border-white/15"
            >
              <GripHorizontal className="w-4 h-4 opacity-60" />
            </div>
          )}

          {layout.toolbarPosition === 'top' && toolbarRow}
          {suggestionStrip}

          {/* Sub-Panels */}
          {subPanel === 'emoji' && (
            <div className="p-2.5 space-y-2" data-testid="keyboard-emoji-panel">
              <div className="flex items-center justify-between gap-2">
                <input
                  type="text"
                  value={emojiSearch}
                  onChange={(e) => setEmojiSearch(e.target.value)}
                  placeholder="Search emoji (e.g. fire, glass, happy)…"
                  aria-label="Search emoji"
                  className="flex-1 rounded-lg px-2.5 py-1.5 text-xs bg-white/60 dark:bg-slate-900/60 border border-white/40 text-slate-900 dark:text-white focus:outline-none"
                />
                <div className="flex items-center gap-1" role="group" aria-label="Emoji skin tone">
                  {SKIN_TONES.map((tone, idx) => (
                    <button
                      key={tone.id}
                      type="button"
                      aria-label={`Skin tone: ${tone.label}`}
                      onClick={() => setSkinToneIdx(idx)}
                      style={{ backgroundColor: tone.swatch }}
                      className={`w-5 h-5 rounded-full border ${
                        skinToneIdx === idx ? 'border-slate-900 scale-110' : 'border-white/70'
                      }`}
                    />
                  ))}
                </div>
                <button
                  type="button"
                  onClick={() => setSubPanel('keys')}
                  className="px-2 py-1 rounded-md text-xs font-medium bg-white/50 dark:bg-slate-800/70"
                >
                  ABC
                </button>
              </div>

              <div className="flex items-center gap-1 overflow-x-auto">
                {(['Recent', 'Smileys', 'Gestures', 'Nature', 'Food', 'Objects', 'Symbols'] as const).map(
                  (cat) => (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => {
                        setEmojiSearch('');
                        setEmojiCategory(cat);
                      }}
                      className={`px-2 py-1 rounded-md text-xs font-medium whitespace-nowrap ${
                        emojiCategory === cat && !emojiSearch
                          ? 'bg-sky-600 text-white'
                          : isDarkSurface
                          ? 'text-slate-200 hover:bg-white/10'
                          : 'text-slate-700 hover:bg-white/45'
                      }`}
                    >
                      {cat}
                    </button>
                  )
                )}
              </div>

              <div className="grid grid-cols-8 gap-1.5 max-h-40 overflow-y-auto py-1">
                {filteredEmojis.length === 0 ? (
                  <div className="col-span-8 text-center py-6 text-xs opacity-70">
                    No matching emojis found
                  </div>
                ) : (
                  filteredEmojis.map((item, i) => {
                    const outChar =
                      item.supportsSkinTone && SKIN_TONES[skinToneIdx].modifier
                        ? item.char + SKIN_TONES[skinToneIdx].modifier
                        : item.char;
                    return (
                      <button
                        key={`${item.char}-${i}`}
                        type="button"
                        aria-label={`Insert emoji ${item.name}`}
                        onClick={() => onInsertEmoji(outChar)}
                        style={{ fontFamily: fontFamilyCss }}
                        className="h-10 rounded-lg text-2xl flex items-center justify-center hover:bg-white/35 active:scale-90 transition-transform"
                      >
                        {outChar}
                      </button>
                    );
                  })
                )}
              </div>
            </div>
          )}

          {subPanel === 'clipboard' && (
            <div className="p-2.5 space-y-2" data-testid="keyboard-clipboard-panel">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold">Clipboard History ({clipboardHistory.length})</span>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={onClearClipboard}
                    className="px-2 py-1 rounded-md text-xs text-rose-600 dark:text-rose-300 bg-rose-500/10 hover:bg-rose-500/20"
                  >
                    Clear All
                  </button>
                  <button
                    type="button"
                    onClick={() => setSubPanel('keys')}
                    className="px-2 py-1 rounded-md text-xs font-medium bg-white/50 dark:bg-slate-800/70"
                  >
                    Done
                  </button>
                </div>
              </div>
              <div className="max-h-40 overflow-y-auto space-y-1.5">
                {clipboardHistory.length === 0 ? (
                  <p className="text-xs opacity-70 py-5 text-center">
                    Clipboard history is empty. Passwords are never stored here.
                  </p>
                ) : (
                  clipboardHistory.map((entry) => (
                    <div
                      key={entry.id}
                      className="flex items-center justify-between gap-2 rounded-xl px-2.5 py-2 bg-white/45 dark:bg-slate-800/50 border border-white/30"
                    >
                      <button
                        type="button"
                        onClick={() => {
                          onPasteClipboard(entry.text);
                          setSubPanel('keys');
                        }}
                        className="flex-1 text-left text-xs truncate font-medium"
                      >
                        {entry.text}
                      </button>
                      <button
                        type="button"
                        aria-label={entry.pinned ? 'Unpin clip' : 'Pin clip'}
                        onClick={() => onTogglePinClipboard(entry.id)}
                        className={`p-1 rounded ${entry.pinned ? 'text-sky-600' : 'opacity-60'}`}
                      >
                        <Pin className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        aria-label="Delete clip"
                        onClick={() => onDeleteClipboard(entry.id)}
                        className="p-1 rounded text-rose-600/80 hover:text-rose-600"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}

          {subPanel === 'stickers' && (
            <div className="p-3 space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold">Liquid Glass Stickers</span>
                <button
                  type="button"
                  onClick={() => setSubPanel('keys')}
                  className="px-2 py-1 rounded-md text-xs font-medium bg-white/50 dark:bg-slate-800/70"
                >
                  Back
                </button>
              </div>
              <div className="grid grid-cols-3 gap-2">
                {BUILTIN_STICKER_PACK.map((s) => (
                  <button
                    key={s.id}
                    type="button"
                    onClick={() => onInsertEmoji(s.glyph)}
                    style={{ fontFamily: fontFamilyCss }}
                    className="flex flex-col items-center justify-center py-3 rounded-xl bg-white/40 dark:bg-slate-800/45 border border-white/30 hover:scale-[1.03] transition-transform"
                  >
                    <span className="text-2xl">{s.glyph}</span>
                    <span className="text-[11px] mt-1 opacity-80">{s.label}</span>
                  </button>
                ))}
              </div>
            </div>
          )}

          {subPanel === 'gif' && (
            <div className="p-3 space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold">Offline Liquid Loops</span>
                <button
                  type="button"
                  onClick={() => setSubPanel('keys')}
                  className="px-2 py-1 rounded-md text-xs font-medium bg-white/50 dark:bg-slate-800/70"
                >
                  Back
                </button>
              </div>
              <div className="grid grid-cols-3 gap-2">
                {BUILTIN_GIF_LOOPS.map((g) => (
                  <button
                    key={g.id}
                    type="button"
                    onClick={() => {
                      onKeyPress(g.text);
                      setSubPanel('keys');
                    }}
                    className={`p-3 rounded-xl bg-gradient-to-br ${g.hue} border border-white/40 text-left hover:scale-[1.02] transition-transform`}
                  >
                    <div className="text-xs font-semibold">{g.title}</div>
                    <div className="text-[11px] opacity-75 mt-1">Tap to insert</div>
                  </button>
                ))}
              </div>
            </div>
          )}

          {subPanel === 'text-edit' && (
            <div className="p-3 space-y-2.5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold">Text Editing & Cursor Controls</span>
                <button
                  type="button"
                  onClick={() => setSubPanel('keys')}
                  className="px-2 py-1 rounded-md text-xs font-medium bg-white/50 dark:bg-slate-800/70"
                >
                  Keys
                </button>
              </div>
              <div className="grid grid-cols-4 gap-2">
                <button
                  type="button"
                  onClick={() => onMoveCursor(-1)}
                  className="py-2.5 rounded-xl bg-white/55 dark:bg-slate-800/60 border border-white/35 flex items-center justify-center gap-1 text-xs font-medium"
                >
                  <ArrowLeft className="w-4 h-4" /> Left
                </button>
                <button
                  type="button"
                  onClick={() => onMoveCursor(1)}
                  className="py-2.5 rounded-xl bg-white/55 dark:bg-slate-800/60 border border-white/35 flex items-center justify-center gap-1 text-xs font-medium"
                >
                  Right <ArrowRight className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => onTextAction('select-all')}
                  className="py-2.5 rounded-xl bg-white/55 dark:bg-slate-800/60 border border-white/35 text-xs font-medium"
                >
                  Select All
                </button>
                <button
                  type="button"
                  onClick={() => onTextAction('copy')}
                  className="py-2.5 rounded-xl bg-white/55 dark:bg-slate-800/60 border border-white/35 text-xs font-medium"
                >
                  Copy
                </button>
                <button
                  type="button"
                  onClick={() => onTextAction('cut')}
                  className="py-2.5 rounded-xl bg-white/55 dark:bg-slate-800/60 border border-white/35 text-xs font-medium"
                >
                  Cut
                </button>
                <button
                  type="button"
                  onClick={() => onTextAction('paste')}
                  className="py-2.5 rounded-xl bg-white/55 dark:bg-slate-800/60 border border-white/35 text-xs font-medium"
                >
                  Paste
                </button>
                <button
                  type="button"
                  onClick={onBackspace}
                  className="col-span-2 py-2.5 rounded-xl bg-white/55 dark:bg-slate-800/60 border border-white/35 text-xs font-medium"
                >
                  Delete Backspace
                </button>
              </div>
            </div>
          )}

          {/* Main Keyboard Key Grid */}
          {subPanel === 'keys' && (
            <div
              className="relative px-1.5 pb-2 pt-1"
              style={{
                display: 'flex',
                flexDirection: 'column',
                gap: `${glass.keySpacing}px`,
              }}
            >
              {/* Long-press Alternate Characters Popover */}
              {alternatesKey && (
                <div
                  role="dialog"
                  aria-label="Alternate characters"
                  className="absolute top-1 left-1/2 -translate-x-1/2 z-20 flex items-center gap-1 px-2 py-1.5 rounded-xl bg-white/90 dark:bg-slate-900/95 backdrop-blur-xl border border-white/60 shadow-xl"
                >
                  {alternatesKey.items.map((alt) => (
                    <button
                      key={alt}
                      type="button"
                      onClick={() => {
                        onKeyPress(alt);
                        setAlternatesKey(null);
                      }}
                      className="w-8 h-8 rounded-lg text-sm font-semibold hover:bg-sky-500 hover:text-white transition-colors"
                    >
                      {alt}
                    </button>
                  ))}
                  <button
                    type="button"
                    onClick={() => setAlternatesKey(null)}
                    className="px-1.5 text-xs opacity-60"
                  >
                    ✕
                  </button>
                </div>
              )}

              {/* Swipe / Glide Path SVG Trail */}
              {isSwiping && swipePoints.length > 1 && (
                <svg
                  className="absolute inset-0 w-full h-full pointer-events-none z-10"
                  aria-hidden="true"
                >
                  <polyline
                    fill="none"
                    stroke={isDarkSurface ? 'rgba(125,211,252,0.75)' : 'rgba(14,165,233,0.7)'}
                    strokeWidth="4"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    points={swipePoints.map((p) => `${p.x},${p.y}`).join(' ')}
                  />
                </svg>
              )}

              {rows.map((row, rowIdx) => {
                const isStaggeredHomeRow =
                  page === 'letters' &&
                  layout.scheme !== 'azerty' &&
                  row.length === 9 &&
                  row[0]?.id.startsWith('r2-');
                return (
                  <div
                    key={rowIdx}
                    className="relative z-[2] flex items-center w-full"
                    style={{ gap: `${glass.keySpacing}px` }}
                  >
                    {isStaggeredHomeRow && <div style={{ flexGrow: 0.45, flexBasis: 0 }} aria-hidden="true" />}
                    {row.map((key) => {
                    const isSpecial =
                      key.kind === 'shift' ||
                      key.kind === 'backspace' ||
                      key.kind === 'enter' ||
                      key.kind === 'mode' ||
                      key.kind === 'globe';
                    const isPressed = pressedKeyId === key.id;
                    const displayLabel =
                      key.kind === 'space'
                        ? experience === 'ios'
                          ? 'space'
                          : `${typing.activeLanguage.toUpperCase()} · Liquid Glass`
                        : key.kind === 'enter'
                        ? fieldType === 'search'
                          ? 'Search'
                          : fieldType === 'messaging'
                          ? 'Send'
                          : '↵'
                        : key.label;

                    const keyAriaLabel =
                      key.kind === 'space'
                        ? 'Space'
                        : key.kind === 'backspace'
                        ? 'Backspace'
                        : key.kind === 'enter'
                        ? 'Enter'
                        : key.kind === 'shift'
                        ? 'Shift'
                        : key.kind === 'globe'
                        ? 'Switch Language'
                        : key.label;

                    return (
                      <button
                        key={key.id}
                        ref={(el) => {
                          if (el) keyButtonRefs.current.set(key.id, el);
                          else keyButtonRefs.current.delete(key.id);
                        }}
                        data-char={key.kind === 'char' ? key.label : ''}
                        type="button"
                        aria-label={keyAriaLabel}
                        onPointerDown={(e) => handlePointerDownKey(key, e)}
                        onClick={() => {
                          if (!isSwiping && !alternatesKey) {
                            triggerKeyCommit(key);
                          }
                        }}
                        onContextMenu={(e) => {
                          if (key.alternates && key.alternates.length > 0) {
                            e.preventDefault();
                            setAlternatesKey({ key, items: key.alternates });
                          }
                        }}
                        style={{
                          flexGrow: key.widthWeight ?? 1,
                          flexBasis: 0,
                          height: `${glass.keyHeight}px`,
                          borderRadius: `${shapeRadiusPx}px`,
                          backgroundColor: isSpecial ? computed.specialKeyBg : computed.keyBg,
                          border: computed.keyBorder,
                          boxShadow:
                            computed.chromaticOffsetPx > 0
                              ? `${computed.keyShadowCss}, -${computed.chromaticOffsetPx}px 0 0 rgba(255,60,90,${computed.chromaticAlpha}), ${computed.chromaticOffsetPx}px 0 0 rgba(56,189,248,${computed.chromaticAlpha})`
                              : computed.keyShadowCss,
                          backgroundImage: computed.specularGradient,
                          color: computed.keyTextColor,
                          fontFamily: fontFamilyCss,
                          fontSize:
                            key.kind === 'space' || key.kind === 'mode' || key.kind === 'enter'
                              ? `${Math.max(12, font.fontSize - 3)}px`
                              : `${font.fontSize}px`,
                          fontWeight: font.letterWeight,
                          transform: isPressed
                            ? `scale(${animations.keyCompression})`
                            : 'scale(1)',
                          transition: animations.reducedMotion
                            ? 'none'
                            : `transform ${Math.max(70, Math.round(28000 / animations.springStiffness))}ms cubic-bezier(0.16, 1, 0.3, 1)`,
                          filter:
                            computed.refractionScale > 6 && !isPressed
                              ? 'url(#liquid-glass-refract)'
                              : undefined,
                        }}
                        className="relative flex items-center justify-center overflow-hidden cursor-pointer focus-visible:outline-2 focus-visible:outline-sky-500"
                      >
                        {/* Secondary hint character */}
                        {font.showSecondaryLabels && key.secondary && (
                          <span className="absolute top-0.5 right-1 text-[9px] opacity-55 leading-none pointer-events-none">
                            {key.secondary}
                          </span>
                        )}

                        {/* Soft internal ripple glow on press */}
                        {isPressed && animations.rippleIntensity > 0 && (
                          <span
                            aria-hidden="true"
                            className="absolute inset-0 pointer-events-none"
                            style={{
                              background: `radial-gradient(circle, rgba(255,255,255,${(
                                animations.rippleIntensity / 140
                              ).toFixed(2)}) 0%, transparent 72%)`,
                            }}
                          />
                        )}

                        {font.showKeyLabels && (
                          <span className="relative z-[1] flex items-center justify-center">
                            {key.kind === 'backspace' ? (
                              <Delete className="w-4 h-4" />
                            ) : key.kind === 'globe' ? (
                              <Globe className="w-4 h-4" />
                            ) : (
                              displayLabel
                            )}
                          </span>
                        )}
                      </button>
                    );
                  })}
                  {isStaggeredHomeRow && <div style={{ flexGrow: 0.45, flexBasis: 0 }} aria-hidden="true" />}
                </div>
                );
              })}

              {/* Email / URL quick accessory keys */}
              {(fieldType === 'email' || fieldType === 'url') && (
                <div className="flex items-center gap-1.5 pt-0.5">
                  {(fieldType === 'email'
                    ? ['@', '.com', '.org', '_']
                    : ['https://', 'www.', '.com', '/']
                  ).map((token) => (
                    <button
                      key={token}
                      type="button"
                      onClick={() => onKeyPress(token)}
                      style={{
                        backgroundColor: computed.specialKeyBg,
                        border: computed.keyBorder,
                        color: computed.keyTextColor,
                        borderRadius: `${Math.max(6, shapeRadiusPx - 2)}px`,
                      }}
                      className="flex-1 py-1 text-xs font-medium hover:brightness-105 active:scale-95 transition-transform"
                    >
                      {token}
                    </button>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* Optional Navigation Arrow Controls */}
          {layout.navigationControls && (
            <div className="flex items-center justify-between px-3 py-1.5 border-t border-white/15">
              <button
                type="button"
                aria-label="Move cursor left"
                onClick={() => onMoveCursor(-1)}
                className="px-3 py-1 rounded-lg hover:bg-white/20 text-xs font-medium flex items-center gap-1"
              >
                <ArrowLeft className="w-3.5 h-3.5" /> Left
              </button>
              <button
                type="button"
                aria-label="Numeric keypad"
                onClick={() => setPage((p) => (p === 'numeric' ? 'letters' : 'numeric'))}
                className="px-3 py-1 rounded-lg hover:bg-white/20 text-xs font-medium"
              >
                {page === 'numeric' ? 'Letters' : '123 Keypad'}
              </button>
              <button
                type="button"
                aria-label="Move cursor right"
                onClick={() => onMoveCursor(1)}
                className="px-3 py-1 rounded-lg hover:bg-white/20 text-xs font-medium flex items-center gap-1"
              >
                Right <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          )}

          {layout.toolbarPosition === 'bottom' && toolbarRow}
        </div>
      </div>
    </div>
  );
};
