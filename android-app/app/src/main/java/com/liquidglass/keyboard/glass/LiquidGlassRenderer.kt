package com.liquidglass.keyboard.glass

import android.graphics.RenderEffect
import android.graphics.RuntimeShader
import android.graphics.Shader
import android.os.Build
import androidx.annotation.RequiresApi
import com.liquidglass.keyboard.model.LiquidGlassParams
import com.liquidglass.keyboard.model.RenderQuality

/**
 * Hardware-accelerated Liquid Glass optical shader & RenderEffect engine.
 * - API 33+: AGSL RuntimeShader performing radial lens refraction, RGB chromatic dispersion, and specular Fresnel edge lighting.
 * - API 31+: RenderEffect background blur with layered Canvas highlights.
 * - Low-Cost / Midrange Fallback: Adaptive reduced-overdraw translucent glass layer.
 */
object LiquidGlassRenderer {

    private const val AGSL_LIQUID_GLASS_SHADER = """
        uniform shader content;
        uniform float2 resolution;
        uniform float refraction;
        uniform float chromaticAberration;
        uniform float edgeBrightness;
        uniform float highlightIntensity;

        half4 main(float2 coord) {
            float2 uv = coord / max(resolution, float2(1.0));
            float2 centered = uv - 0.5;
            float dist = length(centered);
            float2 dir = dist > 0.0001 ? centered / dist : float2(0.0);

            float lensCurve = pow(dist * 2.0, 2.0) * refraction * 0.018;
            float chroma = chromaticAberration * 0.006 * dist;

            float2 uvR = clamp(uv - dir * (lensCurve + chroma), 0.0, 1.0) * resolution;
            float2 uvG = clamp(uv - dir * lensCurve, 0.0, 1.0) * resolution;
            float2 uvB = clamp(uv - dir * (lensCurve - chroma), 0.0, 1.0) * resolution;

            half r = content.eval(uvR).r;
            half g = content.eval(uvG).g;
            half b = content.eval(uvB).b;
            half a = content.eval(uvG).a;

            float fresnel = smoothstep(0.32, 0.5, dist) * edgeBrightness * 0.28;
            float topSpecular = clamp(1.0 - uv.y * 2.2, 0.0, 1.0) * highlightIntensity * 0.18;

            half3 lit = half3(r, g, b) + half3(fresnel + topSpecular);
            return half4(clamp(lit, 0.0, 1.0), a);
        }
    """

    fun createPlatformRenderEffect(
        params: LiquidGlassParams,
        quality: RenderQuality,
        widthPx: Float,
        heightPx: Float
    ): RenderEffect? {
        if (Build.VERSION.SDK_INT < Build.VERSION_CODES.S) return null
        val scale = when (quality) {
            RenderQuality.FULL -> 1f
            RenderQuality.BALANCED -> 0.65f
            RenderQuality.LOW_COST -> return null
        }
        val blur = (params.blurIntensity * scale).coerceAtLeast(1f)
        val blurEffect = RenderEffect.createBlurEffect(blur, blur, Shader.TileMode.CLAMP)

        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.TIRAMISU && quality == RenderQuality.FULL) {
            return createAgslChromaticEffect(params, widthPx, heightPx, blurEffect)
        }
        return blurEffect
    }

    @RequiresApi(Build.VERSION_CODES.TIRAMISU)
    private fun createAgslChromaticEffect(
        params: LiquidGlassParams,
        widthPx: Float,
        heightPx: Float,
        inputEffect: RenderEffect
    ): RenderEffect {
        val shader = RuntimeShader(AGSL_LIQUID_GLASS_SHADER).apply {
            setFloatUniform("resolution", widthPx.coerceAtLeast(1f), heightPx.coerceAtLeast(1f))
            setFloatUniform("refraction", params.refractionIntensity)
            setFloatUniform("chromaticAberration", params.chromaticAberration)
            setFloatUniform("edgeBrightness", params.edgeBrightness)
            setFloatUniform("highlightIntensity", params.highlightIntensity)
        }
        val shaderEffect = RenderEffect.createRuntimeShaderEffect(shader, "content")
        return RenderEffect.createChainEffect(shaderEffect, inputEffect)
    }
}
