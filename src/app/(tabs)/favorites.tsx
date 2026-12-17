import { router } from "expo-router";
import { useState } from "react";
import { FlatList, SectionList, StyleSheet, Text, View } from "react-native";
import Animated, { FadeIn } from "react-native-reanimated";

import { FavoriteCard } from "@/components/favorite-card";
import { FavoriteNoteModal } from "@/components/favorite-note-modal";
import { FavoritesCount } from "@/components/favorites-count";
import { StateMessage } from "@/components/state-message";
import { useColumns } from "@/hooks/use-columns";
import { useFavorites } from "@/hooks/use-favorites";
import { Favorite, groupFavoritesByCategory } from "@/models/favorite";
import { COLORS } from "@/theme/colors";

export default function FavoritesScreen() {
  const { favorites, loading, error, removeFavorite, updateNote, retry } = useFavorites();
  const columns = useColumns();
  const [editing, setEditing] = useState<Favorite | null>(null);
  const [removeError, setRemoveError] = useState("");

  const sections = groupFavoritesByCategory(favorites);
  const sortedFavorites = sections.flatMap((section) => section.data);

  async function remove(recipeId: string) {
    const message = await removeFavorite(recipeId);
    setRemoveError(message);
    return message;
  }

  function openRecipe(id: string) {
    router.push({ pathname: "/recipes/[id]", params: { id } });
  }

  function renderFavorite({ item }: { item: Favorite }) {
    return (
      <Animated.View entering={FadeIn.duration(200)} style={[styles.cell, { width: `${100 / columns}%` }]}>
        <FavoriteCard
          favorite={item}
          onOpen={() => openRecipe(item.recipeId)}
          onEditNote={() => setEditing(item)}
          onRemove={() => remove(item.recipeId)}
        />
      </Animated.View>
    );
  }

  if (loading) return <StateMessage variant="loading" message="Loading your favorites..." />;
  if (error) return <StateMessage variant="error" message={error} onRetry={retry} />;

  const header = (
    <View style={styles.header}>
      <Text style={styles.title}>My favorites</Text>
      <FavoritesCount />
    </View>
  );
  const empty = <Text style={styles.empty}>No favorites yet. Tap the heart on a recipe to add one.</Text>;

  return (
    <View style={styles.screen}>
      {removeError !== "" && <Text style={styles.error}>{removeError}</Text>}

      {columns === 1 ? (
        <SectionList
          contentContainerStyle={styles.container}
          sections={sections}
          keyExtractor={(favorite) => favorite.recipeId}
          renderItem={renderFavorite}
          renderSectionHeader={({ section }) => (
            <Text style={styles.sectionTitle}>{section.title} ({section.data.length})</Text>
          )}
          stickySectionHeadersEnabled={false}
          ListHeaderComponent={header}
          ListEmptyComponent={empty}
        />
      ) : (
        <FlatList
          key={columns}
          contentContainerStyle={styles.container}
          data={sortedFavorites}
          numColumns={columns}
          keyExtractor={(favorite) => favorite.recipeId}
          renderItem={renderFavorite}
          ListHeaderComponent={header}
          ListEmptyComponent={empty}
        />
      )}

      {editing && (
        <FavoriteNoteModal
          favorite={editing}
          onSave={(note) => updateNote(editing.recipeId, note)}
          onClose={() => setEditing(null)}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: COLORS.white,
  },
  container: {
    width: "100%",
    maxWidth: 1100,
    alignSelf: "center",
    padding: 8,
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    padding: 8,
  },
  title: {
    fontSize: 26,
    color: COLORS.ink,
  },
  sectionTitle: {
    paddingHorizontal: 8,
    paddingTop: 16,
    fontSize: 17,
    fontWeight: "500",
    color: COLORS.ink,
  },
  cell: {
    padding: 8,
  },
  empty: {
    paddingVertical: 60,
    textAlign: "center",
    fontSize: 15,
    color: COLORS.grey,
  },
  error: {
    padding: 12,
    textAlign: "center",
    fontSize: 13,
    color: COLORS.red,
  },
});
