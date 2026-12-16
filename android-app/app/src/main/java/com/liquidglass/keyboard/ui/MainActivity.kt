package com.liquidglass.keyboard.ui

import android.content.Intent
import android.os.Bundle
import android.provider.Settings
import android.view.inputmethod.InputMethodManager
import androidx.activity.ComponentActivity
import androidx.activity.compose.setContent
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.verticalScroll
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Modifier
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.unit.dp
import com.liquidglass.keyboard.font.FontAndEmojiManager
import com.liquidglass.keyboard.model.BuiltInPresets

class MainActivity : ComponentActivity() {
    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        val fontManager = FontAndEmojiManager(this)
        val emojiBytes = assets.open(FontAndEmojiManager.REPO_EMOJI_FONT_ASSET).readBytes()
        val fontMeta = fontManager.inspectSfntBytes(emojiBytes)

        setContent {
            MaterialTheme {
                Surface(modifier = Modifier.fillMaxSize()) {
                    val context = LocalContext.current
                    var selectedPreset by remember { mutableStateOf(BuiltInPresets.ALL.first()) }
                    var testInput by remember { mutableStateOf("") }

                    Column(
                        modifier = Modifier
                            .fillMaxSize()
                            .verticalScroll(rememberScrollState())
                            .padding(20.dp),
                        verticalArrangement = Arrangement.spacedBy(16.dp)
                    ) {
                        Text("Liquid Glass Keyboard", style = MaterialTheme.typography.headlineMedium)
                        Text("Native Android IME + Jetpack Compose Studio")

                        Row(horizontalArrangement = Arrangement.spacedBy(12.dp)) {
                            Button(onClick = {
                                context.startActivity(Intent(Settings.ACTION_INPUT_METHOD_SETTINGS))
                            }) {
                                Text("Enable Keyboard")
                            }
                            OutlinedButton(onClick = {
                                val imm = context.getSystemService(INPUT_METHOD_SERVICE) as InputMethodManager
                                imm.showInputMethodPicker()
                            }) {
                                Text("Select Default Keyboard")
                            }
                        }

                        OutlinedTextField(
                            value = testInput,
                            onValueChange = { testInput = it },
                            label = { Text("Test Liquid Glass Keyboard here") },
                            modifier = Modifier.fillMaxWidth()
                        )

                        Text("Loaded Emoji Font: ${fontMeta.familyName} (${fontMeta.numGlyphs} glyphs, CBDT=${fontMeta.hasCbdtCblcEmoji})")
                        Text("Active Preset: ${selectedPreset.name}")

                        BuiltInPresets.ALL.forEach { preset ->
                            FilterChip(
                                selected = selectedPreset.id == preset.id,
                                onClick = { selectedPreset = preset },
                                label = { Text(preset.name) }
                            )
                        }
                    }
                }
            }
        }
    }
}
