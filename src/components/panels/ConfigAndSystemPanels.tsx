import React, { useEffect, useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  Download,
  FileCode2,
  Plus,
  ShieldCheck,
  Trash2,
} from 'lucide-react';
import type {
  AnimationConfig,
  LayoutConfig,
  PerformanceConfig,
  PrivacyConfig,
  TypingConfig,
} from '../../types/keyboard';
import { SliderControl, ToggleRow } from './SliderControl';

interface LayoutPanelProps {
  layout: LayoutConfig;
  onChangeLayout: (patch: Partial<LayoutConfig>) => void;
}

export const LayoutPanel: React.FC<LayoutPanelProps> = ({ layout, onChangeLayout }) => {
  const moveToolbarButton = (idx: number, dir: -1 | 1) => {
    const nextIdx = idx + dir;
    if (nextIdx < 0 || nextIdx >= layout.toolbarButtons.length) return;
    const copy = [...layout.toolbarButtons];
    const [item] = copy.splice(idx, 1);
    copy.splice(nextIdx, 0, item);
    onChangeLayout({ toolbarButtons: copy });
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-semibold text-slate-900 dark:text-white tracking-tight">
          Keyboard Layout & Toolbar
        </h2>
        <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
          Configure international key layouts, geometry, colors, one-handed/floating modes, and toolbar button order.
        </p>
      </div>

      <section className="rounded-2xl border border-slate-200/80 dark:border-slate-800 bg-white/75 dark:bg-slate-900/75 p-4 space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <div className="text-xs font-semibold text-slate-700 dark:text-slate-300">
              Alphabet Layout
            </div>
            <div className="flex gap-1.5">
              {(['qwerty', 'qwertz', 'azerty'] as const).map((scheme) => (
                <button
                  key={scheme}
                  type="button"
                  onClick={() => onChangeLayout({ scheme })}
                  className={`flex-1 py-2 rounded-xl text-xs font-semibold uppercase border ${
                    layout.scheme === scheme
                      ? 'border-sky-500 bg-sky-50 dark:bg-sky-950/35 text-sky-700 dark:text-sky-300'
                      : 'border-slate-200 dark:border-slate-700'
                  }`}
                >
                  {scheme}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-1.5">
            <div className="text-xs font-semibold text-slate-700 dark:text-slate-300">
              Key Shape
            </div>
            <div className="flex gap-1.5">
              {(['rounded', 'squircle', 'pill', 'sharp'] as const).map((shape) => (
                <button
                  key={shape}
                  type="button"
                  onClick={() => onChangeLayout({ keyShape: shape })}
                  className={`flex-1 py-2 rounded-xl text-xs font-semibold capitalize border ${
                    layout.keyShape === shape
                      ? 'border-sky-500 bg-sky-50 dark:bg-sky-950/35 text-sky-700 dark:text-sky-300'
                      : 'border-slate-200 dark:border-slate-700'
                  }`}
                >
                  {shape}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="space-y-1.5">
          <div className="text-xs font-semibold text-slate-700 dark:text-slate-300">
            Keyboard Position & Mode
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
            {[
              { id: 'bottom' as const, label: 'Standard Full' },
              { id: 'floating' as const, label: 'Floating Draggable' },
              { id: 'one-handed-left' as const, label: 'One-Handed Left' },
              { id: 'one-handed-right' as const, label: 'One-Handed Right' },
            ].map((pos) => (
              <button
                key={pos.id}
                type="button"
                onClick={() => onChangeLayout({ keyboardPosition: pos.id })}
                className={`py-2 px-2.5 rounded-xl text-xs font-medium border ${
                  layout.keyboardPosition === pos.id
                    ? 'border-sky-500 bg-sky-50 dark:bg-sky-950/35 text-sky-700 dark:text-sky-300'
                    : 'border-slate-200 dark:border-slate-700'
                }`}
              >
                {pos.label}
              </button>
            ))}
          </div>
        </div>

        <SliderControl
          id="kb-width"
          label="Keyboard Width"
          value={layout.keyboardWidth}
          min={75}
          max={100}
          unit="%"
          onChange={(keyboardWidth) => onChangeLayout({ keyboardWidth })}
        />

        <div className="grid grid-cols-2 gap-4">
          <div className="flex items-center justify-between rounded-xl border border-slate-200 dark:border-slate-700 px-3 py-2">
            <label htmlFor="key-color-picker" className="text-xs font-medium">
              Key Color
            </label>
            <input
              id="key-color-picker"
              type="color"
              value={layout.keyColor}
              onChange={(e) => onChangeLayout({ keyColor: e.target.value })}
              className="w-8 h-6 rounded cursor-pointer"
            />
          </div>
          <div className="flex items-center justify-between rounded-xl border border-slate-200 dark:border-slate-700 px-3 py-2">
            <label htmlFor="special-key-color" className="text-xs font-medium">
              Special Key Color
            </label>
            <input
              id="special-key-color"
              type="color"
              value={layout.specialKeyColor}
              onChange={(e) => onChangeLayout({ specialKeyColor: e.target.value })}
              className="w-8 h-6 rounded cursor-pointer"
            />
          </div>
        </div>

        <ToggleRow
          id="toggle-numrow"
          label="Dedicated Number Row"
          checked={layout.numberRow}
          onChange={(numberRow) => onChangeLayout({ numberRow })}
        />
        <ToggleRow
          id="toggle-nav"
          label="Arrow & Numeric Navigation Bar"
          checked={layout.navigationControls}
          onChange={(navigationControls) => onChangeLayout({ navigationControls })}
        />
        <ToggleRow
          id="toggle-sugg"
          label="Suggestion & Prediction Strip"
          checked={layout.suggestionBarVisible}
          onChange={(suggestionBarVisible) => onChangeLayout({ suggestionBarVisible })}
        />
      </section>

      {/* Toolbar Button Customizer */}
      <section className="rounded-2xl border border-slate-200/80 dark:border-slate-800 bg-white/75 dark:bg-slate-900/75 p-4 space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-semibold text-slate-900 dark:text-white">
            Toolbar Position & Button Order
          </h3>
          <div className="flex gap-1 p-0.5 rounded-lg bg-slate-100 dark:bg-slate-800">
            {(['top', 'bottom'] as const).map((pos) => (
              <button
                key={pos}
                type="button"
                onClick={() => onChangeLayout({ toolbarPosition: pos })}
                className={`px-2.5 py-1 rounded-md text-xs font-medium capitalize ${
                  layout.toolbarPosition === pos
                    ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-xs'
                    : 'text-slate-600 dark:text-slate-400'
                }`}
              >
                {pos}
              </button>
            ))}
          </div>
        </div>

        <div className="divide-y divide-slate-100 dark:divide-slate-800">
          {layout.toolbarButtons.map((btn, idx) => (
            <div key={btn.id} className="flex items-center justify-between py-2 text-xs">
              <span className="font-medium text-slate-800 dark:text-slate-200">{btn.label}</span>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  aria-label={`Move ${btn.label} up`}
                  onClick={() => moveToolbarButton(idx, -1)}
                  disabled={idx === 0}
                  className="p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 disabled:opacity-30"
                >
                  <ArrowUp className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  aria-label={`Move ${btn.label} down`}
                  onClick={() => moveToolbarButton(idx, 1)}
                  disabled={idx === layout.toolbarButtons.length - 1}
                  className="p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 disabled:opacity-30"
                >
                  <ArrowDown className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => {
                    const next = layout.toolbarButtons.map((b, i) =>
                      i === idx ? { ...b, enabled: !b.enabled } : b
                    );
                    onChangeLayout({ toolbarButtons: next });
                  }}
                  className={`px-2.5 py-1 rounded-lg font-medium ${
                    btn.enabled
                      ? 'bg-sky-600 text-white'
                      : 'bg-slate-200 dark:bg-slate-800 text-slate-600 dark:text-slate-400'
                  }`}
                >
                  {btn.enabled ? 'Visible' : 'Hidden'}
                </button>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
};

interface TypingPanelProps {
  typing: TypingConfig;
  onChangeTyping: (patch: Partial<TypingConfig>) => void;
}

export const TypingPanel: React.FC<TypingPanelProps> = ({ typing, onChangeTyping }) => {
  const [newWord, setNewWord] = useState('');
  const [scTrigger, setScTrigger] = useState('');
  const [scExpansion, setScExpansion] = useState('');

  const addPersonalWord = (e: React.FormEvent) => {
    e.preventDefault();
    const w = newWord.trim();
    if (!w || typing.personalDictionary.includes(w)) return;
    onChangeTyping({ personalDictionary: [w, ...typing.personalDictionary] });
    setNewWord('');
  };

  const addShortcut = (e: React.FormEvent) => {
    e.preventDefault();
    const k = scTrigger.trim().toLowerCase();
    const v = scExpansion.trim();
    if (!k || !v) return;
    onChangeTyping({ customShortcuts: { ...typing.customShortcuts, [k]: v } });
    setScTrigger('');
    setScExpansion('');
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-semibold text-slate-900 dark:text-white tracking-tight">
          Typing Intelligence & Dictionary
        </h2>
        <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
          Configure predictive typing, glide swipe decoding, multilingual dictionaries, and custom text shortcuts.
        </p>
      </div>

      <section className="rounded-2xl border border-slate-200/80 dark:border-slate-800 bg-white/75 dark:bg-slate-900/75 p-4 space-y-2">
        <div className="pb-2">
          <div className="text-xs font-semibold text-slate-700 dark:text-slate-300 mb-2">
            Active Typing Language
          </div>
          <div className="flex flex-wrap gap-2">
            {[
              { id: 'en' as const, label: 'English' },
              { id: 'es' as const, label: 'Español' },
              { id: 'fr' as const, label: 'Français' },
              { id: 'de' as const, label: 'Deutsch' },
            ].map((lang) => (
              <button
                key={lang.id}
                type="button"
                onClick={() => onChangeTyping({ activeLanguage: lang.id })}
                className={`px-3 py-1.5 rounded-xl text-xs font-semibold border ${
                  typing.activeLanguage === lang.id
                    ? 'border-sky-500 bg-sky-50 dark:bg-sky-950/35 text-sky-700 dark:text-sky-300'
                    : 'border-slate-200 dark:border-slate-700'
                }`}
              >
                {lang.label}
              </button>
            ))}
          </div>
        </div>

        <ToggleRow id="t-auto" label="Smart Autocorrect" checked={typing.autocorrect} onChange={(autocorrect) => onChangeTyping({ autocorrect })} />
        <ToggleRow id="t-pred" label="Predictive Suggestions" checked={typing.predictiveTyping} onChange={(predictiveTyping) => onChangeTyping({ predictiveTyping })} />
        <ToggleRow id="t-next" label="Next-Word Prediction" checked={typing.nextWordPrediction} onChange={(nextWordPrediction) => onChangeTyping({ nextWordPrediction })} />
        <ToggleRow id="t-swipe" label="Glide / Swipe Typing" description="Drag across keys on the keyboard to decode words." checked={typing.swipeTyping} onChange={(swipeTyping) => onChangeTyping({ swipeTyping })} />
        <ToggleRow id="t-emoji" label="Emoji Keyword Suggestions" description="Suggests matching emojis when typing words like fire, happy, or glass." checked={typing.emojiSuggestions} onChange={(emojiSuggestions) => onChangeTyping({ emojiSuggestions })} />
        <ToggleRow id="t-cap" label="Auto-Capitalization" checked={typing.autoCapitalization} onChange={(autoCapitalization) => onChangeTyping({ autoCapitalization })} />
        <ToggleRow id="t-dbl" label="Double-Space Period" checked={typing.doubleSpacePeriod} onChange={(doubleSpacePeriod) => onChangeTyping({ doubleSpacePeriod })} />

        <div className="pt-2">
          <SliderControl
            id="t-longpress"
            label="Long-Press Delay"
            value={typing.longPressDelayMs}
            min={180}
            max={600}
            step={20}
            unit="ms"
            onChange={(longPressDelayMs) => onChangeTyping({ longPressDelayMs })}
          />
        </div>
      </section>

      {/* Personal Dictionary */}
      <section className="rounded-2xl border border-slate-200/80 dark:border-slate-800 bg-white/75 dark:bg-slate-900/75 p-4 space-y-3">
        <h3 className="text-sm font-semibold text-slate-900 dark:text-white">
          Personal Dictionary
        </h3>
        <form onSubmit={addPersonalWord} className="flex gap-2">
          <input
            type="text"
            value={newWord}
            onChange={(e) => setNewWord(e.target.value)}
            placeholder="Add word to personal dictionary…"
            aria-label="Personal dictionary word"
            className="flex-1 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-1.5 text-sm"
          />
          <button
            type="submit"
            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl text-xs font-semibold bg-sky-600 text-white"
          >
            <Plus className="w-3.5 h-3.5" /> Add
          </button>
        </form>
        <div className="flex flex-wrap gap-2">
          {typing.personalDictionary.map((w) => (
            <div
              key={w}
              className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-slate-100 dark:bg-slate-800 text-xs font-medium"
            >
              <span>{w}</span>
              <button
                type="button"
                aria-label={`Remove ${w}`}
                onClick={() =>
                  onChangeTyping({
                    personalDictionary: typing.personalDictionary.filter((x) => x !== w),
                  })
                }
                className="text-slate-400 hover:text-rose-600"
              >
                ×
              </button>
            </div>
          ))}
        </div>
      </section>

      {/* Custom Shortcuts */}
      <section className="rounded-2xl border border-slate-200/80 dark:border-slate-800 bg-white/75 dark:bg-slate-900/75 p-4 space-y-3">
        <h3 className="text-sm font-semibold text-slate-900 dark:text-white">
          Text Replacement Shortcuts
        </h3>
        <form onSubmit={addShortcut} className="flex flex-wrap gap-2">
          <input
            type="text"
            value={scTrigger}
            onChange={(e) => setScTrigger(e.target.value)}
            placeholder="Trigger (e.g. omw)"
            aria-label="Shortcut trigger"
            className="w-32 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-1.5 text-sm"
          />
          <input
            type="text"
            value={scExpansion}
            onChange={(e) => setScExpansion(e.target.value)}
            placeholder="Expanded phrase…"
            aria-label="Shortcut expanded phrase"
            className="flex-1 min-w-[160px] rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-1.5 text-sm"
          />
          <button
            type="submit"
            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl text-xs font-semibold bg-sky-600 text-white"
          >
            <Plus className="w-3.5 h-3.5" /> Add
          </button>
        </form>
        <div className="divide-y divide-slate-100 dark:divide-slate-800">
          {Object.entries(typing.customShortcuts).map(([k, v]) => (
            <div key={k} className="flex items-center justify-between py-2 text-xs">
              <div>
                <span className="font-mono font-semibold text-sky-600">{k}</span>
                <span className="mx-2 text-slate-400">→</span>
                <span className="text-slate-800 dark:text-slate-200">{v}</span>
              </div>
              <button
                type="button"
                aria-label={`Delete shortcut ${k}`}
                onClick={() => {
                  const copy = { ...typing.customShortcuts };
                  delete copy[k];
                  onChangeTyping({ customShortcuts: copy });
                }}
                className="text-rose-500 hover:text-rose-600 p-1"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
};

export const AnimationsPanel: React.FC<{
  animations: AnimationConfig;
  onChangeAnimations: (patch: Partial<AnimationConfig>) => void;
}> = ({ animations, onChangeAnimations }) => (
  <div className="space-y-6">
    <div>
      <h2 className="text-xl font-semibold text-slate-900 dark:text-white tracking-tight">
        Motion & Key Animations
      </h2>
      <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
        Spring-tuned glass compression, light propagation, and 60–120 FPS motion curves that never block text input.
      </p>
    </div>
    <section className="rounded-2xl border border-slate-200/80 dark:border-slate-800 bg-white/75 dark:bg-slate-900/75 p-4 space-y-4">
      <SliderControl
        id="a-compress"
        label="Key Press Compression Scale"
        value={Math.round(animations.keyCompression * 100)}
        min={88}
        max={99}
        unit="%"
        onChange={(v) => onChangeAnimations({ keyCompression: v / 100 })}
      />
      <SliderControl
        id="a-stiff"
        label="Spring Stiffness"
        value={animations.springStiffness}
        min={180}
        max={500}
        onChange={(springStiffness) => onChangeAnimations({ springStiffness })}
      />
      <SliderControl
        id="a-ripple"
        label="Tap Ripple Highlight"
        value={animations.rippleIntensity}
        min={0}
        max={100}
        unit="%"
        onChange={(rippleIntensity) => onChangeAnimations({ rippleIntensity })}
      />
      <SliderControl
        id="a-panel"
        label="Panel Transition Duration"
        value={animations.panelTransitionMs}
        min={80}
        max={350}
        unit="ms"
        onChange={(panelTransitionMs) => onChangeAnimations({ panelTransitionMs })}
      />
      <div className="flex items-center justify-between pt-2">
        <span className="text-sm font-medium">Target Frame Rate</span>
        <div className="flex gap-1.5">
          {([60, 120] as const).map((fps) => (
            <button
              key={fps}
              type="button"
              onClick={() => onChangeAnimations({ targetFps: fps })}
              className={`px-3 py-1 rounded-lg text-xs font-mono tabular-nums border ${
                animations.targetFps === fps
                  ? 'border-sky-500 bg-sky-50 dark:bg-sky-950/35 text-sky-700 dark:text-sky-300'
                  : 'border-slate-200 dark:border-slate-700'
              }`}
            >
              {fps} FPS
            </button>
          ))}
        </div>
      </div>
      <ToggleRow
        id="a-light"
        label="Soft Light Propagation"
        checked={animations.lightPropagation}
        onChange={(lightPropagation) => onChangeAnimations({ lightPropagation })}
      />
      <ToggleRow
        id="a-reduced"
        label="Reduced Motion"
        description="Disables spring scaling and transitions for accessibility."
        checked={animations.reducedMotion}
        onChange={(reducedMotion) => onChangeAnimations({ reducedMotion })}
      />
    </section>
  </div>
);

export const PerformancePanel: React.FC<{
  performance: PerformanceConfig;
  onChangePerformance: (patch: Partial<PerformanceConfig>) => void;
}> = ({ performance, onChangePerformance }) => (
  <div className="space-y-6">
    <div>
      <h2 className="text-xl font-semibold text-slate-900 dark:text-white tracking-tight">
        Performance & Adaptive Rendering
      </h2>
      <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
        Gracefully scale optical blur and refraction shaders for midrange Android hardware.
      </p>
    </div>
    <section className="rounded-2xl border border-slate-200/80 dark:border-slate-800 bg-white/75 dark:bg-slate-900/75 p-4 space-y-4">
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
        {[
          { id: 'full' as const, title: 'Full Liquid Glass', desc: 'AGSL refraction + RGB dispersion + full blur' },
          { id: 'balanced' as const, title: 'Balanced', desc: '65% blur radius, reduced shader passes' },
          { id: 'low-cost' as const, title: 'Low-Cost Fallback', desc: 'Zero SVG/AGSL distortion, battery-friendly glass' },
        ].map((q) => (
          <button
            key={q.id}
            type="button"
            onClick={() => onChangePerformance({ qualityMode: q.id })}
            className={`text-left rounded-xl border p-3 ${
              performance.qualityMode === q.id
                ? 'border-sky-500 bg-sky-50 dark:bg-sky-950/35'
                : 'border-slate-200 dark:border-slate-700'
            }`}
          >
            <div className="text-xs font-semibold">{q.title}</div>
            <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-1">{q.desc}</div>
          </button>
        ))}
      </div>
      <SliderControl
        id="p-cache"
        label="Bitmap & Wallpaper Cache Budget"
        value={performance.bitmapCacheMb}
        min={8}
        max={96}
        unit=" MB"
        onChange={(bitmapCacheMb) => onChangePerformance({ bitmapCacheMb })}
      />
      <SliderControl
        id="p-debounce"
        label="Settings Persist Debounce"
        value={performance.debounceMs}
        min={0}
        max={120}
        unit="ms"
        onChange={(debounceMs) => onChangePerformance({ debounceMs })}
      />
    </section>
  </div>
);

export const PrivacyPanel: React.FC<{
  privacy: PrivacyConfig;
  onChangePrivacy: (patch: Partial<PrivacyConfig>) => void;
  onClearClipboard: () => void;
  onClearPersonalDictionary: () => void;
}> = ({ privacy, onChangePrivacy, onClearClipboard, onClearPersonalDictionary }) => (
  <div className="space-y-6">
    <div>
      <h2 className="text-xl font-semibold text-slate-900 dark:text-white tracking-tight">
        Privacy & Security Architecture
      </h2>
      <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
        Offline-first keystroke processing with zero telemetry and strict sensitive-field exclusion.
      </p>
    </div>

    <section className="rounded-2xl border border-slate-200/80 dark:border-slate-800 bg-white/75 dark:bg-slate-900/75 p-4 space-y-2">
      <div className="flex items-center gap-2 text-emerald-700 dark:text-emerald-300 pb-2 text-xs font-semibold">
        <ShieldCheck className="w-4 h-4" />
        Zero network permission declared in AndroidManifest.xml — typed text never leaves your device.
      </div>
      <ToggleRow
        id="pr-offline"
        label="Strict Offline-Only Processing"
        checked={privacy.offlineOnly}
        onChange={(offlineOnly) => onChangePrivacy({ offlineOnly })}
      />
      <ToggleRow
        id="pr-pass-learn"
        label="Exclude Password Fields from Learning"
        description="Automatically disables predictions and dictionary learning on Android password EditorInfo fields."
        checked={privacy.excludePasswordsFromLearning}
        onChange={(excludePasswordsFromLearning) =>
          onChangePrivacy({ excludePasswordsFromLearning })
        }
      />
      <ToggleRow
        id="pr-pass-clip"
        label="Exclude Sensitive Clips from Clipboard"
        description="Ignores ClipDescription.EXTRA_IS_SENSITIVE and password fields."
        checked={privacy.excludePasswordsFromClipboard}
        onChange={(excludePasswordsFromClipboard) =>
          onChangePrivacy({ excludePasswordsFromClipboard })
        }
      />
      <ToggleRow
        id="pr-incog"
        label="Incognito Typing Mode"
        description="Suspends personal dictionary learning across all apps."
        checked={privacy.incognitoMode}
        onChange={(incognitoMode) => onChangePrivacy({ incognitoMode })}
      />
      <div className="flex flex-wrap gap-2 pt-3">
        <button
          type="button"
          onClick={onClearClipboard}
          className="px-3 py-2 rounded-xl text-xs font-semibold text-rose-600 bg-rose-50 dark:bg-rose-950/35 hover:bg-rose-100"
        >
          Clear Clipboard History
        </button>
        <button
          type="button"
          onClick={onClearPersonalDictionary}
          className="px-3 py-2 rounded-xl text-xs font-semibold border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800"
        >
          Clear Learned Dictionary
        </button>
      </div>
    </section>

    <section className="rounded-2xl border border-slate-200/80 dark:border-slate-800 bg-white/75 dark:bg-slate-900/75 p-4 space-y-2 text-xs">
      <div className="font-semibold text-sm text-slate-900 dark:text-white">
        Android Permissions Breakdown
      </div>
      <div className="divide-y divide-slate-100 dark:divide-slate-800">
        <div className="py-2 flex justify-between gap-4">
          <span className="font-mono">BIND_INPUT_METHOD</span>
          <span className="text-slate-500 text-right">Required by Android OS to register as a system keyboard</span>
        </div>
        <div className="py-2 flex justify-between gap-4">
          <span className="font-mono">VIBRATE</span>
          <span className="text-slate-500 text-right">Optional tactile key-press haptic feedback</span>
        </div>
        <div className="py-2 flex justify-between gap-4">
          <span className="font-mono">READ_EXTERNAL_STORAGE (maxSdk 32)</span>
          <span className="text-slate-500 text-right">Optional wallpaper/sticker import on Android 12 and older</span>
        </div>
      </div>
    </section>
  </div>
);

interface AndroidFileEntry {
  path: string;
  size: number;
  isBinary: boolean;
  content: string | null;
}

export const AboutAndroidPanel: React.FC = () => {
  const [files, setFiles] = useState<AndroidFileEntry[]>([]);
  const [selectedPath, setSelectedPath] = useState<string>('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch('/api/android-project')
      .then((r) => r.json())
      .then((data) => {
        const list: AndroidFileEntry[] = data.files || [];
        setFiles(list);
        const firstSource = list.find((f) => f.path.endsWith('LiquidGlassImeService.kt')) || list[0];
        if (firstSource) setSelectedPath(firstSource.path);
      })
      .finally(() => setLoading(false));
  }, []);

  const activeFile = files.find((f) => f.path === selectedPath);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-semibold text-slate-900 dark:text-white tracking-tight">
            About & Native Android Kotlin IME Source
          </h2>
          <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
            Inspect or download the complete native Android InputMethodService + Jetpack Compose project with DroidSansChinese.ttf bundled in assets.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <a
            href="/api/android-project.zip?includeFont=1"
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold bg-sky-600 text-white hover:bg-sky-700 whitespace-nowrap shrink-0"
          >
            <Download className="w-3.5 h-3.5" />
            Download Android Project (with TTF)
          </a>
        </div>
      </div>

      <div className="rounded-2xl border border-slate-200/80 dark:border-slate-800 bg-white/75 dark:bg-slate-900/75 p-4 text-xs text-slate-600 dark:text-slate-300 space-y-2">
        <div className="font-semibold text-slate-900 dark:text-white text-sm">
          Platform Capabilities & Hardware Notes
        </div>
        <p>
          In this browser workspace, the Liquid Glass Studio provides a live interactive simulation of the keyboard, optical shaders, swipe path decoder, and SFNT font inspector. Compiling an APK requires Android Studio / Gradle SDK on your build machine using the downloadable project below.
        </p>
        <p>
          On Android devices, optical AGSL refraction shaders require Android 13 (API 33+) and RenderEffect blur requires Android 12 (API 31+); older devices automatically engage the low-cost translucent Canvas fallback.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <div className="rounded-2xl border border-slate-200/80 dark:border-slate-800 bg-white/75 dark:bg-slate-900/75 p-3 space-y-1 max-h-96 overflow-y-auto">
          <div className="text-xs font-semibold text-slate-500 px-2 pb-1">
            Project Files ({files.length})
          </div>
          {loading ? (
            <div className="text-xs p-2 text-slate-400">Loading project tree…</div>
          ) : (
            files.map((f) => (
              <button
                key={f.path}
                type="button"
                onClick={() => setSelectedPath(f.path)}
                className={`w-full text-left flex items-center justify-between gap-2 px-2.5 py-1.5 rounded-lg text-xs ${
                  selectedPath === f.path
                    ? 'bg-sky-50 dark:bg-sky-950/40 text-sky-700 dark:text-sky-300 font-semibold'
                    : 'text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
                }`}
              >
                <span className="inline-flex items-center gap-1.5 truncate">
                  <FileCode2 className="w-3.5 h-3.5 shrink-0 opacity-70" />
                  <span className="truncate">{f.path.split('/').slice(-1)[0]}</span>
                </span>
                <span className="font-mono tabular-nums text-[10px] opacity-60 shrink-0">
                  {f.size > 1024 * 1024
                    ? `${(f.size / 1024 / 1024).toFixed(1)} MB`
                    : `${Math.max(1, Math.round(f.size / 1024))} KB`}
                </span>
              </button>
            ))
          )}
        </div>

        <div className="lg:col-span-2 rounded-2xl border border-slate-200/80 dark:border-slate-800 bg-slate-950 text-slate-100 p-4 max-h-96 overflow-auto">
          <div className="text-xs font-mono text-slate-400 pb-2 border-b border-slate-800 mb-3">
            {activeFile?.path || 'Select a file'}
          </div>
          {activeFile?.isBinary ? (
            <div className="text-xs text-slate-300 py-8 text-center">
              Binary SFNT TrueType Font Asset ({(activeFile.size / 1024 / 1024).toFixed(2)} MB) — Apple MFFM Color Emoji from github.com/secretoplatatito-wq/Hehdhj.
            </div>
          ) : (
            <pre className="text-xs font-mono leading-relaxed whitespace-pre-wrap break-words">
              {activeFile?.content || ''}
            </pre>
          )}
        </div>
      </div>
    </div>
  );
};
