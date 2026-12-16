import MaterialCommunityIcons from "@expo/vector-icons/MaterialCommunityIcons";
import { Pressable, StyleSheet, Text, View } from "react-native";

import { COLORS } from "@/theme/colors";

// Encadré « Cooking mode available » de l'écran 07b : ouvre le mode cuisine pas à pas.
export function CookModeCard({ onPress }: { onPress: () => void }) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      style={({ pressed }) => [styles.card, pressed && styles.pressed]}
    >
      <View style={styles.icon}>
        <MaterialCommunityIcons name="chef-hat" size={22} color={COLORS.white} />
      </View>
      <View style={styles.texts}>
        <Text style={styles.title}>Cooking mode available</Text>
        <Text style={styles.description}>
          Cook step by step, following each instruction in large text, with a built-in timer.
        </Text>
      </View>
      <Text style={styles.chevron} accessibilityElementsHidden>
        ›
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    padding: 14,
    borderRadius: 14,
    backgroundColor: COLORS.peach,
  },
  pressed: {
    opacity: 0.8,
  },
  icon: {
    width: 40,
    height: 40,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: COLORS.orange,
  },
  texts: {
    flex: 1,
    gap: 3,
  },
  title: {
    fontSize: 14,
    fontWeight: "500",
    color: COLORS.ink,
  },
  description: {
    fontSize: 12,
    lineHeight: 17,
    color: COLORS.greyDark,
  },
  chevron: {
    fontSize: 22,
    color: COLORS.ink,
  },
});
