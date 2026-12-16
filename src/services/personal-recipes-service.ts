import { PersonalIngredient, PersonalRecipe, PersonalRecipeInput, cleanRecipeInput } from "@/models/personal-recipe";
import { FirebaseError } from "firebase/app";
import { RECIPE_CATEGORIES, RecipeCategory } from "@/models/recipe";
import {
  DocumentData,
  Timestamp,
  addDoc,
  collection,
  deleteDoc,
  deleteField,
  doc,
  getDoc,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  updateDoc,
} from "firebase/firestore";
import { db } from "./firebase";

// Seul fichier qui parle à Firestore pour les recettes perso.
// Collection : users/{uid}/recipes/{recipeId} (sous-collection de l'utilisateur).
function recipesOf(userid: string) {
  return collection(db, "users", userid, "recipes");
}

function recipeRef(userid: string, recipeId: string) {
  return doc(db, "users", userid, "recipes", recipeId);
}

// Un Timestamp Firestore devient une date ISO. Juste après un addDoc, le
// serverTimestamp n'est pas encore connu (null en local) : on prend "maintenant".
function toIsoDate(value: unknown): string {
  return value instanceof Timestamp ? value.toDate().toISOString() : new Date().toISOString();
}

// Convertit un document Firestore en objet du modèle, sans faire confiance aux données.
function toPersonalRecipe(id: string, data: DocumentData): PersonalRecipe {
  const categories = Array.isArray(data.categories)
    ? data.categories.filter((c: unknown): c is RecipeCategory =>
        RECIPE_CATEGORIES.includes(c as RecipeCategory),
      )
    : [];
  const ingredients: PersonalIngredient[] = Array.isArray(data.ingredients)
    ? data.ingredients
        .filter((i: unknown) => typeof (i as PersonalIngredient)?.name === "string")
        .map((i: PersonalIngredient) =>
          typeof i.measure === "string" ? { name: i.name, measure: i.measure } : { name: i.name },
        )
    : [];
  const steps: string[] = Array.isArray(data.steps)
    ? data.steps.filter((s: unknown) => typeof s === "string")
    : [];

  return {
    id,
    title: typeof data.title === "string" ? data.title : "",
    imageUrl: typeof data.imageUrl === "string" ? data.imageUrl : undefined,
    categories,
    ingredients,
    steps,
    origin: typeof data.origin === "string" ? data.origin : undefined,
    createdAt: toIsoDate(data.createdAt),
    updatedAt: toIsoDate(data.updatedAt),
  };
}

// Écoute en temps réel toutes les recettes de l'utilisateur, les plus récentes d'abord.
// Renvoie la fonction de désabonnement (à appeler au démontage du composant).
export function subscribeToPersonalRecipes(
  userid: string,
  onChange: (recipes: PersonalRecipe[]) => void,
  onError: (error: Error) => void,
) {
  const q = query(recipesOf(userid), orderBy("createdAt", "desc"));
  return onSnapshot(
    q,
    (snapshot) => onChange(snapshot.docs.map((d) => toPersonalRecipe(d.id, d.data()))),
    onError,
  );
}

// Écoute en temps réel une seule recette : null si elle a été supprimée.
export function subscribeToPersonalRecipe(
  userid: string,
  recipeId: string,
  onChange: (recipe: PersonalRecipe | null) => void,
  onError: (error: Error) => void,
) {
  return onSnapshot(
    recipeRef(userid, recipeId),
    (snapshot) => onChange(snapshot.exists() ? toPersonalRecipe(snapshot.id, snapshot.data()) : null),
    onError,
  );
}

// Lecture ponctuelle (pré-remplissage du formulaire d'édition) : null si introuvable.
export async function fetchPersonalRecipe(userid: string, recipeId: string) {
  const snapshot = await getDoc(recipeRef(userid, recipeId));
  return snapshot.exists() ? toPersonalRecipe(snapshot.id, snapshot.data()) : null;
}

// Crée la recette et renvoie son id (généré par Firestore).
export async function createPersonalRecipe(userid: string, input: PersonalRecipeInput) {
  const created = await addDoc(recipesOf(userid), {
    ...cleanRecipeInput(input),
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });
  return created.id;
}

// Remplace le contenu de la recette sans toucher à sa date de création.
// Un champ facultatif vidé dans le formulaire (photo, origine) est supprimé du document
// avec deleteField(), sinon l'ancienne valeur resterait.
export async function updatePersonalRecipe(userid: string, recipeId: string, input: PersonalRecipeInput) {
  const cleaned = cleanRecipeInput(input);
  await updateDoc(recipeRef(userid, recipeId), {
    ...cleaned,
    imageUrl: cleaned.imageUrl ?? deleteField(),
    origin: cleaned.origin ?? deleteField(),
    updatedAt: serverTimestamp(),
  });
}

export async function deletePersonalRecipe(userid: string, recipeId: string) {
  await deleteDoc(recipeRef(userid, recipeId));
}

// Traduit une erreur Firestore en message affichable à l'utilisateur.
export function recipeErrorMessage(error: unknown): string {
  const code = error instanceof FirebaseError ? error.code : "";
  switch (code) {
    case "permission-denied":
      return "You are not allowed to do this. Check the recipe and try again.";
    case "unavailable":
      return "You seem to be offline. Check your connection and try again.";
    case "not-found":
      return "This recipe no longer exists.";
    case "invalid-argument":
      return "The recipe is too large. Try a smaller photo.";
    default:
      return "An error has occurred. Please try again.";
  }
}
