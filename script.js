// Jogo da memória
const ANIMAIS = ["🐶", "🐱", "🦊", "🐼", "🐸", "🦁", "🐵", "🐙", "🦉", "🐢"];
const $ = (id) => document.getElementById(id);
const board = $("board");

let first = null;
let locked = false;
let moves = 0;
let matches = 0;
let pairs = 8;
let seconds = 0;
let timerId = null;

function shuffle(list) {
  const a = [...list];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

function bestKey() { return `memoria-recorde-${pairs}`; }

function loadBest() {
  try { return localStorage.getItem(bestKey()); } catch (e) { return null; }
}

function saveBest(value) {
  try { localStorage.setItem(bestKey(), String(value)); } catch (e) { /* ignora */ }
}

function showBest() {
  const b = loadBest();
  $("best").textContent = b ? b : "-";
}

function stopTimer() { clearInterval(timerId); timerId = null; }

function startTimer() {
  if (timerId) return;
  timerId = setInterval(() => {
    seconds += 1;
    $("time").textContent = `${seconds}s`;
  }, 1000);
}

function newGame() {
  stopTimer();
  pairs = parseInt($("level").value, 10);
  first = null; locked = false; moves = 0; matches = 0; seconds = 0;
  $("moves").textContent = "0";
  $("time").textContent = "0s";
  $("msg").textContent = "";
  showBest();

  board.style.gridTemplateColumns = `repeat(${pairs === 10 ? 5 : 4}, 1fr)`;
  board.innerHTML = "";

  const deck = shuffle([...ANIMAIS.slice(0, pairs), ...ANIMAIS.slice(0, pairs)]);
  deck.forEach((emoji) => {
    const card = document.createElement("button");
    card.className = "card";
    card.dataset.emoji = emoji;
    card.setAttribute("aria-label", "Carta virada para baixo");
    card.innerHTML = `<span class="inner"><span class="face top">?</span><span class="face bottom">${emoji}</span></span>`;
    card.addEventListener("click", () => flip(card));
    board.appendChild(card);
  });
}

function flip(card) {
  if (locked || card === first || card.classList.contains("matched")) return;
  startTimer();
  card.classList.add("flipped");
  card.setAttribute("aria-label", `Carta ${card.dataset.emoji}`);

  if (!first) { first = card; return; }

  moves += 1;
  $("moves").textContent = moves;

  if (first.dataset.emoji === card.dataset.emoji) {
    first.classList.add("matched");
    card.classList.add("matched");
    first = null;
    matches += 1;
    if (matches === pairs) win();
  } else {
    locked = true;
    const a = first;
    first = null;
    setTimeout(() => {
      a.classList.remove("flipped");
      card.classList.remove("flipped");
      a.setAttribute("aria-label", "Carta virada para baixo");
      card.setAttribute("aria-label", "Carta virada para baixo");
      locked = false;
    }, 800);
  }
}

function win() {
  stopTimer();
  const b = parseInt(loadBest(), 10);
  if (!b || moves < b) {
    saveBest(moves);
    $("msg").textContent = `Novo recorde: ${moves} jogadas em ${seconds}s!`;
  } else {
    $("msg").textContent = `Você ganhou em ${moves} jogadas e ${seconds}s!`;
  }
  showBest();
}

$("new").addEventListener("click", newGame);
$("level").addEventListener("change", newGame);
newGame();
