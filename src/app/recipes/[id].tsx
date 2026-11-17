import { StateMessage } from "@/components/state-message";
import { useRecipe } from "@/hooks/use-recipe";
import { Recipe } from "@/models/recipe";
import { Stack, useLocalSearchParams } from "expo-router";
import { ScrollView, Text, View } from "react-native";

export default function RecipePage() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const state = useRecipe(id);

  if (state.status === "loading") return <StateMessage variant="loading" />;
  if (state.status === "error") return <StateMessage variant="loading" />;
  return <RecipeDetails recipe={state.recipe} />;
}

// IL FAUT AJOUTER UN PARAMETRE recipe, DE TYPE Recipe
function RecipeDetails({ recipe }: { recipe: Recipe }) {
  return (
    <ScrollView>
      <Stack.Screen options={{ title: recipe.title }} />
      <View>
        <Text>{recipe.title}</Text>
      </View>
    </ScrollView>
  );
}
