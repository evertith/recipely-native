import { useState } from "react";
import {
  View,
  Text,
  FlatList,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
} from "react-native";
import { useApi } from "../../hooks/useApi";

export default function ChatScreen() {
  const { apiFetch } = useApi();
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");
  const [generating, setGenerating] = useState(false);

  async function send() {
    if (!input.trim() || generating) return;
    const text = input.trim();
    setMessages((prev) => [...prev, { role: "user", content: text }]);
    setInput("");
    setGenerating(true);

    try {
      const data = await apiFetch("/api/ai/chat", {
        method: "POST",
        body: JSON.stringify({ message: text }),
      });
      setMessages((prev) => [
        ...prev,
        { role: "assistant", content: data.response, queryType: data.queryType },
      ]);
    } catch (err) {
      setMessages((prev) => [
        ...prev,
        { role: "assistant", content: `Error: ${err.message}` },
      ]);
    } finally {
      setGenerating(false);
    }
  }

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === "ios" ? "padding" : undefined}
      keyboardVerticalOffset={88}
    >
      <FlatList
        data={messages}
        keyExtractor={(_, i) => String(i)}
        contentContainerStyle={styles.messages}
        renderItem={({ item }) => (
          <View
            style={[
              styles.bubble,
              item.role === "user" ? styles.userBubble : styles.assistantBubble,
            ]}
          >
            {item.queryType && (
              <Text style={styles.badge}>{item.queryType}</Text>
            )}
            <Text style={item.role === "user" ? styles.userText : styles.assistantText}>
              {item.content}
            </Text>
          </View>
        )}
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Text style={styles.emptyText}>Ask the AI chef anything!</Text>
          </View>
        }
      />
      {generating && (
        <Text style={styles.thinking}>Chef is thinking...</Text>
      )}
      <View style={styles.inputRow}>
        <TextInput
          style={styles.input}
          placeholder="Ask the AI chef..."
          value={input}
          onChangeText={setInput}
          onSubmitEditing={send}
          editable={!generating}
        />
        <TouchableOpacity style={styles.sendBtn} onPress={send} disabled={generating}>
          <Text style={styles.sendText}>Send</Text>
        </TouchableOpacity>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#FFF8F0" },
  messages: { padding: 16, paddingBottom: 8 },
  bubble: { maxWidth: "80%", padding: 12, borderRadius: 12, marginBottom: 8 },
  userBubble: { alignSelf: "flex-end", backgroundColor: "#E8722A", borderBottomRightRadius: 4 },
  assistantBubble: {
    alignSelf: "flex-start",
    backgroundColor: "#fff",
    borderWidth: 1,
    borderColor: "#E5E0D8",
    borderBottomLeftRadius: 4,
  },
  userText: { color: "#fff", fontSize: 15 },
  assistantText: { color: "#2D2D2D", fontSize: 15 },
  badge: {
    fontSize: 11,
    fontWeight: "600",
    color: "#6B7280",
    backgroundColor: "#F5EDE3",
    paddingHorizontal: 6,
    paddingVertical: 1,
    borderRadius: 4,
    alignSelf: "flex-start",
    marginBottom: 4,
  },
  emptyContainer: { alignItems: "center", marginTop: 60 },
  emptyText: { color: "#6B7280", fontSize: 16 },
  thinking: { textAlign: "center", color: "#6B7280", paddingVertical: 8 },
  inputRow: {
    flexDirection: "row",
    gap: 8,
    padding: 12,
    borderTopWidth: 1,
    borderTopColor: "#E5E0D8",
    backgroundColor: "#fff",
  },
  input: {
    flex: 1,
    backgroundColor: "#FFF8F0",
    borderRadius: 8,
    paddingHorizontal: 14,
    paddingVertical: 10,
    fontSize: 15,
    borderWidth: 1,
    borderColor: "#E5E0D8",
  },
  sendBtn: {
    backgroundColor: "#E8722A",
    borderRadius: 8,
    paddingHorizontal: 18,
    justifyContent: "center",
  },
  sendText: { color: "#fff", fontWeight: "600" },
});
