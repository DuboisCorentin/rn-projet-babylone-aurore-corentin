import Ionicons from "@expo/vector-icons/Ionicons";
import { Image } from "expo-image";
import { StyleSheet, Text, View } from "react-native";
import Animated, { useAnimatedStyle, useSharedValue, withTiming } from "react-native-reanimated";

import { PressableScale } from "@/components/pressable-scale";
import { Favorite } from "@/models/favorite";
import { RECIPE_CATEGORY_LABELS } from "@/models/recipe";
import { COLORS } from "@/theme/colors";

type FavoriteCardProps = {
  favorite: Favorite;
  onOpen: () => void;
  onEditNote: () => void;
  onRemove: () => Promise<string>;
};

const REMOVE_DURATION = 180;

export function FavoriteCard({ favorite, onOpen, onEditNote, onRemove }: FavoriteCardProps) {
  const visible = useSharedValue(1);
  const removeStyle = useAnimatedStyle(() => ({
    opacity: visible.get(),
    transform: [{ scale: 0.9 + visible.get() * 0.1 }],
  }));

  function remove() {
    visible.set(withTiming(0, { duration: REMOVE_DURATION }));
    setTimeout(async () => {
      const error = await onRemove();
      if (error) visible.set(withTiming(1));
    }, REMOVE_DURATION);
  }

  return (
    <Animated.View style={[styles.card, removeStyle]}>
      <PressableScale
        style={styles.photo}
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
      </PressableScale>

      <PressableScale
        style={styles.heart}
        onPress={remove}
        hitSlop={8}
        accessibilityRole="button"
        accessibilityLabel={`Remove ${favorite.title} from favorites`}
      >
        <Ionicons name="heart" size={18} color={COLORS.orange} />
      </PressableScale>

      <PressableScale
        style={styles.noteRow}
        onPress={onEditNote}
        accessibilityRole="button"
        accessibilityLabel={`Edit the note of ${favorite.title}`}
      >
        <Text style={styles.note}>{favorite.note ?? "Add a note"}</Text>
        <Ionicons name="pencil" size={15} color={COLORS.grey} />
      </PressableScale>
    </Animated.View>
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
