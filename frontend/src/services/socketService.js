import { io } from 'socket.io-client';

let socket = null;

export const socketService = {
  connect: (userId, role) => {
    if (socket?.connected) return socket;
    socket = io('http://localhost:5000', { transports: ['websocket', 'polling'] });
    socket.on('connect', () => {
      socket.emit('join', userId);
      if (role === 'admin') socket.emit('join-admin');
    });
    return socket;
  },
  disconnect: () => {
    if (socket) {
      socket.disconnect();
      socket = null;
    }
  },
  getSocket: () => socket,
  on: (event, cb) => socket?.on(event, cb),
  off: (event, cb) => socket?.off(event, cb),
};
