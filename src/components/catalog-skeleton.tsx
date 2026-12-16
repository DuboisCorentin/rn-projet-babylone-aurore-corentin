import { ScrollView, StyleSheet, View } from "react-native";

import { useColumns } from "@/hooks/use-columns";
import { COLORS } from "@/theme/colors";
import { Skeleton } from "./skeleton";

// Largeurs des fausses étiquettes de catégories (2 lignes, comme CategoryTags)
const TAG_ROWS = [
  [58, 96, 76, 88, 70],
  [88, 70, 100, 64, 92],
];
const CARD_COUNT = 6;

// Squelette de chargement de la page Home :
// même disposition que le catalogue (titre, recherche, catégories, compteur, cartes)
export function CatalogSkeleton() {
  const columns = useColumns();

  return (
    <ScrollView
      style={styles.screen}
      contentContainerStyle={styles.container}
      scrollEnabled={false}
      accessibilityRole="progressbar"
      accessibilityLabel="Loading recipes"
    >
      <View style={styles.header}>
        {/* « Hello …, what are we cooking tonight? » sur 2 lignes */}
        <View style={styles.heading}>
          <Skeleton width="52%" height={24} />
          <Skeleton width="84%" height={24} />
        </View>

        {/* barre de recherche */}
        <Skeleton height={48} radius={12} />

        {/* étiquettes de catégories */}
        <View style={styles.tagRows}>
          {TAG_ROWS.map((row, rowIndex) => (
            <View key={rowIndex} style={styles.tagRow}>
              {row.map((width, i) => (
                <Skeleton key={i} width={width} height={34} radius={999} />
              ))}
            </View>
          ))}
        </View>

        {/* « 790 recipes » */}
        <Skeleton width={90} height={14} radius={6} />
      </View>

      {/* cartes, sur autant de colonnes que le vrai catalogue */}
      <View style={styles.grid}>
        {Array.from({ length: CARD_COUNT }, (_, i) => (
          <View key={i} style={[styles.cell, { width: `${100 / columns}%` }]}>
            <View style={styles.card}>
              <Skeleton style={StyleSheet.absoluteFill} radius={16} />
              {/* catégorie, titre, détails en bas de la carte */}
              <View style={styles.cardContent}>
                <View style={[styles.cardLine, styles.cardPill]} />
                <View style={[styles.cardLine, styles.cardTitle]} />
                <View style={[styles.cardLine, styles.cardDetails]} />
              </View>
            </View>
          </View>
        ))}
      </View>
    </ScrollView>
  );
}

const CARD_LINE = "#D9DCE2"; // un peu plus foncé que le bloc, comme la maquette

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: COLORS.white,
  },
  // mêmes marges que le catalogue (index.tsx)
  container: {
    width: "100%",
    maxWidth: 1100,
    alignSelf: "center",
    padding: 8,
  },
  header: {
    gap: 16,
    padding: 8,
    paddingTop: 16,
  },
  heading: {
    gap: 10,
  },
  tagRows: {
    gap: 8,
    overflow: "hidden",
  },
  tagRow: {
    flexDirection: "row",
    gap: 8,
  },
  grid: {
    flexDirection: "row",
    flexWrap: "wrap",
  },
  cell: {
    padding: 8,
  },
  card: {
    height: 220,
    borderRadius: 16,
    overflow: "hidden",
    justifyContent: "flex-end",
  },
  cardContent: {
    padding: 14,
    paddingRight: "30%",
    gap: 8,
  },
  cardLine: {
    borderRadius: 6,
    backgroundColor: CARD_LINE,
  },
  cardPill: {
    width: 64,
    height: 20,
    borderRadius: 999,
  },
  cardTitle: {
    height: 18,
  },
  cardDetails: {
    width: "60%",
    height: 12,
  },
});
