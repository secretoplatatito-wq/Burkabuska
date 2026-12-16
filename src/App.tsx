import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Activity,
  AppWindow,
  Cpu,
  Download,
  Home,
  Image,
  Keyboard,
  Layers,
  Lock,
  Sliders,
  Sparkles,
  Type,
} from 'lucide-react';
import { LiquidGlassKeyboard } from './components/LiquidGlassKeyboard';
import { TestAppSandbox } from './components/TestAppSandbox';
import {
  BackgroundStudioPanel,
  FontEmojiPanel,
} from './components/panels/BackgroundAndFontPanels';
import {
  AboutAndroidPanel,
  AnimationsPanel,
  LayoutPanel,
  PerformancePanel,
  PrivacyPanel,
  TypingPanel,
} from './components/panels/ConfigAndSystemPanels';
import {
  GlassEditorPanel,
  HomePanel,
  PresetsPanel,
} from './components/panels/GlassAndPresetPanels';
import {
  BUILT_IN_PRESETS,
  DEFAULT_ANIMATION_CONFIG,
  DEFAULT_BACKGROUND_CONFIG,
  DEFAULT_FONT_CONFIG,
  DEFAULT_GLASS_CONFIG,
  DEFAULT_LAYOUT_CONFIG,
  DEFAULT_PERFORMANCE_CONFIG,
  DEFAULT_PRIVACY_CONFIG,
  DEFAULT_TYPING_CONFIG,
} from './data/presets';
import {
  applySuggestionToText,
  getSuggestions,
  insertTextWithRules,
} from './engine/typingEngine';
import type {
  AnimationConfig,
  AppSectionId,
  BackgroundConfig,
  ClipboardEntry,
  ExperiencePresetId,
  FontConfig,
  InputFieldType,
  KeyboardPreset,
  LayoutConfig,
  LiquidGlassConfig,
  PerformanceConfig,
  PrivacyConfig,
  SfntInspectionResult,
  TypingConfig,
} from './types/keyboard';

const STORAGE_KEY = 'liquid-glass-keyboard-studio-v1';

interface PersistedState {
  activeSection: AppSectionId;
  activePresetId: string;
  customPresets: KeyboardPreset[];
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
  clipboardHistory: ClipboardEntry[];
  recentEmojis: string[];
  imeEnabledDemo: boolean;
  imeSelectedDemo: boolean;
}

function loadInitialState(): PersistedState {
  const defaults: PersistedState = {
    activeSection: 'home',
    activePresetId: BUILT_IN_PRESETS[0].id,
    customPresets: [],
    experience: 'ios',
    isDarkSurface: false,
    glass: { ...DEFAULT_GLASS_CONFIG },
    background: { ...DEFAULT_BACKGROUND_CONFIG },
    font: { ...DEFAULT_FONT_CONFIG },
    layout: { ...DEFAULT_LAYOUT_CONFIG },
    typing: { ...DEFAULT_TYPING_CONFIG },
    animations: { ...DEFAULT_ANIMATION_CONFIG },
    performance: { ...DEFAULT_PERFORMANCE_CONFIG },
    privacy: { ...DEFAULT_PRIVACY_CONFIG },
    clipboardHistory: [
      { id: 'c1', text: 'Liquid Glass Keyboard', pinned: true, timestamp: Date.now() - 120000 },
      { id: 'c2', text: 'Pure optical refraction 💎', pinned: false, timestamp: Date.now() - 60000 },
    ],
    recentEmojis: ['💎', '✨', '🔥', '❤️', '🩵', '😀', '🚀', '☕'],
    imeEnabledDemo: true,
    imeSelectedDemo: true,
  };

  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return defaults;
    const parsed = JSON.parse(raw) as Partial<PersistedState>;
    return {
      ...defaults,
      ...parsed,
      glass: { ...defaults.glass, ...(parsed.glass || {}) },
      background: {
        ...defaults.background,
        ...(parsed.background || {}),
        sticker: {
          ...defaults.background.sticker,
          ...(parsed.background?.sticker || {}),
        },
      },
      font: { ...defaults.font, ...(parsed.font || {}) },
      layout: { ...defaults.layout, ...(parsed.layout || {}) },
      typing: { ...defaults.typing, ...(parsed.typing || {}) },
      animations: { ...defaults.animations, ...(parsed.animations || {}) },
      performance: { ...defaults.performance, ...(parsed.performance || {}) },
      privacy: { ...defaults.privacy, ...(parsed.privacy || {}) },
    };
  } catch {
    return defaults;
  }
}

const NAV_ITEMS: Array<{ id: AppSectionId; label: string; icon: React.ReactNode }> = [
  { id: 'home', label: 'Home', icon: <Home className="w-4 h-4" /> },
  { id: 'presets', label: 'Keyboard Presets', icon: <Layers className="w-4 h-4" /> },
  { id: 'glass-editor', label: 'Liquid Glass Editor', icon: <Sliders className="w-4 h-4" /> },
  { id: 'background', label: 'Background Studio', icon: <Image className="w-4 h-4" /> },
  { id: 'fonts-emoji', label: 'Font & Emoji', icon: <Type className="w-4 h-4" /> },
  { id: 'layout', label: 'Keyboard Layout', icon: <Keyboard className="w-4 h-4" /> },
  { id: 'typing', label: 'Typing Settings', icon: <Sparkles className="w-4 h-4" /> },
  { id: 'animations', label: 'Animations', icon: <Activity className="w-4 h-4" /> },
  { id: 'performance', label: 'Performance', icon: <Cpu className="w-4 h-4" /> },
  { id: 'privacy', label: 'Privacy', icon: <Lock className="w-4 h-4" /> },
  { id: 'about', label: 'About', icon: <AppWindow className="w-4 h-4" /> },
];

export default function App() {
  const [state, setState] = useState<PersistedState>(loadInitialState);
  const [repoFontMeta, setRepoFontMeta] = useState<SfntInspectionResult | null>(null);

  // Test Sandbox state
  const [fieldType, setFieldType] = useState<InputFieldType>('messaging');
  const [typedText, setTypedText] = useState('');
  const [undoStack, setUndoStack] = useState<string[]>([]);
  const [redoStack, setRedoStack] = useState<string[]>([]);
  const [sentMessages, setSentMessages] = useState<string[]>([
    'Try typing or swiping across keys below ✨',
  ]);
  const sandboxInputRef = useRef<HTMLInputElement | HTMLTextAreaElement | null>(null);

  // Load real SFNT inspection metadata for DroidSansChinese.ttf from server
  useEffect(() => {
    fetch('/api/fonts/inspect')
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (data && data.validSfnt) setRepoFontMeta(data);
      })
      .catch(() => {});
  }, []);

  // Debounced persistence
  useEffect(() => {
    const timer = window.setTimeout(() => {
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
      } catch {
        // Ignore quota errors on large custom images
      }
    }, state.performance.debounceMs);
    return () => window.clearTimeout(timer);
  }, [state]);

  // Sync dark mode class on <html>
  useEffect(() => {
    document.documentElement.classList.toggle('dark', state.isDarkSurface);
  }, [state.isDarkSurface]);

  const allPresets = useMemo(
    () => [...BUILT_IN_PRESETS, ...state.customPresets],
    [state.customPresets]
  );

  const activePreset = useMemo(
    () => allPresets.find((p) => p.id === state.activePresetId) || BUILT_IN_PRESETS[0],
    [allPresets, state.activePresetId]
  );

  const suggestions = useMemo(
    () => getSuggestions(typedText, typedText.length, state.typing, state.privacy, fieldType),
    [typedText, state.typing, state.privacy, fieldType]
  );

  const pushTypedText = (next: string) => {
    setUndoStack((prev) => [...prev.slice(-30), typedText]);
    setRedoStack([]);
    setTypedText(next);
  };

  const handleKeyPress = (char: string) => {
    const res = insertTextWithRules(typedText, typedText.length, char, state.typing, false);
    pushTypedText(res.nextText);
  };

  const handleSpace = () => {
    const res = insertTextWithRules(typedText, typedText.length, ' ', state.typing, false);
    pushTypedText(res.nextText);
  };

  const handleBackspace = () => {
    if (!typedText.length) return;
    const chars = Array.from(typedText);
    chars.pop();
    pushTypedText(chars.join(''));
  };

  const handleEnter = () => {
    if (fieldType === 'messaging') {
      if (typedText.trim()) {
        setSentMessages((prev) => [...prev, typedText.trim()]);
        pushTypedText('');
      }
      return;
    }
    if (fieldType === 'search' || fieldType === 'url') {
      return;
    }
    pushTypedText(typedText + '\n');
  };

  const handleSelectSuggestion = (word: string) => {
    const applied = applySuggestionToText(typedText, typedText.length, word);
    pushTypedText(applied.nextText);
    if (!state.privacy.incognitoMode && fieldType !== 'password') {
      if (word.length >= 2 && /^[A-Za-z]+$/.test(word) && !state.typing.personalDictionary.includes(word)) {
        setState((s) => ({
          ...s,
          typing: {
            ...s.typing,
            personalDictionary: [word, ...s.typing.personalDictionary].slice(0, 40),
          },
        }));
      }
    }
  };

  const handleInsertEmoji = (emoji: string) => {
    pushTypedText(typedText + emoji);
    setState((s) => ({
      ...s,
      recentEmojis: [emoji, ...s.recentEmojis.filter((e) => e !== emoji)].slice(0, 16),
    }));
  };

  const handleCopyText = (val: string) => {
    if (!val.trim()) return;
    if (fieldType === 'password' && state.privacy.excludePasswordsFromClipboard) return;
    navigator.clipboard?.writeText(val).catch(() => {});
    setState((s) => {
      const existing = s.clipboardHistory.filter((c) => c.text !== val);
      return {
        ...s,
        clipboardHistory: [
          { id: `clip-${Date.now()}`, text: val, pinned: false, timestamp: Date.now() },
          ...existing,
        ].slice(0, s.privacy.clipboardMaxItems),
      };
    });
  };

  const selectPresetById = (id: string) => {
    const preset = allPresets.find((p) => p.id === id);
    if (!preset) return;
    setState((s) => ({
      ...s,
      activePresetId: preset.id,
      experience: preset.experience,
      isDarkSurface: preset.isDarkSurface,
      glass: { ...preset.glass },
      background: {
        ...s.background,
        ...preset.background,
      },
      layout: {
        ...s.layout,
        ...(preset.layoutOverrides || {}),
      },
    }));
  };

  const saveNewPreset = (name: string) => {
    const newPreset: KeyboardPreset = {
      id: `custom-${Date.now()}`,
      name,
      description: 'Custom Liquid Glass studio configuration.',
      experience: state.experience,
      isBuiltIn: false,
      isDarkSurface: state.isDarkSurface,
      glass: { ...state.glass },
      background: { ...state.background },
      layoutOverrides: { ...state.layout },
    };
    setState((s) => ({
      ...s,
      activePresetId: newPreset.id,
      customPresets: [newPreset, ...s.customPresets],
    }));
  };

  const handleUndo = () => {
    if (undoStack.length === 0) return;
    const prev = undoStack[undoStack.length - 1];
    setUndoStack((u) => u.slice(0, -1));
    setRedoStack((r) => [...r, typedText]);
    setTypedText(prev);
  };

  const handleRedo = () => {
    if (redoStack.length === 0) return;
    const next = redoStack[redoStack.length - 1];
    setRedoStack((r) => r.slice(0, -1));
    setUndoStack((u) => [...u, typedText]);
    setTypedText(next);
  };

  const handleSwitchLanguage = () => {
    const langs = state.typing.languages;
    const nextIdx = (langs.indexOf(state.typing.activeLanguage) + 1) % langs.length;
    setState((s) => ({
      ...s,
      typing: { ...s.typing, activeLanguage: langs[nextIdx] },
    }));
  };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 transition-colors">
      {/* Top Bar Contract: [Brand wordmark] — [4 nav links] — [1 primary CTA] */}
      <header className="relative lg:sticky lg:top-0 z-30 border-b border-slate-200/80 dark:border-slate-800/80 bg-white/80 dark:bg-slate-950/80 backdrop-blur-xl">
        <div className="max-w-[1440px] mx-auto flex items-center justify-between gap-8 px-6 py-3.5">
          <a
            href="#top"
            onClick={(e) => {
              e.preventDefault();
              setState((s) => ({ ...s, activeSection: 'home' }));
            }}
            className="text-lg font-bold tracking-tight text-slate-900 dark:text-white whitespace-nowrap shrink-0"
          >
            Liquid Glass Keyboard
          </a>

          <nav className="hidden md:flex items-center gap-6 text-sm font-medium text-slate-600 dark:text-slate-400">
            <button
              type="button"
              onClick={() => setState((s) => ({ ...s, activeSection: 'home' }))}
              className="hover:text-slate-900 dark:hover:text-white transition-colors whitespace-nowrap shrink-0"
            >
              Studio
            </button>
            <button
              type="button"
              onClick={() => setState((s) => ({ ...s, activeSection: 'glass-editor' }))}
              className="hover:text-slate-900 dark:hover:text-white transition-colors whitespace-nowrap shrink-0"
            >
              Glass Editor
            </button>
            <button
              type="button"
              onClick={() => setState((s) => ({ ...s, activeSection: 'fonts-emoji' }))}
              className="hover:text-slate-900 dark:hover:text-white transition-colors whitespace-nowrap shrink-0"
            >
              Fonts & Emoji
            </button>
            <button
              type="button"
              onClick={() => setState((s) => ({ ...s, activeSection: 'about' }))}
              className="hover:text-slate-900 dark:hover:text-white transition-colors whitespace-nowrap shrink-0"
            >
              Android Source
            </button>
          </nav>

          <div className="flex items-center shrink-0">
            <a
              href="/api/android-project.zip?includeFont=1"
              className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-slate-900 dark:bg-sky-600 rounded-xl hover:opacity-90 transition-opacity whitespace-nowrap shrink-0"
            >
              <Download className="w-3.5 h-3.5" />
              Export Android ZIP
            </a>
          </div>
        </div>
      </header>

      {/* Mobile Section Scroller */}
      <nav
        aria-label="Mobile studio sections"
        className="lg:hidden border-b border-slate-200 dark:border-slate-800 bg-white/70 dark:bg-slate-900/70 px-4 py-2 overflow-x-auto flex items-center gap-1.5"
      >
        {NAV_ITEMS.map((item) => {
          const active = state.activeSection === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setState((s) => ({ ...s, activeSection: item.id }))}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap shrink-0 ${
                active
                  ? 'bg-slate-900 dark:bg-sky-600 text-white'
                  : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
              }`}
            >
              {item.icon}
              {item.label}
            </button>
          );
        })}
      </nav>

      {/* Main Studio Shell */}
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 py-6 grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Desktop Sidebar (11 Sections) */}
        <aside className="hidden lg:block lg:col-span-2 sticky top-20 space-y-1">
          <nav aria-label="Studio sections" className="space-y-0.5">
            {NAV_ITEMS.map((item) => {
              const active = state.activeSection === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setState((s) => ({ ...s, activeSection: item.id }))}
                  className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-medium transition-colors text-left whitespace-nowrap ${
                    active
                      ? 'bg-slate-900 dark:bg-sky-600 text-white'
                      : 'text-slate-600 dark:text-slate-400 hover:bg-slate-200/60 dark:hover:bg-slate-800/70 hover:text-slate-900 dark:hover:text-white'
                  }`}
                >
                  {item.icon}
                  <span className="truncate">{item.label}</span>
                </button>
              );
            })}
          </nav>
        </aside>

        {/* Active Configuration Section */}
        <main className="lg:col-span-5 min-w-0">
          {state.activeSection === 'home' && (
            <HomePanel
              activePreset={activePreset}
              experience={state.experience}
              font={state.font}
              background={state.background}
              glass={state.glass}
              imeEnabledDemo={state.imeEnabledDemo}
              imeSelectedDemo={state.imeSelectedDemo}
              onToggleImeEnabled={() =>
                setState((s) => ({ ...s, imeEnabledDemo: !s.imeEnabledDemo }))
              }
              onToggleImeSelected={() =>
                setState((s) => ({
                  ...s,
                  imeEnabledDemo: true,
                  imeSelectedDemo: !s.imeSelectedDemo,
                }))
              }
              onFocusTestTyping={() => sandboxInputRef.current?.focus()}
              onSelectExperience={(experience) => setState((s) => ({ ...s, experience }))}
              onChangeGlass={(patch) =>
                setState((s) => ({ ...s, glass: { ...s.glass, ...patch } }))
              }
              onNavigate={(activeSection) => setState((s) => ({ ...s, activeSection }))}
            />
          )}

          {state.activeSection === 'presets' && (
            <PresetsPanel
              presets={allPresets}
              activePresetId={state.activePresetId}
              onSelectPreset={selectPresetById}
              onSaveAsNew={saveNewPreset}
              onDuplicatePreset={(id) => {
                const target = allPresets.find((p) => p.id === id);
                if (!target) return;
                const copy: KeyboardPreset = {
                  ...target,
                  id: `custom-${Date.now()}`,
                  name: `${target.name} Copy`,
                  isBuiltIn: false,
                };
                setState((s) => ({
                  ...s,
                  activePresetId: copy.id,
                  customPresets: [copy, ...s.customPresets],
                }));
              }}
              onDeletePreset={(id) =>
                setState((s) => ({
                  ...s,
                  customPresets: s.customPresets.filter((p) => p.id !== id),
                  activePresetId:
                    s.activePresetId === id ? BUILT_IN_PRESETS[0].id : s.activePresetId,
                }))
              }
              onImportPresetJson={(jsonText) => {
                try {
                  const parsed = JSON.parse(jsonText) as Partial<KeyboardPreset>;
                  if (!parsed.name || !parsed.glass) {
                    return { ok: false, error: 'Missing required preset fields.' };
                  }
                  const imported: KeyboardPreset = {
                    id: `imported-${Date.now()}`,
                    name: parsed.name,
                    description: parsed.description || 'Imported Liquid Glass preset.',
                    experience: parsed.experience || 'ios',
                    isBuiltIn: false,
                    isDarkSurface: Boolean(parsed.isDarkSurface),
                    glass: { ...DEFAULT_GLASS_CONFIG, ...parsed.glass },
                    background: parsed.background || {},
                    layoutOverrides: parsed.layoutOverrides,
                  };
                  setState((s) => ({
                    ...s,
                    customPresets: [imported, ...s.customPresets],
                  }));
                  return { ok: true };
                } catch {
                  return { ok: false, error: 'Invalid JSON syntax.' };
                }
              }}
              onExportPresetJson={() => JSON.stringify(activePreset, null, 2)}
            />
          )}

          {state.activeSection === 'glass-editor' && (
            <GlassEditorPanel
              glass={state.glass}
              onChangeGlass={(patch) =>
                setState((s) => ({ ...s, glass: { ...s.glass, ...patch } }))
              }
              onResetGlass={() =>
                setState((s) => ({ ...s, glass: { ...DEFAULT_GLASS_CONFIG } }))
              }
              onSavePreset={saveNewPreset}
            />
          )}

          {state.activeSection === 'background' && (
            <BackgroundStudioPanel
              background={state.background}
              onChangeBackground={(patch) =>
                setState((s) => ({
                  ...s,
                  background: { ...s.background, ...patch },
                }))
              }
              onResetBackground={() =>
                setState((s) => ({ ...s, background: { ...DEFAULT_BACKGROUND_CONFIG } }))
              }
            />
          )}

          {state.activeSection === 'fonts-emoji' && (
            <FontEmojiPanel
              font={state.font}
              repoFontMeta={repoFontMeta}
              onChangeFont={(patch) =>
                setState((s) => ({ ...s, font: { ...s.font, ...patch } }))
              }
            />
          )}

          {state.activeSection === 'layout' && (
            <LayoutPanel
              layout={state.layout}
              onChangeLayout={(patch) =>
                setState((s) => ({ ...s, layout: { ...s.layout, ...patch } }))
              }
            />
          )}

          {state.activeSection === 'typing' && (
            <TypingPanel
              typing={state.typing}
              onChangeTyping={(patch) =>
                setState((s) => ({ ...s, typing: { ...s.typing, ...patch } }))
              }
            />
          )}

          {state.activeSection === 'animations' && (
            <AnimationsPanel
              animations={state.animations}
              onChangeAnimations={(patch) =>
                setState((s) => ({ ...s, animations: { ...s.animations, ...patch } }))
              }
            />
          )}

          {state.activeSection === 'performance' && (
            <PerformancePanel
              performance={state.performance}
              onChangePerformance={(patch) =>
                setState((s) => ({ ...s, performance: { ...s.performance, ...patch } }))
              }
            />
          )}

          {state.activeSection === 'privacy' && (
            <PrivacyPanel
              privacy={state.privacy}
              onChangePrivacy={(patch) =>
                setState((s) => ({ ...s, privacy: { ...s.privacy, ...patch } }))
              }
              onClearClipboard={() => setState((s) => ({ ...s, clipboardHistory: [] }))}
              onClearPersonalDictionary={() =>
                setState((s) => ({
                  ...s,
                  typing: { ...s.typing, personalDictionary: [] },
                }))
              }
            />
          )}

          {state.activeSection === 'about' && <AboutAndroidPanel />}
        </main>

        {/* Persistent Live Interactive Keyboard & Sandbox Dock */}
        <section
          aria-label="Live Interactive Liquid Glass Keyboard Preview"
          className="order-first lg:order-last lg:col-span-5 lg:sticky lg:top-20 space-y-4"
        >
          <TestAppSandbox
            fieldType={fieldType}
            onFieldTypeChange={setFieldType}
            text={typedText}
            onTextChange={pushTypedText}
            sentMessages={sentMessages}
            onClearMessages={() => setSentMessages([])}
            onCopyText={handleCopyText}
            onUndo={handleUndo}
            onRedo={handleRedo}
            canUndo={undoStack.length > 0}
            canRedo={redoStack.length > 0}
            inputRef={sandboxInputRef}
          />

          <LiquidGlassKeyboard
            experience={state.experience}
            isDarkSurface={state.isDarkSurface}
            glass={state.glass}
            background={state.background}
            font={state.font}
            layout={state.layout}
            typing={state.typing}
            animations={state.animations}
            performance={state.performance}
            privacy={state.privacy}
            fieldType={fieldType}
            suggestions={suggestions}
            clipboardHistory={state.clipboardHistory}
            recentEmojis={state.recentEmojis}
            onKeyPress={handleKeyPress}
            onBackspace={handleBackspace}
            onEnter={handleEnter}
            onSpace={handleSpace}
            onSelectSuggestion={handleSelectSuggestion}
            onInsertEmoji={handleInsertEmoji}
            onPasteClipboard={(clip) => pushTypedText(typedText + clip)}
            onTogglePinClipboard={(id) =>
              setState((s) => ({
                ...s,
                clipboardHistory: s.clipboardHistory.map((c) =>
                  c.id === id ? { ...c, pinned: !c.pinned } : c
                ),
              }))
            }
            onDeleteClipboard={(id) =>
              setState((s) => ({
                ...s,
                clipboardHistory: s.clipboardHistory.filter((c) => c.id !== id),
              }))
            }
            onClearClipboard={() => setState((s) => ({ ...s, clipboardHistory: [] }))}
            onSwitchLanguage={handleSwitchLanguage}
            onMoveCursor={(delta) => {
              const el = sandboxInputRef.current;
              if (!el) return;
              const pos = Math.max(
                0,
                Math.min(typedText.length, (el.selectionStart ?? typedText.length) + delta)
              );
              el.focus();
              el.setSelectionRange(pos, pos);
            }}
            onTextAction={(action) => {
              const el = sandboxInputRef.current;
              if (action === 'select-all' && el) {
                el.focus();
                el.setSelectionRange(0, typedText.length);
              } else if (action === 'copy') {
                handleCopyText(typedText);
              } else if (action === 'cut') {
                handleCopyText(typedText);
                pushTypedText('');
              } else if (action === 'paste' && state.clipboardHistory[0]) {
                pushTypedText(typedText + state.clipboardHistory[0].text);
              }
            }}
            onOpenSection={(activeSection) => setState((s) => ({ ...s, activeSection }))}
            onUpdateLayoutPosition={(keyboardPosition) =>
              setState((s) => ({
                ...s,
                layout: { ...s.layout, keyboardPosition },
              }))
            }
          />
        </section>
      </div>
    </div>
  );
}
