import { COLORS } from "@/theme/colors";
import { ReactNode } from "react";
import { Pressable, StyleSheet, useWindowDimensions, View } from "react-native";
import Animated, {
  SharedValue,
  useAnimatedStyle,
  useDerivedValue,
  useSharedValue,
  withDelay,
  withTiming,
} from "react-native-reanimated";

type BottomSheetProps = {
  isOpen: SharedValue<boolean>;
  duration?: number;
  onClose: () => void;
  children: ReactNode;
};

export function BottomSheet({
  isOpen,
  duration = 500,
  onClose,
  children,
}: BottomSheetProps) {
  // Sur tablette / web, une sheet sur toute la largeur étire les boutons :
  // on la centre avec une largeur max et on arrondit les 4 coins.
  const { width } = useWindowDimensions();
  const isWide = width >= 640;

  const height = useSharedValue(0);
  const progress = useDerivedValue(() =>
    withTiming(isOpen.value ? 0 : 1, { duration }),
  );

  const sheetStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: progress.value * 2 * height.value }],
  }));

  const backdropStyle = useAnimatedStyle(() => ({
    opacity: 1 - progress.value,
    zIndex: isOpen.value
      ? 1
      : withDelay(duration, withTiming(-1, { duration: 0 })),
  }));

  return (
    <>
      <Animated.View style={[styles.backdrop, backdropStyle]}>
        <Pressable style={styles.flex} onPress={onClose} />
      </Animated.View>

      <Animated.View
        onLayout={(e) => {
          height.value = e.nativeEvent.layout.height;
        }}
        style={[styles.sheet, isWide && styles.sheetWide, sheetStyle]}
      >
        {/* la poignée n'a de sens que pour une sheet collée au bas de l'écran */}
        {!isWide && <View style={styles.handle}></View>}
        {children}
      </Animated.View>
    </>
  );
}

const styles = StyleSheet.create({
  // Le fond sombre derrière la sheet : il couvre toute la page
  backdrop: {
    ...StyleSheet.absoluteFill, // position absolute + top/left/right/bottom à 0
    backgroundColor: "rgba(0, 0, 0, 0.3)",
  },
  flex: {
    flex: 1,
  },
  sheet: {
    position: "absolute",
    left: 0,
    right: 0,
    bottom: 0,
    zIndex: 2, // au-dessus du fond sombre (qui a zIndex 1 quand la sheet est ouverte)
    backgroundColor: COLORS.white,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    padding: 24,
    paddingTop: 12,
    gap: 12,
  },
  sheetWide: {
    width: "100%",
    maxWidth: 480,
    alignSelf: "center",
    marginHorizontal: "auto", // centre la sheet (position absolute + left/right à 0)
    bottom: 24,
    borderRadius: 24,
    paddingTop: 24,
  },
  handle: {
    width: 40,
    height: 4,
    borderRadius: 2,
    backgroundColor: COLORS.greyLight,
    alignSelf: "center",
    marginBottom: 8,
  },
});
