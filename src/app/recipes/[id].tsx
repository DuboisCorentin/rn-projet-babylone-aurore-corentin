import { Stack } from "expo-router";
import { ScrollView } from "react-native";

// IL FAUT AJOUTER UN PARAMETRE recipe, DE TYPE Recipe
function RecipeDetails() {
  return (
    <ScrollView>
      <Stack.Screen /* options={{ title: recipe.title }} */ />
    </ScrollView>
  );
}
