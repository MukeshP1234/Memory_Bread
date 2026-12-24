const STORAGE_KEY = "ankipan_decks_v1";
const ACTIVE_DECK_KEY = "ankipan_active_deck_v1";
const API_KEY_STORAGE = "ankipan_gemini_key_v1";

const STARTER_DECKS = [
  {
    id: "starter-doraemon",
    title: "Doraemon's 4D Gadgets",
    isStarter: true,
    cards: [
      {
        q: "What does Ankipan (Memory Bread) do when you press it onto a book and eat it?",
        a: "It imprints the page's information onto the bread so you memorize it as soon as you eat the slice.",
        eaten: false,
      },
      {
        q: "Which gadget lets Doraemon and Nobita travel anywhere instantly by opening a pink door?",
        a: "Dokodemo Door (Anywhere Door).",
        eaten: false,
      },
      {
        q: "What happens if you eat too much Memory Bread before a test?",
        a: "You get a stomachache—and if it leaves your stomach, you forget everything!",
        eaten: false,
      },
      {
        q: "Which wearable gadget attaches to your head and lets you fly through the sky?",
        a: "Take-copter (Bamboo-copter).",
        eaten: false,
      },
      {
        q: "Where does Doraemon store all of his futuristic gadgets?",
        a: "Inside his Fourth-Dimensional Pocket (4D Pocket).",
        eaten: false,
      },
    ],
  },
  {
    id: "starter-biology",
    title: "Cell Biology Basics",
    isStarter: true,
    cards: [
      {
        q: "What is the powerhouse of the eukaryotic cell that produces ATP?",
        a: "The mitochondrion (mitochondria).",
        eaten: false,
      },
      {
        q: "Which organelle conducts photosynthesis in plant cells?",
        a: "The chloroplast, using chlorophyll to convert light energy into glucose.",
        eaten: false,
      },
      {
        q: "What is the role of ribosomes in a cell?",
        a: "They synthesize proteins by translating messenger RNA (mRNA).",
        eaten: false,
      },
      {
        q: "What separates the interior of a cell from the outside environment?",
        a: "The selectively permeable plasma (cell) membrane.",
        eaten: false,
      },
    ],
  },
  {
    id: "starter-js",
    title: "JavaScript Essentials",
    isStarter: true,
    cards: [
      {
        q: "What is the difference between let and const in JavaScript?",
        a: "Both are block-scoped, but const cannot be reassigned after initialization while let can.",
        eaten: false,
      },
      {
        q: "What does Array.prototype.map() return?",
        a: "A new array containing the results of calling a function on every element in the original array.",
        eaten: false,
      },
      {
        q: "What does === check compared to ==?",
        a: "=== checks strict equality (both value and type) without type coercion.",
        eaten: false,
      },
      {
        q: "What is a Promise in JavaScript?",
        a: "An object representing the eventual completion or failure of an asynchronous operation.",
        eaten: false,
      },
    ],
  },
];

// State
let decks = loadDecks();
let activeDeckId = localStorage.getItem(ACTIVE_DECK_KEY) || decks[0].id;
if (!decks.some((d) => d.id === activeDeckId)) {
  activeDeckId = decks[0].id;
}
let currentCardIndex = 0;
let isFlipped = false;
let soundEnabled = localStorage.getItem("ankipan_sound_v1") !== "false";

const SAMPLE_NOTES = {
  photosynthesis:
    "Photosynthesis: process by which plants convert light energy into chemical energy.\nChloroplast: plant organelle where photosynthesis takes place.\nChlorophyll: green pigment that absorbs sunlight.\nStomata: tiny leaf pores that take in CO2 and release oxygen.",
  solar:
    "Mercury: smallest and closest planet to the Sun.\nVenus: hottest planet due to a thick CO2 greenhouse atmosphere.\nMars: known as the Red Planet because of iron oxide dust.\nJupiter: largest planet in the Solar System with the Great Red Spot.",
  python:
    "List: ordered, mutable collection written with square brackets [].\nTuple: ordered, immutable collection written with parentheses ().\nDictionary: key-value mapping written with curly braces {}.\nlen(): built-in function that returns the number of items in an object.",
};

// DOM Elements
const deckSelect = document.getElementById("deckSelect");
const deckTitleBadge = document.getElementById("deckTitleBadge");
const progressText = document.getElementById("progressText");
const progressFill = document.getElementById("progressFill");
const breadCard = document.getElementById("breadCard");
const cardQuestion = document.getElementById("cardQuestion");
const cardAnswer = document.getElementById("cardAnswer");
const sliceNumberFront = document.getElementById("sliceNumberFront");
const sliceNumberBack = document.getElementById("sliceNumberBack");
const sliceTray = document.getElementById("sliceTray");
const victoryBanner = document.getElementById("victoryBanner");
const statusBanner = document.getElementById("statusBanner");

const imprintForm = document.getElementById("imprintForm");
const topicInput = document.getElementById("topicInput");
const countSelect = document.getElementById("countSelect");
const modeSelect = document.getElementById("modeSelect");
const apiKeyInput = document.getElementById("apiKeyInput");
const imprintBtn = document.getElementById("imprintBtn");

const prevBtn = document.getElementById("prevBtn");
const nextBtn = document.getElementById("nextBtn");
const keepBtn = document.getElementById("keepBtn");
const eatBtn = document.getElementById("eatBtn");
const retoatBtn = document.getElementById("retoatBtn");
const deleteDeckBtn = document.getElementById("deleteDeckBtn");
const shuffleBtn = document.getElementById("shuffleBtn");
const soundToggleBtn = document.getElementById("soundToggleBtn");

function updateSoundButton() {
  soundToggleBtn.textContent = soundEnabled ? "🔊 Sound: On" : "🔇 Sound: Off";
  soundToggleBtn.setAttribute("aria-pressed", String(soundEnabled));
}
updateSoundButton();

function playTone(freq, duration, type = "sine", gainVal = 0.08, delay = 0) {
  if (!soundEnabled) return;
  try {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;
    if (!playTone.ctx) playTone.ctx = new AudioCtx();
    const ctx = playTone.ctx;
    if (ctx.state === "suspended") ctx.resume();

    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, ctx.currentTime + delay);
    gain.gain.setValueAtTime(gainVal, ctx.currentTime + delay);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + delay + duration);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(ctx.currentTime + delay);
    osc.stop(ctx.currentTime + delay + duration);
  } catch {
    // Ignore audio errors on restricted environments
  }
}

function playEatSound(allEaten) {
  playTone(523.25, 0.09, "triangle", 0.09, 0);
  playTone(659.25, 0.12, "triangle", 0.09, 0.06);
  if (allEaten) {
    playTone(783.99, 0.14, "sine", 0.1, 0.14);
    playTone(1046.5, 0.24, "sine", 0.1, 0.24);
  }
}

function triggerToastPop() {
  breadCard.classList.remove("toast-pop");
  void breadCard.offsetWidth;
  breadCard.classList.add("toast-pop");
}

// Initialize saved API key
apiKeyInput.value = localStorage.getItem(API_KEY_STORAGE) || "";
apiKeyInput.addEventListener("input", () => {
  localStorage.setItem(API_KEY_STORAGE, apiKeyInput.value.trim());
});

function loadDecks() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed) && parsed.length > 0) {
        return parsed;
      }
    }
  } catch {
    // Fallback to starter decks
  }
  return structuredClone(STARTER_DECKS);
}

function saveDecks() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(decks));
  localStorage.setItem(ACTIVE_DECK_KEY, activeDeckId);
}

function getActiveDeck() {
  return decks.find((d) => d.id === activeDeckId) || decks[0];
}

function setStatus(message, isError = false) {
  statusBanner.textContent = message;
  statusBanner.className = "status-banner";
  if (message) {
    statusBanner.classList.add(isError ? "error" : "visible");
  }
}

function renderDeckSelector() {
  deckSelect.innerHTML = "";
  decks.forEach((deck) => {
    const opt = document.createElement("option");
    opt.value = deck.id;
    const eatenCount = deck.cards.filter((c) => c.eaten).length;
    opt.textContent = `${deck.title} (${eatenCount}/${deck.cards.length})`;
    if (deck.id === activeDeckId) opt.selected = true;
    deckSelect.appendChild(opt);
  });
}

function render() {
  const deck = getActiveDeck();
  if (!deck) return;

  if (currentCardIndex >= deck.cards.length) {
    currentCardIndex = 0;
  }

  renderDeckSelector();

  const total = deck.cards.length;
  const eatenCount = deck.cards.filter((c) => c.eaten).length;
  const pct = total > 0 ? Math.round((eatenCount / total) * 100) : 0;

  deckTitleBadge.textContent = deck.title;
  progressText.textContent = `${eatenCount} / ${total} eaten`;
  progressFill.style.width = `${pct}%`;

  deleteDeckBtn.disabled = Boolean(deck.isStarter);
  deleteDeckBtn.title = deck.isStarter
    ? "Starter decks cannot be deleted"
    : "Delete this custom deck";

  const card = deck.cards[currentCardIndex];
  if (!card) {
    cardQuestion.textContent = "No slices in this deck.";
    cardAnswer.textContent = "";
    return;
  }

  sliceNumberFront.textContent = `Slice ${currentCardIndex + 1} of ${total}`;
  sliceNumberBack.textContent = `Slice ${currentCardIndex + 1} of ${total}`;
  cardQuestion.textContent = card.q;
  cardAnswer.textContent = card.a;

  breadCard.classList.toggle("is-flipped", isFlipped);
  breadCard.classList.toggle("is-eaten", Boolean(card.eaten));

  const allEaten = total > 0 && eatenCount === total;
  victoryBanner.classList.toggle("hidden", !allEaten);

  // Render mini bread tray
  sliceTray.innerHTML = "";
  deck.cards.forEach((c, idx) => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "mini-slice";
    if (idx === currentCardIndex) btn.classList.add("active");
    if (c.eaten) btn.classList.add("eaten");
    btn.textContent = idx + 1;
    btn.title = c.eaten ? `Slice ${idx + 1} (Eaten)` : `Slice ${idx + 1}`;
    btn.addEventListener("click", () => {
      currentCardIndex = idx;
      isFlipped = false;
      render();
    });
    sliceTray.appendChild(btn);
  });
}

function flipCard() {
  isFlipped = !isFlipped;
  breadCard.classList.toggle("is-flipped", isFlipped);
}

function findNextUneatenIndex(deck, startAfter) {
  for (let offset = 1; offset <= deck.cards.length; offset++) {
    const idx = (startAfter + offset) % deck.cards.length;
    if (!deck.cards[idx].eaten) return idx;
  }
  return (startAfter + 1) % deck.cards.length;
}

function eatCurrentSlice() {
  const deck = getActiveDeck();
  if (!deck || deck.cards.length === 0) return;

  deck.cards[currentCardIndex].eaten = true;
  const allEaten = deck.cards.every((c) => c.eaten);
  playEatSound(allEaten);
  currentCardIndex = findNextUneatenIndex(deck, currentCardIndex);
  isFlipped = false;
  saveDecks();
  render();
}

function keepStudyingSlice() {
  const deck = getActiveDeck();
  if (!deck || deck.cards.length <= 1) {
    isFlipped = false;
    render();
    return;
  }

  // Un-eat if it was eaten and move it to the end of the deck
  const [card] = deck.cards.splice(currentCardIndex, 1);
  card.eaten = false;
  deck.cards.push(card);
  if (currentCardIndex >= deck.cards.length) {
    currentCardIndex = 0;
  }
  isFlipped = false;
  saveDecks();
  render();
}

// --- Smart Offline Note Parser & Topic Generator ---
function generateCardsLocally(rawInput, count) {
  const text = rawInput.trim();
  const lines = text
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean);

  const cards = [];

  // 1. Try parsing structured "Term: Definition" or "Term - Definition" lines
  for (const line of lines) {
    const match = line.match(/^([^:\-–=]{2,80})[:\-–=]\s+(.+)$/);
    if (match) {
      const term = match[1].replace(/^[-*•\d.)\s]+/, "").trim();
      const def = match[2].trim();
      if (term && def) {
        cards.push({
          q: `What is ${term}?`,
          a: def,
          eaten: false,
        });
      }
    }
  }

  // 2. If not enough key-value lines, split prose into sentences
  if (cards.length < count && text.length > 60) {
    const sentences = text
      .split(/(?<=[.!?])\s+/)
      .map((s) => s.trim())
      .filter((s) => s.length > 20);

    for (const sentence of sentences) {
      if (cards.length >= count) break;
      const words = sentence.split(/\s+/);
      if (words.length >= 6) {
        const subject = words.slice(0, Math.min(4, words.length - 3)).join(" ");
        cards.push({
          q: `Explain this concept from your notes: "${subject}..."`,
          a: sentence,
          eaten: false,
        });
      }
    }
  }

  // 3. Topic-based generation if user typed a short topic or needs more slices
  const topic = lines[0].slice(0, 60);
  const topicTemplates = [
    {
      q: `Define "${topic}" in one clear sentence.`,
      a: `${topic} is a core concept defined by its key principles, components, and real-world function.`,
    },
    {
      q: `What are the main building blocks or parts of ${topic}?`,
      a: `Break ${topic} down into its primary inputs, core mechanism, and resulting output.`,
    },
    {
      q: `Why is ${topic} important in practice?`,
      a: `${topic} matters because it solves a specific problem or explains how a system behaves.`,
    },
    {
      q: `Give one concrete real-world example of ${topic}.`,
      a: `Think of an everyday scenario where ${topic} is directly observable or applied.`,
    },
    {
      q: `What is a common misconception about ${topic}?`,
      a: `Learners often confuse surface details of ${topic} with its underlying cause or rule.`,
    },
    {
      q: `How does ${topic} compare to a related concept you already know?`,
      a: `Identify one similarity and one key difference between ${topic} and a neighboring idea.`,
    },
    {
      q: `What happens if a key condition in ${topic} changes or fails?`,
      a: `Tracing edge cases helps test whether you truly understand ${topic}.`,
    },
    {
      q: `Summarize ${topic} as if teaching it to a 10-year-old.`,
      a: `Use simple, jargon-free language to explain the big idea behind ${topic}.`,
    },
  ];

  let templateIdx = 0;
  while (cards.length < count && templateIdx < topicTemplates.length) {
    cards.push({
      q: topicTemplates[templateIdx].q,
      a: topicTemplates[templateIdx].a,
      eaten: false,
    });
    templateIdx++;
  }

  return cards.slice(0, count);
}

// --- Gemini API Generator ---
async function generateCardsWithGemini(rawInput, count, apiKey) {
  const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${encodeURIComponent(
    apiKey
  )}`;

  const prompt = `Create exactly ${count} concise, high-quality study flashcards from the following topic or notes.
Return ONLY a valid JSON array of objects, each with "q" (question) and "a" (answer) string fields. No markdown fences.

Input:
${rawInput}`;

  const res = await fetch(endpoint, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      contents: [{ parts: [{ text: prompt }] }],
      generationConfig: {
        temperature: 0.5,
      },
    }),
  });

  if (!res.ok) {
    const errText = await res.text();
    throw new Error(`Gemini API error (${res.status}): ${errText.slice(0, 140)}`);
  }

  const data = await res.json();
  const text = data?.candidates?.[0]?.content?.parts?.[0]?.text || "";
  const cleaned = text.replace(/```json|```/g, "").trim();
  const parsed = JSON.parse(cleaned);

  if (!Array.isArray(parsed) || parsed.length === 0) {
    throw new Error("Gemini returned an unexpected format.");
  }

  return parsed.slice(0, count).map((item) => ({
    q: String(item.q || "Question"),
    a: String(item.a || "Answer"),
    eaten: false,
  }));
}

function buildDeckTitle(rawInput) {
  const firstLine = rawInput.trim().split(/\r?\n/)[0] || "Custom Bread Deck";
  const cleaned = firstLine.replace(/[:\-–=].*$/, "").trim();
  return cleaned.length > 32 ? `${cleaned.slice(0, 32)}...` : cleaned || "Custom Bread Deck";
}

// Event Listeners
imprintForm.addEventListener("submit", async (e) => {
  e.preventDefault();
  const rawInput = topicInput.value.trim();
  if (!rawInput) return;

  const count = Number(countSelect.value) || 6;
  const mode = modeSelect.value;
  const apiKey = apiKeyInput.value.trim();

  if (mode === "gemini" && !apiKey) {
    setStatus("Please enter a Gemini API key below, or switch Generation to Smart (Auto).", true);
    return;
  }

  imprintBtn.disabled = true;
  setStatus("Toasting Memory Bread slices...");

  try {
    let cards;
    let usedGemini = false;

    if (apiKey && (mode === "gemini" || mode === "auto")) {
      try {
        cards = await generateCardsWithGemini(rawInput, count, apiKey);
        usedGemini = true;
      } catch (err) {
        if (mode === "gemini") throw err;
        cards = generateCardsLocally(rawInput, count);
      }
    } else {
      cards = generateCardsLocally(rawInput, count);
    }

    const newDeck = {
      id: `custom-${Date.now()}`,
      title: buildDeckTitle(rawInput),
      isStarter: false,
      cards,
    };

    decks.unshift(newDeck);
    activeDeckId = newDeck.id;
    currentCardIndex = 0;
    isFlipped = false;
    saveDecks();
    render();
    triggerToastPop();

    setStatus(
      usedGemini
        ? `Baked ${cards.length} AI slices with Gemini!`
        : `Baked ${cards.length} Memory Bread slices!`
    );
    topicInput.value = "";
  } catch (err) {
    setStatus(err.message || "Could not generate flashcards.", true);
  } finally {
    imprintBtn.disabled = false;
  }
});

deckSelect.addEventListener("change", () => {
  activeDeckId = deckSelect.value;
  currentCardIndex = 0;
  isFlipped = false;
  saveDecks();
  render();
});

breadCard.addEventListener("click", flipCard);
breadCard.addEventListener("keydown", (e) => {
  if (e.code === "Space" || e.code === "Enter") {
    e.preventDefault();
    flipCard();
  }
});

eatBtn.addEventListener("click", eatCurrentSlice);
keepBtn.addEventListener("click", keepStudyingSlice);

prevBtn.addEventListener("click", () => {
  const deck = getActiveDeck();
  if (!deck || deck.cards.length === 0) return;
  currentCardIndex = (currentCardIndex - 1 + deck.cards.length) % deck.cards.length;
  isFlipped = false;
  render();
});

nextBtn.addEventListener("click", () => {
  const deck = getActiveDeck();
  if (!deck || deck.cards.length === 0) return;
  currentCardIndex = (currentCardIndex + 1) % deck.cards.length;
  isFlipped = false;
  render();
});

retoatBtn.addEventListener("click", () => {
  const deck = getActiveDeck();
  if (!deck) return;
  deck.cards.forEach((c) => {
    c.eaten = false;
  });
  currentCardIndex = 0;
  isFlipped = false;
  saveDecks();
  render();
  setStatus(`Re-toasted "${deck.title}"! All slices are fresh again.`);
});

deleteDeckBtn.addEventListener("click", () => {
  const deck = getActiveDeck();
  if (!deck || deck.isStarter) return;
  decks = decks.filter((d) => d.id !== deck.id);
  activeDeckId = decks[0].id;
  currentCardIndex = 0;
  isFlipped = false;
  saveDecks();
  render();
  setStatus(`Deleted "${deck.title}".`);
});

shuffleBtn.addEventListener("click", () => {
  const deck = getActiveDeck();
  if (!deck || deck.cards.length < 2) return;
  for (let i = deck.cards.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [deck.cards[i], deck.cards[j]] = [deck.cards[j], deck.cards[i]];
  }
  currentCardIndex = 0;
  isFlipped = false;
  saveDecks();
  render();
  triggerToastPop();
  setStatus(`Shuffled "${deck.title}"!`);
});

soundToggleBtn.addEventListener("click", () => {
  soundEnabled = !soundEnabled;
  localStorage.setItem("ankipan_sound_v1", String(soundEnabled));
  updateSoundButton();
  if (soundEnabled) playTone(587.33, 0.08, "sine", 0.07);
});

document.querySelectorAll(".chip-btn").forEach((btn) => {
  btn.addEventListener("click", () => {
    const key = btn.dataset.sample;
    if (key && SAMPLE_NOTES[key]) {
      topicInput.value = SAMPLE_NOTES[key];
      topicInput.focus();
    }
  });
});

// Keyboard shortcuts when not typing in inputs
document.addEventListener("keydown", (e) => {
  const tag = document.activeElement?.tagName;
  if (tag === "TEXTAREA" || tag === "INPUT" || tag === "SELECT") return;

  if (e.code === "Space") {
    e.preventDefault();
    flipCard();
  } else if (e.key === "ArrowRight") {
    nextBtn.click();
  } else if (e.key === "ArrowLeft") {
    prevBtn.click();
  } else if (e.key.toLowerCase() === "e") {
    eatBtn.click();
  } else if (e.key.toLowerCase() === "k") {
    keepBtn.click();
  }
});

// Initial render
render();
