import React, { useRef, useState } from 'react';
import JSZip from 'jszip';
import { CheckCircle2, FileWarning, ImagePlus, Layers, RotateCcw, Upload } from 'lucide-react';
import {
  WALLPAPER_ALPINE_PRISM,
  WALLPAPER_OBSIDIAN_CAUSTIC,
  WALLPAPER_TRAVERTINE_LIGHT,
} from '../../data/presets';
import { inspectSfntBuffer } from '../../engine/sfntParser';
import type {
  BackgroundConfig,
  FontConfig,
  SfntInspectionResult,
} from '../../types/keyboard';
import { SliderControl, ToggleRow } from './SliderControl';

interface BackgroundStudioPanelProps {
  background: BackgroundConfig;
  onChangeBackground: (patch: Partial<BackgroundConfig>) => void;
  onResetBackground: () => void;
}

const STUDIO_WALLPAPERS = [
  { id: 'alpine', label: 'Alpine Prism', url: WALLPAPER_ALPINE_PRISM },
  { id: 'obsidian', label: 'Obsidian Caustic', url: WALLPAPER_OBSIDIAN_CAUSTIC },
  { id: 'travertine', label: 'Travertine Light', url: WALLPAPER_TRAVERTINE_LIGHT },
];

const GRADIENT_PRESETS = [
  { label: 'Ice Mist', css: 'linear-gradient(135deg, #e0ecff 0%, #f5f7fb 52%, #dce7f7 100%)' },
  { label: 'Slate Dusk', css: 'linear-gradient(135deg, #0f172a 0%, #1e293b 50%, #334155 100%)' },
  { label: 'Mineral Pearl', css: 'linear-gradient(135deg, #f5f2eb 0%, #e7e2d8 100%)' },
  { label: 'Sapphire Glass', css: 'linear-gradient(135deg, #dbeafe 0%, #eff6ff 48%, #c7d2fe 100%)' },
];

export const BackgroundStudioPanel: React.FC<BackgroundStudioPanelProps> = ({
  background,
  onChangeBackground,
  onResetBackground,
}) => {
  const bgUploadRef = useRef<HTMLInputElement | null>(null);
  const stickerUploadRef = useRef<HTMLInputElement | null>(null);

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        onChangeBackground({ mode: 'image', imageUrl: reader.result });
      }
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  const handleStickerUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        onChangeBackground({
          sticker: {
            ...background.sticker,
            enabled: true,
            presetId: 'custom',
            customDataUrl: reader.result,
          },
        });
      }
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-semibold text-slate-900 dark:text-white tracking-tight">
            Background Studio
          </h2>
          <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
            Non-destructive background layering with independent key opacity and alpha-preserving transparent PNG stickers.
          </p>
        </div>
        <button
          type="button"
          onClick={onResetBackground}
          className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 whitespace-nowrap shrink-0"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          Reset Backdrop
        </button>
      </div>

      {/* Mode Selector */}
      <div className="flex items-center gap-1 p-1 rounded-xl bg-slate-100 dark:bg-slate-800/80 w-fit">
        {(['image', 'gradient', 'solid', 'animated'] as const).map((mode) => (
          <button
            key={mode}
            type="button"
            onClick={() => onChangeBackground({ mode })}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold capitalize transition-colors ${
              background.mode === mode
                ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-xs'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900'
            }`}
          >
            {mode}
          </button>
        ))}
      </div>

      {/* Source Selection */}
      {background.mode === 'image' && (
        <section className="rounded-2xl border border-slate-200/80 dark:border-slate-800 bg-white/75 dark:bg-slate-900/75 p-4 space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-sm font-semibold text-slate-900 dark:text-white">
              Wallpaper Image (PNG, JPG, WebP)
            </span>
            <button
              type="button"
              onClick={() => bgUploadRef.current?.click()}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold bg-sky-600 text-white hover:bg-sky-700"
            >
              <ImagePlus className="w-3.5 h-3.5" />
              Upload Image
            </button>
            <input
              ref={bgUploadRef}
              type="file"
              accept="image/png,image/jpeg,image/webp"
              className="hidden"
              onChange={handleImageUpload}
            />
          </div>
          <div className="grid grid-cols-3 gap-3">
            {STUDIO_WALLPAPERS.map((wp) => {
              const active = background.imageUrl === wp.url;
              return (
                <button
                  key={wp.id}
                  type="button"
                  onClick={() => onChangeBackground({ imageUrl: wp.url })}
                  className={`group relative overflow-hidden rounded-xl border-2 aspect-video ${
                    active ? 'border-sky-500' : 'border-transparent hover:border-slate-300'
                  }`}
                >
                  <img
                    src={wp.url}
                    alt={wp.label}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover"
                  />
                  <span className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/75 to-transparent px-2 py-1 text-[11px] font-medium text-white text-left">
                    {wp.label}
                  </span>
                </button>
              );
            })}
          </div>
        </section>
      )}

      {background.mode === 'gradient' && (
        <section className="rounded-2xl border border-slate-200/80 dark:border-slate-800 bg-white/75 dark:bg-slate-900/75 p-4 space-y-3">
          <div className="text-sm font-semibold text-slate-900 dark:text-white">Gradient Swatches</div>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
            {GRADIENT_PRESETS.map((g) => (
              <button
                key={g.label}
                type="button"
                onClick={() => onChangeBackground({ gradientCss: g.css })}
                className="rounded-xl border border-slate-200 dark:border-slate-700 overflow-hidden text-left"
              >
                <div className="h-14 w-full" style={{ background: g.css }} />
                <div className="px-2.5 py-1.5 text-xs font-medium">{g.label}</div>
              </button>
            ))}
          </div>
        </section>
      )}

      {background.mode === 'solid' && (
        <section className="rounded-2xl border border-slate-200/80 dark:border-slate-800 bg-white/75 dark:bg-slate-900/75 p-4 flex items-center justify-between">
          <label htmlFor="solid-bg-color" className="text-sm font-semibold">
            Solid Backdrop Color
          </label>
          <input
            id="solid-bg-color"
            type="color"
            value={background.solidColor}
            onChange={(e) => onChangeBackground({ solidColor: e.target.value })}
            className="w-12 h-8 rounded cursor-pointer border border-slate-300"
          />
        </section>
      )}

      {/* Transform & Opacity Controls */}
      <section className="rounded-2xl border border-slate-200/80 dark:border-slate-800 bg-white/75 dark:bg-slate-900/75 p-4 space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-semibold text-slate-900 dark:text-white">
            Image Framing, Tone & Key Opacity
          </h3>
          <div className="flex items-center gap-1 p-0.5 rounded-lg bg-slate-100 dark:bg-slate-800">
            {(['cover', 'contain'] as const).map((fit) => (
              <button
                key={fit}
                type="button"
                onClick={() => onChangeBackground({ fit })}
                className={`px-2.5 py-1 rounded-md text-xs font-medium capitalize ${
                  background.fit === fit
                    ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-xs'
                    : 'text-slate-600 dark:text-slate-400'
                }`}
              >
                {fit}
              </button>
            ))}
          </div>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-4">
          <SliderControl id="bg-key-op" label="Keycap Opacity (Independent)" value={background.keyOpacity} min={15} max={100} unit="%" onChange={(v) => onChangeBackground({ keyOpacity: v })} />
          <SliderControl id="bg-op" label="Background Opacity" value={background.opacity} min={0} max={100} unit="%" onChange={(v) => onChangeBackground({ opacity: v })} />
          <SliderControl id="bg-scale" label="Image Scaling" value={background.scale} min={100} max={200} unit="%" onChange={(v) => onChangeBackground({ scale: v })} />
          <SliderControl id="bg-blur" label="Background Blur" value={background.blur} min={0} max={24} unit="px" onChange={(v) => onChangeBackground({ blur: v })} />
          <SliderControl id="bg-posx" label="Horizontal Position" value={background.posX} min={0} max={100} unit="%" onChange={(v) => onChangeBackground({ posX: v })} />
          <SliderControl id="bg-posy" label="Vertical Position" value={background.posY} min={0} max={100} unit="%" onChange={(v) => onChangeBackground({ posY: v })} />
          <SliderControl id="bg-bright" label="Brightness" value={background.brightness} min={30} max={150} unit="%" onChange={(v) => onChangeBackground({ brightness: v })} />
          <SliderControl id="bg-sat" label="Saturation" value={background.saturation} min={0} max={200} unit="%" onChange={(v) => onChangeBackground({ saturation: v })} />
          <SliderControl id="bg-contrast" label="Contrast" value={background.contrast} min={50} max={150} unit="%" onChange={(v) => onChangeBackground({ contrast: v })} />
          <SliderControl id="bg-dim" label="Background Dimming" value={background.dimming} min={0} max={85} unit="%" onChange={(v) => onChangeBackground({ dimming: v })} />
        </div>
      </section>

      {/* Transparent PNG Sticker Decoration Layer */}
      <section className="rounded-2xl border border-slate-200/80 dark:border-slate-800 bg-white/75 dark:bg-slate-900/75 p-4 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Layers className="w-4 h-4 text-sky-600" />
            <h3 className="text-sm font-semibold text-slate-900 dark:text-white">
              Transparent PNG Sticker Decoration
            </h3>
          </div>
          <button
            type="button"
            onClick={() => stickerUploadRef.current?.click()}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-medium border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800"
          >
            <Upload className="w-3.5 h-3.5" />
            Upload Transparent PNG
          </button>
          <input
            ref={stickerUploadRef}
            type="file"
            accept="image/png,image/webp"
            className="hidden"
            onChange={handleStickerUpload}
          />
        </div>

        <ToggleRow
          id="sticker-enable"
          label="Enable Sticker Overlay"
          description="Transparent regions remain 100% transparent over your wallpaper beneath the glass keys."
          checked={background.sticker.enabled}
          onChange={(enabled) =>
            onChangeBackground({ sticker: { ...background.sticker, enabled } })
          }
        />

        <div className="flex flex-wrap gap-2">
          {[
            { id: 'hutao-monochrome' as const, label: 'Monochrome Parlor Sticker' },
            { id: 'prism-crest' as const, label: 'Prism Crest' },
            ...(background.sticker.customDataUrl
              ? [{ id: 'custom' as const, label: 'Uploaded PNG' }]
              : []),
          ].map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() =>
                onChangeBackground({
                  sticker: { ...background.sticker, enabled: true, presetId: item.id },
                })
              }
              className={`px-3 py-1.5 rounded-xl text-xs font-medium border ${
                background.sticker.presetId === item.id && background.sticker.enabled
                  ? 'border-sky-500 bg-sky-50 dark:bg-sky-950/35 text-sky-700 dark:text-sky-300'
                  : 'border-slate-200 dark:border-slate-700'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-4">
          <SliderControl
            id="st-scale"
            label="Sticker Scale"
            value={background.sticker.scale}
            min={30}
            max={180}
            unit="%"
            onChange={(scale) =>
              onChangeBackground({ sticker: { ...background.sticker, scale } })
            }
          />
          <SliderControl
            id="st-opacity"
            label="Sticker Opacity"
            value={background.sticker.opacity}
            min={10}
            max={100}
            unit="%"
            onChange={(opacity) =>
              onChangeBackground({ sticker: { ...background.sticker, opacity } })
            }
          />
          <SliderControl
            id="st-posx"
            label="Sticker Horizontal X"
            value={background.sticker.posX}
            min={0}
            max={100}
            unit="%"
            onChange={(posX) =>
              onChangeBackground({ sticker: { ...background.sticker, posX } })
            }
          />
          <SliderControl
            id="st-posy"
            label="Sticker Vertical Y"
            value={background.sticker.posY}
            min={0}
            max={100}
            unit="%"
            onChange={(posY) =>
              onChangeBackground({ sticker: { ...background.sticker, posY } })
            }
          />
        </div>

        <ToggleRow
          id="sticker-mono"
          label="Monochrome Filter"
          description="Keep uploaded sticker in crisp grayscale."
          checked={background.sticker.monochrome}
          onChange={(monochrome) =>
            onChangeBackground({ sticker: { ...background.sticker, monochrome } })
          }
        />
      </section>
    </div>
  );
};

interface FontEmojiPanelProps {
  font: FontConfig;
  repoFontMeta: SfntInspectionResult | null;
  onChangeFont: (patch: Partial<FontConfig>) => void;
}

export const FontEmojiPanel: React.FC<FontEmojiPanelProps> = ({
  font,
  repoFontMeta,
  onChangeFont,
}) => {
  const [uploadedMeta, setUploadedMeta] = useState<SfntInspectionResult | null>(null);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const handleFontOrHwtUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadError(null);

    try {
      const lower = file.name.toLowerCase();
      let fontBytes: Uint8Array | null = null;
      let extractedName = file.name;

      if (lower.endsWith('.hwt') || lower.endsWith('.zip')) {
        const zip = await JSZip.loadAsync(await file.arrayBuffer());
        const fontEntry = Object.values(zip.files).find(
          (entry) =>
            !entry.dir &&
            (entry.name.toLowerCase().endsWith('.ttf') ||
              entry.name.toLowerCase().endsWith('.otf'))
        );
        if (!fontEntry) {
          setUploadError('No .ttf or .otf asset found inside the uploaded .hwt theme archive.');
          setUploadedMeta(null);
          return;
        }
        extractedName = fontEntry.name;
        fontBytes = await fontEntry.async('uint8array');
      } else {
        fontBytes = new Uint8Array(await file.arrayBuffer());
      }

      const meta = inspectSfntBuffer(fontBytes, extractedName);
      setUploadedMeta(meta);
      if (!meta.validSfnt) {
        setUploadError(meta.error || 'Unsupported font format.');
        return;
      }

      if (meta.hasOutlineGlyphs && meta.hasAsciiLetters) {
        const blob = new Blob([fontBytes.slice().buffer], { type: 'font/ttf' });
        const url = URL.createObjectURL(blob);
        const faceName = `CustomUploaded_${Date.now()}`;
        const face = new FontFace(faceName, `url(${url})`);
        await face.load();
        document.fonts.add(face);
        onChangeFont({
          textFont: 'custom',
          customFontName: faceName,
          customFontDataUrl: url,
        });
      }
    } catch {
      setUploadError('Could not inspect archive or font binary.');
    } finally {
      e.target.value = '';
    }
  };

  const activeMeta = uploadedMeta || repoFontMeta;

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-semibold text-slate-900 dark:text-white tracking-tight">
          Font & Emoji System
        </h2>
        <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
          Inspected SFNT TrueType font from the repository combined with safe Unicode text fallback.
        </p>
      </div>

      {/* Repository TTF Inspector Card */}
      <section className="rounded-2xl border border-slate-200/80 dark:border-slate-800 bg-white/75 dark:bg-slate-900/75 p-4 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <div className="text-sm font-semibold text-slate-900 dark:text-white">
              SFNT Binary Inspector
            </div>
            <div className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Source: github.com/secretoplatatito-wq/Hehdhj/DroidSansChinese.ttf
            </div>
          </div>
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold bg-sky-600 text-white hover:bg-sky-700 whitespace-nowrap shrink-0"
          >
            <Upload className="w-3.5 h-3.5" />
            Inspect .HWT or .TTF
          </button>
          <input
            ref={fileInputRef}
            type="file"
            accept=".hwt,.ttf,.otf,.zip"
            className="hidden"
            onChange={handleFontOrHwtUpload}
          />
        </div>

        {uploadError && (
          <div className="flex items-center gap-2 rounded-xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800 px-3 py-2 text-xs text-rose-700 dark:text-rose-300">
            <FileWarning className="w-4 h-4 shrink-0" />
            <span>{uploadError}</span>
          </div>
        )}

        {activeMeta ? (
          <div className="space-y-3">
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
              <div className="rounded-xl bg-slate-50 dark:bg-slate-800/70 p-2.5">
                <div className="text-slate-500 dark:text-slate-400">Family Name</div>
                <div className="font-semibold text-slate-900 dark:text-white mt-0.5 truncate">
                  {activeMeta.names.family || activeMeta.fileName}
                </div>
              </div>
              <div className="rounded-xl bg-slate-50 dark:bg-slate-800/70 p-2.5">
                <div className="text-slate-500 dark:text-slate-400">Format & Tables</div>
                <div className="font-mono tabular-nums font-semibold text-slate-900 dark:text-white mt-0.5">
                  {activeMeta.sfntFormat} · {activeMeta.numTables}
                </div>
              </div>
              <div className="rounded-xl bg-slate-50 dark:bg-slate-800/70 p-2.5">
                <div className="text-slate-500 dark:text-slate-400">Glyphs / Codepoints</div>
                <div className="font-mono tabular-nums font-semibold text-slate-900 dark:text-white mt-0.5">
                  {activeMeta.numGlyphs.toLocaleString()} / {activeMeta.mappedCodepoints.toLocaleString()}
                </div>
              </div>
              <div className="rounded-xl bg-slate-50 dark:bg-slate-800/70 p-2.5">
                <div className="text-slate-500 dark:text-slate-400">Color Bitmap Emoji</div>
                <div className="font-semibold text-slate-900 dark:text-white mt-0.5 flex items-center gap-1">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                  {activeMeta.hasCbdtCblcEmoji ? 'CBDT / CBLC' : 'Outline Only'}
                </div>
              </div>
            </div>

            <div className="rounded-xl bg-slate-50 dark:bg-slate-950/70 border border-slate-200/70 dark:border-slate-800 p-3 text-xs space-y-1.5">
              <div className="font-semibold text-slate-800 dark:text-slate-200">
                Unicode Coverage Verification
              </div>
              <p className="text-slate-600 dark:text-slate-400">
                {activeMeta.hasCbdtCblcEmoji && !activeMeta.hasAsciiLetters
                  ? `This font asset (${activeMeta.names.family}) contains CBDT/CBLC color bitmap emoji tables and 0 Latin ASCII outlines. Applying it as the emoji fallback layer prevents tofu boxes on new Unicode emojis while keeping keyboard letters crisp.`
                  : 'Outline font asset verified with Latin coverage.'}
              </p>
              <div className="font-mono text-[11px] text-slate-500 dark:text-slate-400">
                Tables: {activeMeta.tables.map((t) => t.tag).join(' · ')}
              </div>
            </div>
          </div>
        ) : (
          <p className="text-xs text-slate-500">Inspecting font asset…</p>
        )}
      </section>

      {/* Font Selection & Live Preview */}
      <section className="rounded-2xl border border-slate-200/80 dark:border-slate-800 bg-white/75 dark:bg-slate-900/75 p-4 space-y-4">
        <ToggleRow
          id="use-repo-emoji"
          label="Apply Apple MFFM Color Emoji (DroidSansChinese.ttf)"
          description="Uses the repository TTF as the keyboard's emoji fallback font."
          checked={font.useRepoEmojiFont}
          onChange={(useRepoEmojiFont) => onChangeFont({ useRepoEmojiFont })}
        />

        <div className="space-y-2">
          <div className="text-xs font-semibold text-slate-700 dark:text-slate-300">
            Keyboard Text Typeface
          </div>
          <div className="flex flex-wrap gap-2">
            {[
              { id: 'plus-jakarta' as const, label: 'Plus Jakarta Sans' },
              { id: 'manrope' as const, label: 'Manrope' },
              { id: 'system' as const, label: 'System Default Font' },
              ...(font.customFontName
                ? [{ id: 'custom' as const, label: 'Uploaded HWT/TTF Font' }]
                : []),
            ].map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => onChangeFont({ textFont: item.id })}
                className={`px-3 py-1.5 rounded-xl text-xs font-semibold border transition-colors ${
                  font.textFont === item.id
                    ? 'border-sky-500 bg-sky-50 dark:bg-sky-950/35 text-sky-700 dark:text-sky-300'
                    : 'border-slate-200 dark:border-slate-700'
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <SliderControl
            id="font-size"
            label="Key Label Size"
            value={font.fontSize}
            min={13}
            max={22}
            unit="px"
            onChange={(fontSize) => onChangeFont({ fontSize })}
          />
          <div className="space-y-1.5">
            <div className="text-xs font-medium text-slate-700 dark:text-slate-300">
              Letter Weight
            </div>
            <div className="flex gap-1.5">
              {([400, 500, 600, 700] as const).map((w) => (
                <button
                  key={w}
                  type="button"
                  onClick={() => onChangeFont({ letterWeight: w })}
                  className={`flex-1 py-1.5 rounded-lg text-xs font-mono tabular-nums border ${
                    font.letterWeight === w
                      ? 'border-sky-500 bg-sky-50 dark:bg-sky-950/35 text-sky-700 dark:text-sky-300'
                      : 'border-slate-200 dark:border-slate-700'
                  }`}
                >
                  {w}
                </button>
              ))}
            </div>
          </div>
        </div>

        <ToggleRow
          id="show-labels"
          label="Show Primary Key Labels"
          checked={font.showKeyLabels}
          onChange={(showKeyLabels) => onChangeFont({ showKeyLabels })}
        />
        <ToggleRow
          id="show-secondary"
          label="Show Secondary Hint Characters"
          checked={font.showSecondaryLabels}
          onChange={(showSecondaryLabels) => onChangeFont({ showSecondaryLabels })}
        />

        {/* Live Text + Emoji Fallback Preview */}
        <div className="rounded-xl border border-slate-200/80 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 p-3.5 space-y-1">
          <div className="text-xs text-slate-500">Live Font & Emoji Fallback Preview</div>
          <div
            className={font.useRepoEmojiFont ? 'font-emoji-mffm' : ''}
            style={{
              fontSize: `${font.fontSize + 2}px`,
              fontWeight: font.letterWeight,
            }}
          >
            Liquid Glass Keyboard · AaBbCc 123 · 😀🥹🫶🩵🫠🫡🔥✨💎🚀
          </div>
        </div>
      </section>
    </div>
  );
};
