import { useRef, useState, useEffect, useCallback } from 'react';
import { ControllerState } from '../controller/controller-state';
import { ConnectionManager } from '../connection/connection-manager';
import { encodeStateV2 } from '../protocol/encoder';

interface UseControllerOptions {
  connectionManager: ConnectionManager;
}

export function useController({ connectionManager }: UseControllerOptions) {
  const controllerRef = useRef(new ControllerState());
  const [lagMs, setLagMs] = useState<number | null>(null);
  const [connected, setConnected] = useState(false);
  const [connectTime, setConnectTime] = useState('0:00');
  const connectStartRef = useRef<number | null>(null);

  // Send state on change
  useEffect(() => {
    const controller = controllerRef.current;
    controller.onChange = (state) => {
      connectionManager.sendState(state);
    };
    return () => {
      controller.onChange = null;
    };
  }, [connectionManager]);

  // Keepalive: resend current state every 100ms
  useEffect(() => {
    const interval = setInterval(() => {
      if (connectionManager.status === 'connected') {
        const state = controllerRef.current.getState();
        connectionManager.sendState(state);
      }
    }, 100);
    return () => clearInterval(interval);
  }, [connectionManager]);

  // Connect timer
  useEffect(() => {
    const interval = setInterval(() => {
      if (connectStartRef.current) {
        const elapsed = Math.floor((Date.now() - connectStartRef.current) / 1000);
        const mins = Math.floor(elapsed / 60);
        const secs = elapsed % 60;
        setConnectTime(`${mins}:${secs.toString().padStart(2, '0')}`);
      }
    }, 1000);
    return () => clearInterval(interval);
  }, []);

  const setJoystick = useCallback((x: number, y: number) => {
    controllerRef.current.setJoystick(x, y);
  }, []);

  const pressButton = useCallback((name: string) => {
    controllerRef.current.pressButton(name as any);
  }, []);

  const releaseButton = useCallback((name: string) => {
    controllerRef.current.releaseButton(name as any);
  }, []);

  const markConnected = useCallback(() => {
    setConnected(true);
    connectStartRef.current = Date.now();
  }, []);

  const markDisconnected = useCallback(() => {
    setConnected(false);
    connectStartRef.current = null;
    setConnectTime('0:00');
  }, []);

  return {
    setJoystick,
    pressButton,
    releaseButton,
    lagMs,
    setLagMs,
    connected,
    connectTime,
    markConnected,
    markDisconnected,
  };
}
