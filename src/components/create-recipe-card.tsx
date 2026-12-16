import { Pressable, StyleSheet, Text, View } from "react-native";

import { COLORS } from "@/theme/colors";

// Encadré « Add a recipe » en haut de l'écran 07.
export function CreateRecipeCard({ onPress }: { onPress: () => void }) {
  return (
    <View style={styles.card}>
      <View style={styles.texts}>
        <Text style={styles.title}>Add a recipe</Text>
        <Text style={styles.description}>
          Add a photo of your dish, then fill in the ingredients and the steps.
        </Text>
      </View>
      <Pressable
        onPress={onPress}
        accessibilityRole="button"
        style={({ pressed }) => [styles.button, pressed && styles.buttonPressed]}
      >
        <Text style={styles.buttonText}>+ Create a recipe</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    gap: 14,
    padding: 18,
    borderRadius: 18,
    backgroundColor: COLORS.peach,
  },
  texts: {
    gap: 4,
  },
  title: {
    fontSize: 17,
    fontWeight: "500",
    color: COLORS.ink,
  },
  description: {
    fontSize: 13,
    lineHeight: 19,
    color: COLORS.greyDark,
  },
  button: {
    alignItems: "center",
    padding: 13,
    borderRadius: 12,
    backgroundColor: COLORS.orange,
  },
  buttonPressed: {
    backgroundColor: COLORS.orangeDark,
    transform: [{ scale: 0.98 }],
  },
  buttonText: {
    fontSize: 15,
    fontWeight: "500",
    color: COLORS.white,
  },
});
