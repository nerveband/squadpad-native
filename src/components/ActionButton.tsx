import { Pressable, StyleSheet, View } from 'react-native';
import Animated, { useSharedValue, useAnimatedStyle, withSpring } from 'react-native-reanimated';
import { playHaptic } from '../controller/haptics';

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

const BUTTON_SIZE = 64;

export interface ActionButtonConfig {
  name: string;
  icon: React.ReactNode;
  colors: [string, string]; // gradient start, end
  glowColor: string;
}

interface ActionButtonProps {
  config: ActionButtonConfig;
  onPressIn: (name: string) => void;
  onPressOut: (name: string) => void;
  hapticsEnabled?: boolean;
  hapticIntensity?: 'low' | 'medium' | 'high';
}

export function ActionButton({ config, onPressIn, onPressOut, hapticsEnabled = true, hapticIntensity = 'medium' }: ActionButtonProps) {
  const scale = useSharedValue(1);
  const glowOpacity = useSharedValue(0);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  const glowStyle = useAnimatedStyle(() => ({
    opacity: glowOpacity.value,
  }));

  const handlePressIn = () => {
    scale.value = withSpring(0.82, { damping: 15, stiffness: 400 });
    glowOpacity.value = withSpring(1, { damping: 15, stiffness: 300 });
    playHaptic(config.name, hapticsEnabled, hapticIntensity);
    onPressIn(config.name);
  };

  const handlePressOut = () => {
    scale.value = withSpring(1, { damping: 15, stiffness: 300 });
    glowOpacity.value = withSpring(0, { damping: 15, stiffness: 300 });
    onPressOut(config.name);
  };

  return (
    <AnimatedPressable
      onPressIn={handlePressIn}
      onPressOut={handlePressOut}
      style={[styles.button, animatedStyle]}
    >
      <Animated.View
        style={[
          styles.glow,
          { shadowColor: config.glowColor },
          glowStyle,
        ]}
      />
      <View style={[styles.face, { backgroundColor: config.colors[0] }]}>
        {config.icon}
      </View>
    </AnimatedPressable>
  );
}

const styles = StyleSheet.create({
  button: {
    width: BUTTON_SIZE,
    height: BUTTON_SIZE,
    borderRadius: BUTTON_SIZE / 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  face: {
    width: BUTTON_SIZE,
    height: BUTTON_SIZE,
    borderRadius: BUTTON_SIZE / 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  glow: {
    ...StyleSheet.absoluteFillObject,
    borderRadius: BUTTON_SIZE / 2,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.6,
    shadowRadius: 16,
    elevation: 8,
  },
});
