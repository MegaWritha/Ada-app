import React from "react";
import { StyleSheet, Text, View } from "react-native";
import { useTheme } from "@/context/ThemeContext";

interface AdaLogoProps {
  size?: "small" | "medium" | "large";
  showTagline?: boolean;
}

export function AdaLogo({ size = "medium", showTagline = false }: AdaLogoProps) {
  const { colors } = useTheme();
  const fontSize = size === "large" ? 52 : size === "medium" ? 32 : 20;
  const diamondSize = size === "large" ? 14 : size === "medium" ? 9 : 6;

  return (
    <View style={styles.container}>
      <View style={styles.logoRow}>
        <Text style={[styles.logoText, { fontSize, color: colors.text }]}>Ada</Text>
        <View style={[
          styles.diamond,
          {
            width: diamondSize,
            height: diamondSize,
            backgroundColor: colors.accent,
            marginLeft: size === "large" ? 6 : 4,
            marginBottom: size === "large" ? 8 : 4,
          }
        ]} />
      </View>
      {showTagline && (
        <Text style={[styles.tagline, { color: colors.textMuted }]}>
          Built by MegaWritha — Build What Should Exist.
        </Text>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { alignItems: "center" },
  logoRow: { flexDirection: "row", alignItems: "flex-end" },
  logoText: { fontWeight: "700", letterSpacing: -1 },
  diamond: { transform: [{ rotate: "45deg" }] },
  tagline: {
    fontSize: 12,
    marginTop: 6,
    textAlign: "center",
  },
});