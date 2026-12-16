export type ExperiencePresetId = 'gboard' | 'swiftkey' | 'ios';

export type LayoutScheme = 'qwerty' | 'qwertz' | 'azerty';

export type KeyboardPage = 'letters' | 'symbols' | 'symbols2' | 'numeric';

export type InputFieldType = 'text' | 'messaging' | 'search' | 'url' | 'email' | 'password';

export type AppSectionId =
  | 'home'
  | 'presets'
  | 'glass-editor'
  | 'background'
  | 'fonts-emoji'
  | 'layout'
  | 'typing'
  | 'animations'
  | 'performance'
  | 'privacy'
  | 'about';

export interface LiquidGlassConfig {
  // Glass properties
  blurIntensity: number; // 0 - 40 px
  backgroundOpacity: number; // 0 - 100 %
  glassTransparency: number; // 0 - 100 %
  glassThickness: number; // 0 - 100 %
  refractionIntensity: number; // 0 - 100 %
  reflectionIntensity: number; // 0 - 100 %
  edgeBrightness: number; // 0 - 100 %
  highlightIntensity: number; // 0 - 100 %
  surfaceSmoothness: number; // 0 - 100 %
  shadowIntensity: number; // 0 - 100 %
  backgroundDimming: number; // 0 - 90 %

  // Chromatic properties
  chromaticAberration: number; // 0 - 100 %
  rgbSeparation: number; // 0 - 100 %
  colorDispersion: number; // 0 - 100 %
  tintIntensity: number; // 0 - 100 %
  hue: number; // 0 - 360 deg
  saturation: number; // 0 - 200 %
  temperature: number; // -50 (cool) to +50 (warm)
  colorBalance: number; // -50 to +50

  // Visual properties
  keyCornerRadius: number; // 2 - 24 px
  keySpacing: number; // 2 - 12 px
  keyHeight: number; // 36 - 64 px
  keyboardCornerRadius: number; // 0 - 32 px
  keyShadow: number; // 0 - 100 %
  keyDepth: number; // 0 - 100 %
  surfaceBrightness: number; // 50 - 150 %
  backgroundBrightness: number; // 30 - 150 %
}

export interface StickerOverlayConfig {
  enabled: boolean;
  presetId: 'hutao-monochrome' | 'prism-crest' | 'custom';
  customDataUrl: string | null;
  scale: number; // 30 - 180 %
  posX: number; // 0 - 100 %
  posY: number; // 0 - 100 %
  opacity: number; // 10 - 100 %
  monochrome: boolean;
}

export interface BackgroundConfig {
  mode: 'image' | 'gradient' | 'solid' | 'animated';
  imageUrl: string;
  gradientCss: string;
  solidColor: string;
  fit: 'cover' | 'contain';
  scale: number; // 100 - 200 %
  posX: number; // 0 - 100 %
  posY: number; // 0 - 100 %
  brightness: number; // 30 - 150 %
  blur: number; // 0 - 24 px
  opacity: number; // 0 - 100 %
  saturation: number; // 0 - 200 %
  contrast: number; // 50 - 150 %
  overlayTint: string;
  dimming: number; // 0 - 85 %
  keyOpacity: number; // 15 - 100 %
  sticker: StickerOverlayConfig;
}

export interface FontConfig {
  textFont: 'plus-jakarta' | 'manrope' | 'system' | 'custom';
  customFontName: string | null;
  customFontDataUrl: string | null;
  useRepoEmojiFont: boolean;
  fontSize: number; // 13 - 22 px
  letterWeight: 400 | 500 | 600 | 700;
  showKeyLabels: boolean;
  showSecondaryLabels: boolean;
}

export interface ToolbarButtonItem {
  id: 'emoji' | 'stickers' | 'gif' | 'clipboard' | 'translate' | 'settings' | 'themes' | 'one-handed' | 'floating' | 'text-edit' | 'search';
  label: string;
  enabled: boolean;
}

export interface LayoutConfig {
  scheme: LayoutScheme;
  keyShape: 'rounded' | 'squircle' | 'pill' | 'sharp';
  keyboardWidth: number; // 75 - 100 %
  keyboardPosition: 'bottom' | 'floating' | 'one-handed-left' | 'one-handed-right';
  numberRow: boolean;
  navigationControls: boolean;
  suggestionBarVisible: boolean;
  toolbarPosition: 'top' | 'bottom';
  keyColor: string;
  specialKeyColor: string;
  toolbarButtons: ToolbarButtonItem[];
}

export interface TypingConfig {
  autocorrect: boolean;
  predictiveTyping: boolean;
  nextWordPrediction: boolean;
  swipeTyping: boolean;
  emojiSuggestions: boolean;
  autoCapitalization: boolean;
  autoPunctuation: boolean;
  doubleSpacePeriod: boolean;
  longPressDelayMs: number;
  languages: ('en' | 'es' | 'fr' | 'de')[];
  activeLanguage: 'en' | 'es' | 'fr' | 'de';
  personalDictionary: string[];
  customShortcuts: Record<string, string>;
}

export interface AnimationConfig {
  keyCompression: number; // 0.88 - 0.98
  springStiffness: number; // 180 - 500
  rippleIntensity: number; // 0 - 100 %
  lightPropagation: boolean;
  panelTransitionMs: number; // 80 - 350 ms
  targetFps: 60 | 120;
  reducedMotion: boolean;
}

export interface PerformanceConfig {
  qualityMode: 'full' | 'balanced' | 'low-cost';
  bitmapCacheMb: number;
  debounceMs: number;
}

export interface PrivacyConfig {
  offlineOnly: boolean;
  excludePasswordsFromLearning: boolean;
  excludePasswordsFromClipboard: boolean;
  incognitoMode: boolean;
  clipboardMaxItems: number;
}

export interface KeyboardPreset {
  id: string;
  name: string;
  description: string;
  experience: ExperiencePresetId;
  isBuiltIn: boolean;
  isDarkSurface: boolean;
  glass: LiquidGlassConfig;
  background: Partial<BackgroundConfig>;
  layoutOverrides?: Partial<LayoutConfig>;
}

export interface ClipboardEntry {
  id: string;
  text: string;
  pinned: boolean;
  timestamp: number;
}

export interface SfntInspectionResult {
  fileName: string;
  fileSizeBytes: number;
  validSfnt: boolean;
  sfntFormat: 'TrueType' | 'OpenType CFF' | 'Unknown';
  numTables: number;
  numGlyphs: number;
  tables: Array<{ tag: string; length: number }>;
  names: {
    family: string;
    subfamily: string;
    fullName: string;
    version: string;
    copyright: string;
  };
  hasCbdtCblcEmoji: boolean;
  hasOutlineGlyphs: boolean;
  mappedCodepoints: number;
  hasAsciiLetters: boolean;
  sampleCodepointRanges: string[];
  error?: string;
}
