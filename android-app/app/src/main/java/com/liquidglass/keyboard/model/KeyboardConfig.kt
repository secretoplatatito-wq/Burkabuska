package com.liquidglass.keyboard.model

import androidx.compose.runtime.Immutable

enum class ExperiencePreset { GBOARD, SWIFTKEY, IOS }
enum class LayoutScheme { QWERTY, QWERTZ, AZERTY }
enum class RenderQuality { FULL, BALANCED, LOW_COST }

@Immutable
data class LiquidGlassParams(
    val blurIntensity: Float = 20f,
    val backgroundOpacity: Float = 0.44f,
    val glassTransparency: Float = 0.62f,
    val glassThickness: Float = 0.58f,
    val refractionIntensity: Float = 0.48f,
    val reflectionIntensity: Float = 0.64f,
    val edgeBrightness: Float = 0.76f,
    val highlightIntensity: Float = 0.68f,
    val surfaceSmoothness: Float = 0.84f,
    val shadowIntensity: Float = 0.42f,
    val backgroundDimming: Float = 0.18f,
    val chromaticAberration: Float = 0.28f,
    val rgbSeparation: Float = 0.22f,
    val colorDispersion: Float = 0.24f,
    val tintIntensity: Float = 0.18f,
    val hue: Float = 210f,
    val saturation: Float = 1.12f,
    val temperature: Float = -6f,
    val colorBalance: Float = 0f,
    val keyCornerRadiusDp: Float = 12f,
    val keySpacingDp: Float = 6f,
    val keyHeightDp: Float = 46f,
    val keyboardCornerRadiusDp: Float = 24f,
    val keyShadow: Float = 0.38f,
    val keyDepth: Float = 0.52f,
    val surfaceBrightness: Float = 1.04f,
    val backgroundBrightness: Float = 1.0f
)

@Immutable
data class BackgroundParams(
    val imageUri: String? = null,
    val stickerUri: String? = null,
    val scale: Float = 1.05f,
    val posX: Float = 0.5f,
    val posY: Float = 0.5f,
    val blurPx: Float = 4f,
    val opacity: Float = 0.92f,
    val keyOpacity: Float = 0.74f,
    val brightness: Float = 1.0f,
    val saturation: Float = 1.05f,
    val contrast: Float = 1.0f,
    val dimming: Float = 0.14f,
    val stickerScale: Float = 0.88f,
    val stickerAlpha: Float = 0.78f
)

@Immutable
data class KeyboardPresetModel(
    val id: String,
    val name: String,
    val experience: ExperiencePreset,
    val isDarkSurface: Boolean,
    val glass: LiquidGlassParams
)

object BuiltInPresets {
    val ALL: List<KeyboardPresetModel> = listOf(
        KeyboardPresetModel("pure-liquid-glass", "Pure Liquid Glass", ExperiencePreset.IOS, false, LiquidGlassParams()),
        KeyboardPresetModel("frosted-glass", "Frosted Glass", ExperiencePreset.GBOARD, false, LiquidGlassParams(blurIntensity = 32f, backgroundOpacity = 0.64f, glassTransparency = 0.46f, refractionIntensity = 0.24f, chromaticAberration = 0.10f)),
        KeyboardPresetModel("clear-crystal", "Clear Crystal", ExperiencePreset.IOS, false, LiquidGlassParams(blurIntensity = 8f, backgroundOpacity = 0.20f, glassTransparency = 0.86f, refractionIntensity = 0.82f, chromaticAberration = 0.64f, rgbSeparation = 0.54f)),
        KeyboardPresetModel("dark-liquid-glass", "Dark Liquid Glass", ExperiencePreset.SWIFTKEY, true, LiquidGlassParams(blurIntensity = 24f, backgroundOpacity = 0.58f, backgroundDimming = 0.34f, surfaceBrightness = 0.82f)),
        KeyboardPresetModel("light-liquid-glass", "Light Liquid Glass", ExperiencePreset.IOS, false, LiquidGlassParams(blurIntensity = 18f, backgroundOpacity = 0.56f, hue = 38f, temperature = 14f, surfaceBrightness = 1.18f)),
        KeyboardPresetModel("ios-inspired", "iOS Inspired", ExperiencePreset.IOS, false, LiquidGlassParams(blurIntensity = 26f, keyCornerRadiusDp = 10f, keyHeightDp = 45f)),
        KeyboardPresetModel("gboard-inspired", "Gboard Inspired", ExperiencePreset.GBOARD, false, LiquidGlassParams(blurIntensity = 16f, backgroundOpacity = 0.60f, keyCornerRadiusDp = 11f, keyHeightDp = 47f)),
        KeyboardPresetModel("swiftkey-inspired", "SwiftKey Inspired", ExperiencePreset.SWIFTKEY, true, LiquidGlassParams(blurIntensity = 20f, backgroundOpacity = 0.66f, keyCornerRadiusDp = 9f, surfaceBrightness = 0.88f)),
        KeyboardPresetModel("monochrome-oled", "Monochrome OLED", ExperiencePreset.SWIFTKEY, true, LiquidGlassParams(blurIntensity = 6f, backgroundOpacity = 0.86f, backgroundDimming = 0.78f, chromaticAberration = 0f, saturation = 0f)),
        KeyboardPresetModel("custom", "Custom", ExperiencePreset.GBOARD, false, LiquidGlassParams())
    )
}
