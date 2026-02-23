import { useEffect, useState } from 'react'
import { Socket } from 'socket.io-client'
import { CameraParticipant } from '../types'

export function useCamList(socket: Socket | null): CameraParticipant[] {
  const [cameras, setCameras] = useState<CameraParticipant[]>([])

  useEffect(() => {
    if (!socket) {
      setCameras([])
      return
    }

    socket.on('cam-list', (list: CameraParticipant[]) => {
      setCameras(list)
    })

    return () => {
      socket.off('cam-list')
    }
  }, [socket])

  return cameras
}
