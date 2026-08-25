import { Icon } from '@iconify/react'
import { DEVICE_PROFILES, LIBRARY_CATEGORIES, getProfile } from '@/data/device-profiles'
import { useEffect, useMemo, useRef, useState } from 'react'
import { MediaLibrary } from '@/components/editor/sidebar/MediaLibrary'
import { UiButton } from '@/components/ui/button'
import { TextInput } from '@/components/ui/field'
import { fetchGoogleCatalog, loadGoogleFont, searchFonts } from '@/lib/fonts/google-fonts'
import { searchIcons } from '@/lib/icons/iconify'
import { createObject, fromPreset } from '@/lib/components/factory'
import { setDragObject } from '@/lib/dnd'
import { useEditorStore } from '@/store/editor-store'
import { useLibraryStore } from '@/store/library-store'
import { activePage, useProjectStore } from '@/store/project-store'
import { useUiStore } from '@/store/ui-store'
import type { DesignObject, LibraryTab } from '@/types'
import { cn } from '@/utils/cn'
import { Eye, EyeOff, Lock, Unlock } from 'lucide-react'

const TABS: { id: LibraryTab; label: string }[] = [
  { id: 'components', label: 'Components' },
  { id: 'icons', label: 'Icons' },
  { id: 'images', label: 'Images' },
  { id: 'fonts', label: 'Fonts' },
  { id: 'layers', label: 'Layers' },
  { id: 'assets', label: 'Assets' },
]

export function LibrarySidebar() {
  const tab = useUiStore((s) => s.libraryTab)
  const setTab = useUiStore((s) => s.setLibraryTab)
  return (
    <aside className="flex w-[280px] shrink-0 flex-col border-r border-line bg-cream">
      <div className="grid grid-cols-3 gap-px border-b border-line bg-line p-px">
        {TABS.map((item) => (
          <button
            key={item.id}
            onClick={() => setTab(item.id)}
            className={cn(
              'h-8 bg-cream text-[11px] font-medium',
              tab === item.id ? 'text-ink shadow-[0_1px_0_#e85d04_inset]' : 'text-muted hover:text-ink',
            )}
          >
            {item.label}
          </button>
        ))}
      </div>
      <div className="min-h-0 flex-1 overflow-auto ot-scroll p-3">
        {tab === 'components' && <ComponentsTab />}
        {tab === 'icons' && <IconsTab />}
        {tab === 'images' && <MediaLibrary />}
        {tab === 'fonts' && <FontsTab />}
        {tab === 'layers' && <LayersTab />}
        {tab === 'assets' && <MediaLibrary />}
      </div>
    </aside>
  )
}

function ComponentsTab() {
  const project = useProjectStore((s) => s.project)
  const templates = useLibraryStore((s) => s.templates)
  const profile = getProfile(project?.deviceProfileId ?? 'custom')
  const [query, setQuery] = useState('')
  const groups = useMemo(() => {
    const wanted = new Set(profile.libraryGroups)
    return LIBRARY_CATEGORIES.filter(
      (cat) => cat.id === 'icon-buttons' || wanted.has(cat.id) || wanted.size === 0,
    ).map((cat) => ({
      ...cat,
      items: cat.items.filter((item) => item.label.toLowerCase().includes(query.toLowerCase())),
    }))
  }, [profile, query])

  return (
    <div className="flex flex-col gap-3">
      <TextInput placeholder="Search components…" value={query} onChange={(e) => setQuery(e.target.value)} />
      <p className="text-[11px] text-muted">
        {profile.name} library · drag onto canvas
      </p>
      {templates.length ? (
        <Section title="My Templates">
          {templates.map((tpl) => (
            <LibraryItem
              key={tpl.id}
              label={tpl.name}
              icon={tpl.object.icon?.name}
              make={() => ({ ...tpl.object, id: crypto.randomUUID() })}
            />
          ))}
        </Section>
      ) : null}
      {groups.map((group) =>
        group.items.length ? (
          <Section key={group.id} title={group.name}>
            {group.items.map((item) => (
              <LibraryItem
                key={`${group.id}-${item.id}`}
                label={item.label}
                icon={item.icon}
                swatch={item.fill}
                make={() => {
                  if (!project) return null
                  return fromPreset(item, project.tokens)
                }}
              />
            ))}
          </Section>
        ) : null,
      )}
      <p className="text-[11px] text-faint">
        Also in profiles:{' '}
        {DEVICE_PROFILES.map((item) => item.name).join(', ')}
      </p>
    </div>
  )
}

function Section({ title, children }: { title: string; children: import('react').ReactNode }) {
  return (
    <section>
      <div className="mb-1.5 text-[10.5px] font-semibold uppercase tracking-[0.1em] text-muted">{title}</div>
      <div className="flex flex-col gap-1">{children}</div>
    </section>
  )
}

function LibraryItem({
  label,
  icon,
  make,
  swatch,
}: {
  label: string
  icon?: string
  swatch?: string
  make: () => DesignObject | null
}) {
  return (
    <div
      draggable
      onDragStart={(e) => {
        const obj = make()
        if (obj) setDragObject(obj)
        e.dataTransfer.setData('application/otostudio', label)
        e.dataTransfer.effectAllowed = 'copy'
      }}
      onClick={() => {
        const obj = make()
        const project = useProjectStore.getState().project
        if (!obj || !project) return
        obj.x = project.canvasWidth / 2 - obj.width / 2
        obj.y = project.canvasHeight / 2 - obj.height / 2
        useProjectStore.getState().addObject(obj)
        useEditorStore.getState().setSelectedIds([obj.id])
      }}
      className="flex cursor-grab items-center gap-2 rounded-[10px] border border-transparent bg-paper px-2 py-1.5 hover:border-line hover:bg-white"
    >
      <span
        className="flex h-7 w-7 items-center justify-center rounded-[8px]"
        style={{ background: swatch ?? undefined }}
      >
        {!swatch ? (
          <span className="flex h-7 w-7 items-center justify-center rounded-[8px] bg-cream text-ink">
            {icon ? <Icon icon={icon} width={16} /> : <span className="h-2 w-4 rounded-full bg-accent" />}
          </span>
        ) : icon ? (
          <Icon icon={icon} width={16} color="#FFFFFF" />
        ) : null}
      </span>
      <span className="text-[12.5px]">{label}</span>
    </div>
  )
}

function IconsTab() {
  const [query, setQuery] = useState('camera')
  const [hits, setHits] = useState<Array<{ name: string }>>([])
  const [error, setError] = useState<string | null>(null)
  const selectedIds = useEditorStore((s) => s.selectedIds)
  const patchObjects = useProjectStore((s) => s.patchObjects)

  async function run(q: string) {
    try {
      setError(null)
      setHits(await searchIcons(q))
    } catch {
      setError('Icon search unavailable — using local set.')
    }
  }

  useEffect(() => {
    void run('camera')
  }, [])

  return (
    <div className="flex flex-col gap-2">
      <TextInput
        placeholder="Search icon…"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === 'Enter') void run(query)
        }}
      />
      <UiButton size="sm" onClick={() => void run(query)}>
        Search
      </UiButton>
      {error ? <p className="text-[11px] text-warn">{error}</p> : null}
      <div className="grid grid-cols-4 gap-1.5">
        {hits.map((hit) => (
          <button
            key={hit.name}
            className="flex h-12 items-center justify-center rounded-[10px] border border-line bg-paper hover:border-accent"
            title={hit.name}
            onClick={() => {
              if (selectedIds.length) {
                patchObjects(selectedIds, { icon: { provider: 'iconify', name: hit.name } })
                return
              }
              const current = useProjectStore.getState().project
              if (!current) return
              const obj = createObject('icon-button', current.tokens, {
                icon: { provider: 'iconify', name: hit.name },
                name: hit.name.split(':')[1] ?? 'Icon',
                label: hit.name.split(':')[1] ?? 'Icon',
                x: current.canvasWidth / 2 - 28,
                y: current.canvasHeight / 2 - 28,
              })
              useProjectStore.getState().addObject(obj)
              useEditorStore.getState().setSelectedIds([obj.id])
            }}
          >
            <Icon icon={hit.name} width={20} />
          </button>
        ))}
      </div>
      <p className="text-[11px] text-muted">Click an icon to add an icon button, or select a control first to change its icon.</p>
    </div>
  )
}

function FontsTab() {
  const [query, setQuery] = useState('')
  const [category, setCategory] = useState('all')
  const [fonts, setFonts] = useState<Awaited<ReturnType<typeof fetchGoogleCatalog>>['fonts']>([])
  const selectedIds = useEditorStore((s) => s.selectedIds)
  const patchObjects = useProjectStore((s) => s.patchObjects)

  useEffect(() => {
    void fetchGoogleCatalog().then((res) => setFonts(res.fonts))
  }, [])

  const list = searchFonts(fonts, query, category, 'popular').slice(0, 80)

  return (
    <div className="flex flex-col gap-2">
      <TextInput placeholder="Search font…" value={query} onChange={(e) => setQuery(e.target.value)} />
      <select
        className="h-8 rounded-[8px] border border-line bg-cream px-2 text-[12px]"
        value={category}
        onChange={(e) => setCategory(e.target.value)}
      >
        <option value="all">All categories</option>
        <option value="sans-serif">Sans Serif</option>
        <option value="serif">Serif</option>
        <option value="display">Display</option>
        <option value="monospace">Monospace</option>
        <option value="handwriting">Handwriting</option>
      </select>
      <p className="text-[11px] text-muted">{list.length} fonts · click to apply to selection</p>
      {list.map((font) => (
        <FontPreview
          key={font.family}
          family={font.family}
          category={font.category}
          onPick={async () => {
            await loadGoogleFont(font.family)
            if (selectedIds.length) {
              patchObjects(selectedIds, { fontFamily: font.family })
              return
            }
            useUiStore.getState().toast('Select a label or button, then click a font')
          }}
        />
      ))}
    </div>
  )
}

function FontPreview({
  family,
  category,
  onPick,
}: {
  family: string
  category: string
  onPick: () => void
}) {
  const ref = useRef<HTMLButtonElement>(null)
  const [ready, setReady] = useState(family === 'system-ui' || family === 'Georgia')

  useEffect(() => {
    const el = ref.current
    if (!el) return
    const io = new IntersectionObserver(
      (entries) => {
        if (!entries.some((entry) => entry.isIntersecting)) return
        void loadGoogleFont(family).then(() => setReady(true))
        io.disconnect()
      },
      { rootMargin: '80px' },
    )
    io.observe(el)
    return () => io.disconnect()
  }, [family])

  return (
    <button
      ref={ref}
      className="rounded-[10px] border border-line bg-paper px-2 py-2 text-left hover:border-accent"
      onClick={onPick}
    >
      <div className="flex items-baseline justify-between gap-2">
        <span className="text-[11px] text-muted">{family}</span>
        <span className="text-[10px] uppercase tracking-[0.08em] text-faint">{category}</span>
      </div>
      <div
        className="mt-1 text-[18px] leading-6 text-ink"
        style={{ fontFamily: ready ? `"${family}", sans-serif` : 'IBM Plex Sans, sans-serif' }}
      >
        Otostudio
      </div>
      <div
        className="text-[12px] text-muted"
        style={{ fontFamily: ready ? `"${family}", sans-serif` : 'IBM Plex Sans, sans-serif' }}
      >
        ABC abc 123
      </div>
    </button>
  )
}

function LayersTab() {
  const project = useProjectStore((s) => s.project)
  const page = activePage(project)
  const selectedIds = useEditorStore((s) => s.selectedIds)
  const setSelectedIds = useEditorStore((s) => s.setSelectedIds)
  const patchObjects = useProjectStore((s) => s.patchObjects)
  const reorder = useProjectStore((s) => s.reorder)
  if (!page) return <p className="text-[12px] text-muted">No page</p>
  const objects = [...page.objects].reverse()

  return (
    <div className="flex flex-col gap-1">
      {objects.map((obj) => (
        <div
          key={obj.id}
          className={cn(
            'flex items-center gap-1 rounded-[8px] px-1.5 py-1',
            selectedIds.includes(obj.id) ? 'bg-peach' : 'hover:bg-paper',
          )}
          onClick={() => setSelectedIds([obj.id])}
        >
          <span className="min-w-0 flex-1 truncate text-[12px]">{obj.name}</span>
          <button
            aria-label={obj.hidden ? 'Show' : 'Hide'}
            onClick={(e) => {
              e.stopPropagation()
              patchObjects([obj.id], { hidden: !obj.hidden })
            }}
          >
            {obj.hidden ? <EyeOff size={13} /> : <Eye size={13} />}
          </button>
          <button
            aria-label={obj.locked ? 'Unlock' : 'Lock'}
            onClick={(e) => {
              e.stopPropagation()
              patchObjects([obj.id], { locked: !obj.locked })
            }}
          >
            {obj.locked ? <Lock size={13} /> : <Unlock size={13} />}
          </button>
          <button
            className="text-[11px] text-muted"
            onClick={(e) => {
              e.stopPropagation()
              const ids = [...page.objects.map((item) => item.id)]
              const from = ids.indexOf(obj.id)
              const to = Math.min(ids.length - 1, from + 1)
              ids.splice(to, 0, ids.splice(from, 1)[0]!)
              reorder(ids)
            }}
          >
            ↕
          </button>
        </div>
      ))}
    </div>
  )
}
