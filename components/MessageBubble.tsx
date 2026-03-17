import React, { useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import * as Clipboard from "expo-clipboard";
import { useTheme } from "@/context/ThemeContext";
import { Message } from "@/context/ChatContext";

export function MessageBubble({ message }: { message: Message }) {
  const { colors } = useTheme();
  const isUser = message.role === "user";
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    await Clipboard.setStringAsync(message.content);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  if (isUser) {
    return (
      <View style={styles.userRow}>
        <View style={[styles.userBubble, { backgroundColor: colors.userBubble }]}>
          <Text style={styles.userText}>{message.content}</Text>
        </View>
      </View>
    );
  }

  return (
    <View style={styles.adaRow}>
      <View style={[styles.adaAvatar, { backgroundColor: colors.primaryGlow, borderColor: colors.primary }]}>
        <View style={[styles.diamond, { backgroundColor: colors.accent }]} />
      </View>
      <View style={styles.adaContent}>
        <View style={[styles.adaBubble, { backgroundColor: colors.adaBubble, borderColor: colors.border }]}>
          <Text style={[styles.adaText, { color: colors.text }]}>{message.content}</Text>
        </View>
        <Pressable onPress={handleCopy} style={styles.copyButton}>
          <Text style={[styles.copyText, { color: copied ? colors.success : colors.textMuted }]}>
            {copied ? "✓ Copied" : "Copy"}
          </Text>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  userRow: {
    flexDirection: "row",
    justifyContent: "flex-end",
    marginBottom: 12,
    paddingHorizontal: 16,
  },
  userBubble: {
    borderRadius: 20,
    borderBottomRightRadius: 4,
    paddingHorizontal: 16,
    paddingVertical: 12,
    maxWidth: "80%",
  },
  userText: {
    fontSize: 15,
    color: "#FFFFFF",
    lineHeight: 22,
  },
  adaRow: {
    flexDirection: "row",
    alignItems: "flex-start",
    marginBottom: 12,
    paddingHorizontal: 16,
    gap: 10,
  },
  adaAvatar: {
    width: 32,
    height: 32,
    borderRadius: 10,
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
    marginTop: 2,
    flexShrink: 0,
  },
  diamond: {
    width: 10,
    height: 10,
    transform: [{ rotate: "45deg" }],
  },
  adaContent: { flex: 1, gap: 6 },
  adaBubble: {
    borderRadius: 20,
    borderBottomLeftRadius: 4,
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderWidth: 1,
  },
  adaText: { fontSize: 15, lineHeight: 22 },
  copyButton: {
    paddingHorizontal: 2,
    paddingVertical: 2,
    alignSelf: "flex-start",
  },
  copyText: { fontSize: 11 },
});