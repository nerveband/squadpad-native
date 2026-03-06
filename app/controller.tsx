import { useEffect, useRef, useState, useCallback } from 'react';
import { View, StyleSheet, Pressable, Text } from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import * as ScreenOrientation from 'expo-screen-orientation';
import { PersonSimpleRun } from 'phosphor-react-native';
import { Joystick } from '../src/components/Joystick';
import { ActionButtons } from '../src/components/ActionButtons';
import { HudBar } from '../src/components/HudBar';
import { useController } from '../src/hooks/useController';
import { ConnectionManager } from '../src/connection/connection-manager';
import { Colors } from '../src/theme/colors';

export default function ControllerScreen() {
  const router = useRouter();
  const params = useLocalSearchParams<{ host?: string; room?: string; name?: string; mode?: string }>();

  const connectionManagerRef = useRef(
    new ConnectionManager({
      onStatusChange: (status) => {
        if (status === 'connected') controller.markConnected();
        if (status === 'disconnected') controller.markDisconnected();
      },
      onLagUpdate: (ms) => controller.setLagMs(ms),
      onError: (msg) => setError(msg),
    })
  );

  const controller = useController({ connectionManager: connectionManagerRef.current });
  const [error, setError] = useState<string | null>(null);
  const [runActive, setRunActive] = useState(false);

  // Lock to landscape on mount
  useEffect(() => {
    ScreenOrientation.lockAsync(ScreenOrientation.OrientationLock.LANDSCAPE);
    return () => {
      ScreenOrientation.unlockAsync();
    };
  }, []);

  // Connect on mount
  useEffect(() => {
    const cm = connectionManagerRef.current;
    const playerName = params.name || 'Player';

    if (params.mode === 'lan' && params.host) {
      cm.connectLan(params.host, playerName);
    } else if (params.mode === 'relay' && params.room) {
      cm.connectRelay(
        'wss://squadpad-relay.fly.dev',
        params.room,
        playerName,
      );
    }

    return () => {
      cm.disconnect();
    };
  }, [params.host, params.room, params.name, params.mode]);

  const handleRunToggle = useCallback(() => {
    if (runActive) {
      controller.releaseButton('run');
    } else {
      controller.pressButton('run');
    }
    setRunActive(!runActive);
  }, [runActive, controller]);

  return (
    <View style={styles.container}>
      {/* Background gradients matching web controller */}
      <LinearGradient
        colors={['rgba(92,196,176,0.05)', 'transparent']}
        style={StyleSheet.absoluteFill}
        start={{ x: 0.2, y: 0.8 }}
        end={{ x: 0.8, y: 0.2 }}
      />
      <LinearGradient
        colors={['rgba(155,107,190,0.05)', 'transparent']}
        style={StyleSheet.absoluteFill}
        start={{ x: 0.8, y: 0.8 }}
        end={{ x: 0.2, y: 0.2 }}
      />
      <LinearGradient
        colors={['rgba(232,200,64,0.03)', 'transparent']}
        style={StyleSheet.absoluteFill}
        start={{ x: 0.5, y: 0.2 }}
        end={{ x: 0.5, y: 0.8 }}
      />

      <HudBar
        playerName={params.name || 'Player'}
        lagMs={controller.lagMs}
        connectTime={controller.connectTime}
        onBack={() => router.back()}
        onSettings={() => router.push('/settings')}
      />

      <View style={styles.controls}>
        {/* Joystick - left half */}
        <View style={styles.joystickZone}>
          <Joystick onMove={controller.setJoystick} />
        </View>

        {/* Buttons - right half */}
        <View style={styles.buttonsZone}>
          <ActionButtons
            onPressIn={controller.pressButton}
            onPressOut={controller.releaseButton}
          />
          {/* Run button */}
          <Pressable
            onPress={handleRunToggle}
            style={[styles.runButton, runActive && styles.runButtonActive]}
          >
            <PersonSimpleRun size={20} color={runActive ? '#fff' : Colors.textDim} weight="bold" />
            <Text style={[styles.runText, runActive && styles.runTextActive]}>RUN</Text>
          </Pressable>
        </View>
      </View>

      {error && (
        <View style={styles.errorBanner}>
          <Text style={styles.errorText}>{error}</Text>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.bgDeep,
  },
  controls: {
    flex: 1,
    flexDirection: 'row',
  },
  joystickZone: {
    flex: 1,
  },
  buttonsZone: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 16,
  },
  runButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    borderWidth: 1.5,
    borderColor: 'rgba(255,255,255,0.1)',
    backgroundColor: 'rgba(255,255,255,0.04)',
  },
  runButtonActive: {
    backgroundColor: 'rgba(155,107,190,0.3)',
    borderColor: Colors.purple,
  },
  runText: {
    color: Colors.textDim,
    fontSize: 12,
    fontWeight: '700',
  },
  runTextActive: {
    color: '#fff',
  },
  errorBanner: {
    position: 'absolute',
    bottom: 20,
    left: 20,
    right: 20,
    backgroundColor: 'rgba(232,84,72,0.2)',
    borderRadius: 10,
    padding: 12,
    borderWidth: 1,
    borderColor: Colors.danger,
  },
  errorText: {
    color: Colors.danger,
    textAlign: 'center',
    fontSize: 14,
  },
});
