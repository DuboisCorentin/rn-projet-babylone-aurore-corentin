import { StyleSheet, Text, View } from "react-native";
import { useFavorites } from "@/hooks/use-favorites";

// ici on affiche le nombre de favoris

export function FavoritesCount() {
  const { count } = useFavorites();
  return (
    <View style={styles.badge}>
      <Text style={styles.text}>
        {count} {count > 1 ? "favoris" : "favori"}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    alignSelf: "center",
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
    backgroundColor: "#ffa44f",
  },

  text: {
    color: "#fff",
    fontWeight: "600",
  },
});
