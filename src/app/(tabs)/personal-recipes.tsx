import { router } from "expo-router";
import { useState } from "react";
import { FlatList, StyleSheet, Text, View } from "react-native";
import { useSharedValue } from "react-native-reanimated";

import { ConfirmDeleteSheet } from "@/components/confirm-delete-sheet";
import { CreateRecipeCard } from "@/components/create-recipe-card";
import { PersonalRecipeRow } from "@/components/personal-recipe-row";
import { StateMessage } from "@/components/state-message";
import { usePersonalRecipes } from "@/hooks/use-personal-recipes";
import { PersonalRecipe } from "@/models/personal-recipe";
import { COLORS } from "@/theme/colors";

// Écran 07 : historique de mes recettes + bouton pour en créer une.
export default function PersonalRecipesScreen() {
  const { state, retry, remove } = usePersonalRecipes();

  // Recette en attente de confirmation de suppression
  const isDeleteSheetOpen = useSharedValue(false);
  const [toDelete, setToDelete] = useState<PersonalRecipe | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState<string | null>(null);

  const askDelete = (recipe: PersonalRecipe) => {
    setToDelete(recipe);
    setDeleteError(null);
    isDeleteSheetOpen.value = true;
  };

  const cancelDelete = () => {
    isDeleteSheetOpen.value = false;
    setDeleteError(null);
  };

  const confirmDelete = async () => {
    if (!toDelete) return;
    setDeleting(true);
    const error = await remove(toDelete.id);
    setDeleting(false);
    if (error) {
      setDeleteError(error); // la sheet reste ouverte avec le message
      return;
    }
    // onSnapshot retire la recette de la liste tout seul
    isDeleteSheetOpen.value = false;
  };

  const recipes = state.status === "success" ? state.recipes : [];

  let emptyContent;
  if (state.status === "loading") {
    emptyContent = <StateMessage variant="loading" message="Loading your recipes..." />;
  } else if (state.status === "error") {
    emptyContent = <StateMessage variant="error" message={state.message} onRetry={retry} />;
  } else {
    emptyContent = <Text style={styles.empty}>No recipes added yet</Text>;
  }

  const countLabel =
    state.status === "success"
      ? `${recipes.length} recipe${recipes.length > 1 ? "s" : ""}`
      : "";

  return (
    <View style={styles.screen}>
      <FlatList
        style={styles.list}
        contentContainerStyle={styles.container}
        data={recipes}
        keyExtractor={(recipe) => recipe.id}
        ListHeaderComponent={
          <View style={styles.header}>
            <View style={styles.titleRow}>
              <Text style={styles.title} accessibilityRole="header">
                My recipes
              </Text>
              <Text style={styles.count}>{countLabel}</Text>
            </View>

            <CreateRecipeCard onPress={() => router.push("/personal-recipes/new")} />

            <View style={styles.historyHeader}>
              <Text style={styles.historyTitle}>History</Text>
              {recipes.length > 0 && <Text style={styles.historyHint}>Tap a recipe to open it</Text>}
            </View>
          </View>
        }
        ListEmptyComponent={emptyContent}
        renderItem={({ item }) => (
          <PersonalRecipeRow
            recipe={item}
            onOpen={() => router.push({ pathname: "/personal-recipes/[id]", params: { id: item.id } })}
            onEdit={() =>
              router.push({ pathname: "/personal-recipes/[id]/edit", params: { id: item.id } })
            }
            onDelete={() => askDelete(item)}
          />
        )}
      />

      <ConfirmDeleteSheet
        isOpen={isDeleteSheetOpen}
        recipeTitle={toDelete?.title ?? ""}
        deleting={deleting}
        error={deleteError}
        onConfirm={confirmDelete}
        onCancel={cancelDelete}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: COLORS.white,
  },
  list: {
    flex: 1,
  },
  // Sur le web / tablette, la liste reste centrée et pas trop large
  container: {
    flexGrow: 1,
    width: "100%",
    maxWidth: 560,
    alignSelf: "center",
    paddingHorizontal: 20,
    paddingTop: 12,
    paddingBottom: 24,
  },
  header: {
    gap: 20,
  },
  titleRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "baseline",
    paddingTop: 8,
  },
  title: {
    fontSize: 26,
    color: COLORS.ink,
  },
  count: {
    fontSize: 13,
    color: COLORS.grey,
  },
  historyHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "baseline",
    paddingBottom: 6,
  },
  historyTitle: {
    fontSize: 15,
    fontWeight: "500",
    color: COLORS.ink,
  },
  historyHint: {
    fontSize: 12,
    color: COLORS.grey,
  },
  empty: {
    paddingVertical: 28,
    textAlign: "center",
    fontSize: 13,
    color: COLORS.grey,
  },
});
