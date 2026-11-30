const PLAYER_MAX_HP = 30;
const ENEMY_MAX_HP = 20;

const elements = {
  answerCm: document.querySelector("#answer-cm"),
  answerMm: document.querySelector("#answer-mm"),
  answerMmGroup: document.querySelector("#answer-mm-group"),
  answerForm: document.querySelector("#answer-form"),
  battlefield: document.querySelector(".battlefield"),
  enemyHpBar: document.querySelector("#enemy-hp-bar"),
  enemyHpText: document.querySelector("#enemy-hp-text"),
  enemyName: document.querySelector("#enemy-name"),
  enemyCharacter: document.querySelector(".enemy"),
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
  { name: "黒炎機竜ガルド", art: "robot", hp: 36 },
  { name: "蒼骸竜ネクロス", art: "zombie", hp: 42 },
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
  if (type === "dragon") return createDragonArt();
  if (type === "robot") return createRobotArt();
  if (type === "zombie") return createZombieArt();

  const creatures = {
    slime: `
      <path d="m52 70-12-27 32 17m65 10 14-27-33 17" fill="#287e81" stroke="#174c5a" stroke-width="6" stroke-linejoin="round" />
      <path d="M27 166c-1-20 14-31 23-53 9-20 20-60 61-61 36-1 48 36 52 61 4 25 25 34 21 58-4 23-38 34-77 33-42-1-78-11-80-38z" fill="url(#enemy-body)" stroke="#174c5a" stroke-width="6" />
      <path d="M52 119c10-20 22-39 45-42-12 17-15 30-16 45-12 1-22 0-29-3z" fill="#d9fff0" opacity=".45" />
      <path d="m71 108 22 8m16 0 22-8" stroke="#103b4d" stroke-width="8" stroke-linecap="round" />
      <ellipse cx="82" cy="117" rx="5" ry="8" fill="#fff3cc" /><ellipse cx="120" cy="117" rx="5" ry="8" fill="#fff3cc" />
      <ellipse cx="84" cy="117" rx="2" ry="5" fill="#152b3f" /><ellipse cx="122" cy="117" rx="2" ry="5" fill="#152b3f" />
      <path d="m77 148 11 8 10-8 10 8 11-8 10 8" fill="none" stroke="#e8fff3" stroke-width="5" stroke-linecap="round" stroke-linejoin="round" />
      <circle cx="59" cy="137" r="5" fill="#f28d91" opacity=".8" /><circle cx="146" cy="137" r="5" fill="#f28d91" opacity=".8" />
      <path d="m115 68 9 13" stroke="#f0fff2" stroke-opacity=".75" stroke-width="4" stroke-linecap="round" />
    `,
    goblin: `
      <path d="m52 70-37-29 14 56 28 9m80-36 37-29-14 56-28 9" fill="#81a94d" stroke="#384c36" stroke-width="7" stroke-linejoin="round" />
      <path d="M43 170c-7-35 3-78 27-99 19-17 54-15 72 4 19 21 23 63 13 94l-25 28-64-4z" fill="url(#enemy-body)" stroke="#384c36" stroke-width="7" stroke-linejoin="round" />
      <path d="m62 80 7-27 17 22m27-1 21-24 5 33" fill="#d5aa55" stroke="#694c38" stroke-width="5" stroke-linejoin="round" />
      <path d="m60 112 29 5m18 0 30-8" stroke="#263b32" stroke-width="9" stroke-linecap="round" />
      <ellipse cx="77" cy="122" rx="6" ry="8" fill="#ffd968" /><ellipse cx="123" cy="120" rx="6" ry="8" fill="#ffd968" />
      <ellipse cx="80" cy="122" rx="2" ry="6" fill="#252d32" /><ellipse cx="126" cy="120" rx="2" ry="6" fill="#252d32" />
      <path d="m83 148 12-7 10 8 11-8 12 7-8 18H90z" fill="#633f3b" stroke="#3b3033" stroke-width="4" />
      <path d="m92 147 5 10 5-10 6 10 5-10" fill="#fff2d6" />
      <path d="m54 151-18 14m111-15 20 10" stroke="#536e3c" stroke-width="10" stroke-linecap="round" />
      <path d="m50 172 15 2m77 1 15-3" stroke="#e1c66c" stroke-width="5" stroke-linecap="round" />
      <path d="m139 92 10 8" stroke="#f1d0a0" stroke-width="4" stroke-linecap="round" />
    `,
  };
  const creature = creatures[type] ?? creatures.slime;
  const palettes = {
    slime: ["#8bf5d7", "#37acb2", "#176178"],
    goblin: ["#d9db82", "#86ad50", "#3b633f"],
    dragon: ["#d7adf4", "#8263b2", "#483c78"],
  };
  const [highlight, midtone, shadow] = palettes[type] ?? palettes.slime;

  return `
    <svg viewBox="0 0 220 220" aria-hidden="true">
      <defs>
        <linearGradient id="enemy-body" x1=".15" y1="0" x2=".8" y2="1">
          <stop stop-color="${highlight}" />
          <stop offset=".52" stop-color="${midtone}" />
          <stop offset="1" stop-color="${shadow}" />
        </linearGradient>
      </defs>
      <ellipse cx="111" cy="205" rx="69" ry="11" fill="#294a3e" opacity=".36" />
      <g class="enemy-creature enemy-creature-${type}">${creature}</g>
    </svg>
  `;
}

function createDragonArt() {
  return `
    <svg class="dragon-art" viewBox="0 0 360 360" aria-hidden="true">
      <defs>
        <linearGradient id="dragon-obsidian" x1=".15" y1="0" x2=".82" y2="1">
          <stop stop-color="#52505c" />
          <stop offset=".24" stop-color="#1e202b" />
          <stop offset=".7" stop-color="#090d18" />
          <stop offset="1" stop-color="#3b1820" />
        </linearGradient>
        <linearGradient id="dragon-wing" x1="0" y1="0" x2=".9" y2="1">
          <stop stop-color="#392b3b" />
          <stop offset=".55" stop-color="#171522" />
          <stop offset="1" stop-color="#761e27" />
        </linearGradient>
        <linearGradient id="dragon-horn" x1="0" y1="0" x2="1" y2="1">
          <stop stop-color="#d4c6a9" />
          <stop offset=".45" stop-color="#635d60" />
          <stop offset="1" stop-color="#1c1c27" />
        </linearGradient>
        <radialGradient id="dragon-aura">
          <stop stop-color="#ff6a1a" stop-opacity=".85" />
          <stop offset=".42" stop-color="#bb2224" stop-opacity=".38" />
          <stop offset="1" stop-color="#411523" stop-opacity="0" />
        </radialGradient>
        <pattern id="dragon-scales" width="18" height="14" patternUnits="userSpaceOnUse">
          <path d="M0 1 8 5l8-4 1 8-9 5-9-5z" fill="none" stroke="#89909b" stroke-opacity=".2" stroke-width="1.2" />
        </pattern>
        <filter id="dragon-glow" x="-80%" y="-80%" width="260%" height="260%">
          <feGaussianBlur stdDeviation="4" result="blur" />
          <feMerge><feMergeNode in="blur" /><feMergeNode in="SourceGraphic" /></feMerge>
        </filter>
        <filter id="dragon-aura-blur" x="-70%" y="-70%" width="240%" height="240%">
          <feGaussianBlur stdDeviation="13" />
        </filter>
      </defs>
      <ellipse cx="209" cy="339" rx="123" ry="13" fill="#351b22" opacity=".48" />
      <ellipse cx="198" cy="150" rx="160" ry="153" fill="url(#dragon-aura)" filter="url(#dragon-aura-blur)" />

      <g fill="url(#dragon-wing)" stroke="#090d18" stroke-width="8" stroke-linejoin="round">
        <path d="M176 156C126 111 79 42 19 20c22 50 6 83 21 131-22-12-29-28-38-48 5 64 43 112 104 136l83-36z" />
        <path d="M190 145c45-57 86-100 148-121-17 48-3 83-15 129 19-9 30-28 37-45-3 64-36 109-99 139l-89-38z" />
      </g>
      <g fill="none" stroke="#8b5360" stroke-opacity=".68" stroke-width="3">
        <path d="M176 158 40 24m136 134L45 151m131 7L77 54m113 91L337 27m-147 118 130 6m-130-6 104-89" />
      </g>
      <g fill="none" stroke="#ff4c1e" stroke-width="3" opacity=".74" filter="url(#dragon-glow)">
        <path d="m115 104 26 20-13 22 28 20m52-83-24 20 17 20-24 17m62-47-21 24 16 17" />
      </g>

      <path d="M210 228c35 14 72 40 119 100l-56-15-21 26-23-44-31-19-33-15z" fill="url(#dragon-obsidian)" stroke="#090d18" stroke-width="8" stroke-linejoin="round" />
      <path d="m265 280 10 18 13-18 12 22 12-17" fill="#b8a18e" stroke="#17131a" stroke-width="4" stroke-linejoin="round" />
      <path d="m210 234 38 12 23 37-24 22-40-18-28-31z" fill="url(#dragon-scales)" opacity=".8" />
      <path d="m247 266 13 8 10-10 13 8" fill="none" stroke="#ff451b" stroke-width="4" filter="url(#dragon-glow)" />

      <path d="M151 158c20-28 35-51 64-49 31 2 47 29 49 61l20 52-32 58-62-5-40-40 12-48z" fill="url(#dragon-obsidian)" stroke="#080b14" stroke-width="9" stroke-linejoin="round" />
      <path d="m155 169 28 17-12 20 31 14-9 24 32 17m-3-137-10 27 18 15-13 23 29 18" fill="none" stroke="#f53b1c" stroke-width="5" stroke-linecap="round" stroke-linejoin="round" filter="url(#dragon-glow)" />
      <path d="M156 158c28-31 70-41 91-14 17 22 23 66 16 103l-12 25-25-16 10-34-32-12 9-27-33-13z" fill="url(#dragon-scales)" opacity=".86" />
      <g fill="#080b14" stroke="#56515b" stroke-width="3" stroke-linejoin="round">
        <path d="m177 126-8-27 24 20m17-11-3-32 28 31m11 10 10-26 13 36m-93 73-16-18 4 27m110 8 20-14-11 24" />
      </g>

      <path d="M183 142c-29-8-50-23-68-42-13-14-30-13-49-7l19-24-36-16 51-4-7-31 32 25 22-28 8 41c26 1 43 17 48 38l-8 41z" fill="url(#dragon-obsidian)" stroke="#080b14" stroke-width="8" stroke-linejoin="round" />
      <path d="m118 80 7-44 22 33m-49-19 2-29 27 26" fill="none" stroke="url(#dragon-horn)" stroke-width="12" stroke-linecap="round" stroke-linejoin="round" />
      <path d="M76 84c21-15 48-16 70-2l21 21-24 20-54-9-30-17z" fill="#30303a" stroke="#10121b" stroke-width="5" stroke-linejoin="round" />
      <path d="m111 85 31-4 20 14-32 7-19-6z" fill="#ff431e" filter="url(#dragon-glow)" />
      <path d="m118 88 17-2 10 5-17 4z" fill="#fff1bd" />
      <path d="m62 91 23 4 23 9-31 4-24-9z" fill="#11141d" stroke="#080b14" stroke-width="4" />
      <path d="m66 99 11 4 7 11 7-8 9 10 6-8 8 11" fill="none" stroke="#d8c6b5" stroke-width="4" stroke-linejoin="round" />
      <path d="m89 112 7 15m13-12 3 16m14-14-1 13" stroke="#f2d5a5" stroke-width="3" stroke-linecap="round" />
      <path d="m165 121 18-21 13 26m-45 50-17 19 6-27m92 42 16 17-24-4" fill="none" stroke="url(#dragon-horn)" stroke-width="8" stroke-linecap="round" stroke-linejoin="round" />

      <g class="dragon-embers" fill="#ffb12e" filter="url(#dragon-glow)">
        <path d="m38 170 5-11 4 11 10 4-10 4-4 12-5-12-10-4zm249-86 4-10 4 10 9 4-9 3-4 11-4-11-9-3zm-93 6 3-8 3 8 8 3-8 3-3 8-3-8-7-3z" />
        <circle cx="69" cy="149" r="3" /><circle cx="297" cy="187" r="4" /><circle cx="323" cy="118" r="3" />
        <circle cx="104" cy="45" r="2.5" /><circle cx="271" cy="58" r="2.5" /><circle cx="51" cy="116" r="2" />
      </g>
      <path d="m185 146 12 9-8 12 19 9m-64-69 11 7-6 12" fill="none" stroke="#ff9e26" stroke-width="3" filter="url(#dragon-glow)" />
    </svg>
  `;
}

function createRobotArt() {
  return `
    <svg class="robot-art" viewBox="0 0 360 360" aria-hidden="true">
      <defs>
        <linearGradient id="robot-armor" x1=".1" y1="0" x2=".9" y2="1">
          <stop stop-color="#73747b" />
          <stop offset=".2" stop-color="#292c36" />
          <stop offset=".7" stop-color="#10131d" />
          <stop offset="1" stop-color="#501c24" />
        </linearGradient>
        <linearGradient id="robot-wing" x1="0" y1="0" x2="1" y2="1">
          <stop stop-color="#4a3039" />
          <stop offset=".5" stop-color="#171923" />
          <stop offset="1" stop-color="#090d15" />
        </linearGradient>
        <radialGradient id="robot-reactor">
          <stop stop-color="#fff3a1" />
          <stop offset=".22" stop-color="#ff6a1e" />
          <stop offset=".55" stop-color="#d11d20" />
          <stop offset="1" stop-color="#70151f" stop-opacity=".2" />
        </radialGradient>
        <filter id="robot-glow" x="-80%" y="-80%" width="260%" height="260%">
          <feGaussianBlur stdDeviation="5" result="blur" />
          <feMerge><feMergeNode in="blur" /><feMergeNode in="SourceGraphic" /></feMerge>
        </filter>
      </defs>
      <ellipse cx="208" cy="340" rx="122" ry="13" fill="#351b22" opacity=".48" />
      <circle cx="206" cy="159" r="151" fill="#ee351d" opacity=".2" filter="url(#robot-glow)" />
      <g fill="url(#robot-wing)" stroke="#090b13" stroke-width="9" stroke-linejoin="round">
        <path d="M170 160 19 24l34 106-39-22c18 68 57 112 131 133l51-39z" />
        <path d="m197 147 142-123-25 106 39-22c-16 67-51 108-125 133l-52-38z" />
      </g>
      <g fill="none" stroke="#89909b" stroke-opacity=".6" stroke-width="5">
        <path d="m171 160-132-125m132 125L41 150m156-3L326 30m-129 117 124 5" />
        <path d="m54 60 14 12-9 12m-5 41 13 13-9 12m253-90-15 12 9 12m6 42-13 13 8 12" />
      </g>
      <path d="M208 229c38 17 74 47 119 105l-56-14-20 27-25-47-31-18-33-14z" fill="url(#robot-armor)" stroke="#080b13" stroke-width="9" stroke-linejoin="round" />
      <path d="m270 287 10 18 13-18 12 22 12-17" fill="#a5a9ae" stroke="#181820" stroke-width="5" stroke-linejoin="round" />
      <path d="M158 151c16-34 51-53 86-42 31 10 44 43 41 76l18 42-32 48-73-7-43-42 10-42z" fill="url(#robot-armor)" stroke="#080b13" stroke-width="10" stroke-linejoin="round" />
      <path d="m160 165 27 16-13 20 32 14-9 23 30 23m5-148-15 27 19 16-14 22 31 20" fill="none" stroke="#ff421c" stroke-width="6" stroke-linecap="round" stroke-linejoin="round" filter="url(#robot-glow)" />
      <path d="m185 167 23-22 35 8 16 34-17 33-37 4-24-25z" fill="#151923" stroke="#9e2931" stroke-width="5" />
      <circle cx="224" cy="190" r="28" fill="url(#robot-reactor)" filter="url(#robot-glow)" />
      <circle cx="224" cy="190" r="11" fill="#fff3a1" />
      <path d="m204 154 20-20 21 20m-43 72 22 17 22-18m-70-34-18 5m92-5 19 5" fill="none" stroke="#9da5ad" stroke-width="5" stroke-linecap="round" />
      <path d="m166 131-9-28 25 19m39-20-4-34 29 32m23 9 12-27 13 39m-116 83-18-15 5 26m123 0 22-16-12 26" fill="#121620" stroke="#65666c" stroke-width="5" stroke-linejoin="round" />
      <path d="M179 117c-25-8-45-27-63-48-14-16-29-17-48-13l18-24-34-15 52-6-5-27 32 23 21-24 10 39c28-1 48 16 54 41l-13 42z" fill="url(#robot-armor)" stroke="#090b13" stroke-width="9" stroke-linejoin="round" />
      <path d="m113 69 8-43 22 30m-48-18 2-29 26 25" fill="none" stroke="#b7a99a" stroke-width="12" stroke-linecap="round" stroke-linejoin="round" />
      <path d="M77 82c21-17 48-17 70-3l20 20-26 22-55-11-24-14z" fill="#242833" stroke="#090b13" stroke-width="6" />
      <path d="m114 83 31-4 19 13-32 8-19-6z" fill="#ff421c" filter="url(#robot-glow)" />
      <path d="m121 86 17-2 9 5-18 4z" fill="#fff5c3" />
      <path d="m60 93 23 4 25 9-33 5-25-10z" fill="#11151d" stroke="#080b13" stroke-width="5" />
      <path d="m65 100 11 4 7 11 7-8 9 10 6-8 8 11" fill="none" stroke="#c3c4c7" stroke-width="4" />
      <path d="m169 105-18-13m59 65 15-10 15 11m-49 57 17 8-6 14m43-30 20 8" fill="none" stroke="#ff4a1f" stroke-width="4" filter="url(#robot-glow)" />
      <g class="robot-embers" fill="#ffb12e" filter="url(#robot-glow)">
        <path d="m40 169 5-11 4 11 10 4-10 4-4 12-5-12-10-4zm251-92 4-10 4 10 9 4-9 3-4 11-4-11-9-3zm-93 8 3-8 3 8 8 3-8 3-3 8-3-8-7-3z" />
        <circle cx="70" cy="147" r="3" /><circle cx="298" cy="186" r="4" /><circle cx="324" cy="117" r="3" />
        <circle cx="105" cy="45" r="2.5" /><circle cx="270" cy="59" r="2.5" />
      </g>
    </svg>
  `;
}

function createZombieArt() {
  return `
    <svg class="zombie-art" viewBox="0 0 360 360" aria-hidden="true">
      <defs>
        <linearGradient id="zombie-armor" x1=".1" y1="0" x2=".9" y2="1">
          <stop stop-color="#555861" />
          <stop offset=".28" stop-color="#242831" />
          <stop offset=".72" stop-color="#10151f" />
          <stop offset="1" stop-color="#293b43" />
        </linearGradient>
        <linearGradient id="zombie-flesh" x1="0" y1="0" x2="1" y2="1">
          <stop stop-color="#d0d5c1" />
          <stop offset=".5" stop-color="#788c87" />
          <stop offset="1" stop-color="#303d47" />
        </linearGradient>
        <radialGradient id="zombie-glow">
          <stop stop-color="#eaffff" />
          <stop offset=".3" stop-color="#64efff" />
          <stop offset="1" stop-color="#1b8fa8" stop-opacity="0" />
        </radialGradient>
        <filter id="zombie-light" x="-80%" y="-80%" width="260%" height="260%">
          <feGaussianBlur stdDeviation="5" result="blur" />
          <feMerge><feMergeNode in="blur" /><feMergeNode in="SourceGraphic" /></feMerge>
        </filter>
      </defs>
      <ellipse cx="206" cy="340" rx="125" ry="14" fill="#172a37" opacity=".55" />
      <ellipse cx="201" cy="160" rx="159" ry="152" fill="#39d9ef" opacity=".14" filter="url(#zombie-light)" />
      <g fill="#111923" stroke="#090d15" stroke-width="8" stroke-linejoin="round">
        <path d="M178 157 19 31l28 105-35-20c17 64 54 111 126 134l60-40z" />
        <path d="m195 145 146-114-20 105 33-20c-11 67-49 112-121 139l-62-42z" />
      </g>
      <g fill="none" stroke="#465b65" stroke-width="3">
        <path d="m178 157-143-116m143 116L41 151m154-6L329 36m-134 109 125 4" />
        <path d="m51 69 17 12-12 14m251-25-17 12 11 14" />
      </g>
      <path d="M207 230c39 17 74 45 119 107l-59-15-20 26-23-44-35-18-30-18z" fill="url(#zombie-armor)" stroke="#090d15" stroke-width="9" stroke-linejoin="round" />
      <path d="m263 286 12 19 13-18 12 22 13-17" fill="#d6d5bd" stroke="#171b22" stroke-width="5" />
      <path d="M154 152c22-31 53-48 83-37 30 11 45 43 42 76l19 47-37 51-71-9-45-44 8-45z" fill="url(#zombie-armor)" stroke="#090d15" stroke-width="10" stroke-linejoin="round" />
      <path d="m156 166 27 18-11 20 31 14-8 23 31 24m7-146-15 27 17 16-13 22 30 18" fill="none" stroke="#8ef5ff" stroke-width="5" stroke-linecap="round" stroke-linejoin="round" filter="url(#zombie-light)" />
      <path d="m170 169 24 11-12 13 18 13-12 15 23 13m28-62 16 16-17 10 16 16" fill="none" stroke="#e8ffff" stroke-width="3" opacity=".9" />
      <path d="m191 166 32-19 33 12 10 28-23 23-37-4-24-17z" fill="#121923" stroke="#68727b" stroke-width="5" />
      <path d="m192 169 30-19 29 12-1 23-26 10-22-9z" fill="url(#zombie-flesh)" stroke="#adb9b2" stroke-width="3" />
      <path d="m218 176 18-8 13 7-16 7z" fill="#5cf1ff" filter="url(#zombie-light)" />
      <path d="m215 181 7 10 6-7 6 10 7-7 8 7" fill="none" stroke="#ecf1dc" stroke-width="3" />
      <path d="m199 198 12 12 16-5 12 12m5-46 17-10" fill="none" stroke="#67eaff" stroke-width="4" filter="url(#zombie-light)" />
      <path d="m165 136-9-31 27 19m36-22-4-33 29 34m19 9 13-27 13 38m-119 88-19-14 6 27m119-5 20-16-12 26" fill="#121922" stroke="#707780" stroke-width="5" stroke-linejoin="round" />
      <path d="M182 143c-29-8-48-25-66-45-13-15-28-15-49-9l18-24-35-16 51-4-5-29 31 25 21-26 10 42c27 1 43 17 49 40l-10 42z" fill="url(#zombie-armor)" stroke="#080d15" stroke-width="9" stroke-linejoin="round" />
      <path d="m119 82 7-44 22 33m-49-19 2-29 27 26" fill="none" stroke="#c3c9b9" stroke-width="12" stroke-linecap="round" stroke-linejoin="round" />
      <path d="M77 85c20-17 46-17 68-4l22 20-26 21-53-10-29-14z" fill="url(#zombie-flesh)" stroke="#141a20" stroke-width="6" />
      <path d="M77 87c13-9 27-12 39-10l-1 31-16 15-19-6-15-13z" fill="#d2d7c6" stroke="#6b7577" stroke-width="3" />
      <path d="m101 87 29-8 23 12-31 10-21-5z" fill="#0b1521" />
      <path d="m108 89 21-7 12 5-19 7z" fill="#66efff" filter="url(#zombie-light)" />
      <path d="m66 100 17 5 10 12-12 4-21-12z" fill="#f0ead4" stroke="#7d8583" stroke-width="3" />
      <path d="m70 104 8 4 5 9 6-7 6 10 6-7 6 9" fill="none" stroke="#e9e9d8" stroke-width="4" />
      <path d="m140 104 14 9-10 13m-67 3-14 15 18-4m108-52-18-15 5 25" fill="none" stroke="#68f0ff" stroke-width="4" filter="url(#zombie-light)" />
      <path d="m62 78-14-8m102-7 13-9m-86 94 18 9m72-60 13 8" stroke="#83918e" stroke-width="5" />
      <g class="zombie-glow" fill="#a7f8ff" filter="url(#zombie-light)">
        <circle cx="45" cy="171" r="3" /><circle cx="302" cy="92" r="4" /><circle cx="326" cy="176" r="3" />
        <circle cx="66" cy="65" r="2.5" /><circle cx="281" cy="246" r="3.5" /><circle cx="104" cy="206" r="2" />
      </g>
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
  elements.enemyCharacter.classList.toggle(
    "enemy--large",
    ["dragon", "robot", "zombie"].includes(enemy.art)
  );
  elements.enemyName.textContent = enemy.name;
  elements.enemyProgress.setAttribute("aria-label", `${enemy.name}のHP`);
  document.querySelector("#enemy-art").innerHTML = createEnemyArt(enemy.art);
  elements.ruler.hidden = true;
  elements.question.textContent = "準備はいい？";
  updateHealth();
}

function finishGame(won) {
  gameActive = false;
  elements.battlefield.classList.remove("is-battling");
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
  if (level >= enemies.length) {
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
  elements.battlefield.classList.add("is-battling");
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
      if (level >= enemies.length) {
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
