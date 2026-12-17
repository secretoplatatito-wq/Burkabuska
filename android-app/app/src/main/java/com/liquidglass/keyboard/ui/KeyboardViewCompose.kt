package com.liquidglass.keyboard.ui

import android.graphics.Typeface
import androidx.compose.animation.core.Spring
import androidx.compose.animation.core.animateFloatAsState
import androidx.compose.animation.core.spring
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.interaction.MutableInteractionSource
import androidx.compose.foundation.interaction.collectIsPressedAsState
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.Text
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.draw.scale
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.text.font.FontFamily
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.font.Typeface as ComposeTypeface
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.liquidglass.keyboard.model.KeyboardPresetModel
import com.liquidglass.keyboard.typing.SuggestionCandidate

@Composable
fun LiquidGlassKeyboardContent(
    preset: KeyboardPresetModel,
    suggestions: List<SuggestionCandidate>,
    clipboardHistory: List<String>,
    isPasswordMode: Boolean,
    emojiTypeface: Typeface,
    onCommitText: (String) -> Unit,
    onBackspace: () -> Unit,
    onEnter: () -> Unit,
    onSpace: () -> Unit,
    onSwitchKeyboard: () -> Unit,
    onPickSuggestion: (SuggestionCandidate) -> Unit,
    onPasteClipboard: (String) -> Unit
) {
    var shifted by remember { mutableStateOf(false) }
    var showSymbols by remember { mutableStateOf(false) }
    var showEmoji by remember { mutableStateOf(false) }
    var showClipboard by remember { mutableStateOf(false) }

    val glass = preset.glass
    val isDark = preset.isDarkSurface
    val surfaceColor = if (isDark) Color(0xFF101521).copy(alpha = glass.backgroundOpacity)
    else Color(0xFFF3F7FD).copy(alpha = glass.backgroundOpacity)
    val keyColor = if (isDark) Color(0xFF1F293D).copy(alpha = 0.72f)
    else Color.White.copy(alpha = 0.76f)
    val textColor = if (isDark) Color(0xFFF8FAFC) else Color(0xFF0F172A)
    val edgeColor = Color.White.copy(alpha = glass.edgeBrightness * 0.65f)
    val emojiFamily = remember(emojiTypeface) { FontFamily(ComposeTypeface(emojiTypeface)) }

    Column(
        modifier = Modifier
            .fillMaxWidth()
            .clip(RoundedCornerShape(topStart = glass.keyboardCornerRadiusDp.dp, topEnd = glass.keyboardCornerRadiusDp.dp))
            .background(surfaceColor)
            .border(1.dp, edgeColor, RoundedCornerShape(topStart = glass.keyboardCornerRadiusDp.dp, topEnd = glass.keyboardCornerRadiusDp.dp))
            .padding(horizontal = 6.dp, vertical = 8.dp),
        verticalArrangement = Arrangement.spacedBy(glass.keySpacingDp.dp)
    ) {
        // Suggestion & toolbar strip
        Row(
            modifier = Modifier
                .fillMaxWidth()
                .height(38.dp)
                .padding(horizontal = 4.dp),
            verticalAlignment = Alignment.CenterVertically,
            horizontalArrangement = Arrangement.spacedBy(6.dp)
        ) {
            Text(
                text = "😀",
                fontFamily = emojiFamily,
                modifier = Modifier
                    .clip(RoundedCornerShape(8.dp))
                    .clickable { showEmoji = !showEmoji; showClipboard = false }
                    .padding(horizontal = 8.dp, vertical = 4.dp)
            )
            Text(
                text = "📋",
                fontFamily = emojiFamily,
                modifier = Modifier
                    .clip(RoundedCornerShape(8.dp))
                    .clickable { showClipboard = !showClipboard; showEmoji = false }
                    .padding(horizontal = 8.dp, vertical = 4.dp)
            )
            if (isPasswordMode) {
                Text(
                    text = "Password protection active",
                    fontSize = 12.sp,
                    color = textColor.copy(alpha = 0.7f),
                    modifier = Modifier.weight(1f)
                )
            } else {
                suggestions.forEach { cand ->
                    Box(
                        modifier = Modifier
                            .weight(1f)
                            .clip(RoundedCornerShape(8.dp))
                            .background(keyColor.copy(alpha = 0.45f))
                            .clickable { onPickSuggestion(cand) }
                            .padding(vertical = 6.dp),
                        contentAlignment = Alignment.Center
                    ) {
                        Text(
                            text = cand.text,
                            fontFamily = if (cand.isEmoji) emojiFamily else FontFamily.SansSerif,
                            fontSize = 13.sp,
                            fontWeight = FontWeight.Medium,
                            color = textColor,
                            maxLines = 1
                        )
                    }
                }
            }
        }

        if (showEmoji) {
            val emojis = listOf("😀", "😂", "🥹", "😍", "😎", "🔥", "✨", "💎", "❤️", "🩵", "👍", "🙏", "👋", "☕", "🚀", "✅")
            Row(
                modifier = Modifier
                    .fillMaxWidth()
                    .padding(vertical = 8.dp),
                horizontalArrangement = Arrangement.SpaceEvenly
            ) {
                emojis.take(8).forEach { e ->
                    Text(
                        text = e,
                        fontFamily = emojiFamily,
                        fontSize = 24.sp,
                        modifier = Modifier.clickable { onCommitText(e) }.padding(6.dp)
                    )
                }
            }
        } else if (showClipboard) {
            Column(modifier = Modifier.fillMaxWidth().padding(4.dp)) {
                if (clipboardHistory.isEmpty()) {
                    Text("Clipboard empty", color = textColor.copy(alpha = 0.65f), fontSize = 13.sp)
                } else {
                    clipboardHistory.take(4).forEach { item ->
                        Text(
                            text = item,
                            color = textColor,
                            fontSize = 13.sp,
                            maxLines = 1,
                            modifier = Modifier
                                .fillMaxWidth()
                                .clip(RoundedCornerShape(8.dp))
                                .clickable { onPasteClipboard(item); showClipboard = false }
                                .padding(8.dp)
                        )
                    }
                }
            }
        } else {
            val rows = if (showSymbols) {
                listOf(
                    listOf("1", "2", "3", "4", "5", "6", "7", "8", "9", "0"),
                    listOf("@", "#", "$", "_", "&", "-", "+", "(", ")", "/"),
                    listOf("*", "\"", "'", ":", ";", "!", "?")
                )
            } else {
                listOf(
                    listOf("q", "w", "e", "r", "t", "y", "u", "i", "o", "p"),
                    listOf("a", "s", "d", "f", "g", "h", "j", "k", "l"),
                    listOf("z", "x", "c", "v", "b", "n", "m")
                )
            }

            rows.forEachIndexed { idx, row ->
                Row(
                    modifier = Modifier.fillMaxWidth(),
                    horizontalArrangement = Arrangement.spacedBy(glass.keySpacingDp.dp)
                ) {
                    if (idx == 2) {
                        GlassKeyButton(
                            label = if (shifted) "⬆" else "⇧",
                            weight = 1.4f,
                            keyHeightDp = glass.keyHeightDp,
                            cornerDp = glass.keyCornerRadiusDp,
                            keyBg = keyColor,
                            edgeColor = edgeColor,
                            textColor = textColor,
                            onClick = { shifted = !shifted }
                        )
                    }
                    row.forEach { key ->
                        val out = if (shifted && !showSymbols) key.uppercase() else key
                        GlassKeyButton(
                            label = out,
                            weight = 1f,
                            keyHeightDp = glass.keyHeightDp,
                            cornerDp = glass.keyCornerRadiusDp,
                            keyBg = keyColor,
                            edgeColor = edgeColor,
                            textColor = textColor,
                            onClick = {
                                onCommitText(out)
                                if (shifted) shifted = false
                            }
                        )
                    }
                    if (idx == 2) {
                        GlassKeyButton(
                            label = "⌫",
                            weight = 1.4f,
                            keyHeightDp = glass.keyHeightDp,
                            cornerDp = glass.keyCornerRadiusDp,
                            keyBg = keyColor,
                            edgeColor = edgeColor,
                            textColor = textColor,
                            onClick = onBackspace
                        )
                    }
                }
            }

            Row(
                modifier = Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.spacedBy(glass.keySpacingDp.dp)
            ) {
                GlassKeyButton(
                    label = if (showSymbols) "ABC" else "?123",
                    weight = 1.4f,
                    keyHeightDp = glass.keyHeightDp,
                    cornerDp = glass.keyCornerRadiusDp,
                    keyBg = keyColor,
                    edgeColor = edgeColor,
                    textColor = textColor,
                    onClick = { showSymbols = !showSymbols }
                )
                GlassKeyButton(
                    label = "🌐",
                    weight = 1f,
                    keyHeightDp = glass.keyHeightDp,
                    cornerDp = glass.keyCornerRadiusDp,
                    keyBg = keyColor,
                    edgeColor = edgeColor,
                    textColor = textColor,
                    fontFamily = emojiFamily,
                    onClick = onSwitchKeyboard
                )
                GlassKeyButton(
                    label = "space",
                    weight = 4.2f,
                    keyHeightDp = glass.keyHeightDp,
                    cornerDp = glass.keyCornerRadiusDp,
                    keyBg = keyColor,
                    edgeColor = edgeColor,
                    textColor = textColor,
                    onClick = onSpace
                )
                GlassKeyButton(
                    label = ".",
                    weight = 1f,
                    keyHeightDp = glass.keyHeightDp,
                    cornerDp = glass.keyCornerRadiusDp,
                    keyBg = keyColor,
                    edgeColor = edgeColor,
                    textColor = textColor,
                    onClick = { onCommitText(".") }
                )
                GlassKeyButton(
                    label = "↵",
                    weight = 1.5f,
                    keyHeightDp = glass.keyHeightDp,
                    cornerDp = glass.keyCornerRadiusDp,
                    keyBg = keyColor,
                    edgeColor = edgeColor,
                    textColor = textColor,
                    onClick = onEnter
                )
            }
        }
    }
}

@Composable
private fun RowScope.GlassKeyButton(
    label: String,
    weight: Float,
    keyHeightDp: Float,
    cornerDp: Float,
    keyBg: Color,
    edgeColor: Color,
    textColor: Color,
    fontFamily: FontFamily = FontFamily.SansSerif,
    onClick: () -> Unit
) {
    val interaction = remember { MutableInteractionSource() }
    val pressed by interaction.collectIsPressedAsState()
    val scale by animateFloatAsState(
        targetValue = if (pressed) 0.93f else 1f,
        animationSpec = spring(stiffness = Spring.StiffnessMediumLow, dampingRatio = 0.65f),
        label = "key-scale"
    )
    val shape = RoundedCornerShape(cornerDp.dp)
    Box(
        modifier = Modifier
            .weight(weight)
            .height(keyHeightDp.dp)
            .scale(scale)
            .clip(shape)
            .background(
                Brush.verticalGradient(
                    listOf(keyBg.copy(alpha = (keyBg.alpha + 0.1f).coerceAtMost(1f)), keyBg)
                )
            )
            .border(1.dp, edgeColor, shape)
            .clickable(interactionSource = interaction, indication = null, onClick = onClick),
        contentAlignment = Alignment.Center
    ) {
        Text(
            text = label,
            fontFamily = fontFamily,
            fontSize = 16.sp,
            fontWeight = FontWeight.Medium,
            color = textColor
        )
    }
}
