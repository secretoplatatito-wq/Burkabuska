package com.liquidglass.keyboard.ime

import android.content.ClipDescription
import android.content.ClipboardManager
import android.content.Context
import android.inputmethodservice.InputMethodService
import android.os.Build
import android.os.VibrationEffect
import android.os.Vibrator
import android.view.KeyEvent
import android.view.View
import android.view.inputmethod.EditorInfo
import android.view.inputmethod.InputMethodManager
import androidx.compose.runtime.mutableStateListOf
import androidx.compose.runtime.mutableStateOf
import androidx.compose.ui.platform.ComposeView
import androidx.lifecycle.Lifecycle
import androidx.lifecycle.LifecycleOwner
import androidx.lifecycle.LifecycleRegistry
import androidx.lifecycle.setViewTreeLifecycleOwner
import androidx.savedstate.SavedStateRegistry
import androidx.savedstate.SavedStateRegistryController
import androidx.savedstate.SavedStateRegistryOwner
import androidx.savedstate.setViewTreeSavedStateRegistryOwner
import com.liquidglass.keyboard.font.FontAndEmojiManager
import com.liquidglass.keyboard.model.BuiltInPresets
import com.liquidglass.keyboard.typing.SuggestionCandidate
import com.liquidglass.keyboard.typing.TypingEngine
import com.liquidglass.keyboard.ui.LiquidGlassKeyboardContent

class LiquidGlassImeService : InputMethodService(), LifecycleOwner, SavedStateRegistryOwner {

    private val lifecycleRegistry = LifecycleRegistry(this)
    private val savedStateController = SavedStateRegistryController.create(this)
    override val lifecycle: Lifecycle get() = lifecycleRegistry
    override val savedStateRegistry: SavedStateRegistry get() = savedStateController.savedStateRegistry

    private lateinit var fontManager: FontAndEmojiManager
    private val typingEngine = TypingEngine()

    private val currentPreset = mutableStateOf(BuiltInPresets.ALL.first())
    private val currentWord = mutableStateOf("")
    private val suggestions = mutableStateOf<List<SuggestionCandidate>>(emptyList())
    private val isPasswordActive = mutableStateOf(false)
    private val clipboardHistory = mutableStateListOf<String>()

    private var clipboardManager: ClipboardManager? = null
    private val clipListener = ClipboardManager.OnPrimaryClipChangedListener {
        if (isPasswordActive.value) return@OnPrimaryClipChangedListener
        val clip = clipboardManager?.primaryClip ?: return@OnPrimaryClipChangedListener
        if (clip.itemCount == 0) return@OnPrimaryClipChangedListener
        val desc = clip.description
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.TIRAMISU &&
            desc.extras?.getBoolean(ClipDescription.EXTRA_IS_SENSITIVE) == true
        ) {
            return@OnPrimaryClipChangedListener
        }
        val text = clip.getItemAt(0)?.coerceToText(this)?.toString()?.trim()
        if (!text.isNullOrEmpty() && !clipboardHistory.contains(text)) {
            clipboardHistory.add(0, text)
            if (clipboardHistory.size > 24) clipboardHistory.removeAt(clipboardHistory.lastIndex)
        }
    }

    private var prefs: android.content.SharedPreferences? = null
    private val prefListener = android.content.SharedPreferences.OnSharedPreferenceChangeListener { sp, key ->
        if (key == "active_preset_id") {
            val id = sp.getString("active_preset_id", null)
            val found = BuiltInPresets.ALL.find { it.id == id }
            if (found != null) currentPreset.value = found
        }
    }

    override fun onCreate() {
        super.onCreate()
        savedStateController.performRestore(null)
        lifecycleRegistry.handleLifecycleEvent(Lifecycle.Event.ON_CREATE)
        fontManager = FontAndEmojiManager(this)
        prefs = getSharedPreferences("liquid_glass_prefs", Context.MODE_PRIVATE).also { sp ->
            val savedId = sp.getString("active_preset_id", null)
            BuiltInPresets.ALL.find { it.id == savedId }?.let { currentPreset.value = it }
            sp.registerOnSharedPreferenceChangeListener(prefListener)
        }
        clipboardManager = getSystemService(Context.CLIPBOARD_SERVICE) as? ClipboardManager
        clipboardManager?.addPrimaryClipChangedListener(clipListener)
    }

    override fun onCreateInputView(): View {
        lifecycleRegistry.handleLifecycleEvent(Lifecycle.Event.ON_START)
        lifecycleRegistry.handleLifecycleEvent(Lifecycle.Event.ON_RESUME)
        window?.window?.decorView?.let { decor ->
            decor.setViewTreeLifecycleOwner(this)
            decor.setViewTreeSavedStateRegistryOwner(this)
        }
        val typeface = fontManager.buildKeyboardTypeface(useRepoEmojiFont = true)

        return ComposeView(this).apply {
            setViewTreeLifecycleOwner(this@LiquidGlassImeService)
            setViewTreeSavedStateRegistryOwner(this@LiquidGlassImeService)
            setContent {
                LiquidGlassKeyboardContent(
                    preset = currentPreset.value,
                    suggestions = suggestions.value,
                    clipboardHistory = clipboardHistory,
                    isPasswordMode = isPasswordActive.value,
                    emojiTypeface = typeface,
                    onCommitText = ::commitCharacter,
                    onBackspace = ::handleBackspace,
                    onEnter = ::handleEnter,
                    onSpace = ::handleSpace,
                    onSwitchKeyboard = ::switchToNextKeyboard,
                    onPickSuggestion = ::applySuggestion,
                    onPasteClipboard = { clip ->
                        currentInputConnection?.commitText(clip, 1)
                    }
                )
            }
        }
    }

    override fun onStartInputView(info: EditorInfo?, restarting: Boolean) {
        super.onStartInputView(info, restarting)
        isPasswordActive.value = typingEngine.isPasswordField(info)
        currentWord.value = ""
        refreshSuggestions()
    }

    override fun onDestroy() {
        prefs?.unregisterOnSharedPreferenceChangeListener(prefListener)
        clipboardManager?.removePrimaryClipChangedListener(clipListener)
        lifecycleRegistry.handleLifecycleEvent(Lifecycle.Event.ON_DESTROY)
        super.onDestroy()
    }

    private fun performHaptic() {
        val vibrator = getSystemService(Context.VIBRATOR_SERVICE) as? Vibrator ?: return
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.Q) {
            vibrator.vibrate(VibrationEffect.createPredefined(VibrationEffect.EFFECT_CLICK))
        }
    }

    private fun commitCharacter(ch: String) {
        performHaptic()
        currentInputConnection?.commitText(ch, 1)
        if (ch.length == 1 && ch[0].isLetter()) {
            currentWord.value += ch
        } else {
            currentWord.value = ""
        }
        refreshSuggestions()
    }

    private fun handleSpace() {
        performHaptic()
        val token = currentWord.value
        val expanded = typingEngine.expandShortcut(token)
        if (expanded != null && token.isNotEmpty()) {
            currentInputConnection?.deleteSurroundingText(token.length, 0)
            currentInputConnection?.commitText("$expanded ", 1)
        } else {
            typingEngine.learnWord(token, currentInputEditorInfo)
            currentInputConnection?.commitText(" ", 1)
        }
        currentWord.value = ""
        refreshSuggestions()
    }

    private fun handleBackspace() {
        performHaptic()
        val ic = currentInputConnection ?: return
        val selected = ic.getSelectedText(0)
        if (!selected.isNullOrEmpty()) {
            ic.commitText("", 1)
        } else {
            ic.deleteSurroundingText(1, 0)
        }
        if (currentWord.value.isNotEmpty()) {
            currentWord.value = currentWord.value.dropLast(1)
        }
        refreshSuggestions()
    }

    private fun handleEnter() {
        performHaptic()
        val ic = currentInputConnection ?: return
        val action = currentInputEditorInfo?.imeOptions?.and(EditorInfo.IME_MASK_ACTION)
            ?: EditorInfo.IME_ACTION_NONE
        if (action != EditorInfo.IME_ACTION_NONE && action != EditorInfo.IME_ACTION_UNSPECIFIED) {
            ic.performEditorAction(action)
        } else {
            ic.sendKeyEvent(KeyEvent(KeyEvent.ACTION_DOWN, KeyEvent.KEYCODE_ENTER))
            ic.sendKeyEvent(KeyEvent(KeyEvent.ACTION_UP, KeyEvent.KEYCODE_ENTER))
        }
        currentWord.value = ""
        refreshSuggestions()
    }

    private fun applySuggestion(candidate: SuggestionCandidate) {
        performHaptic()
        val ic = currentInputConnection ?: return
        if (currentWord.value.isNotEmpty()) {
            ic.deleteSurroundingText(currentWord.value.length, 0)
        }
        ic.commitText("${candidate.text} ", 1)
        typingEngine.learnWord(candidate.text, currentInputEditorInfo)
        currentWord.value = ""
        refreshSuggestions()
    }

    private fun switchToNextKeyboard() {
        val imm = getSystemService(Context.INPUT_METHOD_SERVICE) as? InputMethodManager
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.P) {
            switchToNextInputMethod(false)
        } else {
            imm?.showInputMethodPicker()
        }
    }

    private fun refreshSuggestions() {
        suggestions.value = typingEngine.suggest(
            currentWord = currentWord.value,
            editorInfo = currentInputEditorInfo,
            enablePredictions = true,
            enableAutocorrect = true
        )
    }
}
