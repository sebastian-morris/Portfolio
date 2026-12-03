import { lazy, Suspense } from 'react'
import { Scene } from './scene/Scene'
import { useStore, isTouch } from './store'
import { useGlobalInput } from './controls'
import { Intro, Paused, Hud } from './ui/Overlays'
import { Panel } from './ui/Panel'
import { Directory } from './ui/Directory'
import { TouchControls } from './ui/Touch'

// Dev-only layout editor + hotkeys; compiled out of production builds.
const DevTools = import.meta.env.DEV ? lazy(() => import('./editor/DevTools')) : null
const Viewer = import.meta.env.DEV ? lazy(() => import('./editor/Viewer')) : null
const viewerMode = import.meta.env.DEV && new URLSearchParams(location.search).has('viewer')

export default function App() {
  if (viewerMode && Viewer)
    return (
      <Suspense fallback={null}>
        <Viewer />
      </Suspense>
    )
  return <Game />
}

function Game() {
  useGlobalInput()
  const mode = useStore((s) => s.mode)
  const showDirectory = useStore((s) => s.showDirectory)

  return (
    <>
      <Scene />
      {mode === 'play' && <Hud />}
      {mode === 'play' && isTouch && <TouchControls />}
      {mode === 'intro' && !showDirectory && <Intro />}
      {mode === 'paused' && !showDirectory && !isTouch && <Paused />}
      {mode === 'paused' && !showDirectory && isTouch && <TouchResume />}
      {mode === 'panel' && <Panel />}
      <Directory />
      {DevTools && (
        <Suspense fallback={null}>
          <DevTools />
        </Suspense>
      )}
    </>
  )
}

/** On touch there is no pointer lock, so "paused" is just a tap-to-continue. */
function TouchResume() {
  return (
    <button className="overlay overlay-light resume-tap" onClick={() => useStore.getState().setMode('play')}>
      <span className="card paused">Tap to keep exploring</span>
    </button>
  )
}
