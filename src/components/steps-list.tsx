import { COLORS } from "@/theme/colors";
import { StyleSheet, Text, View } from "react-native";

type StepsListProps = {
  steps: string[]; // Les étapes
};

export function StepsList({ steps }: StepsListProps) {
  return (
    <View style={styles.container}>
      <Text style={styles.title}>Steps</Text>
      {steps.map((step, index) => (
        <View key={index} style={styles.row}>
          <View style={styles.number}>
            <Text style={styles.numberText}>{index + 1}</Text>
          </View>
          <Text style={styles.text}>{step}</Text>
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: 12,
  },
  title: {
    fontSize: 15,
    fontWeight: "500",
    color: COLORS.ink,
  },
  row: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 12,
  },
  number: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: COLORS.peach,
    alignItems: "center",
    justifyContent: "center",
  },
  numberText: {
    fontSize: 12,
    fontWeight: "600",
    color: COLORS.orangeDark,
  },
  text: {
    flex: 1, // passe à la ligne au lieu de déborder
    fontSize: 14,
    lineHeight: 21,
    color: COLORS.ink,
    paddingTop: 2,
  },
});
