import { createContext, ReactNode, useState } from "react";
import { createFavorite, Favorite } from "@/models/favorite";
import { Recipe } from "@/models/recipe";

export type FavoritesContextValue = {
  favorites: Favorite[];
  count: number;
  isFavorite: (recipeId: string) => boolean;
  addFavorite: (recipe: Recipe) => void;
  removeFavorite: (recipeId: string) => void;
  toggleFavorite: (recipe: Recipe) => void;
};

export const FavoritesContext = createContext<FavoritesContextValue | null>(null);

export function FavoritesProvider({ children }: { children: ReactNode }) {
  const [favorites, setFavorites] = useState<Favorite[]>([]);

  function isFavorite(recipeId: string) {
    return favorites.some((favorite) => favorite.recipeId === recipeId);
  }

  function addFavorite(recipe: Recipe) {
    if (isFavorite(recipe.id)) return;
    setFavorites([...favorites, createFavorite(recipe)]);
  }

  function removeFavorite(recipeId: string) {
    setFavorites(favorites.filter((favorite) => favorite.recipeId !== recipeId));
  }

  function toggleFavorite(recipe: Recipe) {
    if (isFavorite(recipe.id)) {
      removeFavorite(recipe.id);
    } else {
      addFavorite(recipe);
    }
  }

  const value: FavoritesContextValue = {
    favorites,
    count: favorites.length,
    isFavorite,
    addFavorite,
    removeFavorite,
    toggleFavorite,
  };

  return (
    <FavoritesContext.Provider value={value}>
      {children}
    </FavoritesContext.Provider>
  );
}
