import { Pressable, StyleSheet, Text, View } from "react-native";
import { FavoritesCount } from "@/components/favorites-count";
import { FavoritesProvider } from "@/context/use-favorites-context";
import { useFavorites } from "@/hooks/use-favorites";
import { Recipe } from "@/models/recipe";

const SAMPLE_RECIPES: Recipe[] = [
  {
    id: "sample-1",
    title: "Tarte aux pommes",
    imageUrl: "",
    category: "dessert",
    ingredients: [],
    steps: [],
  },
  {
    id: "sample-2",
    title: "Poulet rôti",
    imageUrl: "",
    category: "chicken",
    ingredients: [],
    steps: [],
  },
];

function FavoritesContent() {
  const { favorites, isFavorite, toggleFavorite } = useFavorites();
  return (
    <View style={styles.container}>
      <FavoritesCount />
      {SAMPLE_RECIPES.map((recipe) => (
        <Pressable key={recipe.id} style={styles.button} 
          onPress={() => toggleFavorite(recipe)} >
          {isFavorite(recipe.id) && <Text>Retirer {recipe.title}</Text>}
          {!isFavorite(recipe.id) && <Text>Ajouter {recipe.title}</Text>}
        </Pressable>))}
      {favorites.length === 0 && <Text>pas de favori pour le moment</Text>}
      {favorites.map((favorite) => (
        <Text key={favorite.recipeId}> ♥ {favorite.title}</Text>
      ))}
    </View>
  );
}

export default function FavoritesScreen() {
  return (
    <FavoritesProvider>
      <FavoritesContent />
    </FavoritesProvider>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    gap: 12,
  },

  button: {
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: "#8C90B4",
  },
});
