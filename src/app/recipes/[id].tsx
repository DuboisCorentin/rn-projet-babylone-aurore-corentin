import { StateMessage } from "@/components/state-message";
import { useRecipe } from "@/hooks/use-recipe";
import { Recipe } from "@/models/recipe";
import { COLORS } from "@/theme/colors";
import { Image } from "expo-image";
import { Stack, useLocalSearchParams } from "expo-router";
import { ScrollView, StyleSheet, Text, View } from "react-native";

export default function RecipePage() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { state, reload } = useRecipe(id);

  if (state.status === "loading") return <StateMessage variant="loading" />;
  if (state.status === "error")
    return (
      <StateMessage variant="error" message={state.message} onRetry={reload} />
    );
  return <RecipeDetails recipe={state.recipe} />;
}

function RecipeDetails({ recipe }: { recipe: Recipe }) {
  return (
    <ScrollView>
      <Stack.Screen options={{ title: recipe.title }} />
      <View style={styles.header}>
        <Text style={styles.heading}>{recipe.title}</Text>
        <Image
          source={recipe.imageUrl}
          style={styles.image}
          contentFit="cover"
          transition={200}
          accessibilityIgnoresInvertColors
        />
        <Text>{recipe.origin}</Text>

        {recipe.ingredients.map((ingredient, index) => (
          <Text key={index}>
            {ingredient.measure ? `${ingredient.measure} ` : ""}
            {ingredient.name}
          </Text>
        ))}

        {recipe.steps.map((step, index) => (
          <Text key={index}>{`${index + 1} ${step}`}</Text>
        ))}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  image: {
    width: "100%",
    aspectRatio: 16 / 9,
  },
  screen: {
    flex: 1,
    backgroundColor: COLORS.white,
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
