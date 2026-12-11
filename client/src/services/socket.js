import { io } from 'socket.io-client';
import { getToken } from './api';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000/api';

// Socket.IO connects to the server itself, not to the /api path
const SOCKET_URL = API_BASE_URL.replace(/\/api$/, '');

export function connectSocket() {
    return io(SOCKET_URL, { auth: { token: getToken() } });
}