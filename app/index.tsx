import { View, Text, StyleSheet, ScrollView } from 'react-native';
import { useRouter } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import MaskedView from '@react-native-masked-view/masked-view';
import { GameController, Desktop } from 'phosphor-react-native';
import Animated, { useSharedValue, useAnimatedStyle, withRepeat, withTiming, Easing } from 'react-native-reanimated';
import { useEffect } from 'react';
import { BentoCard } from '../src/components/BentoCard';
import { Colors } from '../src/theme/colors';
import { FontSize, FontWeight } from '../src/theme/typography';
import { Spacing } from '../src/theme/spacing';

export default function HomeScreen() {
  const router = useRouter();

  // Floating animation for the brand icon
  const translateY = useSharedValue(0);
  useEffect(() => {
    translateY.value = withRepeat(
      withTiming(-8, { duration: 2000, easing: Easing.inOut(Easing.ease) }),
      -1,
      true,
    );
  }, [translateY]);

  const floatStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: translateY.value }],
  }));

  return (
    <View style={styles.container}>
      {/* Background gradients */}
      <LinearGradient
        colors={['rgba(92,196,176,0.05)', 'transparent']}
        style={styles.bgGradient1}
        start={{ x: 0.2, y: 0.8 }}
        end={{ x: 0.8, y: 0.2 }}
      />
      <LinearGradient
        colors={['rgba(155,107,190,0.05)', 'transparent']}
        style={styles.bgGradient2}
        start={{ x: 0.8, y: 0.8 }}
        end={{ x: 0.2, y: 0.2 }}
      />
      <LinearGradient
        colors={['rgba(232,200,64,0.03)', 'transparent']}
        style={styles.bgGradient3}
        start={{ x: 0.5, y: 0.2 }}
        end={{ x: 0.5, y: 0.8 }}
      />

      <ScrollView contentContainerStyle={styles.content} bounces={false}>
        {/* Brand icon */}
        <Animated.View style={[styles.iconWrap, floatStyle]}>
          <GameController size={56} color={Colors.gold} weight="fill" />
        </Animated.View>

        {/* Brand title with gradient text */}
        <MaskedView
          maskElement={
            <Text style={styles.titleMask}>SquadPad</Text>
          }
        >
          <LinearGradient
            colors={[Colors.teal, Colors.purple, Colors.gold]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
          >
            <Text style={[styles.titleMask, { opacity: 0 }]}>SquadPad</Text>
          </LinearGradient>
        </MaskedView>

        {/* Subtitle */}
        <Text style={styles.subtitle}>
          Control BombSquad from any phone or tablet
        </Text>

        {/* Bento cards */}
        <View style={styles.cardsRow}>
          <BentoCard
            icon={<GameController size={36} color={Colors.teal} weight="bold" />}
            title="I'm a Player"
            description="Join a game with a room code or scan your local network"
            accentColor={Colors.teal}
            bgColor="rgba(92,196,176,0.06)"
            onPress={() => router.push('/connect')}
          />
          <BentoCard
            icon={<Desktop size={36} color={Colors.purple} weight="bold" />}
            title="I'm a Host"
            description="Run BombSquad on your computer and let others join"
            accentColor={Colors.purple}
            bgColor="rgba(155,107,190,0.06)"
            onPress={() => {/* TODO: host info modal */}}
          />
        </View>

        {/* Credits */}
        <Text style={styles.credits}>
          Made for BombSquad by Eric Froemling
        </Text>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.bgDeep,
  },
  bgGradient1: {
    ...StyleSheet.absoluteFillObject,
  },
  bgGradient2: {
    ...StyleSheet.absoluteFillObject,
  },
  bgGradient3: {
    ...StyleSheet.absoluteFillObject,
  },
  content: {
    flexGrow: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.xxl,
    gap: Spacing.md,
  },
  iconWrap: {
    marginBottom: Spacing.sm,
  },
  titleMask: {
    fontSize: FontSize.brand,
    fontWeight: FontWeight.extrabold,
    letterSpacing: -2,
    textAlign: 'center',
  },
  subtitle: {
    color: Colors.textDim,
    fontSize: FontSize.md,
    textAlign: 'center',
    marginBottom: Spacing.lg,
  },
  cardsRow: {
    flexDirection: 'row',
    gap: Spacing.md,
    width: '100%',
    maxWidth: 500,
  },
  credits: {
    color: Colors.textDim,
    fontSize: FontSize.xs,
    marginTop: Spacing.xl,
    opacity: 0.6,
  },
});
