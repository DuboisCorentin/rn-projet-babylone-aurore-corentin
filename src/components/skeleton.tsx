import { useEffect } from "react";
import { DimensionValue, StyleProp, StyleSheet, View, ViewStyle } from "react-native";
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withTiming,
} from "react-native-reanimated";

import { COLORS } from "@/theme/colors";

const SHIMMER_DURATION = 1400; 
const BAND_WIDTH = 220; // largeur du reflet clair qui traverse le bloc

type SkeletonProps = {
  width?: DimensionValue;
  height?: DimensionValue;
  radius?: number;
  style?: StyleProp<ViewStyle>;
};

// Bloc gris de "squelette de chargement" avec un reflet qui le traverse en boucle
// (effet shimmer). L'animation tourne sur le thread UI (Reanimated).
export function Skeleton({ width, height, radius = 8, style }: SkeletonProps) {
  const blockWidth = useSharedValue(0);
  const progress = useSharedValue(0);

  useEffect(() => {
    // de 0 à 1 en 1,4 s, puis on recommence depuis 0 (pas d'aller-retour)
    progress.value = withRepeat(
      withTiming(1, { duration: SHIMMER_DURATION, easing: Easing.linear }),
      -1,
      false,
    );
  }, [progress]);

  // le reflet part de la gauche (hors du bloc) et sort par la droite
  const shimmerStyle = useAnimatedStyle(() => ({
    transform: [
      { translateX: -BAND_WIDTH + progress.value * (blockWidth.value + BAND_WIDTH) },
    ],
  }));

  return (
    <View
      style={[styles.block, { width, height, borderRadius: radius }, style]}
      onLayout={(e) => {
        blockWidth.value = e.nativeEvent.layout.width;
      }}
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
    >
      <Animated.View style={[styles.shimmer, shimmerStyle]} />
    </View>
  );
}

const styles = StyleSheet.create({
  block: {
    overflow: "hidden",
    backgroundColor: COLORS.line,
  },
  shimmer: {
    position: "absolute",
    top: 0,
    bottom: 0,
    left: 0,
    width: BAND_WIDTH,
    backgroundImage: `linear-gradient(90deg, rgba(244,245,248,0) 0%, ${COLORS.background} 50%, rgba(244,245,248,0) 100%)`,
  },
});
