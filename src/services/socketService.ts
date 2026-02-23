import { io, Socket } from 'socket.io-client'

let _socket: Socket | null = null
let _serverUrl: string | null = null

export function getServerUrl(): string | null {
  return _serverUrl
}

export function connect(ip: string, port: string): Socket {
  const url = `http://${ip}:${port}`

  // Si ya hay conexión al mismo servidor, reutilizarla
  if (_socket && _serverUrl === url && _socket.connected) {
    return _socket
  }

  // Desconectar la conexión anterior si existe
  if (_socket) {
    _socket.disconnect()
    _socket = null
  }

  _serverUrl = url
  _socket = io(url, {
    path: '/socket.io',
    transports: ['websocket'],
    reconnection: true,
    reconnectionAttempts: Infinity,
    reconnectionDelay: 1000,
    reconnectionDelayMax: 5000,
    timeout: 10000,
  })

  return _socket
}

export function disconnect(): void {
  if (_socket) {
    _socket.disconnect()
    _socket = null
    _serverUrl = null
  }
}

export function getSocket(): Socket | null {
  return _socket
}

export function isConnected(): boolean {
  return _socket?.connected ?? false
}
