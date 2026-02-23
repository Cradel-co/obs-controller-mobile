// ─── Tipos nuevos (canvas/OBS center) ────────────────────────────────────────

export type ContentType = 'none' | 'lower-third' | 'pdf' | 'video' | 'text' | 'slide' | 'custom' | 'camera' | 'multi'

// ─── Tipos Custom Source ──────────────────────────────────────────────────────

export interface CustomFieldDef {
  key: string
  label: string
  type: 'text' | 'color' | 'number'
}

export type BanderaStyle = 'news' | 'modern' | 'church'

export interface BanderaContent {
  title: string
  subtitle: string
  style: BanderaStyle
  primaryColor: string
  accentColor: string
  badge?: string
}

export interface PDFContent {
  data: string           // base64
  currentPage: number
  totalPages: number
  fileName: string
}

export interface VideoContent {
  src: string
  type: 'url' | 'local'
  autoplay: boolean
  loop: boolean
}

export interface CameraContent {
  camId: string
  label: string
}

export interface TextContent {
  content: string
  fontSize?: number
  textAlign?: 'left' | 'center' | 'right'
  color?: string
}

export interface SourceTransform {
  x: number
  y: number
  w: number
  h: number
}

export interface ActiveLayer {
  sourceId: string
  type: Exclude<ContentType, 'none' | 'multi'>
  zIndex: number
  bandera?: BanderaContent
  pdf?: PDFContent
  video?: VideoContent
  text?: TextContent
  camera?: CameraContent
  transform?: SourceTransform
}

export interface DisplayState {
  mode: ContentType
  isLive: boolean
  bandera: BanderaContent | null
  pdf: PDFContent | null
  video: VideoContent | null
  text: TextContent | null
  slide: SlideData | null
  camera: CameraContent | null
  lastUpdated: number
  layers?: ActiveLayer[]
}

// ─── Tipos legacy ─────────────────────────────────────────────────────────────

export type DisplayMode = 'none' | 'lower-third' | 'slide'

export interface LowerThirdData {
  title: string
  subtitle: string
}

export interface SlideData {
  content: string
  index: number
}

export interface Slide {
  id: string
  content: string
}

// ─── Tipos WebRTC Cámaras ──────────────────────────────────────────────────

export interface CameraParticipant {
  camId: string
  name: string
  socketId: string
  viewerCount: number
  audioEnabled: boolean
  videoEnabled: boolean
  joinedAt: number
}
