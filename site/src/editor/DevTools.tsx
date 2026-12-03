import { useEffect, useMemo, useState } from 'react'
import { useStore } from '../store'
import { CATALOG, kindDef, type Group } from '../models/catalog'
import { entries } from '../content'
import { cornerPos, DEG, findItem, isWallItem, placeAt, round, uid, WALL_INSET, worldXZ } from '../layout'
import { playerPose } from '../scene/registry'
import { enterPlay } from '../controls'
import type { EditView, FloorItem, Layout, WallId, WallItem } from '../types'
import { duplicateSelected, normDeg, nudgeSelected, removeSelected, rotateSelected, SPAWN_ID } from './ops'
import './editor.css'

type AnyItem = FloorItem | WallItem

async function saveLayout() {
  const st = useStore.getState()
  try {
    const res = await fetch('/__layout', { method: 'POST', body: JSON.stringify(st.layout) })
    const json = await res.json()
    if (!json.ok) throw new Error(json.error)
    st.markSaved(`Saved ${new Date().toLocaleTimeString()}`)
  } catch (err) {
    useStore.setState({ saveStatus: `Save failed: ${String(err)}` })
  }
}

function setSpawnFromPlayer() {
  useStore.getState().update(
    (L) => ({ ...L, spawn: { x: round(playerPose.x, 0.05), z: round(playerPose.z, 0.05), yaw: normDeg(playerPose.yaw / DEG) } }),
    true,
  )
  useStore.setState({ saveStatus: 'Spawn set to your current position (unsaved)' })
}

function enterEditor() {
  if (document.pointerLockElement) document.exitPointerLock()
  const st = useStore.getState()
  st.closePanel()
  st.setDirectory(false)
  st.setMode('edit')
}

function exitEditor(fromSpawn: boolean) {
  const st = useStore.getState()
  st.select(null)
  if (fromSpawn) {
    const s = st.layout.spawn
    st.requestTeleport({ x: s.x, z: s.z, yaw: s.yaw * DEG })
  }
  st.setMode('paused')
  enterPlay()
}

/** Where new items land: the centre of whatever the editor camera is looking at. */
function viewCentre(L: Layout, view: EditView): { x: number; z: number; y: number; wall: WallId } {
  const cam = (window as unknown as { __editorCam?: { position: { x: number; y: number; z: number } } }).__editorCam
  const b = L.building
  const p = cam?.position ?? { x: (b.x0 + b.x1) / 2, y: 3, z: (b.z0 + b.z1) / 2 }
  if (view === 'top') return { x: p.x, z: p.z, y: 0, wall: 'N' }
  return { x: p.x, z: p.z, y: Math.max(0.5, p.y), wall: view }
}

function addItem(kind: string) {
  const st = useStore.getState()
  const L = st.layout
  const def = kindDef(kind)
  const view = st.editView
  const c = viewCentre(L, view)
  const id = uid(kind)
  const base = {
    id,
    kind,
    anchor: 'NW' as const,
    offset: [0, 0] as [number, number],
    title: def.group === 'Tools' || def.group === 'Hanging' ? def.label : undefined,
    description: def.group === 'Tools' ? 'Describe this skill' : undefined,
    label: def.wall && def.group !== 'Hanging' ? def.label : undefined,
  }
  if (def.wall) {
    const wall: WallId = view === 'top' ? 'N' : view
    const item = placeAt({ ...base, wall, y: view === 'top' ? 2.4 : round(c.y, 0.1) } as WallItem, c.x, c.z, L)
    st.update((L) => ({ ...L, wallItems: [...L.wallItems, item] }), true)
    if (view === 'top') st.setEditView('N')
  } else {
    const item = placeAt({ ...base, y: def.y } as FloorItem, round(c.x, 0.25), round(c.z, 0.25), L)
    st.update((L) => ({ ...L, items: [...L.items, item] }), true)
  }
  st.select(id)
}

// ---------------------------------------------------------------------------

export default function DevTools() {
  const mode = useStore((s) => s.mode)

  // global dev hotkeys: ` toggles the editor, P sets spawn while walking
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.target as HTMLElement)?.closest?.('input, textarea, select')) return
      const st = useStore.getState()
      if (e.code === 'Backquote' || e.code === 'F2') {
        e.preventDefault()
        if (st.mode === 'edit') exitEditor(false)
        else enterEditor()
        return
      }
      if (st.mode === 'play' && e.code === 'KeyP') setSpawnFromPlayer()
      if (st.mode !== 'edit') return

      const ctrl = e.ctrlKey || e.metaKey
      const fine = e.shiftKey
      if (ctrl && e.code === 'KeyS') {
        e.preventDefault()
        saveLayout()
      } else if (ctrl && e.code === 'KeyZ') {
        e.preventDefault()
        if (e.shiftKey) st.redo()
        else st.undo()
      } else if (ctrl && e.code === 'KeyY') {
        e.preventDefault()
        st.redo()
      } else if (ctrl && e.code === 'KeyD') {
        e.preventDefault()
        duplicateSelected()
      } else if (e.code === 'Delete' || e.code === 'Backspace') {
        removeSelected()
      } else if (e.code === 'KeyQ') {
        rotateSelected(fine ? 1 : 15, !fine)
      } else if (e.code === 'KeyE') {
        rotateSelected(fine ? -1 : -15, !fine)
      } else if (e.code === 'KeyG') {
        st.toggleSnap()
      } else if (e.code === 'Escape') {
        st.select(null)
      } else if (e.code.startsWith('Arrow')) {
        e.preventDefault()
        const step = fine ? 1 : 0.1
        const d = { ArrowLeft: [-step, 0], ArrowRight: [step, 0], ArrowUp: [0, step], ArrowDown: [0, -step] }[e.code]!
        nudgeSelected(d[0], d[1])
      } else if (/^Digit[1-5]$/.test(e.code)) {
        st.setEditView((['top', 'N', 'E', 'S', 'W'] as EditView[])[Number(e.code.slice(5)) - 1])
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  // warn before losing unsaved layout edits
  useEffect(() => {
    const onUnload = (e: BeforeUnloadEvent) => {
      if (useStore.getState().dirty) e.preventDefault()
    }
    window.addEventListener('beforeunload', onUnload)
    return () => window.removeEventListener('beforeunload', onUnload)
  }, [])

  if (mode === 'edit') return <EditorUI />
  if (mode === 'paused' || mode === 'intro')
    return (
      <div className="dev-pill">
        <span>DEV</span>
        <button onClick={enterEditor}>Edit layout ( ` )</button>
        {mode === 'paused' && <button onClick={setSpawnFromPlayer}>Set spawn here (P)</button>}
      </div>
    )
  return null
}

function EditorUI() {
  const view = useStore((s) => s.editView)
  const snap = useStore((s) => s.snap)
  const dirty = useStore((s) => s.dirty)
  const status = useStore((s) => s.saveStatus)
  const canUndo = useStore((s) => s.past.length > 0)
  const canRedo = useStore((s) => s.future.length > 0)
  const st = useStore.getState()

  return (
    <div className="ed">
      <div className="ed-bar">
        <strong className="ed-brand">Layout editor</strong>
        <div className="ed-seg" role="tablist" aria-label="View">
          {(['top', 'N', 'E', 'S', 'W'] as EditView[]).map((v, i) => (
            <button key={v} className={view === v ? 'on' : ''} onClick={() => st.setEditView(v)} title={`Key ${i + 1}`}>
              {v === 'top' ? 'Top' : `${v} wall`}
            </button>
          ))}
        </div>
        <button className={snap ? 'on' : ''} onClick={st.toggleSnap} title="G · hold Alt while dragging to bypass">
          Snap {snap ? 'on' : 'off'}
        </button>
        <button onClick={st.undo} disabled={!canUndo} title="Ctrl+Z">
          Undo
        </button>
        <button onClick={st.redo} disabled={!canRedo} title="Ctrl+Shift+Z">
          Redo
        </button>
        <button className={`ed-save ${dirty ? 'dirty' : ''}`} onClick={saveLayout} title="Ctrl+S → writes src/data/layout.json">
          {dirty ? 'Save layout •' : 'Saved'}
        </button>
        <span className="ed-status">{status}</span>
        <span className="ed-spacer" />
        <button onClick={() => exitEditor(false)} title="`">
          Walk here
        </button>
        <button className="ed-primary" onClick={() => exitEditor(true)}>
          Play from spawn
        </button>
      </div>
      <Palette />
      <Inspector />
      <div className="ed-help">
        Drag to move · Drag empty space to box-select (Shift adds) · Ctrl+wheel rotate 1° · Ctrl+Shift+wheel 15° · Q/E 15° (Shift 1°) · Arrows nudge · Ctrl+D duplicate · Del delete · Right-drag pan · Wheel zoom
      </div>
    </div>
  )
}

function Palette() {
  const groups = useMemo(() => {
    const g = new Map<Group, string[]>()
    for (const [k, d] of Object.entries(CATALOG)) g.set(d.group, [...(g.get(d.group) ?? []), k])
    return [...g.entries()]
  }, [])
  const [open, setOpen] = useState<Group | null>('Vehicles')
  return (
    <aside className="ed-panel ed-palette">
      <h3>Add</h3>
      {groups.map(([g, kinds]) => (
        <div key={g} className="ed-group">
          <button className="ed-group-h" onClick={() => setOpen(open === g ? null : g)} aria-expanded={open === g}>
            {g} <span>{kinds.length}</span>
          </button>
          {open === g && (
            <div className="ed-kinds">
              {kinds.map((k) => (
                <button key={k} onClick={() => addItem(k)}>
                  {CATALOG[k].label}
                </button>
              ))}
            </div>
          )}
        </div>
      ))}
    </aside>
  )
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="ed-field">
      <span>{label}</span>
      {children}
    </label>
  )
}

function Num({ value, step = 0.1, onChange }: { value: number; step?: number; onChange: (v: number) => void }) {
  const [text, setText] = useState(String(value))
  useEffect(() => setText(String(round(value, 0.01))), [value])
  return (
    <input
      type="number"
      step={step}
      value={text}
      onFocus={() => useStore.getState().checkpoint()}
      onChange={(e) => {
        setText(e.target.value)
        const v = parseFloat(e.target.value)
        if (Number.isFinite(v)) onChange(v)
      }}
    />
  )
}

function Txt({ value, placeholder, onChange }: { value?: string; placeholder?: string; onChange: (v: string | undefined) => void }) {
  return (
    <input
      type="text"
      value={value ?? ''}
      placeholder={placeholder}
      onFocus={() => useStore.getState().checkpoint()}
      onChange={(e) => onChange(e.target.value === '' ? undefined : e.target.value)}
    />
  )
}

function Inspector() {
  const selected = useStore((s) => s.selected)
  const item = useStore((s) => (s.selected ? findItem(s.layout, s.selected) : undefined))
  const L = useStore((s) => s.layout)
  const update = useStore((s) => s.update)
  const updateItem = useStore((s) => s.updateItem)
  const count = useStore((s) => s.selection.length)

  if (count > 1) {
    return (
      <aside className="ed-panel ed-inspector">
        <h3>{count} items selected</h3>
        <p className="ed-note">
          Drag any of them to move the group. Ctrl+wheel (or Q/E) swings the whole group around its centre. Shift-click
          adds or removes one item; click empty space to clear.
        </p>
        <div className="ed-row">
          <button onClick={duplicateSelected}>Duplicate all</button>
          <button className="ed-danger" onClick={removeSelected}>
            Delete all
          </button>
        </div>
      </aside>
    )
  }

  if (selected === SPAWN_ID) {
    const sp = L.spawn
    const set = (p: Partial<Layout['spawn']>) => update((L) => ({ ...L, spawn: { ...L.spawn, ...p } }))
    return (
      <aside className="ed-panel ed-inspector">
        <h3>Spawn point</h3>
        <p className="ed-note">Where visitors appear, and which way they face. Drag the green marker or use Q/E.</p>
        <Field label="X">
          <Num value={sp.x} onChange={(x) => set({ x })} />
        </Field>
        <Field label="Z">
          <Num value={sp.z} onChange={(z) => set({ z })} />
        </Field>
        <Field label="Facing °">
          <Num value={sp.yaw} step={1} onChange={(yaw) => set({ yaw })} />
        </Field>
        <div className="ed-row">
          {[
            ['N', 0],
            ['E', -90],
            ['S', 180],
            ['W', 90],
          ].map(([l, y]) => (
            <button key={l} onClick={() => update((L) => ({ ...L, spawn: { ...L.spawn, yaw: y as number } }), true)}>
              Face {l}
            </button>
          ))}
        </div>
      </aside>
    )
  }

  if (!item) return <BuildingInspector />

  const def = kindDef(item.kind)
  const wall = isWallItem(item)
  const set = (p: Partial<AnyItem>) => updateItem(item.id, p)
  const [ax, az] = cornerPos(item.anchor, L)
  const [wx, wz] = worldXZ(item, L)

  return (
    <aside className="ed-panel ed-inspector">
      <h3>{item.title ?? def.label}</h3>
      <p className="ed-note">
        Pinned to the <b>{item.anchor}</b> corner ({round(ax)}, {round(az)}), offset {round(item.offset[0])}, {round(item.offset[1])} m.
        World {round(wx)}, {round(wz)}.
      </p>
      <Field label="Model">
        <select
          value={item.kind}
          onChange={(e) => updateItem(item.id, { kind: e.target.value }, true)}
        >
          {Object.entries(CATALOG)
            .filter(([, d]) => !!d.wall === wall)
            .map(([k, d]) => (
              <option key={k} value={k}>
                {d.group} · {d.label}
              </option>
            ))}
        </select>
      </Field>
      {wall && (
        <Field label="Wall">
          <select
            value={(item as WallItem).wall}
            onChange={(e) => {
              const w = e.target.value as WallId
              const b = L.building
              const pos: Record<WallId, [number, number]> = {
                N: [(b.x0 + b.x1) / 2, b.z0],
                S: [(b.x0 + b.x1) / 2, b.z1],
                W: [b.x0, (b.z0 + b.z1) / 2],
                E: [b.x1, (b.z0 + b.z1) / 2],
              }
              updateItem(item.id, placeAt({ ...(item as WallItem), wall: w }, pos[w][0], pos[w][1], L), true)
              useStore.getState().setEditView(w)
              useStore.getState().select(item.id)
            }}
          >
            {(['N', 'E', 'S', 'W'] as WallId[]).map((w) => (
              <option key={w}>{w}</option>
            ))}
          </select>
        </Field>
      )}
      <Field label="Title">
        <Txt value={item.title} placeholder={def.label} onChange={(title) => set({ title })} />
      </Field>
      <Field label="Hover text">
        <Txt value={item.description} placeholder="what it is (tools)" onChange={(description) => set({ description })} />
      </Field>
      <Field label="Opens">
        <select value={item.content ?? ''} onChange={(e) => updateItem(item.id, { content: e.target.value || undefined }, true)}>
          <option value="">— nothing —</option>
          {Object.values(entries).map((en) => (
            <option key={en.slug} value={en.slug}>
              {en.section === 'projects' ? 'Project' : en.section === 'education' ? 'Education' : 'Experience'} · {en.title}
            </option>
          ))}
        </select>
      </Field>
      <Field label="Link URL">
        <Txt value={item.url} placeholder="https://…" onChange={(url) => set({ url })} />
      </Field>
      {(wall || item.label) && (
        <Field label="Label">
          <Txt value={item.label} onChange={(label) => set({ label })} />
        </Field>
      )}
      {wall && (
        <Field label="Image">
          <Txt value={item.image} placeholder="/media/…/logo.png" onChange={(image) => set({ image })} />
        </Field>
      )}
      <Field label="Colour">
        <div className="ed-row">
          <input type="color" value={item.color ?? '#888888'} onFocus={() => useStore.getState().checkpoint()} onChange={(e) => set({ color: e.target.value })} />
          {item.color && <button onClick={() => updateItem(item.id, { color: undefined }, true)}>Default</button>}
        </div>
      </Field>
      <div className="ed-grid3">
        <Field label={wall ? 'Height' : 'Elevation'}>
          <Num value={item.y ?? def.y ?? (wall ? 2.4 : 0)} onChange={(y) => set({ y })} />
        </Field>
        <Field label={wall ? 'Spin °' : 'Rotation °'}>
          <Num value={item.rot ?? 0} step={1} onChange={(rot) => set({ rot })} />
        </Field>
        <Field label="Scale">
          <Num value={item.scale ?? 1} step={0.05} onChange={(scale) => set({ scale: Math.max(0.05, scale) })} />
        </Field>
      </div>
      {wall && (
        <Field label="Out from wall (m) — pegboards / tool walls ≈ 0.5">
          <Num value={(item as WallItem).inset ?? WALL_INSET} step={0.01} onChange={(inset) => set({ inset: Math.max(0, inset) })} />
        </Field>
      )}
      <div className="ed-row">
        <button onClick={duplicateSelected}>Duplicate</button>
        <button className="ed-danger" onClick={removeSelected}>
          Delete
        </button>
      </div>
      <p className="ed-id">id: {item.id}</p>
    </aside>
  )
}

function BuildingInspector() {
  const L = useStore((s) => s.layout)
  const update = useStore((s) => s.update)
  const b = L.building
  const setB = (p: Partial<Layout['building']>) => update((L) => ({ ...L, building: { ...L.building, ...p } }))
  const setD = (p: Partial<Layout['dividers']>) => update((L) => ({ ...L, dividers: { ...L.dividers, ...p } }))
  return (
    <aside className="ed-panel ed-inspector">
      <h3>Building</h3>
      <p className="ed-note">
        {round(b.x1 - b.x0)} × {round(b.z1 - b.z0)} m. Drag the blue wall bars or orange divider tabs in the top view. Items stay pinned to
        their corner (Projects → NW, Experiences → SW, Tools → nearest east corner).
      </p>
      <div className="ed-grid2">
        <Field label="West x">
          <Num value={b.x0} onChange={(x0) => setB({ x0 })} />
        </Field>
        <Field label="East x">
          <Num value={b.x1} onChange={(x1) => setB({ x1 })} />
        </Field>
        <Field label="North z">
          <Num value={b.z0} onChange={(z0) => setB({ z0 })} />
        </Field>
        <Field label="South z">
          <Num value={b.z1} onChange={(z1) => setB({ z1 })} />
        </Field>
        <Field label="Divider x">
          <Num value={L.dividers.x} onChange={(x) => setD({ x })} />
        </Field>
        <Field label="Divider z">
          <Num value={L.dividers.z} onChange={(z) => setD({ z })} />
        </Field>
        <Field label="Wall height">
          <Num value={b.height} onChange={(height) => setB({ height: Math.max(9, height) })} />
        </Field>
        <Field label="Cranes">
          <Num
            value={L.cranes.length}
            step={1}
            onChange={(n) => {
              const k = Math.max(0, Math.min(4, Math.round(n)))
              update((L) => ({ ...L, cranes: Array.from({ length: k }, (_, i) => L.cranes[i] ?? round((i + 0.5) / k, 0.01)) }))
            }}
          />
        </Field>
      </div>
      <button className="ed-wide" onClick={() => useStore.getState().select(SPAWN_ID)}>
        Edit spawn point
      </button>
    </aside>
  )
}
