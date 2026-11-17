import { useEffect, useState } from "react";

import { Recipe } from "@/models/recipe";
import { fetchSingleRecipe } from "@/services/recipes-service";

export type RecipeState =
  | { status: "loading" }
  | { status: "error"; message: string}
  | { status: "success"; recipe: Recipe };

export function useRecipe(id: string) {
  const [state, setState] = useState<RecipeState>({status: "loading",});
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let cancelled = false;
    fetchSingleRecipe(id).then((recipe) => {
        if (!cancelled)
            setState(
                recipe
                    ? {status: "success", recipe}
                    : {status: "error", message: "Recipe not found"}
            );
    });
    return () => {
        cancelled = true;
    };
  }, [id, attempt]); // useEffect s'effectue au démarrage + avec l'id ou le reload

  const reload = () => {
    setState({ status: "loading" });
    setAttempt((n) => n + 1);
  };

  return {state, reload};
}