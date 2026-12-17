import { useState } from "react";
import { FlatList, StyleSheet, Text, View } from "react-native";

import { CatalogSkeleton } from "@/components/catalog-skeleton";
import { RecipeCard } from "@/components/recipe-card";
import { RecipeFiltersBar } from "@/components/recipe-filters-bar";
import { StateMessage } from "@/components/state-message";

import { useAreas } from "@/hooks/use-areas";
import { useAuth } from "@/hooks/use-auth";
import { useColumns } from "@/hooks/use-columns";
import { useFavorites } from "@/hooks/use-favorites";
import { useRecipeFilters } from "@/hooks/use-recipe-filters";
import { useRecipes } from "@/hooks/use-recipes";
import { useUser } from "@/hooks/use-user";

import { Recipe } from "@/models/recipe";
import { COLORS } from "@/theme/colors";
import { useRouter } from "expo-router";

const NO_RECIPES: Recipe[] = [];

export default function CatalogScreen() {
  const { state, reload } = useRecipes();
  const recipes = state.status === "success" ? state.recipes : NO_RECIPES;
  const { filters, updateFilters, visibleRecipes } = useRecipeFilters(recipes);
  const { isFavorite, toggleFavorite } = useFavorites();
  const columns = useColumns();
  const areas = useAreas();
  const router = useRouter();
  const { user } = useAuth();
  const { profile } = useUser(user?.userid);
  const [favoriteError, setFavoriteError] = useState("");

  // toggleFavorite renvoie un message d'erreur, vide si tout va bien
  const handleToggleFavorite = async (recipe: Recipe) => {
    setFavoriteError(await toggleFavorite(recipe));
  };

  const openRecipe = (id: string) =>
    router.push({ pathname: "/recipes/[id]", params: { id } });

  // Squelette animé (même disposition que la page) pendant le chargement du catalogue
  if (state.status === "loading") {
    return <CatalogSkeleton />;
  }

  if (state.status === "error") {
    return (
      <StateMessage variant="error" message={state.message} onRetry={reload} />
    );
  }

  const count = visibleRecipes.length;

  return (
    <View style={styles.screen}>
      {favoriteError !== "" && (
        <Text style={styles.error} accessibilityRole="alert">
          {favoriteError}
        </Text>
      )}
      <FlatList
        // FlatList ne change pas de nombre de colonnes à chaud :
        // changer sa key force un nouveau montage
        key={columns}
        data={visibleRecipes}
        numColumns={columns}
        keyExtractor={(recipe) => recipe.id}
        style={styles.list}
        contentContainerStyle={styles.container}
        keyboardShouldPersistTaps="handled"
        ListHeaderComponent={
          <View style={styles.header}>
            <View style={styles.headingRow}>
              <Text style={styles.heading}>
                {/* Tant que le profil n'est pas chargé, on affiche juste "Hello," */}
                Hello{profile ? ` ${profile.firstname}` : ""},{"\n"}what are we
                cooking tonight?
              </Text>
            </View>
            <RecipeFiltersBar
              filters={filters}
              onChange={updateFilters}
              countries={areas}
            />
            <Text style={styles.count}>
              {count} {count > 1 ? "recipes" : "recipe"}
            </Text>
          </View>
        }
        renderItem={({ item }) => (
          <View style={[styles.cell, { width: `${100 / columns}%` }]}>
            <RecipeCard
              recipe={item}
              isFavorite={isFavorite(item.id)}
              onToggleFavorite={handleToggleFavorite}
              onPress={openRecipe}
            />
          </View>
        )}
        ListEmptyComponent={
          <StateMessage
            variant="empty"
            message="No recipe matches your search."
          />
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: COLORS.white,
  },
  error: {
    padding: 12,
    textAlign: "center",
    fontSize: 13,
    color: COLORS.red,
  },
  list: {
    flex: 1,
  },
  container: {
    width: "100%",
    maxWidth: 1100,
    alignSelf: "center",
    padding: 8,
  },
  header: {
    gap: 16,
    padding: 8,
    paddingTop: 16,
  },
  headingRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  heading: {
    flex: 1,
    fontSize: 26,
    fontWeight: "500",
    color: COLORS.ink,
  },
  count: {
    fontSize: 13,
    color: COLORS.grey,
  },
  cell: {
    padding: 8,
  },
});
