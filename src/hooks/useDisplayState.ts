import { useEffect, useState } from 'react'
import { Socket } from 'socket.io-client'
import { DisplayState } from '../types'

const INITIAL_STATE: DisplayState = {
  mode: 'none',
  isLive: false,
  bandera: null,
  pdf: null,
  video: null,
  text: null,
  slide: null,
  camera: null,
  lastUpdated: 0,
}

export function useDisplayState(socket: Socket | null): DisplayState {
  const [state, setState] = useState<DisplayState>(INITIAL_STATE)

  useEffect(() => {
    if (!socket) {
      setState(INITIAL_STATE)
      return
    }

    socket.on('display-state-full', (fullState: DisplayState) => {
      setState(fullState)
    })

    socket.on('display-sync', (partial: Partial<DisplayState>) => {
      setState(prev => ({ ...prev, ...partial }))
    })

    socket.on('display-update', (partial: Partial<DisplayState>) => {
      setState(prev => ({ ...prev, ...partial }))
    })

    return () => {
      socket.off('display-state-full')
      socket.off('display-sync')
      socket.off('display-update')
    }
  }, [socket])

  return state
}
