import Ionicons from "@expo/vector-icons/Ionicons";
import type { TabTriggerSlotProps } from "expo-router/ui";
import type { ComponentProps } from "react";
import { Pressable, StyleSheet, Text } from "react-native";

import { COLORS } from "@/theme/colors";

type WebNavBarLinkProps = TabTriggerSlotProps & {
  label: string;
  // donne tous les name possible pour Ionicons. si on met juste un string on pourrait passer
  // n'importe quoi et donc générer une erreur enj passant un nom d'icone qui n'existe pas
  icon: ComponentProps<typeof Ionicons>["name"];
};

// Lien de la navbar web. Le asChild de <TabTrigger> lui passe isFocused et onPress
export function WebNavBarLink({
  label,
  icon,
  isFocused = false,
  onPress,
}: WebNavBarLinkProps) {
  const color = isFocused ? COLORS.orange : COLORS.greyDark;

  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [
        styles.link,
        isFocused && styles.linkActive,
        pressed && styles.linkPressed,
      ]}
    >
      <Ionicons name={icon} size={18} color={color} />
      <Text style={[styles.label, { color }]}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  link: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    paddingVertical: 8,
    paddingHorizontal: 14,
    borderRadius: 999,
  },
  linkActive: {
    backgroundColor: COLORS.peach, // on met une couleur de fond sur le lien de la page courante
  },
  linkPressed: {
    opacity: 0.7, // on réduit l'opacité pour le gris soit plus clair qu'on on appuie sur le lien
  },
  label: {
    fontSize: 15,
    fontWeight: "600",
  },
});
