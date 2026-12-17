import { useEffect, useState } from "react";

import { Recipe } from "@/models/recipe";
import { fetchSingleRecipe } from "@/services/recipes-service";

export type RecipeState =
  | { status: "loading" }
  | { status: "error"; message: string }
  | { status: "success"; recipe: Recipe };

// Chaque résultat est rangé avec la clé (recette + tentative) qui l'a produit :
// si l'id change, l'ancienne recette n'est plus affichée et on repasse en "loading"
type KeyedState = { key: string; state: RecipeState };

export function useRecipe(id: string) {
  const [attempt, setAttempt] = useState(0);
  const [result, setResult] = useState<KeyedState | null>(null);

  const key = `${id}:${attempt}`;

  useEffect(() => {
    let cancelled = false;
    fetchSingleRecipe(id)
      .then((recipe) => {
        if (cancelled) return;
        setResult({
          key,
          state: recipe
            ? { status: "success", recipe }
            : { status: "error", message: "Recipe not found" },
        });
      })
      .catch(() => {
        if (!cancelled)
          setResult({ key, state: { status: "error", message: "Failed to load the recipe" } });
      });
    return () => {
      cancelled = true;
    };
  }, [id, key]);

  const state: RecipeState =
    result && result.key === key ? result.state : { status: "loading" };

  const retry = () => setAttempt((n) => n + 1);

  return { state, retry };
}
