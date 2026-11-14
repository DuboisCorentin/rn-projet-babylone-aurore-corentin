import Ionicons from "@expo/vector-icons/Ionicons";
import MaterialCommunityIcons from "@expo/vector-icons/MaterialCommunityIcons";
import { ActivityIndicator, Pressable, StyleSheet, Text, View } from "react-native";

import { COLORS } from "@/theme/colors";

type StateMessageProps =
  | { variant: "loading"; message?: string }
  | { variant: "error"; message: string; onRetry: () => void }
  | { variant: "empty"; message: string };

// chargement, erreur (avec « Réessayer ») ou liste vide
export function StateMessage(props: StateMessageProps) {
  if (props.variant === "loading") {
    return (
      <View style={styles.container} accessibilityRole="progressbar">
        <View style={styles.logo}>
          <MaterialCommunityIcons name="silverware-spoon" size={30} color={COLORS.white} />
        </View>
        <ActivityIndicator size="large" color={COLORS.orange} />
        <Text style={styles.message}>{props.message ?? "Loading..."}</Text>
      </View>
    );
  }

  if (props.variant === "error") {
    return (
      <View style={styles.container} accessibilityRole="alert">
        <Ionicons name="alert-circle-outline" size={40} color={COLORS.red} />
        <Text style={[styles.message, styles.error]}>{props.message}</Text>
        <Pressable
          onPress={props.onRetry}
          accessibilityRole="button"
          style={({ pressed }) => [
            styles.button,
            pressed && styles.buttonPressed,
          ]}
        >
          <Text style={styles.buttonText}>Retry</Text>
        </Pressable>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <Ionicons name="search-outline" size={36} color={COLORS.greyLight} />
      <Text style={styles.message}>{props.message}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    width: "100%",
    alignItems: "center",
    justifyContent: "center",
    gap: 16,
    padding: 24,
  },
  logo: {
    width: 64,
    height: 64,
    borderRadius: 16,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: COLORS.orange,
    boxShadow: "0 6px 16px rgba(232,113,26,0.25)",
  },
  message: {
    // Sans ça, le texte prend sa largeur « naturelle » (sur une ligne) au
    // lieu de la largeur de l'écran, et il est coupé au lieu d'aller à la ligne
    alignSelf: "stretch",
    fontSize: 15,
    color: COLORS.grey,
    textAlign: "center",
  },
  error: {
    color: COLORS.red,
  },
  button: {
    paddingHorizontal: 28,
    paddingVertical: 12,
    borderRadius: 12,
    backgroundColor: COLORS.orange,
  },
  buttonPressed: {
    backgroundColor: COLORS.orangeDark,
  },
  buttonText: {
    color: COLORS.white,
    fontSize: 15,
    fontWeight: "700",
  },
});
