package com.liquidglass.keyboard.typing

import org.junit.Assert.assertEquals
import org.junit.Assert.assertTrue
import org.junit.Test

class TypingEngineTest {
    @Test
    fun expandsShortcutsCorrectly() {
        val engine = TypingEngine()
        assertEquals("On my way!", engine.expandShortcut("omw"))
        assertEquals("Liquid Glass Keyboard", engine.expandShortcut("LGK"))
    }

    @Test
    fun suggestsWordsAndAutocorrect() {
        val engine = TypingEngine()
        val res = engine.suggest(
            currentWord = "liq",
            editorInfo = null,
            enablePredictions = true,
            enableAutocorrect = true
        )
        assertTrue(res.any { it.text == "liquid" })
    }
}
