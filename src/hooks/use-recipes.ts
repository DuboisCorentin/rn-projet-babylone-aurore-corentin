import { useEffect, useState } from "react";

import { Recipe } from "@/models/recipe";
import { fetchRecipes } from "@/services/recipes-service";

export type RecipesState =
  | { status: "loading" }
  | { status: "error"; message: string }
  | { status: "success"; recipes: Recipe[] };

// Contrôleur : charge les recettes et expose un état que la vue sait
// afficher
export function useRecipes() {
  const [state, setState] = useState<RecipesState>({status: "loading",});
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let cancelled = false;
    fetchRecipes()
      .then((recipes) => {
        if (!cancelled) setState({ status: "success", recipes });
      })
      .catch(() => {
        if (!cancelled)
          setState({
            status: "error",
            message: "Échec du chargement des recettes",
          });
      });
    return () => {
      cancelled = true;
    };
  }, [attempt]);

  const reload = () => {
    setState({ status: "loading" });
    setAttempt((n) => n + 1);
  };

  return { state, reload };
}
