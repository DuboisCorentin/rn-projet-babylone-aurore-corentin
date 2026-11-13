import { useContext } from "react";

import { FavoritesContext, FavoritesContextValue } from "@/context/use-favorites-context";

// ici c'est le point d'accès unique aux favoris pour tous les écrans et composants 

export function useFavorites(): FavoritesContextValue {
  const context = useContext(FavoritesContext);
  if (context === null) {
    throw new Error(
      "le useFavorites doit être utilisé à l'intérieur de FavoritesProvider",
    );
  }
  return context;
}
