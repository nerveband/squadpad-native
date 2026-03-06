import { StyleSheet, View } from 'react-native';
import { ArrowUp, HandFist, FireSimple, ArrowsOutSimple } from 'phosphor-react-native';
import { ActionButton, ActionButtonConfig } from './ActionButton';
import { Colors } from '../theme/colors';

const BUTTONS: ActionButtonConfig[] = [
  {
    name: 'throw',
    icon: <ArrowsOutSimple size={28} color="#fff" weight="bold" />,
    colors: [Colors.blue, Colors.blueDeep],
    glowColor: 'rgba(107,139,208,0.3)',
  },
  {
    name: 'punch',
    icon: <HandFist size={28} color="#fff" weight="bold" />,
    colors: [Colors.pink, Colors.pinkDeep],
    glowColor: 'rgba(200,120,168,0.3)',
  },
  {
    name: 'bomb',
    icon: <FireSimple size={28} color="#fff" weight="bold" />,
    colors: [Colors.gold, Colors.goldDim],
    glowColor: 'rgba(232,200,64,0.3)',
  },
  {
    name: 'jump',
    icon: <ArrowUp size={28} color="#fff" weight="bold" />,
    colors: [Colors.teal, Colors.tealDeep],
    glowColor: 'rgba(92,196,176,0.3)',
  },
];

interface ActionButtonsProps {
  onPressIn: (name: string) => void;
  onPressOut: (name: string) => void;
  hapticsEnabled?: boolean;
}

export function ActionButtons({ onPressIn, onPressOut, hapticsEnabled }: ActionButtonsProps) {
  return (
    <View style={styles.container}>
      {/* Diamond layout: throw top, punch left, bomb right, jump bottom */}
      <View style={styles.row}>
        <ActionButton
          config={BUTTONS[0]}
          onPressIn={onPressIn}
          onPressOut={onPressOut}
          hapticsEnabled={hapticsEnabled}
        />
      </View>
      <View style={styles.middleRow}>
        <ActionButton
          config={BUTTONS[1]}
          onPressIn={onPressIn}
          onPressOut={onPressOut}
          hapticsEnabled={hapticsEnabled}
        />
        <ActionButton
          config={BUTTONS[2]}
          onPressIn={onPressIn}
          onPressOut={onPressOut}
          hapticsEnabled={hapticsEnabled}
        />
      </View>
      <View style={styles.row}>
        <ActionButton
          config={BUTTONS[3]}
          onPressIn={onPressIn}
          onPressOut={onPressOut}
          hapticsEnabled={hapticsEnabled}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
  },
  row: {
    alignItems: 'center',
  },
  middleRow: {
    flexDirection: 'row',
    gap: 20,
  },
});
