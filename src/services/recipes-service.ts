import { Ingredient, Recipe, RECIPE_CATEGORY_LABELS, RecipeCategory, } from "@/models/recipe";

const BASE_URL = "https://www.themealdb.com/api/json/v1/1";
// La recherche par nom (search.php?s=) est plafonnée à 25 résultats avec la clé
// de test gratuite "1". La recherche par première lettre (search.php?f=a) ne l'est
// pas et renvoie les recettes complètes : on interroge les 26 lettres --> donc 26 requetes.
const RECIPES_BY_LETTER_URL = `${BASE_URL}/search.php?f=`;
const LOOKUP_URL = `${BASE_URL}/lookup.php?i=`;
const LETTERS = "abcdefghijklmnopqrstuvwxyz".split("");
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
function toRecipe(meal: MealResponse, toOrigin: OriginNormalizer): Recipe {
  return {
    id: meal.idMeal,
    title: meal.strMeal,
    imageUrl: meal.strMealThumb,
    category: toCategory(meal.strCategory),
    ingredients: toIngredients(meal),
    steps: toSteps(meal.strInstructions),
    tags: toTags(meal.strTags),
    origin: toOrigin(meal.strArea),
  };
}

async function fetchMeals(url: string): Promise<MealResponse[]> {
  const response = await fetch(url);
  if (!response.ok)
    throw new Error(`Erreur HTTP ${response.status}`);
  const data: MealsResponse = await response.json();
  return data.meals ?? []; // null quand aucune recette ne commence par cette lettre
}

// Tout le catalogue (~800 recettes) : les 26 requêtes partent en même temps
// (Promise.all) au lieu de s'attendre l'une l'autre. Si l'une échoue, tout échoue et l'écran affiche
// l'erreur avec le bouton Retry.
export async function fetchRecipes(): Promise<Recipe[]> {
  const [areas, ...mealsByLetter] = await Promise.all([
    fetchAreaList(),
    ...LETTERS.map((letter) => fetchMeals(`${RECIPES_BY_LETTER_URL}${letter}`)),
  ]);
  const toOrigin = createOriginNormalizer(areas);
  return mealsByLetter.flat().map((meal) => toRecipe(meal, toOrigin));
}

// Une seule recette par son id (page détail) : pas besoin de recharger tout le catalogue
export async function fetchSingleRecipe(id: string): Promise<Recipe | undefined> {
  const [areas, meals] = await Promise.all([
    fetchAreaList(),
    fetchMeals(`${LOOKUP_URL}${encodeURIComponent(id)}`),
  ]);
  return meals.length > 0 ? toRecipe(meals[0], createOriginNormalizer(areas)) : undefined;
}


//***********************************COUNTRIES***********************************//

type AreaResponse = { strArea: string; strCountry: string };

type AreasResponse = {
  meals: AreaResponse[] | null;
};

// Transforme le strArea d'une recette en adjectif de la liste des pays
type OriginNormalizer = (strArea: string | null) => string | undefined;

async function fetchAreaList(): Promise<AreaResponse[]> {
  const response = await fetch(AREAS_URL);
  if (!response.ok)
    throw new Error(`Erreur HTTP ${response.status}`);
  const data: AreasResponse = await response.json();
  return data.meals ?? [];
}

// L'API n'est pas cohérente : la liste des pays donne l'adjectif ("French") mais
// certaines recettes ont le nom du pays dans strArea ("France", "United States"…).
function createOriginNormalizer(areas: AreaResponse[]): OriginNormalizer {
  // {strArea: "French", strCountry: "France"}
  const adjectiveByCountry = new Map(areas.map((area) => [area.strCountry, area.strArea]));
  return (strArea) => {
    if (!strArea || strArea === "Unknown") return undefined;
    return adjectiveByCountry.get(strArea) ?? strArea;
  };
}

export async function fetchAreas(): Promise<string[]> {
  const areas = (await fetchAreaList())
    .map((area) => area.strArea)
    .filter((area) => area !== "Unknown");
  // L'API renvoie des doublons : un même adjectif pour deux pays
  // ("Dominican" = Dominique et République dominicaine, "Congolese"…).
  // Un Set ne garde qu'un exemplaire de chaque valeur
  return [...new Set(areas)].sort((a, b) => a.localeCompare(b));
}
