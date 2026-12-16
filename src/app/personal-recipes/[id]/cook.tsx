import { router, useLocalSearchParams } from "expo-router";

import { CookModeView } from "@/components/cook-mode-view";
import { StateMessage } from "@/components/state-message";
import { useCookMode } from "@/hooks/use-cook-mode";
import { usePersonalRecipe } from "@/hooks/use-personal-recipe";
import { CookStep, toCookSteps } from "@/models/cook-mode";

// Mode cuisine pas à pas d'une de mes recettes (ouvert depuis l'écran 07b).
export default function CookPersonalRecipeScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { state, retry } = usePersonalRecipe(id);

  const quit = () => {
    if (router.canGoBack()) router.back();
    else router.replace({ pathname: "/personal-recipes/[id]", params: { id } });
  };

  if (state.status === "loading") return <StateMessage variant="loading" />;
  if (state.status === "error") return <StateMessage variant="error" message={state.message} onRetry={retry} />;
  if (state.status === "not-found" || state.recipe.steps.length === 0) {
    return <StateMessage variant="empty" message="This recipe has no steps to follow." />;
  }

  const steps = toCookSteps(state.recipe.steps, state.recipe.ingredients);
  return <CookMode title={state.recipe.title} steps={steps} onQuit={quit} />;
}

// Composant séparé : useCookMode n'est appelé qu'une fois les étapes connues.
function CookMode({ title, steps, onQuit }: { title: string; steps: CookStep[]; onQuit: () => void }) {
  const cook = useCookMode(steps);
  return <CookModeView recipeTitle={title} cook={cook} onQuit={onQuit} />;
}
