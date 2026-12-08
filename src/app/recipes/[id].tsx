import { RecipeStats } from "@/components/recipe-stats";
import { StateMessage } from "@/components/state-message";
import { useRecipe } from "@/hooks/use-recipe";
import { Recipe, RECIPE_CATEGORY_LABELS } from "@/models/recipe";
import { COLORS } from "@/theme/colors";
import { Image } from "expo-image";
import { Stack, useLocalSearchParams } from "expo-router";
import { ScrollView, StyleSheet, Text, View } from "react-native";

export default function RecipePage() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const state = useRecipe(id);

  if (state.status === "loading") return <StateMessage variant="loading" />;
  if (state.status === "error") return <StateMessage variant="loading" />;
  return <RecipeDetails recipe={state.recipe} />;
}

function RecipeDetails({ recipe }: { recipe: Recipe }) {
  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content}>
      <Stack.Screen options={{ title: recipe.title }} />
      <Text style={styles.title}>{recipe.title}</Text>
      <Image
        source={recipe.imageUrl}
        style={styles.image}
        contentFit="cover" // l'image remplit tout le cadre (quitte à être rognée) sans être déformée
        transition={200} // fondu de 200 ms quand l'image arrive
        accessibilityIgnoresInvertColors
      />
      <View style={styles.tags}>
        <Text style={[styles.tag, styles.categoryTag]}>
          {RECIPE_CATEGORY_LABELS[recipe.category]}
        </Text>
        {/*si tags est undefined on appelle pas .map*/}
        {recipe.tags?.map((tag) => (
          <Text key={tag} style={styles.tag}>
            {tag}
          </Text>
        ))}
      </View>

      <RecipeStats
        origin={recipe.origin}
        ingredientsCount={recipe.ingredients.length}
        stepsCount={recipe.steps.length}
      ></RecipeStats>

      {recipe.ingredients.map((ingredient, index) => (
        <Text key={index}>
          {ingredient.measure ? `${ingredient.measure} ` : ""}
          {ingredient.name}
        </Text>
      ))}
      {recipe.steps.map((step, index) => (
        <Text key={index}>{`${index + 1} ${step}`}</Text>
      ))}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: COLORS.white,
  },
  content: {
    paddingHorizontal: 20,
    paddingTop: 12,
    paddingBottom: 40,
    gap: 18,
  },
  title: {
    fontSize: 26,
    color: COLORS.ink,
  },
  image: {
    width: "100%",
    aspectRatio: 4 / 3,
    borderRadius: 18,
    backgroundColor: COLORS.background, // quand l'image n'est pas encore chargée comme ça on a un fond gris
  },
  tags: {
    flexDirection: "row",
    flexWrap: "wrap", // quand y'en a trop pour tenir sur une ligne, on passe à la ligne suivante
    gap: 8,
  },
  tag: {
    paddingVertical: 5,
    paddingHorizontal: 11,
    borderRadius: 999,
    overflow: "hidden", // pour masquer le texte si jamais il dépasse
    backgroundColor: COLORS.background,
    color: COLORS.greyDark,
    fontSize: 12,
  },
  categoryTag: {
    backgroundColor: COLORS.orange,
    color: COLORS.white,
    fontWeight: "600",
  },
});
