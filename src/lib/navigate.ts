import type Lenis from 'lenis'
import { H, W, ridge } from '@/components/ui/land'

/* ============================================================
   NAVEGAÇÃO — um só caminho para todo link interno.

   Menu, botão do topo e estacas do campo passam por aqui, então todos
   param no mesmo lugar, escrevem o endereço da seção na barra (dá para
   copiar o link e usar "voltar") e levam junto o foco do teclado.

   O destino é a borda da seção, sem desconto da barra fixa: ela se
   esconde ao descer, e o respiro do topo de cada seção é maior que ela.
   ============================================================ */

const prefersReduced = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches

/** O foco vai para a seção: o próximo Tab continua de onde a página parou.
 *  Um quadro depois, porque o menu do celular ainda está soltando a página. */
function moveFocus(target: HTMLElement) {
  requestAnimationFrame(() => {
    if (!target.hasAttribute('tabindex')) target.setAttribute('tabindex', '-1')
    target.focus({ preventScroll: true })
  })
}

/* ---- Cortina de terra ----
   Para longe (mais de duas telas), a colina da seção de destino sobe e cobre
   a tela, a página salta por baixo e a colina desce já no lugar. Sem isso a
   rolagem atravessaria a página inteira, disparando cada entrada no caminho. */
const FAR_SCREENS = 2
const RISE_MS = 340
const FALL_MS = 460
let hill: string | undefined
let drop: (() => void) | null = null

function curtain(color: string, jump: () => void) {
  drop?.()
  hill ??= ridge(90, 34, 0.4, 260, 14)
  const el = document.createElement('div')
  el.className = 'soil'
  el.setAttribute('aria-hidden', 'true')
  el.style.color = color
  el.innerHTML = `<svg viewBox="0 0 ${W} ${H}" preserveAspectRatio="none"><path d="${hill}" fill="currentColor"/></svg>`
  document.body.append(el)

  let landed = false
  const land = () => {
    if (!landed) jump()
    landed = true
  }
  /* Quem mexe na página durante a cortina quer o controle de volta. */
  const events = ['wheel', 'touchstart', 'keydown'] as const
  const end = () => {
    land()
    events.forEach((name) => window.removeEventListener(name, end))
    el.remove()
    if (drop === end) drop = null
  }
  drop = end
  events.forEach((name) => window.addEventListener(name, end, { passive: true }))

  const up = el.animate([{ transform: 'translateY(100%)' }, { transform: 'none' }], { duration: RISE_MS, easing: 'cubic-bezier(0.33, 1, 0.68, 1)', fill: 'both' })
  up.onfinish = () => {
    if (drop !== end) return
    land()
    const down = el.animate([{ transform: 'none' }, { transform: 'translateY(100%)' }], { duration: FALL_MS, delay: 60, easing: 'cubic-bezier(0.76, 0, 0.24, 1)', fill: 'both' })
    down.onfinish = end
  }
}

/** `href` é '#' (topo) ou '#secao'. Devolve false se o destino não existe. */
export function navigate(href: string, lenis?: Lenis): boolean {
  const top = href === '#'
  const target = document.querySelector<HTMLElement>(top ? '#hero' : href)
  if (!target) return false

  const { pathname, search, hash } = window.location
  const url = pathname + search + (top ? '' : href)
  if (hash !== (top ? '' : href)) window.history.pushState(null, '', url)

  /* O foco vai já, sem esperar a rolagem: se ela for interrompida, o
     teclado mesmo assim está no lugar certo. */
  moveFocus(target)
  if (!lenis) {
    target.scrollIntoView()
    return true
  }
  const go = (immediate: boolean) => lenis.scrollTo(top ? 0 : target, { immediate, force: true })
  const distance = Math.abs(top ? window.scrollY : target.getBoundingClientRect().top)
  if (prefersReduced()) go(true)
  else if (distance > window.innerHeight * FAR_SCREENS) curtain(getComputedStyle(target).getPropertyValue('--bg-canvas'), () => go(true))
  else go(false)
  return true
}

/** Clique com tecla modificadora abre em outra aba: é do navegador. */
export const opensElsewhere = (e: { metaKey: boolean; ctrlKey: boolean; shiftKey: boolean; altKey: boolean }) =>
  e.metaKey || e.ctrlKey || e.shiftKey || e.altKey
