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
