import type { BackgroundConfig, LiquidGlassConfig, PerformanceConfig } from '../types/keyboard';

export interface ComputedGlassStyles {
  effectiveBlurPx: number;
  containerBg: string;
  containerBorder: string;
  containerShadow: string;
  keyBg: string;
  specialKeyBg: string;
  keyBorder: string;
  keyShadowCss: string;
  keyTextColor: string;
  specularGradient: string;
  refractionScale: number;
  chromaticOffsetPx: number;
  chromaticAlpha: number;
  tintLayerCss: string;
  dimmingOverlayCss: string;
  filterString: string;
  isDarkSurface: boolean;
}

export function computeGlassStyles(
  glass: LiquidGlassConfig,
  bg: BackgroundConfig,
  perf: PerformanceConfig,
  isDarkSurface: boolean,
  keyColorHex: string,
  specialKeyColorHex: string
): ComputedGlassStyles {
  const qualityFactor =
    perf.qualityMode === 'full' ? 1 : perf.qualityMode === 'balanced' ? 0.65 : 0.25;

  const effectiveBlurPx = Math.round(glass.blurIntensity * qualityFactor * 10) / 10;

  // Luminance estimate for surface text contrast
  const surfaceBright = glass.surfaceBrightness / 100;
  const baseOpacity = Math.max(0.08, Math.min(0.95, (glass.backgroundOpacity / 100) * (1 - glass.glassTransparency / 220)));
  const keyAlpha = Math.max(0.14, Math.min(0.96, (bg.keyOpacity / 100) * (1 - glass.glassTransparency / 240)));

  const rgbFromHex = (hex: string): [number, number, number] => {
    const clean = hex.replace('#', '');
    if (clean.length !== 6) return isDarkSurface ? [28, 34, 48] : [255, 255, 255];
    return [
      parseInt(clean.slice(0, 2), 16),
      parseInt(clean.slice(2, 4), 16),
      parseInt(clean.slice(4, 6), 16),
    ];
  };

  const [kr, kg, kb] = rgbFromHex(isDarkSurface ? '#1e2636' : keyColorHex);
  const [sr, sg, sb] = rgbFromHex(isDarkSurface ? '#2b364d' : specialKeyColorHex);

  const containerRgb = isDarkSurface ? '16, 20, 30' : '244, 247, 252';
  const containerBg = `rgba(${containerRgb}, ${baseOpacity.toFixed(3)})`;

  const edgeAlpha = (glass.edgeBrightness / 100) * 0.72;
  const edgeRgb = isDarkSurface ? '205, 224, 255' : '255, 255, 255';
  const containerBorder = `1px solid rgba(${edgeRgb}, ${edgeAlpha.toFixed(3)})`;

  const shadowAlpha = (glass.shadowIntensity / 100) * 0.42;
  const containerShadow = `0 22px 48px -12px rgba(8, 15, 32, ${shadowAlpha.toFixed(3)}), inset 0 1px 0 rgba(255,255,255, ${(edgeAlpha * 0.9).toFixed(3)})`;

  const keyBg = `rgba(${kr}, ${kg}, ${kb}, ${keyAlpha.toFixed(3)})`;
  const specialKeyBg = `rgba(${sr}, ${sg}, ${sb}, ${Math.min(0.95, keyAlpha + 0.08).toFixed(3)})`;

  const keyEdgeAlpha = Math.min(0.88, (glass.edgeBrightness / 100) * 0.78);
  const keyBorder = `1px solid rgba(${edgeRgb}, ${keyEdgeAlpha.toFixed(3)})`;

  const depthPx = Math.round((glass.keyDepth / 100) * 4);
  const keyShadowAlpha = (glass.keyShadow / 100) * 0.28;
  const highlightAlpha = (glass.highlightIntensity / 100) * 0.75;
  const keyShadowCss = [
    `0 ${depthPx + 2}px ${Math.round((glass.keyShadow / 100) * 14 + 3)}px rgba(10, 18, 35, ${keyShadowAlpha.toFixed(3)})`,
    `0 1px 0 rgba(10, 18, 35, ${(keyShadowAlpha * 0.6).toFixed(3)})`,
    `inset 0 1px 1px rgba(255, 255, 255, ${highlightAlpha.toFixed(3)})`,
    `inset 0 -1px 2px rgba(15, 23, 42, ${(glass.glassThickness / 100 * 0.14).toFixed(3)})`,
  ].join(', ');

  const reflAlpha = (glass.reflectionIntensity / 100) * 0.48;
  const specularGradient = `linear-gradient(155deg, rgba(255,255,255,${reflAlpha.toFixed(3)}) 0%, rgba(255,255,255,${(reflAlpha * 0.18).toFixed(3)}) 45%, rgba(255,255,255,0) 75%)`;

  const refractionScale =
    perf.qualityMode === 'low-cost' ? 0 : Math.round((glass.refractionIntensity / 100) * 14);
  const chromaticOffsetPx =
    perf.qualityMode === 'low-cost'
      ? 0
      : Math.round(((glass.chromaticAberration * 0.55 + glass.rgbSeparation * 0.45) / 100) * 3.5 * 10) / 10;
  const chromaticAlpha =
    perf.qualityMode === 'low-cost'
      ? 0
      : Math.min(0.65, ((glass.chromaticAberration + glass.colorDispersion) / 200) * 0.55);

  const tintAlpha = (glass.tintIntensity / 100) * 0.34;
  const tintLayerCss = `hsla(${glass.hue}, ${Math.min(100, glass.saturation)}%, ${isDarkSurface ? 32 : 76}%, ${tintAlpha.toFixed(3)})`;
  const dimmingOverlayCss = `rgba(6, 10, 20, ${((glass.backgroundDimming + bg.dimming) / 180).toFixed(3)})`;

  const tempShift = glass.temperature * 0.25;
  const filterString = [
    `brightness(${surfaceBright.toFixed(2)})`,
    `saturate(${(glass.saturation / 100).toFixed(2)})`,
    tempShift !== 0 ? `sepia(${Math.abs(tempShift / 100).toFixed(2)})` : '',
  ]
    .filter(Boolean)
    .join(' ');

  const keyTextColor = isDarkSurface ? '#f8fafc' : '#0f172a';

  return {
    effectiveBlurPx,
    containerBg,
    containerBorder,
    containerShadow,
    keyBg,
    specialKeyBg,
    keyBorder,
    keyShadowCss,
    keyTextColor,
    specularGradient,
    refractionScale,
    chromaticOffsetPx,
    chromaticAlpha,
    tintLayerCss,
    dimmingOverlayCss,
    filterString,
    isDarkSurface,
  };
}
