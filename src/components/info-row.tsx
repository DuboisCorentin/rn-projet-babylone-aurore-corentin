import { COLORS } from "@/theme/colors";
import { StyleSheet, Text, View } from "react-native";

type InfoRowProps = {
  label: string;
  value: string;
};

export function InfoRow({ label, value }: InfoRowProps) {
  return (
    <View style={styles.row}>
      <Text style={styles.label}>{label}</Text>
      <Text style={styles.value}>{value}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: "row", // les deux textes côte à côte (par défaut c'est en colonne)
    justifyContent: "space-between", // label à gauche, valeur à droite
    gap: 12,
    paddingVertical: 12,
    borderTopWidth: 1,
    borderTopColor: COLORS.line,
  },
  label: {
    fontSize: 14,
    color: COLORS.grey,
  },
  value: {
    fontSize: 14,
    color: COLORS.ink,
    textAlign: "right",
    flexShrink: 1, // si c'est trop long on va à la ligne au lieu de déborder de l'écran
  },
});
