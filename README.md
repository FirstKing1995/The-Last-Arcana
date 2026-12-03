# The Last Arcana

Soulslike 2D em pixel art, com visão lateral. O Errante, uma consciência nascida do vazio que Aurelian deixou ao aprisionar as almas luminosas, precisa libertar os 22 Arcanos corrompidos.

Esta versão traz a **Região 1 completa, o Vale das Cinzas**: 18 salas em quatro setores, a **Cripta do Campanário** (opcional) e a luta contra **Asgmor, O Louco**. A auditoria da área está em [`docs/AREA_01_AUDITORIA.md`](docs/AREA_01_AUDITORIA.md). Tudo foi construído a partir do *Manual de Conteúdo, Recompensas e Sistemas* (Volumes II a V).

## Como jogar

Roda direto no navegador, sem instalar nada. Os módulos ES precisam de um servidor local:

```bash
python3 -m http.server 8000
# abra http://localhost:8000
```

Também funciona no GitHub Pages: Settings → Pages → *Deploy from a branch* → escolha este branch, pasta `/ (root)`.

O progresso é salvo no navegador ao descansar nas piras, abrir baús, comprar e vencer chefes. Na tela-título aparece **Continuar**.

### Teclado e mouse

| Comando | Ação |
|---|---|
| A / D | correr |
| W / Espaço | pular (segure para pular mais alto; na parede, salta para o outro lado; S + Espaço desce da tábua) |
| S correndo | deslizar por baixo de passagens |
| Shift | rolar com invulnerabilidade |
| J, Z ou clique | atacar (combo de 3; no fim do rolamento vira investida) |
| K, X ou botão direito | golpe pesado (segure para carregar; no ar, mergulho) |
| L ou botão do meio | aparar |
| T ou roda do mouse | trocar de arma |
| Q / R | beber / trocar a poção |
| F / Tab | habilidade do Arcano / trocar Arcano |
| C / V | usar / trocar o item rápido |
| E | interagir, colher, finalizar inimigo com a postura quebrada |
| I / N | inventário / mapa |
| M / Esc | som / pausa |

O Errante se agarra sozinho nas beiradas ao alcance e sobe degraus correndo.

### Celular

Jogue com a tela deitada; o cenário ocupa a tela inteira. Analógico flutuante à esquerda (para baixo + Pular desce da tábua; correndo, desliza). À direita, o botão grande ataca com a arma da mão e as outras ações ficam em arco ao redor do polegar. Poção e item: toque usa, segurar troca. Aparar brilha em amarelo e Esquivar em vermelho quando o golpe pede. A barra de baixo troca de arma, o minimapa abre o mapa e o botão de ação só aparece perto de algo. Em **Opções** dá para mover, aumentar e mudar a opacidade de cada botão.

### Controle

A pula, B esquiva, X ataque leve, Y pesado, LB apara, RB Arcano, LT troca a poção, RT interage. Direcional: ↑ troca Arcano e ↓ bebe frasco. Select abre o inventário; L3 e R3 usa o item rápido e troca de arma.

## O que tem nesta versão

- **Combate soulslike** com os custos de Vigor e Foco do Vol. V: ataques leve e pesado, esquiva com invulnerabilidade, esquiva perfeita, aparo, postura e finalização.
- **Atualização 3 do Pedro (03/12)**:
  - **Piso novo** em primeiro plano: pedras irregulares e arredondadas, com raízes e bordas naturais, emendado sem costura sobre todo chão de pedra. As colisões e alturas não mudaram.
  - **Três salas e a arena num caminho só**, sem carregamento: Fundação do Santuário, Acesso dos Arcos e o Campanário Caído, cada uma com fundo próprio e chão físico.
  - **Grande sino**: o chefe só desperta quando o Errante toca o sino da arena (o mesmo sino chama a revanche depois).
  - **Braseiros de cura** de chama azul no lugar das antigas piras.
  - **Estátuas de fogo**: avisam com brasas e depois cospem um jato de chamas, em ciclo. Tempo, alcance e dano ficam em `src/armadilhas.js`.
  - **Novo HUD** do Pedro: vida e fôlego à esquerda com o rosto do Errante; ECO e o aro do Arcano à direita.
  - **Último Badalo**, recompensa da primeira vitória sobre o Asgmor: martelo só de golpes pesados, lento e caro em fôlego, que atordoa e abre ondas sísmicas pelo chão (Impacto Sísmico, Badalada Devastadora e Ruptura Terrestre).
  - **Ponte depois das vilas**: os monstros do outro lado não atravessam.
  - Estátuas, tochas, alavancas, lustre, ponte, ruínas, torre de vigia e o Guardião das Memórias com a arte nova.
- **Asgmor, O Louco** na forma nova do Pedro (02/12): levita, desliza, garras em sequência, giro dos mil braços, agarrão que arremessa o Errante para o outro lado, badalada que atordoa, correntes e mãos errantes, recuo aéreo e, na segunda fase, grito estridente em ondas.
- **Dano de queda** (Atualização Quedas e Armadilhas): até 7 tiles não dói; acima disso o dano cresce com a altura, rolar antes de tocar o chão corta pela metade, e acima de 35 tiles é fatal. Valores em `PLAYER.queda` (`src/data.js`).
- **Tela cheia**: botão no título e na pausa; no iPhone o jogo explica como instalar na tela de início, que é como abre sem barras.
- **4 mobs** do Vale (a Gralha de Fuligem foi guardada para uma região futura) com golpes próprios (brasa cuspida, pancada com onda, emboscada por baixo da fumaça, rajada e mergulho), variantes **Endurecidas** de contorno vermelho, patrulhas, alerta a aliados, territórios e reforço anunciado por sino.
- **Interface** própria em bronze e ferro: HUD, minimapa, inventário em grade com ficha e comparação de armas, mapa com zoom, pausa, opções (som, qualidade, tremor, vibração) e editor de botões.
- **Vale vivo**: capim que dobra, pegadas, fumaça, brasas, goteiras, água com reflexo, panos e correntes que balançam, revoadas, luz por ambiente e som de fogo, água, vento, martelo, corvos e eco nas criptas.
- **Três dificuldades**, escolhidas ao começar e trocáveis em Opções: **Peregrino** (números do manual), **Errante** (padrão) e **Arcano** (a mais dura). Os multiplicadores ficam em `DIFICULDADES`, em `src/data.js`.
- O Asgmor mantém os 8.500 PV da ficha. Depois de vencê-lo, tocar o grande sino chama o eco dele para uma revanche.
- **Cripta do Campanário**, a dungeon de 4 salas descrita no manual:
  1. Sinos falsos que atraem patrulhas.
  2. Cinza soprada em ciclos, com pilares como abrigo.
  3. Um desvio com baú protegido e a alavanca do atalho para Cinzeiral.
  4. O Sino-Fendido Ancestral (mini-chefe). Silenciá-lo reduz os reforços no vale.
- **Armas regionais**: Fio do Peregrino, Lança de Cinza Longa, Machado de Lenhador Cinzento, Agulhas do Errante e a arma-signatura **Ruptura** (35% na 1ª vitória, 15% nas seguintes, +10 p.p. por falha, até 75%). Armas repetidas viram Fragmentos de Memória.
- **Maestria I–V** de O Louco: Salto de Cinzas, Risco Calculado e Caminho Improvável.
- **Aliados**: Elion conta a história; Morren vende bombas, óleos e selos e compra ervas; Ysara aprimora armas de +1 a +5.
- **Mundo vivo**: coleta de Líquen de Brasa, Sálvia Cinzenta e Flor de Cinza (as raras voltam depois de dois descansos), vasos e caixas quebráveis, e fauna neutra que foge.
- **Arte**: o Errante é um modelo próprio, feito a partir da arte do Pedro e renderizado em pixel art com cabelo e manto simulados; cada arma é uma peça de verdade na mão. O Asgmor é animado a partir da imagem do Pedro. Céu, ruínas, criaturas, NPCs e adereços seguem o manual.
- **Luz**: mapa de luz por sala, feixes nas janelas, brilho e correção de cor por WebGL (sem WebGL, o jogo continua funcionando).
- **Parkour**: corrida, deslize, rolamento, salto na parede, agarrar beiradas e cair rolando.
- **Três poções** (Cura, Defesa e Dano) que dividem os mesmos frascos, preparados no braseiro.

Veja [`docs/DESIGN.md`](docs/DESIGN.md) para a relação entre o manual e o código.
