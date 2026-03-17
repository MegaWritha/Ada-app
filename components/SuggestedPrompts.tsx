import React from "react";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { useTheme } from "@/context/ThemeContext";
import { Mode } from "@/context/ChatContext";

const PROMPTS: Record<Mode, string[]> = {
  general: [
    "What can you help me with?",
    "Tell me about MegaWritha",
    "Help me write something",
    "Give me a business idea",
  ],
  writha: [
    "Recommend me an African novel",
    "Who is Chimamanda Adichie?",
    "Analyse this passage for me",
    "What is African literature?",
  ],
  wriva: [
    "What are my rights as a tenant in Nigeria?",
    "Help me draft a simple contract",
    "Explain what an NDA is",
    "What is the Nigerian Data Protection Act?",
  ],
  whelm: [
    "Help me build a marketing strategy",
    "Write me a business plan outline",
    "How do I get my first customers?",
    "Help me write a pitch to investors",
  ],
};

export function SuggestedPrompts({ mode, onSelect }: { mode: Mode; onSelect: (p: string) => void }) {
  const { colors } = useTheme();

  return (
    <View style={styles.container}>
      {PROMPTS[mode].map((prompt, i) => (
        <Pressable
          key={i}
          onPress={() => onSelect(prompt)}
          style={({ pressed }) => [
            styles.chip,
            {
              backgroundColor: pressed ? colors.surfaceElevated : colors.surface,
              borderColor: pressed ? colors.primary : colors.border,
            },
          ]}
        >
          <Text style={[styles.chipText, { color: colors.textSecondary }]}>{prompt}</Text>
        </Pressable>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { paddingHorizontal: 16, paddingBottom: 16, gap: 8 },
  chip: {
    borderRadius: 12,
    borderWidth: 1,
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  chipText: { fontSize: 14 },
});