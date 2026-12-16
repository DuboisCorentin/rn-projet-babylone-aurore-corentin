import { useWindowDimensions } from "react-native";

// Hauteur de la photo des pages de détail (catalogue et mes recettes).
// Sur téléphone : format 4:3 sur toute la largeur. Sur tablette / web, le 4:3
// d'une colonne de 720 px prendrait tout l'écran : on plafonne la hauteur
// (la photo est recadrée avec contentFit="cover", sans être déformée).
const MAX_HEIGHT = 340;

export function usePhotoHeight(maxContentWidth = 720, horizontalPadding = 40): number {
  const { width, height } = useWindowDimensions();
  const contentWidth = Math.min(width, maxContentWidth) - horizontalPadding;
  // jamais plus de 45 % de la hauteur de la fenêtre (écrans larges mais peu hauts)
  return Math.round(Math.min(contentWidth * 0.75, MAX_HEIGHT, height * 0.45));
}
