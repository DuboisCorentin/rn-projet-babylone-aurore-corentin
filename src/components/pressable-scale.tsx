import { Pressable, PressableProps, StyleProp, ViewStyle } from "react-native";
import Animated, { useAnimatedStyle, useSharedValue, withTiming } from "react-native-reanimated";

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

type PressableScaleProps = Omit<PressableProps, "style"> & {
  style?: StyleProp<ViewStyle>;
};

export function PressableScale({ style, ...props }: PressableScaleProps) {
  const scale = useSharedValue(1);
  const animatedStyle = useAnimatedStyle(() => ({ transform: [{ scale: scale.get() }] }));

  function animateTo(value: number) {
    scale.set(withTiming(value, { duration: 120 }));
  }

  return (
    <AnimatedPressable
      {...props}
      style={[style, animatedStyle]}
      onPressIn={() => animateTo(0.95)}
      onPressOut={() => animateTo(1)}
    />
  );
}
