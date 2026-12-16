package com.liquidglass.keyboard.typing

import android.view.inputmethod.EditorInfo
import kotlin.math.abs
import kotlin.math.min

data class SuggestionCandidate(
    val text: String,
    val isCorrection: Boolean = false,
    val isEmoji: Boolean = false
)

class TypingEngine {

    private val dictionary = listOf(
        "the", "that", "this", "thanks", "hello", "liquid", "glass", "keyboard",
        "android", "compose", "kotlin", "custom", "crystal", "smooth", "swipe",
        "studio", "privacy", "preset", "refraction", "reflection", "emoji", "font"
    )

    private val emojiMap = mapOf(
        "fire" to "🔥",
        "heart" to "❤️",
        "love" to "😍",
        "happy" to "😊",
        "cool" to "😎",
        "glass" to "💎",
        "coffee" to "☕",
        "rocket" to "🚀"
    )

    private val personalWords = linkedSetOf<String>()
    private val shortcuts = mutableMapOf(
        "omw" to "On my way!",
        "brb" to "Be right back",
        "lgk" to "Liquid Glass Keyboard"
    )

    fun isPasswordField(editorInfo: EditorInfo?): Boolean {
        val inputType = editorInfo?.inputType ?: return false
        val variation = inputType and EditorInfo.TYPE_MASK_VARIATION
        val cls = inputType and EditorInfo.TYPE_MASK_CLASS
        return (cls == EditorInfo.TYPE_CLASS_TEXT && (
            variation == EditorInfo.TYPE_TEXT_VARIATION_PASSWORD ||
            variation == EditorInfo.TYPE_TEXT_VARIATION_WEB_PASSWORD ||
            variation == EditorInfo.TYPE_TEXT_VARIATION_VISIBLE_PASSWORD
        )) || (cls == EditorInfo.TYPE_CLASS_NUMBER &&
            variation == EditorInfo.TYPE_NUMBER_VARIATION_PASSWORD)
    }

    fun learnWord(word: String, editorInfo: EditorInfo?) {
        if (isPasswordField(editorInfo)) return
        if (word.length in 2..28 && word.all { it.isLetter() }) {
            personalWords.add(word)
        }
    }

    fun expandShortcut(token: String): String? = shortcuts[token.lowercase()]

    fun suggest(
        currentWord: String,
        editorInfo: EditorInfo?,
        enablePredictions: Boolean,
        enableAutocorrect: Boolean
    ): List<SuggestionCandidate> {
        if (!enablePredictions || isPasswordField(editorInfo)) return emptyList()
        val lower = currentWord.lowercase()
        if (lower.isEmpty()) {
            return listOf(
                SuggestionCandidate("Hello"),
                SuggestionCandidate("Thanks"),
                SuggestionCandidate("Liquid")
            )
        }

        val out = mutableListOf<SuggestionCandidate>()
        emojiMap[lower]?.let { out += SuggestionCandidate(it, isEmoji = true) }
        shortcuts[lower]?.let { out += SuggestionCandidate(it) }

        val pool = personalWords + dictionary
        pool.filter { it.startsWith(lower, ignoreCase = true) }
            .take(3)
            .forEach { word ->
                if (out.none { it.text.equals(word, ignoreCase = true) }) {
                    out += SuggestionCandidate(word)
                }
            }

        if (enableAutocorrect && out.size < 3 && lower.length >= 2) {
            pool.map { it to editDistance(lower, it.lowercase()) }
                .filter { it.second in 1..2 }
                .sortedBy { it.second }
                .take(3 - out.size)
                .forEach { (word, _) ->
                    out += SuggestionCandidate(word, isCorrection = true)
                }
        }
        return out.take(4)
    }

    private fun editDistance(a: String, b: String): Int {
        if (abs(a.length - b.length) > 3) return 4
        val dp = IntArray(b.length + 1) { it }
        for (i in 1..a.length) {
            var prev = dp[0]
            dp[0] = i
            for (j in 1..b.length) {
                val tmp = dp[j]
                dp[j] = if (a[i - 1] == b[j - 1]) prev else 1 + min(prev, min(dp[j], dp[j - 1]))
                prev = tmp
            }
        }
        return dp[b.length]
    }
}
