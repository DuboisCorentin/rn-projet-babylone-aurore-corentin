import { useState } from "react";
import { KeyboardAvoidingView, Modal, StyleSheet, Text, TextInput, View } from "react-native";
import Animated, { FadeInDown } from "react-native-reanimated";

import { PressableScale } from "@/components/pressable-scale";
import { Favorite, FAVORITE_NOTE_MAX_LENGTH } from "@/models/favorite";
import { COLORS } from "@/theme/colors";

type FavoriteNoteModalProps = {
  favorite: Favorite;
  onSave: (note: string) => Promise<string>;
  onClose: () => void;
};

export function FavoriteNoteModal({ favorite, onSave, onClose }: FavoriteNoteModalProps) {
  const [note, setNote] = useState(favorite.note ?? "");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  async function save() {
    setSaving(true);
    const message = await onSave(note);
    setSaving(false);
    setError(message);
    if (message === "") onClose();
  }

  return (
    <Modal transparent animationType="fade" onRequestClose={onClose}>
      <KeyboardAvoidingView behavior="padding" style={styles.screen}>
        <Animated.View entering={FadeInDown.duration(220)} style={styles.box}>
          <Text style={styles.title}>My note</Text>
          <Text style={styles.recipe}>{favorite.title}</Text>
          <TextInput
            style={styles.input}
            value={note}
            onChangeText={setNote}
            placeholder="Less salt, double the sauce..."
            placeholderTextColor={COLORS.grey}
            maxLength={FAVORITE_NOTE_MAX_LENGTH}
            multiline
            autoFocus
            accessibilityLabel="Note"
          />
          <Text style={styles.counter}>{note.length}/{FAVORITE_NOTE_MAX_LENGTH}</Text>
          {error !== "" && <Text style={styles.error}>{error}</Text>}
          <View style={styles.actions}>
            <PressableScale style={styles.button} onPress={onClose} accessibilityRole="button">
              <Text style={styles.cancelText}>Cancel</Text>
            </PressableScale>
            <PressableScale
              style={[styles.button, styles.saveButton]}
              onPress={save}
              disabled={saving}
              accessibilityRole="button"
            >
              <Text style={styles.saveText}>{saving ? "Saving..." : "Save"}</Text>
            </PressableScale>
          </View>
        </Animated.View>
      </KeyboardAvoidingView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    justifyContent: "center",
    padding: 20,
    backgroundColor: "rgba(0, 0, 0, 0.4)",
  },
  box: {
    width: "100%",
    maxWidth: 480,
    alignSelf: "center",
    gap: 10,
    padding: 20,
    borderRadius: 20,
    backgroundColor: COLORS.white,
  },
  title: {
    fontSize: 18,
    fontWeight: "500",
    color: COLORS.ink,
  },
  recipe: {
    fontSize: 14,
    color: COLORS.grey,
  },
  input: {
    minHeight: 110,
    maxHeight: 180,
    padding: 12,
    borderWidth: 1,
    borderColor: COLORS.line,
    borderRadius: 12,
    fontSize: 16,
    textAlignVertical: "top",
    color: COLORS.ink,
  },
  counter: {
    alignSelf: "flex-end",
    fontSize: 12,
    color: COLORS.grey,
  },
  error: {
    fontSize: 13,
    color: COLORS.red,
  },
  actions: {
    flexDirection: "row",
    gap: 10,
  },
  button: {
    flex: 1,
    alignItems: "center",
    padding: 14,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: COLORS.line,
  },
  saveButton: {
    borderColor: COLORS.orange,
    backgroundColor: COLORS.orange,
  },
  cancelText: {
    fontSize: 15,
    color: COLORS.ink,
  },
  saveText: {
    fontSize: 15,
    fontWeight: "500",
    color: COLORS.white,
  },
});
