package com.liquidglass.keyboard.ui

import android.content.Context
import android.content.Intent
import android.os.Bundle
import android.provider.Settings
import android.view.inputmethod.InputMethodManager
import androidx.activity.ComponentActivity
import androidx.activity.compose.setContent
import androidx.compose.foundation.horizontalScroll
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.verticalScroll
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Modifier
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.unit.dp
import com.liquidglass.keyboard.font.FontAndEmojiManager
import com.liquidglass.keyboard.font.SfntMetadata
import com.liquidglass.keyboard.model.BuiltInPresets
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.withContext

class MainActivity : ComponentActivity() {
    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        val prefs = getSharedPreferences("liquid_glass_prefs", Context.MODE_PRIVATE)
        val initialPresetId = prefs.getString("active_preset_id", BuiltInPresets.ALL.first().id)

        setContent {
            MaterialTheme {
                Surface(modifier = Modifier.fillMaxSize()) {
                    val context = LocalContext.current
                    var selectedPreset by remember {
                        mutableStateOf(
                            BuiltInPresets.ALL.find { it.id == initialPresetId }
                                ?: BuiltInPresets.ALL.first()
                        )
                    }
                    var testInput by remember { mutableStateOf("") }
                    var fontMeta by remember { mutableStateOf<SfntMetadata?>(null) }

                    LaunchedEffect(Unit) {
                        fontMeta = withContext(Dispatchers.IO) {
                            val manager = FontAndEmojiManager(context)
                            context.assets.open(FontAndEmojiManager.REPO_EMOJI_FONT_ASSET).use { stream ->
                                manager.inspectSfntBytes(stream.readBytes())
                            }
                        }
                    }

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
                                val imm = context.getSystemService(Context.INPUT_METHOD_SERVICE) as InputMethodManager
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

                        val meta = fontMeta
                        Text(
                            if (meta != null)
                                "Loaded Emoji Font: ${meta.familyName} (${meta.numGlyphs} glyphs, CBDT=${meta.hasCbdtCblcEmoji})"
                            else
                                "Inspecting DroidSansChinese.ttf..."
                        )
                        Text("Active Preset: ${selectedPreset.name}")

                        Row(
                            modifier = Modifier
                                .fillMaxWidth()
                                .horizontalScroll(rememberScrollState()),
                            horizontalArrangement = Arrangement.spacedBy(8.dp)
                        ) {
                            BuiltInPresets.ALL.forEach { preset ->
                                FilterChip(
                                    selected = selectedPreset.id == preset.id,
                                    onClick = {
                                        selectedPreset = preset
                                        prefs.edit().putString("active_preset_id", preset.id).apply()
                                    },
                                    label = { Text(preset.name) }
                                )
                            }
                        }
                    }
                }
            }
        }
    }
}
