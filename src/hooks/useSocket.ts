import { useEffect, useRef, useState } from 'react'
import { Socket } from 'socket.io-client'
import * as socketService from '../services/socketService'

export type ConnectionStatus = 'disconnected' | 'connecting' | 'connected' | 'error'

interface UseSocketReturn {
  socket: Socket | null
  status: ConnectionStatus
  connect: (ip: string, port: string) => Socket
  disconnect: () => void
}

export function useSocket(): UseSocketReturn {
  const [status, setStatus] = useState<ConnectionStatus>('disconnected')
  const socketRef = useRef<Socket | null>(null)

  function connect(ip: string, port: string): Socket {
    setStatus('connecting')
    const s = socketService.connect(ip, port)
    socketRef.current = s

    s.on('connect', () => setStatus('connected'))
    s.on('disconnect', () => setStatus('disconnected'))
    s.on('connect_error', () => setStatus('error'))

    return s
  }

  function disconnect() {
    socketService.disconnect()
    socketRef.current = null
    setStatus('disconnected')
  }

  useEffect(() => {
    return () => {
      // No desconectar al desmontar — la conexión es global/compartida
    }
  }, [])

  return {
    socket: socketRef.current,
    status,
    connect,
    disconnect,
  }
}
