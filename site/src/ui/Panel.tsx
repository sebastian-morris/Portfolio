import { useEffect, useRef, useState } from 'react'
import { useStore } from '../store'
import { entries, type Media } from '../content'
import { enterPlay } from '../controls'

function MediaView({ m }: { m: Media }) {
  if (m.kind === 'video')
    return <video src={m.src} controls playsInline preload="metadata" aria-label={m.caption ?? 'Project video'} />
  return <img src={m.src} alt={m.caption ?? ''} loading="lazy" />
}

/** "Work order" card describing a project or experience. */
export function Panel() {
  const slug = useStore((s) => s.openContent)
  const entry = slug ? entries[slug] : undefined
  const [i, setI] = useState(0)
  const closeBtn = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    setI(0)
    closeBtn.current?.focus()
  }, [slug])

  if (!slug) return null

  const close = () => {
    useStore.getState().closePanel()
    useStore.getState().setMode('paused')
    enterPlay()
  }

  if (!entry)
    return (
      <div className="overlay" onClick={close}>
        <article className="card sheet" onClick={(e) => e.stopPropagation()}>
          <p>
            No write-up yet for <code>{slug}</code>. Add <code>src/content/projects/{slug}.md</code>.
          </p>
          <button className="btn" onClick={close} ref={closeBtn}>
            Back to the shop
          </button>
        </article>
      </div>
    )

  const media = entry.media
  const current = media[i]

  return (
    <div className="overlay" onClick={close}>
      <article className="card sheet" role="dialog" aria-modal="true" aria-labelledby="sheet-title" onClick={(e) => e.stopPropagation()}>
        <header className="sheet-head">
          <span className="tape">{entry.section === 'projects' ? 'Project' : entry.section === 'education' ? 'Education' : 'Experience'}</span>
          {entry.date && <span className="sheet-date">{entry.date}</span>}
          <button className="close" onClick={close} ref={closeBtn} aria-label="Close and go back to the shop">
            ✕
          </button>
        </header>
        <h2 id="sheet-title">{entry.title}</h2>
        {(entry.role || entry.subtitle) && (
          <p className="sheet-sub">
            {entry.role && <strong>{entry.role}</strong>}
            {entry.role && entry.subtitle && ' · '}
            {entry.subtitle}
          </p>
        )}
        {entry.summary && <p className="sheet-summary">{entry.summary}</p>}

        {current && (
          <figure className="gallery">
            <div className="gallery-main">
              <MediaView key={current.src} m={current} />
              {media.length > 1 && (
                <>
                  <button className="nav prev" onClick={() => setI((i - 1 + media.length) % media.length)} aria-label="Previous">
                    ‹
                  </button>
                  <button className="nav next" onClick={() => setI((i + 1) % media.length)} aria-label="Next">
                    ›
                  </button>
                </>
              )}
            </div>
            {current.caption && <figcaption>{current.caption}</figcaption>}
            {media.length > 1 && (
              <div className="thumbs" role="list">
                {media.map((m, k) => (
                  <button key={m.src} role="listitem" className={k === i ? 'on' : ''} onClick={() => setI(k)} aria-label={m.caption ?? `Media ${k + 1}`}>
                    {m.kind === 'video' ? <span className="thumb-video">▶</span> : <img src={m.src} alt="" loading="lazy" />}
                  </button>
                ))}
              </div>
            )}
          </figure>
        )}

        <div className="prose" dangerouslySetInnerHTML={{ __html: entry.html }} />

        {(entry.tags.length > 0 || entry.links.length > 0) && (
          <footer className="sheet-foot">
            <div className="tags">
              {entry.tags.map((t) => (
                <span key={t} className="tag">
                  {t}
                </span>
              ))}
            </div>
            <div className="links">
              {entry.links.map((l) => (
                <a key={l.url} className="btn btn-small" href={l.url} target="_blank" rel="noopener">
                  {l.label} ↗
                </a>
              ))}
            </div>
          </footer>
        )}
        <button className="btn btn-go back" onClick={close}>
          Back to the shop
        </button>
      </article>
    </div>
  )
}
