/* Shaders do campo. As cores são somadas direto em sRGB, como no CSS,
   para o chão 3D casar com o fundo desenhado antes dele. */

const COMMON = /* glsl */ `
uniform float uD;
uniform float uSpread;
uniform vec4 uWord;
uniform vec2 uSun;
uniform sampler2D uMask;
uniform vec2 uMonths;
uniform float uFront;
uniform float uPhase;
uniform vec3 uOlive;
uniform vec3 uShadow;
uniform vec3 uGreen;
uniform vec3 uDeep;
uniform vec3 uMist;

float hash(vec2 p){ p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
float noise(vec2 p){
  vec2 i = floor(p), f = fract(p);
  f = f * f * (3. - 2. * f);
  return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), f.x), f.y);
}
float fbm(vec2 p){ return noise(p) * .55 + noise(p * 2.03 + 7.1) * .29 + noise(p * 4.1 + 3.7) * .16; }

/* Coordenada do desenho: px na crista, com a mesma escala nos dois
   sentidos, para o traço crescer junto com a perspectiva. */
vec2 grain(vec3 p){ return vec2(p.x * 100., log(uD / -p.z) * uSpread); }

/* Sombra das letras: do ponto do chão, volta pela luz até o plano da
   palavra e lê a máscara. Quanto mais longe, mais desfocada. */
float wordShadow(vec3 p){
  float t = p.z + uD;
  if (t <= 0.) return 0.;
  vec2 uv = vec2((p.x - uSun.x * t - uWord.x) / uWord.y, (p.y + uSun.y * t - uWord.z) / uWord.w);
  if (uv.y > 1.05 || uv.x < -.05 || uv.x > 1.05) return 0.;
  float far = clamp(uv.y, 0., 1.);
  vec2 r = vec2(uWord.w / uWord.y, 1.) * (.003 + .042 * far);
  float lod = far * 3.6;
  float s = textureLod(uMask, uv, lod).r * 2.;
  s += textureLod(uMask, uv + r * vec2(.9, .3), lod).r;
  s += textureLod(uMask, uv + r * vec2(-.9, -.3), lod).r;
  s += textureLod(uMask, uv + r * vec2(.35, -.9), lod).r;
  s += textureLod(uMask, uv + r * vec2(-.35, .9), lod).r;
  return s / 6. * mix(1., .5, far * far);
}

vec3 meadow(vec2 g, float s){
  float v = (s - 1.) / 1.5;
  float big = fbm(g * vec2(.0042, .017) + 3.);
  float small = fbm(g * vec2(.017, .05) + 11.);
  vec3 c = mix(uOlive, uGreen, smoothstep(.2, .8, big * .75 + v * .3));
  c = mix(c, uDeep, smoothstep(.42, .85, small) * .42 + clamp(v, 0., 1.) * .2);
  return c;
}

float wisps(vec2 g, float s){
  float v = smoothstep(uFront - .18, uFront + .28, s);
  float n = fbm(g * vec2(.0036, .011) + vec2(uPhase * .12, 0.));
  return v * smoothstep(.36, .74, n) * .6;
}
`

export const groundVertex = /* glsl */ `
varying vec3 vP;
void main(){ vP = position; gl_Position = projectionMatrix * viewMatrix * vec4(position, 1.); }
`

export const groundFragment = /* glsl */ `
${COMMON}
uniform vec4 uLanes;
varying vec3 vP;

/* Uma faixa cortada por mês, como gramado: a unidade do eixo do tempo. */
float stripe(vec3 p){
  float m = (-p.z - uMonths.x) / uMonths.y;
  float inside = smoothstep(-.6, .4, m) * (1. - smoothstep(16.8, 17.6, m));
  float w = fwidth(m) * 1.4 + .06;
  float f = fract(m * .5) * 2.;
  return (smoothstep(0., w, f) - smoothstep(1., 1. + w, f) - .5) * inside;
}

void main(){
  vec2 g = grain(vP);
  float s = uD / -vP.z;
  vec3 c = meadow(g, s);
  c += stripe(vP) * .034;

  /* Traço: três tamanhos de risco inclinado, como lápis de cor. */
  float lean = (noise(g * vec2(.011, .02)) - .5) * 26.;
  float a = noise(vec2((g.x + g.y * .2 + lean) * .4, g.y * .075));
  float b = noise(vec2((g.x - g.y * .16 + lean) * .92, g.y * .2 + 9.));
  float d = noise(vec2((g.x + g.y * .1) * 1.9, g.y * .5));
  c += (a - .5) * .085 + (b - .5) * .1 + (d - .5) * .07 * smoothstep(1.1, 2., s);

  float sh = wordShadow(vP);
  c = mix(c, c * uShadow, clamp(sh * (.86 + (b - .5) * .3), 0., 1.));

  /* Cal: as divisas das três faixas. */
  float mth = (-vP.z - uMonths.x) / uMonths.y;
  float run = smoothstep(-.1, 0., mth) * (1. - smoothstep(17., 17.1, mth));
  float px = 1e3;
  for (int i = 0; i < 4; i++) px = min(px, abs(vP.x - uLanes[i]) / fwidth(vP.x));
  c = mix(c, uMist, (1. - smoothstep(.5, 1.5, px)) * run * (.2 + .3 * a));

  /* Contraluz na crista e névoa rasa perto de quem olha. */
  c = mix(c, uMist, (1. - smoothstep(1., 1.09, s)) * .2 * (1. - sh));
  c = mix(c, uMist, wisps(g, s));
  gl_FragColor = vec4(c, 1.);
}
`

export const bladeVertex = /* glsl */ `
${COMMON}
attribute vec3 aBase;
attribute vec4 aRnd;
uniform vec3 uCursor;
uniform float uTall;
varying vec3 vC;
varying float vY;
void main(){
  vec2 g = grain(aBase);
  float s = uD / -aBase.z;
  float h = (.035 + .085 * aRnd.x * aRnd.x) * uTall;
  float y = position.y;
  /* Vento em ondas e um empurrão para fora de onde o cursor passa. */
  float bend = (aRnd.y - .5) * .9 + sin(uPhase * 2.2 + g.x * .018 + g.y * .03 + aRnd.z * 1.5) * .22;
  vec2 off = (g - uCursor.xy) * s;
  float near = exp(-dot(off, off * vec2(1., 2.4)) / 2600.) * uCursor.z;
  bend += sign(off.x) * near * 1.7;
  h *= 1. - near * .35;
  vec3 p = aBase;
  p.x += position.x * (.0075 + .006 * aRnd.w) + bend * h * y * y;
  p.y += h * y;
  float sh = wordShadow(aBase);
  vec3 c = meadow(g, s) + (aRnd.z - .5) * .1;
  c = mix(c, c * uShadow, sh * .9);
  vC = mix(c, uMist, wisps(g, s));
  vY = y * (1. - sh * .7) * (.5 + aRnd.w * .5);
  gl_Position = projectionMatrix * viewMatrix * vec4(p, 1.);
}
`

export const bladeFragment = /* glsl */ `
varying vec3 vC;
varying float vY;
void main(){ gl_FragColor = vec4(vC + vec3(.15, .15, .05) * vY * vY - .02 * (1. - vY), 1.); }
`

export const letterVertex = /* glsl */ `
varying vec3 vN;
varying vec3 vP;
void main(){ vN = normal; vec4 w = modelMatrix * vec4(position, 1.); vP = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }
`

export const letterFragment = /* glsl */ `
uniform vec3 uFace;
uniform vec3 uSide;
uniform vec3 uRim;
uniform vec2 uSpan;
varying vec3 vN;
varying vec3 vP;
float hash(vec2 p){ p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
float noise(vec2 p){
  vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f);
  return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), f.x), f.y);
}
void main(){
  float up = clamp((vP.y - uSpan.x) / uSpan.y, 0., 1.);
  vec3 n = normalize(vN);
  float front = smoothstep(.55, .95, n.z);
  /* Luz por trás: quina e lado voltados para cima e para a esquerda acendem. */
  float rim = clamp(n.y * .55 - n.x * .6, 0., 1.);
  vec3 side = mix(uSide, uRim, rim * .55);
  vec3 face = uFace * mix(.86, 1.02, smoothstep(0., .5, up));
  vec2 q = vP.xy * 100.;
  float g = noise(vec2((q.x + q.y * .3) * .5, q.y * .07)) * .6 + noise(vec2((q.x - q.y * .2) * 1.1, q.y * .3)) * .4;
  vec3 c = mix(side, face, front) + (g - .5) * .075;
  /* A base escurece onde encosta no capim. */
  c *= mix(.72, 1., smoothstep(0., .07, up));
  gl_FragColor = vec4(c, 1.);
}
`

/* Riscos no chão: ligações, cruz e linhas até as três estacas. */
export const chalkVertex = /* glsl */ `
attribute vec4 aLine;
varying vec4 vL;
void main(){ vL = aLine; gl_Position = projectionMatrix * viewMatrix * vec4(position, 1.); }
`

export const chalkFragment = /* glsl */ `
uniform vec3 uColor;
varying vec4 vL;
void main(){
  /* x: através (-1..1) · y: px ao longo · z: opacidade · w: tracejado */
  float edge = 1. - smoothstep(.45, 1., abs(vL.x));
  float dash = vL.w > .5 ? smoothstep(0., .8, mod(vL.y, 10.)) * (1. - smoothstep(5., 5.8, mod(vL.y, 10.))) : 1.;
  gl_FragColor = vec4(uColor, edge * dash * vL.z);
}
`

/* Sombra das estacas: haste fina e a bola na ponta. */
export const stakeShadowFragment = /* glsl */ `
uniform vec3 uColor;
varying vec4 vL;
void main(){
  float rod = (1. - smoothstep(.1, .34, abs(vL.x))) * smoothstep(0., .03, vL.y) * (1. - smoothstep(.86, .9, vL.y));
  vec2 b = vec2(vL.x * 1.05, (vL.y - .9) / vL.w);
  float ball = 1. - smoothstep(.55, 1., length(b));
  gl_FragColor = vec4(uColor, max(rod, ball) * mix(.62, .4, vL.y) * vL.z);
}
`

export const figureShadowFragment = /* glsl */ `
uniform sampler2D uMap;
uniform vec3 uColor;
varying vec2 vUv;
void main(){
  float a = textureLod(uMap, vUv, 1. + vUv.y * 2.).a;
  gl_FragColor = vec4(uColor, a * mix(.6, .3, vUv.y));
}
`
export const figureShadowVertex = /* glsl */ `
varying vec2 vUv;
void main(){ vUv = uv; gl_Position = projectionMatrix * viewMatrix * vec4(position, 1.); }
`
