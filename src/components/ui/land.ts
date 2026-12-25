/* Terreno das divisas: colinas com capim, desenhadas uma vez em SVG. */

export const W = 1440
export const H = 400

/** Valor fixo entre 0 e 1 para cada número: o capim nasce sempre igual. */
const noise = (n: number) => {
  const v = Math.sin(n * 127.1) * 43758.5453
  return v - Math.floor(v)
}

/** Uma colina: a crista em ondas largas e o capim de pé sobre ela. */
export function ridge(base: number, wave: number, phase: number, blades: number, tall: number) {
  const top = (x: number) => base - Math.sin((x / W) * Math.PI * 1.5 + phase) * wave - Math.sin((x / W) * Math.PI * 4 + phase * 2) * wave * 0.16
  const crest = Array.from({ length: 61 }, (_, i) => {
    const x = (i / 60) * W
    return `${x} ${top(x).toFixed(1)}`
  })
  const land = `M0 ${H}L${crest.join('L')}L${W} ${H}Z`
  const grass = Array.from({ length: blades }, (_, i) => {
    const x = ((i + noise(i + phase * 10)) / blades) * W
    const h = tall * (0.45 + noise(i * 3 + 7) * 0.75)
    const lean = (noise(i * 5 + 1) - 0.4) * h * 0.7
    const y = top(x) + 2
    return `M${(x - 1.3).toFixed(1)} ${y.toFixed(1)}L${(x + lean).toFixed(1)} ${(y - h).toFixed(1)}L${(x + 1.3).toFixed(1)} ${y.toFixed(1)}`
  }).join('')
  return land + grass
}

