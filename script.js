const PLAYER_MAX_HP = 30;
const ENEMY_MAX_HP = 20;

const elements = {
  answer: document.querySelector("#answer"),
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
  restartButton: document.querySelector("#restart-button"),
  score: document.querySelector("#score"),
  startButton: document.querySelector("#start-button"),
  submitButton: document.querySelector("#submit-button"),
};

const enemies = [
  { name: "スライム", icon: "👾", hp: 20 },
  { name: "ゴブリン", icon: "👺", hp: 24 },
  { name: "ドラゴン", icon: "🐉", hp: 30 },
];

let playerHp = PLAYER_MAX_HP;
let enemyHp = ENEMY_MAX_HP;
let enemyMaxHp = ENEMY_MAX_HP;
let level = 1;
let correctAnswers = 0;
let currentAnswer = null;
let gameActive = false;

function createQuestion() {
  const max = Math.min(10 + level * 2, 30);
  const first = Math.floor(Math.random() * max) + 1;
  const second = Math.floor(Math.random() * max) + 1;
  const operation = Math.random() < 0.5 ? "+" : "−";
  const left = operation === "+" ? first : Math.max(first, second);
  const right = operation === "+" ? second : Math.min(first, second);

  currentAnswer = operation === "+" ? left + right : left - right;
  elements.question.textContent = `${left} ${operation} ${right} = ?`;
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
  elements.answer.disabled = !enabled;
  elements.submitButton.disabled = !enabled;
  if (enabled) {
    elements.answer.value = "";
    elements.answer.focus();
  }
}

function loadEnemy() {
  const enemy = enemies[Math.min(level - 1, enemies.length - 1)];
  enemyMaxHp = enemy.hp + Math.max(0, level - enemies.length) * 4;
  enemyHp = enemyMaxHp;
  elements.enemyName.textContent = enemy.name;
  elements.enemyProgress.setAttribute("aria-label", `${enemy.name}のHP`);
  document.querySelector("#enemy-art").textContent = enemy.icon;
  elements.question.textContent = "準備はいい？";
  updateHealth();
}

function finishGame(won) {
  gameActive = false;
  setAnswering(false);
  elements.question.textContent = won ? "クエストクリア！" : "ゲームオーバー";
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
  if (!gameActive || currentAnswer === null || elements.answer.value === "") return;

  const answer = Number(elements.answer.value);
  if (answer === currentAnswer) {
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
    elements.message.textContent = `ざんねん！正解は ${currentAnswer}。5ダメージを受けた！`;
    updateHealth();

    if (playerHp === 0) {
      finishGame(false);
      return;
    }
    createQuestion();
  }

  elements.answer.value = "";
  elements.answer.focus();
});
