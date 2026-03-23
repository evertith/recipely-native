import { useState, useEffect } from "react";
import { View, Text, ScrollView, StyleSheet, ActivityIndicator } from "react-native";
import { useLocalSearchParams } from "expo-router";
import { useApi } from "../../hooks/useApi";

export default function RecipeDetailScreen() {
  const { id } = useLocalSearchParams();
  const { apiFetch } = useApi();
  const [recipe, setRecipe] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    apiFetch(`/api/recipes/${id}`)
      .then(setRecipe)
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color="#E8722A" />
      </View>
    );
  }

  if (!recipe) {
    return (
      <View style={styles.center}>
        <Text>Recipe not found.</Text>
      </View>
    );
  }

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <Text style={styles.title}>{recipe.title}</Text>
      <Text style={styles.meta}>
        Serves {recipe.yield} &middot; {recipe.prepTime + recipe.cookTime} min
      </Text>

      {recipe.tags && (
        <View style={styles.tags}>
          {recipe.tags.map((tag) => (
            <View key={tag} style={styles.tag}>
              <Text style={styles.tagText}>{tag}</Text>
            </View>
          ))}
        </View>
      )}

      {recipe.macros && recipe.macros.calories > 0 && (
        <View style={styles.nutritionCard}>
          <Text style={styles.sectionTitle}>Nutrition (per serving)</Text>
          {[
            ["Calories", `${Math.round(recipe.macros.calories)} kcal`],
            ["Protein", `${Math.round(recipe.macros.protein)}g`],
            ["Carbs", `${Math.round(recipe.macros.carbs)}g`],
            ["Fat", `${Math.round(recipe.macros.fat)}g`],
            ["Fiber", `${Math.round(recipe.macros.fiber)}g`],
          ].map(([label, value]) => (
            <View key={label} style={styles.nutritionRow}>
              <Text style={styles.nutritionLabel}>{label}</Text>
              <Text style={styles.nutritionValue}>{value}</Text>
            </View>
          ))}
        </View>
      )}

      <Text style={styles.sectionTitle}>Ingredients</Text>
      {recipe.ingredients.map((ing, i) => (
        <Text key={i} style={styles.ingredient}>
          {"\u2022"} {ing.amount}
          {ing.unit} {ing.name}
        </Text>
      ))}

      {recipe.instructions && recipe.instructions.length > 0 && (
        <>
          <Text style={[styles.sectionTitle, { marginTop: 24 }]}>Instructions</Text>
          {recipe.instructions.map((step, i) => (
            <View key={i} style={styles.stepRow}>
              <Text style={styles.stepNum}>{i + 1}.</Text>
              <Text style={styles.stepText}>{step}</Text>
            </View>
          ))}
        </>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  center: { flex: 1, justifyContent: "center", alignItems: "center" },
  container: { flex: 1, backgroundColor: "#FFF8F0" },
  content: { padding: 20 },
  title: { fontSize: 28, fontWeight: "700", color: "#2D2D2D" },
  meta: { fontSize: 15, color: "#6B7280", marginTop: 4 },
  tags: { flexDirection: "row", flexWrap: "wrap", gap: 6, marginTop: 12 },
  tag: { backgroundColor: "#F5EDE3", paddingHorizontal: 8, paddingVertical: 3, borderRadius: 4 },
  tagText: { fontSize: 12, color: "#6B7280" },
  sectionTitle: { fontSize: 20, fontWeight: "700", color: "#2D2D2D", marginTop: 24, marginBottom: 12 },
  ingredient: { fontSize: 16, color: "#2D2D2D", marginBottom: 6 },
  nutritionCard: {
    backgroundColor: "#fff",
    borderRadius: 8,
    padding: 16,
    marginTop: 16,
    borderWidth: 1,
    borderColor: "#E5E0D8",
  },
  nutritionRow: { flexDirection: "row", justifyContent: "space-between", paddingVertical: 6 },
  nutritionLabel: { fontSize: 15, color: "#2D2D2D" },
  nutritionValue: { fontSize: 15, fontWeight: "600", color: "#E8722A" },
  stepRow: { flexDirection: "row", marginBottom: 12, gap: 8 },
  stepNum: { fontSize: 16, fontWeight: "700", color: "#E8722A", minWidth: 24 },
  stepText: { fontSize: 16, color: "#2D2D2D", flex: 1, lineHeight: 24 },
});
