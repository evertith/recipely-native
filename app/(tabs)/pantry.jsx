import { useState, useEffect } from "react";
import {
  View,
  Text,
  FlatList,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
} from "react-native";
import { useApi } from "../../hooks/useApi";

export default function PantryScreen() {
  const { apiFetch } = useApi();
  const [pantry, setPantry] = useState(null);
  const [loading, setLoading] = useState(true);
  const [newItem, setNewItem] = useState("");

  useEffect(() => {
    loadPantry();
  }, []);

  async function loadPantry() {
    try {
      const data = await apiFetch("/api/pantry");
      setPantry(data);
    } catch {
      // Not authenticated
    } finally {
      setLoading(false);
    }
  }

  async function addItem() {
    if (!newItem.trim()) return;
    const data = await apiFetch("/api/pantry", {
      method: "POST",
      body: JSON.stringify({ name: newItem.trim() }),
    });
    setPantry(data);
    setNewItem("");
  }

  async function removeItem(id) {
    const data = await apiFetch(`/api/pantry/${id}`, { method: "DELETE" });
    setPantry(data);
  }

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color="#E8722A" />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.inputRow}>
        <TextInput
          style={styles.input}
          placeholder="Add ingredient..."
          value={newItem}
          onChangeText={setNewItem}
          onSubmitEditing={addItem}
        />
        <TouchableOpacity style={styles.addBtn} onPress={addItem}>
          <Text style={styles.addBtnText}>Add</Text>
        </TouchableOpacity>
      </View>

      <FlatList
        data={pantry?.ingredients || []}
        keyExtractor={(item) => item._id}
        renderItem={({ item }) => (
          <View style={styles.item}>
            <Text style={styles.itemText}>
              {item.amount > 0 && `${item.amount}${item.unit} `}
              {item.name}
            </Text>
            <TouchableOpacity onPress={() => removeItem(item._id)}>
              <Text style={styles.removeBtn}>Remove</Text>
            </TouchableOpacity>
          </View>
        )}
        ListEmptyComponent={
          <Text style={styles.empty}>Your pantry is empty. Add ingredients above!</Text>
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  center: { flex: 1, justifyContent: "center", alignItems: "center" },
  container: { flex: 1, padding: 16, backgroundColor: "#FFF8F0" },
  inputRow: { flexDirection: "row", gap: 8, marginBottom: 16 },
  input: {
    flex: 1,
    backgroundColor: "#fff",
    borderRadius: 8,
    padding: 12,
    fontSize: 16,
    borderWidth: 1,
    borderColor: "#E5E0D8",
  },
  addBtn: {
    backgroundColor: "#E8722A",
    borderRadius: 8,
    paddingHorizontal: 20,
    justifyContent: "center",
  },
  addBtnText: { color: "#fff", fontWeight: "600" },
  item: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    backgroundColor: "#fff",
    padding: 14,
    borderRadius: 8,
    marginBottom: 8,
  },
  itemText: { fontSize: 16, color: "#2D2D2D" },
  removeBtn: { color: "#DC2626", fontWeight: "500" },
  empty: { textAlign: "center", color: "#6B7280", marginTop: 40 },
});
