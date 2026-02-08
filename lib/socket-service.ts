import io, { Socket } from 'socket.io-client';

export interface ChatMessage {
  username: string;
  message: string;
  timestamp: Date;
  id: string;
}

export interface RoomUser {
  id: string;
  username: string;
}

class SocketService {
  private static instance: SocketService;
  private socket: Socket | null = null;
  private currentRoom: string | null = null;

  private constructor() {}

  static getInstance(): SocketService {
    if (!SocketService.instance) {
      SocketService.instance = new SocketService();
    }
    return SocketService.instance;
  }

  connect(url: string = 'http://localhost:5001'): Promise<void> {
    return new Promise((resolve, reject) => {
      if (this.socket?.connected) {
        resolve();
        return;
      }

      this.socket = io(url, {
        reconnection: true,
        reconnectionDelay: 1000,
        reconnectionAttempts: 5,
      });

      this.socket.on('connect', () => {
        console.log('✅ Connected to WebSocket server');
        resolve();
      });

      this.socket.on('connect_error', (error) => {
        console.error('❌ WebSocket connection error:', error);
        reject(error);
      });
    });
  }

  joinRoom(roomId: string, username: string): void {
    if (!this.socket) {
      console.error('Socket not connected');
      return;
    }

    this.currentRoom = roomId;
    this.socket.emit('join-room', { roomId, username });
    console.log(`✅ Joined room: ${roomId} as ${username}`);
  }

  sendMessage(roomId: string, username: string, message: string): void {
    if (!this.socket) {
      console.error('Socket not connected');
      return;
    }

    this.socket.emit('send-message', { roomId, username, message });
  }

  onMessageReceived(callback: (message: ChatMessage) => void): void {
    if (!this.socket) return;
    this.socket.on('receive-message', callback);
  }

  onUserJoined(callback: (data: any) => void): void {
    if (!this.socket) return;
    this.socket.on('user-joined', callback);
  }

  onUserLeft(callback: (data: any) => void): void {
    if (!this.socket) return;
    this.socket.on('user-left', callback);
  }

  onUserTyping(callback: (data: any) => void): void {
    if (!this.socket) return;
    this.socket.on('user-typing', callback);
  }

  onLoadMessages(callback: (messages: ChatMessage[]) => void): void {
    if (!this.socket) return;
    this.socket.on('load-messages', callback);
  }

  sendTypingIndicator(roomId: string, username: string): void {
    if (!this.socket) return;
    this.socket.emit('typing', { roomId, username });
  }

  leaveRoom(roomId: string, username: string): void {
    if (!this.socket) return;
    this.socket.emit('leave-room', { roomId, username });
    this.currentRoom = null;
    console.log(`✅ Left room: ${roomId}`);
  }

  disconnect(): void {
    if (this.socket) {
      this.socket.disconnect();
      this.socket = null;
      this.currentRoom = null;
      console.log('✅ Disconnected from WebSocket server');
    }
  }

  isConnected(): boolean {
    return this.socket?.connected ?? false;
  }

  getCurrentRoom(): string | null {
    return this.currentRoom;
  }
}

export default SocketService.getInstance();
