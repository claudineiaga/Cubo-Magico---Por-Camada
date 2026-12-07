// cubo.js — modelo do cubo mágico 3x3 (54 adesivos)
// Ordem dos adesivos igual à da biblioteca cubejs: faces U R F D L B, 9 adesivos cada.

const FACES = 'URFDLB'
const NORMAL = { U: [0, 1, 0], R: [1, 0, 0], F: [0, 0, 1], D: [0, -1, 0], L: [-1, 0, 0], B: [0, 0, -1] }
// "cima" e "direita" de cada face, como aparece na planificação do cubo
const EIXOS = {
  U: { cima: [0, 0, -1], dir: [1, 0, 0] },
  R: { cima: [0, 1, 0], dir: [0, 0, -1] },
  F: { cima: [0, 1, 0], dir: [1, 0, 0] },
  D: { cima: [0, 0, 1], dir: [1, 0, 0] },
  L: { cima: [0, 1, 0], dir: [0, 0, 1] },
  B: { cima: [0, 1, 0], dir: [-1, 0, 0] },
}

// posição (x, y, z) e normal de cada um dos 54 adesivos
export const ADESIVOS = []
for (const f of FACES) {
  const n = NORMAL[f], { cima, dir } = EIXOS[f]
  for (let lin = 0; lin < 3; lin++) {
    for (let col = 0; col < 3; col++) {
      const pos = [0, 1, 2].map(i => n[i] + dir[i] * (col - 1) + cima[i] * (1 - lin))
      ADESIVOS.push({ face: f, pos, normal: n })
    }
  }
}

const chave = (p, n) => p.join(',') + '|' + n.join(',')
const INDICE = new Map(ADESIVOS.map((a, i) => [chave(a.pos, a.normal), i]))

// gira um vetor 90° no sentido horário, olhando de fora da face
function girar90(v, eixo, sinal) {
  const [x, y, z] = v
  if (eixo === 0) return sinal > 0 ? [x, z, -y] : [x, -z, y]
  if (eixo === 1) return sinal > 0 ? [-z, y, x] : [z, y, -x]
  return sinal > 0 ? [y, -x, z] : [-y, x, z]
}

// cada movimento vira uma permutação dos 54 adesivos
export const MOVIMENTOS = {}
for (const f of FACES) {
  const n = NORMAL[f]
  const eixo = n.findIndex(c => c !== 0), sinal = n[eixo]
  const perm = ADESIVOS.map((a, i) => {
    if (a.pos[eixo] !== sinal) return i
    return INDICE.get(chave(girar90(a.pos, eixo, sinal), girar90(a.normal, eixo, sinal)))
  })
  const vezes = (p, k) => { let r = ADESIVOS.map((_, i) => i); for (let j = 0; j < k; j++) r = r.map(i => p[i]); return r }
  MOVIMENTOS[f] = perm
  MOVIMENTOS[f + '2'] = vezes(perm, 2)
  MOVIMENTOS[f + "'"] = vezes(perm, 3)
}

export class Cubo {
  constructor() {
    this.adesivos = ADESIVOS.map(a => a.face) // cor = letra da face de origem
    this.historico = []
  }
  girar(m) {
    const p = MOVIMENTOS[m], novo = new Array(54)
    for (let i = 0; i < 54; i++) novo[p[i]] = this.adesivos[i]
    this.adesivos = novo
  }
  aplicar(seq, etapa) {
    for (const m of seq.split(' ').filter(Boolean)) {
      this.girar(m)
      if (etapa) this.historico.push({ m, etapa })
    }
  }
  resolvido() {
    return this.adesivos.every((c, i) => c === this.adesivos[Math.floor(i / 9) * 9 + 4])
  }
  copia() {
    const c = new Cubo(); c.adesivos = [...this.adesivos]; return c
  }
}
