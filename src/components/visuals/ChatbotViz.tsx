import { useEffect, useRef, useState } from 'react'
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion'

interface ChatbotVizProps {
  reducedMotion?: boolean
  inView?: boolean
  lang?: 'pt' | 'en'
}

type Message = {
  id: number
  role: 'user' | 'bot'
  text: { pt: string; en: string }
  highlight?: boolean
  delay: number
}

const MESSAGES: Message[] = [
  { id: 1, role: 'user', text: { pt: 'Protocolo p/ diabetes tipo 2?', en: 'Protocol for type 2 diabetes?' }, delay: 0.3 },
  { id: 2, role: 'bot',  text: { pt: 'Lendo 4 protocolos clínicos…', en: 'Reading 4 clinical protocols…' }, delay: 1.0 },
  { id: 3, role: 'bot',  text: { pt: 'HbA1c alvo: < 7% · SBD 2024', en: 'HbA1c target: < 7% · SBD 2024' }, delay: 1.8, highlight: true },
  { id: 4, role: 'user', text: { pt: 'Resumo das diretrizes', en: 'Summarize the guidelines' }, delay: 2.8 },
  { id: 5, role: 'bot',  text: { pt: 'Resumo gerado ✓', en: 'Summary generated ✓' }, delay: 3.6 },
]

const TYPING_DELAY = 3.1   // typing indicator appears before msg 5
const LOOP_DELAY   = 4000  // ms after last message before restarting

/* Three bouncing dots for the typing indicator */
function TypingDots() {
  return (
    <div style={{ display: 'flex', gap: 4, alignItems: 'center', padding: '2px 0' }}>
      {[0, 1, 2].map(i => (
        <motion.span
          key={i}
          style={{
            display: 'block',
            width: 5,
            height: 5,
            borderRadius: '50%',
            backgroundColor: 'var(--muted-2)',
          }}
          animate={{ y: [0, -4, 0] }}
          transition={{
            duration: 0.6,
            repeat: Infinity,
            delay: i * 0.15,
            ease: 'easeInOut',
          }}
        />
      ))}
    </div>
  )
}

export function ChatbotViz({ reducedMotion = false, inView = false, lang = 'pt' }: ChatbotVizProps) {
  const systemReduceMotion = useReducedMotion()
  const shouldReduce = systemReduceMotion || reducedMotion

  // cycle key: increment to restart the whole sequence
  const [cycle, setCycle] = useState(0)
  const [visibleIds, setVisibleIds] = useState<number[]>([])
  const [showTyping, setShowTyping] = useState(false)
  const timeoutsRef = useRef<ReturnType<typeof setTimeout>[]>([])

  // Clear all pending timeouts
  const clearAll = () => {
    timeoutsRef.current.forEach(clearTimeout)
    timeoutsRef.current = []
  }

  // When not in view, reset
  useEffect(() => {
    if (!inView) {
      clearAll()
      setVisibleIds([])
      setShowTyping(false)
    }
  }, [inView])

  // Run animation sequence
  useEffect(() => {
    if (!inView || shouldReduce) return

    clearAll()
    setVisibleIds([])
    setShowTyping(false)

    // Schedule each message
    MESSAGES.forEach(msg => {
      const t = setTimeout(() => {
        setVisibleIds(prev => [...prev, msg.id])
      }, msg.delay * 1000)
      timeoutsRef.current.push(t)
    })

    // Typing indicator just before message 5
    const tTyping = setTimeout(() => setShowTyping(true), TYPING_DELAY * 1000)
    timeoutsRef.current.push(tTyping)

    // Hide typing indicator when message 5 arrives
    const tHideTyping = setTimeout(() => setShowTyping(false), MESSAGES[4].delay * 1000 - 50)
    timeoutsRef.current.push(tHideTyping)

    // Loop restart
    const lastDelay = MESSAGES[MESSAGES.length - 1].delay * 1000
    const tLoop = setTimeout(() => {
      setCycle(c => c + 1)
    }, lastDelay + LOOP_DELAY)
    timeoutsRef.current.push(tLoop)

    return clearAll
  }, [inView, shouldReduce, cycle])

  // In reduced-motion mode show all messages statically
  const displayedIds = shouldReduce ? MESSAGES.map(m => m.id) : visibleIds

  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        height: '100%',
        minHeight: 200,
        backgroundColor: 'var(--surface-2)',
        border: 'var(--border-base)',
        borderRadius: 'var(--radius)',
        overflow: 'hidden',
        fontFamily: 'var(--font-mono)',
      }}
    >
      {/* ── Header bar ────────────────────────────────────────────── */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: 'var(--space-3)',
          padding: '8px 14px',
          borderBottom: 'var(--border-base)',
          backgroundColor: 'var(--surface)',
          flexShrink: 0,
        }}
      >
        {/* Pontos de janela — hairlines de tinta, sem semáforo cromático */}
        <div style={{ display: 'flex', gap: 5 }} aria-hidden>
          {[0, 1, 2].map(i => (
            <span
              key={i}
              style={{
                display: 'block',
                width: 8,
                height: 8,
                borderRadius: '50%',
                backgroundColor: 'transparent',
                border: '1px solid var(--muted-2)',
                opacity: 0.7,
              }}
            />
          ))}
        </div>
        <span
          style={{
            fontFamily: 'var(--font-mono)',
            fontSize: 'var(--text-xs)',
            color: 'var(--muted)',
            letterSpacing: 'var(--tracking-wide)',
          }}
        >
          P.U.L.S.E.
        </span>
        {/* live indicator dot */}
        <motion.span
          style={{
            marginLeft: 'auto',
            display: 'block',
            width: 6,
            height: 6,
            borderRadius: '50%',
            backgroundColor: 'var(--positive)',
          }}
          animate={!shouldReduce ? { opacity: [1, 0.3, 1] } : undefined}
          transition={{ duration: 2, repeat: Infinity, ease: 'easeInOut' }}
        />
      </div>

      {/* ── Message list ──────────────────────────────────────────── */}
      <div
        /* Altura FIXA, do tamanho da conversa completa. Crescendo com o
           conteúdo, a lista esticava e encolhia o card a cada ciclo do
           loop — a página abaixo pulava ~70px e a navegação por âncora
           errava o alvo. E `hidden` em vez de `auto`: uma área rolável
           aqui dentro prenderia o dedo no meio da rolagem da página. */
        style={{
          flex: '0 0 224px',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'flex-end',
          gap: 'var(--space-2)',
          padding: 'var(--space-3)',
          overflow: 'hidden',
        }}
      >
        <AnimatePresence initial={false}>
          {MESSAGES.filter(m => displayedIds.includes(m.id)).map(msg => (
            <motion.div
              key={`${cycle}-${msg.id}`}
              initial={!shouldReduce ? { opacity: 0, y: 8, scale: 0.97 } : undefined}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
              style={{
                display: 'flex',
                justifyContent: msg.role === 'user' ? 'flex-end' : 'flex-start',
                alignItems: 'flex-end',
                gap: 6,
              }}
            >
              {/* Bot icon */}
              {msg.role === 'bot' && (
                <span style={{ fontSize: 12, lineHeight: 1, marginBottom: 2, opacity: 0.7 }}>⚡</span>
              )}

              <span
                style={{
                  display: 'inline-block',
                  padding: '6px 12px',
                  borderRadius:
                    msg.role === 'user'
                      ? '12px 12px 4px 12px'
                      : '12px 12px 12px 4px',
                  backgroundColor:
                    msg.role === 'user' ? 'var(--signal)' : 'var(--surface)',
                  /* --paper é o único token que inverte junto com --signal:
                     creme sobre bolha de tinta, tinta sobre bolha creme
                     dentro de .inverse. */
                  color:
                    msg.role === 'user' ? 'var(--paper)' : 'var(--ink)',
                  fontFamily: 'var(--font-mono)',
                  fontSize: 'var(--text-xs)',
                  lineHeight: 'var(--leading-snug)',
                  border: msg.role === 'bot' ? 'var(--border-base)' : 'none',
                  boxShadow: 'var(--shadow-sm)',
                  maxWidth: '78%',
                  wordBreak: 'break-word',
                }}
              >
                {msg.highlight ? (
                  <>
                    {lang === 'en' ? 'HbA1c target:' : 'HbA1c alvo:'}{' '}
                    {/* O destaque era verde; agora é peso + sublinhado. */}
                    <span style={{
                      fontWeight: 'var(--weight-bold)',
                      textDecoration: 'underline',
                      textUnderlineOffset: 3,
                      textDecorationThickness: 1,
                    }}>
                      {'< 7%'}
                    </span>
                    {' · SBD 2024'}
                  </>
                ) : (
                  msg.text[lang]
                )}
              </span>
            </motion.div>
          ))}

          {/* Typing indicator — shown between delay 3.1 s and message 5 */}
          {showTyping && !shouldReduce && (
            <motion.div
              key={`${cycle}-typing`}
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -4 }}
              transition={{ duration: 0.2 }}
              style={{
                display: 'flex',
                justifyContent: 'flex-start',
                alignItems: 'flex-end',
                gap: 6,
              }}
            >
              <span style={{ fontSize: 12, lineHeight: 1, marginBottom: 2, opacity: 0.7 }}>⚡</span>
              <span
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  padding: '8px 12px',
                  borderRadius: '12px 12px 12px 4px',
                  backgroundColor: 'var(--surface)',
                  border: 'var(--border-base)',
                  boxShadow: 'var(--shadow-sm)',
                }}
              >
                <TypingDots />
              </span>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* ── Input bar ─────────────────────────────────────────────── */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: 'var(--space-2)',
          padding: '8px 12px',
          borderTop: 'var(--border-base)',
          backgroundColor: 'var(--surface)',
          flexShrink: 0,
        }}
      >
        <div
          style={{
            flex: 1,
            height: 24,
            borderRadius: 'var(--radius-sm)',
            backgroundColor: 'var(--surface-2)',
            border: 'var(--border-base)',
          }}
        />
        <div
          style={{
            width: 24,
            height: 24,
            borderRadius: 'var(--radius-sm)',
            backgroundColor: 'var(--signal)',
            opacity: 0.8,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <svg width="10" height="10" viewBox="0 0 10 10" fill="none" aria-hidden>
            <path d="M1 5h8M5 1l4 4-4 4" stroke="var(--paper)" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
          </svg>
        </div>
      </div>
    </div>
  )
}
