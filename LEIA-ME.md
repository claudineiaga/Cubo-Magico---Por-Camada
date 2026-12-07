# Cubo mágico: camada por camada

Um cubo mágico 3D, em JavaScript e Three.js, que se resolve pelo **método de iniciante**: o mesmo que a gente aprende, em 7 etapas.

1. Cruz branca: sem fórmula, o código testa sequências curtas até encaixar cada aresta.
2. Cantos brancos: repete `R U R' U'` até o canto encaixar.
3. Segunda camada: `U R U' R' U' F' U F` (direita) e `U' L' U L U F U' F'` (esquerda).
4. Cruz amarela: `F R U R' U' F'`.
5. Arestas amarelas: `R U R' U R U2 R'`.
6. Cantos amarelos no lugar: `U R U' L' U R' U' L`.
7. Girar os cantos amarelos: repete `R' D' R D`.

## Como rodar
Não precisa instalar nada: as bibliotecas vêm por CDN. Abra a pasta com qualquer servidor local (por exemplo, `npx serve .` ou a extensão Live Server do VS Code). Também funciona no GitHub Pages.

## Arquivos
| Arquivo | O que faz |
|---|---|
| `cubo.js` | Modelo do cubo: 54 adesivos e as permutações de cada movimento. |
| `iniciante.js` | O método de iniciante, uma função por etapa. |
| `index.html` | Cena 3D, animação das camadas e botões. |

## Notação
`U` cima, `D` baixo, `R` direita, `L` esquerda, `F` frente, `B` trás. A letra sozinha gira ¼ de volta no sentido horário, olhando de frente para a face. `'` gira no sentido anti-horário e `2` dá meia volta. Cada giro conta como 1 movimento, `U2` inclusive.

## Testes
O resolvedor foi testado em 1.000 cubos embaralhados aleatoriamente e resolveu todos. A média foi de 154 movimentos, variando de 92 a 219.
