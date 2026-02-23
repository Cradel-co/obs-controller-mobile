# viwerDnp Mobile

App React Native companion para [viwerDnp](../viwerDnp) — Church OBS Controller.

## Funciones

- **Cámara**: Streaming WebRTC nativo (H.264 hardware) sin necesidad de HTTPS ni certificados
- **Control**: Cortar señal, cambiar páginas PDF, transmitir texto desde el celular
- **Monitor**: Lista en tiempo real de cámaras conectadas al servidor

## Requisitos

- Node.js 18+
- pnpm o npm
- EAS CLI: `npm install -g eas-cli`
- Cuenta en [expo.dev](https://expo.dev) (para EAS Build)

Para builds locales sin EAS:
- Android: Android Studio + SDK (API 24+)
- iOS: Xcode 15+ (solo macOS)

## Instalación

```bash
cd viwerDnp-mobile
npm install   # o pnpm install
```

## Desarrollo

```bash
# Build de desarrollo (APK con dev client)
eas build --profile development --platform android

# Build local para Android (sin EAS, requiere Android Studio)
npx expo run:android

# Build local para iOS (sin EAS, requiere Xcode)
npx expo run:ios
```

> **Nota**: `react-native-webrtc` incluye código nativo (C++/JNI). **No funciona con Expo Go**. Se necesita un build propio.

## Configuración inicial en el dispositivo

1. Instala el APK generado por EAS Build
2. Abre la app
3. Ingresa la IP del PC con viwerDnp activo (ej: `192.168.1.100`)
4. Puerto: `3000` (default)
5. Tu nombre y un ID de cámara único
6. Presiona "Conectar al servidor"

El dispositivo y el PC deben estar en la **misma red WiFi**.

## Ventajas sobre la solución web

| Factor | Web (/cam/stream) | Esta app |
|--------|-------------------|----------|
| Certificado HTTPS | Requerido | No necesario |
| Encoding H.264 | Software | Hardware nativo |
| Latencia estimada | ~300–800ms | ~100–400ms |

## Arquitectura

```
App.tsx
└── RootNavigator (Stack)
    ├── ConnectionScreen  ← Primera vez / sin config guardada
    └── MainTabNavigator  ← Una vez conectado
        ├── CameraScreen  ← Streaming WebRTC como publicador
        ├── ControlScreen ← Cortar señal, PDF, texto
        └── MonitorScreen ← Lista de cámaras activas
```

## Eventos Socket.IO usados

La app se conecta al mismo servidor Socket.IO de viwerDnp sin cambios en `server.ts`.

Emite: `cam-join`, `cam-leave`, `cam-offer`, `cam-ice`, `cam-media-state`, `cut-transmission`, `update-pdf-page`, `transmit-content`

Escucha: `cam-viewer-joined`, `cam-viewer-left`, `cam-answer`, `cam-ice`, `cam-viewer-count`, `cam-list`, `display-state-full`, `display-sync`, `display-update`
