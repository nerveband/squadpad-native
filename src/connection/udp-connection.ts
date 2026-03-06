import { UdpSocket } from '../../modules/expo-udp';
import { MSG, PORT } from '../protocol/constants';
import { encodeStateV2, buildStatePacket, buildIdRequest, buildDisconnect } from '../protocol/encoder';
import { decodeIdResponse, decodeStateAck } from '../protocol/decoder';
import type { ControllerInput } from '../protocol/encoder';

const BUFFER_SIZE = 256;
const MAX_STATES_PER_PACKET = 11;
const RESEND_INTERVAL = 100;
const KEEPALIVE_TIMEOUT = 3000;

export interface ConnectionCallbacks {
  onConnect: (playerId: number) => void;
  onDisconnect: () => void;
  onLagUpdate: (ms: number) => void;
}

export class UdpConnection {
  private socket: UdpSocket | null = null;
  private host: string;
  private port: number;
  private playerId = -1;
  private requestKey = Math.floor(Math.random() * 65535);

  // Circular state buffer
  private stateBuffer: (Uint8Array | null)[] = new Array(BUFFER_SIZE).fill(null);
  private stateBirthTime: number[] = new Array(BUFFER_SIZE).fill(0);
  private writeIndex = 0;
  private ackIndex = 0;

  private resendTimer: ReturnType<typeof setInterval> | null = null;
  private lastSendTime = 0;
  private keepaliveTimer: ReturnType<typeof setInterval> | null = null;
  private callbacks: ConnectionCallbacks;
  private connected = false;

  constructor(host: string, port: number = PORT, callbacks: ConnectionCallbacks) {
    this.host = host;
    this.port = port;
    this.callbacks = callbacks;
  }

  async connect(playerName: string): Promise<void> {
    this.socket = new UdpSocket();
    await this.socket.bind(0);
    this.socket.setBroadcast(false);

    this.socket.onMessage((data, address, port) => {
      this.handlePacket(data);
    });

    // Send ID request
    const packet = buildIdRequest(playerName, this.requestKey);
    this.socket.send(packet, this.host, this.port);

    // Start resend timer
    this.resendTimer = setInterval(() => this.resendUnacked(), RESEND_INTERVAL);

    // Start keepalive timer
    this.keepaliveTimer = setInterval(() => {
      if (this.connected && Date.now() - this.lastSendTime > KEEPALIVE_TIMEOUT) {
        this.resendUnacked();
      }
    }, 1000);
  }

  sendState(input: ControllerInput): void {
    if (!this.connected || !this.socket) return;

    const encoded = encodeStateV2(input);
    const idx = this.writeIndex % BUFFER_SIZE;
    this.stateBuffer[idx] = encoded;
    this.stateBirthTime[idx] = Date.now();
    this.writeIndex++;

    // Build and send packet with unacked states
    this.sendPendingStates();
  }

  disconnect(): void {
    if (this.socket && this.playerId >= 0) {
      const packet = buildDisconnect(this.playerId);
      this.socket.send(packet, this.host, this.port);
    }
    this.cleanup();
    this.callbacks.onDisconnect();
  }

  private handlePacket(data: Uint8Array): void {
    if (data.length === 0) return;

    switch (data[0]) {
      case MSG.ID_RESPONSE: {
        const response = decodeIdResponse(data);
        this.playerId = response.playerId;
        this.connected = true;
        this.callbacks.onConnect(this.playerId);
        break;
      }
      case MSG.STATE_ACK: {
        const ack = decodeStateAck(data);
        const prevAckIdx = this.ackIndex % BUFFER_SIZE;
        const birthTime = this.stateBirthTime[prevAckIdx];
        if (birthTime > 0) {
          this.callbacks.onLagUpdate(Date.now() - birthTime);
        }
        this.ackIndex = ack.nextIndex;
        break;
      }
      case MSG.DISCONNECT_ACK: {
        this.cleanup();
        this.callbacks.onDisconnect();
        break;
      }
    }
  }

  private sendPendingStates(): void {
    if (!this.socket || this.playerId < 0) return;

    const pending: Uint8Array[] = [];
    let startIdx = this.ackIndex;
    for (let i = this.ackIndex; i < this.writeIndex && pending.length < MAX_STATES_PER_PACKET; i++) {
      const state = this.stateBuffer[i % BUFFER_SIZE];
      if (state) pending.push(state);
    }

    if (pending.length === 0) return;

    const packet = buildStatePacket(this.playerId, pending, startIdx);
    this.socket.send(packet, this.host, this.port);
    this.lastSendTime = Date.now();
  }

  private resendUnacked(): void {
    if (!this.connected) return;
    this.sendPendingStates();
  }

  private cleanup(): void {
    if (this.resendTimer) {
      clearInterval(this.resendTimer);
      this.resendTimer = null;
    }
    if (this.keepaliveTimer) {
      clearInterval(this.keepaliveTimer);
      this.keepaliveTimer = null;
    }
    this.socket?.close();
    this.socket = null;
    this.connected = false;
  }
}
