import { Image } from "expo-image";
import { StyleSheet, Text, View } from "react-native";
import { Favorite } from "@/models/favorite";
import { RECIPE_CATEGORY_LABELS } from "@/models/recipe";
import { COLORS } from "@/theme/colors";

// la carte d'un favori : la photo, la catégorie et le titre de la recette

export function FavoriteCard({ favorite }: { favorite: Favorite }) {
  return (
    <View style={styles.card}>
      <Image
        source={favorite.imageUrl}
        style={StyleSheet.absoluteFill}
        contentFit="cover"
      />

      {/* le dégradé sombre qui rend le texte lisible sur la photo */}
      <View style={styles.gradient} />

      <View style={styles.content}>
        <Text style={styles.category}>
          {RECIPE_CATEGORY_LABELS[favorite.category]}
        </Text>
        <Text style={styles.title} numberOfLines={2}>
          {favorite.title}
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    aspectRatio: 16 / 10,
    borderRadius: 20,
    overflow: "hidden",
    justifyContent: "flex-end",
    backgroundColor: COLORS.background,
  },

  gradient: {
    ...StyleSheet.absoluteFill,
    backgroundImage: COLORS.photoGradient,
  },

  content: {
    padding: 16,
    gap: 8,
  },

  category: {
    alignSelf: "flex-start",
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderRadius: 12,
    overflow: "hidden",
    backgroundColor: COLORS.orange,
    color: COLORS.white,
    fontSize: 11,
    fontWeight: "600",
  },

  title: {
    color: COLORS.white,
    fontSize: 19,
    fontWeight: "600",
  },
});
