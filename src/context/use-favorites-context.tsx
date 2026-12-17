import { createContext, ReactNode, useEffect, useRef, useState } from "react";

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
  const pending = useRef(new Set<string>());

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

  async function save(recipeId: string, action: (userid: string) => Promise<void>) {
    if (error) return error;
    if (!userid || loading) return "Your favorites are still loading.";
    const key = `${userid}/${recipeId}`;
    if (pending.current.has(key)) return "Please wait, a change is in progress.";
    pending.current.add(key);
    try {
      await action(userid);
      return "";
    } catch (err) {
      return favoriteErrorMessage(err);
    } finally {
      pending.current.delete(key);
    }
  }

  async function addFavorite(recipe: Recipe) {
    if (isFavorite(recipe.id)) return "";
    return save(recipe.id, (uid) => saveFavorite(uid, createFavorite(recipe)));
  }

  async function removeFavorite(recipeId: string) {
    return save(recipeId, (uid) => deleteFavorite(uid, recipeId));
  }

  async function updateNote(recipeId: string, note: string) {
    return save(recipeId, (uid) => saveFavoriteNote(uid, recipeId, note));
  }

  async function toggleFavorite(recipe: Recipe) {
    if (pending.current.has(`${userid}/${recipe.id}`)) return "";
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
