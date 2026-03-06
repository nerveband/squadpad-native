import { View, Text, StyleSheet, ScrollView, Pressable } from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ArrowLeft } from 'phosphor-react-native';
import { GlassCard } from '../src/components/GlassCard';
import { StyledTextInput } from '../src/components/StyledTextInput';
import { useSettings } from '../src/hooks/useSettings';
import { Colors } from '../src/theme/colors';
import { FontSize, FontWeight } from '../src/theme/typography';
import { Spacing, Radius } from '../src/theme/spacing';

function ToggleButton({ label, value, onToggle }: { label: string; value: boolean; onToggle: () => void }) {
  return (
    <Pressable onPress={onToggle} style={styles.toggleRow}>
      <Text style={styles.settingLabel}>{label}</Text>
      <View style={[styles.toggle, value && styles.toggleActive]}>
        <Text style={[styles.toggleText, value && styles.toggleTextActive]}>
          {value ? 'On' : 'Off'}
        </Text>
      </View>
    </Pressable>
  );
}

function SegmentPicker<T extends string>({
  label,
  options,
  value,
  onChange,
}: {
  label: string;
  options: { key: T; label: string }[];
  value: T;
  onChange: (v: T) => void;
}) {
  return (
    <View style={styles.settingRow}>
      <Text style={styles.settingLabel}>{label}</Text>
      <View style={styles.segments}>
        {options.map((opt) => (
          <Pressable
            key={opt.key}
            onPress={() => onChange(opt.key)}
            style={[styles.segment, value === opt.key && styles.segmentActive]}
          >
            <Text style={[styles.segmentText, value === opt.key && styles.segmentTextActive]}>
              {opt.label}
            </Text>
          </Pressable>
        ))}
      </View>
    </View>
  );
}

export default function SettingsScreen() {
  const router = useRouter();
  const { settings, update } = useSettings();

  return (
    <View style={styles.container}>
      <SafeAreaView style={styles.safe} edges={['top']}>
        <ScrollView contentContainerStyle={styles.content}>
          {/* Header */}
          <View style={styles.header}>
            <Pressable onPress={() => router.back()} hitSlop={12}>
              <ArrowLeft size={24} color={Colors.text} weight="bold" />
            </Pressable>
            <Text style={styles.headerTitle}>Settings</Text>
          </View>

          {/* Player */}
          <GlassCard>
            <Text style={styles.sectionTitle}>Player</Text>
            <View style={styles.settingRow}>
              <Text style={styles.settingLabel}>Name</Text>
            </View>
            <StyledTextInput
              value={settings.playerName}
              onChangeText={(v) => update({ playerName: v })}
              placeholder="Player"
              autoCapitalize="words"
              maxLength={20}
            />
          </GlassCard>

          {/* Controller */}
          <GlassCard>
            <Text style={styles.sectionTitle}>Controller</Text>

            <ToggleButton
              label="Haptic Feedback"
              value={settings.hapticsEnabled}
              onToggle={() => update({ hapticsEnabled: !settings.hapticsEnabled })}
            />

            {settings.hapticsEnabled && (
              <SegmentPicker
                label="Haptic Intensity"
                options={[
                  { key: 'low' as const, label: 'Low' },
                  { key: 'medium' as const, label: 'Medium' },
                  { key: 'high' as const, label: 'High' },
                ]}
                value={settings.hapticIntensity}
                onChange={(v) => update({ hapticIntensity: v })}
              />
            )}

            <SegmentPicker
              label="Joystick Style"
              options={[
                { key: 'floating' as const, label: 'Floating' },
                { key: 'fixed' as const, label: 'Fixed' },
              ]}
              value={settings.joystickStyle}
              onChange={(v) => update({ joystickStyle: v })}
            />

            <SegmentPicker
              label="Button Size"
              options={[
                { key: 'small' as const, label: 'S' },
                { key: 'medium' as const, label: 'M' },
                { key: 'large' as const, label: 'L' },
              ]}
              value={settings.buttonSize}
              onChange={(v) => update({ buttonSize: v })}
            />
          </GlassCard>

          {/* About */}
          <GlassCard>
            <Text style={styles.sectionTitle}>About</Text>
            <Text style={styles.aboutText}>SquadPad v1.0.0</Text>
            <Text style={styles.aboutText}>Game controller for BombSquad</Text>
            <Text style={styles.aboutDim}>squadpad.org</Text>
          </GlassCard>
        </ScrollView>
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.bgDeep,
  },
  safe: {
    flex: 1,
  },
  content: {
    padding: Spacing.lg,
    gap: Spacing.lg,
    maxWidth: 500,
    alignSelf: 'center',
    width: '100%',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
  },
  headerTitle: {
    color: Colors.text,
    fontSize: FontSize.xl,
    fontWeight: FontWeight.bold,
  },
  sectionTitle: {
    color: Colors.text,
    fontSize: FontSize.lg,
    fontWeight: FontWeight.bold,
    marginBottom: Spacing.md,
  },
  settingRow: {
    gap: Spacing.sm,
    marginBottom: Spacing.md,
  },
  settingLabel: {
    color: Colors.text,
    fontSize: FontSize.md,
  },
  toggleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: Spacing.md,
  },
  toggle: {
    paddingVertical: 6,
    paddingHorizontal: 16,
    borderRadius: Radius.sm,
    backgroundColor: 'rgba(255,255,255,0.06)',
    borderWidth: 1,
    borderColor: Colors.border,
  },
  toggleActive: {
    backgroundColor: 'rgba(155,107,190,0.2)',
    borderColor: Colors.purple,
  },
  toggleText: {
    color: Colors.textDim,
    fontSize: FontSize.sm,
    fontWeight: FontWeight.semibold,
  },
  toggleTextActive: {
    color: Colors.purple,
  },
  segments: {
    flexDirection: 'row',
    gap: 4,
    backgroundColor: 'rgba(255,255,255,0.04)',
    borderRadius: Radius.sm,
    padding: 3,
  },
  segment: {
    flex: 1,
    paddingVertical: 8,
    borderRadius: Radius.sm - 2,
    alignItems: 'center',
  },
  segmentActive: {
    backgroundColor: 'rgba(155,107,190,0.25)',
  },
  segmentText: {
    color: Colors.textDim,
    fontSize: FontSize.sm,
    fontWeight: FontWeight.semibold,
  },
  segmentTextActive: {
    color: Colors.text,
  },
  aboutText: {
    color: Colors.text,
    fontSize: FontSize.md,
    marginBottom: 4,
  },
  aboutDim: {
    color: Colors.textDim,
    fontSize: FontSize.sm,
    marginTop: Spacing.sm,
  },
});
