import { COLORS } from "@/theme/colors";
import { StyleSheet, Text, View } from "react-native";

type RecipeStatsProps = {
  origin?: string;
  ingredientsCount: number;
  stepsCount: number;
};

export function RecipeStats({
  origin,
  ingredientsCount,
  stepsCount,
}: RecipeStatsProps) {
  return (
    <View style={styles.stats}>
      {/* La colonne Origin n'est affichée que si la recette a une origine */}
      {/* ternaire et pas && : si origin valait "", && renverrait "" hors d'un <Text> et ferait planter React Native */}
      {origin ? <StatItem label="Origin" value={origin} /> : null}
      <StatItem
        label="Ingredients"
        value={String(ingredientsCount)} // value attend du texte : on convertit le nombre en string
        withSeparator={!!origin} // trait à gauche seulement s'il y a une colonne Origin avant
      />
      <StatItem label="Steps" value={String(stepsCount)} withSeparator />
    </View>
  );
}

// Une colonne du bloc : un petit libellé gris au-dessus d'une valeur.
// Pas d'export : c'est une pièce interne de RecipeStats, personne d'autre n'en a besoin.
type StatItemProps = {
  label: string;
  value: string;
  withSeparator?: boolean; // trait vertical à gauche
};

function StatItem({ label, value, withSeparator }: StatItemProps) {
  return (
    <View style={[styles.item, withSeparator && styles.separator]}>
      <Text style={styles.label}>{label}</Text>
      <Text style={styles.value}>{value}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  stats: {
    flexDirection: "row",
    backgroundColor: COLORS.background,
    borderRadius: 14,
    paddingVertical: 12,
  },
  item: {
    flex: 1,
    alignItems: "center",
    gap: 6,
    paddingHorizontal: 6,
  },
  separator: {
    borderLeftWidth: 1,
    borderLeftColor: COLORS.line,
  },
  label: {
    fontSize: 12,
    color: COLORS.grey,
  },
  value: {
    fontSize: 15,
    fontWeight: "500",
    color: COLORS.ink,
    textAlign: "center",
  },
});
