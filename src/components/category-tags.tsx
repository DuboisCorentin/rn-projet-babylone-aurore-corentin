import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";

import { RECIPE_CATEGORIES, RECIPE_CATEGORY_LABELS, RecipeCategory } from "@/models/recipe";
import { COLORS } from "@/theme/colors";

type CategoryTagsProps = {
  selected: RecipeCategory[];
  onChange: (selected: RecipeCategory[]) => void;
  // Ajoute un tag « All » en tête, sélectionné quand rien n'est choisi
  // (utile pour un filtre, pas pour le formulaire d'une recette)
  showAll?: boolean;
  // Décalage horizontal pour que les tags défilent jusqu'au bord de l'écran
  // (doit correspondre au padding horizontal du parent)
  bleed?: number;
};

type Tag = { value: RecipeCategory | "all"; label: string };

const ALL_TAG: Tag = { value: "all", label: "All" };
const CATEGORY_TAGS: Tag[] = RECIPE_CATEGORIES.map((category) => ({
  value: category,
  label: RECIPE_CATEGORY_LABELS[category],
}));

// Répartit les tags sur 2 lignes en alternant (1er → ligne 1, 2e → ligne 2,
// 3e → ligne 1…) pour que les deux lignes aient la même longueur
function toTwoRows(tags: Tag[]): Tag[][] {
  return [
    tags.filter((_, index) => index % 2 === 0),
    tags.filter((_, index) => index % 2 === 1),
  ];
}

export function CategoryTags({ selected, onChange, showAll = false, bleed = 0 }: CategoryTagsProps) {
  const rows = toTwoRows(showAll ? [ALL_TAG, ...CATEGORY_TAGS] : CATEGORY_TAGS);

  const isSelected = (value: Tag["value"]) =>
    value === "all" ? selected.length === 0 : selected.includes(value);

  // Ajoute ou retire la catégorie
  const toggle = (value: Tag["value"]) => {
    if (value === "all") {
      onChange([]);
    } else if (selected.includes(value)) {
      onChange(selected.filter((category) => category !== value));
    } else {
      onChange([...selected, value]);
    }
  };

  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      style={{ marginHorizontal: -bleed }}
      contentContainerStyle={{ paddingHorizontal: bleed }}
    >
      <View style={styles.rows}>
        {rows.map((row, rowIndex) => (
          <View key={rowIndex} style={styles.row}>
            {row.map((tag) => {
              const active = isSelected(tag.value);
              return (
                <Pressable
                  key={tag.value}
                  onPress={() => toggle(tag.value)}
                  style={[styles.tag, active && styles.tagSelected]}
                  accessibilityRole="checkbox"
                  accessibilityState={{ checked: active }}
                >
                  <Text style={[styles.text, active && styles.textSelected]}>
                    {tag.label}
                  </Text>
                </Pressable>
              );
            })}
          </View>
        ))}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  rows: {
    gap: 8,
  },
  row: {
    flexDirection: "row",
    gap: 8,
  },
  tag: {
    paddingHorizontal: 16,
    paddingVertical: 7,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: COLORS.line,
    backgroundColor: COLORS.white,
  },
  tagSelected: {
    borderColor: COLORS.orange,
    backgroundColor: COLORS.peach,
  },
  text: {
    fontSize: 13,
    color: COLORS.greyDark,
  },
  textSelected: {
    color: COLORS.ink,
    fontWeight: "600",
  },
});
