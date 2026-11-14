import Ionicons from "@expo/vector-icons/Ionicons";
import { useState } from "react";
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View } from "react-native";

import { COLORS } from "@/theme/colors";

type CountrySelectProps = {
  countries: string[];
  value: string | null;
  onChange: (country: string | null) => void;
  label?: string;
};

// Select de pays avec recherche. Seul l'état d'affichage (ouvert / texte
// tapé) est local : la valeur choisie vient de l'écran (composant contrôlé)
export function CountrySelect({ countries, value, onChange, label }: CountrySelectProps) {
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState("");

  const query = search.trim().toLowerCase();
  const visibleCountries = countries.filter((country) =>
    country.toLowerCase().includes(query),
  );

  const select = (country: string) => {
    onChange(country);
    setOpen(false);
    setSearch("");
  };

  return (
    <View style={styles.container}>
      {label !== undefined && <Text style={styles.label}>{label}</Text>}
      <View style={styles.row}>
        <Pressable
          onPress={() => setOpen((current) => !current)}
          style={[styles.field, open && styles.fieldOpen]}
          accessibilityRole="button"
          accessibilityState={{ expanded: open }}
        >
          <Text style={[styles.fieldText, value === null && styles.placeholder]}>
            {value ?? "Choose a country"}
          </Text>
          <Ionicons
            name={open ? "chevron-up" : "chevron-down"}
            size={18}
            color={COLORS.greyDark}
          />
        </Pressable>

        {value !== null && (
          <Pressable
            onPress={() => onChange(null)}
            style={styles.clear}
            accessibilityRole="button"
            accessibilityLabel="Remove country"
          >
            <Ionicons name="close" size={18} color={COLORS.greyDark} />
          </Pressable>
        )}
      </View>

      {open && (
        <View style={styles.menu}>
          <View style={styles.menuSearch}>
            <Ionicons name="search-outline" size={16} color={COLORS.greyDark} />
            <TextInput
              value={search}
              onChangeText={setSearch}
              placeholder="Search a country"
              placeholderTextColor={COLORS.grey}
              style={styles.menuInput}
              autoCorrect={false}
              autoFocus
            />
            <Text style={styles.menuCount}>
              {visibleCountries.length}{" "}
              {visibleCountries.length > 1 ? "countries" : "country"}
            </Text>
          </View>

          <ScrollView
            style={styles.options}
            nestedScrollEnabled
            keyboardShouldPersistTaps="handled"
          >
            {visibleCountries.length === 0 && (
              <Text style={styles.noOption}>No country found</Text>
            )}
            {visibleCountries.map((country) => {
              const selected = country === value;
              return (
                <Pressable
                  key={country}
                  onPress={() => select(country)}
                  style={({ pressed }) => [
                    styles.option,
                    pressed && styles.optionPressed,
                    selected && styles.optionSelected,
                  ]}
                  accessibilityRole="button"
                  accessibilityState={{ selected }}
                >
                  <Text style={styles.optionText}>{country}</Text>
                </Pressable>
              );
            })}
          </ScrollView>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: 8,
  },
  label: {
    fontSize: 12,
    color: COLORS.grey,
  },
  row: {
    flexDirection: "row",
    gap: 8,
  },
  field: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 14,
    paddingVertical: 12,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: COLORS.line,
    backgroundColor: COLORS.white,
  },
  fieldOpen: {
    borderColor: COLORS.orange,
  },
  fieldText: {
    fontSize: 15,
    color: COLORS.ink,
  },
  placeholder: {
    color: COLORS.grey,
  },
  clear: {
    width: 46,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 12,
    borderWidth: 1,
    borderColor: COLORS.line,
    backgroundColor: COLORS.white,
  },
  menu: {
    borderRadius: 12,
    borderWidth: 1,
    borderColor: COLORS.line,
    backgroundColor: COLORS.white,
    boxShadow: "0 4px 16px rgba(20,20,30,0.12)",
    overflow: "hidden",
  },
  menuSearch: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    paddingHorizontal: 12,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.line,
  },
  menuInput: {
    flex: 1,
    paddingVertical: 10,
    fontSize: 15,
    color: COLORS.ink,
  },
  menuCount: {
    fontSize: 12,
    color: COLORS.grey,
  },
  options: {
    maxHeight: 220,
  },
  option: {
    paddingHorizontal: 14,
    paddingVertical: 11,
  },
  optionPressed: {
    backgroundColor: COLORS.background,
  },
  optionSelected: {
    backgroundColor: COLORS.peach,
  },
  optionText: {
    fontSize: 15,
    color: COLORS.ink,
  },
  noOption: {
    padding: 14,
    fontSize: 14,
    color: COLORS.grey,
  },
});
