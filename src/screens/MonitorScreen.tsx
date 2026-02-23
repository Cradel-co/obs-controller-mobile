import React from 'react'
import {
  View,
  Text,
  FlatList,
  StyleSheet,
  Platform,
  RefreshControl,
} from 'react-native'
import { BottomTabScreenProps } from '@react-navigation/bottom-tabs'
import { MainTabParamList } from '../navigation/MainTabNavigator'
import { useCamList } from '../hooks/useCamList'
import { CameraParticipant } from '../types'

type Props = BottomTabScreenProps<MainTabParamList, 'Monitor'>

function CameraCard({ cam }: { cam: CameraParticipant }) {
  const elapsed = Math.floor((Date.now() - cam.joinedAt) / 1000)
  const minutes = Math.floor(elapsed / 60)
  const seconds = elapsed % 60
  const timeStr = `${minutes}:${String(seconds).padStart(2, '0')}`

  return (
    <View style={s.card}>
      <View style={s.cardLeft}>
        <View style={s.camIcon}>
          <Text style={s.camIconText}>📹</Text>
        </View>
        <View style={s.camInfo}>
          <Text style={s.camName}>{cam.name}</Text>
          <Text style={s.camId}>/{cam.camId}</Text>
        </View>
      </View>

      <View style={s.cardRight}>
        {/* Estado A/V */}
        <View style={s.avRow}>
          <View style={[s.avBadge, !cam.audioEnabled && s.avBadgeMuted]}>
            <Text style={s.avIcon}>{cam.audioEnabled ? '🎙' : '🔇'}</Text>
          </View>
          <View style={[s.avBadge, !cam.videoEnabled && s.avBadgeMuted]}>
            <Text style={s.avIcon}>{cam.videoEnabled ? '📹' : '🚫'}</Text>
          </View>
        </View>

        {/* Viewers */}
        <Text style={s.viewers}>
          {cam.viewerCount} obs.
        </Text>

        {/* Tiempo activo */}
        <Text style={s.time}>{timeStr}</Text>
      </View>
    </View>
  )
}

export default function MonitorScreen({ route }: Props) {
  const { socket } = route.params
  const cameras = useCamList(socket)

  return (
    <View style={s.root}>
      {/* Header */}
      <View style={s.header}>
        <Text style={s.headerTitle}>Monitor de cámaras</Text>
        <View style={s.countBadge}>
          <Text style={s.countText}>{cameras.length} en línea</Text>
        </View>
      </View>

      {cameras.length === 0 ? (
        <View style={s.empty}>
          <Text style={s.emptyIcon}>📡</Text>
          <Text style={s.emptyTitle}>Sin cámaras conectadas</Text>
          <Text style={s.emptyHint}>
            Las cámaras aparecerán aquí cuando se conecten al servidor.
          </Text>
        </View>
      ) : (
        <FlatList
          data={cameras}
          keyExtractor={item => item.camId}
          renderItem={({ item }) => <CameraCard cam={item} />}
          contentContainerStyle={s.list}
          refreshControl={
            <RefreshControl
              refreshing={false}
              onRefresh={() => {}}
              tintColor="#6366f1"
            />
          }
        />
      )}
    </View>
  )
}

const s = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: '#0d0d14',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingTop: Platform.OS === 'ios' ? 56 : 32,
    paddingBottom: 16,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255,255,255,0.06)',
  },
  headerTitle: {
    color: '#e4e4f0',
    fontSize: 20,
    fontWeight: '700',
  },
  countBadge: {
    backgroundColor: '#242436',
    borderRadius: 999,
    paddingHorizontal: 10,
    paddingVertical: 4,
  },
  countText: {
    color: '#6366f1',
    fontSize: 12,
    fontWeight: '600',
  },
  list: {
    padding: 16,
    gap: 10,
  },
  card: {
    backgroundColor: '#181825',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.06)',
    padding: 14,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  cardLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    flex: 1,
  },
  camIcon: {
    width: 44,
    height: 44,
    borderRadius: 10,
    backgroundColor: '#242436',
    alignItems: 'center',
    justifyContent: 'center',
  },
  camIconText: {
    fontSize: 20,
  },
  camInfo: {
    flex: 1,
  },
  camName: {
    color: '#e4e4f0',
    fontSize: 14,
    fontWeight: '600',
  },
  camId: {
    color: '#6366f1',
    fontSize: 11,
    fontFamily: Platform.OS === 'ios' ? 'Menlo' : 'monospace',
    marginTop: 2,
  },
  cardRight: {
    alignItems: 'flex-end',
    gap: 4,
  },
  avRow: {
    flexDirection: 'row',
    gap: 4,
  },
  avBadge: {
    width: 28,
    height: 28,
    borderRadius: 6,
    backgroundColor: 'rgba(34,197,94,0.12)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  avBadgeMuted: {
    backgroundColor: 'rgba(255,255,255,0.06)',
  },
  avIcon: {
    fontSize: 13,
  },
  viewers: {
    color: '#64748b',
    fontSize: 11,
    fontWeight: '600',
  },
  time: {
    color: '#3a3a5c',
    fontSize: 11,
    fontFamily: Platform.OS === 'ios' ? 'Menlo' : 'monospace',
  },
  empty: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 32,
    gap: 12,
  },
  emptyIcon: {
    fontSize: 52,
    marginBottom: 8,
  },
  emptyTitle: {
    color: '#64748b',
    fontSize: 16,
    fontWeight: '600',
  },
  emptyHint: {
    color: '#3a3a5c',
    fontSize: 13,
    textAlign: 'center',
    lineHeight: 18,
  },
})
