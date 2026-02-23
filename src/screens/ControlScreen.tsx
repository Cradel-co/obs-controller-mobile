import React, { useState } from 'react'
import {
  View,
  Text,
  TouchableOpacity,
  TextInput,
  StyleSheet,
  ScrollView,
  Alert,
  Platform,
} from 'react-native'
import { BottomTabScreenProps } from '@react-navigation/bottom-tabs'
import { MainTabParamList } from '../navigation/MainTabNavigator'
import { useDisplayState } from '../hooks/useDisplayState'

type Props = BottomTabScreenProps<MainTabParamList, 'Control'>

export default function ControlScreen({ route }: Props) {
  const { socket } = route.params
  const state = useDisplayState(socket)
  const [textContent, setTextContent] = useState('')
  const [textSent, setTextSent] = useState(false)

  function cutTransmission() {
    Alert.alert(
      'Cortar señal',
      '¿Confirmas que quieres cortar la transmisión?',
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Cortar',
          style: 'destructive',
          onPress: () => socket.emit('cut-transmission'),
        },
      ]
    )
  }

  function prevPage() {
    if (!state.pdf) return
    const next = Math.max(1, state.pdf.currentPage - 1)
    socket.emit('update-pdf-page', { currentPage: next })
  }

  function nextPage() {
    if (!state.pdf) return
    const next = Math.min(state.pdf.totalPages, state.pdf.currentPage + 1)
    socket.emit('update-pdf-page', { currentPage: next })
  }

  function sendText() {
    if (!textContent.trim()) return
    socket.emit('transmit-content', {
      type: 'text',
      text: {
        content: textContent.trim(),
        fontSize: 48,
        textAlign: 'center',
        color: '#ffffff',
      },
    })
    setTextSent(true)
    setTimeout(() => setTextSent(false), 2000)
  }

  const modeLabel: Record<string, string> = {
    none: 'Sin señal',
    'lower-third': 'Lower Third',
    pdf: 'PDF',
    video: 'Video',
    text: 'Texto',
    slide: 'Slide',
    camera: 'Cámara',
    custom: 'Personalizado',
    multi: 'Multi-capa',
  }

  return (
    <ScrollView style={s.root} contentContainerStyle={s.content}>
      {/* Header */}
      <View style={s.header}>
        <Text style={s.headerTitle}>Control remoto</Text>
        <View style={[s.liveBadge, state.isLive && s.liveBadgeActive]}>
          <View style={[s.liveDot, state.isLive && s.liveDotActive]} />
          <Text style={[s.liveText, state.isLive && s.liveTextActive]}>
            {state.isLive ? 'EN VIVO' : 'SIN SEÑAL'}
          </Text>
        </View>
      </View>

      {/* Estado actual */}
      <View style={s.card}>
        <Text style={s.sectionLabel}>Estado actual</Text>
        <View style={s.stateRow}>
          <Text style={s.stateKey}>Modo</Text>
          <Text style={s.stateValue}>{modeLabel[state.mode] ?? state.mode}</Text>
        </View>
        {state.pdf && (
          <View style={s.stateRow}>
            <Text style={s.stateKey}>PDF</Text>
            <Text style={s.stateValue} numberOfLines={1}>{state.pdf.fileName}</Text>
          </View>
        )}
        {state.camera && (
          <View style={s.stateRow}>
            <Text style={s.stateKey}>Cámara</Text>
            <Text style={s.stateValue}>{state.camera.label}</Text>
          </View>
        )}
        {state.video && (
          <View style={s.stateRow}>
            <Text style={s.stateKey}>Video</Text>
            <Text style={s.stateValue} numberOfLines={1}>{state.video.src}</Text>
          </View>
        )}
      </View>

      {/* Botón CORTAR */}
      <TouchableOpacity style={s.cutBtn} onPress={cutTransmission} activeOpacity={0.8}>
        <Text style={s.cutBtnIcon}>✕</Text>
        <Text style={s.cutBtnText}>CORTAR SEÑAL</Text>
      </TouchableOpacity>

      {/* Control PDF */}
      {state.pdf && (
        <View style={s.card}>
          <Text style={s.sectionLabel}>Control PDF — {state.pdf.fileName}</Text>
          <View style={s.pdfControls}>
            <TouchableOpacity
              style={[s.pdfBtn, state.pdf.currentPage <= 1 && s.pdfBtnDisabled]}
              onPress={prevPage}
              disabled={state.pdf.currentPage <= 1}
            >
              <Text style={s.pdfBtnText}>◀  Anterior</Text>
            </TouchableOpacity>

            <View style={s.pdfPage}>
              <Text style={s.pdfPageNum}>{state.pdf.currentPage}</Text>
              <Text style={s.pdfPageTotal}>/ {state.pdf.totalPages}</Text>
            </View>

            <TouchableOpacity
              style={[s.pdfBtn, state.pdf.currentPage >= state.pdf.totalPages && s.pdfBtnDisabled]}
              onPress={nextPage}
              disabled={state.pdf.currentPage >= state.pdf.totalPages}
            >
              <Text style={s.pdfBtnText}>Siguiente  ▶</Text>
            </TouchableOpacity>
          </View>
        </View>
      )}

      {/* Transmitir texto */}
      <View style={s.card}>
        <Text style={s.sectionLabel}>Transmitir texto</Text>
        <TextInput
          style={s.textInput}
          value={textContent}
          onChangeText={setTextContent}
          placeholder="Escribe un mensaje para mostrar en pantalla..."
          placeholderTextColor="#3a3a5c"
          multiline
          numberOfLines={3}
          textAlignVertical="top"
        />
        <TouchableOpacity
          style={[s.sendBtn, textSent && s.sendBtnSuccess]}
          onPress={sendText}
          activeOpacity={0.8}
        >
          <Text style={s.sendBtnText}>{textSent ? '✓ Enviado' : 'Transmitir texto'}</Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
  )
}

const s = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: '#0d0d14',
  },
  content: {
    padding: 16,
    paddingTop: Platform.OS === 'ios' ? 56 : 32,
    gap: 12,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 4,
  },
  headerTitle: {
    color: '#e4e4f0',
    fontSize: 20,
    fontWeight: '700',
  },
  liveBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 999,
    backgroundColor: '#181825',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.08)',
  },
  liveBadgeActive: {
    borderColor: 'rgba(233,69,96,0.4)',
  },
  liveDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: '#3a3a5c',
  },
  liveDotActive: {
    backgroundColor: '#e94560',
  },
  liveText: {
    color: '#64748b',
    fontSize: 11,
    fontWeight: '700',
  },
  liveTextActive: {
    color: '#e94560',
  },
  card: {
    backgroundColor: '#181825',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.06)',
    padding: 16,
    gap: 8,
  },
  sectionLabel: {
    fontSize: 10,
    fontWeight: '700',
    color: '#64748b',
    textTransform: 'uppercase',
    letterSpacing: 1,
    marginBottom: 4,
  },
  stateRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  stateKey: {
    color: '#64748b',
    fontSize: 13,
  },
  stateValue: {
    color: '#e4e4f0',
    fontSize: 13,
    fontWeight: '600',
    maxWidth: '60%',
    textAlign: 'right',
  },
  cutBtn: {
    backgroundColor: '#e94560',
    borderRadius: 12,
    paddingVertical: 18,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
  },
  cutBtnIcon: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '800',
  },
  cutBtnText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '800',
    letterSpacing: 1,
  },
  pdfControls: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  pdfBtn: {
    flex: 1,
    backgroundColor: '#242436',
    borderRadius: 8,
    paddingVertical: 12,
    alignItems: 'center',
  },
  pdfBtnDisabled: {
    opacity: 0.35,
  },
  pdfBtnText: {
    color: '#e4e4f0',
    fontSize: 13,
    fontWeight: '600',
  },
  pdfPage: {
    alignItems: 'center',
    minWidth: 60,
  },
  pdfPageNum: {
    color: '#e4e4f0',
    fontSize: 22,
    fontWeight: '700',
    fontFamily: Platform.OS === 'ios' ? 'Menlo' : 'monospace',
  },
  pdfPageTotal: {
    color: '#64748b',
    fontSize: 11,
    fontFamily: Platform.OS === 'ios' ? 'Menlo' : 'monospace',
  },
  textInput: {
    backgroundColor: '#13131f',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.08)',
    borderRadius: 8,
    padding: 12,
    color: '#e4e4f0',
    fontSize: 14,
    minHeight: 80,
  },
  sendBtn: {
    backgroundColor: '#6366f1',
    borderRadius: 8,
    paddingVertical: 12,
    alignItems: 'center',
    marginTop: 4,
  },
  sendBtnSuccess: {
    backgroundColor: '#22c55e',
  },
  sendBtnText: {
    color: '#fff',
    fontWeight: '700',
    fontSize: 14,
  },
})
