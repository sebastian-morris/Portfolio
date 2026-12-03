import { create } from 'zustand'
import seed from './data/layout.json'
import { migrate } from './data/migrate'
import type { EditView, FloorItem, Layout, Mode, WallItem } from './types'

type AnyItem = FloorItem | WallItem

interface Teleport {
  x: number
  z: number
  yaw: number // radians
}

interface State {
  layout: Layout
  mode: Mode
  hovered: string | null
  openContent: string | null
  showDirectory: boolean
  /** Set by Player; consumed once. */
  teleport: Teleport | null

  // editor
  /** Primary selection (the one the inspector shows). */
  selected: string | null
  /** Everything selected: one item, or a box-selected group. */
  selection: string[]
  editView: EditView
  snap: boolean
  past: Layout[]
  future: Layout[]
  dirty: boolean
  saveStatus: string

  setMode: (m: Mode) => void
  setHovered: (id: string | null) => void
  open: (content: string) => void
  closePanel: () => void
  setDirectory: (v: boolean) => void
  requestTeleport: (t: Teleport) => void
  clearTeleport: () => void

  select: (id: string | null) => void
  /** Replace (or with add=true, extend) the selection. */
  selectMany: (ids: string[], add?: boolean) => void
  toggleSelect: (id: string) => void
  setEditView: (v: EditView) => void
  toggleSnap: () => void
  /** Begin an undoable edit (call once before a drag or a field edit). */
  checkpoint: () => void
  /** Mutate the layout. Pass checkpoint=true for one-shot edits. */
  update: (fn: (L: Layout) => Layout, checkpoint?: boolean) => void
  updateItem: (id: string, patch: Partial<AnyItem> | ((i: AnyItem) => AnyItem), checkpoint?: boolean) => void
  undo: () => void
  redo: () => void
  markSaved: (status: string) => void
}

const HISTORY = 100

/**
 * Dev safety net: unsaved editor changes are mirrored to localStorage, so a
 * page reload (Vite HMR full reload, closing the tab, a crash) never loses
 * them. On load an unsaved draft wins over layout.json and shows as unsaved;
 * saving clears it.
 */
const DRAFT_KEY = 'warehouse-layout-draft'
function loadDraft(): Layout | null {
  if (!import.meta.env.DEV || typeof localStorage === 'undefined') return null
  try {
    const raw = localStorage.getItem(DRAFT_KEY)
    return raw ? (JSON.parse(raw).layout as Layout) : null
  } catch {
    return null
  }
}
const draft = loadDraft()

export const useStore = create<State>((set, get) => ({
  layout: migrate(draft ?? (seed as Layout)),
  mode: 'intro',
  hovered: null,
  openContent: null,
  showDirectory: false,
  teleport: null,

  selected: null,
  selection: [],
  editView: 'top',
  snap: true,
  past: [],
  future: [],
  dirty: !!draft,
  saveStatus: draft ? 'Restored unsaved changes from before the reload. Press Save to keep them.' : '',

  setMode: (mode) => set({ mode, hovered: mode === 'play' ? get().hovered : null }),
  setHovered: (hovered) => {
    if (get().hovered !== hovered) set({ hovered })
  },
  open: (openContent) => set({ openContent, mode: 'panel', hovered: null }),
  closePanel: () => set({ openContent: null }),
  setDirectory: (showDirectory) => set({ showDirectory }),
  requestTeleport: (teleport) => set({ teleport }),
  clearTeleport: () => set({ teleport: null }),

  select: (selected) => set({ selected, selection: selected ? [selected] : [] }),
  selectMany: (ids, add = false) => {
    const selection = add ? [...new Set([...get().selection, ...ids])] : [...new Set(ids)]
    set({ selection, selected: selection.length ? selection[selection.length - 1] : null })
  },
  toggleSelect: (id) => {
    const cur = get().selection
    const selection = cur.includes(id) ? cur.filter((i) => i !== id) : [...cur, id]
    set({ selection, selected: selection.length ? selection[selection.length - 1] : null })
  },
  setEditView: (editView) => set({ editView, selected: null, selection: [] }),
  toggleSnap: () => set({ snap: !get().snap }),
  checkpoint: () => {
    const { layout, past } = get()
    set({ past: [...past.slice(-HISTORY), layout], future: [] })
  },
  update: (fn, checkpoint = false) => {
    if (checkpoint) get().checkpoint()
    set({ layout: fn(get().layout), dirty: true })
  },
  updateItem: (id, patch, checkpoint = false) => {
    const apply = (i: AnyItem) => (i.id !== id ? i : typeof patch === 'function' ? patch(i) : { ...i, ...patch })
    get().update(
      (L) => ({
        ...L,
        items: L.items.some((i) => i.id === id) ? (L.items.map(apply) as FloorItem[]) : L.items,
        wallItems: L.wallItems.some((i) => i.id === id) ? (L.wallItems.map(apply) as WallItem[]) : L.wallItems,
      }),
      checkpoint,
    )
  },
  undo: () => {
    const { past, layout, future } = get()
    if (!past.length) return
    set({ layout: past[past.length - 1], past: past.slice(0, -1), future: [layout, ...future], dirty: true })
  },
  redo: () => {
    const { past, layout, future } = get()
    if (!future.length) return
    set({ layout: future[0], future: future.slice(1), past: [...past, layout], dirty: true })
  },
  markSaved: (saveStatus) => {
    if (import.meta.env.DEV) localStorage.removeItem(DRAFT_KEY)
    set({ dirty: false, saveStatus })
  },
}))

if (import.meta.env.DEV && typeof localStorage !== 'undefined') {
  // Autosave: every editor change is written to src/data/layout.json about a
  // second after the last edit (and immediately when the page is closed or
  // reloaded). The localStorage draft is the backstop if the dev server is down.
  let timer: ReturnType<typeof setTimeout> | null = null
  const writeDraft = (layout: Layout) => {
    try {
      localStorage.setItem(DRAFT_KEY, JSON.stringify({ at: Date.now(), layout }))
    } catch {
      /* storage full: the file save below still runs */
    }
  }
  const saveNow = async () => {
    timer = null
    const st = useStore.getState()
    if (!st.dirty) return
    const layout = st.layout
    try {
      const res = await fetch('/__layout', { method: 'POST', body: JSON.stringify(layout) })
      const json = await res.json()
      if (!json.ok) throw new Error(json.error)
      // only mark clean if nothing changed while the request was in flight
      if (useStore.getState().layout === layout) st.markSaved(`Autosaved ${new Date().toLocaleTimeString()}`)
    } catch (err) {
      useStore.setState({ saveStatus: `Autosave failed (kept locally, will retry): ${String(err)}` })
      timer = setTimeout(saveNow, 5000)
    }
  }
  const schedule = () => {
    if (timer) clearTimeout(timer)
    timer = setTimeout(saveNow, 800)
  }
  useStore.subscribe((s, prev) => {
    if (s.layout === prev.layout || !s.dirty) return
    writeDraft(s.layout)
    schedule()
  })
  // closing / reloading the tab: flush whatever is pending
  addEventListener('pagehide', () => {
    const st = useStore.getState()
    if (st.dirty) navigator.sendBeacon('/__layout', JSON.stringify(st.layout))
  })
  // a draft restored after a reload gets written to disk straight away
  if (draft) schedule()
}

// Saving the layout file from the editor must not hot-reload the app and
// throw away editor state, so the JSON's HMR update is accepted and ignored here.
if (import.meta.hot) import.meta.hot.accept('./data/layout.json', () => {})

// Handy for poking at state from the browser console during development.
if (import.meta.env.DEV) (window as unknown as { __store: typeof useStore }).__store = useStore

export const isTouch =
  typeof window !== 'undefined' && window.matchMedia?.('(pointer: coarse)').matches === true
