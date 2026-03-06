import { View, Text, StyleSheet, Pressable } from 'react-native';
import { ArrowLeft, GearSix } from 'phosphor-react-native';
import { LagIndicator } from './LagIndicator';
import { Colors } from '../theme/colors';
import { Fonts, FontSize, FontWeight } from '../theme/typography';

interface HudBarProps {
  playerName: string;
  lagMs: number | null;
  connectTime: string;
  onBack: () => void;
  onSettings: () => void;
  onNamePress?: () => void;
}

export function HudBar({ playerName, lagMs, connectTime, onBack, onSettings, onNamePress }: HudBarProps) {
  return (
    <View style={styles.bar}>
      <View style={styles.left}>
        <Pressable onPress={onBack} hitSlop={12}>
          <ArrowLeft size={22} color={Colors.text} weight="bold" />
        </Pressable>
        <Pressable onPress={onNamePress}>
          <Text style={styles.name} numberOfLines={1}>{playerName || 'Player'}</Text>
        </Pressable>
      </View>
      <Text style={styles.brand}>SquadPad</Text>
      <View style={styles.right}>
        <Text style={styles.timer}>{connectTime}</Text>
        <LagIndicator lagMs={lagMs} />
        <Pressable onPress={onSettings} hitSlop={12}>
          <GearSix size={22} color={Colors.text} weight="bold" />
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  bar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 8,
    backgroundColor: 'rgba(0,0,0,0.4)',
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255,255,255,0.04)',
  },
  left: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    flex: 1,
  },
  brand: {
    color: Colors.textDim,
    fontSize: FontSize.sm,
    fontWeight: FontWeight.semibold,
    letterSpacing: -0.5,
  },
  right: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    flex: 1,
    justifyContent: 'flex-end',
  },
  name: {
    color: Colors.text,
    fontSize: FontSize.sm,
    fontWeight: FontWeight.semibold,
    maxWidth: 120,
  },
  timer: {
    fontFamily: Fonts.mono,
    color: Colors.teal,
    fontSize: FontSize.xs,
    fontVariant: ['tabular-nums'],
  },
});
