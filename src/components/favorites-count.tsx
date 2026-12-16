import { StyleSheet, Text } from "react-native";

import { useFavorites } from "@/hooks/use-favorites";
import { COLORS } from "@/theme/colors";

export function FavoritesCount() {
  const { count } = useFavorites();
  return (
    <Text style={styles.badge}>
      {count} {count > 1 ? "recipes" : "recipe"}
    </Text>
  );
}

const styles = StyleSheet.create({
  badge: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
    overflow: "hidden",
    backgroundColor: COLORS.peach,
    color: COLORS.orangeDark,
    fontSize: 13,
    fontWeight: "600",
  },
});
