import { SectionList, StyleSheet, Text } from "react-native";
import { FavoriteCard } from "@/components/favorite-card";
import { FavoritesCount } from "@/components/favorites-count";
import { useFavorites } from "@/hooks/use-favorites";
import { groupFavoritesByCategory } from "@/models/favorite";
import { COLORS } from "@/theme/colors";

export default function FavoritesScreen() {
  const { favorites } = useFavorites();

  const sections = groupFavoritesByCategory(favorites);

  return (
    <SectionList
      style={styles.screen}
      contentContainerStyle={styles.container}
      sections={sections}
      keyExtractor={(favorite) => favorite.recipeId}
      stickySectionHeadersEnabled={false}
      ListHeaderComponent={<FavoritesCount />}
      ListEmptyComponent={
        <Text style={styles.empty}>
          {"il n'y a pas de favori pour le moment"}
        </Text>
      }
      renderSectionHeader={({ section }) => (
        <Text style={styles.sectionTitle}>
          {section.title}
          <Text style={styles.sectionCount}> {section.data.length}</Text>
        </Text>
      )}
      renderItem={({ item }) => <FavoriteCard favorite={item} />}
    />
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: COLORS.white,
  },

  container: {
    width: "100%",
    maxWidth: 560,
    alignSelf: "center",
    padding: 20,
    gap: 14,
  },

  empty: {
    marginTop: 40,
    textAlign: "center",
    fontSize: 15,
    color: COLORS.grey,
  },

  sectionTitle: {
    marginTop: 8,
    fontSize: 22,
    color: COLORS.ink,
  },

  sectionCount: {
    fontSize: 12,
    color: COLORS.grey,
  },
});
