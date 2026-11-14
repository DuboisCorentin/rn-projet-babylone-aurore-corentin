import { useState } from "react";

import { matchesFilters, Recipe, RecipeFilters} from "@/models/recipe";

const DEFAULT_RECIPE_FILTERS: RecipeFilters = {
  query: "",
  categories: [],
  origin: null,
};

// Contrôleur : l'état des filtres et la liste qui en découle
export function useRecipeFilters(recipes: Recipe[]) {
  
  const [filters, setFilters] = useState<RecipeFilters>(DEFAULT_RECIPE_FILTERS);

  const updateFilters = (changes: Partial<RecipeFilters>) =>
    setFilters((current) => ({ ...current, ...changes }));

  // Calculée à chaque rendu : ce n'est pas un état
  const visibleRecipes = recipes.filter((recipe) =>
    matchesFilters(recipe, filters),
  );

  return { filters, updateFilters, visibleRecipes };
}
