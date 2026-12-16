import { router } from "expo-router";

import { RecipeForm } from "@/components/recipe-form";
import { useAreas } from "@/hooks/use-areas";
import { usePhotoPicker } from "@/hooks/use-photo-picker";
import { useRecipeForm } from "@/hooks/use-recipe-form";

// Écran 08 (création) : formulaire vide.
export default function NewPersonalRecipeScreen() {
  const form = useRecipeForm();
  const countries = useAreas();
  const photo = usePhotoPicker(form.setImageUrl);

  const close = () => {
    if (router.canGoBack()) router.back();
    else router.replace("/personal-recipes"); // page ouverte directement (web)
  };

  const save = async () => {
    const id = await form.submit();
    // Réussi : on remplace le formulaire par la page de la nouvelle recette (07b).
    // Échec : on reste sur le formulaire, form.submitError s'affiche.
    if (id) router.replace({ pathname: "/personal-recipes/[id]", params: { id } });
  };

  return <RecipeForm form={form} countries={countries} photo={photo} onClose={close} onSave={save} />;
}
