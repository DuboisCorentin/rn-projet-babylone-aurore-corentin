import { router, useLocalSearchParams } from "expo-router";
import { StyleSheet, View } from "react-native";

import { RecipeForm, RecipeFormHeader } from "@/components/recipe-form";
import { StateMessage } from "@/components/state-message";
import { useAreas } from "@/hooks/use-areas";
import { usePhotoPicker } from "@/hooks/use-photo-picker";
import { useRecipeForm } from "@/hooks/use-recipe-form";
import { COLORS } from "@/theme/colors";

// Écran 08 (modification) : le formulaire est pré-rempli avec la recette.
export default function EditPersonalRecipeScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const form = useRecipeForm(id);
  const countries = useAreas();
  const photo = usePhotoPicker(form.setImageUrl);

  // Ferme le formulaire : retour à l'écran précédent (liste 07 ou lecture 07b)
  const close = () => {
    if (router.canGoBack()) router.back();
    else router.replace({ pathname: "/personal-recipes/[id]", params: { id } });
  };

  const save = async () => {
    const savedId = await form.submit();
    if (savedId) close(); // onSnapshot met à jour la liste et la page de lecture
  };

  if (form.loadState.status === "ready") {
    return <RecipeForm form={form} countries={countries} photo={photo} onClose={close} onSave={save} />;
  }

  // Chargement / erreur / recette introuvable : même en-tête (×) que le formulaire
  let message;
  if (form.loadState.status === "loading") {
    message = <StateMessage variant="loading" message="Loading the recipe..." />;
  } else if (form.loadState.status === "error") {
    message = <StateMessage variant="error" message={form.loadState.message} onRetry={form.retry} />;
  } else {
    message = <StateMessage variant="empty" message="This recipe no longer exists." />;
  }
  return (
    <View style={styles.screen}>
      <RecipeFormHeader title="Edit recipe" onClose={close} />
      {message}
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: COLORS.white,
  },
});
