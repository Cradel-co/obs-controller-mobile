import React, { useCallback, useEffect, useRef, useState } from 'react'
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Alert,
  Platform,
} from 'react-native'
import { useKeepAwake } from 'expo-keep-awake'
import {
  RTCView,
  mediaDevices,
  MediaStream,
  RTCIceCandidateType,
} from 'react-native-webrtc'
import { BottomTabScreenProps } from '@react-navigation/bottom-tabs'
import { MainTabParamList } from '../navigation/MainTabNavigator'
import { WebRTCStreamer } from '../services/webrtcService'

type Props = BottomTabScreenProps<MainTabParamList, 'Camera'>

type CamFacing = 'user' | 'environment'

export default function CameraScreen({ route }: Props) {
  const { socket, camId, name } = route.params

  const [streaming, setStreaming] = useState(false)
  const [audioEnabled, setAudioEnabled] = useState(true)
  const [videoEnabled, setVideoEnabled] = useState(true)
  const [facing, setFacing] = useState<CamFacing>('environment')
  const [viewerCount, setViewerCount] = useState(0)

  const localStreamRef = useRef<MediaStream | null>(null)
  const streamerRef = useRef<WebRTCStreamer | null>(null)

  // Mantener pantalla activa durante streaming
  useKeepAwake()

  const setupSocketListeners = useCallback(() => {
    socket.on('cam-viewer-joined', async ({ viewerSocketId }: { viewerSocketId: string }) => {
      await streamerRef.current?.handleViewerJoined(viewerSocketId)
    })

    socket.on('cam-viewer-left', ({ viewerSocketId }: { viewerSocketId: string }) => {
      streamerRef.current?.handleViewerLeft(viewerSocketId)
    })

    socket.on('cam-answer', async ({ from, answer }: { from: string; answer: RTCSessionDescriptionInit }) => {
      await streamerRef.current?.handleAnswer(from, answer)
    })

    socket.on('cam-ice', async ({ from, candidate }: { from: string; candidate: RTCIceCandidateType }) => {
      await streamerRef.current?.handleIceCandidate(from, candidate)
    })

    socket.on('cam-viewer-count', ({ count }: { count: number }) => {
      setViewerCount(count)
    })
  }, [socket])

  const removeSocketListeners = useCallback(() => {
    socket.off('cam-viewer-joined')
    socket.off('cam-viewer-left')
    socket.off('cam-answer')
    socket.off('cam-ice')
    socket.off('cam-viewer-count')
  }, [socket])

  async function startStreaming() {
    try {
      const stream = await mediaDevices.getUserMedia({
        video: {
          facingMode: facing,
          width: { ideal: 1920 },
          height: { ideal: 1080 },
          frameRate: { ideal: 30 },
        },
        audio: {
          echoCancellation: false,
          noiseSuppression: false,
          autoGainControl: false,
        },
      }) as MediaStream

      localStreamRef.current = stream

      const streamer = new WebRTCStreamer(socket, camId)
      streamer.setLocalStream(stream)
      streamerRef.current = streamer

      setupSocketListeners()

      socket.emit('cam-join', { camId, name })
      setStreaming(true)
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Error desconocido'
      Alert.alert('Error de cámara', `No se pudo acceder a la cámara: ${msg}`)
    }
  }

  function stopStreaming() {
    socket.emit('cam-leave', { camId })
    removeSocketListeners()

    localStreamRef.current?.getTracks().forEach(t => t.stop())
    localStreamRef.current = null

    streamerRef.current?.destroy()
    streamerRef.current = null

    setStreaming(false)
    setViewerCount(0)
  }

  function toggleAudio() {
    const stream = localStreamRef.current
    if (!stream) return
    const track = stream.getAudioTracks()[0]
    if (track) {
      const next = !audioEnabled
      track.enabled = next
      setAudioEnabled(next)
      socket.emit('cam-media-state', { camId, audio: next, video: videoEnabled })
    }
  }

  function toggleVideo() {
    const stream = localStreamRef.current
    if (!stream) return
    const track = stream.getVideoTracks()[0]
    if (track) {
      const next = !videoEnabled
      track.enabled = next
      setVideoEnabled(next)
      socket.emit('cam-media-state', { camId, audio: audioEnabled, video: next })
    }
  }

  async function switchCamera() {
    const newFacing: CamFacing = facing === 'user' ? 'environment' : 'user'
    try {
      const newStream = await mediaDevices.getUserMedia({
        video: { facingMode: newFacing, width: { ideal: 1920 }, height: { ideal: 1080 } },
        audio: false,
      }) as MediaStream

      // Reemplazar track en todos los peers activos
      const newVideoTrack = newStream.getVideoTracks()[0]
      if (newVideoTrack && localStreamRef.current) {
        // Parar track viejo
        localStreamRef.current.getVideoTracks().forEach(t => t.stop())
        localStreamRef.current.removeTrack(localStreamRef.current.getVideoTracks()[0])
        localStreamRef.current.addTrack(newVideoTrack)
      }

      setFacing(newFacing)
    } catch {
      Alert.alert('Error', 'No se pudo cambiar de cámara.')
    }
  }

  // Limpiar al desmontar
  useEffect(() => {
    return () => {
      if (streaming) {
        stopStreaming()
      }
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const streamURL = localStreamRef.current?.toURL?.() ?? null

  if (streaming) {
    return (
      <View style={s.fullscreen}>
        {/* Preview local */}
        {streamURL ? (
          <RTCView
            streamURL={streamURL}
            style={s.video}
            objectFit="cover"
            mirror={facing === 'user'}
          />
        ) : (
          <View style={[s.video, s.noVideo]}>
            <Text style={s.noVideoText}>Sin señal de video</Text>
          </View>
        )}

        {/* Badge EN VIVO */}
        <View style={s.badge}>
          <View style={[s.dot, viewerCount > 0 && s.dotLive]} />
          <Text style={[s.badgeText, viewerCount > 0 && s.badgeTextLive]}>
            {viewerCount > 0 ? 'EN VIVO' : 'STANDBY'}
          </Text>
          {viewerCount > 0 && (
            <Text style={s.viewerCount}> · {viewerCount} obs.</Text>
          )}
        </View>

        {/* Info nombre/camId */}
        <View style={s.nameRow}>
          <Text style={s.nameText}>
            <Text style={s.nameHighlight}>{name}</Text>
            {' · '}
            <Text style={s.camIdText}>/{camId}</Text>
          </Text>
        </View>

        {/* Controles */}
        <View style={s.controls}>
          <TouchableOpacity
            style={[s.circleBtn, audioEnabled ? s.greenBtn : s.grayBtn]}
            onPress={toggleAudio}
          >
            <Text style={s.btnIcon}>{audioEnabled ? '🎙' : '🔇'}</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[s.circleBtn, videoEnabled ? s.greenBtn : s.grayBtn]}
            onPress={toggleVideo}
          >
            <Text style={s.btnIcon}>📹</Text>
          </TouchableOpacity>

          <TouchableOpacity style={[s.circleBtn, s.grayBtn]} onPress={switchCamera}>
            <Text style={s.btnIcon}>🔄</Text>
          </TouchableOpacity>

          <TouchableOpacity style={[s.circleBtn, s.redBtn]} onPress={stopStreaming}>
            <Text style={s.btnIcon}>✕</Text>
          </TouchableOpacity>
        </View>
      </View>
    )
  }

  return (
    <View style={s.standby}>
      <View style={s.standbyContent}>
        <Text style={s.standbyIcon}>📹</Text>
        <Text style={s.standbyTitle}>Cámara lista</Text>
        <Text style={s.standbySubtitle}>
          {name} · {camId}
        </Text>
        <Text style={s.standbyHint}>
          Al iniciar, este dispositivo aparecerá como fuente de cámara en el panel de control.
        </Text>
        <TouchableOpacity style={s.startBtn} onPress={startStreaming} activeOpacity={0.85}>
          <Text style={s.startBtnText}>▶  Iniciar streaming</Text>
        </TouchableOpacity>
      </View>
    </View>
  )
}

const s = StyleSheet.create({
  // ── Streaming activo ──────────────────────────────────────────────────────
  fullscreen: {
    flex: 1,
    backgroundColor: '#000',
    position: 'relative',
  },
  video: {
    position: 'absolute',
    top: 0, left: 0, right: 0, bottom: 0,
  },
  noVideo: {
    backgroundColor: '#111',
    alignItems: 'center',
    justifyContent: 'center',
  },
  noVideoText: {
    color: '#3a3a5c',
    fontSize: 14,
  },
  badge: {
    position: 'absolute',
    top: Platform.OS === 'ios' ? 56 : 32,
    alignSelf: 'center',
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(0,0,0,0.65)',
    borderRadius: 999,
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.12)',
    gap: 6,
  },
  dot: {
    width: 7,
    height: 7,
    borderRadius: 4,
    backgroundColor: '#3a3a5c',
  },
  dotLive: {
    backgroundColor: '#e94560',
  },
  badgeText: {
    color: '#64748b',
    fontSize: 12,
    fontWeight: '700',
  },
  badgeTextLive: {
    color: '#e94560',
  },
  viewerCount: {
    color: '#94a3b8',
    fontSize: 12,
  },
  nameRow: {
    position: 'absolute',
    bottom: 120,
    alignSelf: 'center',
  },
  nameText: {
    color: '#94a3b8',
    fontSize: 13,
  },
  nameHighlight: {
    color: '#a5b4fc',
    fontWeight: '600',
  },
  camIdText: {
    color: '#6366f1',
    fontFamily: Platform.OS === 'ios' ? 'Menlo' : 'monospace',
  },
  controls: {
    position: 'absolute',
    bottom: Platform.OS === 'ios' ? 44 : 24,
    alignSelf: 'center',
    flexDirection: 'row',
    gap: 18,
    alignItems: 'center',
  },
  circleBtn: {
    width: 60,
    height: 60,
    borderRadius: 30,
    alignItems: 'center',
    justifyContent: 'center',
  },
  greenBtn: { backgroundColor: '#22c55e' },
  grayBtn: { backgroundColor: 'rgba(255,255,255,0.18)' },
  redBtn: { backgroundColor: '#e94560' },
  btnIcon: { fontSize: 24 },

  // ── Pantalla de espera ────────────────────────────────────────────────────
  standby: {
    flex: 1,
    backgroundColor: '#0d0d14',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
  },
  standbyContent: {
    alignItems: 'center',
    gap: 12,
    maxWidth: 320,
  },
  standbyIcon: {
    fontSize: 56,
    marginBottom: 8,
  },
  standbyTitle: {
    color: '#e4e4f0',
    fontSize: 24,
    fontWeight: '700',
  },
  standbySubtitle: {
    color: '#64748b',
    fontSize: 13,
    fontFamily: Platform.OS === 'ios' ? 'Menlo' : 'monospace',
  },
  standbyHint: {
    color: '#3a3a5c',
    fontSize: 12,
    textAlign: 'center',
    lineHeight: 18,
    marginTop: 4,
  },
  startBtn: {
    backgroundColor: '#6366f1',
    borderRadius: 12,
    paddingVertical: 14,
    paddingHorizontal: 32,
    marginTop: 12,
  },
  startBtnText: {
    color: '#fff',
    fontWeight: '700',
    fontSize: 15,
  },
})
