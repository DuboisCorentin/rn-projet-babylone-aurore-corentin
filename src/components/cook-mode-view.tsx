import Ionicons from "@expo/vector-icons/Ionicons";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import Animated, { FadeIn } from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { CookModeController } from "@/hooks/use-cook-mode";
import { formatTimer } from "@/models/cook-mode";
import { COLORS } from "@/theme/colors";

type CookModeViewProps = {
  recipeTitle: string;
  cook: CookModeController; // état + actions renvoyés par useCookMode
  onQuit: () => void;
};

// Mode cuisine (écran 11 de la maquette) : une étape à la fois, en grand,
// barre de progression cliquable, étiquettes d'ingrédients et minuteur.
export function CookModeView({ recipeTitle, cook, onQuit }: CookModeViewProps) {
  const insets = useSafeAreaInsets();
  const { current } = cook;

  let nextLabel = "Next →";
  if (cook.isLast) nextLabel = cook.finished ? "Start again" : "Finish ✓";

  return (
    <View style={[styles.screen, { paddingTop: insets.top + 12, paddingBottom: insets.bottom + 20 }]}>
      <View style={styles.inner}>
        <View style={styles.header}>
          <Pressable
            onPress={onQuit}
            accessibilityRole="button"
            accessibilityLabel="Quit cooking mode"
            style={({ pressed }) => [styles.roundButton, pressed && styles.pressed]}
          >
            <Ionicons name="close" size={20} color={COLORS.ink} />
          </Pressable>
          <Text style={styles.stepLabel}>
            Step {cook.index + 1} of {cook.total}
          </Text>
          <View style={styles.roundSpacer} />
        </View>

        {/* Barre de progression : un segment par étape, on peut toucher pour y aller */}
        <View style={styles.bars}>
          {Array.from({ length: cook.total }, (_, i) => (
            <Pressable
              key={i}
              onPress={() => cook.goTo(i)}
              accessibilityRole="button"
              accessibilityLabel={`Go to step ${i + 1}`}
              hitSlop={{ top: 10, bottom: 10 }}
              style={[
                styles.bar,
                i < cook.index && styles.barDone,
                i === cook.index && styles.barCurrent,
                cook.finished && styles.barDone,
              ]}
            />
          ))}
        </View>

        {/* Une étape longue défile : les boutons du bas restent toujours visibles.
            key : chaque étape recommence en haut */}
        <ScrollView key={cook.index} style={styles.scroll}>
          {/* l'étape réapparaît en fondu à chaque changement */}
          <Animated.View entering={FadeIn.duration(250)} style={styles.step}>
            <Text style={styles.kicker}>{recipeTitle.toUpperCase()}</Text>
            <Text style={styles.stepText}>{current.text}</Text>

            {current.ingredients.length > 0 && (
              <View style={styles.tags}>
                {current.ingredients.map((name) => (
                  <Text key={name} style={styles.tag}>
                    {name}
                  </Text>
                ))}
              </View>
            )}

            {current.timerSeconds > 0 && (
              <View style={styles.timer}>
                <View style={styles.timerTexts}>
                  <Text style={styles.timerValue}>{formatTimer(cook.remaining)}</Text>
                  <Text style={styles.timerLabel}>{cook.timeUp ? "Time's up!" : "Timer"}</Text>
                </View>
                <Pressable
                  onPress={cook.toggleTimer}
                  accessibilityRole="button"
                  accessibilityLabel={cook.running ? "Pause the timer" : "Start the timer"}
                  style={({ pressed }) => [styles.timerButton, pressed && styles.pressed]}
                >
                  <Ionicons
                    name={cook.running ? "pause" : cook.timeUp ? "refresh" : "play"}
                    size={20}
                    color={COLORS.orange}
                  />
                </Pressable>
              </View>
            )}

            {cook.finished && (
              <Text style={styles.finished} accessibilityRole="alert">
                Enjoy your meal! 🎉
              </Text>
            )}
          </Animated.View>
        </ScrollView>

        <View style={styles.footer}>
          <Pressable
            onPress={cook.previous}
            disabled={cook.isFirst}
            accessibilityRole="button"
            style={({ pressed }) => [styles.prevButton, pressed && styles.prevPressed]}
          >
            <Text style={[styles.prevText, cook.isFirst && styles.prevDisabled]}>← Previous</Text>
          </Pressable>
          <Pressable
            onPress={cook.next}
            accessibilityRole="button"
            style={({ pressed }) => [styles.nextButton, pressed && styles.nextPressed]}
          >
            <Text style={styles.nextText}>{nextLabel}</Text>
          </Pressable>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    paddingHorizontal: 20,
    backgroundColor: COLORS.white,
  },
  // Sur le web / tablette, le contenu reste centré et pas trop large
  inner: {
    flex: 1,
    width: "100%",
    maxWidth: 620,
    alignSelf: "center",
    gap: 18,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  roundButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: COLORS.background,
  },
  roundSpacer: {
    width: 40,
  },
  pressed: {
    opacity: 0.6,
  },
  stepLabel: {
    fontSize: 14,
    color: COLORS.greyDark,
  },
  bars: {
    flexDirection: "row",
    gap: 6,
  },
  bar: {
    flex: 1,
    height: 3,
    borderRadius: 2,
    backgroundColor: COLORS.line,
  },
  barCurrent: {
    backgroundColor: COLORS.pink,
  },
  barDone: {
    backgroundColor: COLORS.orange,
  },
  step: {
    gap: 14,
    marginTop: 10,
  },
  kicker: {
    fontSize: 12,
    letterSpacing: 1.2,
    fontWeight: "500",
    color: COLORS.orange,
  },
  stepText: {
    fontSize: 24,
    lineHeight: 32,
    color: COLORS.ink,
  },
  tags: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
  },
  tag: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 999,
    overflow: "hidden",
    fontSize: 12,
    color: COLORS.ink,
    backgroundColor: COLORS.peach,
  },
  timer: {
    flexDirection: "row",
    alignItems: "center",
    gap: 14,
    padding: 18,
    borderRadius: 16,
    backgroundColor: COLORS.background,
  },
  timerTexts: {
    flex: 1,
    gap: 2,
  },
  timerValue: {
    fontSize: 32,
    fontVariant: ["tabular-nums"], // chiffres de même largeur : le texte ne "danse" pas
    color: COLORS.ink,
  },
  timerLabel: {
    fontSize: 12,
    color: COLORS.grey,
  },
  timerButton: {
    width: 48,
    height: 48,
    borderRadius: 24,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1.5,
    borderColor: COLORS.orange,
    backgroundColor: COLORS.white,
  },
  finished: {
    fontSize: 16,
    fontWeight: "500",
    color: COLORS.green,
  },
  scroll: {
    flex: 1,
  },
  footer: {
    flexDirection: "row",
    gap: 10,
  },
  prevButton: {
    flex: 1,
    alignItems: "center",
    padding: 14,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: COLORS.line,
    backgroundColor: COLORS.white,
  },
  prevPressed: {
    backgroundColor: COLORS.background,
  },
  prevText: {
    fontSize: 15,
    color: COLORS.ink,
  },
  prevDisabled: {
    color: COLORS.greyLight,
  },
  nextButton: {
    flex: 1.4,
    alignItems: "center",
    padding: 14,
    borderRadius: 14,
    backgroundColor: COLORS.orange,
  },
  nextPressed: {
    backgroundColor: COLORS.orangeDark,
  },
  nextText: {
    fontSize: 15,
    fontWeight: "500",
    color: COLORS.white,
  },
});
