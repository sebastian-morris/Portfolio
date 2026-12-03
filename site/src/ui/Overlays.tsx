import { useEffect, useState } from 'react'
import { useStore, isTouch } from '../store'
import { enterPlay } from '../controls'
import { SITE } from '../data/site'
import { findItem, roleOf, sectionAt } from '../layout'
import { playerPose } from '../scene/registry'
import type { SectionId } from '../types'

const SECTION_NAME: Record<SectionId, string> = { projects: 'Projects', experiences: 'Experiences', tools: 'Tools' }

function Keys({ k, children }: { k: string[]; children: string }) {
  return (
    <li>
      <span className="keys">
        {k.map((x) => (
          <kbd key={x}>{x}</kbd>
        ))}
      </span>
      {children}
    </li>
  )
}

export function Intro() {
  const setDirectory = useStore((s) => s.setDirectory)
  return (
    <div className="overlay">
      <section className="card intro" aria-labelledby="intro-title">
        <p className="eyebrow">{SITE.tagline}</p>
        <h1 id="intro-title">{SITE.name}</h1>
        <p className="lead">{SITE.intro}</p>
        <button className="btn btn-go" onClick={enterPlay} autoFocus>
          Enter the shop
        </button>
        {isTouch ? (
          <ul className="controls">
            <Keys k={['◎']}>Left thumb: move</Keys>
            <Keys k={['☝']}>Drag: look around</Keys>
            <Keys k={['⤒']}>Jump</Keys>
            <Keys k={['tap']}>Open what glows</Keys>
          </ul>
        ) : (
          <ul className="controls">
            <Keys k={['W', 'A', 'S', 'D']}>or arrows to move</Keys>
            <Keys k={['Mouse']}>Look around</Keys>
            <Keys k={['Space']}>Jump</Keys>
            <Keys k={['Shift']}>Run</Keys>
            <Keys k={['Click']}>Open what glows</Keys>
            <Keys k={['M']}>Map & list</Keys>
          </ul>
        )}
        <div className="intro-foot">
          <button className="link" onClick={() => setDirectory(true)}>
            Prefer a list? Browse everything →
          </button>
          <nav className="site-links" aria-label="Elsewhere">
            {SITE.links.map((l) => (
              <a key={l.url} href={l.url} target={l.url.startsWith('http') ? '_blank' : undefined} rel="noopener">
                {l.label}
              </a>
            ))}
          </nav>
        </div>
      </section>
    </div>
  )
}

export function Paused() {
  const setDirectory = useStore((s) => s.setDirectory)
  return (
    <div className="overlay overlay-light" onClick={enterPlay}>
      <section className="card paused" onClick={(e) => e.stopPropagation()}>
        <h2>Paused</h2>
        <div className="row">
          <button className="btn btn-go" onClick={enterPlay} autoFocus>
            Keep exploring
          </button>
          <button className="btn" onClick={() => setDirectory(true)}>
            Map & list
          </button>
        </div>
        <p className="hint">Click anywhere to jump back in.</p>
      </section>
    </div>
  )
}

/** Crosshair, current area, and a small hint while walking. */
export function Hud() {
  const target = useStore((s) => {
    const it = s.hovered ? findItem(s.layout, s.hovered) : undefined
    if (!it) return ''
    const r = roleOf(it)
    return r === 'exhibit' || r === 'link' ? 'open' : 'info'
  })
  const L = useStore((s) => s.layout)
  const [area, setArea] = useState<SectionId>('projects')

  useEffect(() => {
    const t = setInterval(() => setArea(sectionAt(playerPose.x, playerPose.z, useStore.getState().layout)), 300)
    return () => clearInterval(t)
  }, [L])

  return (
    <>
      <div className={`crosshair ${target ? `on-${target}` : ''}`} aria-hidden>
        <i className="ch-n" />
        <i className="ch-s" />
        <i className="ch-e" />
        <i className="ch-w" />
        <i className="ch-dot" />
      </div>
      <div className="area-chip">{SECTION_NAME[area]}</div>
      {!isTouch && <div className="hud-hint">M · map & list &nbsp;·&nbsp; Esc · pause</div>}
    </>
  )
}
