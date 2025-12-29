const startCard = document.querySelector('#start-card');
const testCard = document.querySelector('#test-card');
const resultCard = document.querySelector('#result-card');
const startBtn = document.querySelector('#start-btn');
const nextBtn = document.querySelector('#next-btn');
const skipBtn = document.querySelector('#skip-btn');
const restartBtn = document.querySelector('#restart-btn');
const plateEl = document.querySelector('#plate');
const questionMetaEl = document.querySelector('#question-meta');
const questionTextEl = document.querySelector('#question-text');
const optionsForm = document.querySelector('#options-form');
const progressFill = document.querySelector('#progress-fill');
const resultTitle = document.querySelector('#result-title');
const resultSummary = document.querySelector('#result-summary');
const scoreEl = document.querySelector('#score');
const accuracyEl = document.querySelector('#accuracy');
const elapsedEl = document.querySelector('#elapsed');
const nextStepsEl = document.querySelector('#next-steps');

const NONE_LABEL = 'Hiç sayı yok';

const basePlates = [
  { label: '12', fg: '#d94e3b', bg: '#d6f25a', options: ['72', '79', NONE_LABEL] },
  { label: '8', fg: '#f28f3b', bg: '#6fb3d2', options: ['3', '9', NONE_LABEL] },
  { label: '6', fg: '#7cc5a7', bg: '#f2d06b', options: ['5', '9', NONE_LABEL] },
  { label: '29', fg: '#c04ee6', bg: '#f2b8c6', options: ['28', '70', NONE_LABEL] },
  { label: '57', fg: '#f25c54', bg: '#b4d33b', options: ['51', '17', NONE_LABEL] },
  { label: '45', fg: '#2d9cdb', bg: '#f7d08a', options: ['43', '49', NONE_LABEL] },
  { label: '5', fg: '#ff7f50', bg: '#7f9c96', options: ['3', '9', NONE_LABEL] },
  { label: '74', fg: '#3ba99c', bg: '#fbd38d', options: ['71', '14', NONE_LABEL] },
  { label: '16', fg: '#e36414', bg: '#cbe54e', options: ['18', '76', NONE_LABEL] },
  { label: '7', fg: '#ff6b6b', bg: '#8fd3ff', options: ['1', '2', NONE_LABEL] },
  { label: '26', fg: '#65a30d', bg: '#f8c8dc', options: ['28', '20', NONE_LABEL] },
  { label: '42', fg: '#2563eb', bg: '#facc15', options: ['47', '12', NONE_LABEL] },
  { label: '97', fg: '#f97316', bg: '#a3a3f3', options: ['91', '37', NONE_LABEL] },
  { label: '3', fg: '#10b981', bg: '#f3c5ad', options: ['8', '9', NONE_LABEL] },
  { label: '15', fg: '#d946ef', bg: '#fde68a', options: ['19', '17', NONE_LABEL] },
  { label: '21', fg: '#ef4444', bg: '#a7f3d0', options: ['24', '11', NONE_LABEL] },
  { label: '35', fg: '#0ea5e9', bg: '#fca5a5', options: ['38', '33', NONE_LABEL] },
  { label: '64', fg: '#22c55e', bg: '#f2b8a2', options: ['61', '84', NONE_LABEL] },
  { label: '73', fg: '#f59e0b', bg: '#9ca3af', options: ['78', '13', NONE_LABEL] },
  { label: '9', fg: '#14b8a6', bg: '#fcd34d', options: ['6', '5', NONE_LABEL] }
];

const questions = basePlates.map((cfg, idx) => ({
  id: idx + 1,
  prompt: 'Görseldeki sayıyı seçin.',
  plate: createPlateSvg(cfg.label, cfg.fg, cfg.bg),
  options: shuffle([...new Set([cfg.label, ...cfg.options])]),
  answer: cfg.label
}));

const state = {
  currentIndex: 0,
  answers: [],
  startedAt: null
};

startBtn.addEventListener('click', () => {
  state.startedAt = performance.now();
  swapCard(startCard, testCard);
  renderQuestion();
});

nextBtn.addEventListener('click', () => {
  const selected = getSelectedOption();
  recordAnswer(selected);
  goNext();
});

skipBtn.addEventListener('click', () => {
  recordAnswer(null);
  goNext();
});

restartBtn.addEventListener('click', resetTest);

function renderQuestion() {
  const q = questions[state.currentIndex];
  plateEl.src = q.plate;
  plateEl.alt = `Soru ${q.id} için renkli sayı plasi`;
  questionMetaEl.textContent = `Soru ${q.id} / ${questions.length}`;
  questionTextEl.textContent = q.prompt;
  progressFill.style.width = `${((state.currentIndex) / questions.length) * 100}%`;

  optionsForm.innerHTML = '';
  q.options.forEach((choice, idx) => {
    const id = `q${q.id}-opt${idx}`;
    const label = document.createElement('label');
    label.className = 'option';
    label.htmlFor = id;
    const input = document.createElement('input');
    input.type = 'radio';
    input.name = 'option';
    input.value = choice;
    input.id = id;
    const span = document.createElement('span');
    span.textContent = choice;
    label.appendChild(input);
    label.appendChild(span);
    optionsForm.appendChild(label);
  });
}

function getSelectedOption() {
  const selected = optionsForm.querySelector('input[name="option"]:checked');
  return selected ? selected.value : null;
}

function recordAnswer(selectedValue) {
  const question = questions[state.currentIndex];
  const isCorrect = selectedValue === question.answer;
  state.answers.push({ id: question.id, selected: selectedValue, correct: isCorrect });
}

function goNext() {
  state.currentIndex += 1;
  if (state.currentIndex >= questions.length) {
    finishTest();
  } else {
    renderQuestion();
  }
}

function finishTest() {
  const durationMs = state.startedAt ? performance.now() - state.startedAt : 0;
  const correctCount = state.answers.filter((a) => a.correct).length;
  const accuracy = Math.round((correctCount / questions.length) * 100);
  const interpretation = interpretScore(correctCount, questions.length);

  progressFill.style.width = '100%';
  resultTitle.textContent = interpretation.title;
  resultSummary.textContent = interpretation.summary;
  scoreEl.textContent = `${correctCount} / ${questions.length}`;
  accuracyEl.textContent = `${accuracy}%`;
  elapsedEl.textContent = formatDuration(durationMs);
  nextStepsEl.innerHTML = interpretation.nextSteps
    .map((step) => `<p>${step}</p>`)
    .join('');

  swapCard(testCard, resultCard);
}

function resetTest() {
  state.currentIndex = 0;
  state.answers = [];
  state.startedAt = null;
  progressFill.style.width = '0%';
  swapCard(resultCard, startCard);
}

function swapCard(hide, show) {
  hide.classList.add('is-hidden');
  show.classList.remove('is-hidden');
}

function shuffle(list) {
  const arr = [...list];
  for (let i = arr.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

function createPlateSvg(label, fg, bg) {
  const size = 320;
  const radius = 148;
  const totalBgDots = 420;
  const totalFgDots = 220;
  const bgPalette = [bg, tintHex(bg, -0.1), tintHex(bg, 0.12)];
  const fgPalette = [fg, tintHex(fg, -0.08), tintHex(fg, 0.1)];
  const clipId = `clip-${label.replace(/[^a-zA-Z0-9]/g, '')}`;

  const bgDots = makeDots(totalBgDots, radius, bgPalette);
  const fgDots = makeDots(totalFgDots, radius, fgPalette);

  const svg = `<?xml version="1.0" encoding="UTF-8"?>\n<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 ${size} ${size}">\n  <defs>\n    <clipPath id="${clipId}">\n      <text x="50%" y="50%" dy="0.34em" text-anchor="middle" font-family="'Fira Sans', 'Segoe UI', sans-serif" font-size="150" font-weight="800">${label}</text>\n    </clipPath>\n  </defs>\n  <rect width="${size}" height="${size}" fill="${bg}"/>\n  <circle cx="160" cy="160" r="${radius}" fill="${bg}"/>\n  ${bgDots.join('\n  ')}\n  <g clip-path="url(#${clipId})">\n    ${fgDots.join('\n    ')}\n  </g>\n  <circle cx="160" cy="160" r="${radius}" fill="none" stroke="${tintHex(bg, -0.18)}" stroke-width="2"/>\n</svg>`;
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}

function makeDots(count, limitRadius, palette) {
  const dots = [];
  for (let i = 0; i < count; i += 1) {
    const { x, y } = randomPointInCircle(160, 160, limitRadius - 6);
    const r = 6 + Math.random() * 8;
    const color = palette[Math.floor(Math.random() * palette.length)];
    dots.push(`<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${r.toFixed(1)}" fill="${color}" opacity="0.9" />`);
  }
  return dots;
}

function randomPointInCircle(cx, cy, r) {
  // Rejection sampling to stay inside the plate circle
  while (true) {
    const x = cx + (Math.random() * 2 - 1) * r;
    const y = cy + (Math.random() * 2 - 1) * r;
    if ((x - cx) ** 2 + (y - cy) ** 2 <= r ** 2) return { x, y };
  }
}

function tintHex(hex, amount) {
  const { r, g, b } = hexToRgb(hex);
  const tint = (v) => Math.min(255, Math.max(0, Math.round(v + 255 * amount)));
  return `rgb(${tint(r)}, ${tint(g)}, ${tint(b)})`;
}

function hexToRgb(hex) {
  const normalized = hex.replace('#', '');
  const bigint = parseInt(normalized.length === 3 ? normalized.split('').map((c) => c + c).join('') : normalized, 16);
  return {
    r: (bigint >> 16) & 255,
    g: (bigint >> 8) & 255,
    b: bigint & 255
  };
}

function interpretScore(score, total) {
  if (score >= 16) {
    return {
      title: 'Büyük ölçüde normal renk görüsü',
      summary: 'Yüksek doğruluk oranına göre belirgin bir renk görüsü kusuru beklenmez.',
      nextSteps: [
        'Periodik olarak göz muayenesi yaptırın.',
        'Farklı ortamlarda (gündüz/gece) ekran renklerini tekrar test edebilirsiniz.'
      ]
    };
  }

  if (score >= 13) {
    return {
      title: 'Sınırda / şüpheli',
      summary: 'Bazı sorularda yanlışlar mevcut. Bu, hafif bir renk görüsü kusuruna işaret edebilir.',
      nextSteps: [
        'Bir göz sağlığı uzmanı ile tam kapsamlı bir muayene planlayın.',
        'Ekran renk ayarlarınızı (kontrast/parlaklık) gözönünde bulundurun.'
      ]
    };
  }

  return {
    title: 'Renk görüşü kusuru olası',
    summary: 'Doğru sayı sayısı düşük. Bu sonuç, olası bir deuteran/protan kusuruna işaret edebilir.',
    nextSteps: [
      'Kesin tanı için bir oftalmolog veya optometristten profesyonel test alın.',
      'Gerekirse renk dostu temalar, yüksek kontrast modları veya yardımcı yazılımlar kullanın.'
    ]
  };
}

function formatDuration(ms) {
  const sec = Math.max(0, Math.round(ms / 1000));
  const minutes = Math.floor(sec / 60);
  const seconds = sec % 60;
  if (minutes === 0) return `${seconds} sn`;
  return `${minutes} dk ${seconds.toString().padStart(2, '0')} sn`;
}
