import { createContext, ReactNode, useState } from "react";
import { createFavorite, Favorite } from "@/models/favorite";
import { Recipe } from "@/models/recipe";

// tout ce que le context met à disposition des écrans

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
  // la liste des favoris, vide au démarrage
  const [favorites, setFavorites] = useState<Favorite[]>([]);

  // est-ce que cette recette est déjà dans les favoris ?
  function isFavorite(recipeId: string) {
    return favorites.some((favorite) => favorite.recipeId === recipeId);
  }

  // ajoute la recette, sauf si elle y est déjà
  function addFavorite(recipe: Recipe) {
    if (isFavorite(recipe.id)) return;
    setFavorites([...favorites, createFavorite(recipe)]);
  }

  // garde tous les favoris sauf celui qu'on retire
  function removeFavorite(recipeId: string) {
    setFavorites(favorites.filter((favorite) => favorite.recipeId !== recipeId));
  }

  // retire la recette si elle est en favori, l'ajoute sinon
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
