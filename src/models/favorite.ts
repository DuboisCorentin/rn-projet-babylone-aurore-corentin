import { Recipe, RECIPE_CATEGORIES, RECIPE_CATEGORY_LABELS, RecipeCategory } from "@/models/recipe";

export const FAVORITE_NOTE_MAX_LENGTH = 300;

export type Favorite = {
  recipeId: string;
  title: string;
  imageUrl: string;
  category: RecipeCategory;
  note?: string;
};

export type FavoriteSection = {
  title: string;
  data: Favorite[];
};

export function createFavorite(recipe: Recipe): Favorite {
  return {
    recipeId: recipe.id,
    title: recipe.title,
    imageUrl: recipe.imageUrl,
    category: recipe.category,
  };
}

export function groupFavoritesByCategory(favorites: Favorite[]): FavoriteSection[] {
  const sections = RECIPE_CATEGORIES.map((category) => ({
    title: RECIPE_CATEGORY_LABELS[category],
    data: favorites.filter((favorite) => favorite.category === category),
  }));
  return sections.filter((section) => section.data.length > 0);
}
