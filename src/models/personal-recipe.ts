import { RecipeCategory } from "./recipe";

// Limites partagées avec firestore.rules : si on en change une, il faut changer l'autre.
export const RECIPE_LIMITS = {
  title: 100,
  origin: 100,
  ingredientName: 100,
  ingredientMeasure: 50,
  step: 1000,
  ingredients: 50,
  steps: 50,
  image: 900_000, // taille max de la photo en base64 (un document Firestore fait 1 Mio max)
} as const;

export type PersonalIngredient = {
  name: string;
  measure?: string; // ex. "200 g" (facultatif, comme dans le modèle Recipe)
};

// Recette créée par l'utilisateur, stockée dans users/{uid}/recipes/{id}.
export type PersonalRecipe = {
  id: string;
  title: string;
  imageUrl?: string; // photo du plat (data URI base64)
  categories: RecipeCategory[]; // au moins une
  ingredients: PersonalIngredient[];
  steps: string[];
  createdAt: string; // date ISO
  updatedAt: string; // date ISO
  origin?: string; // pays ou région d'origine de la recette
};

// Les données du formulaire de création / modification.
// Pas d'id ni de dates : c'est Firestore (et le service) qui les gèrent.
export type PersonalRecipeInput = {
  title: string;
  imageUrl?: string;
  categories: RecipeCategory[];
  ingredients: PersonalIngredient[];
  steps: string[];
  origin?: string;
};

// formulaire vide pour la création d'une nouvelle recette
export function emptyRecipeInput(): PersonalRecipeInput {
  return {
    title: "",
    categories: [],
    ingredients: [{ name: "", measure: "" }],
    steps: [""],
  };
}

// Pré-remplit le formulaire d'édition à partir d'une recette existante.
export function toRecipeInput(recipe: PersonalRecipe): PersonalRecipeInput {
  return {
    title: recipe.title,
    imageUrl: recipe.imageUrl,
    categories: [...recipe.categories],
    ingredients: recipe.ingredients.length
      ? recipe.ingredients.map((i) => ({ ...i }))
      : [{ name: "", measure: "" }],
    steps: recipe.steps.length ? [...recipe.steps] : [""],
    origin: recipe.origin,
  };
}

// Nettoie le formulaire avant l'envoi : espaces en trop, lignes vides retirées,
// champs facultatifs vides supprimés (Firestore refuse les valeurs undefined).
export function cleanRecipeInput(input: PersonalRecipeInput): PersonalRecipeInput {
  const ingredients = input.ingredients
    .map((i) => ({ name: i.name.trim(), measure: i.measure?.trim() ?? "" }))
    .filter((i) => i.name.length > 0)
    .map((i) => (i.measure ? i : { name: i.name }));

  const cleaned: PersonalRecipeInput = {
    title: input.title.trim(),
    categories: [...new Set(input.categories)],
    ingredients,
    steps: input.steps.map((s) => s.trim()).filter((s) => s.length > 0),
  };
  const origin = input.origin?.trim();
  if (origin) cleaned.origin = origin;
  if (input.imageUrl) cleaned.imageUrl = input.imageUrl;
  return cleaned;
}

// Renvoie la liste des erreurs (vide = formulaire valide). Messages affichés tels quels.
export function validateRecipeInput(input: PersonalRecipeInput): string[] {
  const r = cleanRecipeInput(input);
  const errors: string[] = [];
  if (r.title.length === 0) errors.push("Add a title.");
  if (r.title.length > RECIPE_LIMITS.title)
    errors.push(`The title must be at most ${RECIPE_LIMITS.title} characters.`);
  if (r.categories.length === 0) errors.push("Choose at least one category.");
  if ((r.origin?.length ?? 0) > RECIPE_LIMITS.origin)
    errors.push(`The origin must be at most ${RECIPE_LIMITS.origin} characters.`);
  if (r.ingredients.length > RECIPE_LIMITS.ingredients)
    errors.push(`At most ${RECIPE_LIMITS.ingredients} ingredients.`);
  if (r.ingredients.some((i) => i.name.length > RECIPE_LIMITS.ingredientName))
    errors.push(`Ingredient names must be at most ${RECIPE_LIMITS.ingredientName} characters.`);
  if (r.ingredients.some((i) => (i.measure?.length ?? 0) > RECIPE_LIMITS.ingredientMeasure))
    errors.push(`Quantities must be at most ${RECIPE_LIMITS.ingredientMeasure} characters.`);
  if ((r.imageUrl?.length ?? 0) > RECIPE_LIMITS.image)
    errors.push("The photo is too large. Try another one.");
  if (r.steps.length > RECIPE_LIMITS.steps)
    errors.push(`At most ${RECIPE_LIMITS.steps} steps.`);
  if (r.steps.some((s) => s.length > RECIPE_LIMITS.step))
    errors.push(`Each step must be at most ${RECIPE_LIMITS.step} characters.`);
  return errors;
}

export function isRecipeInputValid(input: PersonalRecipeInput): boolean {
  return validateRecipeInput(input).length === 0;
}

// Les plus récentes d'abord (dates ISO : l'ordre alphabétique = l'ordre chronologique).
export function sortByMostRecent(recipes: PersonalRecipe[]): PersonalRecipe[] {
  return [...recipes].sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

// "Dec 16, 2026" : utilisé dans l'historique et l'écran de lecture.
export function formatRecipeDate(iso: string): string {
  return new Date(iso).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}
