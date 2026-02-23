import * as SecureStore from 'expo-secure-store'

const KEYS = {
  IP: 'viwerdnp_ip',
  PORT: 'viwerdnp_port',
  NAME: 'viwerdnp_name',
  CAM_ID: 'viwerdnp_cam_id',
} as const

export interface ServerConfig {
  ip: string
  port: string
  name: string
  camId: string
}

export async function saveServerConfig(config: ServerConfig): Promise<void> {
  await Promise.all([
    SecureStore.setItemAsync(KEYS.IP, config.ip),
    SecureStore.setItemAsync(KEYS.PORT, config.port),
    SecureStore.setItemAsync(KEYS.NAME, config.name),
    SecureStore.setItemAsync(KEYS.CAM_ID, config.camId),
  ])
}

export async function loadServerConfig(): Promise<ServerConfig | null> {
  const [ip, port, name, camId] = await Promise.all([
    SecureStore.getItemAsync(KEYS.IP),
    SecureStore.getItemAsync(KEYS.PORT),
    SecureStore.getItemAsync(KEYS.NAME),
    SecureStore.getItemAsync(KEYS.CAM_ID),
  ])

  if (!ip || !port || !name || !camId) return null

  return { ip, port, name, camId }
}

export async function clearServerConfig(): Promise<void> {
  await Promise.all(Object.values(KEYS).map(k => SecureStore.deleteItemAsync(k)))
}

/** Genera un camId único persistente para este dispositivo */
export async function getOrCreateCamId(): Promise<string> {
  const existing = await SecureStore.getItemAsync(KEYS.CAM_ID)
  if (existing) return existing

  const id = 'cam-' + Math.random().toString(36).slice(2, 8)
  await SecureStore.setItemAsync(KEYS.CAM_ID, id)
  return id
}
