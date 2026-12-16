import { FirebaseError } from "firebase/app";
import {
  collection,
  deleteDoc,
  deleteField,
  doc,
  DocumentData,
  getDocs,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
} from "firebase/firestore";

import { Favorite } from "@/models/favorite";
import { db } from "./firebase";

function favoritesCollection(userid: string) {
  return collection(db, "users", userid, "favorites");
}

function favoriteDoc(userid: string, recipeId: string) {
  return doc(db, "users", userid, "favorites", recipeId);
}

function toFavorite(recipeId: string, data: DocumentData): Favorite {
  return {
    recipeId,
    title: data.title,
    imageUrl: data.imageUrl,
    category: data.category,
    note: data.note,
  };
}

export function subscribeToFavorites(
  userid: string,
  onChange: (favorites: Favorite[]) => void,
  onError: (error: Error) => void,
) {
  const favoritesQuery = query(favoritesCollection(userid), orderBy("createdAt", "desc"));
  return onSnapshot(
    favoritesQuery,
    (snapshot) => onChange(snapshot.docs.map((item) => toFavorite(item.id, item.data()))),
    onError,
  );
}

export async function saveFavorite(userid: string, favorite: Favorite) {
  await setDoc(favoriteDoc(userid, favorite.recipeId), {
    title: favorite.title,
    imageUrl: favorite.imageUrl,
    category: favorite.category,
    createdAt: serverTimestamp(),
  });
}

export async function saveFavoriteNote(userid: string, recipeId: string, note: string) {
  const cleanNote = note.trim();
  await updateDoc(favoriteDoc(userid, recipeId), { note: cleanNote || deleteField() });
}

export async function deleteFavorite(userid: string, recipeId: string) {
  await deleteDoc(favoriteDoc(userid, recipeId));
}

export async function deleteAllFavorites(userid: string) {
  const snapshot = await getDocs(favoritesCollection(userid));
  await Promise.all(snapshot.docs.map((item) => deleteDoc(item.ref)));
}

export function favoriteErrorMessage(error: unknown): string {
  const code = error instanceof FirebaseError ? error.code : "";
  if (code === "permission-denied") return "You are not allowed to access these favorites.";
  if (code === "unavailable") return "You seem to be offline. Check your connection and try again.";
  if (code === "not-found") return "This recipe is no longer in your favorites.";
  return "An error has occurred. Please try again.";
}
