import { useEffect, useState } from "react";

import { PersonalRecipe } from "@/models/personal-recipe";
import { deletePersonalRecipe, recipeErrorMessage, subscribeToPersonalRecipe} from "@/services/personal-recipes-service";
import { useAuth } from "./use-auth";

export type PersonalRecipeState =
  | { status: "loading" }
  | { status: "error"; message: string }
  | { status: "not-found" } // supprimée (ici ou sur un autre appareil) ou id inconnu
  | { status: "success"; recipe: PersonalRecipe };

type KeyedState = { key: string; state: PersonalRecipeState };

// Details de notre recette perso
// Une recette en temps réel (écran de lecture 07b) : si elle est modifiée
// ou supprimée ailleurs, l'écran se met à jour tout seul.
export function usePersonalRecipe(recipeId: string) {
  const { user } = useAuth();
  const userid = user?.userid;
  const [attempt, setAttempt] = useState(0);
  const [result, setResult] = useState<KeyedState | null>(null);

  const key = `${userid}:${recipeId}:${attempt}`;

  useEffect(() => {
    if (!userid) return;
    return subscribeToPersonalRecipe(
      userid,
      recipeId,
      (recipe) =>
        setResult({
          key,
          state: recipe ? { status: "success", recipe } : { status: "not-found" },
        }),
      (error) => setResult({ key, state: { status: "error", message: recipeErrorMessage(error) } }),
    );
  }, [userid, recipeId, key]);

  const state: PersonalRecipeState =
    result && result.key === key ? result.state : { status: "loading" };

  const retry = () => setAttempt((a) => a + 1);

  // Renvoie null si la suppression a réussi, sinon le message d'erreur.
  const remove = async (): Promise<string | null> => {
    if (!userid) return "You must be signed in.";
    try {
      await deletePersonalRecipe(userid, recipeId);
      return null;
    } catch (error) {
      return recipeErrorMessage(error);
    }
  };

  return { state, retry, remove };
}
