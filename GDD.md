# GDD — SAMBA ROYAL SALUTE
### Documento de Design de Jogo (Game Design Document)
**Gênero:** Real-Time Strategy / Tower Defense / Card Battler 2D  
**Plataforma:** Web Browser (HTML5 / TypeScript / Phaser 3 / Web Audio API)  
**Modo:** Multiplayer Local (2 Jogadores no mesmo teclado)  
**Tema:** Carnaval Brasileiro, Escolas de Samba e Disputa na Sapucaí  

---

## 1. Visão Geral

**Samba Royal Salute** (ou *Samba Clash*) é um jogo de estratégia em tempo real e combate de cartas 2D em multiplayer local para dois jogadores. Inspirado estruturalmente na dinâmica competitiva e simétrica de *Clash Royale*, o jogo transporta o formato de arena de torres para o coração do Carnaval Brasileiro: o Sambódromo.

Dois mestres de bateria e presidentes de escolas rivais posicionam-se em lados opostos da avenida. Utilizando um baralho de cartas alimentado por **Energia de Desfile**, cada jogador convoca alas de passistas, cordões de baianas, grupos de ritmistas, comissões de frente e gigantescos carros alegóricos com o objetivo estratégico de defender suas **Torres da Bateria** e marchar pelas pistas da avenida até aniquilar as estruturas defensivas adversárias e destruir o **Carro Abre-Alas** inimigo.

O jogo é executado diretamente no navegador com estética retrô arcade em pixel art, partículas carnavalescas dinâmicas e uma trilha sonora chiptune procedural integrada à percussão de bateria de escola de samba.

---

## 2. High Concept

> **"Duas escolas rivais, três estruturas sagradas e uma só avenida: defenda suas Torres da Bateria e conduza seu desfile para destruir o Carro Abre-Alas adversário!"**

---

## 3. Pilares do Jogo

1. **Estratégia e Gerenciamento de Duas Pistas (Lanes):** Decidir o momento certo de pressionar a esquerda, defender a direita ou organizar um ataque duplo fulminante.
2. **Ritmo e Sinergia de Bateria:** Manter integrantes da bateria agrupados para gerar buffs de ataque e velocidade, transformando a música em mecânica de combate.
3. **Espetáculo e Impacto Visual:** Explosões de confetes, serpentinas, iluminação neon e tremor de tela a cada destruição de estrutura ou entrada de carro monumental.
4. **Competitividade e Rivalidade de Sofá:** Tensão contínua em multiplayer local compartilhando o mesmo teclado, com reviravoltas no Clímax e Morte Súbita.

---

## 4. Estrutura da Arena

A arena é orientada horizontalmente (ou vista isométrica/topo 2D), representando a extensão da avenida da Sapucaí dividida em dois lados simétricos:

```text
┌────────────────────────────────────────────────────────────────────────┐
│                        ARQUIBANCADA SUPERIOR                           │
│  [Torre Bateria P1] ──────── PISTA NORTE (Lane 1) ──────── [Torre Bateria P2] │
│        │                                                         │     │
│ [Carro Abre-Alas P1]              MEIO-CAMPO              [Carro Abre-Alas P2] │
│        │                                                         │     │
│  [Torre Bateria P1] ──────── PISTA SUL (Lane 2) ───────── [Torre Bateria P2] │
│                        ARQUIBANCADA INFERIOR                           │
└────────────────────────────────────────────────────────────────────────┘
```

* **Lado Esquerdo (Jogador 1):** *G.R.E.S. Unidos da Safira* (Cores: Azul Safira, Roxo Real e Prata).
* **Lado Direito (Jogador 2):** *G.R.E.S. Império Dourado* (Cores: Vermelho Escarlate, Amarelo e Ouro).
* **Duas Pistas Principais (Pista Norte e Pista Sul):** Vias paralelas onde as alas marcham diretamente em direção às torres laterais inimigas.
* **Área Central (Recuo da Bateria / Eixo do Abre-Alas):** Caminho que se abre diretamente para o Carro Abre-Alas assim que uma das torres laterais é derrubada.

---

## 5. Sistema de Torres

Cada jogador comanda exatamente **3 estruturas defensivas**:

### 🥁 2 Torres da Bateria (Torres Laterais)
* **Função:** Linha de defesa primária posicionada na Pista Norte e na Pista Sul.
* **Comportamento:**
  * Disparam rajadas sonoras rítmicas contínuas contra a unidade inimiga mais próxima dentro do seu raio de alcance.
  * Possuem barra de vida própria (HP moderado).
  * Quando destruídas, sofrem uma explosão de confetes e madeiras estilizadas, desativando a defesa daquela pista e concedendo **1 Coroa** ao adversário.

### 👑 1 Carro Abre-Alas (Torre Central / King Tower)
* **Função:** O coração da escola de samba e a estrutura defensiva suprema.
* **Comportamento:**
  * Possui volume maciço de HP (aproximadamente o dobro de uma Torre da Bateria).
  * **Estado Inativo Inicial:** Fica com seus holofotes e canhões sonoros em stand-by no início da partida.
  * **Ativação do Abre-Alas:** É ativado imediatamente se sofrer qualquer dano direto ou se uma de suas Torres da Bateria for destruída.
  * **Poder de Fogo:** Quando ativado, seus canhões centrais de Surdo disparam ondas sonoras devastadoras em longo alcance, auxiliando na defesa das duas pistas.
  * **Condição Fatal:** Se o Carro Abre-Alas for destruído, a partida é encerrada instantaneamente (**3 Coroas / Nocaute Técnico**).

---

## 6. Condição de Vitória

A vitória é determinada **exclusivamente pela destruição de estruturas**, sem dependência de medidores arbitrários de pontuação:

1. **Vitória Imediata por Nocaute (3 Coroas):** Destruir o **Carro Abre-Alas** adversário encerra a partida no mesmo instante.
2. **Vitória por Tempo Regulamentar (Tempo Normal - 3:00 min):** O jogador com o **maior número de Coroas** ao final dos 3 minutos vence.
3. **Morte Súbita (Sudden Death):** Ocorre em caso de empate de Coroas ao fim do tempo regular. A **primeira estrutura destruída** dá a vitória imediata ao atacante.

---

## 7. Sistema de Coroas

| Evento | Coroas Concedidas | Efeito no Jogo |
| :--- | :---: | :--- |
| Destruir 1ª Torre da Bateria | **+1 Coroa** | Libera spawn de unidades mais avançado no setor correspondente. |
| Destruir 2ª Torre da Bateria | **+1 Coroa** (Total 2) | Deixa o Carro Abre-Alas completamente vulnerável a ataques pelas duas pistas. |
| Destruir o Carro Abre-Alas | **Vitória Instantânea** (3 Coroas) | Fim de jogo e aclamação como Campeã do Carnaval. |

---

## 8. Morte Súbita

Se a partida terminar empatada em Coroas (0x0, 1x1 ou 2x2):
* A partida ganha **1 minuto extra de prorrogação** em modo de Morte Súbita.
* **Regeneração de Energia Triplicada (3x):** As cartas podem ser jogadas em ritmo alucinante.
* **Trilha Sonora no Clímax:** A bateria acelera para BPM máximo e a plateia entra em estado de delírio carnavalesco.
* **Golden Goal:** Qualquer torre (seja da Bateria ou o Carro Abre-Alas) que tiver seu HP zerado encerra o confronto imediatamente.

---

## 9. Controles (Teclado Compartilhado)

Os 2 jogadores competem localmente no mesmo teclado sem conflitos:

```text
┌───────────────────────────────┬───────────────────────────────┐
│        JOGADOR 1 (SAFIRA)     │       JOGADOR 2 (OURO)        │
├───────────────────────────────┼───────────────────────────────┤
│ [A] / [D] : Navegar Cartas    │ [←] / [→] : Navegar Cartas    │
│ [W] / [S] : Alternar Pistas   │ [↑] / [↓] : Alternar Pistas   │
│ [ESPAÇO]  : Lançar Unidade    │ [ENTER]   : Lançar Unidade    │
└───────────────────────────────┴───────────────────────────────┘
```

---

## 10. Core Gameplay Loop

```mermaid
graph TD
    A[Regeneração de Energia de Desfile] --> B[Jogador Escolhe Carta e Pista]
    B --> C[Lançamento da Ala na Avenida]
    C --> D[Marcha Automática e Duelo com Tropas Inimigas]
    D --> E[Avanço até as Torres da Bateria]
    E --> F{Torre da Bateria Destruída?}
    F -->|Sim| G[+1 Coroa & Ativação do Carro Abre-Alas Inimigo]
    F -->|Não| D
    G --> H{Ataque ao Carro Abre-Alas?}
    H -->|Carro Destruído| I[Vitória por Nocaute 3 Coroas!]
    H -->|Fim do Tempo| J[Decisão por Maior Número de Coroas / Morte Súbita]
```

---

## 11. Sistema de Energia de Desfile

* **Capacidade Máxima:** 10 Pontos de Energia.
* **Taxa de Regeneração Normal (0:00 a 2:00):** +1 ponto a cada 1.4 segundos.
* **Modo Clímax (Último Minuto 2:00 a 3:00):** +1 ponto a cada 0.7 segundos (**Energia 2x**).
* **Morte Súbita:** +1 ponto a cada 0.45 segundos (**Energia 3x**).
* Não é possível acumular mais de 10 de energia (incentivo a jogar cartas ativamente).

---

## 12. Sistema de Cartas

* Cada jogador possui um baralho ativo de **8 cartas** no total, mantendo **4 cartas visíveis na mão**.
* Ao lançar uma carta, a próxima do ciclo é puxada para o slot vazio.
* As cartas possuem custos que variam de **1 a 7 de Energia**.

---

## 13. Tipos de Unidades

1. **Alas (Tropas Rápidas e Enxames):** Unidades numerosas, ágeis e de custo baixo a médio. Excelentes para distração e ataque rápido.
2. **Bateria (Ranged / Suporte Rítmico):** Unidades que atacam à distância com ondas sonoras e concedem bônus de cadência para tropas próximas.
3. **Defesas (Tanques e Bloqueadores):** Unidades com alta durabilidade e redução de dano.
4. **Especiais (Controle e Feitiços Rítmicos):** Habilidades táticas, atordoamento, impulsos de velocidade e ataques diretos.
5. **Pesados (Carros Alegóricos):** Unidades maciças com foco absoluto em destruição de estruturas.

---

## 14. Win Conditions (Condições de Vitória em Cartas)

Cartas especializadas em furar defesas e atingir estruturas:

* **Carro Alegórico Monumental (Custo 7):** Ignora tropas menores e avança implacavelmente em direção à torre mais próxima, causando dano de cerco devastador.
* **Ala de Passistas Furiosas (Custo 4):** Trio de passistas ultra-velozes que correm em disparada pela pista aberta para punir o oponente sem energia.
* **Bateria Móvel de Surdos (Custo 5):** Canhão móvel de percussão que dispara de longa distância, atingindo a torre adversária fora do alcance dos tiros defensivos.
* **Casal Mestre-Sala e Porta-Bandeira (Custo 4):** Concede imunidade temporária e aceleração à tropa que o acompanha.

---

## 15. Sistema de Ataque

* **Ataque Corpo-a-Corpo:** Golpes rápidos de dano direto (Passistas, Fantasias).
* **Ataque Rítmico à Distância:** Disparo de ondas de choque em linha reta (Ritmistas de Repique e Caixa).
* **Ataque em Área (Splash Damage):** Batidas de Surdo e Explosões de Confete que atingem múltiplos inimigos em grupo.
* **Feitiços Rítmicos (Spells de Pista):**
  * *Virada da Bateria:* Chuva de baquetas e notas em área circular que elimina enxames.
  * *Nevasca de Confete:* Reduz em 60% a velocidade de movimento e ataque das tropas inimigas por 3 segundos.

---

## 16. Sistema de Defesa

* **Baianas em Giro:** Saia rodada que absorve impactos e repele ataques frontais, funcionando como escudo para unidades de suporte.
* **Comissão de Frente:** Cria uma barreira coreográfica que empurra e atordoa (Stun de 1.2s) as tropas invasoras.
* **Torres da Bateria:** Foco automático no alvo mais próximo da sua pista.

---

## 17. Sistema de Bateria (Mecânica de Sinergia)

Quando 2 ou mais unidades da categoria **Bateria** estão a menos de 180px de distância:
* **Groove de Bateria (Nível 1):** +20% na velocidade de ataque de todas as alas vizinhas.
* **Cadência Perfeita (Nível 2 - 3 unidades):** +35% de velocidade e aumento no alcance dos tiros sonoros.
* **Grande Virada (Nível 3 - 4+ unidades):** Emite uma onda de choque que causa dano em área e atordoa inimigos próximos.

---

## 18. Carros Alegóricos

* São as maiores unidades do jogo (sprites de 120x70 pixels).
* **Entrada Cinematográfica:** Acionam tremor de tela, fumaça, luzes de LED estroboscópicas e buzina de ar.
* **Alvo Prioritário:** Focam exclusivamente em construções (Torres da Bateria e Carro Abre-Alas).
* Ao serem destruídos, deixam uma chuva massiva de confetes dourados.

---

## 19. Interações e Combos

* **Tanque + Dano à Distância:** *Baiana* na frente absorvendo dano + *Ritmistas* atrás disparando.
* **Abertura de Espaço:** *Comissão de Frente* atordoa e empurra defensores + *Carro Alegórico* passa livre até a torre.
* **Punição na Pista Oposta (Split Push):** Se o adversário gastar toda a energia na Pista Norte, lance *Ala de Passistas* velozes na Pista Sul vazia.
* **Combo Real:** *Mestre-Sala e Porta-Bandeira* liderando um *Carro Alegórico* acelerado.

---

## 20. Direção Artística

* **Estética:** 2D Pixel Art Arcade vibrante com cores elétricas e clima festivo.
* **Escola 1 (Unidos da Safira):** Azul Cobalto, Roxo Neon e Prata Reluzente.
* **Escola 2 (Império Dourado):** Vermelho Escarlate, Amarelo Solar e Ouro Puro.
* **Cenário:** Asfalto escuro da Sapucaí com faixas de pista em glitter, camarotes iluminados e arquibancadas lotadas.

---

## 21. Música e Áudio

* **Trilha Sonora Chiptune Samba:** Gerada procedimentalmente via Web Audio API, dispensando arquivos de áudio pesados.
* **Instrumentos Modelados:**
  * Surdo de Primeira (sub-grave pulsante);
  * Surdo de Segunda (marcação sincopada);
  * Tamborim (carreteiro clássico em 16ths);
  * Repique e Caixa (viradas rápidas);
  * Agogô (notas metálicas melódicas);
  * Apito de Mestre (aviso de clímax e início de combos).
* **Intensidade Adaptativa:** A música ganha novas camadas instrumentais à medida que as torres caem e a partida entra no Clímax.

---

## 22. Partículas e Feedback Visual

* **Destruição de Torre da Bateria:** Explosão de confetes na cor da escola vencedora, peças de bateria voando e tremor de tela médio.
* **Destruição do Carro Abre-Alas:** Explosão monumental, chuva torrencial de serpentinas e confetes multicoloridos, flash de luz e sirene carnavalesca.
* **Avisos Flutuantes:** Mensagens como *"TORRE DA BATERIA DESTRUÍDA!"*, *"COROA CONQUISTADA!"*, *"MORTE SÚBITA!"*.

---

## 23. Interface (HUD)

```text
┌────────────────────────────────────────────────────────────────────────┐
│ [👑 1] SAFIRA ── HP: 100% ──── [ 02:15 ] ──── HP: 100% ── OURO [👑 0] │
├────────────────────────────────────────────────────────────────────────┤
│                                                                        │
│                            CAMPO DE BATALHA                            │
│                                                                        │
├────────────────────────────────────────────────────────────────────────┤
│ [ 💃 1 ] [ 🥁 2 ] [ ⚪ 3 ] [ 🚛 7 ]       [ 💃 1 ] [ 🥁 2 ] [ 🎭 5 ] [ 🚛 7 ] │
│ ⚡ ENERGIA P1: 8/10  (WASD)                 ⚡ ENERGIA P2: 6/10 (SETAS)   │
└────────────────────────────────────────────────────────────────────────┘
```

* **Placar de Coroas:** Contador de Coroas (0 a 3) visível no topo de cada lado.
* **Indicadores de Vida:** Barras de HP precisas sobre as 3 estruturas de cada jogador.
* **Barra de Energia e Mão de Cartas:** Painel inferior intuitivo com cursor destacado.

---

## 24. Multiplayer Local

* Jogo direto para **2 jogadores no mesmo teclado**.
* Sem necessidade de conexão com internet, cadastro ou matchmaking.
* Foco em partidas rápidas de 2 a 3 minutos para jogar lado a lado.

---

## 25. Plataforma Web

* Compatível com navegadores modernos: Google Chrome, Mozilla Firefox, Microsoft Edge, Opera e Safari.
* Carregamento em menos de 1 segundo sem download de executáveis.

---

## 26. Tecnologia

* **Linguagem:** TypeScript (Strict Mode).
* **Engine:** Phaser 3 (Arcade Physics, Texture Manager, Particle Emitter).
* **Bundler:** Vite 6.
* **Áudio:** Web Audio API nativo.

---

## 27. MVP (Minimum Viable Product)

- [x] Tela de menu e seleção de escola;
- [x] Arena horizontal com 2 pistas (Pista Norte e Pista Sul);
- [x] 2 Torres da Bateria + 1 Carro Abre-Alas por jogador;
- [x] Controles locais (WASD + Espaço para P1 | Setas + Enter para P2);
- [x] Baralho de cartas com rotação de mão;
- [x] 6 unidades completas com papéis táticos distintos;
- [x] Sistema de energia com aceleração no Clímax (2x);
- [x] Destruição de torres com concessão de Coroas (1 por lateral, 3 por central);
- [x] Morte Súbita em caso de empate;
- [x] Efeitos visuais de confete, estrelas e tremor de tela;
- [x] Trilha chiptune samba adaptativa e SFX procedurais;
- [x] Tela de consagração da Escola Campeã e revanche rápida.

---

## 28. Fluxo de uma Partida

1. **0:00 - Abertura dos Portões:** Partida inicia com Energia 4. Torres da Bateria ativas e Carro Abre-Alas em repouso.
2. **0:30 a 2:00 - Disputa das Pistas:** Trocas táticas de cartas, duelos nas duas pistas e pressão nas Torres da Bateria.
3. **Queda da 1ª Torre:** Concede 1 Coroa ao atacante e ativa os canhões do Carro Abre-Alas defensor.
4. **2:00 - Clímax da Sapucaí:** Entrada da Energia 2x. Música acelera e desfile torna-se frenético.
5. **3:00 - Decisão ou Morte Súbita:** Se houver empate, inicia Morte Súbita com Energia 3x. A próxima estrutura destruída encerra o jogo.
6. **Apuração:** Pódio com a Escola Campeã, chuva de confetes e opção de revanche instantânea.

---

## 29. Exemplos de Cartas do Baralho

| Carta | Categoria | Custo | HP | Dano | Alvo | Papel Tático |
| :--- | :--- | :---: | :---: | :---: | :--- | :--- |
| **Ala de Passistas** | Ala | 1 | Baixo | Moderado | Todos | Tropa barata de pressão e distração rápida. |
| **Ritmista de Surdo** | Bateria | 2 | Médio | Moderado (AoE) | Todos | Disparo de onda de choque à distância + bônus de ritmo. |
| **Baiana Guardiã** | Defesa | 3 | Muito Alto | Baixo | Todos | Tanque de absorção com redução de 25% de dano. |
| **Mestre-Sala e Porta-Bandeira** | Especial | 4 | Alto | Médio | Todos | Concede buff contínuo de velocidade e ataque para alas aliadas. |
| **Comissão de Frente** | Especial | 5 | Alto | Alto | Todos | Empurra e atordoa tropas inimigas na abertura da pista. |
| **Carro Alegórico Monumental** | Pesado (Win Condition) | 7 | Colossal | Devastador | Construções | Foco exclusivo em destruir Torres da Bateria e Abre-Alas. |

---

## 30. Condições de Vitória e Derrota

* **Vitória Imediata:** Destruir o Carro Abre-Alas inimigo em qualquer momento da partida.
* **Vitória por Placar de Coroas:** Ter destruído mais Torres da Bateria que o oponente ao final dos 3 minutos regulamentares.
* **Vitória na Morte Súbita:** Ser o primeiro a destruir qualquer torre remanescente durante a prorrogação.
* **Derrota:** Ter seu Carro Abre-Alas destruído ou possuir menos Coroas ao encerramento do cronômetro.
