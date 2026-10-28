import { Recipe } from "@/models/recipe";

const API_URL = "https://www.themealdb.com/api/json/v1/1";

type RecipeResponse = {
  idMeal: string;
  strMeal: string;
  strCategory: string;
  strCountry: string;
  strMealThumb: string | null;
  strInstructions: string;
  // L'API renvoie toujours 20 ingrédients et 20 mesures, meme si la recette en nécessite moins (dans ce cas les ingrédients vides sont soit représentés par null ou par une string vide)
  // ici on utilise des index signatures :
  //            Pour chaque clés "strIngredient1", "strIngredient2", "strIngredient15", etc. La valeur est soit string soit null.
  // ATTENTION les ingrédients/mesures vides peuvent etre représentées par : " ". La chaine n'est pas vide elle a un espace. Bien pensé à trim avant de vérifier si une chaine est vide.
  [key: `strIngredient${number}`]: string | null;
  [key: `strMeasure${number}`]: string | null;
};

function toRecipe(response: RecipeResponse): Recipe {
  // TODO : créer un Recipe à partir du type RecipeResponse (réponse de l'API)
}

export async function fetchRecipesBySearch(
  elementSearched: string,
): Promise<Recipe[]> {
  const url = `${API_URL}/search.php?s=${elementSearched.trim()}`; // l'API n'a pas d'endpoint pour récupérer toutes les recettes
  const response = await fetch(url);
  if (!response.ok) throw new Error(`Erreur HTTP ${response.status}`);

  const data: RecipeResponse[] = await response.json();
  return data.map(toRecipe);
}
