import { useEffect, useState } from 'react'
import { dictation, summary, nextSession, carlUrl } from './demoContent.js'

// Réglages du rythme (en millisecondes)
const WORD_DELAY = 170 // entre deux mots de la dictée
const PAUSE_BEFORE_REPORT = 900 // entre la fin de la dictée et le compte rendu
const LINE_DELAY = 500 // entre deux lignes du compte rendu

const words = dictation.split(' ')
const totalLines = summary.length + 1 // 4 lignes de synthèse + la prochaine séance

function App() {
  // Où en est la démo : 'idle' (au repos), 'dictating' (dictée en cours),
  // 'writing' (compte rendu en cours) ou 'done' (terminée)
  const [phase, setPhase] = useState('idle')
  const [wordCount, setWordCount] = useState(0) // nombre de mots affichés
  const [lineCount, setLineCount] = useState(0) // nombre de lignes du compte rendu affichées

  const isRunning = phase === 'dictating' || phase === 'writing'

  function startDemo() {
    if (isRunning) return // on ignore les clics pendant la démo

    // Si la personne a demandé moins d'animations dans les réglages
    // de son appareil, on affiche tout le résultat d'un coup.
    const prefersReducedMotion = window.matchMedia(
      '(prefers-reduced-motion: reduce)',
    ).matches
    if (prefersReducedMotion) {
      setWordCount(words.length)
      setLineCount(totalLines)
      setPhase('done')
      return
    }

    setWordCount(0)
    setLineCount(0)
    setPhase('dictating')
  }

  // À chaque changement, on programme UN seul petit pas suivant.
  // La fonction de nettoyage annule ce pas si l'état change avant
  // ou si la page est fermée : jamais deux minuteurs en même temps.
  useEffect(() => {
    let timer

    if (phase === 'dictating') {
      if (wordCount < words.length) {
        timer = setTimeout(() => setWordCount(wordCount + 1), WORD_DELAY)
      } else {
        timer = setTimeout(() => setPhase('writing'), PAUSE_BEFORE_REPORT)
      }
    }

    if (phase === 'writing') {
      timer = setTimeout(() => {
        const next = lineCount + 1
        setLineCount(next)
        if (next === totalLines) setPhase('done')
      }, LINE_DELAY)
    }

    return () => clearTimeout(timer)
  }, [phase, wordCount, lineCount])

  let buttonLabel = 'Écouter la dictée'
  if (isRunning) buttonLabel = 'Dictée en cours…'
  if (phase === 'done') buttonLabel = 'Réécouter la dictée'

  // Message lu par les lecteurs d'écran à chaque changement d'étape.
  // On n'annonce pas chaque mot : ce serait épuisant à écouter.
  const statusMessages = {
    idle: '',
    dictating: 'Dictée en cours.',
    writing: 'Carl rédige le compte rendu.',
    done: 'Compte rendu prêt : synthèse et prochaine séance.',
  }

  return (
    <>
      <main>
        <section className="demo" aria-labelledby="demo-title">
          <h1 id="demo-title">Racontez votre séance. Voyez ce que Carl en fait.</h1>
          <p className="demo-note">Exemple fictif</p>

          {/* Invisible à l'écran, mais lu par les lecteurs d'écran.
              Il est toujours présent pour que les changements soient annoncés. */}
          <p className="visually-hidden" role="status">
            {statusMessages[phase]}
          </p>

          <div className="demo-columns">
            {/* Colonne gauche : ce que dit le praticien */}
            <div className="panel">
              <h2>La dictée</h2>
              <button
                type="button"
                onClick={startDemo}
                aria-disabled={isRunning}
              >
                {buttonLabel}
              </button>

              {phase === 'idle' ? (
                <p className="placeholder">
                  Appuyez sur « Écouter la dictée » pour lancer l'exemple.
                </p>
              ) : (
                <p className="dictation">{words.slice(0, wordCount).join(' ')}</p>
              )}
            </div>

            {/* Colonne droite : ce que Carl rédige */}
            <div className="panel">
              <h2>Le compte rendu</h2>

              {lineCount === 0 ? (
                <p className="placeholder">
                  {phase === 'writing'
                    ? 'Carl rédige le compte rendu…'
                    : 'Le compte rendu apparaîtra ici.'}
                </p>
              ) : (
                <>
                  <h3>Synthèse</h3>
                  <ul>
                    {summary.slice(0, lineCount).map((item) => (
                      <li key={item.label}>
                        <strong>{item.label} :</strong> {item.text}
                      </li>
                    ))}
                  </ul>

                  {lineCount > summary.length && (
                    <>
                      <h3>Prochaine séance</h3>
                      <p>{nextSession}</p>
                    </>
                  )}
                </>
              )}
            </div>
          </div>

          <a className="cta" href={carlUrl} target="_blank" rel="noopener noreferrer">
            Essayer avec ma propre séance
          </a>
        </section>
      </main>

      <footer>
        <p>Proposition de Camillia Mansouf, non affiliée à Carl</p>
      </footer>
    </>
  )
}

export default App
