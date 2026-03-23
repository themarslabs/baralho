/**
 * Baralho Real — Lógica Principal
 * Dependência: GSAP 3 (carregado via CDN no index.html)
 */

document.addEventListener("DOMContentLoaded", () => {
  // ── Elementos do DOM ──────────────────────────────────────────────────────
  const table     = document.getElementById("table");
  const btnAction = document.getElementById("btnAction");

  // ── Definição do baralho ──────────────────────────────────────────────────
  const SUITS  = ["♠", "♥", "♣", "♦"];
  const VALUES = ["A", "2", "3", "4", "5", "6", "7", "8", "9", "10", "J", "Q", "K"];

  // ── Estado da aplicação ───────────────────────────────────────────────────
  let deckCards = [];
  let handCards = [];

  /**
   * @typedef {"IDLE" | "SHUFFLED" | "DEALT"} GameState
   * @type {GameState}
   */
  let gameState = "IDLE";

  // ── Posicionamento ────────────────────────────────────────────────────────
  const DECK_BASE_X = 0;
  const DECK_BASE_Y = -100;

  /** Slots da mão do jogador (5 cartas). */
  const HAND_SLOTS = [
    { x: -320, y: 140 },
    { x: -160, y: 140 },
    { x:    0, y: 140 },
    { x:  160, y: 140 },
    { x:  320, y: 140 },
  ];

  /**
   * Calcula a posição (x, y) de uma carta no baralho empilhado.
   * @param {number} index - Índice da carta no baralho.
   * @returns {{ x: number, y: number }}
   */
  function getDeckPos(index) {
    return {
      x: DECK_BASE_X - index * 0.15,
      y: DECK_BASE_Y - index * 0.25,
    };
  }

  // ── Criação do baralho ────────────────────────────────────────────────────

  /**
   * Gera o HTML interno de uma carta.
   * @param {string} value - Valor da carta (A, 2…K).
   * @param {string} suit  - Naipe (♠, ♥, ♣, ♦).
   * @param {boolean} isRed - Indica se a carta é vermelha.
   * @returns {string} HTML da carta.
   */
  function buildCardHTML(value, suit, isRed) {
    return `
      <div class="shadow"></div>
      <div class="face back"><div class="back-pattern"></div></div>
      <div class="face front ${isRed ? "red" : ""}">
        <div class="corner top-left">
          <span class="value">${value}</span>
          <span class="suit">${suit}</span>
        </div>
        <div class="center-symbol">${suit}</div>
        <div class="corner bottom-right">
          <span class="value">${value}</span>
          <span class="suit">${suit}</span>
        </div>
      </div>
    `;
  }

  /** Instancia e posiciona as 52 cartas na mesa. */
  function createDeck() {
    SUITS.forEach((suit) => {
      VALUES.forEach((val) => {
        const isRed = suit === "♥" || suit === "♦";
        const card  = document.createElement("div");
        card.className   = "card";
        card.innerHTML   = buildCardHTML(val, suit, isRed);
        card.isFlipped   = false;
        table.appendChild(card);
        deckCards.push(card);
      });
    });

    deckCards.forEach((card, i) => {
      const pos = getDeckPos(i);
      gsap.set(card, {
        transformOrigin: "50% 50%",
        x: pos.x,
        y: pos.y,
        rotationY: 0,
        rotationZ: 0,
        zIndex: i,
      });
    });
  }

  // ── Animações ─────────────────────────────────────────────────────────────

  /** Embaralha visualmente as cartas e actualiza o estado. */
  function animateShuffle() {
    btnAction.disabled = true;

    const tl = gsap.timeline({
      onComplete: () => {
        gameState          = "SHUFFLED";
        btnAction.innerText = "Distribuir";
        btnAction.disabled  = false;
      },
    });

    // Recolhe a mão (se houver cartas distribuídas)
    if (handCards.length > 0) {
      tl.to(handCards, {
        x: (i, card) => getDeckPos(deckCards.indexOf(card)).x,
        y: (i, card) => getDeckPos(deckCards.indexOf(card)).y,
        rotationZ: 0,
        rotationY: 0,
        scale: 1,
        duration: 0.4,
        ease: "power2.inOut",
      });

      tl.add(() => {
        handCards.forEach((c) => {
          c.isFlipped    = false;
          c.style.cursor = "default";
        });
        handCards = [];
      });
    }

    // Animação de corte
    tl.to(
      deckCards,
      {
        x: (i) => (i % 2 === 0 ? DECK_BASE_X - 80 : DECK_BASE_X + 80),
        y: (i) => getDeckPos(i).y - 10,
        rotationZ: (i) => (i % 2 === 0 ? -5 : 5),
        duration: 0.35,
        ease: "power1.inOut",
      },
      "+=0.1"
    )
    // Reagrupa o baralho
    .to(deckCards, {
      x: (i) => getDeckPos(i).x,
      y: (i) => getDeckPos(i).y,
      rotationZ: 0,
      duration: 0.4,
      stagger: 0.005,
      ease: "power2.in",
    });

    // Embaralha a ordem do array e actualiza z-indexes
    tl.add(() => {
      deckCards.sort(() => Math.random() - 0.5);
      deckCards.forEach((card, i) => {
        card.style.zIndex = i;
        gsap.set(card, { x: getDeckPos(i).x, y: getDeckPos(i).y });
      });
    });
  }

  /** Distribui 5 cartas da pilha para os slots da mão. */
  function animateDeal() {
    btnAction.disabled = true;

    handCards = deckCards.slice(-5).reverse();
    handCards.forEach((c) => (c.style.cursor = "pointer"));

    gsap.timeline({
      onComplete: () => {
        gameState          = "DEALT";
        btnAction.innerText = "Recolher e Embaralhar";
        btnAction.disabled  = false;
      },
    }).to(handCards, {
      x: (i) => HAND_SLOTS[i].x,
      y: (i) => HAND_SLOTS[i].y,
      duration: 0.6,
      stagger: 0.1,
      ease: "back.out(1.2)",
    });
  }

  // ── Interacções de hover e clique nas cartas ──────────────────────────────

  /** Registra os listeners de hover e clique em todas as cartas. */
  function bindCardEvents() {
    deckCards.forEach((card) => {
      const shadow = card.querySelector(".shadow");

      card.addEventListener("mouseenter", () => {
        if (gameState !== "DEALT" || !handCards.includes(card)) return;
        const idx = handCards.indexOf(card);
        gsap.to(card,   { scale: 1.1, y: HAND_SLOTS[idx].y - 25, duration: 0.3, ease: "power2.out" });
        gsap.to(shadow, { opacity: 1,                              duration: 0.3 });
      });

      card.addEventListener("mouseleave", () => {
        if (gameState !== "DEALT" || !handCards.includes(card)) return;
        const idx = handCards.indexOf(card);
        gsap.to(card,   { scale: 1,   y: HAND_SLOTS[idx].y,      duration: 0.3, ease: "power2.out" });
        gsap.to(shadow, { opacity: 0,                              duration: 0.3 });
      });

      card.addEventListener("click", () => {
        if (gameState !== "DEALT" || !handCards.includes(card)) return;
        card.isFlipped = !card.isFlipped;
        gsap.to(card, {
          rotationY: card.isFlipped ? 180 : 0,
          duration: 0.6,
          ease: "back.out(1.4)",
        });
      });
    });
  }

  // ── Botão principal ───────────────────────────────────────────────────────
  btnAction.addEventListener("click", () => {
    if (gameState === "IDLE" || gameState === "DEALT") {
      animateShuffle();
    } else if (gameState === "SHUFFLED") {
      animateDeal();
    }
  });

  // ── Inicialização ─────────────────────────────────────────────────────────
  createDeck();
  bindCardEvents();
});
