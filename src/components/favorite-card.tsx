import Ionicons from "@expo/vector-icons/Ionicons";
import { Image } from "expo-image";
import { Pressable, StyleSheet, Text, View } from "react-native";

import { Favorite } from "@/models/favorite";
import { RECIPE_CATEGORY_LABELS } from "@/models/recipe";
import { COLORS } from "@/theme/colors";

type FavoriteCardProps = {
  favorite: Favorite;
  onOpen: () => void;
  onEditNote: () => void;
  onRemove: () => void;
};

export function FavoriteCard({ favorite, onOpen, onEditNote, onRemove }: FavoriteCardProps) {
  return (
    <View style={styles.card}>
      <Pressable
        style={({ pressed }) => [styles.photo, pressed && styles.pressed]}
        onPress={onOpen}
        accessibilityRole="button"
        accessibilityLabel={`Open ${favorite.title}`}
      >
        <Image source={favorite.imageUrl} style={StyleSheet.absoluteFill} contentFit="cover" />
        <View style={styles.gradient} />
        <View style={styles.content}>
          <Text style={styles.category}>{RECIPE_CATEGORY_LABELS[favorite.category]}</Text>
          <Text style={styles.title} numberOfLines={2}>{favorite.title}</Text>
        </View>
      </Pressable>

      <Pressable
        style={({ pressed }) => [styles.heart, pressed && styles.pressed]}
        onPress={onRemove}
        hitSlop={8}
        accessibilityRole="button"
        accessibilityLabel={`Remove ${favorite.title} from favorites`}
      >
        <Ionicons name="heart" size={18} color={COLORS.orange} />
      </Pressable>

      <Pressable
        style={({ pressed }) => [styles.noteRow, pressed && styles.pressed]}
        onPress={onEditNote}
        accessibilityRole="button"
        accessibilityLabel={`Edit the note of ${favorite.title}`}
      >
        <Text style={styles.note}>{favorite.note ?? "Add a note"}</Text>
        <Ionicons name="pencil" size={15} color={COLORS.grey} />
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    flexGrow: 1,
    borderRadius: 18,
    overflow: "hidden",
    borderWidth: 1,
    borderColor: COLORS.line,
    backgroundColor: COLORS.white,
  },
  photo: {
    height: 180,
    justifyContent: "flex-end",
    backgroundColor: COLORS.background,
  },
  pressed: {
    opacity: 0.7,
  },
  gradient: {
    ...StyleSheet.absoluteFill,
    backgroundImage: COLORS.photoGradient,
  },
  content: {
    padding: 14,
    gap: 6,
  },
  category: {
    alignSelf: "flex-start",
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 10,
    overflow: "hidden",
    backgroundColor: COLORS.orange,
    color: COLORS.white,
    fontSize: 11,
    fontWeight: "700",
  },
  title: {
    color: COLORS.white,
    fontSize: 18,
    fontWeight: "700",
  },
  heart: {
    position: "absolute",
    top: 12,
    right: 12,
    width: 34,
    height: 34,
    borderRadius: 17,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: COLORS.heartButton,
  },
  noteRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    padding: 14,
  },
  note: {
    flex: 1,
    fontSize: 14,
    color: COLORS.grey,
  },
});
