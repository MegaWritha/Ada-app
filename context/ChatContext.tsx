import AsyncStorage from "@react-native-async-storage/async-storage";
import React, { createContext, useCallback, useContext, useEffect, useState } from "react";

export type Mode = "general" | "writha" | "wriva" | "whelm";

export interface Message {
  id: string;
  role: "user" | "assistant";
  content: string;
  timestamp: number;
}

export interface Conversation {
  id: string;
  mode: Mode;
  messages: Message[];
  createdAt: number;
  updatedAt: number;
  title: string;
}

interface ChatContextValue {
  conversations: Conversation[];
  activeConversationId: string | null;
  setActiveConversationId: (id: string | null) => void;
  createConversation: (mode: Mode) => Conversation;
  deleteConversation: (id: string) => void;
  addMessage: (conversationId: string, message: Message) => void;
  updateLastMessage: (conversationId: string, content: string) => void;
  clearConversation: (id: string) => void;
  getConversation: (id: string) => Conversation | undefined;
}

const ChatContext = createContext<ChatContextValue | undefined>(undefined);
const STORAGE_KEY = "ada_conversations";

let msgCounter = 0;
export function generateId(): string {
  msgCounter++;
  return `msg-${Date.now()}-${msgCounter}-${Math.random().toString(36).substr(2, 9)}`;
}

function generateConvId(): string {
  return `conv-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
}

export function ChatProvider({ children }: { children: React.ReactNode }) {
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [activeConversationId, setActiveConversationId] = useState<string | null>(null);

  useEffect(() => {
    AsyncStorage.getItem(STORAGE_KEY).then((raw) => {
      if (raw) {
        try { setConversations(JSON.parse(raw)); } catch {}
      }
    });
  }, []);

  const persist = useCallback((convs: Conversation[]) => {
    AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(convs));
  }, []);

  const createConversation = useCallback((mode: Mode): Conversation => {
    const conv: Conversation = {
      id: generateConvId(), mode, messages: [],
      createdAt: Date.now(), updatedAt: Date.now(), title: "New conversation",
    };
    setConversations((prev) => {
      const updated = [conv, ...prev];
      persist(updated);
      return updated;
    });
    return conv;
  }, [persist]);

  const deleteConversation = useCallback((id: string) => {
    setConversations((prev) => {
      const updated = prev.filter((c) => c.id !== id);
      persist(updated);
      return updated;
    });
  }, [persist]);

  const addMessage = useCallback((conversationId: string, message: Message) => {
    setConversations((prev) => {
      const updated = prev.map((c) => {
        if (c.id !== conversationId) return c;
        const messages = [...c.messages, message];
        const title = c.messages.length === 0 && message.role === "user"
          ? message.content.slice(0, 40) : c.title;
        return { ...c, messages, title, updatedAt: Date.now() };
      });
      persist(updated);
      return updated;
    });
  }, [persist]);

  const updateLastMessage = useCallback((conversationId: string, content: string) => {
    setConversations((prev) => {
      const updated = prev.map((c) => {
        if (c.id !== conversationId) return c;
        const messages = [...c.messages];
        if (messages.length > 0) {
          messages[messages.length - 1] = { ...messages[messages.length - 1], content };
        }
        return { ...c, messages, updatedAt: Date.now() };
      });
      persist(updated);
      return updated;
    });
  }, [persist]);

  const clearConversation = useCallback((id: string) => {
    setConversations((prev) => {
      const updated = prev.map((c) =>
        c.id === id ? { ...c, messages: [], title: "New conversation", updatedAt: Date.now() } : c
      );
      persist(updated);
      return updated;
    });
  }, [persist]);

  const getConversation = useCallback(
    (id: string) => conversations.find((c) => c.id === id),
    [conversations]
  );

  return (
    <ChatContext.Provider value={{
      conversations, activeConversationId, setActiveConversationId,
      createConversation, deleteConversation, addMessage,
      updateLastMessage, clearConversation, getConversation,
    }}>
      {children}
    </ChatContext.Provider>
  );
}

export function useChatContext() {
  const ctx = useContext(ChatContext);
  if (!ctx) throw new Error("useChatContext must be used inside ChatProvider");
  return ctx;
}