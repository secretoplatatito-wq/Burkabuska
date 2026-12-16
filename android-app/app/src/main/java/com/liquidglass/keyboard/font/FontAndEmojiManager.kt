package com.liquidglass.keyboard.font

import android.content.Context
import android.graphics.Typeface
import android.graphics.fonts.Font
import android.graphics.fonts.FontFamily
import android.os.Build
import java.io.File
import java.io.InputStream
import java.nio.ByteBuffer
import java.nio.ByteOrder
import java.util.zip.ZipInputStream

data class SfntMetadata(
    val valid: Boolean,
    val format: String,
    val numTables: Int,
    val numGlyphs: Int,
    val familyName: String,
    val version: String,
    val hasCbdtCblcEmoji: Boolean,
    val hasOutlineGlyphs: Boolean,
    val tableTags: List<String>
)

/**
 * Inspects TTF/OTF SFNT binary headers, validates font tables, extracts TTF assets from HWT themes,
 * and constructs an Android Typeface fallback chain preserving Latin/Unicode text legibility
 * while rendering emoji glyphs via the supplied DroidSansChinese.ttf (Apple MFFM Color Emoji).
 */
class FontAndEmojiManager(private val context: Context) {

    companion object {
        const val REPO_EMOJI_FONT_ASSET = "fonts/DroidSansChinese.ttf"
    }

    fun inspectSfntBytes(bytes: ByteArray): SfntMetadata {
        if (bytes.size < 12) {
            return SfntMetadata(false, "Unknown", 0, 0, "", "", false, false, emptyList())
        }
        val buf = ByteBuffer.wrap(bytes).order(ByteOrder.BIG_ENDIAN)
        val version = buf.getInt(0)
        val format = when (version) {
            0x00010000, 0x74727565 -> "TrueType"
            0x4F54544F -> "OpenType CFF"
            else -> return SfntMetadata(false, "Unsupported", 0, 0, "", "", false, false, emptyList())
        }
        val numTables = buf.getShort(4).toInt() and 0xFFFF
        if (12 + numTables * 16 > bytes.size) {
            return SfntMetadata(false, format, 0, 0, "", "", false, false, emptyList())
        }

        val tags = mutableListOf<String>()
        var maxpOffset = -1
        var nameOffset = -1
        for (i in 0 until numTables) {
            val rec = 12 + i * 16
            val tag = String(bytes, rec, 4, Charsets.US_ASCII)
            val offset = buf.getInt(rec + 8)
            tags += tag
            if (tag == "maxp") maxpOffset = offset
            if (tag == "name") nameOffset = offset
        }

        val numGlyphs = if (maxpOffset >= 0 && maxpOffset + 6 <= bytes.size) {
            buf.getShort(maxpOffset + 4).toInt() and 0xFFFF
        } else 0

        var familyName = ""
        var fontVersion = ""
        if (nameOffset >= 0 && nameOffset + 6 <= bytes.size) {
            val count = buf.getShort(nameOffset + 2).toInt() and 0xFFFF
            val strOff = buf.getShort(nameOffset + 4).toInt() and 0xFFFF
            for (i in 0 until count) {
                val rec = nameOffset + 6 + i * 12
                if (rec + 12 > bytes.size) break
                val pid = buf.getShort(rec).toInt() and 0xFFFF
                val nid = buf.getShort(rec + 6).toInt() and 0xFFFF
                val len = buf.getShort(rec + 8).toInt() and 0xFFFF
                val off = buf.getShort(rec + 10).toInt() and 0xFFFF
                val start = nameOffset + strOff + off
                if (start + len <= bytes.size) {
                    val text = if (pid == 3 || pid == 0) {
                        String(bytes, start, len, Charsets.UTF_16BE)
                    } else {
                        String(bytes, start, len, Charsets.ISO_8859_1)
                    }
                    if (nid == 1 && familyName.isEmpty()) familyName = text
                    if (nid == 5 && fontVersion.isEmpty()) fontVersion = text
                }
            }
        }

        return SfntMetadata(
            valid = true,
            format = format,
            numTables = numTables,
            numGlyphs = numGlyphs,
            familyName = familyName,
            version = fontVersion,
            hasCbdtCblcEmoji = "CBDT" in tags && "CBLC" in tags,
            hasOutlineGlyphs = "glyf" in tags || "CFF " in tags || "CFF2" in tags,
            tableTags = tags
        )
    }

    /**
     * Extracts the real TTF/OTF asset inside a Huawei .hwt archive without ever renaming invalid files.
     */
    fun extractValidatedFontFromHwt(hwtStream: InputStream, destDir: File): Pair<File, SfntMetadata>? {
        ZipInputStream(hwtStream).use { zip ->
            var entry = zip.nextEntry
            while (entry != null) {
                val name = entry.name.lowercase()
                if (!entry.isDirectory && (name.endsWith(".ttf") || name.endsWith(".otf"))) {
                    val bytes = zip.readBytes()
                    val meta = inspectSfntBytes(bytes)
                    if (meta.valid) {
                        destDir.mkdirs()
                        val outFile = File(destDir, File(entry.name).name)
                        outFile.writeBytes(bytes)
                        return outFile to meta
                    }
                }
                entry = zip.nextEntry
            }
        }
        return null
    }

    /**
     * Builds a composite Typeface:
     * 1. Primary text font (User-selected or SansSerif) for Latin/punctuation/CJK text
     * 2. DroidSansChinese.ttf (CBDT/CBLC color bitmap emoji) as explicit emoji fallback
     * 3. Android system fallback automatically preserves any remaining Unicode characters
     */
    fun buildKeyboardTypeface(useRepoEmojiFont: Boolean, customTextFontFile: File? = null): Typeface {
        val primary = if (customTextFontFile != null && customTextFontFile.exists()) {
            Typeface.createFromFile(customTextFontFile)
        } else {
            Typeface.SANS_SERIF
        }

        if (!useRepoEmojiFont || Build.VERSION.SDK_INT < Build.VERSION_CODES.Q) {
            return primary
        }

        return try {
            val emojiFamily = FontFamily.Builder(
                Font.Builder(context.assets, REPO_EMOJI_FONT_ASSET).build()
            ).build()
            Typeface.CustomFallbackBuilder(
                FontFamily.Builder(
                    Font.Builder(
                        customTextFontFile ?: return Typeface.Builder(context.assets, REPO_EMOJI_FONT_ASSET)
                            .setFallback("sans-serif")
                            .build()
                    ).build()
                ).build()
            ).addCustomFallback(emojiFamily)
                .setSystemFallback("sans-serif")
                .build()
        } catch (_: Throwable) {
            primary
        }
    }
}
