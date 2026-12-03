import { useLayoutEffect, useRef, useState } from 'react'
import { useStore } from '../store'
import { entries, entryList, type Entry } from '../content'
import { goToItem, goToSection, itemForContent } from '../nav'
import { DEG, roleOf, worldXZ } from '../layout'
import { kindDef } from '../models/catalog'
import { enterPlay } from '../controls'
import { playerPose } from '../scene/registry'
import { SITE } from '../data/site'
import type { Layout, PlacedBase } from '../types'

/**
 * "Map & list": a floor plan of the whole shop on the left (section names and
 * a pin for every project and experience: hover for its name, click to walk
 * there) and the plain list on the right.
 */
export function Directory() {
  const show = useStore((s) => s.showDirectory)
  const L = useStore((s) => s.layout)
  const mode = useStore((s) => s.mode)
  const [hot, setHot] = useState<string | null>(null)
  if (!show) return null

  const close = () => {
    useStore.getState().setDirectory(false)
    if (mode !== 'intro') enterPlay()
  }
  const openEntry = (slug: string) => {
    useStore.getState().setDirectory(false)
    useStore.getState().open(slug)
  }

  // bench/floor tools, plus wall-hung tools that describe a skill (pegboard hand tools only have a name)
  const tools = [...L.items, ...L.wallItems].filter((i) => {
    const g = kindDef(i.kind).group
    return roleOf(i) === 'info' && (g === 'Tools' || (g === 'Hanging' && !!i.description))
  })
  const software = L.wallItems.filter((i) => roleOf(i) === 'link')
  const seen = new Set<string>()
  const uniqueSoftware = software.filter((s) => {
    const k = s.title ?? s.url ?? s.id
    if (seen.has(k)) return false
    seen.add(k)
    return true
  })

  const section = (title: string, list: Entry[], tone = '') =>
    list.length > 0 && (
      <div className="dir-sec">
        <h3>{title}</h3>
        <ul className="dir-list">
          {list.map((e) => {
            const item = itemForContent(e.slug)
            return (
              <li key={e.slug} onMouseEnter={() => item && setHot(item.id)} onMouseLeave={() => setHot(null)}>
                <button className="dir-open" onClick={() => openEntry(e.slug)}>
                  <span className="dir-title">{e.title}</span>
                  <span className="dir-meta">{[e.role, e.date].filter(Boolean).join(' · ')}</span>
                </button>
                {item && (
                  <button className={`dir-go ${tone}`} onClick={() => goToItem(item.id)} aria-label={`Walk to ${e.title}`} title="Walk there">
                    ⤳
                  </button>
                )}
              </li>
            )
          })}
        </ul>
      </div>
    )

  return (
    <div className="overlay" onClick={close}>
      <section className="card directory" aria-labelledby="dir-title" onClick={(e) => e.stopPropagation()}>
        <header className="dir-head">
          <h2 id="dir-title">Map & list</h2>
          <div className="dir-jump">
            <span>Walk to</span>
            <button className="btn btn-small" onClick={() => goToSection('projects')}>
              Projects
            </button>
            <button className="btn btn-small" onClick={() => goToSection('experiences')}>
              Experiences
            </button>
            <button className="btn btn-small" onClick={() => goToSection('tools')}>
              Tools
            </button>
          </div>
          <button className="close" onClick={close} aria-label="Close">
            ✕
          </button>
        </header>

        <div className="dir-body">
          <MapPanel L={L} hot={hot} setHot={setHot} showYou={mode !== 'intro'} />

          <div className="dir-side">
            {section('Projects', entryList('projects'))}
            {section('Experiences', entryList('experiences'), 'exp')}
            {section('Education', entryList('education'), 'edu')}
            <div className="dir-sec">
              <h3>Tools & skills</h3>
              <ul className="dir-chips">
                {tools.map((t) => (
                  <li key={t.id} onMouseEnter={() => setHot(t.id)} onMouseLeave={() => setHot(null)}>
                    <button className="chip" onClick={() => goToItem(t.id)} title={t.description}>
                      {t.title ?? kindDef(t.kind).label}
                    </button>
                  </li>
                ))}
              </ul>
            </div>
            {uniqueSoftware.length > 0 && (
              <div className="dir-sec">
                <h3>Software</h3>
                <ul className="dir-chips">
                  {uniqueSoftware.map((s) => (
                    <li key={s.id} onMouseEnter={() => setHot(s.id)} onMouseLeave={() => setHot(null)}>
                      <a className="chip chip-logo" href={s.url} target="_blank" rel="noopener">
                        {s.image && <img src={s.image} alt="" />}
                        {s.title ?? s.label}
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            )}
            <nav className="site-links" aria-label="Elsewhere">
              {SITE.links.map((l) => (
                <a key={l.url} href={l.url} target={l.url.startsWith('http') ? '_blank' : undefined} rel="noopener">
                  {l.label}
                </a>
              ))}
            </nav>
          </div>
        </div>
      </section>
    </div>
  )
}

/** Map pins: only things that open a project or experience write-up. */
const PIN = {
  projects: { fill: '#f3b92f', label: 'Project' },
  experiences: { fill: '#3b7dd8', label: 'Experience' },
} as const
type PinSection = keyof typeof PIN

/** A map pin whose tip sits on (0, 0); head radius 0.62 m. */
const PIN_PATH = 'M0 0 C-0.22 -0.42 -0.62 -0.78 -0.62 -1.33 A0.62 0.62 0 1 1 0.62 -1.33 C0.62 -0.78 0.22 -0.42 0 0 Z'

function PinIcon({ fill }: { fill: string }) {
  return (
    <svg viewBox="-0.8 -2.1 1.6 2.25" width="11" height="16" aria-hidden="true">
      <path d={PIN_PATH} fill={fill} stroke="#1f2630" strokeWidth={0.16} />
      <circle cy={-1.33} r={0.24} fill="#fff" />
    </svg>
  )
}

/** Smallest floor footprint (m²) drawn on the map; chairs, stools and stands are left off. */
const MIN_FOOTPRINT = 0.6

function MapPanel({ L, hot, setHot, showYou }: { L: Layout; hot: string | null; setHot: (id: string | null) => void; showYou: boolean }) {
  const b = L.building
  const d = L.dividers
  // section names sit outside the walls (Projects + Tools above, Experiences below), sized to fit their area
  const areas = [
    { name: 'PROJECTS', x: b.x0, w: d.x - b.x0, top: true, fill: '#a67a12' },
    { name: 'TOOLS', x: d.x, w: b.x1 - d.x, top: true, fill: '#5b6470' },
    { name: 'EXPERIENCES', x: b.x0, w: d.x - b.x0, top: false, fill: '#2a5c9e' },
  ]
  const fs = Math.min(1.3, ...areas.map((a) => (a.w - 0.6) / (a.name.length * 0.8)))
  const band = fs + 0.9
  const pad = 0.9
  const vx = b.x0 - pad
  const vz = b.z0 - band
  const vw = b.x1 - b.x0 + pad * 2
  const vh = b.z1 - b.z0 + band * 2
  const all: PlacedBase[] = [...L.items, ...L.wallItems]
  const pins = all
    .flatMap((i) => {
      const e = i.content ? entries[i.content] : undefined
      if (!e || e.hidden || !(e.section in PIN)) return []
      const [x, z] = worldXZ(i, L)
      return [{ i, x, z, sec: e.section as PinSection, title: e.title }]
    })
    // southern pins drawn last so they overlap the ones behind them
    .sort((a, c) => a.z - c.z)
  const pinOf = (id: string | null) => pins.find((p) => p.i.id === id)
  const hotPin = pinOf(hot)
  // a tool / software chip hovered in the list gets a temporary marker
  const hotOther = !hotPin && hot ? all.find((i) => i.id === hot) : undefined
  const hotOtherXZ = hotOther ? worldXZ(hotOther, L) : undefined
  // place the tooltip over the pin's on-screen position (the svg letterboxes inside the frame)
  const frame = useRef<HTMLDivElement>(null)
  const [tip, setTip] = useState<{ left: number; top: number } | null>(null)
  useLayoutEffect(() => {
    const f = frame.current
    const el = hot && f ? f.querySelector(`[data-id="${CSS.escape(hot)}"]`) : null
    if (!f || !el) return setTip(null)
    const fr = f.getBoundingClientRect()
    const r = el.getBoundingClientRect()
    setTip({ left: r.left + r.width / 2 - fr.left, top: r.top - fr.top })
  }, [hot])
  const doors = (L.doors ?? [0.25, 0.75]).map((t) => b.z0 + (b.z1 - b.z0) * t)


  return (
    <div className="map">
      <div className="map-frame" ref={frame} style={{ ['--map-ar' as string]: `${vw} / ${vh}` }}>
        <svg viewBox={`${vx} ${vz} ${vw} ${vh}`} role="img" aria-label="Floor plan of the shop">
          {/* floor + sections */}
          <rect x={b.x0} y={b.z0} width={b.x1 - b.x0} height={b.z1 - b.z0} fill="#ebe4d4" />
          <rect x={b.x0} y={b.z0} width={d.x - b.x0} height={d.z - b.z0} fill="#f7ebcb" />
          <rect x={b.x0} y={d.z} width={d.x - b.x0} height={b.z1 - d.z} fill="#dde9f3" />
          <rect x={d.x} y={b.z0} width={b.x1 - d.x} height={b.z1 - b.z0} fill="#e9ebe4" />
          {/* footprints of the big things (benches, vehicles, cabinets) */}
          {L.items.map((i) => {
            const def = kindDef(i.kind)
            const s = i.scale ?? 1
            const w = def.size[0] * s
            const dd = def.size[2] * s
            if (w * dd < MIN_FOOTPRINT || (i.y ?? def.y ?? 0) > 0.5) return null
            const [x, z] = worldXZ(i, L)
            const [cx, cz] = def.center ?? [0, 0]
            return (
              <rect
                key={i.id}
                x={cx * s - w / 2}
                y={cz * s - dd / 2}
                width={w}
                height={dd}
                rx={0.14}
                fill="#000"
                opacity={def.group === 'Vehicles' ? 0.14 : 0.09}
                transform={`translate(${x} ${z}) rotate(${-(i.rot ?? 0)})`}
              />
            )
          })}
          {/* dividers */}
          <line x1={d.x} y1={b.z0} x2={d.x} y2={b.z1} stroke="#f3b92f" strokeWidth={0.28} />
          <line x1={b.x0} y1={d.z} x2={d.x} y2={d.z} stroke="#f3b92f" strokeWidth={0.28} />
          {/* walls + doors */}
          <rect x={b.x0} y={b.z0} width={b.x1 - b.x0} height={b.z1 - b.z0} fill="none" stroke="#1f2630" strokeWidth={0.4} />
          {doors.map((z) => (
            <g key={z}>
              <line x1={b.x0} y1={z - 2.7} x2={b.x0} y2={z + 2.7} stroke="#ebe4d4" strokeWidth={0.45} />
              <line x1={b.x0 - 0.45} y1={z - 2.7} x2={b.x0 - 0.45} y2={z + 2.7} stroke="#1f2630" strokeWidth={0.16} strokeDasharray="0.5 0.35" />
            </g>
          ))}
          {/* section names */}
          {areas.map((a) => (
            <text key={a.name} className="map-sec" x={a.x + 0.25} y={a.top ? b.z0 - 0.5 : b.z1 + 0.45 + fs * 0.78} fontSize={fs} fill={a.fill}>
              {a.name}
            </text>
          ))}
          {/* list hover on a tool / sticker */}
          {hotOther && hotOtherXZ && (
            <circle data-id={hotOther.id} className="map-ping" cx={hotOtherXZ[0]} cy={hotOtherXZ[1]} r={0.55} fill="#fff" stroke="#1f2630" strokeWidth={0.16} />
          )}
          {/* pins */}
          {pins.map((p) => {
            const on = hot === p.i.id
            return (
              <g
                key={p.i.id}
                data-id={p.i.id}
                className="map-pin"
                transform={`translate(${p.x} ${p.z}) scale(${on ? 1.3 : 1})`}
                onMouseEnter={() => setHot(p.i.id)}
                onMouseLeave={() => setHot(null)}
                onFocus={() => setHot(p.i.id)}
                onBlur={() => setHot(null)}
                onClick={() => goToItem(p.i.id)}
                onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && goToItem(p.i.id)}
                tabIndex={0}
                role="button"
                aria-label={`Walk to ${p.title}`}
              >
                <ellipse rx={0.34} ry={0.13} fill="#1f2630" opacity={0.28} />
                <path d={PIN_PATH} fill={PIN[p.sec].fill} stroke="#1f2630" strokeWidth={0.13} />
                <circle cy={-1.33} r={0.23} fill="#fff" />
              </g>
            )
          })}
          {/* you are here */}
          {showYou && (
            <g transform={`translate(${playerPose.x} ${playerPose.z}) rotate(${-playerPose.yaw / DEG})`}>
              <circle r={0.6} fill="#e4573d" stroke="#1f2630" strokeWidth={0.15} />
              <path d="M0 -1.55 L0.52 -0.5 L-0.52 -0.5 Z" fill="#1f2630" />
            </g>
          )}
        </svg>
        {tip && (hotPin || hotOther) && (
          <div className="map-tip" style={tip}>
            {hotPin ? (
              <>
                <strong>{hotPin.title}</strong>
                <em>{PIN[hotPin.sec].label} · click to walk there</em>
              </>
            ) : (
              hotOther && <strong>{hotOther.title ?? kindDef(hotOther.kind).label}</strong>
            )}
          </div>
        )}
      </div>
      <ul className="map-legend">
        <li>
          <PinIcon fill={PIN.projects.fill} /> Project
        </li>
        <li>
          <PinIcon fill={PIN.experiences.fill} /> Experience
        </li>
        {showYou && (
          <li>
            <i /> You
          </li>
        )}
      </ul>
    </div>
  )
}
