import { useState, useEffect, useRef } from 'react';
import { Discovery, DiscoveredGame } from '../connection/discovery';

export function useDiscovery() {
  const [games, setGames] = useState<DiscoveredGame[]>([]);
  const [scanning, setScanning] = useState(false);
  const discoveryRef = useRef<Discovery | null>(null);

  useEffect(() => {
    const discovery = new Discovery((found) => {
      setGames([...found]);
    });
    discoveryRef.current = discovery;
    setScanning(true);

    discovery.start().catch(() => {
      // Discovery might fail on simulator or without network permissions
      setScanning(false);
    });

    return () => {
      discovery.stop();
      setScanning(false);
    };
  }, []);

  return { games, scanning };
}
