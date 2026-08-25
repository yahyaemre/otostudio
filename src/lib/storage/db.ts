import { openDB, type DBSchema, type IDBPDatabase } from 'idb'
import type { ComponentTemplate, Project, ProjectMeta, SavedStyle } from '@/types'

/**
 * Browser-local vault (draw.io style). No server, no account.
 * Prefers localStorage; large projects overflow to IndexedDB in this origin only.
 */

const LS_KEY = 'otostudio.local.v1'
const LS_MODE = 'otostudio.local.v1.mode'

type Palette = { id: string; name: string; colors: string[] }
type Favorite = { id: string; kind: string; value: string }

export interface Vault {
  version: 1
  projects: Project[]
  templates: ComponentTemplate[]
  styles: SavedStyle[]
  palettes: Palette[]
  favorites: Favorite[]
  settings: Record<string, unknown>
}

function emptyVault(): Vault {
  return { version: 1, projects: [], templates: [], styles: [], palettes: [], favorites: [], settings: {} }
}

interface OverflowDB extends DBSchema {
  vault: { key: string; value: Vault }
}

let overflowPromise: Promise<IDBPDatabase<OverflowDB>> | null = null
let memory: Vault | null = null
let writeChain = Promise.resolve()

function overflowDb() {
  if (!overflowPromise) {
    overflowPromise = openDB<OverflowDB>('otostudio-local', 1, {
      upgrade(database) {
        database.createObjectStore('vault')
      },
    })
  }
  return overflowPromise
}

async function migrateLegacyIdb(): Promise<Vault | null> {
  try {
    const listed = await indexedDB.databases?.()
    if (listed && !listed.some((item) => item.name === 'otostudio')) return null
  } catch {
    /* Safari may not support indexedDB.databases */
  }
  try {
    const legacy = await openDB('otostudio', 1)
    const projects = (await legacy.getAll('projects' as never)) as Project[]
    if (!projects?.length) return null
    const templates = ((await legacy.getAll('templates' as never)) as ComponentTemplate[]) ?? []
    const styles = ((await legacy.getAll('styles' as never)) as SavedStyle[]) ?? []
    const palettes = ((await legacy.getAll('palettes' as never)) as Palette[]) ?? []
    const favorites = ((await legacy.getAll('favorites' as never)) as Favorite[]) ?? []
    return {
      version: 1,
      projects,
      templates,
      styles,
      palettes,
      favorites,
      settings: {},
    }
  } catch {
    return null
  }
}

async function readOverflow(): Promise<Vault | null> {
  try {
    const db = await overflowDb()
    return (await db.get('vault', 'main')) ?? null
  } catch {
    return null
  }
}

async function writeOverflow(vault: Vault): Promise<void> {
  const db = await overflowDb()
  await db.put('vault', vault, 'main')
  localStorage.setItem(LS_MODE, 'overflow')
}

async function readVault(): Promise<Vault> {
  if (memory) return memory
  if (localStorage.getItem(LS_MODE) === 'overflow') {
    const overflow = await readOverflow()
    if (overflow) {
      memory = overflow
      return overflow
    }
  }
  const raw = localStorage.getItem(LS_KEY)
  if (raw) {
    try {
      memory = JSON.parse(raw) as Vault
      return memory
    } catch {
      /* fall through */
    }
  }
  const overflow = await readOverflow()
  if (overflow) {
    memory = overflow
    return overflow
  }
  const migrated = await migrateLegacyIdb()
  memory = migrated ?? emptyVault()
  await writeVault(memory)
  return memory
}

async function writeVault(vault: Vault): Promise<void> {
  memory = vault
  const json = JSON.stringify(vault)
  try {
    localStorage.setItem(LS_KEY, json)
    localStorage.setItem(LS_MODE, 'localStorage')
  } catch {
    await writeOverflow(vault)
  }
}

function mutate(fn: (vault: Vault) => Vault): Promise<void> {
  writeChain = writeChain.then(async () => {
    const current = await readVault()
    await writeVault(fn(current))
  })
  return writeChain
}

function toMeta(project: Project): ProjectMeta {
  return {
    id: project.id,
    name: project.name,
    createdAt: project.createdAt,
    modifiedAt: project.modifiedAt,
    thumbnail: project.thumbnail,
    componentCount: project.pages.reduce((n, page) => n + page.objects.length, 0),
    canvasWidth: project.canvasWidth,
    canvasHeight: project.canvasHeight,
    deviceProfileId: project.deviceProfileId,
  }
}

export async function listProjects(): Promise<ProjectMeta[]> {
  const vault = await readVault()
  return [...vault.projects].map(toMeta).sort((a, b) => b.modifiedAt.localeCompare(a.modifiedAt))
}

export async function getProject(id: string): Promise<Project | undefined> {
  const vault = await readVault()
  const project = vault.projects.find((item) => item.id === id)
  if (project) {
    project.assets = project.assets ?? []
    project.fonts = project.fonts ?? []
  }
  return project
}

export async function putProject(project: Project): Promise<void> {
  const next: Project = {
    ...project,
    modifiedAt: new Date().toISOString(),
    componentCount: project.pages.reduce((n, page) => n + page.objects.length, 0),
  }
  await mutate((vault) => ({
    ...vault,
    projects: [next, ...vault.projects.filter((item) => item.id !== next.id)],
  }))
}

export async function deleteProject(id: string): Promise<void> {
  await mutate((vault) => ({
    ...vault,
    projects: vault.projects.filter((item) => item.id !== id),
  }))
}

export async function listTemplates(): Promise<ComponentTemplate[]> {
  return (await readVault()).templates
}

export async function putTemplate(template: ComponentTemplate): Promise<void> {
  await mutate((vault) => ({
    ...vault,
    templates: [template, ...vault.templates.filter((item) => item.id !== template.id)],
  }))
}

export async function deleteTemplate(id: string): Promise<void> {
  await mutate((vault) => ({
    ...vault,
    templates: vault.templates.filter((item) => item.id !== id),
  }))
}

export async function listGlobalStyles(): Promise<SavedStyle[]> {
  return (await readVault()).styles
}

export async function putGlobalStyle(style: SavedStyle): Promise<void> {
  await mutate((vault) => ({
    ...vault,
    styles: [style, ...vault.styles.filter((item) => item.id !== style.id)],
  }))
}

export async function listPalettes(): Promise<Palette[]> {
  return (await readVault()).palettes
}

export async function putPalette(palette: Palette): Promise<void> {
  await mutate((vault) => ({
    ...vault,
    palettes: [palette, ...vault.palettes.filter((item) => item.id !== palette.id)],
  }))
}

export async function getSetting<T>(id: string, fallback: T): Promise<T> {
  const vault = await readVault()
  return (vault.settings[id] as T | undefined) ?? fallback
}

export async function putSetting(id: string, value: unknown): Promise<void> {
  await mutate((vault) => ({
    ...vault,
    settings: { ...vault.settings, [id]: value },
  }))
}

export function projectToJson(project: Project): string {
  return JSON.stringify(project, null, 2)
}

export function parseProject(raw: string): Project {
  const data = JSON.parse(raw) as Project
  if (!data || typeof data !== 'object' || !data.id || !Array.isArray(data.pages)) {
    throw new Error('Invalid Otostudio project')
  }
  data.version = data.version ?? 1
  data.assets = data.assets ?? []
  return data
}
