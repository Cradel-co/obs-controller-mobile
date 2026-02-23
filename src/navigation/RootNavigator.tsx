import React, { useEffect, useState } from 'react'
import { NavigationContainer } from '@react-navigation/native'
import { createNativeStackNavigator } from '@react-navigation/native-stack'
import { loadServerConfig } from '../services/storageService'
import ConnectionScreen from '../screens/ConnectionScreen'
import MainTabNavigator from './MainTabNavigator'

export type RootStackParamList = {
  Connection: undefined
  Main: { ip: string; port: string; name: string; camId: string }
}

const Stack = createNativeStackNavigator<RootStackParamList>()

export default function RootNavigator() {
  const [initialRoute, setInitialRoute] = useState<'Connection' | 'Main' | null>(null)
  const [savedConfig, setSavedConfig] = useState<{ ip: string; port: string; name: string; camId: string } | null>(null)

  useEffect(() => {
    loadServerConfig().then(config => {
      if (config) {
        setSavedConfig(config)
        setInitialRoute('Main')
      } else {
        setInitialRoute('Connection')
      }
    })
  }, [])

  if (!initialRoute) return null

  return (
    <NavigationContainer>
      <Stack.Navigator
        initialRouteName={initialRoute}
        screenOptions={{ headerShown: false }}
      >
        <Stack.Screen name="Connection" component={ConnectionScreen} />
        <Stack.Screen
          name="Main"
          component={MainTabNavigator}
          initialParams={savedConfig ?? undefined}
        />
      </Stack.Navigator>
    </NavigationContainer>
  )
}
