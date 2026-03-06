import { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, Pressable } from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ArrowLeft } from 'phosphor-react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { StyledTextInput } from '../src/components/StyledTextInput';
import { GameList } from '../src/components/GameList';
import { RoomCodeInput } from '../src/components/RoomCodeInput';
import { useDiscovery } from '../src/hooks/useDiscovery';
import { useConnectionHistory } from '../src/hooks/useConnectionHistory';
import { Colors } from '../src/theme/colors';
import { FontSize, FontWeight } from '../src/theme/typography';
import { Spacing, Radius } from '../src/theme/spacing';
import type { DiscoveredGame } from '../src/connection/discovery';

export default function ConnectScreen() {
  const router = useRouter();
  const searchParams = useLocalSearchParams<{ room?: string; name?: string }>();
  const [playerName, setPlayerName] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [connecting, setConnecting] = useState(false);
  const { games, scanning } = useDiscovery();
  const { history, addToHistory } = useConnectionHistory();

  // Handle deep link: squadpad://join?room=apple+banana&name=Player1
  useEffect(() => {
    if (searchParams.room) {
      if (searchParams.name) setPlayerName(searchParams.name);
      handleJoinRoom(searchParams.room);
    }
  }, [searchParams.room]);

  const handleSelectGame = (game: DiscoveredGame) => {
    setConnecting(true);
    router.push({
      pathname: '/controller',
      params: { host: game.address, name: playerName || 'Player', mode: 'lan' },
    });
  };

  const handleJoinRoom = (roomCode: string) => {
    setConnecting(true);
    addToHistory(roomCode);
    router.push({
      pathname: '/controller',
      params: { room: roomCode, name: playerName || 'Player', mode: 'relay' },
    });
  };

  const handleHistoryTap = (code: string) => {
    handleJoinRoom(code);
  };

  return (
    <View style={styles.container}>
      <LinearGradient
        colors={['rgba(92,196,176,0.05)', 'transparent']}
        style={StyleSheet.absoluteFill}
        start={{ x: 0.2, y: 0.8 }}
        end={{ x: 0.8, y: 0.2 }}
      />

      <SafeAreaView style={styles.safe} edges={['top']}>
        <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
          {/* Header */}
          <View style={styles.header}>
            <Pressable onPress={() => router.back()} hitSlop={12}>
              <ArrowLeft size={24} color={Colors.text} weight="bold" />
            </Pressable>
            <Text style={styles.headerTitle}>Join a Game</Text>
          </View>

          {/* Player name */}
          <View style={styles.section}>
            <Text style={styles.label}>Your Name</Text>
            <StyledTextInput
              value={playerName}
              onChangeText={setPlayerName}
              placeholder="Player"
              autoCapitalize="words"
              autoCorrect={false}
              maxLength={20}
            />
          </View>

          {/* Nearby Games */}
          <View style={styles.section}>
            <GameList
              games={games}
              scanning={scanning}
              onSelect={handleSelectGame}
            />
          </View>

          {/* Room Code */}
          <View style={styles.section}>
            <RoomCodeInput
              onJoin={handleJoinRoom}
              loading={connecting}
            />
          </View>

          {/* History chips */}
          {history.length > 0 && (
            <View style={styles.section}>
              <Text style={styles.label}>Recent</Text>
              <View style={styles.chips}>
                {history.map((code) => (
                  <Pressable
                    key={code}
                    onPress={() => handleHistoryTap(code)}
                    style={({ pressed }) => [styles.chip, pressed && styles.chipPressed]}
                  >
                    <Text style={styles.chipText}>{code}</Text>
                  </Pressable>
                ))}
              </View>
            </View>
          )}

          {/* Error */}
          {error && (
            <View style={styles.errorBox}>
              <Text style={styles.errorText}>{error}</Text>
            </View>
          )}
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
  section: {
    gap: Spacing.sm,
  },
  label: {
    color: Colors.textDim,
    fontSize: FontSize.sm,
    fontWeight: FontWeight.semibold,
    textTransform: 'uppercase',
    letterSpacing: 1,
  },
  chips: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.sm,
  },
  chip: {
    backgroundColor: 'rgba(155,107,190,0.08)',
    borderRadius: Radius.sm,
    borderWidth: 1,
    borderColor: 'rgba(155,107,190,0.15)',
    paddingVertical: 6,
    paddingHorizontal: 12,
  },
  chipPressed: {
    backgroundColor: 'rgba(155,107,190,0.15)',
  },
  chipText: {
    color: Colors.purple,
    fontSize: FontSize.sm,
    fontWeight: FontWeight.semibold,
  },
  errorBox: {
    backgroundColor: 'rgba(232,84,72,0.1)',
    borderRadius: Radius.md,
    borderWidth: 1,
    borderColor: Colors.danger,
    padding: Spacing.md,
  },
  errorText: {
    color: Colors.danger,
    fontSize: FontSize.sm,
    textAlign: 'center',
  },
});
