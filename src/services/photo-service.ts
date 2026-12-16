import { ImageManipulator, SaveFormat } from "expo-image-manipulator";
import * as ImagePicker from "expo-image-picker";

import { RECIPE_LIMITS } from "@/models/personal-recipe";

// Seul fichier qui parle à l'appareil photo et à la galerie (API natives).
// Pas de Firebase Storage (plan payant) : la photo est réduite, compressée en JPEG
// puis renvoyée en "data URI" base64, enregistrée telle quelle dans le document Firestore.

// Tentatives de compression, de la meilleure qualité à la plus légère :
// on s'arrête à la première qui tient sous la limite de taille.
const ATTEMPTS = [
  { maxWidth: 1000, compress: 0.6 },
  { maxWidth: 800, compress: 0.5 },
  { maxWidth: 600, compress: 0.4 },
];

export class PhotoError extends Error {}

// Réduit et compresse l'image choisie, renvoie "data:image/jpeg;base64,...".
export async function compressPhoto(uri: string): Promise<string> {
  for (const { maxWidth, compress } of ATTEMPTS) {
    // maxWidth : l'image est réduite dès le décodage (moins de mémoire pour les grosses photos)
    const context = ImageManipulator.manipulate(uri, { maxWidth, maxHeight: maxWidth });
    const image = await context.renderAsync();
    const result = await image.saveAsync({ format: SaveFormat.JPEG, compress, base64: true });
    // libère les objets natifs dès qu'on n'en a plus besoin
    image.release();
    context.release();

    if (result.base64) {
      const dataUri = `data:image/jpeg;base64,${result.base64}`;
      if (dataUri.length <= RECIPE_LIMITS.image) return dataUri;
    }
  }
  throw new PhotoError("This photo is too large. Try another one.");
}

const PICKER_OPTIONS: ImagePicker.ImagePickerOptions = {
  mediaTypes: "images",
  allowsEditing: true, // recadrage (Android / iOS)
  aspect: [16, 10], // même format que la zone photo du formulaire (Android)
  quality: 1, // la compression est faite ensuite par compressPhoto
};

// Les deux fonctions suivantes renvoient l'uri de l'image choisie (pas encore compressée),
// ou null si l'utilisateur annule. La compression est séparée (compressPhoto) pour que
// l'écran n'affiche « Processing… » qu'après le choix : sur le web, une annulation
// n'est pas toujours signalée, l'indicateur resterait affiché pour rien.

// Ouvre l'appareil photo (mobile / tablette).
export async function takePhoto(): Promise<string | null> {
  const permission = await ImagePicker.requestCameraPermissionsAsync();
  if (!permission.granted) {
    throw new PhotoError("Camera access was denied. You can allow it in your device settings.");
  }
  const result = await ImagePicker.launchCameraAsync(PICKER_OPTIONS);
  if (result.canceled) return null;
  return result.assets[0].uri;
}

// Ouvre la galerie (mobile / tablette) ou l'explorateur de fichiers (web).
// Pas de permission à demander pour choisir une image.
// Sur le web, doit être appelée directement dans le onPress (sinon le navigateur bloque).
export async function pickPhotoFromLibrary(): Promise<string | null> {
  const result = await ImagePicker.launchImageLibraryAsync(PICKER_OPTIONS);
  if (result.canceled) return null;
  return result.assets[0].uri;
}

export function photoErrorMessage(error: unknown): string {
  return error instanceof PhotoError ? error.message : "Could not load this photo. Please try again.";
}
