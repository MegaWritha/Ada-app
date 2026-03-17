import React from "react";
import {
  ScrollView,
  StyleSheet,
  Text,
  View,
  Pressable,
  Platform,
} from "react-native";
import { router } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { AdaLogo } from "@/components/AdaLogo";
import { ModeCard, MODES } from "@/components/ModeCard";
import { ThemeProvider, useTheme } from "@/context/ThemeContext";
import { ChatProvider, useChatContext, Mode } from "@/context/ChatContext";

function WelcomeScreenInner() {
  const { colors, isDark, toggleTheme } = useTheme();
  const { createConversation, setActiveConversationId } = useChatContext();
  const insets = useSafeAreaInsets();

  const handleModeSelect = (mode: Mode) => {
    const conv = createConversation(mode);
    setActiveConversationId(conv.id);
    router.push({ pathname: "/chat", params: { conversationId: conv.id, mode } });
  };

  const topPad = Platform.OS === "web" ? Math.max(insets.top, 67) : insets.top;
  const botPad = Platform.OS === "web" ? Math.max(insets.bottom, 34) : insets.bottom;

  return (
    <View style={[styles.container, { backgroundColor: colors.background, paddingTop: topPad }]}>
      <ScrollView
        contentContainerStyle={[styles.scroll, { paddingBottom: botPad + 24 }]}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.header}>
          <AdaLogo size="large" showTagline />
          <Pressable
            onPress={toggleTheme}
            style={[styles.themeToggle, { backgroundColor: colors.surface, borderColor: colors.border }]}
          >
            <Text style={{ fontSize: 18 }}>{isDark ? "☀️" : "🌙"}</Text>
          </Pressable>
        </View>

        <View style={styles.greetingSection}>
          <View style={[styles.divider, { backgroundColor: colors.accent }]} />
          <Text style={[styles.greeting, { color: colors.textSecondary }]}>
            Hi, I'm Ada. How can I help you today?
          </Text>
        </View>

        <View style={styles.section}>
          <Text style={[styles.sectionLabel, { color: colors.textMuted }]}>
            CHOOSE A MODE
          </Text>
          {MODES.map((mode) => (
            <ModeCard key={mode.id} mode={mode} onPress={handleModeSelect} />
          ))}
        </View>

        <View style={styles.footer}>
          <Text style={[styles.footerText, { color: colors.textMuted }]}>
            Ada is built by MegaWritha Limited, Lagos Nigeria.{"\n"}
            Founded by Rita Chioma Iheadiri.{"\n"}
            © 2025 MegaWritha Limited.
          </Text>
        </View>
      </ScrollView>
    </View>
  );
}

export default function WelcomeScreen() {
  return (
    <ThemeProvider>
      <ChatProvider>
        <WelcomeScreenInner />
      </ChatProvider>
    </ThemeProvider>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  scroll: { paddingHorizontal: 20, paddingTop: 32 },
  header: {
    alignItems: "center",
    marginBottom: 24,
    position: "relative",
  },
  themeToggle: {
    position: "absolute",
    right: 0,
    top: 0,
    width: 42,
    height: 42,
    borderRadius: 21,
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  greetingSection: { alignItems: "center", marginBottom: 40 },
  divider: {
    width: 40,
    height: 2,
    borderRadius: 1,
    marginBottom: 16,
    opacity: 0.6,
  },
  greeting: {
    fontSize: 17,
    textAlign: "center",
    lineHeight: 26,
  },
  section: { marginBottom: 32 },
  sectionLabel: {
    fontSize: 12,
    fontWeight: "500",
    letterSpacing: 1,
    marginBottom: 14,
  },
  footer: { alignItems: "center", paddingTop: 8 },
  footerText: {
    fontSize: 11,
    textAlign: "center",
    lineHeight: 18,
  },
});