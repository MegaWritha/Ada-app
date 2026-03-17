import React from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { useTheme } from "@/context/ThemeContext";
import { Mode } from "@/context/ChatContext";

export interface ModeInfo {
  id: Mode;
  label: string;
  subtitle: string;
  emoji: string;
  color: string;
}

export const MODES: ModeInfo[] = [
  { id: "general", label: "General",  subtitle: "Your all-round AI assistant",    emoji: "🌍", color: "#6B21A8" },
  { id: "writha",  label: "Writha",   subtitle: "African Literature companion",   emoji: "📚", color: "#059669" },
  { id: "wriva",   label: "Wriva",    subtitle: "Nigerian & African Legal assistant", emoji: "⚖️", color: "#1D4ED8" },
  { id: "whelm",   label: "Whelm",    subtitle: "Business & Workforce advisor",   emoji: "💼", color: "#B45309" },
];

interface ModeCardProps {
  mode: ModeInfo;
  onPress: (mode: Mode) => void;
}

export function ModeCard({ mode, onPress }: ModeCardProps) {
  const { colors } = useTheme();

  return (
    <Pressable
      onPress={() => onPress(mode.id)}
      style={({ pressed }) => [
        styles.card,
        {
          backgroundColor: pressed ? colors.surfaceElevated : colors.surface,
          borderColor: colors.border,
        },
      ]}
    >
      <View style={[styles.iconContainer, { backgroundColor: mode.color + "22" }]}>
        <Text style={styles.emoji}>{mode.emoji}</Text>
      </View>
      <View style={styles.textContainer}>
        <Text style={[styles.label, { color: colors.text }]}>{mode.label}</Text>
        <Text style={[styles.subtitle, { color: colors.textSecondary }]}>{mode.subtitle}</Text>
      </View>
      <Text style={[styles.arrow, { color: colors.textMuted }]}>›</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: 16,
    borderWidth: 1,
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingVertical: 16,
    gap: 14,
    marginBottom: 10,
  },
  iconContainer: {
    width: 46,
    height: 46,
    borderRadius: 13,
    alignItems: "center",
    justifyContent: "center",
  },
  emoji: { fontSize: 22 },
  textContainer: { flex: 1 },
  label: { fontSize: 16, fontWeight: "600", marginBottom: 2 },
  subtitle: { fontSize: 13 },
  arrow: { fontSize: 22, fontWeight: "300" },
});