import type { MouseEvent } from 'react'
import type { Moment } from './moments'
import { classicQuotes } from './quotes'

type MemoryDialogProps = {
  moment: Moment
  onClose: () => void
}

export default function MemoryDialog({ moment, onClose }: MemoryDialogProps) {
  const quote = classicQuotes[moment.image]
  const stopClick = (event: MouseEvent) => event.stopPropagation()

  return (
    <div
      className="photo-modal"
      role="dialog"
      aria-modal="true"
      aria-labelledby="memory-title"
      onClick={onClose}
    >
      <button
        className="modal-close"
        onClick={(event) => {
          event.stopPropagation()
          onClose()
        }}
        aria-label="Cerrar recuerdo y escuchar a Jose"
        autoFocus
      >
        ×
      </button>
      <div className="modal-image" onClick={stopClick}>
        <img src={`/fotos/${moment.image}.webp`} alt={`Página del álbum: ${moment.title}`} />
      </div>
      <div className="modal-copy" onClick={stopClick}>
        <span>{moment.date}</span>
        <h2 id="memory-title">{moment.title}</h2>
        <div className="modal-quote">
          <div className="quote-eyebrow">UNA FRASE PARA ESTE RECUERDO</div>
          <blockquote>{quote.text.replaceAll(' / ', '\n')}</blockquote>
          <cite>
            — {quote.author}, <i>{quote.work}</i>
          </cite>
          <a className="quote-source" href={quote.source} target="_blank" rel="noreferrer">
            Ver obra original ↗
          </a>
        </div>
        <small>Al cerrar, tu osito te dirá algo.</small>
      </div>
    </div>
  )
}
