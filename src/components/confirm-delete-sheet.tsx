import { Pressable, StyleSheet, Text, View } from "react-native";
import { SharedValue } from "react-native-reanimated";

import { COLORS } from "@/theme/colors";
import { BottomSheet } from "./bottom-sheet";

type ConfirmDeleteSheetProps = {
  isOpen: SharedValue<boolean>;
  recipeTitle: string;
  deleting: boolean;
  error: string | null;
  onConfirm: () => void;
  onCancel: () => void;
};

// Confirmation avant de supprimer une recette (écrans 07 et 07b).
// Réutilise la BottomSheet de la page profil.
export function ConfirmDeleteSheet({
  isOpen,
  recipeTitle,
  deleting,
  error,
  onConfirm,
  onCancel,
}: ConfirmDeleteSheetProps) {
  return (
    <BottomSheet isOpen={isOpen} onClose={deleting ? () => {} : onCancel}>
      <View style={styles.content} accessibilityRole="alert">
        <Text style={styles.title}>Delete this recipe?</Text>
        <Text style={styles.message}>“{recipeTitle}” will be removed from your recipes.</Text>
        {error && <Text style={styles.error}>{error}</Text>}
        <Pressable
          onPress={onConfirm}
          disabled={deleting}
          accessibilityRole="button"
          style={({ pressed }) => [
            styles.button,
            styles.deleteButton,
            pressed && styles.deletePressed,
            deleting && styles.disabled,
          ]}
        >
          <Text style={styles.deleteText}>{deleting ? "Deleting..." : "Delete"}</Text>
        </Pressable>
        <Pressable
          onPress={onCancel}
          disabled={deleting}
          accessibilityRole="button"
          style={({ pressed }) => [styles.button, styles.cancelButton, pressed && styles.cancelPressed]}
        >
          <Text style={styles.cancelText}>Cancel</Text>
        </Pressable>
      </View>
    </BottomSheet>
  );
}

const styles = StyleSheet.create({
  content: {
    gap: 10,
    paddingBottom: 10,
  },
  title: {
    fontSize: 18,
    fontWeight: "500",
    color: COLORS.ink,
  },
  message: {
    fontSize: 14,
    lineHeight: 21,
    color: COLORS.grey,
    paddingBottom: 6,
  },
  error: {
    fontSize: 13,
    color: COLORS.red,
  },
  button: {
    alignItems: "center",
    padding: 14,
    borderRadius: 14,
  },
  deleteButton: {
    backgroundColor: COLORS.red,
  },
  deletePressed: {
    backgroundColor: COLORS.redDark,
  },
  deleteText: {
    fontSize: 15,
    fontWeight: "500",
    color: COLORS.white,
  },
  cancelButton: {
    borderWidth: 1,
    borderColor: COLORS.line,
    backgroundColor: COLORS.white,
  },
  cancelPressed: {
    backgroundColor: COLORS.background,
  },
  cancelText: {
    fontSize: 15,
    color: COLORS.ink,
  },
  disabled: {
    opacity: 0.6,
  },
});
