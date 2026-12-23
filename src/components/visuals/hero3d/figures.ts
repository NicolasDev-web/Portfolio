/* Duas pessoas medindo o campo com uma trena. Caixa 60×120, pés em y=116.
   As mesmas formas servem ao SVG (sem 3D) e à textura da cena. */

export interface Figure {
  parts: { d: string; fill: string }[]
  /** Mão que segura a trena, na caixa da figura. */
  hand: [number, number]
}

const HAIR = '#062E18'
const SKIN = '#C98A5C'
const HAT = '#EBAD5B'
const SHIRT = '#FFF8E9'
const PANTS = '#0D502A'
const JACKET = '#1D734F'

export const FIGURE_BOX = { w: 60, h: 120, foot: 116 }

export const STANDING: Figure = {
  hand: [50, 56],
  parts: [
    { fill: PANTS, d: 'M17 60H39L41 86 43 114H35L30 78 25 114H16L18 86Z' },
    { fill: HAIR, d: 'M34 112H46Q48 116 44 116H34ZM15 112H26Q28 116 24 116H15Z' },
    { fill: SHIRT, d: 'M17 32Q18 25 26 24H32Q40 25 41 34L40 63H16Z' },
    { fill: '#E4D1AB', d: 'M31 30Q38 28 40 34L42 45 52 53 48 58 35 50Z' },
    { fill: SKIN, d: 'M48 53Q53 52 53 57T48 59ZM25 18H32V26H25ZM21 12Q21 4 29 4T37 12 29 21 21 12Z' },
    { fill: HAIR, d: 'M20 12Q20 6 24 5L25 17Q21 17 20 12Z' },
    { fill: HAT, d: 'M13 9Q28 3 45 9 44 12 29 11T13 9ZM20 8Q21-1 29-1T38 8Z' },
  ],
}

export const CROUCHING: Figure = {
  hand: [6, 92],
  parts: [
    { fill: PANTS, d: 'M24 82Q14 92 18 106L16 114H27L29 99 40 104 38 114H50L53 100Q54 86 44 80Z' },
    { fill: HAIR, d: 'M12 112H27V116H12Q10 114 12 112ZM36 112H51V116H35Q33 114 36 112Z' },
    { fill: JACKET, d: 'M22 64Q26 57 34 57 45 60 48 86 38 92 27 87 22 78 22 64Z' },
    { fill: '#17653F', d: 'M24 66Q30 62 32 69L21 84 9 93 6 88 16 79Z' },
    { fill: SKIN, d: 'M9 88Q4 87 3 91T9 95ZM15 48Q15 40 23 40T31 48 23 57 15 48ZM24 52H31V60H26Z' },
    { fill: HAIR, d: 'M32 48Q32 42 28 41L27 53Q31 53 32 48Z' },
    { fill: HAT, d: 'M7 47Q22 38 39 43 38 47 23 47T7 47ZM14 43Q14 34 22 34T32 41Z' },
  ],
}

/** Onde elas ficam: faixa e mês (só composição, não é dado). */
export const FIGURE_SPOTS = { standing: { lane: 0.395, month: 3.4 }, crouching: { lane: 0.53, month: 3.4 } }
/** Altura de uma pessoa em pé, em alturas de estaca. */
export const FIGURE_SCALE = 1.15
