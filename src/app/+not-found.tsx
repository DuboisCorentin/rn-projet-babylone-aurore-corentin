import { Stack } from "expo-router";

import { StateMessage } from "@/components/state-message";

// Page affichée pour une URL qui ne correspond à aucune route.
// Le fichier était vide : Expo Router affichait un avertissement au lancement.
export default function NotFoundScreen() {
  return (
    <>
      <Stack.Screen options={{ title: "Page not found" }} />
      <StateMessage variant="empty" message="This page doesn't exist." />
    </>
  );
}
