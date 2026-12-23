/* Separado do palco para poder ser usado sem baixar o three. */
let supported: boolean | null = null

/** Uma vez por visita: cria e solta um contexto de teste. */
export function webglSupported(): boolean {
  if (supported !== null) return supported
  try {
    const gl = document.createElement('canvas').getContext('webgl2', { failIfMajorPerformanceCaveat: true })
    supported = !!gl
    gl?.getExtension('WEBGL_lose_context')?.loseContext()
  } catch {
    supported = false
  }
  return supported
}
