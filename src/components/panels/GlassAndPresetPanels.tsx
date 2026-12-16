import React, { useRef, useState } from 'react';
import {
  Check,
  Copy,
  Download,
  Keyboard,
  Plus,
  RotateCcw,
  Save,
  Trash2,
  Upload,
} from 'lucide-react';
import type {
  AppSectionId,
  BackgroundConfig,
  ExperiencePresetId,
  FontConfig,
  KeyboardPreset,
  LiquidGlassConfig,
} from '../../types/keyboard';
import { SliderControl } from './SliderControl';

interface HomePanelProps {
  activePreset: KeyboardPreset;
  experience: ExperiencePresetId;
  font: FontConfig;
  background: BackgroundConfig;
  glass: LiquidGlassConfig;
  imeEnabledDemo: boolean;
  imeSelectedDemo: boolean;
  onToggleImeEnabled: () => void;
  onToggleImeSelected: () => void;
  onFocusTestTyping: () => void;
  onSelectExperience: (exp: ExperiencePresetId) => void;
  onChangeGlass: (patch: Partial<LiquidGlassConfig>) => void;
  onNavigate: (sec: AppSectionId) => void;
}

const EXPERIENCES: Array<{
  id: ExperiencePresetId;
  title: string;
  subtitle: string;
  highlights: string;
}> = [
  {
    id: 'gboard',
    title: 'Google Keyboard Experience',
    subtitle: 'Gboard-inspired',
    highlights: 'Glide swipe typing, number row, clipboard & editing bar, emoji search',
  },
  {
    id: 'swiftkey',
    title: 'Microsoft Keyboard Experience',
    subtitle: 'SwiftKey-inspired',
    highlights: 'Adaptive predictions, bilingual dictionary, navigation arrows, sculpted keys',
  },
  {
    id: 'ios',
    title: 'iPhone Keyboard Experience',
    subtitle: 'iOS-inspired',
    highlights: 'Rounded keycaps, spring shift & backspace, divided suggestions, globe switcher',
  },
];

export const HomePanel: React.FC<HomePanelProps> = ({
  activePreset,
  experience,
  font,
  background,
  glass,
  imeEnabledDemo,
  imeSelectedDemo,
  onToggleImeEnabled,
  onToggleImeSelected,
  onFocusTestTyping,
  onSelectExperience,
  onChangeGlass,
  onNavigate,
}) => {
  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-semibold text-slate-900 dark:text-white tracking-tight">
          Studio Overview
        </h2>
        <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
          Configure the Liquid Glass rendering engine, experience preset, and Android IME behavior in real time.
        </p>
      </div>

      {/* Android IME Setup Controls */}
      <div className="rounded-2xl border border-slate-200/80 dark:border-slate-800 bg-white/75 dark:bg-slate-900/75 p-4 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <div className="text-sm font-semibold text-slate-900 dark:text-white">
              Android Input Method Setup
            </div>
            <div className="text-xs text-slate-500 dark:text-slate-400">
              {imeSelectedDemo
                ? 'Active IME: Liquid Glass Keyboard (ready in system switcher)'
                : imeEnabledDemo
                ? 'Enabled in Android Languages & Input — select as default next'
                : 'Enable LiquidGlassImeService in Android Settings, then select as default'}
            </div>
          </div>
          <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
            {imeSelectedDemo ? 'Selected' : imeEnabledDemo ? 'Enabled' : 'Setup Pending'}
          </span>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={onToggleImeEnabled}
            className={`px-3.5 py-2 rounded-xl text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
              imeEnabledDemo
                ? 'bg-emerald-600 text-white'
                : 'bg-slate-900 dark:bg-white text-white dark:text-slate-900 hover:opacity-90'
            }`}
          >
            {imeEnabledDemo ? 'Keyboard Enabled ✓' : 'Enable Keyboard'}
          </button>
          <button
            type="button"
            onClick={onToggleImeSelected}
            className={`px-3.5 py-2 rounded-xl text-xs font-semibold border transition-colors whitespace-nowrap shrink-0 ${
              imeSelectedDemo
                ? 'border-sky-500 bg-sky-50 dark:bg-sky-950/40 text-sky-700 dark:text-sky-300'
                : 'border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800'
            }`}
          >
            {imeSelectedDemo ? 'Default Keyboard Selected ✓' : 'Select Default Keyboard'}
          </button>
          <button
            type="button"
            onClick={onFocusTestTyping}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold bg-sky-600 text-white hover:bg-sky-700 transition-colors whitespace-nowrap shrink-0"
          >
            <Keyboard className="w-3.5 h-3.5" />
            Test Typing
          </button>
        </div>
      </div>

      {/* Active Configuration Summary */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <button
          type="button"
          onClick={() => onNavigate('presets')}
          className="text-left rounded-2xl border border-slate-200/80 dark:border-slate-800 bg-white/70 dark:bg-slate-900/70 p-3.5 hover:border-sky-400 transition-colors"
        >
          <div className="text-xs text-slate-500 dark:text-slate-400">Active Preset</div>
          <div className="text-sm font-semibold text-slate-900 dark:text-white mt-0.5 truncate">
            {activePreset.name}
          </div>
        </button>
        <button
          type="button"
          onClick={() => onNavigate('fonts-emoji')}
          className="text-left rounded-2xl border border-slate-200/80 dark:border-slate-800 bg-white/70 dark:bg-slate-900/70 p-3.5 hover:border-sky-400 transition-colors"
        >
          <div className="text-xs text-slate-500 dark:text-slate-400">Font & Emoji Chain</div>
          <div className="text-sm font-semibold text-slate-900 dark:text-white mt-0.5 truncate">
            {font.useRepoEmojiFont ? 'Apple MFFM Emoji' : 'System Emoji'}
          </div>
        </button>
        <button
          type="button"
          onClick={() => onNavigate('background')}
          className="text-left rounded-2xl border border-slate-200/80 dark:border-slate-800 bg-white/70 dark:bg-slate-900/70 p-3.5 hover:border-sky-400 transition-colors"
        >
          <div className="text-xs text-slate-500 dark:text-slate-400">Backdrop & Sticker</div>
          <div className="text-sm font-semibold text-slate-900 dark:text-white mt-0.5 capitalize truncate">
            {background.mode}
            {background.sticker.enabled ? ' + Sticker' : ''}
          </div>
        </button>
      </div>

      {/* Three Experience Modes */}
      <div className="space-y-2.5">
        <div className="text-sm font-semibold text-slate-900 dark:text-white">
          Keyboard Experience Mode
        </div>
        <div className="grid grid-cols-1 gap-2.5">
          {EXPERIENCES.map((exp) => {
            const active = experience === exp.id;
            return (
              <button
                key={exp.id}
                type="button"
                onClick={() => onSelectExperience(exp.id)}
                className={`text-left rounded-2xl border p-3.5 transition-all ${
                  active
                    ? 'border-sky-500 bg-sky-50/70 dark:bg-sky-950/30'
                    : 'border-slate-200/80 dark:border-slate-800 bg-white/65 dark:bg-slate-900/65 hover:border-slate-300'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-sm font-semibold text-slate-900 dark:text-white">
                    {exp.title}
                  </span>
                  <span className="text-xs text-slate-500 dark:text-slate-400">
                    {exp.subtitle}
                  </span>
                </div>
                <p className="text-xs text-slate-600 dark:text-slate-400 mt-1">
                  {exp.highlights}
                </p>
              </button>
            );
          })}
        </div>
      </div>

      {/* Quick Optical Controls */}
      <div className="rounded-2xl border border-slate-200/80 dark:border-slate-800 bg-white/75 dark:bg-slate-900/75 p-4 space-y-4">
        <div className="flex items-center justify-between">
          <span className="text-sm font-semibold text-slate-900 dark:text-white">
            Quick Optical Controls
          </span>
          <button
            type="button"
            onClick={() => onNavigate('glass-editor')}
            className="text-xs font-medium text-sky-600 hover:underline"
          >
            Open Full 27-Slider Editor
          </button>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <SliderControl
            id="quick-blur"
            label="Blur Intensity"
            value={glass.blurIntensity}
            min={0}
            max={40}
            unit="px"
            onChange={(v) => onChangeGlass({ blurIntensity: v })}
          />
          <SliderControl
            id="quick-transparency"
            label="Glass Transparency"
            value={glass.glassTransparency}
            min={0}
            max={100}
            unit="%"
            onChange={(v) => onChangeGlass({ glassTransparency: v })}
          />
          <SliderControl
            id="quick-chroma"
            label="Chromatic Aberration"
            value={glass.chromaticAberration}
            min={0}
            max={100}
            unit="%"
            onChange={(v) => onChangeGlass({ chromaticAberration: v })}
          />
          <SliderControl
            id="quick-radius"
            label="Key Corner Radius"
            value={glass.keyCornerRadius}
            min={2}
            max={24}
            unit="px"
            onChange={(v) => onChangeGlass({ keyCornerRadius: v })}
          />
        </div>
      </div>
    </div>
  );
};

interface PresetsPanelProps {
  presets: KeyboardPreset[];
  activePresetId: string;
  onSelectPreset: (id: string) => void;
  onSaveAsNew: (name: string) => void;
  onDuplicatePreset: (id: string) => void;
  onDeletePreset: (id: string) => void;
  onImportPresetJson: (jsonText: string) => { ok: boolean; error?: string };
  onExportPresetJson: () => string;
}

export const PresetsPanel: React.FC<PresetsPanelProps> = ({
  presets,
  activePresetId,
  onSelectPreset,
  onSaveAsNew,
  onDuplicatePreset,
  onDeletePreset,
  onImportPresetJson,
  onExportPresetJson,
}) => {
  const [newName, setNewName] = useState('');
  const [statusMsg, setStatusMsg] = useState<string | null>(null);
  const importInputRef = useRef<HTMLInputElement | null>(null);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = newName.trim();
    if (!trimmed) {
      setStatusMsg('Enter a preset name before saving.');
      return;
    }
    onSaveAsNew(trimmed);
    setNewName('');
    setStatusMsg(`Saved preset "${trimmed}".`);
  };

  const handleExport = () => {
    const json = onExportPresetJson();
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `liquid-glass-preset-${activePresetId}.json`;
    a.click();
    URL.revokeObjectURL(url);
    setStatusMsg('Exported preset JSON.');
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-semibold text-slate-900 dark:text-white tracking-tight">
          Keyboard Presets
        </h2>
        <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
          Ten calibrated presets plus unlimited custom presets saved locally.
        </p>
      </div>

      {/* Save / Import / Export Bar */}
      <form
        onSubmit={handleSave}
        className="rounded-2xl border border-slate-200/80 dark:border-slate-800 bg-white/75 dark:bg-slate-900/75 p-4 space-y-3"
      >
        <div className="flex flex-wrap gap-2">
          <input
            type="text"
            value={newName}
            onChange={(e) => setNewName(e.target.value)}
            placeholder="New custom preset name…"
            aria-label="New custom preset name"
            className="flex-1 min-w-[180px] rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-sky-500/40"
          />
          <button
            type="submit"
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold bg-sky-600 text-white hover:bg-sky-700 whitespace-nowrap shrink-0"
          >
            <Plus className="w-3.5 h-3.5" />
            Save Current as Preset
          </button>
          <button
            type="button"
            onClick={handleExport}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-medium border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 whitespace-nowrap shrink-0"
          >
            <Download className="w-3.5 h-3.5" />
            Export JSON
          </button>
          <button
            type="button"
            onClick={() => importInputRef.current?.click()}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-medium border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 whitespace-nowrap shrink-0"
          >
            <Upload className="w-3.5 h-3.5" />
            Import JSON
          </button>
          <input
            ref={importInputRef}
            type="file"
            accept="application/json,.json"
            className="hidden"
            onChange={async (e) => {
              const file = e.target.files?.[0];
              if (!file) return;
              const text = await file.text();
              const res = onImportPresetJson(text);
              setStatusMsg(res.ok ? `Imported "${file.name}".` : res.error || 'Import failed.');
              e.target.value = '';
            }}
          />
        </div>
        {statusMsg && (
          <p className="text-xs text-sky-700 dark:text-sky-300 font-medium">{statusMsg}</p>
        )}
      </form>

      {/* Preset Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        {presets.map((preset) => {
          const active = preset.id === activePresetId;
          return (
            <div
              key={preset.id}
              className={`rounded-2xl border p-4 transition-colors ${
                active
                  ? 'border-sky-500 bg-sky-50/75 dark:bg-sky-950/35'
                  : 'border-slate-200/80 dark:border-slate-800 bg-white/75 dark:bg-slate-900/75'
              }`}
            >
              <div className="flex items-start justify-between gap-2">
                <button
                  type="button"
                  onClick={() => onSelectPreset(preset.id)}
                  className="text-left flex-1"
                >
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-semibold text-slate-900 dark:text-white">
                      {preset.name}
                    </span>
                    {active && <Check className="w-4 h-4 text-sky-600 shrink-0" />}
                  </div>
                  <div className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                    {preset.experience === 'ios'
                      ? 'iOS Experience'
                      : preset.experience === 'swiftkey'
                      ? 'SwiftKey Experience'
                      : 'Gboard Experience'}{' '}
                    · {preset.isBuiltIn ? 'Built-in' : 'Custom'}
                  </div>
                  <p className="text-xs text-slate-600 dark:text-slate-400 mt-2">
                    {preset.description}
                  </p>
                </button>
              </div>
              <div className="flex items-center gap-2 mt-3 pt-2.5 border-t border-slate-100 dark:border-slate-800">
                <button
                  type="button"
                  onClick={() => onSelectPreset(preset.id)}
                  className="px-2.5 py-1 rounded-lg text-xs font-medium bg-slate-900 dark:bg-white text-white dark:text-slate-900"
                >
                  {active ? 'Active' : 'Apply'}
                </button>
                <button
                  type="button"
                  aria-label={`Duplicate ${preset.name}`}
                  onClick={() => onDuplicatePreset(preset.id)}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-medium text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
                >
                  <Copy className="w-3 h-3" />
                  Duplicate
                </button>
                {!preset.isBuiltIn && (
                  <button
                    type="button"
                    aria-label={`Delete ${preset.name}`}
                    onClick={() => onDeletePreset(preset.id)}
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-medium text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/30 ml-auto"
                  >
                    <Trash2 className="w-3 h-3" />
                    Delete
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

interface GlassEditorPanelProps {
  glass: LiquidGlassConfig;
  onChangeGlass: (patch: Partial<LiquidGlassConfig>) => void;
  onResetGlass: () => void;
  onSavePreset: (name: string) => void;
}

export const GlassEditorPanel: React.FC<GlassEditorPanelProps> = ({
  glass,
  onChangeGlass,
  onResetGlass,
  onSavePreset,
}) => {
  const [presetName, setPresetName] = useState('');
  const [savedNotice, setSavedNotice] = useState(false);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-semibold text-slate-900 dark:text-white tracking-tight">
            Real-Time Liquid Glass Editor
          </h2>
          <p className="text-sm text-slate-600 dark:text-slate-400 mt-0.5">
            All 27 optical, chromatic, and geometric parameters update the live keyboard immediately.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onResetGlass}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 whitespace-nowrap shrink-0"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Reset Glass
          </button>
        </div>
      </div>

      {/* Quick Save Preset Bar */}
      <div className="flex flex-wrap items-center gap-2 rounded-2xl border border-slate-200/80 dark:border-slate-800 bg-white/75 dark:bg-slate-900/75 p-3">
        <input
          type="text"
          value={presetName}
          onChange={(e) => {
            setPresetName(e.target.value);
            setSavedNotice(false);
          }}
          placeholder="Save tuned glass configuration as…"
          aria-label="Save tuned glass configuration name"
          className="flex-1 min-w-[180px] rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-1.5 text-sm focus:outline-none"
        />
        <button
          type="button"
          onClick={() => {
            const name = presetName.trim() || `Glass Studio ${new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}`;
            onSavePreset(name);
            setPresetName('');
            setSavedNotice(true);
          }}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold bg-sky-600 text-white hover:bg-sky-700 whitespace-nowrap shrink-0"
        >
          <Save className="w-3.5 h-3.5" />
          {savedNotice ? 'Preset Saved ✓' : 'Save Preset'}
        </button>
      </div>

      {/* 1. Glass Optical Properties (11 sliders) */}
      <section className="rounded-2xl border border-slate-200/80 dark:border-slate-800 bg-white/75 dark:bg-slate-900/75 p-4 space-y-4">
        <h3 className="text-sm font-semibold text-slate-900 dark:text-white">
          Glass Properties
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-4">
          <SliderControl id="g-blur" label="Blur Intensity" value={glass.blurIntensity} min={0} max={40} unit="px" onChange={(v) => onChangeGlass({ blurIntensity: v })} />
          <SliderControl id="g-bg-op" label="Background Opacity" value={glass.backgroundOpacity} min={5} max={95} unit="%" onChange={(v) => onChangeGlass({ backgroundOpacity: v })} />
          <SliderControl id="g-trans" label="Glass Transparency" value={glass.glassTransparency} min={0} max={100} unit="%" onChange={(v) => onChangeGlass({ glassTransparency: v })} />
          <SliderControl id="g-thick" label="Glass Thickness Simulation" value={glass.glassThickness} min={0} max={100} unit="%" onChange={(v) => onChangeGlass({ glassThickness: v })} />
          <SliderControl id="g-refract" label="Refraction Intensity" value={glass.refractionIntensity} min={0} max={100} unit="%" onChange={(v) => onChangeGlass({ refractionIntensity: v })} />
          <SliderControl id="g-reflect" label="Reflection Intensity" value={glass.reflectionIntensity} min={0} max={100} unit="%" onChange={(v) => onChangeGlass({ reflectionIntensity: v })} />
          <SliderControl id="g-edge" label="Edge Brightness" value={glass.edgeBrightness} min={0} max={100} unit="%" onChange={(v) => onChangeGlass({ edgeBrightness: v })} />
          <SliderControl id="g-high" label="Highlight Intensity" value={glass.highlightIntensity} min={0} max={100} unit="%" onChange={(v) => onChangeGlass({ highlightIntensity: v })} />
          <SliderControl id="g-smooth" label="Surface Smoothness" value={glass.surfaceSmoothness} min={0} max={100} unit="%" onChange={(v) => onChangeGlass({ surfaceSmoothness: v })} />
          <SliderControl id="g-shadow" label="Shadow Intensity" value={glass.shadowIntensity} min={0} max={100} unit="%" onChange={(v) => onChangeGlass({ shadowIntensity: v })} />
          <SliderControl id="g-dim" label="Background Dimming" value={glass.backgroundDimming} min={0} max={90} unit="%" onChange={(v) => onChangeGlass({ backgroundDimming: v })} />
        </div>
      </section>

      {/* 2. Chromatic Properties (8 sliders) */}
      <section className="rounded-2xl border border-slate-200/80 dark:border-slate-800 bg-white/75 dark:bg-slate-900/75 p-4 space-y-4">
        <h3 className="text-sm font-semibold text-slate-900 dark:text-white">
          Chromatic Properties
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-4">
          <SliderControl id="c-aberr" label="Chromatic Aberration" value={glass.chromaticAberration} min={0} max={100} unit="%" onChange={(v) => onChangeGlass({ chromaticAberration: v })} />
          <SliderControl id="c-rgb" label="RGB Separation" value={glass.rgbSeparation} min={0} max={100} unit="%" onChange={(v) => onChangeGlass({ rgbSeparation: v })} />
          <SliderControl id="c-disp" label="Color Dispersion" value={glass.colorDispersion} min={0} max={100} unit="%" onChange={(v) => onChangeGlass({ colorDispersion: v })} />
          <SliderControl id="c-tint" label="Tint Intensity" value={glass.tintIntensity} min={0} max={100} unit="%" onChange={(v) => onChangeGlass({ tintIntensity: v })} />
          <SliderControl id="c-hue" label="Hue" value={glass.hue} min={0} max={360} unit="°" onChange={(v) => onChangeGlass({ hue: v })} />
          <SliderControl id="c-sat" label="Saturation" value={glass.saturation} min={0} max={200} unit="%" onChange={(v) => onChangeGlass({ saturation: v })} />
          <SliderControl id="c-temp" label="Temperature" value={glass.temperature} min={-50} max={50} unit="" onChange={(v) => onChangeGlass({ temperature: v })} />
          <SliderControl id="c-bal" label="Color Balance" value={glass.colorBalance} min={-50} max={50} unit="" onChange={(v) => onChangeGlass({ colorBalance: v })} />
        </div>
      </section>

      {/* 3. Visual Properties (8 sliders) */}
      <section className="rounded-2xl border border-slate-200/80 dark:border-slate-800 bg-white/75 dark:bg-slate-900/75 p-4 space-y-4">
        <h3 className="text-sm font-semibold text-slate-900 dark:text-white">
          Visual Geometry & Surface
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-4">
          <SliderControl id="v-kradius" label="Key Corner Radius" value={glass.keyCornerRadius} min={2} max={24} unit="px" onChange={(v) => onChangeGlass({ keyCornerRadius: v })} />
          <SliderControl id="v-kspace" label="Key Spacing" value={glass.keySpacing} min={2} max={12} unit="px" onChange={(v) => onChangeGlass({ keySpacing: v })} />
          <SliderControl id="v-kheight" label="Key Height" value={glass.keyHeight} min={36} max={64} unit="px" onChange={(v) => onChangeGlass({ keyHeight: v })} />
          <SliderControl id="v-boardrad" label="Keyboard Corner Radius" value={glass.keyboardCornerRadius} min={0} max={32} unit="px" onChange={(v) => onChangeGlass({ keyboardCornerRadius: v })} />
          <SliderControl id="v-kshadow" label="Key Shadow" value={glass.keyShadow} min={0} max={100} unit="%" onChange={(v) => onChangeGlass({ keyShadow: v })} />
          <SliderControl id="v-kdepth" label="Key Depth" value={glass.keyDepth} min={0} max={100} unit="%" onChange={(v) => onChangeGlass({ keyDepth: v })} />
          <SliderControl id="v-sbright" label="Surface Brightness" value={glass.surfaceBrightness} min={50} max={150} unit="%" onChange={(v) => onChangeGlass({ surfaceBrightness: v })} />
          <SliderControl id="v-bbright" label="Background Brightness" value={glass.backgroundBrightness} min={30} max={150} unit="%" onChange={(v) => onChangeGlass({ backgroundBrightness: v })} />
        </div>
      </section>
    </div>
  );
};
