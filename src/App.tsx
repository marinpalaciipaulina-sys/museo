import {
  lazy,
  Suspense,
  useCallback,
  useEffect,
  useRef,
  useState,
  type PointerEvent as ReactPointerEvent,
} from 'react'
import type { MovementState, PlayerState } from './Scene'
import { moments, reasons, type Moment } from './moments'
import MemoryDialog from './MemoryDialog'

type DoorTransition = { phase: 'covering' | 'holding' | 'revealing'; destination: string }

const World = lazy(() => import('./Scene'))

const PORTAL_COVER_MS = 480
const PORTAL_HOLD_END_MS = 3100
const PORTAL_END_MS = 3900

function App() {
  const [started, setStarted] = useState(false)
  const [stage, setStage] = useState(0)
  const [selectedMoment, setSelectedMoment] = useState<Moment>(moments[0])
  const [selectedReason, setSelectedReason] = useState<number | null>(null)
  const [visitedReasons, setVisitedReasons] = useState<Set<number>>(() => new Set())
  const [finalShown, setFinalShown] = useState(false)
  const [celebrating, setCelebrating] = useState(false)
  const [showPhoto, setShowPhoto] = useState(false)
  const [bearLine, setBearLine] = useState<string | null>(null)
  const [editingReasons, setEditingReasons] = useState(false)
  const [musicPlaying, setMusicPlaying] = useState(false)
  const [doorTransition, setDoorTransition] = useState<DoorTransition | null>(null)
  const [gardenReady, setGardenReady] = useState(false)
  const markGardenReady = useCallback(() => setGardenReady(true), [])
  const transitionTimers = useRef<number[]>([])
  const crossing = useRef(false)
  const audioRef = useRef<HTMLAudioElement>(null)
  const movement = useRef<MovementState>({
    forward: false,
    backward: false,
    left: false,
    right: false,
  })
  const player = useRef<PlayerState>({ x: 0, z: 2, yaw: Math.PI })
  const [editableReasons, setEditableReasons] = useState<string[]>(() => {
    try {
      const saved: unknown = JSON.parse(localStorage.getItem('museo-jose-razones') ?? 'null')
      return Array.isArray(saved) &&
        saved.length === reasons.length &&
        saved.every((reason) => typeof reason === 'string')
        ? saved
        : reasons
    } catch {
      return reasons
    }
  })
  const garden = started && stage === 4

  const resetPlayer = () => {
    movement.current = { forward: false, backward: false, left: false, right: false }
    player.current = { x: 0, z: 2, yaw: Math.PI }
    setVisitedReasons(new Set())
    setFinalShown(false)
    setCelebrating(false)
    setGardenReady(false)
  }
  const clearTransitionTimers = () => {
    transitionTimers.current.forEach((timer) => window.clearTimeout(timer))
    transitionTimers.current = []
  }
  const playMusic = () => {
    const audio = audioRef.current
    if (!audio) return
    audio.volume = 0.27
    void audio
      .play()
      .then(() => setMusicPlaying(true))
      .catch(() => setMusicPlaying(false))
  }
  const toggleMusic = () => {
    const audio = audioRef.current
    if (!audio) return
    if (audio.paused) playMusic()
    else {
      audio.pause()
      setMusicPlaying(false)
    }
  }
  const begin = () => {
    clearTransitionTimers()
    crossing.current = false
    setDoorTransition(null)
    resetPlayer()
    setStage(0)
    setSelectedMoment(moments[0])
    setStarted(true)
    setShowPhoto(false)
    setBearLine(null)
    playMusic()
  }
  const moveTo = (next: 0 | 4) => {
    movement.current = { forward: false, backward: false, left: false, right: false }
    player.current = { x: 0, z: 2, yaw: Math.PI }
    setCelebrating(false)
    if (next === 4) setGardenReady(false)
    setStage(next)
    setSelectedMoment(moments[0])
    setSelectedReason(null)
    setShowPhoto(false)
    setBearLine(null)
  }
  const crossPortal = (next: 0 | 4) => {
    if (crossing.current || doorTransition || next === stage) return
    crossing.current = true
    const destination = next === 4 ? 'EL JARDÍN DEL CASTILLO' : 'EL MUSEO DEL CASTILLO'
    movement.current = { forward: false, backward: false, left: false, right: false }
    setDoorTransition({ phase: 'covering', destination })
    clearTransitionTimers()
    transitionTimers.current = [
      window.setTimeout(() => {
        moveTo(next)
        setDoorTransition({ phase: 'holding', destination })
      }, PORTAL_COVER_MS),
      window.setTimeout(() => {
        setDoorTransition({ phase: 'revealing', destination })
      }, PORTAL_HOLD_END_MS),
      window.setTimeout(() => {
        setDoorTransition(null)
        crossing.current = false
      }, PORTAL_END_MS),
    ]
  }
  const restart = () => {
    clearTransitionTimers()
    crossing.current = false
    setDoorTransition(null)
    resetPlayer()
    setStarted(false)
    setStage(0)
    setShowPhoto(false)
    setBearLine(null)
    const audio = audioRef.current
    if (audio) {
      audio.pause()
      audio.currentTime = 0
    }
    setMusicPlaying(false)
  }
  const chooseMoment = (moment: Moment) => {
    setSelectedMoment(moment)
    const side = moments.findIndex((item) => item.image === moment.image) % 2 === 0 ? -1 : 1
    player.current.yaw = (side * Math.PI) / 2
  }
  const openMoment = (moment: Moment) => {
    chooseMoment(moment)
    movement.current = { forward: false, backward: false, left: false, right: false }
    setBearLine(null)
    setShowPhoto(true)
  }
  const closePhoto = () => {
    setShowPhoto(false)
    setBearLine(selectedMoment.bearLine ?? 'Qué bonito es guardar este recuerdo contigo.')
  }
  const updateReason = (index: number, value: string) =>
    setEditableReasons((current) => {
      const next = current.map((reason, i) => (i === index ? value : reason))
      try {
        localStorage.setItem('museo-jose-razones', JSON.stringify(next))
      } catch {
        /* optional storage */
      }
      return next
    })

  const chooseReason = (index: number) => {
    if (celebrating) return
    setSelectedReason(index)
    setVisitedReasons((current) => new Set(current).add(index))
  }

  const replayFinal = () => {
    movement.current = { forward: false, backward: false, left: false, right: false }
    player.current.x = 0
    player.current.z = -13.5
    setSelectedReason(null)
    setCelebrating(true)
  }

  useEffect(() => {
    if (!garden || visitedReasons.size !== reasons.length || finalShown || selectedReason !== null)
      return
    const timer = window.setTimeout(() => {
      movement.current = { forward: false, backward: false, left: false, right: false }
      player.current.x = 0
      player.current.z = -13.5
      setSelectedReason(null)
      setFinalShown(true)
      setCelebrating(true)
    }, 850)
    return () => window.clearTimeout(timer)
  }, [garden, visitedReasons, finalShown, selectedReason])

  useEffect(() => {
    if (!bearLine) return
    const timer = window.setTimeout(() => setBearLine(null), 16000)
    return () => window.clearTimeout(timer)
  }, [bearLine])

  useEffect(() => () => clearTransitionTimers(), [])

  useEffect(() => {
    const keyFor = (code: string): keyof MovementState | null => {
      if (code === 'KeyW' || code === 'ArrowUp') return 'forward'
      if (code === 'KeyS' || code === 'ArrowDown') return 'backward'
      if (code === 'KeyA' || code === 'ArrowLeft') return 'left'
      if (code === 'KeyD' || code === 'ArrowRight') return 'right'
      return null
    }
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        if (showPhoto) closePhoto()
        else setBearLine(null)
        setEditingReasons(false)
      }
      if (
        !started ||
        showPhoto ||
        editingReasons ||
        doorTransition ||
        (event.repeat && event.code === 'Enter')
      )
        return
      if (
        event.target instanceof HTMLElement &&
        (event.target.isContentEditable || ['INPUT', 'TEXTAREA'].includes(event.target.tagName))
      )
        return
      const key = keyFor(event.code)
      if (key) {
        event.preventDefault()
        movement.current[key] = true
      }
      if (!garden && event.code === 'Enter') openMoment(selectedMoment)
    }
    const onKeyUp = (event: KeyboardEvent) => {
      const key = keyFor(event.code)
      if (key) {
        event.preventDefault()
        movement.current[key] = false
      }
    }
    const clear = () => {
      movement.current = { forward: false, backward: false, left: false, right: false }
    }
    window.addEventListener('keydown', onKeyDown)
    window.addEventListener('keyup', onKeyUp)
    window.addEventListener('blur', clear)
    return () => {
      window.removeEventListener('keydown', onKeyDown)
      window.removeEventListener('keyup', onKeyUp)
      window.removeEventListener('blur', clear)
    }
  }, [started, showPhoto, editingReasons, garden, selectedMoment, doorTransition])

  const hold = (key: keyof MovementState) => ({
    onPointerDown: (event: ReactPointerEvent<HTMLButtonElement>) => {
      event.preventDefault()
      event.currentTarget.setPointerCapture(event.pointerId)
      movement.current[key] = true
    },
    onPointerUp: () => {
      movement.current[key] = false
    },
    onPointerCancel: () => {
      movement.current[key] = false
    },
    onLostPointerCapture: () => {
      movement.current[key] = false
    },
  })

  const movementPad = (
    <div className="move-pad" aria-label="Mover al oso">
      <button className="move-key move-up" aria-label="Caminar hacia adelante" {...hold('forward')}>
        ↑
      </button>
      <button
        className="move-key move-left"
        aria-label="Caminar hacia la izquierda"
        {...hold('left')}
      >
        ←
      </button>
      <button className="move-key move-down" aria-label="Caminar hacia atrás" {...hold('backward')}>
        ↓
      </button>
      <button
        className="move-key move-right"
        aria-label="Caminar hacia la derecha"
        {...hold('right')}
      >
        →
      </button>
    </div>
  )

  return (
    <main
      className={`museum-app ${started ? 'is-tour' : 'is-intro'} ${showPhoto ? 'has-modal' : ''}`}
    >
      <audio
        ref={audioRef}
        loop
        preload="none"
        onPlay={() => setMusicPlaying(true)}
        onPause={() => setMusicPlaying(false)}
      >
        <source src="/audio/chopin-nocturno-op9-no2.mp3" type="audio/mpeg" />
        <source src="/audio/chopin-nocturno-op9-no2.ogg" type="audio/ogg" />
      </audio>
      <div className="scene-shell">
        <Suspense
          fallback={
            <div className="scene-loading" role="status">
              Preparando el castillo…
            </div>
          }
        >
          <World
            room={stage}
            started={started}
            garden={garden}
            moments={moments}
            selectedReason={selectedReason}
            visitedReasons={visitedReasons}
            locked={showPhoto || editingReasons || doorTransition !== null || celebrating}
            celebrating={celebrating}
            movement={movement}
            player={player}
            onExit={() => crossPortal(4)}
            onGardenExit={() => crossPortal(0)}
            onOpenMoment={openMoment}
            onReason={chooseReason}
            onGardenReady={markGardenReady}
            onBearInteract={() =>
              setBearLine((current) =>
                current ? null : 'Soy Jose, tu osito polar. ¿Qué recuerdo miramos ahora?',
              )
            }
          />
        </Suspense>
      </div>
      {doorTransition && (
        <div className={`door-transition is-${doorTransition.phase}`} aria-live="polite">
          <span>EL RECORRIDO CONTINÚA</span>
          <strong>{doorTransition.destination}</strong>
        </div>
      )}
      {garden && !gardenReady && (
        <div className="garden-loading" role="status" aria-live="polite">
          <span aria-hidden="true">✦</span>
          <strong>El jardín está floreciendo</strong>
          <p>Un instante, Jose…</p>
        </div>
      )}
      <header className="topbar">
        <button
          className={`wordmark ${started ? 'wordmark-playing' : ''}`}
          onClick={restart}
          aria-label="Volver a la portada"
        >
          <span className="wordmark-icon">✦</span>
          {!started && (
            <span>
              MI <em>OSITO</em>
            </span>
          )}
        </button>
        {started && (
          <span className="topbar-chapter">
            {celebrating
              ? 'FINAL · 14/14'
              : garden
                ? `JARDÍN · ${visitedReasons.size}/14`
                : 'GALERÍA · 13 RECUERDOS'}
          </span>
        )}
        <div className="topbar-right">
          {started && (
            <button
              className="music-toggle"
              type="button"
              onClick={toggleMusic}
              aria-label={
                musicPlaying ? 'Pausar música instrumental' : 'Reproducir música instrumental'
              }
              aria-pressed={musicPlaying}
            >
              ♫ <span>{musicPlaying ? 'PAUSAR MÚSICA' : 'ACTIVAR MÚSICA'}</span>
            </button>
          )}
          <span className="names">
            PAULINA <span>✦</span> JOSE
          </span>
        </div>
      </header>

      {!started ? (
        <section className="intro-layer">
          <div className="intro-copy">
            <div className="kicker">UNA VISITA PRIVADA PARA JOSE</div>
            <h1>
              El museo de
              <br />
              <i>nosotros.</i>
            </h1>
            <p className="intro-description">
              Jose, guardé nuestra historia en este castillo. Cada cuadro tiene un recuerdo nuestro
              y, tras la puerta, catorce girasoles te esperan en el jardín.
            </p>
            <div className="intro-steps" aria-label="Cómo recorrer el museo">
              <div className="intro-step">
                <span>01</span>
                <strong>Camina</strong>
                <p>Mueve a Jose con WASD, las flechas o los controles táctiles.</p>
              </div>
              <div className="intro-step">
                <span>02</span>
                <strong>Descubre</strong>
                <p>Toca un cuadro para abrir su foto y su cita romántica.</p>
              </div>
              <div className="intro-step">
                <span>03</span>
                <strong>Abre</strong>
                <p>
                  Recorre los 13 cuadros y cruza la puerta del fondo para entrar al jardín. El arco
                  te trae de vuelta.
                </p>
              </div>
            </div>
            <button className="primary-button" onClick={begin}>
              Entrar al castillo <span>✦</span>
            </button>
            <span className="intro-count">13 obras · 14 girasoles · una historia</span>
          </div>
          <div className="cover-art">
            <div className="cover-mat">
              <img
                src="/fotos/thumbs/3.webp"
                srcSet="/fotos/thumbs/3.webp 512w, /fotos/alta/3.webp 1024w"
                sizes="(max-width: 600px) 68vw, 410px"
                alt="Primer recuerdo del álbum de Paulina y Jose"
              />
            </div>
            <div className="cover-caption">NUESTRO PRIMER RECUERDO</div>
          </div>
        </section>
      ) : !garden ? (
        <>
          <div className="scene-vignette" aria-hidden="true" />
          {movementPad}
          <nav className="journey-controls" aria-label="Controles del recorrido">
            <button onClick={restart}>← Portada</button>
          </nav>
        </>
      ) : (
        <section className="garden-layer">
          {selectedReason !== null && !celebrating && (
            <div className="garden-reason" role="status" aria-live="polite">
              <div className="reason-label-row">
                <span>RAZÓN {selectedReason + 1} DE 14</span>
                <button onClick={() => setSelectedReason(null)} aria-label="Cerrar razón">
                  ×
                </button>
              </div>
              <p>{editableReasons[selectedReason]}</p>
              {visitedReasons.size === reasons.length && (
                <button className="reason-finale" onClick={() => setSelectedReason(null)}>
                  Descubrir la sorpresa final ♡
                </button>
              )}
            </div>
          )}
          {celebrating && (
            <>
              <div className="finale-aura" aria-hidden="true" />
              <div className="heart-burst" aria-hidden="true">
                {Array.from({ length: 14 }, (_, i) => (
                  <span
                    key={i}
                    style={{
                      left: `${43 + (i % 7) * 2.3}%`,
                      fontSize: `${20 + (i % 4) * 5}px`,
                      color: i % 3 === 0 ? '#ffe4b6' : i % 3 === 1 ? '#f19aaa' : '#e76c8e',
                      animationDelay: `${(i % 8) * 0.15 + Math.floor(i / 8) * 0.3}s`,
                      ['--drift' as string]: `${((i * 47) % 280) - 140}px`,
                    }}
                  >
                    ♥
                  </span>
                ))}
              </div>
              <div className="finale-message" role="status" aria-live="polite">
                <span>14 RAZONES · UNA SOLA ELECCIÓN</span>
                <h2>Siempre te elegiría, mi angelito.</h2>
                <p>
                  Si pudiera volver al primer día, caminaría otra vez cada sala para llegar a ti.
                  Feliz aniversario, mi osito polar. Te amo. ♡
                </p>
                <button onClick={() => setCelebrating(false)}>Seguir explorando ↗</button>
              </div>
            </>
          )}
          {!celebrating && (
            <>
              <nav className="journey-controls" aria-label="Opciones del jardín">
                <button onClick={() => crossPortal(0)}>← Galería</button>
                {finalShown && <button onClick={replayFinal}>♥ Ver final</button>}
              </nav>
              {movementPad}
            </>
          )}
        </section>
      )}

      {started && bearLine && !showPhoto && (
        <div
          className="bear-bubble-stage"
          role="status"
          aria-live="polite"
          style={{ left: `calc(50% + ${Math.round(Math.sin(player.current.yaw) * 45)}px)` }}
        >
          <div className="bear-bubble">
            <span>JOSE</span>
            <p>{bearLine}</p>
            <i className="bear-bubble-tail" />
          </div>
        </div>
      )}

      {showPhoto && started && !garden && (
        <MemoryDialog moment={selectedMoment} onClose={closePhoto} />
      )}
      {editingReasons && (
        <div
          className="editor-backdrop"
          role="dialog"
          aria-modal="true"
          aria-label="Editar las 14 razones"
        >
          <section className="reason-editor">
            <div className="editor-head">
              <h2>Las catorce razones</h2>
              <button onClick={() => setEditingReasons(false)} aria-label="Cerrar">
                ×
              </button>
            </div>
            <div className="reason-fields">
              {editableReasons.map((reason, i) => (
                <label key={i}>
                  <span>{String(i + 1).padStart(2, '0')}</span>
                  <textarea
                    value={reason}
                    maxLength={180}
                    rows={2}
                    onChange={(event) => updateReason(i, event.target.value)}
                  />
                </label>
              ))}
            </div>
            <div className="editor-foot">
              <span>Se guardan en este dispositivo.</span>
              <button onClick={() => setEditingReasons(false)}>Listo</button>
            </div>
          </section>
        </div>
      )}
      <footer className="site-footer">
        <a href="https://mint.gg/free-3d-models/polar-bear" target="_blank" rel="noreferrer">
          OSO POLAR 3D · MINT · CC0
        </a>
        <span>HECHO CON AMOR PARA JOSE ♡</span>
      </footer>
    </main>
  )
}

export default App
