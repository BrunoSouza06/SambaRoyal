# 🥁 Samba Royal Salute (Samba Clash)

> **Batalha de Escolas de Samba em Tempo Real — 2 Jogadores em Multiplayer Local no Navegador**

Desenvolvido com **HTML5, TypeScript, Phaser 3 e Web Audio API**.

---

## 🎭 Visão Geral

Dois mestres de bateria rivais comandam suas respectivas escolas de samba em uma disputa pelo domínio da Sapucaí:
- **Jogador 1**: *G.R.E.S. Unidos da Safira* (Azul, Roxo e Prata)
- **Jogador 2**: *G.R.E.S. Império Dourado* (Vermelho, Amarelo e Ouro)

O objetivo é conquistar o público e alcançar **100% de Hype da Avenida** ou invadir a área de dispersão da escola adversária.

---

## 🕹️ Controles (Teclado Compartilhado)

| Ação | Jogador 1 | Jogador 2 |
| :--- | :--- | :--- |
| **Navegar Cartas** | `A` / `D` | `←` / `→` |
| **Mudar Pista (Lane)** | `W` / `S` | `↑` / `↓` |
| **Lançar Carta** | `Espaço` | `Enter` |

---

## 🃏 As 6 Cartas e Unidades

1. **Passista** *(Custo 1)*: Rápida e ágil. Avança com samba no pé e ataque corpo-a-corpo veloz.
2. **Ritmista** *(Custo 2)*: Emite ondas sonoras de Surdo e Repique. Agrupados, geram bônus de ritmo de bateria e a **Grande Virada**.
3. **Baiana** *(Custo 3)*: Tanque defensivo com saia rodada que absorve 25% do dano e bloqueia o avanço adversário.
4. **Mestre-Sala e Porta-Bandeira** *(Custo 4)*: Pavilhão real que gera Hype contínuo para o público e acelera aliados.
5. **Comissão de Frente** *(Custo 5)*: Apresentação coreografada que empurra e atordoa unidades inimigas.
6. **Carro Alegórico** *(Custo 7)*: Unidade colossal que causa tremor de tela, confetes e avanço devastador pela pista.

---

## 🎶 Trilha Sonora Procedural

O jogo utiliza um sintetizador de **Chiptune Samba** criado diretamente com a **Web Audio API** nativa:
- Sons autênticos de instrumentos brasileiros: **Surdo (primeira e segunda), Tamborim, Repique, Agogô, Cuíca e Apito de Samba**;
- Camadas dinâmicas que se intensificam conforme o Hype sobe (Início -> Combate -> Frenesi no Clímax com Energia Dupla).

---

## 🚀 Como Executar o Projeto

```bash
# 1. Instalar dependências
npm install

# 2. Iniciar servidor de desenvolvimento local
npm run dev

# 3. Gerar build de produção
npm run build
```

Abra `http://localhost:3000` no seu navegador favorito.
