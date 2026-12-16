import { useEffect, useState } from "react";

import { PersonalRecipe } from "@/models/personal-recipe";
import { deletePersonalRecipe, recipeErrorMessage, subscribeToPersonalRecipes} from "@/services/personal-recipes-service";
import { useAuth } from "./use-auth";

export type PersonalRecipesState =
  | { status: "loading" }
  | { status: "error"; message: string }
  | { status: "success"; recipes: PersonalRecipe[] };

// Chaque résultat est rangé avec la clé (utilisateur + tentative) qui l'a produit :
// si la clé a changé (autre compte, bouton Retry), l'ancien résultat est ignoré
// et l'écran repasse en "loading" sans setState synchrone dans l'effet.
type KeyedState = { key: string; state: PersonalRecipesState };

// Liste en temps réel des recettes de l'utilisateur connecté (écran 07).
export function usePersonalRecipes() {
  const { user } = useAuth();
  const userid = user?.userid;
  const [attempt, setAttempt] = useState(0);
  const [result, setResult] = useState<KeyedState | null>(null);

  const key = `${userid}:${attempt}`;

  useEffect(() => {
    if (!userid) return;
    // abonnement au montage, désabonnement (valeur renvoyée) au démontage
    return subscribeToPersonalRecipes(
      userid,
      (recipes) => setResult({ key, state: { status: "success", recipes } }),
      (error) => setResult({ key, state: { status: "error", message: recipeErrorMessage(error) } }),
    );
  }, [userid, key]);

  const state: PersonalRecipesState =
    result && result.key === key ? result.state : { status: "loading" };

  // Relance l'abonnement après une erreur
  const retry = () => setAttempt((a) => a + 1);

  // Supprime une recette. Renvoie null si tout va bien, sinon le message d'erreur.
  // Pas besoin de mettre à jour la liste : onSnapshot le fait tout seul.
  const remove = async (recipeId: string): Promise<string | null> => {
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
