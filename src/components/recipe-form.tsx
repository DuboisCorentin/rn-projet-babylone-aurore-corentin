import Ionicons from "@expo/vector-icons/Ionicons";
import { ReactNode } from "react";
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { CategoryTags } from "@/components/category-tags";
import { CountrySelect } from "@/components/country-select";
import { PhotoField } from "@/components/photo-field";
import { PhotoPickerController } from "@/hooks/use-photo-picker";
import { IngredientRow, RecipeFormController, StepRow } from "@/hooks/use-recipe-form";
import { RECIPE_LIMITS } from "@/models/personal-recipe";
import { COLORS } from "@/theme/colors";

const SIDE_PADDING = 20;

type RecipeFormProps = {
  form: RecipeFormController; // état + actions renvoyés par useRecipeForm
  countries: string[]; // liste TheMealDB pour « Origin »
  photo: PhotoPickerController; // choix de la photo (usePhotoPicker)
  onClose: () => void;
  onSave: () => void;
};

// Formulaire de l'écran 08, commun à la création et à la modification.
// Composant contrôlé : il affiche form.values et appelle les actions du hook.
export function RecipeForm({ form, countries, photo, onClose, onSave }: RecipeFormProps) {
  const insets = useSafeAreaInsets();
  const { values } = form;
  if (!values) return null;

  const missingRequired = values.title.trim() === "" || values.categories.length === 0;
  let hint: string | null = null;
  if (missingRequired) hint = "Add a title and at least one category";
  else if (!form.isValid) hint = form.errors[0];

  // pas d'enregistrement pendant la compression de la photo
  const canSave = form.isValid && !form.saving && !photo.processing;
  let saveLabel = form.isEditing ? "Save changes" : "Save recipe";
  if (form.saving) saveLabel = "Saving...";

  return (
    <KeyboardAvoidingView
      style={styles.screen}
      behavior={Platform.OS === "ios" ? "padding" : undefined}
    >
      <RecipeFormHeader title={form.isEditing ? "Edit recipe" : "New recipe"} onClose={onClose} />

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled"
      >
        <PhotoField
          imageUrl={values.imageUrl}
          photo={photo}
          onRemove={() => form.setImageUrl(undefined)}
        />

        <Field label="Title">
          <TextInput
            value={values.title}
            onChangeText={form.setTitle}
            placeholder="E.g. Leek tart"
            placeholderTextColor={COLORS.greyLight}
            maxLength={RECIPE_LIMITS.title}
            style={styles.input}
            returnKeyType="next"
          />
        </Field>

        <Field label="Categories">
          <CategoryTags
            selected={values.categories}
            onChange={form.setCategories}
            bleed={SIDE_PADDING}
          />
        </Field>

        <CountrySelect
          label="Origin (optional)"
          countries={countries}
          value={values.origin}
          onChange={form.setOrigin}
        />

        <Field label="Ingredients">
          {values.ingredients.map((row) => (
            <IngredientInput
              key={row.key}
              row={row}
              onChange={(field, text) => form.updateIngredient(row.key, field, text)}
              onRemove={() => form.removeIngredient(row.key)}
            />
          ))}
          {values.ingredients.length < RECIPE_LIMITS.ingredients && (
            <AddButton label="+ Add an ingredient" onPress={form.addIngredient} />
          )}
        </Field>

        <Field label="Steps">
          {values.steps.map((row, index) => (
            <StepInput
              key={row.key}
              row={row}
              number={index + 1}
              onChange={(text) => form.updateStep(row.key, text)}
              onRemove={() => form.removeStep(row.key)}
            />
          ))}
          {values.steps.length < RECIPE_LIMITS.steps && (
            <AddButton label="+ Add a step" onPress={form.addStep} />
          )}
        </Field>
      </ScrollView>

      {/* Pied de page fixe : bouton d'enregistrement + aide / erreur */}
      <View style={[styles.footer, { paddingBottom: Math.max(insets.bottom, 14) + 8 }]}>
        <View style={styles.footerInner}>
          {form.submitError && (
            <Text style={styles.submitError} accessibilityRole="alert">
              {form.submitError}
            </Text>
          )}
          <Pressable
            onPress={onSave}
            disabled={!canSave}
            accessibilityRole="button"
            accessibilityState={{ disabled: !canSave }}
            style={({ pressed }) => [
              styles.saveButton,
              !canSave && styles.saveDisabled,
              pressed && canSave && styles.savePressed,
            ]}
          >
            <Text style={styles.saveText}>{saveLabel}</Text>
          </Pressable>
          {hint && <Text style={styles.hint}>{hint}</Text>}
        </View>
      </View>
    </KeyboardAvoidingView>
  );
}

// En-tête de l'écran 08 : bouton × + titre (pas de header natif, comme la maquette).
// Exporté pour que l'écran de modification l'affiche aussi pendant le chargement.
export function RecipeFormHeader({ title, onClose }: { title: string; onClose: () => void }) {
  const insets = useSafeAreaInsets();
  return (
    <View style={[styles.header, { paddingTop: insets.top + 12 }]}>
      <Pressable
        onPress={onClose}
        accessibilityRole="button"
        accessibilityLabel="Close"
        style={({ pressed }) => [styles.closeButton, pressed && styles.closePressed]}
      >
        <Ionicons name="close" size={20} color={COLORS.ink} />
      </Pressable>
      <Text style={styles.headerTitle} accessibilityRole="header">
        {title}
      </Text>
      <View style={styles.headerSpacer} />
    </View>
  );
}

function Field({ label, children }: { label: string; children: ReactNode }) {
  return (
    <View style={styles.field}>
      <Text style={styles.label}>{label}</Text>
      {children}
    </View>
  );
}

function IngredientInput({
  row,
  onChange,
  onRemove,
}: {
  row: IngredientRow;
  onChange: (field: "name" | "measure", text: string) => void;
  onRemove: () => void;
}) {
  return (
    <View style={styles.inlineRow}>
      <TextInput
        value={row.name}
        onChangeText={(text) => onChange("name", text)}
        placeholder="Ingredient"
        placeholderTextColor={COLORS.greyLight}
        maxLength={RECIPE_LIMITS.ingredientName}
        style={[styles.input, styles.flexInput]}
        accessibilityLabel="Ingredient name"
      />
      <TextInput
        value={row.measure}
        onChangeText={(text) => onChange("measure", text)}
        placeholder="Qty"
        placeholderTextColor={COLORS.greyLight}
        maxLength={RECIPE_LIMITS.ingredientMeasure}
        style={[styles.input, styles.measureInput]}
        accessibilityLabel="Quantity"
      />
      <RemoveButton label={`Remove ingredient ${row.name}`} onPress={onRemove} />
    </View>
  );
}

function StepInput({
  row,
  number,
  onChange,
  onRemove,
}: {
  row: StepRow;
  number: number;
  onChange: (text: string) => void;
  onRemove: () => void;
}) {
  return (
    <View style={[styles.inlineRow, styles.stepRow]}>
      <View style={styles.stepNumber}>
        <Text style={styles.stepNumberText}>{number}</Text>
      </View>
      <TextInput
        value={row.text}
        onChangeText={onChange}
        placeholder="Describe the step"
        placeholderTextColor={COLORS.greyLight}
        maxLength={RECIPE_LIMITS.step}
        multiline
        style={[styles.input, styles.flexInput, styles.stepInput]}
        accessibilityLabel={`Step ${number}`}
      />
      <RemoveButton label={`Remove step ${number}`} onPress={onRemove} />
    </View>
  );
}

function RemoveButton({ label, onPress }: { label: string; onPress: () => void }) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={label}
      hitSlop={8}
      style={({ pressed }) => [styles.removeButton, pressed && styles.closePressed]}
    >
      <Ionicons name="close" size={18} color={COLORS.grey} />
    </Pressable>
  );
}

function AddButton({ label, onPress }: { label: string; onPress: () => void }) {
  return (
    <Pressable onPress={onPress} accessibilityRole="button" hitSlop={6} style={styles.addButton}>
      {({ pressed }) => <Text style={[styles.addText, pressed && styles.addPressed]}>{label}</Text>}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: COLORS.white,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    width: "100%",
    maxWidth: 560,
    alignSelf: "center",
    paddingHorizontal: SIDE_PADDING,
    paddingBottom: 8,
  },
  closeButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: COLORS.background,
  },
  closePressed: {
    opacity: 0.6,
  },
  headerTitle: {
    fontSize: 15,
    fontWeight: "500",
    color: COLORS.ink,
  },
  headerSpacer: {
    width: 40,
  },
  scroll: {
    flex: 1,
  },
  // Sur le web / tablette, le formulaire reste centré et pas trop large
  content: {
    width: "100%",
    maxWidth: 560,
    alignSelf: "center",
    paddingHorizontal: SIDE_PADDING,
    paddingTop: 12,
    paddingBottom: 32,
    gap: 18,
  },
  field: {
    gap: 8,
  },
  label: {
    fontSize: 12,
    color: COLORS.grey,
  },
  input: {
    paddingVertical: 13,
    paddingHorizontal: 14,
    borderWidth: 1.5,
    borderColor: COLORS.line,
    borderRadius: 12,
    fontSize: 15,
    color: COLORS.ink,
    backgroundColor: COLORS.white,
  },
  inlineRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  flexInput: {
    flex: 1,
    minWidth: 0,
  },
  measureInput: {
    width: 84,
  },
  stepRow: {
    alignItems: "flex-start",
  },
  stepNumber: {
    width: 24,
    height: 24,
    marginTop: 12,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: COLORS.peach,
  },
  stepNumberText: {
    fontSize: 12,
    fontWeight: "600",
    color: COLORS.orangeDark,
  },
  stepInput: {
    minHeight: 72,
    lineHeight: 21,
    textAlignVertical: "top", // Android : le texte commence en haut de la zone
  },
  removeButton: {
    width: 28,
    height: 28,
    alignItems: "center",
    justifyContent: "center",
  },
  addButton: {
    alignSelf: "flex-start",
    paddingVertical: 4,
  },
  addText: {
    fontSize: 14,
    color: COLORS.orange,
  },
  addPressed: {
    color: COLORS.orangeDark,
  },
  footer: {
    paddingTop: 14,
    paddingHorizontal: SIDE_PADDING,
    borderTopWidth: 1,
    borderTopColor: COLORS.line,
    backgroundColor: COLORS.white,
  },
  footerInner: {
    width: "100%",
    maxWidth: 520,
    alignSelf: "center",
    gap: 6,
  },
  saveButton: {
    alignItems: "center",
    padding: 14,
    borderRadius: 14,
    backgroundColor: COLORS.orange,
  },
  savePressed: {
    backgroundColor: COLORS.orangeDark,
  },
  saveDisabled: {
    backgroundColor: COLORS.greyLight,
  },
  saveText: {
    fontSize: 15,
    fontWeight: "500",
    color: COLORS.white,
  },
  hint: {
    fontSize: 11,
    color: COLORS.grey,
    textAlign: "center",
  },
  submitError: {
    fontSize: 13,
    color: COLORS.red,
    textAlign: "center",
  },
});
