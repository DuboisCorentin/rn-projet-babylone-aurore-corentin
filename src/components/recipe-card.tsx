import Ionicons from "@expo/vector-icons/Ionicons";
import { Image } from "expo-image";
import { Pressable, StyleSheet, Text, View } from "react-native";

import { Recipe, RECIPE_CATEGORY_LABELS } from "@/models/recipe";
import { COLORS } from "@/theme/colors";

type RecipeCardProps = {
  recipe: Recipe;
  isFavorite: boolean;
  onToggleFavorite: (recipe: Recipe) => void;
  // TODO : action au toucher de la carte (ex. ouvrir le détail)
  onPress?: (id: string) => void;
};

// carte d'une recette (photo, catégorie, titre, infos)
export function RecipeCard({
  recipe,
  isFavorite,
  onToggleFavorite,
  onPress,
}: RecipeCardProps) {
  const details = [
    recipe.origin,
    `${recipe.ingredients.length} ingr.`,
    `${recipe.steps.length} steps`,
  ]
    .filter((part) => part !== undefined)
    .join(" · ");

  // Le cœur est posé À CÔTÉ de la carte (pas dedans) : sur le web, un
  // Pressable devient un <button>, et un <button> ne peut pas en contenir un autre
  return (
    <View>
      <Pressable
        onPress={() => onPress?.(recipe.id)}
        style={({ pressed }) => [styles.card, pressed && styles.cardPressed]}
        accessibilityRole="button"
        accessibilityLabel={recipe.title}
      >
        <Image
          source={recipe.imageUrl}
          style={StyleSheet.absoluteFill}
          contentFit="cover"
          transition={200}
          accessibilityIgnoresInvertColors
        />
        <View style={styles.gradient} />

        <View style={styles.content}>
          <Text style={styles.category}>
            {RECIPE_CATEGORY_LABELS[recipe.category]}
          </Text>
          <Text style={styles.title} numberOfLines={2}>
            {recipe.title}
          </Text>
          <Text style={styles.details} numberOfLines={1}>
            {details}
          </Text>
        </View>
      </Pressable>

      <Pressable
        onPress={() => onToggleFavorite(recipe)}
        style={styles.heart}
        hitSlop={8}
        accessibilityRole="button"
        accessibilityLabel={
          isFavorite ? "Remove from favorites" : "Add to favorites"
        }
      >
        <Ionicons
          name={isFavorite ? "heart" : "heart-outline"}
          size={18}
          color={isFavorite ? COLORS.orange : COLORS.ink}
        />
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    height: 220,
    borderRadius: 16,
    overflow: "hidden",
    justifyContent: "flex-end",
    backgroundColor: COLORS.background,
    borderWidth: 2,
    borderColor: "transparent",
  },
  cardPressed: {
    borderColor: COLORS.orange,
  },
  gradient: {
    ...StyleSheet.absoluteFill,
    backgroundImage: COLORS.photoGradient,
  },
  heart: {
    position: "absolute",
    top: 12,
    right: 12,
    width: 34,
    height: 34,
    borderRadius: 17,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: COLORS.heartButton,
  },
  content: {
    padding: 14,
    gap: 4,
  },
  category: {
    alignSelf: "flex-start",
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 10,
    overflow: "hidden",
    backgroundColor: COLORS.orange,
    color: COLORS.white,
    fontSize: 11,
    fontWeight: "700",
  },
  title: {
    color: COLORS.white,
    fontSize: 18,
    fontWeight: "800",
  },
  details: {
    color: COLORS.white,
    fontSize: 12,
  },
});
