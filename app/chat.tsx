import React, { useState, useRef } from "react";
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  Pressable,
  KeyboardAvoidingView,
  Platform,
} from "react-native";
import { router, useLocalSearchParams } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { AdaLogo } from "@/components/AdaLogo";
import { ChatInput } from "@/components/ChatInput";
import { MessageBubble } from "@/components/MessageBubble";
import { SuggestedPrompts } from "@/components/SuggestedPrompts";
import { TypingIndicator } from "@/components/TypingIndicator";
import { MODES } from "@/components/ModeCard";
import { ThemeProvider, useTheme } from "@/context/ThemeContext";
import { ChatProvider, useChatContext, Message, Mode, generateId } from "@/context/ChatContext";
import { sendMessage, saveToAdaTraining } from "@/lib/api";

function ChatScreenInner() {
  const { colors, isDark, toggleTheme } = useTheme();
  const insets = useSafeAreaInsets();
  const params = useLocalSearchParams<{ conversationId: string; mode: string }>();
  const conversationId = params.conversationId!;
  const mode = (params.mode as Mode) || "general";

  const { getConversation, addMessage } = useChatContext();
  const [inputText, setInputText] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const flatListRef = useRef<FlatList>(null);

  const conversation = getConversation(conversationId);
  const messages = conversation?.messages ?? [];
  const modeInfo = MODES.find((m) => m.id === mode);

  const topPad = Platform.OS === "web" ? Math.max(insets.top, 67) : insets.top;
  const botPad = Platform.OS === "web" ? Math.max(insets.bottom, 34) : insets.bottom;

  const handleSend = async (text: string) => {
    const trimmed = text.trim();
    if (!trimmed || isLoading) return;

    setInputText("");

    const userMessage: Message = {
      id: generateId(),
      role: "user",
      content: trimmed,
      timestamp: Date.now(),
    };
    addMessage(conversationId, userMessage);
    setIsLoading(true);

    const history = messages.map((m) => ({ role: m.role, content: m.content }));

    try {
      let fullResponse = "";
      await sendMessage(
        [...history, { role: "user", content: trimmed }],
        mode,
        (chunk) => {
          fullResponse = chunk;
          const assistantMsg: Message = {
            id: generateId(),
            role: "assistant",
            content: fullResponse,
            timestamp: Date.now(),
          };
          addMessage(conversationId, assistantMsg);
        }
      );

      saveToAdaTraining(mode, trimmed, fullResponse);

    } catch {
      addMessage(conversationId, {
        id: generateId(),
        role: "assistant",
        content: "Sorry, I couldn't process that. Please try again.",
        timestamp: Date.now(),
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <View style={[styles.container, { backgroundColor: colors.background, paddingTop: topPad }]}>
      <View style={[styles.header, { borderBottomColor: colors.border }]}>
        <Pressable
          onPress={() => router.back()}
          style={[styles.headerBtn, { backgroundColor: colors.surface }]}
        >
          <Text style={[styles.backArrow, { color: colors.text }]}>‹</Text>
        </Pressable>
        <View style={styles.headerCenter}>
          <AdaLogo size="small" />
          {modeInfo && (
            <View style={[styles.modeBadge, { backgroundColor: modeInfo.color + "22" }]}>
              <Text style={[styles.modeLabel, { color: modeInfo.color }]}>
                {modeInfo.emoji} {modeInfo.label}
              </Text>
            </View>
          )}
        </View>
        <Pressable
          onPress={toggleTheme}
          style={[styles.headerBtn, { backgroundColor: colors.surface }]}
        >
          <Text style={{ fontSize: 16 }}>{isDark ? "☀️" : "🌙"}</Text>
        </Pressable>
      </View>

      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        keyboardVerticalOffset={0}
      >
        <FlatList
          ref={flatListRef}
          data={messages}
          keyExtractor={(item) => item.id}
          renderItem={({ item }) => <MessageBubble message={item} />}
          contentContainerStyle={styles.list}
          onContentSizeChange={() => flatListRef.current?.scrollToEnd({ animated: true })}
          ListEmptyComponent={
            <View style={styles.emptyState}>
              <AdaLogo size="medium" showTagline />
              <Text style={[styles.emptyText, { color: colors.textSecondary }]}>
                What's on your mind?
              </Text>
              <SuggestedPrompts mode={mode} onSelect={handleSend} />
            </View>
          }
          ListFooterComponent={isLoading ? <TypingIndicator /> : null}
        />
        <View style={[styles.inputWrapper, { paddingBottom: botPad || 12 }]}>
          <ChatInput
            value={inputText}
            onChangeText={setInputText}
            onSend={() => handleSend(inputText)}
            disabled={isLoading}
          />
        </View>
      </KeyboardAvoidingView>
    </View>
  );
}

export default function ChatScreen() {
  return (
    <ThemeProvider>
      <ChatProvider>
        <ChatScreenInner />
      </ChatProvider>
    </ThemeProvider>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  flex: { flex: 1 },
  header: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 12,
    paddingVertical: 12,
    borderBottomWidth: 1,
    gap: 8,
  },
  headerBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: "center",
    justifyContent: "center",
  },
  backArrow: { fontSize: 28, fontWeight: "300", marginTop: -2 },
  headerCenter: { flex: 1, alignItems: "center", gap: 4 },
  modeBadge: { borderRadius: 8, paddingHorizontal: 10, paddingVertical: 3 },
  modeLabel: { fontSize: 11, fontWeight: "600", letterSpacing: 0.5 },
  list: { paddingTop: 16, flexGrow: 1 },
  emptyState: {
    flex: 1,
    alignItems: "center",
    paddingTop: 48,
    gap: 12,
  },
  emptyText: { fontSize: 15, marginBottom: 8 },
  inputWrapper: { backgroundColor: "transparent" },
});