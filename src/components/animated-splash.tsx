import { Image } from "expo-image";
import { useEffect, useState } from "react";
import { StyleSheet, Text } from "react-native";
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withRepeat,
  withSequence,
  withSpring,
  withTiming,
} from "react-native-reanimated";

import { COLORS } from "@/theme/colors";

// Durées (ms) de l'animation, reprises de la maquette (écran 01)
const LOGO_DELAY = 0;
const WORD_DELAY = 1150;
const DOTS_DELAY = 1600;
const MIN_DURATION = 2200; // l'animation est toujours jouée en entier, même si l'app est prête avant
const EXIT_DURATION = 450;

type AnimatedSplashProps = {
  ready: boolean; // l'app est prête (polices chargées, utilisateur connu)
};

// Écran 01 : animation du logo au lancement de l'application.
// Affiché par-dessus l'app (position absolute) : l'app se charge derrière,
// puis l'écran disparaît en fondu. Les animations tournent sur le thread UI (Reanimated),
// donc restent fluides même pendant que l'app se charge.
export function AnimatedSplash({ ready }: AnimatedSplashProps) {
  const [minTimeElapsed, setMinTimeElapsed] = useState(false);
  const [hidden, setHidden] = useState(false);

  // --- valeurs animées ---
  const logoScale = useSharedValue(0.3);
  const logoRotate = useSharedValue(-25); // en degrés
  const logoOpacity = useSharedValue(0);
  const wordOffset = useSharedValue(14);
  const wordOpacity = useSharedValue(0);
  const dotsOpacity = useSharedValue(0);
  const dot0 = useSharedValue(0.35);
  const dot1 = useSharedValue(0.35);
  const dot2 = useSharedValue(0.35);
  const screenOpacity = useSharedValue(1);
  const screenScale = useSharedValue(1);

  // Lancement de l'animation d'entrée (une seule fois, au montage)
  useEffect(() => {
    // le logo "pop" avec un léger rebond et se redresse en tournant
    logoOpacity.value = withDelay(LOGO_DELAY, withTiming(1, { duration: 300 }));
    logoScale.value = withDelay(LOGO_DELAY, withSpring(1, { damping: 9, stiffness: 120, mass: 0.8 }));
    logoRotate.value = withDelay(LOGO_DELAY + 150, withSpring(0, { damping: 13, stiffness: 110 }));

    // le nom de l'app monte en fondu
    const wordEasing = Easing.out(Easing.cubic);
    wordOpacity.value = withDelay(WORD_DELAY, withTiming(1, { duration: 600, easing: wordEasing }));
    wordOffset.value = withDelay(WORD_DELAY, withTiming(0, { duration: 600, easing: wordEasing }));

    // trois points qui clignotent l'un après l'autre, en boucle
    dotsOpacity.value = withDelay(DOTS_DELAY, withTiming(1, { duration: 400 }));
    [dot0, dot1, dot2].forEach((dot, i) => {
      dot.value = withDelay(
        DOTS_DELAY + i * 200,
        withRepeat(
          withSequence(
            withTiming(1, { duration: 480, easing: Easing.inOut(Easing.ease) }),
            withTiming(0.35, { duration: 480, easing: Easing.inOut(Easing.ease) }),
          ),
          -1, // à l'infini
        ),
      );
    });

    const timer = setTimeout(() => setMinTimeElapsed(true), MIN_DURATION);
    return () => clearTimeout(timer);
  }, [logoOpacity, logoScale, logoRotate, wordOpacity, wordOffset, dotsOpacity, dot0, dot1, dot2]);

  // Sortie : quand l'app est prête ET que l'animation a été vue, fondu puis démontage
  const leaving = ready && minTimeElapsed;
  useEffect(() => {
    if (!leaving) return;
    const easing = Easing.in(Easing.cubic);
    screenOpacity.value = withTiming(0, { duration: EXIT_DURATION, easing });
    screenScale.value = withTiming(1.06, { duration: EXIT_DURATION, easing });
    const timer = setTimeout(() => setHidden(true), EXIT_DURATION);
    return () => clearTimeout(timer);
  }, [leaving, screenOpacity, screenScale]);

  const screenStyle = useAnimatedStyle(() => ({
    opacity: screenOpacity.value,
    transform: [{ scale: screenScale.value }],
  }));
  const logoStyle = useAnimatedStyle(() => ({
    opacity: logoOpacity.value,
    transform: [{ scale: logoScale.value }, { rotate: `${logoRotate.value}deg` }],
  }));
  const wordStyle = useAnimatedStyle(() => ({
    opacity: wordOpacity.value,
    transform: [{ translateY: wordOffset.value }],
  }));
  const dotsStyle = useAnimatedStyle(() => ({ opacity: dotsOpacity.value }));
  const dot0Style = useAnimatedStyle(() => ({ opacity: dot0.value }));
  const dot1Style = useAnimatedStyle(() => ({ opacity: dot1.value }));
  const dot2Style = useAnimatedStyle(() => ({ opacity: dot2.value }));

  if (hidden) return null;

  return (
    <Animated.View
      style={[styles.screen, screenStyle]}
      // laisse passer les touches vers l'app pendant le fondu de sortie
      pointerEvents={leaving ? "none" : "auto"}
      accessibilityRole="progressbar"
      accessibilityLabel="Recipe Diaries is loading"
    >
      <Animated.View style={[styles.tile, logoStyle]}>
        <Image source={require("@/assets/images/logo.png")} style={styles.logo} contentFit="contain" />
      </Animated.View>

      <Animated.Text style={[styles.word, wordStyle]}>
        Recipe <Text style={styles.wordDark}>diaries</Text>
      </Animated.Text>

      <Animated.View style={[styles.dots, dotsStyle]}>
        <Animated.View style={[styles.dot, dot0Style]} />
        <Animated.View style={[styles.dot, dot1Style]} />
        <Animated.View style={[styles.dot, dot2Style]} />
      </Animated.View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  screen: {
    ...StyleSheet.absoluteFill,
    zIndex: 100,
    alignItems: "center",
    justifyContent: "center",
    gap: 22,
    backgroundColor: COLORS.orange,
  },
  // cadre blanc autour du logo (orange sur fond orange, il ne se verrait pas)
  tile: {
    width: 120,
    height: 120,
    borderRadius: 30,
    padding: 6,
    backgroundColor: COLORS.white,
    boxShadow: "0 18px 40px rgba(120,50,0,0.25)",
  },
  logo: {
    width: "100%",
    height: "100%",
  },
  word: {
    fontSize: 32,
    fontWeight: "700",
    letterSpacing: -0.6,
    color: COLORS.white,
  },
  wordDark: {
    color: COLORS.ink,
  },
  dots: {
    position: "absolute",
    bottom: 70,
    left: 0,
    right: 0,
    flexDirection: "row",
    justifyContent: "center",
    gap: 8,
  },
  dot: {
    width: 7,
    height: 7,
    borderRadius: 4,
    backgroundColor: COLORS.white,
  },
});
