export type RecipeCategory =
  | "beef"
  | "breakfast"
  | "chicken"
  | "dessert"
  | "goat"
  | "lamb"
  | "miscellaneous"
  | "pasta"
  | "pork"
  | "seafood"
  | "side"
  | "starter"
  | "vegan"
  | "vegetarian";

export const RECIPE_CATEGORY_LABELS: Record<RecipeCategory, string> = {
  beef: "Beef",
  breakfast: "Breakfast",
  chicken: "Chicken",
  dessert: "Desserts",
  goat: "Goat",
  lamb: "Lamb",
  miscellaneous: "Others",
  pasta: "Pasta",
  pork: "Pork",
  seafood: "Seafood",
  side: "Sides",
  starter: "Starters",
  vegan: "Vegan",
  vegetarian: "Vegetarian",
};

// Toutes les catégories, affichées quand on ouvre le panneau de filtres.
export const RECIPE_CATEGORIES = Object.keys(
  RECIPE_CATEGORY_LABELS,
) as RecipeCategory[];

// Le service regroupe les paires strIngredientN / strMeasureN en tableau
// et ignore les entrées vides ("" ou " ").
export type Ingredient = {
  name: string;
  // Absente quand l'API renvoie une mesure vide (" ").
  measure?: string;
  imageUrl?: string;
};

export type Recipe = {
  id: string;
  title: string;
  imageUrl: string;
  category: RecipeCategory;
  ingredients: Ingredient[];
  steps: string[];
  tags?: string[];
  origin?: string; // pays ou région d'origine de la recette
};

export type RecipeFilters = {
  query: string;
  categories: RecipeCategory[];
  // Pays d'origine (strArea de l'API), null = tous les pays
  origin: string | null;
};

function normalize(text: string): string {
  return text
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .trim();
}

export function matchesFilters(recipe: Recipe, filters: RecipeFilters): boolean {
  if (
    filters.categories.length > 0 &&
    !filters.categories.includes(recipe.category)
  ) {
    return false;
  }

  if (filters.origin !== null && recipe.origin !== filters.origin) {
    return false;
  }

  const query = normalize(filters.query);
  if (query === "") {
    return true;
  }

  const searchable = [
    recipe.title,
    RECIPE_CATEGORY_LABELS[recipe.category],
    ...recipe.ingredients.map((ingredient) => ingredient.name),
  ];
  return searchable.some((text) => normalize(text).includes(query));
}
