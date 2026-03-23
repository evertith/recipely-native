import { View, Text, StyleSheet } from "react-native";

export default function SessionScreen() {
  return (
    <View style={styles.container}>
      <Text style={styles.title}>Collaborative Meal Building</Text>
      <Text style={styles.subtitle}>
        Coming soon to mobile! Use the web app for real-time meal sessions.
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, justifyContent: "center", alignItems: "center", padding: 32, backgroundColor: "#FFF8F0" },
  title: { fontSize: 22, fontWeight: "700", color: "#2D2D2D", marginBottom: 12 },
  subtitle: { fontSize: 16, color: "#6B7280", textAlign: "center" },
});
