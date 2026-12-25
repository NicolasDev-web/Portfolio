# Campo de dados: a direção atual do site

Desde dezembro de 2026 o site segue esta direção. Ela substitui as regras de cor, fonte e composição do Warm Editorial (`SYSTEM-DESIGN.md` e `AGENT-STYLE-PROMPT.md`). Continuam valendo de lá os tokens de movimento, o grão, o respeito a "reduzir movimento" e a regra de parar toda animação fora da tela.

**A ideia:** a página é um campo visto ao longo de um dia. Começa no fim de tarde, com DADOS plantado no horizonte; no meio tudo é visto de cima; termina de noite, no contato.

## Cor
A fonte dos valores é `src/styles/tokens.css`. Cada seção escolhe um tom com `tone` em `ui/Section.tsx`, que redeclara os tokens.

| Tom | Onde |
|---|---|
| ceu | topo, Conquistas |
| claro | Experiência, Certificações, Educação |
| mata | Projetos |
| vala | Skills |
| noite | contato e rodapé |
| papel | cards claros dentro do verde |

O laranja marca **um ponto por cena**: a resposta, o item escolhido ou a ação principal. Texto sobre laranja é sempre escuro.

## Fonte
- Palavras gigantes (DADOS, PROJETOS, NICOLAS): `--font-giant`, local em `public/fonts`.
- Títulos e interface: Outfit. Textos: Source Serif 4.

## Ilustrações (`src/components/visuals/campo/`)
- Quadro de 600 × 600 visto de cima: um objeto de dados gigante, gente minúscula, sombra para baixo e para a direita, um ponto laranja.
- `base.ts` tem cores e relógio; `kit.tsx` tem `Scene`, `Cut` (cava o chão), `Lift` (levanta) e `Person`.
- `work.tsx` atende Experiência; `certs.tsx`, Certificações. O título fica dentro da arte, em HTML.
- Cada cena mostra o que o trabalho ou o curso ensina. Nenhum número que não esteja em `src/content/cv.ts`.

## O personagem (`campo/Me.tsx`)
Nicolas de perfil, sem feições, sentado na grama com o notebook e um café. Aparece no topo, no rodapé (`night`) e no selo do menu (`bust`).
- **Sempre de lado.** A versão de frente, com rosto, foi recusada.
- **É desenho em SVG.** Uma versão em 3D foi testada e recusada; melhorias são de acabamento (luz, cachos, dobras), na mesma pose.
- A luz vem de trás: fio quente no cabelo e nas costas de dia, luar à noite.
- No topo, `campo/seat.ts` procura o maior espaço vago do campo, longe de estacas e rótulos.

## Gaivotas (`src/components/visuals/gulls/`)
Bando pequeno em ASCII no céu do topo: papel claro em blocos, letras escuras dentro. Três passam atrás de DADOS e uma maior na frente; no celular, uma de cada.
- O movimento é real: `motion.ts` guarda sete quadros decalcados de um vídeo de Nesnad (Wikimedia Commons, CC BY-SA 4.0). A licença exige o crédito, que fica no rodapé; não remova.
- `sprites.ts` interpola os quadros e os converte em letras, `flight.ts` tem as rotas e `Gulls.tsx` o canvas (2D, sem `three`).
- Nunca passam por trás de texto ou botão: as rotas usam o vão livre que `Hero.tsx` mede.
- Sem laranja. Com "reduzir movimento", ficam paradas, planando.

## 3D
`three` carrega depois do texto, uma cena por vez, e só na tela. Sem WebGL entram `HeroPlane` e `NeighborhoodMap`.

## Divisas e transições
**Um sol só:** o mesmo sol percorre a página e desce a cada divisa. Alto atrás de PROJETOS (`Planted sun`), no passeio de Conquistas (`walk__sun`), baixo antes de Skills (`ui/Crest.tsx`) e se pondo no caminho do Contato (`ui/Horizon.tsx`).
- A luz só muda nas divisas, que não têm texto. O sol é creme e âmbar, nunca laranja.
- De verde para creme não há céu: o próximo terreno sobe como colina (`Crest` sem `sun`). As colinas vêm de `ui/land.ts`.
- Todo link interno passa por `lib/navigate.ts`: perto, desliza; a mais de duas telas, a cortina de terra cobre o salto. Rolar, tocar ou teclar cancela.
- Em `useScroll`, não use `['start end', 'end end']` para animar opacidade num alvo mais alto que a tela: o framer termina antes da hora. Use `'end 100%'`.
- Com "reduzir movimento", tudo fica parado e visível, e os saltos são diretos.

## Fotos
Foto fica sozinha: nada desenhado por cima ou ao lado no mesmo quadro, e ninguém é alterado.
