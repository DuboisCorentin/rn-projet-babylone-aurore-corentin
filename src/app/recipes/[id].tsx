import { IngredientsList } from "@/components/ingredients-list";
import { RecipeStats } from "@/components/recipe-stats";
import { StateMessage } from "@/components/state-message";
import { StepsList } from "@/components/steps-list";
import { usePhotoHeight } from "@/hooks/use-photo-height";
import { useRecipe } from "@/hooks/use-recipe";
import { Recipe, RECIPE_CATEGORY_LABELS } from "@/models/recipe";
import { COLORS } from "@/theme/colors";
import { Image } from "expo-image";
import { Stack, useLocalSearchParams } from "expo-router";
import { ScrollView, StyleSheet, View } from "react-native";
import Animated, {
  FadeInRight,
  FadeInUp,
  LinearTransition,
} from "react-native-reanimated";

const DURATION_BETWEEN_SECTIONS_ANIMATIONS = 80; // en millisecondes

export default function RecipePage() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { state, retry } = useRecipe(id);

  if (state.status === "loading") return <StateMessage variant="loading" />;
  if (state.status === "error") return <StateMessage variant="error" message={state.message} onRetry={retry} />;
  return <RecipeDetails recipe={state.recipe} />;
}

function RecipeDetails({ recipe }: { recipe: Recipe }) {
  const photoHeight = usePhotoHeight(); // hauteur plafonnée sur tablette / web
  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content}>
      <Stack.Screen options={{ title: recipe.title }} />
      <Animated.Text
        entering={FadeInUp.delay(
          0 * DURATION_BETWEEN_SECTIONS_ANIMATIONS,
        ).duration(550)}
        style={styles.title}
      >
        {recipe.title}
      </Animated.Text>

      <Animated.View
        entering={FadeInUp.delay(
          1 * DURATION_BETWEEN_SECTIONS_ANIMATIONS,
        ).duration(550)}
      >
        <Image
          source={recipe.imageUrl}
          style={[styles.image, { height: photoHeight }]}
          contentFit="cover" // l'image remplit tout le cadre (quitte à être rognée) sans être déformée
          transition={200} // fondu de 200 ms quand l'image arrive
          accessibilityIgnoresInvertColors
        />
      </Animated.View>

      <View style={styles.tags}>
        <Animated.Text
          entering={FadeInRight.delay(
            3 * DURATION_BETWEEN_SECTIONS_ANIMATIONS,
          ).duration(550)}
          style={[styles.tag, styles.categoryTag]}
        >
          {RECIPE_CATEGORY_LABELS[recipe.category]}
        </Animated.Text>
        {/*si tags est undefined on appelle pas .map*/}
        {recipe.tags?.map((tag, index) => (
          <Animated.Text
            entering={FadeInRight.delay(
              3 * DURATION_BETWEEN_SECTIONS_ANIMATIONS + (index + 1) * 80,
            ).duration(550)}
            key={tag}
            style={styles.tag}
          >
            {tag}
          </Animated.Text>
        ))}
      </View>

      <Animated.View
        entering={FadeInRight.delay(
          4 * DURATION_BETWEEN_SECTIONS_ANIMATIONS,
        ).duration(550)}
      >
        <RecipeStats
          origin={recipe.origin}
          ingredientsCount={recipe.ingredients.length}
          stepsCount={recipe.steps.length}
        ></RecipeStats>
      </Animated.View>

      <Animated.View
        entering={FadeInUp.delay(
          5 * DURATION_BETWEEN_SECTIONS_ANIMATIONS,
        ).duration(550)}
      >
        <IngredientsList ingredients={recipe.ingredients} />
      </Animated.View>

      <Animated.View
        layout={LinearTransition}
        entering={FadeInUp.delay(
          6 * DURATION_BETWEEN_SECTIONS_ANIMATIONS,
        ).duration(550)}
      >
        <StepsList steps={recipe.steps} />
      </Animated.View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: COLORS.white,
  },
  content: {
    width: "100%", // sans ça, alignSelf réduit la page à la largeur de son texte
    paddingHorizontal: 20,
    maxWidth: 720,
    alignSelf: "center",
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
