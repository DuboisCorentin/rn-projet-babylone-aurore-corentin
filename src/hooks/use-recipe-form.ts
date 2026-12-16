import { useEffect, useState } from "react";

import { PersonalRecipeInput, emptyRecipeInput, toRecipeInput, validateRecipeInput,} from "@/models/personal-recipe";
import { RecipeCategory } from "@/models/recipe";
import { createPersonalRecipe, recipeErrorMessage, subscribeToPersonalRecipe, updatePersonalRecipe } from "@/services/personal-recipes-service";
import { useAuth } from "./use-auth";

// Dans le formulaire, chaque ligne (ingrédient, étape) a une clé stable :
// sans elle, supprimer la 2e ligne ferait "glisser" le focus et le texte des TextInput.
export type IngredientRow = { key: string; name: string; measure: string };
export type StepRow = { key: string; text: string };

export type RecipeFormValues = {
  title: string;
  imageUrl?: string;
  categories: RecipeCategory[];
  origin: string | null;
  ingredients: IngredientRow[];
  steps: StepRow[];
};

// Chargement de la recette à modifier (en création : directement "ready")
export type RecipeFormLoadState =
  | { status: "loading" }
  | { status: "error"; message: string }
  | { status: "not-found" }
  | { status: "ready" };

let nextKey = 0;
const newKey = () => `row-${nextKey++}`;

function toFormValues(input: PersonalRecipeInput): RecipeFormValues {
  return {
    title: input.title,
    imageUrl: input.imageUrl,
    categories: input.categories,
    origin: input.origin ?? null,
    ingredients: input.ingredients.map((i) => ({ key: newKey(), name: i.name, measure: i.measure ?? "" })),
    steps: input.steps.map((text) => ({ key: newKey(), text })),
  };
}

function toInput(values: RecipeFormValues): PersonalRecipeInput {
  return {
    title: values.title,
    imageUrl: values.imageUrl,
    categories: values.categories,
    origin: values.origin ?? undefined,
    ingredients: values.ingredients.map(({ name, measure }) => ({ name, measure })),
    steps: values.steps.map((s) => s.text),
  };
}

type Loaded =
  | { key: string; status: "error"; message: string }
  | { key: string; status: "not-found" }
  | { key: string; status: "ready"; values: RecipeFormValues };

// État et actions du formulaire de l'écran 08.
// recipeId absent = création ; présent = modification (la recette est chargée d'abord).
export function useRecipeForm(recipeId?: string) {
  const { user } = useAuth();
  const userid = user?.userid;
  const isEditing = recipeId !== undefined;

  const [attempt, setAttempt] = useState(0);
  const [loaded, setLoaded] = useState<Loaded | null>(null);
  const loadKey = `${userid}:${recipeId}:${attempt}`;

  // Valeurs modifiées par l'utilisateur (null tant qu'il n'a rien touché)
  const [edited, setEdited] = useState<RecipeFormValues | null>(null);
  const [saving, setSaving] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);

  // Valeurs de départ en création, calculées une seule fois
  const [emptyValues] = useState(() => toFormValues(emptyRecipeInput()));

  // Chargement de la recette à modifier avec onSnapshot (comme la liste) plutôt qu'un getDoc :
  // le premier résultat arrive tout de suite depuis le cache local de Firestore,
  // sans attendre la réponse du serveur. Les modifications de l'utilisateur sont
  // dans "edited" : une mise à jour arrivant ensuite ne les écrase pas.
  useEffect(() => {
    if (!isEditing || !userid) return;
    return subscribeToPersonalRecipe(
      userid,
      recipeId,
      (recipe) =>
        setLoaded(
          recipe
            ? { key: loadKey, status: "ready", values: toFormValues(toRecipeInput(recipe)) }
            : { key: loadKey, status: "not-found" },
        ),
      (error) => setLoaded({ key: loadKey, status: "error", message: recipeErrorMessage(error) }),
    );
  }, [isEditing, userid, recipeId, loadKey]);

  // --- état de chargement et valeurs courantes ---
  let loadState: RecipeFormLoadState;
  let initialValues: RecipeFormValues | null;
  if (!isEditing) {
    loadState = { status: "ready" };
    initialValues = emptyValues;
  } else if (!loaded || loaded.key !== loadKey) {
    loadState = { status: "loading" };
    initialValues = null;
  } else if (loaded.status === "ready") {
    loadState = { status: "ready" };
    initialValues = loaded.values;
  } else {
    loadState = loaded.status === "error" ? { status: "error", message: loaded.message } : { status: "not-found" };
    initialValues = null;
  }
  const values = edited ?? initialValues;

  const errors = values ? validateRecipeInput(toInput(values)) : [];
  const isValid = errors.length === 0;

  // Applique une modification à partir des valeurs courantes
  const update = (change: (current: RecipeFormValues) => RecipeFormValues) => {
    if (!values) return;
    setEdited(change(values));
    setSubmitError(null);
  };

  // --- actions sur les champs ---
  const setTitle = (title: string) => update((v) => ({ ...v, title }));
  const setCategories = (categories: RecipeCategory[]) => update((v) => ({ ...v, categories }));
  const setOrigin = (origin: string | null) => update((v) => ({ ...v, origin }));
  const setImageUrl = (imageUrl: string | undefined) => update((v) => ({ ...v, imageUrl }));

  const addIngredient = () =>
    update((v) => ({ ...v, ingredients: [...v.ingredients, { key: newKey(), name: "", measure: "" }] }));
  const updateIngredient = (key: string, field: "name" | "measure", text: string) =>
    update((v) => ({
      ...v,
      ingredients: v.ingredients.map((row) => (row.key === key ? { ...row, [field]: text } : row)),
    }));
  const removeIngredient = (key: string) =>
    update((v) => ({ ...v, ingredients: v.ingredients.filter((row) => row.key !== key) }));

  const addStep = () => update((v) => ({ ...v, steps: [...v.steps, { key: newKey(), text: "" }] }));
  const updateStep = (key: string, text: string) =>
    update((v) => ({ ...v, steps: v.steps.map((row) => (row.key === key ? { ...row, text } : row)) }));
  const removeStep = (key: string) =>
    update((v) => ({ ...v, steps: v.steps.filter((row) => row.key !== key) }));

  const retry = () => setAttempt((a) => a + 1);

  // Enregistre la recette. Renvoie son id si c'est réussi, sinon null
  // (le message est alors dans submitError ou errors).
  const submit = async (): Promise<string | null> => {
    if (!values || !isValid || saving) return null;
    if (!userid) {
      setSubmitError("You must be signed in.");
      return null;
    }
    setSaving(true);
    setSubmitError(null);
    try {
      const input = toInput(values);
      if (isEditing) {
        await updatePersonalRecipe(userid, recipeId, input);
        return recipeId;
      }
      return await createPersonalRecipe(userid, input);
    } catch (error) {
      setSubmitError(recipeErrorMessage(error));
      return null;
    } finally {
      setSaving(false);
    }
  };

  return {
    isEditing,
    loadState,
    retry,
    values,
    errors, // erreurs de validation (vide = formulaire valide)
    isValid,
    isDirty: edited !== null,
    saving,
    submitError,
    setTitle,
    setCategories,
    setOrigin,
    setImageUrl,
    addIngredient,
    updateIngredient,
    removeIngredient,
    addStep,
    updateStep,
    removeStep,
    submit,
  };
}
export type RecipeFormController = ReturnType<typeof useRecipeForm>;
