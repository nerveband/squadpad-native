import { NativeModule, requireNativeModule, EventEmitter } from 'expo-modules-core';

interface UdpMessageEvent {
  data: number[];
  address: string;
  port: number;
}

const ExpoUdpNative = requireNativeModule('ExpoUdp');
const emitter = new EventEmitter(ExpoUdpNative);

export class UdpSocket {
  private socketId: number | null = null;
  private listener: { remove: () => void } | null = null;

  async bind(port: number = 0): Promise<number> {
    this.socketId = await ExpoUdpNative.createSocket(port);
    return this.socketId;
  }

  setBroadcast(enabled: boolean): void {
    if (this.socketId == null) throw new Error('Socket not bound');
    ExpoUdpNative.setBroadcast(this.socketId, enabled);
  }

  send(data: Uint8Array, address: string, port: number): void {
    if (this.socketId == null) throw new Error('Socket not bound');
    ExpoUdpNative.send(this.socketId, Array.from(data), address, port);
  }

  onMessage(callback: (data: Uint8Array, address: string, port: number) => void): void {
    this.listener = emitter.addListener<UdpMessageEvent>('onUdpMessage', (event) => {
      if (event.data) {
        callback(new Uint8Array(event.data), event.address, event.port);
      }
    });
  }

  close(): void {
    if (this.listener) {
      this.listener.remove();
      this.listener = null;
    }
    if (this.socketId != null) {
      ExpoUdpNative.closeSocket(this.socketId);
      this.socketId = null;
    }
  }
}
