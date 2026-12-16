import Ionicons from "@expo/vector-icons/Ionicons";
import MaterialCommunityIcons from "@expo/vector-icons/MaterialCommunityIcons";
import { Image } from "expo-image";
import { router, useLocalSearchParams } from "expo-router";
import { useState } from "react";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import Animated, { FadeInRight, FadeInUp, LinearTransition, useSharedValue } from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { ConfirmDeleteSheet } from "@/components/confirm-delete-sheet";
import { CookModeCard } from "@/components/cook-mode-card";
import { IngredientsList } from "@/components/ingredients-list";
import { RecipeStats } from "@/components/recipe-stats";
import { StateMessage } from "@/components/state-message";
import { StepsList } from "@/components/steps-list";
import { usePersonalRecipe } from "@/hooks/use-personal-recipe";
import { usePhotoHeight } from "@/hooks/use-photo-height";
import { PersonalRecipe, formatRecipeDate } from "@/models/personal-recipe";
import { RECIPE_CATEGORY_LABELS } from "@/models/recipe";
import { COLORS } from "@/theme/colors";

// Animations d'entrée, identiques à la fiche du catalogue
const STEP = 80; // décalage entre deux blocs, en millisecondes
const DURATION = 550;

// Écran 07b : lecture d'une de mes recettes (en temps réel).
export default function PersonalRecipeScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { state, retry, remove } = usePersonalRecipe(id);

  if (state.status === "loading") return <StateMessage variant="loading" message="Loading the recipe..." />;
  if (state.status === "error") return <StateMessage variant="error" message={state.message} onRetry={retry} />;
  if (state.status === "not-found") return <StateMessage variant="empty" message="This recipe was deleted." />;
  return <PersonalRecipeDetails recipe={state.recipe} onDelete={remove} />;
}

function PersonalRecipeDetails({
  recipe,
  onDelete,
}: {
  recipe: PersonalRecipe;
  onDelete: () => Promise<string | null>;
}) {
  const insets = useSafeAreaInsets();
  const photoHeight = usePhotoHeight();
  const canCook = recipe.steps.length > 0;

  const isDeleteSheetOpen = useSharedValue(false);
  const [deleting, setDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState<string | null>(null);

  const edit = () => router.push({ pathname: "/personal-recipes/[id]/edit", params: { id: recipe.id } });
  const cook = () => router.push({ pathname: "/personal-recipes/[id]/cook", params: { id: recipe.id } });

  const askDelete = () => {
    setDeleteError(null);
    isDeleteSheetOpen.value = true;
  };

  const cancelDelete = () => {
    isDeleteSheetOpen.value = false;
    setDeleteError(null);
  };

  const confirmDelete = async () => {
    setDeleting(true);
    const error = await onDelete();
    setDeleting(false);
    if (error) {
      setDeleteError(error);
      return;
    }
    isDeleteSheetOpen.value = false;
    // retour à l'historique (07)
    if (router.canGoBack()) router.back();
    else router.replace("/personal-recipes");
  };

  return (
    <View style={styles.screen}>
      <ScrollView style={styles.scroll} contentContainerStyle={styles.content}>
        {/* Mêmes animations d'entrée que la fiche d'une recette du catalogue (recipes/[id]) :
            chaque bloc apparaît l'un après l'autre, décalé de STEP ms */}
        <Animated.Text
          entering={FadeInUp.delay(0 * STEP).duration(DURATION)}
          style={styles.title}
          accessibilityRole="header"
        >
          {recipe.title}
        </Animated.Text>

        <Animated.View
          entering={FadeInUp.delay(1 * STEP).duration(DURATION)}
          style={[styles.photo, { height: photoHeight }]}
        >
          {recipe.imageUrl ? (
            <Image
              source={recipe.imageUrl}
              style={StyleSheet.absoluteFill}
              contentFit="cover"
              transition={200}
              accessibilityLabel={recipe.title}
            />
          ) : (
            <Text style={styles.noPhoto}>No photo</Text>
          )}
        </Animated.View>

        <View style={styles.tags}>
          {recipe.categories.map((category, index) => (
            <Animated.Text
              key={category}
              entering={FadeInRight.delay(3 * STEP + index * 80).duration(DURATION)}
              style={styles.categoryTag}
            >
              {RECIPE_CATEGORY_LABELS[category]}
            </Animated.Text>
          ))}
          <Animated.Text
            entering={FadeInRight.delay(3 * STEP + recipe.categories.length * 80).duration(DURATION)}
            style={styles.date}
          >
            Added {formatRecipeDate(recipe.createdAt)}
          </Animated.Text>
        </View>

        <Animated.View entering={FadeInRight.delay(4 * STEP).duration(DURATION)}>
          <RecipeStats
            origin={recipe.origin}
            ingredientsCount={recipe.ingredients.length}
            stepsCount={recipe.steps.length}
          />
        </Animated.View>

        {recipe.ingredients.length > 0 && (
          <Animated.View entering={FadeInUp.delay(5 * STEP).duration(DURATION)}>
            <IngredientsList ingredients={recipe.ingredients} />
          </Animated.View>
        )}

        {/* layout : la section glisse en douceur quand la liste d'ingrédients est repliée */}
        <Animated.View
          layout={LinearTransition}
          entering={FadeInUp.delay(6 * STEP).duration(DURATION)}
          style={styles.stepsSection}
        >
          {canCook ? (
            <CookModeCard onPress={cook} />
          ) : (
            <Text style={styles.noSteps}>Add steps to use the cooking mode.</Text>
          )}
          {canCook && <StepsList steps={recipe.steps} />}
        </Animated.View>
      </ScrollView>

      {/* Barre du bas : supprimer, modifier, commencer la cuisine */}
      <View style={[styles.footer, { paddingBottom: Math.max(insets.bottom, 12) + 8 }]}>
        <View style={styles.footerInner}>
          <Pressable
            onPress={askDelete}
            accessibilityRole="button"
            accessibilityLabel="Delete the recipe"
            style={({ pressed }) => [styles.squareButton, styles.deleteButton, pressed && styles.pressed]}
          >
            <Ionicons name="trash-outline" size={20} color={COLORS.red} />
          </Pressable>
          <Pressable
            onPress={edit}
            accessibilityRole="button"
            accessibilityLabel="Edit the recipe"
            style={({ pressed }) => [styles.squareButton, pressed && styles.pressed]}
          >
            <Ionicons name="pencil" size={20} color={COLORS.greyDark} />
          </Pressable>
          <Pressable
            onPress={cook}
            disabled={!canCook}
            accessibilityRole="button"
            accessibilityState={{ disabled: !canCook }}
            style={({ pressed }) => [
              styles.cookButton,
              !canCook && styles.cookDisabled,
              pressed && canCook && styles.cookPressed,
            ]}
          >
            <MaterialCommunityIcons name="chef-hat" size={20} color={COLORS.white} />
            <Text style={styles.cookText}>Start cooking</Text>
          </Pressable>
        </View>
      </View>

      <ConfirmDeleteSheet
        isOpen={isDeleteSheetOpen}
        recipeTitle={recipe.title}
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
  scroll: {
    flex: 1,
  },
  // Sur le web / tablette, le contenu reste centré (comme la fiche du catalogue)
  content: {
    width: "100%",
    maxWidth: 720,
    alignSelf: "center",
    paddingHorizontal: 20,
    paddingTop: 12,
    paddingBottom: 32,
    gap: 18,
  },
  title: {
    fontSize: 26,
    color: COLORS.ink,
  },
  photo: {
    width: "100%",
    borderRadius: 18,
    overflow: "hidden",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: COLORS.background,
  },
  noPhoto: {
    fontSize: 12,
    color: COLORS.grey,
  },
  tags: {
    flexDirection: "row",
    flexWrap: "wrap",
    alignItems: "center",
    gap: 8,
  },
  categoryTag: {
    paddingVertical: 5,
    paddingHorizontal: 11,
    borderRadius: 999,
    overflow: "hidden",
    fontSize: 12,
    fontWeight: "600",
    color: COLORS.white,
    backgroundColor: COLORS.orange,
  },
  date: {
    fontSize: 12,
    color: COLORS.grey,
  },
  stepsSection: {
    gap: 14,
  },
  noSteps: {
    fontSize: 13,
    color: COLORS.grey,
  },
  footer: {
    paddingTop: 12,
    paddingHorizontal: 20,
    borderTopWidth: 1,
    borderTopColor: COLORS.line,
    backgroundColor: COLORS.white,
  },
  footerInner: {
    flexDirection: "row",
    gap: 10,
    width: "100%",
    maxWidth: 720,
    alignSelf: "center",
  },
  squareButton: {
    width: 50,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 14,
    borderWidth: 1,
    borderColor: COLORS.line,
    backgroundColor: COLORS.white,
  },
  deleteButton: {
    borderColor: COLORS.pink,
  },
  pressed: {
    backgroundColor: COLORS.background,
  },
  cookButton: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    padding: 14,
    borderRadius: 14,
    backgroundColor: COLORS.orange,
  },
  cookPressed: {
    backgroundColor: COLORS.orangeDark,
  },
  cookDisabled: {
    backgroundColor: COLORS.greyLight,
  },
  cookText: {
    fontSize: 15,
    fontWeight: "500",
    color: COLORS.white,
  },
});
