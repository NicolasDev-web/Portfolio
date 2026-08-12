/**
 * Grain — a textura de papel do sistema. OBRIGATÓRIA.
 *
 * A referência editorial tem grão de papel visível. Reproduzi-lo é o que
 * impede a paleta acromática de ler como bege digital chapado — é textura
 * onde outros sistemas teriam saturação.
 *
 * Montado UMA vez, na raiz da aplicação (App.tsx).
 *
 * Nota de implementação: o ruído vem de um background data-URI com
 * feTurbulence, não de `filter: url(#id)`. O feTurbulence é um gerador —
 * usar os dois mecanismos empilha ruído sobre ruído. Ver .grain em global.css.
 *
 * Grain é textura, não movimento: permanece ligado sob prefers-reduced-motion.
 */
export function Grain() {
  return <div className="grain" aria-hidden="true" />
}
