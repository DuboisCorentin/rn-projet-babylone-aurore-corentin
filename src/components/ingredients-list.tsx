import { Ingredient } from "@/models/recipe";
import { COLORS } from "@/theme/colors";
import Ionicons from "@expo/vector-icons/Ionicons";
import { Image } from "expo-image";
import { useState } from "react";
import { Platform, Pressable, StyleSheet, Text, View } from "react-native";
import Animated, {
  FadeIn,
  FadeOut,
  LinearTransition,
} from "react-native-reanimated";

// Sur le web, LinearTransition étire le bloc (texte déformé) et FadeOut laisse une copie
// de la liste par-dessus les étapes pendant le repli : on les garde seulement sur mobile
const isWeb = Platform.OS === "web";

type IngredientsListProps = {
  ingredients: Ingredient[]; // Les ingrédients
};

export function IngredientsList({ ingredients }: IngredientsListProps) {
  const [checked, setChecked] = useState<number[]>([]); // on garde l'index des ingredients cochés. de base c'est [] (tableau vide) care rien n'est coché au départ
  const [isOpen, setIsOpen] = useState(true); // est ce que la loiste est dépliée ?

  const toggle = (index: number) => {
    if (checked.includes(index)) {
      // si l'élément fait déjà partie du tableau
      setChecked(checked.filter((i) => i !== index)); // on le retire
    } else {
      setChecked([...checked, index]); // sinon on l'ajoute
    }
  };

  return (
    <Animated.View layout={isWeb ? undefined : LinearTransition} style={styles.container}>
      {/* layout anime un élément dès que sa taille ou sa position est modifée */}
      <Pressable style={styles.header} onPress={() => setIsOpen(!isOpen)}>
        <Text style={styles.title}>Ingredients</Text>
        <Ionicons
          name={isOpen ? "chevron-up" : "chevron-down"}
          size={18}
          color={COLORS.grey}
        />
      </Pressable>

      {isOpen ? (
        <Animated.View entering={FadeIn} exiting={isWeb ? undefined : FadeOut}>
          {ingredients.map((ingredient, index) => {
            const isChecked = checked.includes(index);
            return (
              <Pressable
                style={styles.row}
                key={index}
                onPress={() => toggle(index)}
              >
                <View
                  style={[styles.circle, isChecked && styles.circleChecked]}
                />

                {ingredient.imageUrl ? (
                  <Image
                    style={styles.image}
                    source={ingredient.imageUrl}
                    contentFit="contain"
                  />
                ) : null}

                {/* Il y avait un bug avec le line-through, donc on rajoute une key au Text
            car quand une key change, React ne met pas à jour l'élément mais en recrée un nouveau.
            Et en en recréeant un nouveau ça corrige le bug d'affichage.*/}
                <Text
                  key={isChecked ? "checked" : "unchecked"}
                  style={[styles.name, isChecked && styles.nameChecked]}
                >
                  {ingredient.name}
                </Text>

                {ingredient.measure ? (
                  <Text style={styles.measure}>{ingredient.measure}</Text>
                ) : null}
              </Pressable>
            );
          })}
        </Animated.View>
      ) : null}
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  // Le bloc entier : fond gris clair aux coins arrondis
  container: {
    backgroundColor: COLORS.background,
    borderRadius: 14,
    paddingHorizontal: 16,
    paddingVertical: 4,
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingVertical: 12,
  },
  title: {
    fontSize: 15,
    fontWeight: "500",
    color: COLORS.ink,
  },
  // Une ligne : rond, image, nom, mesure côte à côte
  row: {
    flexDirection: "row",
    alignItems: "center", // tout est centré verticalement sur la ligne
    gap: 10,
    paddingVertical: 10,
    borderTopWidth: 1, // trait gris au-dessus de chaque ligne
    borderTopColor: COLORS.line,
  },
  // Le rond à cocher (vide)
  circle: {
    width: 16,
    height: 16,
    borderRadius: 8, // la moitié de la taille = un rond parfait
    borderWidth: 1.5,
    borderColor: COLORS.greyLight,
  },
  // Le rond une fois coché : rempli en orange (appliqué par-dessus "circle")
  circleChecked: {
    borderColor: COLORS.orange,
    backgroundColor: COLORS.orange,
  },
  // L'image de l'ingrédient, sur un petit carré blanc arrondi
  image: {
    width: 40,
    height: 40,
    borderRadius: 10,
    backgroundColor: COLORS.white,
    padding: 4, // un peu d'espace entre l'image et les bords du carré blanc
  },
  name: {
    flex: 1, // prend toute la place restante, ce qui pousse la mesure à droite
    fontSize: 14,
    color: COLORS.ink,
  },
  // Le nom une fois coché : gris et barré (appliqué par-dessus "name")
  nameChecked: {
    color: COLORS.grey,
    textDecorationLine: "line-through", // barre le texte
  },
  measure: {
    flexShrink: 1, // une longue quantité passe à la ligne au lieu d'écraser le nom
    maxWidth: "40%",
    textAlign: "right",
    fontSize: 14,
    color: COLORS.grey,
  },
});
