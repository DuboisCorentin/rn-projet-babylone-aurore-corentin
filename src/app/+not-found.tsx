import { Link, Stack } from "expo-router";
import { StyleSheet, View } from "react-native";

import { StateMessage } from "@/components/state-message";
import { COLORS } from "@/theme/colors";

// Page affichée pour une URL qui ne correspond à aucune route,
// avec un lien de retour à l'accueil (demandé par le TP3).
export default function NotFoundScreen() {
  return (
    <View style={styles.screen}>
      <Stack.Screen options={{ title: "Page not found" }} />
      <StateMessage variant="empty" message="This page doesn't exist." />
      <Link href="/" style={styles.link}>
        Back to home
      </Link>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: COLORS.white,
  },
  link: {
    marginBottom: 40,
    fontSize: 16,
    fontWeight: "600",
    color: COLORS.orange,
  },
});
