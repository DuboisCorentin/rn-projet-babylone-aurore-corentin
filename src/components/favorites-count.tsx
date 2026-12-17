import { StyleSheet } from "react-native";
import Animated, { ZoomIn } from "react-native-reanimated";

import { useFavorites } from "@/hooks/use-favorites";
import { COLORS } from "@/theme/colors";

export function FavoritesCount() {
  const { count } = useFavorites();
  return (
    <Animated.Text key={count} entering={ZoomIn.duration(200)} style={styles.badge}>
      {count} {count > 1 ? "recipes" : "recipe"}
    </Animated.Text>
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
