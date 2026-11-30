const PLAYER_MAX_HP = 30;
const ENEMY_MAX_HP = 20;

const elements = {
  answerCm: document.querySelector("#answer-cm"),
  answerMm: document.querySelector("#answer-mm"),
  answerMmGroup: document.querySelector("#answer-mm-group"),
  answerForm: document.querySelector("#answer-form"),
  enemyHpBar: document.querySelector("#enemy-hp-bar"),
  enemyHpText: document.querySelector("#enemy-hp-text"),
  enemyName: document.querySelector("#enemy-name"),
  enemyProgress: document.querySelector(".enemy .health-track"),
  message: document.querySelector("#message"),
  playerHpBar: document.querySelector("#player-hp-bar"),
  playerHpText: document.querySelector("#player-hp-text"),
  playerProgress: document.querySelector(".hero .health-track"),
  question: document.querySelector("#question"),
  questionLabel: document.querySelector("#question-label"),
  restartButton: document.querySelector("#restart-button"),
  ruler: document.querySelector("#ruler"),
  score: document.querySelector("#score"),
  startButton: document.querySelector("#start-button"),
  submitButton: document.querySelector("#submit-button"),
};

const enemies = [
  { name: "スライム", art: "slime", hp: 20 },
  { name: "コケモリ", art: "goblin", hp: 24 },
  { name: "そらドラゴン", art: "dragon", hp: 30 },
];

let playerHp = PLAYER_MAX_HP;
let enemyHp = ENEMY_MAX_HP;
let enemyMaxHp = ENEMY_MAX_HP;
let level = 1;
let correctAnswers = 0;
let currentAnswer = null;
let gameActive = false;

function createQuestion() {
  const centimeters = Math.floor(Math.random() * (level === 1 ? 10 : 9)) + 1;
  const millimeters = level === 1 ? 0 : Math.floor(Math.random() * 9) + 1;
  const totalMillimeters = centimeters * 10 + millimeters;

  currentAnswer = { centimeters, millimeters };
  elements.questionLabel.textContent = level === 1
    ? "ものさしを見て、cmで答えよう"
    : "ものさしを見て、cmとmmで答えよう";
  elements.question.textContent = "この長さは？";
  elements.answerMmGroup.hidden = level === 1;
  elements.answerCm.required = true;
  elements.answerMm.required = level > 1;
  elements.answerMm.disabled = !gameActive || level === 1;
  elements.ruler.hidden = false;
  elements.ruler.setAttribute(
    "aria-label",
    `ものさしの0から${centimeters}センチ${millimeters ? `${millimeters}ミリ` : ""}までの長さ`
  );
  elements.ruler.innerHTML = createRuler(totalMillimeters, level > 1);
  elements.answerCm.value = "";
  elements.answerMm.value = "";
}

function createRuler(lengthInMillimeters, showMillimeterTicks) {
  const startX = 25;
  const millimeterWidth = 3.2;
  const endX = startX + lengthInMillimeters * millimeterWidth;
  const ticks = [];

  for (let millimeter = 0; millimeter <= 100; millimeter += showMillimeterTicks ? 1 : 10) {
    const x = startX + millimeter * millimeterWidth;
    const isCentimeter = millimeter % 10 === 0;
    const isHalfCentimeter = millimeter % 5 === 0;
    const tickLength = isCentimeter ? 25 : isHalfCentimeter ? 17 : 10;

    ticks.push(
      `<line x1="${x}" y1="53" x2="${x}" y2="${53 + tickLength}" stroke="#735d32" stroke-width="${isCentimeter ? 1.6 : 1}" />`
    );
    if (isCentimeter) {
      ticks.push(`<text x="${x}" y="91" text-anchor="middle" fill="#584a2c" font-size="12">${millimeter / 10}</text>`);
    }
  }

  return `
    <svg viewBox="0 0 370 100" aria-hidden="true">
      <line x1="${startX}" y1="31" x2="${endX}" y2="31" stroke="#4169e1" stroke-width="4" stroke-linecap="round" />
      <line x1="${startX}" y1="24" x2="${startX}" y2="39" stroke="#4169e1" stroke-width="3" />
      <line x1="${endX}" y1="24" x2="${endX}" y2="53" stroke="#4169e1" stroke-width="3" />
      <rect x="${startX - 6}" y="53" width="326" height="42" rx="3" fill="#f3d98b" stroke="#d4b75e" />
      ${ticks.join("")}
    </svg>
  `;
}

function createEnemyArt(type) {
  const creatures = {
    slime: `
      <path d="M29 117c0-15 10-24 13-42 3-22 17-38 39-38s36 16 39 38c3 18 13 27 13 42 0 18-21 27-52 27s-52-9-52-27z" fill="#54c8c0" stroke="#287f81" stroke-width="5" />
      <path d="M48 51 39 34l22 10m45 0 22-10-9 19" fill="#73ded2" stroke="#287f81" stroke-width="4" stroke-linejoin="round" />
      <ellipse cx="72" cy="82" rx="5" ry="8" fill="#173f50" /><ellipse cx="99" cy="82" rx="5" ry="8" fill="#173f50" />
      <path d="m68 103 8 7 8-7 8 7 8-7 8 7" fill="none" stroke="#fff4d2" stroke-width="5" stroke-linecap="round" stroke-linejoin="round" />
      <circle cx="62" cy="94" r="4" fill="#f28d91" /><circle cx="109" cy="94" r="4" fill="#f28d91" />
    `,
    goblin: `
      <path d="m42 56-23-18 7 38 22 5m61-25 23-18-7 38-22 5" fill="#82b864" stroke="#4b7843" stroke-width="5" stroke-linejoin="round" />
      <path d="M43 116c-3-19 0-48 18-62 8-6 28-6 36 0 18 14 21 43 18 62l-12 22H54z" fill="#a5ce70" stroke="#4b7843" stroke-width="5" />
      <path d="m59 54 5-17 11 15m15 0 11-15 5 17" fill="#e5c968" stroke="#8b713b" stroke-width="4" stroke-linejoin="round" />
      <path d="m59 81 18 4m15 0 18-4" stroke="#334532" stroke-width="6" stroke-linecap="round" />
      <circle cx="69" cy="90" r="4" fill="#fff3c2" /><circle cx="100" cy="90" r="4" fill="#fff3c2" />
      <path d="m71 108 8-5 8 5 8-5 8 5" fill="none" stroke="#fff4d2" stroke-width="4" stroke-linecap="round" />
    `,
    dragon: `
      <path d="m54 73-36-35 7 54 31 16m54-35 36-35-7 54-31 16" fill="#9b78c7" stroke="#594677" stroke-width="5" stroke-linejoin="round" />
      <path d="M40 118c-4-20 1-49 20-62 13-9 31-9 44 0 19 13 24 42 20 62l-15 21H55z" fill="#a98bd1" stroke="#594677" stroke-width="5" />
      <path d="m54 55 5-20 15 16m17 0 15-16 5 20" fill="#c6a9e3" stroke="#594677" stroke-width="4" stroke-linejoin="round" />
      <path d="m60 82 18 5m14 0 18-5" stroke="#433758" stroke-width="6" stroke-linecap="round" />
      <ellipse cx="69" cy="91" rx="4" ry="6" fill="#f5d875" /><ellipse cx="101" cy="91" rx="4" ry="6" fill="#f5d875" />
      <path d="m73 110 7-5 7 5 7-5 7 5" fill="none" stroke="#fff4d2" stroke-width="4" stroke-linecap="round" />
    `,
  };
  const creature = creatures[type] ?? creatures.slime;

  return `
    <svg viewBox="0 0 160 160" aria-hidden="true">
      <ellipse cx="82" cy="146" rx="48" ry="9" fill="#48734b" opacity=".28" />
      ${creature}
    </svg>
  `;
}

function updateHealth() {
  elements.playerHpText.textContent = `${playerHp} / ${PLAYER_MAX_HP}`;
  elements.playerHpBar.style.width = `${(playerHp / PLAYER_MAX_HP) * 100}%`;
  elements.playerProgress.setAttribute("aria-valuenow", String(playerHp));

  elements.enemyHpText.textContent = `${enemyHp} / ${enemyMaxHp}`;
  elements.enemyHpBar.style.width = `${(enemyHp / enemyMaxHp) * 100}%`;
  elements.enemyProgress.setAttribute("aria-valuemax", String(enemyMaxHp));
  elements.enemyProgress.setAttribute("aria-valuenow", String(enemyHp));
}

function setAnswering(enabled) {
  elements.answerCm.disabled = !enabled;
  elements.answerMm.disabled = !enabled || level === 1;
  elements.submitButton.disabled = !enabled;
  if (enabled) {
    elements.answerCm.focus();
  }
}

function loadEnemy() {
  const enemy = enemies[Math.min(level - 1, enemies.length - 1)];
  enemyMaxHp = enemy.hp + Math.max(0, level - enemies.length) * 4;
  enemyHp = enemyMaxHp;
  elements.enemyName.textContent = enemy.name;
  elements.enemyProgress.setAttribute("aria-label", `${enemy.name}のHP`);
  document.querySelector("#enemy-art").innerHTML = createEnemyArt(enemy.art);
  elements.ruler.hidden = true;
  elements.question.textContent = "準備はいい？";
  updateHealth();
}

function finishGame(won) {
  gameActive = false;
  setAnswering(false);
  elements.question.textContent = won ? "クエストクリア！" : "ゲームオーバー";
  elements.ruler.hidden = true;
  elements.message.textContent = won
    ? "すべてのモンスターをたおした！"
    : "HPがなくなってしまった……";
  elements.score.textContent = `正解数：${correctAnswers}`;
  elements.score.hidden = false;
  elements.restartButton.hidden = false;
}

function advanceAfterVictory() {
  if (level >= 3) {
    finishGame(true);
    return;
  }

  level += 1;
  document.querySelector("#level").textContent = String(level);
  loadEnemy();
  elements.message.textContent = `${elements.enemyName.textContent}があらわれた！`;
  createQuestion();
}

function startGame() {
  playerHp = PLAYER_MAX_HP;
  level = 1;
  correctAnswers = 0;
  gameActive = true;
  elements.score.hidden = true;
  elements.restartButton.hidden = true;
  elements.startButton.hidden = true;
  document.querySelector("#level").textContent = "1";
  loadEnemy();
  createQuestion();
  elements.message.textContent = "モンスターがあらわれた！問題に答えて攻撃しよう。";
  setAnswering(true);
}

elements.startButton.addEventListener("click", startGame);
elements.restartButton.addEventListener("click", startGame);

elements.answerForm.addEventListener("submit", (event) => {
  event.preventDefault();
  if (!gameActive || currentAnswer === null || elements.answerCm.value === "") return;

  const answeredCentimeters = Number(elements.answerCm.value);
  const answeredMillimeters = level === 1 ? 0 : Number(elements.answerMm.value);
  if (level > 1 && elements.answerMm.value === "") return;

  if (
    answeredCentimeters === currentAnswer.centimeters &&
    answeredMillimeters === currentAnswer.millimeters
  ) {
    correctAnswers += 1;
    enemyHp = Math.max(0, enemyHp - 10);
    elements.message.textContent = "せいかい！モンスターに10ダメージ！";
    updateHealth();

    if (enemyHp === 0) {
      if (level >= 3) {
        finishGame(true);
      } else {
        advanceAfterVictory();
      }
      return;
    }

    createQuestion();
  } else {
    playerHp = Math.max(0, playerHp - 5);
    const correctAnswer = level === 1
      ? `${currentAnswer.centimeters}cm`
      : `${currentAnswer.centimeters}cm ${currentAnswer.millimeters}mm`;
    elements.message.textContent = `ざんねん！正解は ${correctAnswer}。5ダメージを受けた！`;
    updateHealth();

    if (playerHp === 0) {
      finishGame(false);
      return;
    }
    createQuestion();
  }

  elements.answerCm.value = "";
  elements.answerMm.value = "";
  elements.answerCm.focus();
});
