// iniciante.js — resolve o cubo pelo método de iniciante (camada por camada)
// Branco embaixo (D), amarelo em cima (U).
import { Cubo, ADESIVOS } from './cubo.js'

// ---- algoritmos que a gente decora ----
export const ALG = {
  cantoBranco: "R U R' U'",                 // repete até o canto encaixar
  tirarCanto: "R U R'",
  meioDireita: "U R U' R' U' F' U F",
  meioEsquerda: "U' L' U L U F U' F'",
  cruzAmarela: "F R U R' U' F'",
  arestasAmarelas: "R U R' U R U2 R'",
  posicionarCantos: "U R U' L' U R' U' L",
  girarCanto: "R' D' R D",
}

// >>> RESOLVER
export function resolverIniciante(cubo) {
  cruzBranca(cubo)
  cantosBrancos(cubo)
  segundaCamada(cubo)
  cruzAmarela(cubo)
  arestasAmarelas(cubo)
  posicionarCantos(cubo)
  girarCantos(cubo)
  return cubo.historico
}
// <<< RESOLVER

// ---- peças: grupos de adesivos que estão no mesmo cubinho ----
const porPosicao = new Map()
ADESIVOS.forEach((a, i) => {
  const k = a.pos.join(',')
  porPosicao.set(k, [...(porPosicao.get(k) || []), i])
})
const ARESTAS = [...porPosicao.values()].filter(g => g.length === 2)
const CANTOS = [...porPosicao.values()].filter(g => g.length === 3)
const centro = (c, f) => c.adesivos['URFDLB'.indexOf(f) * 9 + 4]
const pecaCerta = (c, g) => g.every(i => c.adesivos[i] === ADESIVOS[i].face)
const temCores = (c, g, cores) => cores.every(x => g.some(i => c.adesivos[i] === x)) && g.length === cores.length
const naCamada = (g, f) => g.some(i => ADESIVOS[i].face === f)

// troca as letras de um algoritmo para outra "frente": (frente, direita)
const OPOSTA = { F: 'B', B: 'F', R: 'L', L: 'R', U: 'D', D: 'U' }
function naFrente(alg, frente, direita) {
  const mapa = { F: frente, R: direita, B: OPOSTA[frente], L: OPOSTA[direita], U: 'U', D: 'D' }
  return alg.split(' ').map(m => mapa[m[0]] + m.slice(1)).join(' ')
}
const LADOS = [['F', 'R'], ['R', 'B'], ['B', 'L'], ['L', 'F']]

// busca a menor sequência de "blocos" (algoritmos) que chega no objetivo
function buscar(cubo, blocos, objetivo, profundidadeMax) {
  let fila = [{ c: cubo.copia(), seq: [] }]
  if (objetivo(fila[0].c)) return []
  for (let p = 0; p < profundidadeMax; p++) {
    const prox = []
    for (const { c, seq } of fila) {
      for (const b of blocos) {
        const ult = seq[seq.length - 1]
        if (ult && ult.length <= 2 && b.length <= 2) continue // dois giros de U seguidos
        const n = c.copia(); n.aplicar(b)
        const s = [...seq, b]
        if (objetivo(n)) return s
        prox.push({ c: n, seq: s })
      }
    }
    fila = prox
  }
  throw new Error('não achei solução')
}

// busca em profundidade com movimentos soltos (para a cruz branca, que é intuitiva)
const SOLTOS = 'URFDLB'.split('').flatMap(f => [f, f + "'", f + '2'])
function buscarSoltos(cubo, objetivo, max) {
  const caminho = []
  function dfs(c, prof) {
    if (objetivo(c)) return true
    if (prof === 0) return false
    for (const m of SOLTOS) {
      const ult = caminho[caminho.length - 1]
      if (ult && (ult[0] === m[0] || (OPOSTA[ult[0]] === m[0] && 'URF'.includes(m[0])))) continue
      const n = c.copia(); n.girar(m); caminho.push(m)
      if (dfs(n, prof - 1)) return true
      caminho.pop()
    }
    return false
  }
  for (let p = 0; p <= max; p++) if (dfs(cubo.copia(), p)) return caminho.join(' ')
  throw new Error('cruz: não achei')
}

// ---- 1. cruz branca ----
function cruzBranca(cubo) {
  const feitas = []
  while (feitas.length < 4) {
    const aresta = arestaMaisPerto(cubo, feitas)
    cubo.aplicar(aresta.seq, 'cruzBranca')
    feitas.push(aresta.peca)
  }
}

// ---- 2. cantos brancos: repete R U R' U' ----
function cantosBrancos(cubo) {
  for (const [frente, direita] of LADOS) {
    const alvo = cantoBranco(frente, direita)
    if (pecaCerta(cubo, alvo)) continue
    if (presoEmbaixo(cubo, alvo)) {
      cubo.aplicar(tirarCanto(cubo, alvo), 'cantosBrancos')
    }
    const giro = levarParaCima(cubo, alvo, frente, direita)
    cubo.aplicar(giro, 'cantosBrancos')
    while (!pecaCerta(cubo, alvo)) {
      const alg = naFrente(ALG.cantoBranco, frente, direita)
      cubo.aplicar(alg, 'cantosBrancos')
    }
  }
}

// ---- 3. segunda camada ----
function segundaCamada(cubo) {
  const feitas = []
  while (feitas.length < 4) {
    const aresta = arestaDoMeio(cubo, feitas)
    cubo.aplicar(aresta.seq, 'segundaCamada')
    feitas.push(aresta.peca)
  }
}

// ---- 4. cruz amarela ----
function cruzAmarela(cubo) {
  const blocos = [...GIROS_U, ALG.cruzAmarela]
  const seq = buscar(cubo, blocos, cruzFeita, 6)
  cubo.aplicar(seq.join(' '), 'cruzAmarela')
}

// ---- 5. arestas amarelas ----
function arestasAmarelas(cubo) {
  const blocos = [...GIROS_U, ALG.arestasAmarelas]
  const seq = buscar(cubo, blocos, arestasFeitas, 6)
  cubo.aplicar(seq.join(' '), 'arestasAmarelas')
}

// ---- 6. cantos amarelos no lugar ----
function posicionarCantos(cubo) {
  const blocos = LADOS.map(([f, d]) =>
    naFrente(ALG.posicionarCantos, f, d))
  const seq = buscar(cubo, blocos, cantosNoLugar, 3)
  cubo.aplicar(seq.join(' '), 'posicionarCantos')
}

// ---- 7. girar os cantos amarelos: R' D' R D ----
function girarCantos(cubo) {
  const canto = cantoDaFrente()
  for (let k = 0; k < 4; k++) {
    while (!amareloEmCima(cubo, canto)) {
      cubo.aplicar(ALG.girarCanto, 'girarCantos')
    }
    cubo.aplicar('U', 'girarCantos')
  }
}

// ---- ajudantes das etapas ----
const GIROS_U = ['U', "U'", 'U2']
const contar = seq => seq.split(' ').filter(Boolean).length

// cruz: entre as arestas que faltam, a que encaixa com menos movimentos
function arestaMaisPerto(cubo, feitas) {
  let melhor = null
  for (const peca of ARESTAS.filter(g => naCamada(g, 'D') && !feitas.includes(g))) {
    const seq = buscarSoltos(cubo, c => [...feitas, peca].every(h => pecaCerta(c, h)), 7)
    if (!melhor || contar(seq) < contar(melhor.seq)) melhor = { peca, seq }
  }
  return melhor
}

const cantoBranco = (f, d) => CANTOS.find(g => naCamada(g, 'D') && naCamada(g, f) && naCamada(g, d))
const coresDe = alvo => alvo.map(i => ADESIVOS[i].face)
const ondeEsta = (cubo, alvo) => CANTOS.find(g => temCores(cubo, g, coresDe(alvo)))
const presoEmbaixo = (cubo, alvo) => naCamada(ondeEsta(cubo, alvo), 'D')

// canto preso embaixo no lugar errado: R U R' naquele lado tira ele para cima
function tirarCanto(cubo, alvo) {
  const g = ondeEsta(cubo, alvo)
  const [f, d] = LADOS.find(([f, d]) => naCamada(g, f) && naCamada(g, d))
  return naFrente(ALG.tirarCanto, f, d)
}

// gira o topo até o canto ficar em cima do lugar dele
function levarParaCima(cubo, alvo, frente, direita) {
  for (const u of ['', 'U', "U'", 'U2']) {
    const c = cubo.copia(); c.aplicar(u)
    const g = ondeEsta(c, alvo)
    if (g.every(i => ['U', frente, direita].includes(ADESIVOS[i].face))) return u
  }
}

// segunda camada: a aresta do meio que encaixa com menos movimentos
function arestaDoMeio(cubo, feitas) {
  const primeira = [...ARESTAS, ...CANTOS].filter(g => naCamada(g, 'D'))
  const meio = ARESTAS.filter(g => !naCamada(g, 'U') && !naCamada(g, 'D'))
  const blocos = [...GIROS_U, ...LADOS.flatMap(([f, d]) => [naFrente(ALG.meioDireita, f, d), naFrente(ALG.meioEsquerda, f, d)])]
  let melhor = null
  for (const peca of meio.filter(g => !feitas.includes(g))) {
    const seq = buscar(cubo, blocos, c => [...primeira, ...feitas, peca].every(h => pecaCerta(c, h)), 4).join(' ')
    if (!melhor || contar(seq) < contar(melhor.seq)) melhor = { peca, seq }
  }
  return melhor
}

// última camada
const duasCamadas = c => [...ARESTAS, ...CANTOS].filter(g => !naCamada(g, 'U')).every(g => pecaCerta(c, g))
const arestasU = ARESTAS.filter(g => naCamada(g, 'U'))
const cantosU = CANTOS.filter(g => naCamada(g, 'U'))
const amareloEmCima = (c, g) => g.some(i => ADESIVOS[i].face === 'U' && c.adesivos[i] === 'U')
const noLugar = (c, g) => temCores(c, g, coresDe(g))
const cruzFeita = c => duasCamadas(c) && arestasU.every(g => amareloEmCima(c, g))
const arestasFeitas = c => duasCamadas(c) && arestasU.every(g => pecaCerta(c, g))
const cantosNoLugar = c => arestasFeitas(c) && cantosU.every(g => noLugar(c, g))
const cantoDaFrente = () => CANTOS.find(g => naCamada(g, 'U') && naCamada(g, 'F') && naCamada(g, 'R'))

// junta movimentos repetidos da mesma face (U U → U2, U U' → nada)
export function simplificar(historico) {
  const q = { '': 1, '2': 2, "'": 3 }, nome = ['', '', '2', "'"]
  const out = []
  for (const h of historico) {
    const ult = out[out.length - 1]
    if (ult && ult.m[0] === h.m[0] && ult.etapa === h.etapa) {
      const t = (q[ult.m.slice(1)] + q[h.m.slice(1)]) % 4
      out.pop()
      if (t) out.push({ ...h, m: h.m[0] + nome[t] })
    } else out.push({ ...h })
  }
  return out
}

export { Cubo }
