import {
  Recipe,
  RECIPE_CATEGORIES,
  RECIPE_CATEGORY_LABELS,
  RecipeCategory,
} from "@/models/recipe";

export type Favorite = {
  recipeId: string;
  title: string;
  imageUrl: string;
  category: RecipeCategory;
  addedAt: number; 
  note?: string; 
};

export function createFavorite(recipe: Recipe): Favorite {
  return {
    recipeId: recipe.id,
    title: recipe.title,
    imageUrl: recipe.imageUrl,
    category: recipe.category,
    addedAt: Date.now(),
  };
}

// une section de la SectionList : un titre de catégorie et ses favoris

export type FavoriteSection = {
  title: string;
  data: Favorite[];
};

// regroupe les favoris par catégorie, dans l'ordre des catégories du catalogue
// une catégorie sans favori ne donne pas de section

export function groupFavoritesByCategory(favorites: Favorite[]): FavoriteSection[] {
  const sections: FavoriteSection[] = [];

  for (const category of RECIPE_CATEGORIES) {
    const data = favorites.filter((favorite) => favorite.category === category);

    if (data.length > 0) {
      sections.push({ title: RECIPE_CATEGORY_LABELS[category], data });
    }
  }

  return sections;
}
