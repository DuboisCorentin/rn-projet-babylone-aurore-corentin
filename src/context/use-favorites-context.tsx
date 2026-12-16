import { createContext, ReactNode, useEffect, useState } from "react";

import { useAuth } from "@/hooks/use-auth";
import { createFavorite, Favorite } from "@/models/favorite";
import { Recipe } from "@/models/recipe";
import {
  deleteFavorite,
  favoriteErrorMessage,
  saveFavorite,
  saveFavoriteNote,
  subscribeToFavorites,
} from "@/services/favorites-service";

export type FavoritesContextValue = {
  favorites: Favorite[];
  count: number;
  loading: boolean;
  error: string;
  isFavorite: (recipeId: string) => boolean;
  addFavorite: (recipe: Recipe) => Promise<string>;
  removeFavorite: (recipeId: string) => Promise<string>;
  toggleFavorite: (recipe: Recipe) => Promise<string>;
  updateNote: (recipeId: string, note: string) => Promise<string>;
  retry: () => void;
};

export const FavoritesContext = createContext<FavoritesContextValue | null>(null);

export function FavoritesProvider({ children }: { children: ReactNode }) {
  const { user } = useAuth();
  const userid = user?.userid;
  const [favorites, setFavorites] = useState<Favorite[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    if (!userid) return;

    const unsubscribe = subscribeToFavorites(
      userid,
      (newFavorites) => {
        setFavorites(newFavorites);
        setLoading(false);
      },
      (err) => {
        setError(favoriteErrorMessage(err));
        setLoading(false);
      },
    );

    return () => {
      unsubscribe();
      setFavorites([]);
      setLoading(true);
      setError("");
    };
  }, [userid, attempt]);

  function isFavorite(recipeId: string) {
    return favorites.some((favorite) => favorite.recipeId === recipeId);
  }

  async function addFavorite(recipe: Recipe) {
    if (!userid || loading || error) return "Your favorites are not available.";
    if (isFavorite(recipe.id)) return "";
    try {
      await saveFavorite(userid, createFavorite(recipe));
      return "";
    } catch (err) {
      return favoriteErrorMessage(err);
    }
  }

  async function removeFavorite(recipeId: string) {
    if (!userid) return "You must be signed in.";
    try {
      await deleteFavorite(userid, recipeId);
      return "";
    } catch (err) {
      return favoriteErrorMessage(err);
    }
  }

  async function updateNote(recipeId: string, note: string) {
    if (!userid) return "You must be signed in.";
    try {
      await saveFavoriteNote(userid, recipeId, note);
      return "";
    } catch (err) {
      return favoriteErrorMessage(err);
    }
  }

  function toggleFavorite(recipe: Recipe) {
    return isFavorite(recipe.id) ? removeFavorite(recipe.id) : addFavorite(recipe);
  }

  function retry() {
    setAttempt(attempt + 1);
  }

  const value = {
    favorites,
    count: favorites.length,
    loading,
    error,
    isFavorite,
    addFavorite,
    removeFavorite,
    toggleFavorite,
    updateNote,
    retry,
  };

  return <FavoritesContext.Provider value={value}>{children}</FavoritesContext.Provider>;
}
