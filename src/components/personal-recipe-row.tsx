import Ionicons from "@expo/vector-icons/Ionicons";
import { Image } from "expo-image";
import { Pressable, StyleSheet, Text, View } from "react-native";

import { PersonalRecipe, formatRecipeDate } from "@/models/personal-recipe";
import { RECIPE_CATEGORY_LABELS } from "@/models/recipe";
import { COLORS } from "@/theme/colors";

type PersonalRecipeRowProps = {
  recipe: PersonalRecipe;
  onOpen: () => void;
  onEdit: () => void;
  onDelete: () => void;
};

// Une ligne de l'historique (écran 07) : miniature, titre, catégorie + date,
// boutons modifier et supprimer. Composant pur : il ne fait que prévenir l'écran.
export function PersonalRecipeRow({ recipe, onOpen, onEdit, onDelete }: PersonalRecipeRowProps) {
  const firstCategory = recipe.categories[0];
  const categoryLabel = firstCategory ? RECIPE_CATEGORY_LABELS[firstCategory] : "";
  const moreCategories = recipe.categories.length > 1 ? ` +${recipe.categories.length - 1}` : "";

  return (
    <View style={styles.row}>
      <Pressable
        onPress={onOpen}
        accessibilityRole="button"
        accessibilityLabel={`Open ${recipe.title}`}
        style={({ pressed }) => [styles.main, pressed && styles.pressed]}
      >
        <View style={styles.thumbnail}>
          {recipe.imageUrl ? (
            <Image source={recipe.imageUrl} style={styles.image} contentFit="cover" transition={150} />
          ) : (
            <Ionicons name="image-outline" size={22} color={COLORS.greyLight} />
          )}
        </View>
        <View style={styles.texts}>
          <Text style={styles.title} numberOfLines={1}>
            {recipe.title}
          </Text>
          <Text style={styles.meta} numberOfLines={1}>
            {categoryLabel}
            {moreCategories}
            {"   "}
            {formatRecipeDate(recipe.createdAt)}
          </Text>
        </View>
      </Pressable>

      <Pressable
        onPress={onEdit}
        accessibilityRole="button"
        accessibilityLabel={`Edit ${recipe.title}`}
        hitSlop={4}
        style={({ pressed }) => [styles.iconButton, styles.editButton, pressed && styles.editPressed]}
      >
        <Ionicons name="pencil" size={16} color={COLORS.greyDark} />
      </Pressable>
      <Pressable
        onPress={onDelete}
        accessibilityRole="button"
        accessibilityLabel={`Delete ${recipe.title}`}
        hitSlop={4}
        style={({ pressed }) => [styles.iconButton, styles.deleteButton, pressed && styles.deletePressed]}
      >
        <Ionicons name="trash-outline" size={16} color={COLORS.red} />
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.line,
  },
  main: {
    flex: 1,
    minWidth: 0, // sinon le titre long pousse les boutons hors de l'écran
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    paddingVertical: 12,
  },
  pressed: {
    opacity: 0.6,
  },
  thumbnail: {
    width: 56,
    height: 56,
    borderRadius: 10,
    overflow: "hidden",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: COLORS.background,
  },
  image: {
    width: "100%",
    height: "100%",
  },
  texts: {
    flex: 1,
    minWidth: 0,
    gap: 4,
  },
  title: {
    fontSize: 14,
    fontWeight: "500",
    color: COLORS.ink,
  },
  meta: {
    fontSize: 11,
    color: COLORS.grey,
  },
  iconButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: "center",
    justifyContent: "center",
  },
  editButton: {
    backgroundColor: COLORS.background,
  },
  editPressed: {
    backgroundColor: COLORS.line,
  },
  deleteButton: {
    backgroundColor: COLORS.pink,
  },
  deletePressed: {
    opacity: 0.7,
  },
});
