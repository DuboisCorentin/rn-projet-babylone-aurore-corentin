import { useWindowDimensions } from "react-native";

// Nombre de colonnes du catalogue selon la largeur de l'écran :
// liste sur téléphone, grille sur tablette et ordinateur
export function useColumns(): number {
  const { width } = useWindowDimensions();
  if (width >= 1000) return 3;
  if (width >= 640) return 2;
  return 1;
}
