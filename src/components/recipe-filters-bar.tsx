import Ionicons from "@expo/vector-icons/Ionicons";
import { useState } from "react";
import { Pressable, StyleSheet, Text, TextInput, View } from "react-native";

import { CategoryTags } from "@/components/category-tags";
import { CountrySelect } from "@/components/country-select";
import { RecipeFilters } from "@/models/recipe";
import { COLORS } from "@/theme/colors";

type RecipeFiltersBarProps = {
  filters: RecipeFilters;
  onChange: (changes: Partial<RecipeFilters>) => void;
  countries: string[];
};

// barre de recherche, par catégories, par pays
export function RecipeFiltersBar({ filters, onChange, countries }: RecipeFiltersBarProps) {
  // État d'affichage uniquement (pas de données chargées ici)
  const [focused, setFocused] = useState(false);
  const [panelOpen, setPanelOpen] = useState(false);

  const hasActiveFilter = filters.origin !== null;

  return (
    <View style={styles.container}>
      <View style={[styles.search, focused && styles.searchFocused]}>
        <Ionicons name="search-outline" size={18} color={COLORS.greyDark} />
        <TextInput
          value={filters.query}
          onChangeText={(query) => onChange({ query })}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          placeholder="Search a recipe"
          placeholderTextColor={COLORS.grey}
          style={styles.input}
          autoCorrect={false}
          returnKeyType="search"
        />
        {filters.query !== "" && (
          <Pressable
            onPress={() => onChange({ query: "" })}
            hitSlop={8}
            accessibilityRole="button"
            accessibilityLabel="Clear search"
          >
            <Ionicons name="close-circle" size={18} color={COLORS.greyLight} />
          </Pressable>
        )}
        <Pressable
          onPress={() => setPanelOpen((current) => !current)}
          style={[styles.filterButton, panelOpen && styles.filterButtonOpen]}
          hitSlop={6}
          accessibilityRole="button"
          accessibilityLabel="Filters"
          accessibilityState={{ expanded: panelOpen }}
        >
          <Ionicons
            name="options-outline"
            size={20}
            color={
              panelOpen || hasActiveFilter ? COLORS.orangeDark : COLORS.greyDark
            }
          />
          {hasActiveFilter && <View style={styles.activeDot} />}
        </Pressable>
      </View>

      {panelOpen && (
        <View style={styles.panel}>
          <View style={styles.panelHeader}>
            <Text style={styles.panelTitle}>Filters</Text>
            {hasActiveFilter && (
              <Pressable onPress={() => onChange({ origin: null })} hitSlop={8}>
                <Text style={styles.reset}>Reset</Text>
              </Pressable>
            )}
          </View>
          <CountrySelect
            countries={countries}
            value={filters.origin}
            onChange={(origin) => onChange({ origin })}
          />
        </View>
      )}

      <CategoryTags
        showAll
        selected={filters.categories}
        onChange={(categories) => onChange({ categories })}
        bleed={16}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: 16,
  },
  search: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    paddingLeft: 14,
    paddingRight: 6,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: COLORS.greyLight,
    backgroundColor: COLORS.white,
    boxShadow: `0 2px 8px ${COLORS.shadow}`,
  },
  searchFocused: {
    borderColor: COLORS.orange,
  },
  input: {
    flex: 1,
    paddingVertical: 12,
    fontSize: 15,
    color: COLORS.ink,
    // Retire le contour bleu du navigateur sur le web
    outlineWidth: 0,
  },
  filterButton: {
    width: 36,
    height: 36,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
  },
  filterButtonOpen: {
    backgroundColor: COLORS.peach,
  },
  activeDot: {
    position: "absolute",
    top: 6,
    right: 6,
    width: 7,
    height: 7,
    borderRadius: 4,
    backgroundColor: COLORS.orange,
  },
  panel: {
    gap: 8,
    padding: 16,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: COLORS.line,
    backgroundColor: COLORS.white,
  },
  panelHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 4,
  },
  panelTitle: {
    fontSize: 16,
    color: COLORS.ink,
  },
  reset: {
    fontSize: 13,
    fontWeight: "600",
    color: COLORS.orangeDark,
  },
});
