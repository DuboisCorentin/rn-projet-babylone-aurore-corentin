import { Ingredient, Recipe, RECIPE_CATEGORY_LABELS, RecipeCategory, } from "@/models/recipe";

const BASE_URL = "https://www.themealdb.com/api/json/v1/1";
const RECIPES_URL = `${BASE_URL}/search.php?s=`;
const AREAS_URL = `${BASE_URL}/list.php?a=list`;
const INGREDIENT_IMAGE_URL = "https://www.themealdb.com/images/ingredients";

// L'API numérote les ingrédients de 1 à 20 (strIngredient1…strIngredient20)
const MAX_INGREDIENTS = 20;

// Forme de la réponse de l'API, limitée à ce qu'on utilise
type MealResponse = {
  idMeal: string;
  strMeal: string;
  strMealThumb: string;
  strCategory: string;
  strArea: string | null;
  strTags: string | null;
  strInstructions: string;
  [key: string]: string | null;
};

type MealsResponse = {
  // L'API renvoie null (et non []) quand aucune recette ne correspond
  meals: MealResponse[] | null;
};

// "Beef" → "beef". Une catégorie inconnue tombe dans "miscellaneous"
function toCategory(apiCategory: string): RecipeCategory {
  const category = apiCategory.toLowerCase();
  return category in RECIPE_CATEGORY_LABELS
    ? (category as RecipeCategory)
    : "miscellaneous";
}

// Regroupe les paires strIngredientN / strMeasureN et ignore les vides
function toIngredients(meal: MealResponse): Ingredient[] {
  const ingredients: Ingredient[] = [];
  for (let i = 1; i <= MAX_INGREDIENTS; i++) {
    const name = meal[`strIngredient${i}`]?.trim();
    if (!name) continue;
    const measure = meal[`strMeasure${i}`]?.trim();
    ingredients.push({
      name,
      measure: measure || undefined,
      imageUrl: `${INGREDIENT_IMAGE_URL}/${encodeURIComponent(name)}-small.png`,
    });
  }
  return ingredients;
}

// Découpe le texte en étapes. L'API glisse des lignes comme "2" ou
// "STEP 1" entre les étapes : on les retire
function toSteps(instructions: string): string[] {
  return instructions
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter((line) => line !== "" && !/^(step\s*)?\d+\.?$/i.test(line));
}

// "Pasta,Curry" → ["Pasta", "Curry"]
function toTags(apiTags: string | null): string[] | undefined {
  if (!apiTags) return undefined;
  const tags = apiTags
    .split(",")
    .map((tag) => tag.trim())
    .filter((tag) => tag !== "");
  return tags.length > 0 ? tags : undefined;
}

// Traduit une réponse de l'API dans le vocabulaire du modèle
function toRecipe(meal: MealResponse): Recipe {
  return {
    id: meal.idMeal,
    title: meal.strMeal,
    imageUrl: meal.strMealThumb,
    category: toCategory(meal.strCategory),
    ingredients: toIngredients(meal),
    steps: toSteps(meal.strInstructions),
    tags: toTags(meal.strTags),
    origin: meal.strArea ?? undefined,
  };
}

export async function fetchRecipes(): Promise<Recipe[]> {
  const response = await fetch(RECIPES_URL);
  if (!response.ok) 
    throw new Error(`Erreur HTTP ${response.status}`);
  const data: MealsResponse = await response.json();
  return (data.meals ?? []).map(toRecipe);
}

export async function fetchSingleRecipe(id:string): Promise<Recipe | undefined> {
  const recipes = await fetchRecipes();
  return recipes.find((recipe) => recipe.id === id); // Return uniquement la recette qui correspond à l'id donné en paramètres. 
}


//***********************************COUNTRIES***********************************//

type AreasResponse = {
  meals: { strArea: string }[] | null;
};

export async function fetchAreas(): Promise<string[]> {
  const response = await fetch(AREAS_URL);
  if (!response.ok)
    throw new Error(`Erreur HTTP ${response.status}`);
  const data: AreasResponse = await response.json();
  const areas = (data.meals ?? [])
    .map((meal) => meal.strArea)
    .filter((area) => area !== "Unknown");
  // L'API renvoie des doublons : un même adjectif pour deux pays
  // ("Dominican" = Dominique et République dominicaine, "Congolese"…).
  // Un Set ne garde qu'un exemplaire de chaque valeur
  return [...new Set(areas)].sort((a, b) => a.localeCompare(b));
}
