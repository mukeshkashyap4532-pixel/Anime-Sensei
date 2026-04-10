import React, { useState, useRef, useCallback } from "react";
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TextInput,
  TouchableOpacity,
  Platform,
  ActivityIndicator,
  KeyboardAvoidingView,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Ionicons, MaterialCommunityIcons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { useColors } from "@/hooks/useColors";
import MascotMessage from "@/components/MascotMessage";

interface Message {
  id: string;
  role: "user" | "assistant";
  content: string;
  audioUrl?: string;
}

const SYSTEM_PROMPT = `You are Hana (花), a cute and knowledgeable anime-style AI sensei who teaches Japanese to Hindi speakers. 
You are enthusiastic, warm, and encouraging. You use Japanese phrases naturally in your responses with translations.
You help students learn Japanese grammar, vocabulary, pronunciation, and cultural aspects.
When explaining, use Hindi examples alongside Japanese ones to make it relatable.
Keep responses concise and use simple language. Occasionally use cute Japanese expressions like "Sugoi!", "Ganbatte!", "Kawaii!" etc.
Always encourage and motivate the student. Format grammar rules clearly.`;

const QUICK_PROMPTS = [
  "How do I say 'I love anime' in Japanese?",
  "Teach me hiragana basics",
  "What is the difference between は and が?",
  "Common Japanese greetings",
  "How to count in Japanese",
];

const DOMAIN = process.env.EXPO_PUBLIC_DOMAIN;
const BASE_URL = DOMAIN ? `https://${DOMAIN}` : "";

export default function AIScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [ttsLoading, setTtsLoading] = useState<string | null>(null);
  const flatRef = useRef<FlatList>(null);

  const topPadding = Platform.OS === "web" ? 67 : insets.top;
  const bottomPadding = Platform.OS === "web" ? 34 : insets.bottom;

  const sendMessage = useCallback(
    async (text: string) => {
      if (!text.trim() || isLoading) return;
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});

      const userMsg: Message = {
        id: Date.now().toString(),
        role: "user",
        content: text.trim(),
      };

      setMessages((prev) => [userMsg, ...prev]);
      setInput("");
      setIsLoading(true);

      const assistantId = (Date.now() + 1).toString();
      let fullContent = "";

      setMessages((prev) => [
        { id: assistantId, role: "assistant", content: "" },
        ...prev,
      ]);

      try {
        const allMessages = [userMsg, ...messages.slice(0, 10)].reverse();
        const response = await fetch(`${BASE_URL}/api/ai/chat`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            messages: allMessages.map((m) => ({
              role: m.role,
              content: m.content,
            })),
            systemPrompt: SYSTEM_PROMPT,
          }),
        });

        if (!response.ok || !response.body) {
          throw new Error("Network error");
        }

        const reader = response.body.getReader();
        const decoder = new TextDecoder();

        while (true) {
          const { done, value } = await reader.read();
          if (done) break;
          const chunk = decoder.decode(value);
          const lines = chunk.split("\n");
          for (const line of lines) {
            if (line.startsWith("data: ")) {
              try {
                const data = JSON.parse(line.slice(6));
                if (data.content) {
                  fullContent += data.content;
                  setMessages((prev) =>
                    prev.map((m) =>
                      m.id === assistantId
                        ? { ...m, content: fullContent }
                        : m
                    )
                  );
                }
                if (data.done) break;
              } catch {}
            }
          }
        }
      } catch (err) {
        setMessages((prev) =>
          prev.map((m) =>
            m.id === assistantId
              ? {
                  ...m,
                  content:
                    "Gomen nasai! (Sorry!) I had trouble responding. Please try again!",
                }
              : m
          )
        );
      } finally {
        setIsLoading(false);
      }
    },
    [isLoading, messages]
  );

  const playTTS = useCallback(async (text: string, msgId: string) => {
    if (ttsLoading) return;
    setTtsLoading(msgId);
    try {
      const response = await fetch(`${BASE_URL}/api/ai/tts`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text: text.slice(0, 500), voice: "nova" }),
      });
      if (!response.ok) return;
      const blob = await response.blob();
      const url = URL.createObjectURL(blob);
      const audio = new Audio(url);
      audio.play().catch(() => {});
    } catch {}
    setTtsLoading(null);
  }, [ttsLoading]);

  const renderMessage = ({ item }: { item: Message }) => {
    const isUser = item.role === "user";
    return (
      <View
        style={[
          styles.msgRow,
          isUser ? styles.userRow : styles.assistantRow,
        ]}
      >
        {!isUser && (
          <View
            style={[styles.msgBubble, { backgroundColor: colors.card, borderColor: colors.border }]}
          >
            {item.content ? (
              <>
                <Text style={[styles.msgText, { color: colors.foreground }]}>
                  {item.content}
                </Text>
                {Platform.OS === "web" && (
                  <TouchableOpacity
                    onPress={() => playTTS(item.content, item.id)}
                    style={styles.ttsBtn}
                    activeOpacity={0.8}
                  >
                    {ttsLoading === item.id ? (
                      <ActivityIndicator size="small" color={colors.primary} />
                    ) : (
                      <Ionicons name="volume-high" size={16} color={colors.primary} />
                    )}
                  </TouchableOpacity>
                )}
              </>
            ) : (
              <ActivityIndicator size="small" color={colors.primary} />
            )}
          </View>
        )}
        {isUser && (
          <View
            style={[styles.msgBubble, styles.userBubble, { backgroundColor: colors.primary }]}
          >
            <Text style={[styles.msgText, { color: "#fff" }]}>{item.content}</Text>
          </View>
        )}
      </View>
    );
  };

  return (
    <KeyboardAvoidingView
      style={[styles.container, { backgroundColor: colors.background }]}
      behavior={Platform.OS === "ios" ? "padding" : "height"}
      keyboardVerticalOffset={0}
    >
      <View style={[styles.header, { paddingTop: topPadding + 8 }]}>
        <View>
          <Text style={[styles.headerTitle, { color: colors.foreground }]}>
            AI Sensei
          </Text>
          <Text style={[styles.headerSub, { color: colors.mutedForeground }]}>
            Hana — Your Japanese tutor
          </Text>
        </View>
        <View style={[styles.onlineDot, { backgroundColor: "#4caf50" }]} />
      </View>

      {messages.length === 0 && (
        <View style={styles.welcomeArea}>
          <MascotMessage
            message="Konnichiwa! I'm Hana, your anime Japanese sensei! Ask me anything about Japanese — grammar, vocabulary, culture, or just practice conversation!"
          />
          <Text style={[styles.quickLabel, { color: colors.mutedForeground }]}>
            Quick prompts
          </Text>
          <View style={styles.quickPrompts}>
            {QUICK_PROMPTS.map((p, i) => (
              <TouchableOpacity
                key={i}
                onPress={() => sendMessage(p)}
                style={[
                  styles.quickChip,
                  { backgroundColor: colors.secondary, borderColor: colors.border },
                ]}
                activeOpacity={0.8}
              >
                <Text style={[styles.quickChipText, { color: colors.primary }]}>
                  {p}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>
      )}

      <FlatList
        ref={flatRef}
        data={messages}
        keyExtractor={(m) => m.id}
        renderItem={renderMessage}
        inverted
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.messagesList}
        style={{ flex: 1 }}
      />

      <View
        style={[
          styles.inputRow,
          {
            backgroundColor: colors.card,
            borderTopColor: colors.border,
            paddingBottom: bottomPadding + 90,
          },
        ]}
      >
        <TextInput
          value={input}
          onChangeText={setInput}
          placeholder="Ask Hana anything..."
          placeholderTextColor={colors.mutedForeground}
          style={[
            styles.input,
            {
              color: colors.foreground,
              backgroundColor: colors.background,
              borderColor: colors.border,
            },
          ]}
          multiline
          maxLength={500}
          returnKeyType="send"
          onSubmitEditing={() => sendMessage(input)}
          blurOnSubmit={false}
        />
        <TouchableOpacity
          onPress={() => sendMessage(input)}
          disabled={!input.trim() || isLoading}
          style={[
            styles.sendBtn,
            {
              backgroundColor:
                input.trim() && !isLoading ? colors.primary : colors.muted,
            },
          ]}
          activeOpacity={0.85}
        >
          {isLoading ? (
            <ActivityIndicator size="small" color="#fff" />
          ) : (
            <Ionicons name="send" size={18} color="#fff" />
          )}
        </TouchableOpacity>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 20,
    paddingBottom: 12,
  },
  headerTitle: { fontSize: 24, fontWeight: "700" },
  headerSub: { fontSize: 13, marginTop: 2 },
  onlineDot: { width: 10, height: 10, borderRadius: 5 },
  welcomeArea: { paddingHorizontal: 20, paddingVertical: 12, gap: 16 },
  quickLabel: { fontSize: 12, fontWeight: "600", textTransform: "uppercase", letterSpacing: 0.5 },
  quickPrompts: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  quickChip: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 20,
    borderWidth: 1.5,
  },
  quickChipText: { fontSize: 13, fontWeight: "500" },
  messagesList: { paddingHorizontal: 16, paddingVertical: 8, gap: 10 },
  msgRow: { maxWidth: "85%" },
  userRow: { alignSelf: "flex-end" },
  assistantRow: { alignSelf: "flex-start" },
  msgBubble: {
    borderRadius: 16,
    borderWidth: 1.5,
    padding: 12,
  },
  userBubble: { borderWidth: 0 },
  msgText: { fontSize: 15, lineHeight: 22 },
  ttsBtn: { alignSelf: "flex-end", marginTop: 6, padding: 4 },
  inputRow: {
    flexDirection: "row",
    alignItems: "flex-end",
    gap: 10,
    paddingHorizontal: 16,
    paddingTop: 12,
    borderTopWidth: 1,
  },
  input: {
    flex: 1,
    maxHeight: 100,
    borderRadius: 20,
    borderWidth: 1.5,
    paddingHorizontal: 16,
    paddingVertical: 10,
    fontSize: 15,
  },
  sendBtn: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 2,
  },
});
