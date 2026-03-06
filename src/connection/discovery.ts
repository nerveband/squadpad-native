import { UdpSocket } from '../../modules/expo-udp';
import { MSG, PORT } from '../protocol/constants';
import { buildGameQuery } from '../protocol/encoder';
import { decodeGameResponse } from '../protocol/decoder';

export interface DiscoveredGame {
  address: string;
  port: number;
  gameName: string;
  lastSeen: number;
}

const SCAN_INTERVAL = 2000;
const STALE_TIMEOUT = 6000;

export class Discovery {
  private socket: UdpSocket | null = null;
  private games = new Map<string, DiscoveredGame>();
  private scanTimer: ReturnType<typeof setInterval> | null = null;
  private onChange: (games: DiscoveredGame[]) => void;
  private running = false;

  constructor(onChange: (games: DiscoveredGame[]) => void) {
    this.onChange = onChange;
  }

  async start(): Promise<void> {
    if (this.running) return;
    this.running = true;

    this.socket = new UdpSocket();
    await this.socket.bind(0);
    this.socket.setBroadcast(true);

    this.socket.onMessage((data, address, port) => {
      if (data.length > 0 && data[0] === MSG.GAME_RESPONSE) {
        const gameName = decodeGameResponse(data);
        const key = `${address}:${port}`;
        this.games.set(key, {
          address,
          port: PORT,
          gameName,
          lastSeen: Date.now(),
        });
        this.emitGames();
      }
    });

    // Send initial query
    this.sendQuery();

    // Periodic scanning
    this.scanTimer = setInterval(() => {
      this.pruneStale();
      this.sendQuery();
    }, SCAN_INTERVAL);
  }

  stop(): void {
    this.running = false;
    if (this.scanTimer) {
      clearInterval(this.scanTimer);
      this.scanTimer = null;
    }
    this.socket?.close();
    this.socket = null;
    this.games.clear();
  }

  private sendQuery(): void {
    if (!this.socket) return;
    const query = buildGameQuery();
    this.socket.send(query, '255.255.255.255', PORT);
  }

  private pruneStale(): void {
    const now = Date.now();
    let changed = false;
    for (const [key, game] of this.games) {
      if (now - game.lastSeen > STALE_TIMEOUT) {
        this.games.delete(key);
        changed = true;
      }
    }
    if (changed) this.emitGames();
  }

  private emitGames(): void {
    this.onChange(Array.from(this.games.values()));
  }
}
