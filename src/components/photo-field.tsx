import Ionicons from "@expo/vector-icons/Ionicons";
import { Image } from "expo-image";
import { ActivityIndicator, Platform, Pressable, StyleSheet, Text, View } from "react-native";

import { PhotoPickerController } from "@/hooks/use-photo-picker";
import { COLORS } from "@/theme/colors";

type PhotoFieldProps = {
  imageUrl?: string;
  photo: PhotoPickerController; // état + actions renvoyés par usePhotoPicker
  onRemove: () => void;
};

const isWeb = Platform.OS === "web";

// Zone photo du formulaire (écran 08) :
// - web : un bouton qui ouvre l'explorateur de fichiers ;
// - mobile / tablette : deux boutons, appareil photo ou galerie.
// Les boutons appellent directement le picker (pas d'Alert intermédiaire) : ouvrir
// l'appareil photo depuis une Alert en train de se fermer peut le figer sur iOS,
// et le navigateur exige que le picker s'ouvre directement dans le onPress.
export function PhotoField({ imageUrl, photo, onRemove }: PhotoFieldProps) {
  const disabled = photo.processing;

  return (
    <View style={styles.container}>
      {imageUrl ? (
        <View style={styles.frame}>
          <Image
            source={imageUrl}
            style={StyleSheet.absoluteFill}
            contentFit="cover"
            accessibilityLabel="Photo of the dish"
          />
          <View style={styles.actions}>
            <Pill label="Remove" color={COLORS.red} onPress={onRemove} disabled={disabled} />
            {isWeb ? (
              <Pill label="Change" color={COLORS.ink} onPress={photo.fromLibrary} disabled={disabled} />
            ) : (
              <>
                <Pill label="Camera" color={COLORS.ink} onPress={photo.fromCamera} disabled={disabled} />
                <Pill label="Gallery" color={COLORS.ink} onPress={photo.fromLibrary} disabled={disabled} />
              </>
            )}
          </View>
          {photo.processing && <Processing />}
        </View>
      ) : (
        <View style={[styles.frame, styles.empty]}>
          {photo.processing ? (
            <Processing />
          ) : (
            <>
              <Ionicons name="camera-outline" size={28} color={COLORS.grey} />
              <Text style={styles.emptyText}>Add a photo of the dish</Text>
              <View style={styles.emptyButtons}>
                {isWeb ? (
                  <SourceButton icon="folder-open-outline" label="Choose an image" onPress={photo.fromLibrary} />
                ) : (
                  <>
                    <SourceButton icon="camera-outline" label="Take a photo" onPress={photo.fromCamera} />
                    <SourceButton icon="images-outline" label="Gallery" onPress={photo.fromLibrary} />
                  </>
                )}
              </View>
            </>
          )}
        </View>
      )}
      {photo.error && (
        <Text style={styles.error} accessibilityRole="alert">
          {photo.error}
        </Text>
      )}
    </View>
  );
}

function SourceButton({
  icon,
  label,
  onPress,
}: {
  icon: keyof typeof Ionicons.glyphMap;
  label: string;
  onPress: () => void;
}) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      style={({ pressed }) => [styles.sourceButton, pressed && styles.sourcePressed]}
    >
      <Ionicons name={icon} size={16} color={COLORS.orangeDark} />
      <Text style={styles.sourceText}>{label}</Text>
    </Pressable>
  );
}

function Pill({
  label,
  color,
  onPress,
  disabled,
}: {
  label: string;
  color: string;
  onPress: () => void;
  disabled: boolean;
}) {
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      accessibilityRole="button"
      style={({ pressed }) => [styles.pill, pressed && styles.pillPressed]}
    >
      <Text style={[styles.pillText, { color }]}>{label}</Text>
    </Pressable>
  );
}

function Processing() {
  return (
    <View style={styles.processing}>
      <ActivityIndicator color={COLORS.orange} />
      <Text style={styles.processingText}>Processing the photo...</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: 6,
  },
  frame: {
    aspectRatio: 16 / 10,
    borderRadius: 16,
    overflow: "hidden",
    backgroundColor: COLORS.background,
  },
  empty: {
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    borderWidth: 1.5,
    borderStyle: "dashed",
    borderColor: COLORS.greyLight,
  },
  emptyButtons: {
    flexDirection: "row",
    gap: 8,
    marginTop: 4,
  },
  sourceButton: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 999,
    backgroundColor: COLORS.peach,
  },
  sourcePressed: {
    backgroundColor: COLORS.pink,
  },
  sourceText: {
    fontSize: 13,
    fontWeight: "500",
    color: COLORS.orangeDark,
  },
  emptyText: {
    fontSize: 14,
    color: COLORS.grey,
  },
  actions: {
    position: "absolute",
    right: 10,
    bottom: 10,
    flexDirection: "row",
    gap: 6,
  },
  pill: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 999,
    backgroundColor: COLORS.white,
    boxShadow: "0 2px 8px rgba(0,0,0,0.08)",
  },
  pillPressed: {
    backgroundColor: COLORS.background,
  },
  pillText: {
    fontSize: 12,
  },
  processing: {
    ...StyleSheet.absoluteFill,
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    backgroundColor: "rgba(244,245,248,0.85)",
  },
  processingText: {
    fontSize: 13,
    color: COLORS.greyDark,
  },
  error: {
    fontSize: 13,
    color: COLORS.red,
  },
});
