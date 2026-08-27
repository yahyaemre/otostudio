export const PROJECT_VERSION = 1

export type ComponentType =
  | 'button'
  | 'icon-button'
  | 'text-button'
  | 'image-button'
  | 'label'
  | 'toggle'
  | 'slider'
  | 'status'
  | 'led'
  | 'value'
  | 'counter'
  | 'divider'
  | 'card'
  | 'progress'
  | 'segmented'
  | 'image'

export type EditorStateMode = 'normal' | 'pressed' | 'disabled'
export type IconPosition = 'left' | 'right' | 'top' | 'only' | 'none'
export type TextAlign = 'left' | 'center' | 'right'
export type ShadowKind = 'soft' | 'medium' | 'hard' | 'inset' | 'neumorphic' | 'none'
export type BackgroundKind = 'solid' | 'gradient' | 'image'
export type SurfaceKind = 'solid' | 'glass'
export type ThemeMode = 'light' | 'dark' | 'custom'
export type SaveStatus = 'saved' | 'saving' | 'unsaved' | 'error'
export type LibraryTab = 'components' | 'icons' | 'images' | 'fonts' | 'layers' | 'assets'
export type AppView = 'welcome' | 'projects' | 'editor'
export type DeviceFrame = 'none' | 'ipad-landscape' | 'ipad-portrait'

export interface IconReference {
  provider: 'iconify' | 'lucide' | 'custom'
  name: string
  svg?: string
}

export interface FontReference {
  family: string
  category: string
  source: 'google' | 'system'
}

export interface ShadowStyle {
  enabled: boolean
  kind: ShadowKind
  color: string
  blur: number
  spread: number
  offsetX: number
  offsetY: number
}

export interface ComponentStateStyle {
  background: string
  textColor: string
  borderColor: string
  iconColor: string
  opacity: number
  shadow: ShadowStyle
}

export type TokenColorKey =
  | 'primary'
  | 'secondary'
  | 'accent'
  | 'background'
  | 'surface'
  | 'text'
  | 'muted'
  | 'border'
  | 'pressed'
  | 'disabled'

export type StyleBindingKey = 'background' | 'textColor' | 'borderColor' | 'iconColor'

export interface DesignTokens {
  colors: Record<TokenColorKey, string>
  fontFamily: string
  fontSize: number
  fontWeight: number
  radius: number
  buttonHeight: number
  buttonWidth: number
  iconSize: number
  shadow: ShadowStyle
  touchMin: number
}

export interface DesignObject {
  id: string
  type: ComponentType
  name: string
  x: number
  y: number
  width: number
  height: number
  rotation: number
  locked: boolean
  hidden: boolean
  groupId: string | null
  label: string
  subtitle: string
  icon: IconReference | null
  iconSize: number
  iconPosition: IconPosition
  iconStroke: number
  iconRotation: number
  iconOpacity: number
  fontFamily: string
  fontWeight: number
  fontSize: number
  letterSpacing: number
  lineHeight: number
  textAlign: TextAlign
  borderWidth: number
  surface: SurfaceKind
  innerBorderWidth: number
  innerBorderColor: string
  radius: number
  padding: number
  styleId: string | null
  bindings: Partial<Record<StyleBindingKey, TokenColorKey>>
  states: {
    normal: ComponentStateStyle
    pressed: ComponentStateStyle
    disabled: ComponentStateStyle
  }
  orientation: 'horizontal' | 'vertical'
  min: number
  max: number
  value: number
  trackColor: string
  thumbColor: string
  toggleOn: boolean
  src: string | null
  imageOpacity: number
  options: string[]
  selectedIndex: number
  statusTone: 'idle' | 'ok' | 'warn' | 'error'
}

export interface Page {
  id: string
  name: string
  thumbnail: string | null
  objects: DesignObject[]
}

export interface CanvasBackground {
  kind: BackgroundKind
  color: string
  color2: string
  imageSrc: string | null
}

export interface SavedStyle {
  id: string
  name: string
  radius: number
  borderWidth: number
  surface: SurfaceKind
  innerBorderWidth: number
  innerBorderColor: string
  fontFamily: string
  fontWeight: number
  fontSize: number
  iconSize: number
  iconPosition: IconPosition
  padding: number
  states: DesignObject['states']
}

export interface Asset {
  id: string
  name: string
  kind: 'image' | 'svg' | 'icon'
  mime: string
  src: string
  attribution?: string
}

export interface ProjectMeta {
  id: string
  name: string
  createdAt: string
  modifiedAt: string
  thumbnail: string | null
  componentCount: number
  canvasWidth: number
  canvasHeight: number
  deviceProfileId: string
}

export interface Project extends ProjectMeta {
  version: number
  theme: ThemeMode
  background: CanvasBackground
  tokens: DesignTokens
  pages: Page[]
  activePageId: string
  styles: SavedStyle[]
  assets: Asset[]
  fonts: FontReference[]
  guides: { id: string; axis: 'x' | 'y'; position: number }[]
}

export interface DeviceComponentPreset {
  id: string
  type: ComponentType
  label: string
  name?: string
  icon?: string
  iconPosition?: IconPosition
  group: string
  fill?: string
  iconColor?: string
  width?: number
  height?: number
}

export interface DeviceProfile {
  id: string
  name: string
  description: string
  libraryGroups: string[]
  components: DeviceComponentPreset[]
  starterPages: { name: string; componentIds: string[] }[]
}

export interface ScreenPreset {
  id: string
  name: string
  width: number
  height: number
}

export interface SizePreset {
  id: string
  name: string
  width: number
  height: number
}

export interface QuickStyle {
  id: string
  name: string
  apply: (obj: DesignObject, tokens: DesignTokens) => DesignObject
}

export interface ComponentTemplate {
  id: string
  name: string
  createdAt: string
  object: DesignObject
}

export interface DesignIssue {
  id: string
  level: 'ok' | 'warn' | 'error'
  message: string
}

export interface ImageSearchResult {
  id: string
  provider: 'unsplash' | 'pexels' | 'local'
  thumb: string
  full: string
  alt: string
  attribution: string
  downloadUrl?: string
}

export interface EditorSettings {
  gridSize: 8 | 10 | 12 | 16
  snapToGrid: boolean
  snapToObjects: boolean
  snapToCenter: boolean
  showGrid: boolean
  showRulers: boolean
  showTouchTargets: boolean
  previewSurface: 'light' | 'dark'
}
