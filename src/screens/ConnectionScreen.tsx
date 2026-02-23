import React, { useEffect, useState } from 'react'
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  Alert,
} from 'react-native'
import { NativeStackScreenProps } from '@react-navigation/native-stack'
import { RootStackParamList } from '../navigation/RootNavigator'
import { saveServerConfig, loadServerConfig, getOrCreateCamId } from '../services/storageService'

type Props = NativeStackScreenProps<RootStackParamList, 'Connection'>

export default function ConnectionScreen({ navigation }: Props) {
  const [ip, setIp] = useState('')
  const [port, setPort] = useState('3000')
  const [name, setName] = useState('')
  const [camId, setCamId] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    async function init() {
      const [config, generatedCamId] = await Promise.all([
        loadServerConfig(),
        getOrCreateCamId(),
      ])
      if (config) {
        setIp(config.ip)
        setPort(config.port)
        setName(config.name)
        setCamId(config.camId)
      } else {
        setCamId(generatedCamId)
      }
    }
    init()
  }, [])

  async function handleConnect() {
    const ipTrimmed = ip.trim()
    const portTrimmed = port.trim()
    const nameTrimmed = name.trim()
    const camIdTrimmed = camId.trim()

    if (!ipTrimmed || !nameTrimmed || !camIdTrimmed) {
      setError('Completa todos los campos.')
      return
    }

    setError('')
    setLoading(true)

    try {
      const response = await fetch(`http://${ipTrimmed}:${portTrimmed}/api/local-ip`, {
        signal: AbortSignal.timeout(5000),
      })

      if (!response.ok) throw new Error(`HTTP ${response.status}`)

      await saveServerConfig({ ip: ipTrimmed, port: portTrimmed, name: nameTrimmed, camId: camIdTrimmed })

      navigation.replace('Main', {
        ip: ipTrimmed,
        port: portTrimmed,
        name: nameTrimmed,
        camId: camIdTrimmed,
      })
    } catch {
      setError(`No se pudo conectar a ${ipTrimmed}:${portTrimmed}. Verifica que viwerDnp esté corriendo y en la misma red.`)
    } finally {
      setLoading(false)
    }
  }

  return (
    <KeyboardAvoidingView
      style={s.root}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <ScrollView
        contentContainerStyle={s.scroll}
        keyboardShouldPersistTaps="handled"
      >
        {/* Logo */}
        <View style={s.header}>
          <View style={s.logo}>
            <Text style={s.logoText}>OBS</Text>
          </View>
          <Text style={s.title}>Church OBS Mobile</Text>
          <Text style={s.subtitle}>Control remoto y streaming de cámara</Text>
        </View>

        {/* Formulario */}
        <View style={s.card}>
          <Text style={s.label}>IP del servidor</Text>
          <TextInput
            style={s.input}
            value={ip}
            onChangeText={setIp}
            placeholder="192.168.1.100"
            placeholderTextColor="#3a3a5c"
            keyboardType="decimal-pad"
            autoCapitalize="none"
            autoCorrect={false}
          />

          <Text style={s.label}>Puerto</Text>
          <TextInput
            style={s.input}
            value={port}
            onChangeText={setPort}
            placeholder="3000"
            placeholderTextColor="#3a3a5c"
            keyboardType="number-pad"
          />

          <Text style={s.label}>Tu nombre</Text>
          <TextInput
            style={s.input}
            value={name}
            onChangeText={setName}
            placeholder="ej: Juan (ayudante de cámara)"
            placeholderTextColor="#3a3a5c"
            autoCorrect={false}
          />

          <Text style={s.label}>ID de cámara</Text>
          <TextInput
            style={s.input}
            value={camId}
            onChangeText={text => setCamId(text.replace(/\s/g, '-').toLowerCase())}
            placeholder="ej: camara-principal"
            placeholderTextColor="#3a3a5c"
            autoCapitalize="none"
            autoCorrect={false}
          />

          {error !== '' && <Text style={s.error}>{error}</Text>}

          <TouchableOpacity
            style={[s.btn, loading && s.btnDisabled]}
            onPress={handleConnect}
            disabled={loading}
            activeOpacity={0.8}
          >
            {loading ? (
              <ActivityIndicator color="#fff" size="small" />
            ) : (
              <Text style={s.btnText}>Conectar al servidor</Text>
            )}
          </TouchableOpacity>
        </View>

        <Text style={s.hint}>
          Asegúrate de que tu dispositivo esté en la misma red WiFi que el PC con viwerDnp.
        </Text>
      </ScrollView>
    </KeyboardAvoidingView>
  )
}

const s = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: '#0d0d14',
  },
  scroll: {
    flexGrow: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 20,
    gap: 20,
  },
  header: {
    alignItems: 'center',
    gap: 6,
    marginBottom: 8,
  },
  logo: {
    width: 48,
    height: 48,
    borderRadius: 12,
    backgroundColor: '#6366f1',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 4,
  },
  logoText: {
    color: '#fff',
    fontWeight: '800',
    fontSize: 14,
  },
  title: {
    color: '#e4e4f0',
    fontSize: 20,
    fontWeight: '700',
  },
  subtitle: {
    color: '#64748b',
    fontSize: 13,
  },
  card: {
    width: '100%',
    maxWidth: 420,
    backgroundColor: '#181825',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.07)',
    padding: 20,
    gap: 4,
  },
  label: {
    fontSize: 11,
    fontWeight: '600',
    color: '#64748b',
    textTransform: 'uppercase',
    letterSpacing: 0.8,
    marginBottom: 4,
    marginTop: 10,
  },
  input: {
    backgroundColor: '#13131f',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.08)',
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 11,
    color: '#e4e4f0',
    fontSize: 15,
    marginBottom: 2,
  },
  error: {
    color: '#e94560',
    fontSize: 12,
    marginTop: 6,
    marginBottom: 4,
  },
  btn: {
    backgroundColor: '#6366f1',
    borderRadius: 10,
    paddingVertical: 14,
    alignItems: 'center',
    marginTop: 14,
  },
  btnDisabled: {
    opacity: 0.6,
  },
  btnText: {
    color: '#fff',
    fontWeight: '700',
    fontSize: 15,
  },
  hint: {
    color: '#3a3a5c',
    fontSize: 11,
    textAlign: 'center',
    maxWidth: 320,
  },
})
