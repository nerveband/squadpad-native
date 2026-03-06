import { StyleSheet, View } from 'react-native';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
  withTiming,
  runOnJS,
} from 'react-native-reanimated';
import { Colors } from '../theme/colors';

const BASE_SIZE = 140;
const THUMB_SIZE = 56;
const MAX_DISTANCE = (BASE_SIZE - THUMB_SIZE) / 2;

interface JoystickProps {
  onMove: (x: number, y: number) => void;
}

export function Joystick({ onMove }: JoystickProps) {
  const baseX = useSharedValue(0);
  const baseY = useSharedValue(0);
  const thumbX = useSharedValue(0);
  const thumbY = useSharedValue(0);
  const baseOpacity = useSharedValue(0);
  const borderOpacity = useSharedValue(0.15);

  const emitMove = (x: number, y: number) => {
    onMove(x, y);
  };

  const pan = Gesture.Pan()
    .onBegin((e) => {
      baseX.value = e.x;
      baseY.value = e.y;
      thumbX.value = 0;
      thumbY.value = 0;
      baseOpacity.value = withTiming(1, { duration: 100 });
      borderOpacity.value = withTiming(0.3, { duration: 100 });
    })
    .onUpdate((e) => {
      const dx = e.x - baseX.value;
      const dy = e.y - baseY.value;
      const dist = Math.sqrt(dx * dx + dy * dy);

      if (dist > MAX_DISTANCE) {
        const scale = MAX_DISTANCE / dist;
        thumbX.value = dx * scale;
        thumbY.value = dy * scale;
      } else {
        thumbX.value = dx;
        thumbY.value = dy;
      }

      const nx = thumbX.value / MAX_DISTANCE;
      const ny = thumbY.value / MAX_DISTANCE;
      runOnJS(emitMove)(nx, ny);
    })
    .onEnd(() => {
      thumbX.value = withSpring(0, { damping: 15, stiffness: 300 });
      thumbY.value = withSpring(0, { damping: 15, stiffness: 300 });
      baseOpacity.value = withTiming(0, { duration: 300 });
      borderOpacity.value = withTiming(0.15, { duration: 300 });
      runOnJS(emitMove)(0, 0);
    })
    .minDistance(0);

  const baseStyle = useAnimatedStyle(() => ({
    opacity: baseOpacity.value,
    transform: [
      { translateX: baseX.value - BASE_SIZE / 2 },
      { translateY: baseY.value - BASE_SIZE / 2 },
    ],
  }));

  const thumbStyle = useAnimatedStyle(() => ({
    transform: [
      { translateX: thumbX.value },
      { translateY: thumbY.value },
    ],
  }));

  const borderStyle = useAnimatedStyle(() => ({
    borderColor: `rgba(155,107,190,${borderOpacity.value})`,
  }));

  return (
    <GestureDetector gesture={pan}>
      <View style={styles.zone}>
        <Animated.View style={[styles.base, baseStyle]}>
          <Animated.View style={[styles.baseInner, borderStyle]}>
            <Animated.View style={[styles.thumb, thumbStyle]}>
              <View style={styles.thumbInner} />
            </Animated.View>
          </Animated.View>
        </Animated.View>
      </View>
    </GestureDetector>
  );
}

const styles = StyleSheet.create({
  zone: {
    flex: 1,
    position: 'relative',
  },
  base: {
    position: 'absolute',
    width: BASE_SIZE,
    height: BASE_SIZE,
  },
  baseInner: {
    width: BASE_SIZE,
    height: BASE_SIZE,
    borderRadius: BASE_SIZE / 2,
    borderWidth: 2,
    borderColor: 'rgba(155,107,190,0.15)',
    backgroundColor: 'rgba(155,107,190,0.03)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  thumb: {
    width: THUMB_SIZE,
    height: THUMB_SIZE,
    borderRadius: THUMB_SIZE / 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  thumbInner: {
    width: THUMB_SIZE,
    height: THUMB_SIZE,
    borderRadius: THUMB_SIZE / 2,
    borderWidth: 2,
    borderColor: 'rgba(155,107,190,0.3)',
    backgroundColor: 'rgba(155,107,190,0.2)',
  },
});
