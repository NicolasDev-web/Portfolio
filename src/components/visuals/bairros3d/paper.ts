import {
  DataTexture, DataUtils, FloatType, HalfFloatType, LinearFilter, LinearMipmapLinearFilter, NearestFilter, RGBAFormat, RedFormat,
  NoBlending, NormalBlending, RepeatWrapping, ShaderMaterial, UniformsLib, UniformsUtils, Vector2, Vector3,
} from 'three'
import type { IUniform, ShaderMaterialParameters } from 'three'
import { SCENE } from '../three/stage'
import { BEVEL, FIELD, shoreField } from './lots'

/* ============================================================
   PAPEL E LÁPIS — os materiais da maquete.
   As contas são feitas direto nos valores da paleta (sRGB), sem espaço
   linear nem brilho: o verde do código é o verde que chega à tela.
   Cada material tem cor de luz e cor de sombra; o mapa de sombras só
   escolhe entre as duas.
   ============================================================ */

export const rgb = (hex: string): Vector3 => {
  const n = parseInt(hex.slice(1), 16)
  return new Vector3((n >> 16) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255)
}

/** Ladrilho de 512: R grão do papel, G risco de lápis, B mancha larga. */
export function paperTexture(): DataTexture {
  const S = 512
  let seed = 7
  const rnd = () => {
    seed = (seed * 16807) % 2147483647
    return seed / 2147483647
  }
  const grain = new Float32Array(S * S).map(rnd)
  const stroke = new Float32Array(S * S)
  for (let n = 0; n < 15000; n++) {
    let x = rnd() * S
    let y = rnd() * S
    const ang = 0.95 + (rnd() - 0.5) * 0.5
    const len = 14 + rnd() * 46
    const ink = (rnd() - 0.5) * 0.5
    for (let k = 0; k < len; k++) {
      const fade = Math.sin((k / len) * Math.PI)
      stroke[(((y | 0) + S) % S) * S + (((x | 0) + S) % S)] += ink * fade
      x += Math.cos(ang)
      y += Math.sin(ang)
    }
  }
  const lattice = (cells: number) => {
    const g = new Float32Array(cells * cells).map(rnd)
    return (x: number, y: number) => {
      const fx = (x / S) * cells
      const fy = (y / S) * cells
      const x0 = fx | 0
      const y0 = fy | 0
      let tx = fx - x0
      let ty = fy - y0
      tx = tx * tx * (3 - 2 * tx)
      ty = ty * ty * (3 - 2 * ty)
      const at = (a: number, b: number) => g[(b % cells) * cells + (a % cells)]
      return (at(x0, y0) * (1 - tx) + at(x0 + 1, y0) * tx) * (1 - ty) + (at(x0, y0 + 1) * (1 - tx) + at(x0 + 1, y0 + 1) * tx) * ty
    }
  }
  const [a, b, c] = [lattice(5), lattice(11), lattice(29)]
  const data = new Uint8Array(S * S * 4)
  for (let y = 0; y < S; y++) {
    for (let x = 0; x < S; x++) {
      const i = y * S + x
      const right = grain[y * S + ((x + 1) % S)]
      const down = grain[((y + 1) % S) * S + x]
      data[i * 4] = 255 * (grain[i] * 0.5 + right * 0.25 + down * 0.25)
      data[i * 4 + 1] = Math.max(0, Math.min(255, 128 + stroke[i] * 190))
      data[i * 4 + 2] = 255 * (a(x, y) * 0.5 + b(x, y) * 0.32 + c(x, y) * 0.18)
      data[i * 4 + 3] = 255
    }
  }
  const tex = new DataTexture(data, S, S, RGBAFormat)
  tex.wrapS = tex.wrapT = RepeatWrapping
  tex.magFilter = LinearFilter
  tex.minFilter = LinearMipmapLinearFilter
  tex.generateMipmaps = true
  tex.anisotropy = 4
  tex.needsUpdate = true
  return tex
}

/** Uma coluna por bairro. Linha 0: cor + altura; linha 1: destaque, laranja. */
export const LANES = 128
export function stateTexture(): DataTexture {
  const tex = new DataTexture(new Float32Array(LANES * 2 * 4), LANES, 2, RGBAFormat, FloatType)
  tex.magFilter = tex.minFilter = NearestFilter
  return tex
}

const PAPER = /* glsl */ `
  uniform sampler2D uPaper;
  uniform vec3 uSun;
  varying vec3 vWorld;
  varying vec3 vNor;

  uniform vec2 uView;
  uniform float uClose;

  /* Duas escalas da mesma folha; de perto, troca por uma mais miúda para o
     grão ter sempre o tamanho de grão. */
  vec3 leaf(vec2 p) {
    vec3 a = texture2D(uPaper, p * 0.052).rgb;
    vec3 b = texture2D(uPaper, p.yx * 0.171 + 0.37).rgb;
    return vec3((a.r + b.r) * 0.5, (a.g + b.g) * 0.5, texture2D(uPaper, p * 0.017).b) - 0.5;
  }
  vec3 sheet(vec2 p) {
    vec3 far = leaf(p);
    if (uClose < 0.01) return far;
    return mix(far, leaf(p * 3.7), uClose * 0.85);
  }
  /* 1 no miolo, 0 na moldura: a arte acaba em lápis, não num corte. */
  float frame(vec2 k) {
    vec2 uv = gl_FragCoord.xy / uView;
    return min(min(uv.x, 1.0 - uv.x) * k.x, min(uv.y, 1.0 - uv.y) * k.y);
  }
  /* Sem mistura (NoBlending), o alfa já vai multiplicado na cor. */
  vec4 solid(vec3 c, vec3 s) {
    float a = smoothstep(0.05, 0.95, frame(vec2(11.0, 15.0)) + (s.r + s.g) * 0.5);
    return vec4(c * a, a);
  }
  vec3 inked(vec3 c, vec3 s) {
    return c * (1.0 + s.r * 0.50 + s.g * 0.62 + s.b * 0.28);
  }
`

const VERT_SHADOW = /* glsl */ `
  vec4 worldPosition = modelMatrix * vec4(transformed, 1.0);
  vWorld = worldPosition.xyz;
  vNor = normalize(mat3(modelMatrix) * objectNormal);
  vec4 mvPosition = viewMatrix * worldPosition;
  vec3 transformedNormal = mat3(viewMatrix) * vNor;
  gl_Position = projectionMatrix * mvPosition;
  #include <shadowmap_vertex>
`

const FRAG_HEAD = /* glsl */ `
  #include <common>
  #include <packing>
  #include <lights_pars_begin>
  #include <shadowmap_pars_fragment>
  #include <shadowmask_pars_fragment>
`

export interface Shared {
  uPaper: IUniform<DataTexture>
  uSun: IUniform<Vector3>
  uTime: IUniform<number>
  uView: IUniform<Vector2>
  /** 0 cidade inteira, 1 câmera na maquete. */
  uClose: IUniform<number>
}

const make = (shared: Shared, own: Record<string, IUniform>, rest: ShaderMaterialParameters) => {
  const m = new ShaderMaterial({ lights: true, blending: rest.transparent ? NormalBlending : NoBlending, ...rest })
  /* As luzes precisam de cópia própria; os compartilhados, da mesma referência. */
  m.uniforms = { ...UniformsUtils.clone(UniformsLib.lights), ...shared, ...own }
  return m
}

const LOT_POSITION = /* glsl */ `
  attribute vec2 aLot;
  uniform sampler2D uState;
  vec3 lotPosition(vec4 state) {
    float k = position.y;
    float h = state.a;
    float y = k < 0.5 ? 0.0 : k < 1.5 ? h - ${BEVEL} : h;
    if (h < 0.02) y = -0.6;
    return vec3(position.x, k > 2.5 ? 0.0 : y, position.z);
  }
`

export function lotMaterial(shared: Shared, state: DataTexture) {
  return make(shared, { uState: { value: state } }, {
    vertexShader: /* glsl */ `
      #include <common>
      #include <shadowmap_pars_vertex>
      ${LOT_POSITION}
      varying vec3 vWorld;
      varying vec3 vNor;
      varying vec3 vTone;
      varying vec4 vInfo; /* destaque, laranja, perímetro, tipo */
      varying float vTop;
      void main() {
        ivec2 at = ivec2(int(aLot.x + 0.5), 0);
        vec4 state = texelFetch(uState, at, 0);
        vec4 extra = texelFetch(uState, at + ivec2(0, 1), 0);
        vTone = state.rgb;
        vTop = state.a;
        vInfo = vec4(extra.xy, aLot.y, position.y > 2.5 ? 1.0 : 0.0);
        vec3 objectNormal = normal;
        vec3 transformed = lotPosition(state);
        ${VERT_SHADOW}
      }
    `,
    fragmentShader: /* glsl */ `
      ${FRAG_HEAD}
      ${PAPER}
      varying vec3 vTone;
      varying vec4 vInfo;
      varying float vTop;
      void main() {
        vec3 n = normalize(vNor);
        vec3 s = sheet(vWorld.xz);
        float sun = getShadowMask();
        vec3 c;
        if (vInfo.w > 0.5) {
          c = inked(mix(vec3(0.016, 0.150, 0.082), vec3(0.047, 0.262, 0.150), sun), s);
        } else {
          vec3 tone = mix(vTone, vec3(1.0, 0.973, 0.914), vInfo.x * 0.34);
          /* a parede puxa para o verde do barranco, seja qual for o tampo */
          vec3 deep = mix(mix(tone * vec3(0.44, 0.62, 0.58), vec3(0.150, 0.430, 0.300), 0.52), vec3(0.62, 0.18, 0.045), vInfo.y);
          float face = dot(n, uSun);
          if (n.y > 0.9) {
            /* tampo: o sol esquenta de leve; na sombra o verde afunda, não vira preto */
            vec3 shade = mix(tone * vec3(0.50, 0.67, 0.62), vec3(0.66, 0.20, 0.06), vInfo.y);
            c = mix(shade, tone * vec3(1.05, 1.03, 0.98), sun);
            c = inked(c, s);
          } else if (n.y > 0.3) {
            /* quina: fio de luz do lado do sol */
            vec3 rim = mix(tone, vec3(1.0, 0.95, 0.80), 0.10 + 0.24 * clamp(face, 0.0, 1.0) + vInfo.x * 0.6);
            c = mix(tone * vec3(0.56, 0.72, 0.66), rim, max(sun * smoothstep(-0.1, 0.5, face), vInfo.x));
            c = inked(c, s * 0.8);
          } else {
            /* parede: risco de lápis na vertical, escurecendo até o fundo da vala */
            float hatch = texture2D(uPaper, vec2(vInfo.z * 0.41, vWorld.y * 0.022)).r - 0.5;
            float broad = texture2D(uPaper, vec2(vInfo.z * 0.09, vWorld.y * 0.03)).b - 0.5;
            float lit = smoothstep(0.0, 0.75, face) * sun;
            c = mix(deep * 0.62, deep * 1.34, lit);
            c *= 1.0 + hatch * 0.95 + broad * 0.4;
            c *= mix(0.62, 1.06, smoothstep(0.0, 1.0, vWorld.y / max(vTop, 0.2)));
          }
        }
        gl_FragColor = solid(c, s);
      }
    `,
  })
}

/** O mesmo relevo, visto pelo sol. */
export function lotDepthMaterial(state: DataTexture) {
  return new ShaderMaterial({
    uniforms: { uState: { value: state } },
    vertexShader: /* glsl */ `
      ${LOT_POSITION}
      void main() {
        vec4 state = texelFetch(uState, ivec2(int(aLot.x + 0.5), 0), 0);
        gl_Position = projectionMatrix * modelViewMatrix * vec4(lotPosition(state), 1.0);
      }
    `,
    fragmentShader: 'void main() { gl_FragColor = vec4(1.0); }',
  })
}

export function shoreTexture(size: number): DataTexture {
  /* Meia precisão: a de 32 bits não interpola em boa parte dos celulares. */
  const half = Uint16Array.from(shoreField(size), (v) => DataUtils.toHalfFloat(v))
  const tex = new DataTexture(half, size, size, RedFormat, HalfFloatType)
  tex.magFilter = tex.minFilter = LinearFilter
  tex.needsUpdate = true
  return tex
}

/** Terra em volta, faixa de areia e mar. As bordas somem como lápis no papel,
    com alfa: o fundo da seção é quem aparece. */
export function groundMaterial(shared: Shared, shore: DataTexture) {
  return make(shared, { uShore: { value: shore } }, {
    transparent: true,
    vertexShader: /* glsl */ `
      #include <common>
      #include <shadowmap_pars_vertex>
      varying vec3 vWorld;
      varying vec3 vNor;
      void main() {
        vec3 objectNormal = normal;
        vec3 transformed = position;
        ${VERT_SHADOW}
      }
    `,
    fragmentShader: /* glsl */ `
      ${FRAG_HEAD}
      ${PAPER}
      uniform sampler2D uShore;
      uniform float uTime;
      void main() {
        vec2 p = vWorld.xz;
        vec3 s = sheet(p);
        float sun = getShadowMask();
        float d = texture2D(uShore, p / ${FIELD.toFixed(1)} + 0.5).r;

        vec3 land = mix(vec3(0.040, 0.262, 0.145), vec3(0.120, 0.372, 0.220), 0.5 + s.b * 1.3);
        vec3 sea = mix(vec3(0.063, 0.330, 0.255), vec3(0.027, 0.215, 0.150), smoothstep(0.0, 9.0, d));

        /* curvas do mar: ondas paralelas à costa, andando devagar para a praia */
        float w = d + s.b * 0.9 + s.r * 0.12;
        float gap = 0.62 + d * 0.10;
        float wave = abs(fract(w / gap + uTime * 0.035) - 0.5) * 2.0;
        float aa = fwidth(w / gap) * 2.0;
        float line = smoothstep(0.90 - aa, 0.97, wave) * smoothstep(9.5, 0.6, d) * smoothstep(0.30, 0.50, 0.5 + s.g + s.b * 0.6);
        sea = mix(sea, vec3(0.61, 0.76, 0.60), line * 0.55);

        float sand = smoothstep(-0.75, -0.35, d + s.r * 0.5 + s.b * 0.5) * (1.0 - smoothstep(0.46, 0.54, d + s.b * 0.35 + s.r * 0.10));
        vec3 beach = vec3(0.894, 0.820, 0.671);
        float foam = smoothstep(0.44, 0.54, d + s.b * 0.35 + s.r * 0.1) * (1.0 - smoothstep(0.58, 0.68, d + s.b * 0.35 + s.r * 0.1));
        vec3 c = mix(land, sea, smoothstep(0.42, 0.52, d + s.b * 0.35));
        c = mix(c, beach, sand);
        c = mix(c, vec3(0.98, 0.93, 0.80), foam * 0.75);

        c = mix(c * vec3(0.46, 0.60, 0.58), c, sun);
        c = inked(c, s);

        float edge = min(frame(vec2(5.0, 4.2)), (31.0 - length(p * vec2(0.92, 1.05))) * 0.11);
        float a = smoothstep(0.05, 0.95, edge + (s.r + s.g) * 0.5 + s.b * 0.5);
        gl_FragColor = vec4(c, a);
      }
    `,
  })
}

/** Papel liso para gente e maquetes. `walkers` liga o passo das pernas. */
export function paperMaterial(shared: Shared, color: string, walkers = false) {
  return make(shared, { uColor: { value: rgb(color) } }, {
    defines: walkers ? { WALKERS: 1 } : {},
    vertexShader: /* glsl */ `
      #include <common>
      #include <shadowmap_pars_vertex>
      varying vec3 vWorld;
      varying vec3 vNor;
      varying vec3 vTone;
      uniform vec3 uColor;
      #ifdef WALKERS
        attribute vec3 aPart;  /* cor própria (pele, cabelo) ou −1 = roupa */
        attribute float aLeg;
        attribute vec4 aWho;   /* cor da roupa + fase do passo (−1 = parado) */
        uniform float uTime;
      #endif
      void main() {
        vTone = uColor;
        vec3 objectNormal = normal;
        vec3 transformed = position;
        #ifdef WALKERS
          vTone = aPart.x < 0.0 ? aWho.rgb : aPart;
          if (aWho.a >= 0.0) {
            transformed.z += aLeg * sin(uTime * 6.0 + aWho.a) * 0.62 * max(0.0, 0.42 - position.y);
          }
        #endif
        #ifdef USE_INSTANCING
          transformed = (instanceMatrix * vec4(transformed, 1.0)).xyz;
          objectNormal = mat3(instanceMatrix) * objectNormal;
        #endif
        ${VERT_SHADOW}
      }
    `,
    fragmentShader: /* glsl */ `
      ${FRAG_HEAD}
      ${PAPER}
      varying vec3 vTone;
      void main() {
        vec3 n = normalize(vNor);
        float lit = getShadowMask() * smoothstep(-0.25, 0.65, dot(n, uSun));
        vec3 c = mix(vTone * vec3(0.50, 0.60, 0.56), vTone * vec3(1.03, 1.01, 0.97), lit);
        vec3 s = sheet(vWorld.xz + vWorld.y * 0.6);
        gl_FragColor = solid(inked(c, s * 0.7), s);
      }
    `,
  })
}

/** Rampa das faixas 1 a 5: do verde de sombra ao trigo. */
export const RAMP = ['#38805A', '#5A9656', '#86AE6B', '#BBCB88', '#F5E3B2'] as const
export const ANSWER = SCENE.accent
