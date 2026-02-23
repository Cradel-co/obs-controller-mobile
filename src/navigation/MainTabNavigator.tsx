import React, { useEffect, useRef } from 'react'
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs'
import { NativeStackScreenProps } from '@react-navigation/native-stack'
import { Text, View } from 'react-native'
import { Socket } from 'socket.io-client'
import { RootStackParamList } from './RootNavigator'
import CameraScreen from '../screens/CameraScreen'
import ControlScreen from '../screens/ControlScreen'
import MonitorScreen from '../screens/MonitorScreen'
import * as socketService from '../services/socketService'

export type MainTabParamList = {
  Camera: { socket: Socket; camId: string; name: string }
  Control: { socket: Socket }
  Monitor: { socket: Socket }
}

const Tab = createBottomTabNavigator<MainTabParamList>()

type Props = NativeStackScreenProps<RootStackParamList, 'Main'>

function TabIcon({ icon, focused }: { icon: string; focused: boolean }) {
  return (
    <Text style={{ fontSize: 22, opacity: focused ? 1 : 0.45 }}>{icon}</Text>
  )
}

export default function MainTabNavigator({ route, navigation }: Props) {
  const { ip, port, name, camId } = route.params
  const socketRef = useRef<Socket | null>(null)

  useEffect(() => {
    const s = socketService.connect(ip, port)
    socketRef.current = s

    s.on('connect_error', () => {
      // Si falla la conexión al reabrir, volver a ConnectionScreen
    })

    return () => {
      // No desconectar al desmontar para mantener la conexión entre tabs
    }
  }, [ip, port])

  const socket = socketRef.current ?? socketService.connect(ip, port)

  return (
    <Tab.Navigator
      screenOptions={{
        headerShown: false,
        tabBarStyle: {
          backgroundColor: '#181825',
          borderTopColor: 'rgba(255,255,255,0.06)',
          borderTopWidth: 1,
          height: 72,
          paddingBottom: 12,
          paddingTop: 8,
        },
        tabBarActiveTintColor: '#6366f1',
        tabBarInactiveTintColor: '#3a3a5c',
        tabBarLabelStyle: {
          fontSize: 10,
          fontWeight: '600',
          letterSpacing: 0.5,
        },
      }}
    >
      <Tab.Screen
        name="Camera"
        component={CameraScreen}
        initialParams={{ socket, camId, name }}
        options={{
          tabBarLabel: 'Cámara',
          tabBarIcon: ({ focused }) => <TabIcon icon="📹" focused={focused} />,
        }}
      />
      <Tab.Screen
        name="Control"
        component={ControlScreen}
        initialParams={{ socket }}
        options={{
          tabBarLabel: 'Control',
          tabBarIcon: ({ focused }) => <TabIcon icon="🎛" focused={focused} />,
        }}
      />
      <Tab.Screen
        name="Monitor"
        component={MonitorScreen}
        initialParams={{ socket }}
        options={{
          tabBarLabel: 'Monitor',
          tabBarIcon: ({ focused }) => <TabIcon icon="📡" focused={focused} />,
        }}
      />
    </Tab.Navigator>
  )
}
