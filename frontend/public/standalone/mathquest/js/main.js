'use strict';
// main.js — Game loop, screen management, map UI

const OPERATION_LABELS = {
  addition: 'Penjumlahan',
  subtraction: 'Pengurangan',
  multiplication: 'Perkalian',
  division: 'Pembagian',
  mixed: 'Operasi campuran',
};

function createRunStats() {
  return {
    correct: 0,
    wrong: 0,
    stagesCleared: 0,
    recentAnswers: [],
    byOperation: {},
    eventsEncountered: 0,
    positiveEvents: 0,
    negativeEvents: 0,
  };
}

const G = {
  player: null,
  map: null,
  currentNode: 0,
  stats: createRunStats(),
  training: null,
};

const Game = {
  canvas: null,
  ctx: null,
  lastTime: 0,
  questionPace: 'normal',
  trainingDifficulty: 'tk',
  trainingAdvanceTimeout: null,
  noTimer: false,
  levelUpResolved: false,

  init() {
    this.canvas = document.getElementById('battleCanvas');
    const renderScale = 2;
    this.canvas.width = GameData.CANVAS_W * renderScale;
    this.canvas.height = GameData.CANVAS_H * renderScale;
    this.ctx = this.canvas.getContext('2d');
    this.ctx.scale(renderScale, renderScale);
    this.ctx.imageSmoothingEnabled = false;
    requestAnimationFrame(ts => this._loop(ts));
  },

  showLevelUp() {
    this.levelUpResolved = false;
    const player = G.player;
    document.getElementById('level-up-title').textContent = `⭐ Naik Level! Lv.${player.level}`;
    document.getElementById('level-up-subtitle').textContent =
      `${player.pendingLevelUps} pilihan peningkatan tersisa. Pilih satu bonus untuk petualangan ini.`;
    document.getElementById('level-up-feedback').textContent = '';
    const choices = [
      { id:'attack', iconSrc:'./assets/sprites/icons/Icon_05.png', name:'Serangan kuat', detail:'+3 ATK untuk sisa petualangan.' },
      { id:'vitality', iconSrc:'./assets/sprites/icons/Icon_04.png', name:'Daya tahan', detail:'+20 HP maksimum dan pulihkan 20 HP.' },
      { id:'study', iconSrc:'./assets/sprites/icons/Icon_11.png', name:'Belajar cepat', detail:'+5 detik waktu untuk menjawab soal.' },
      { id:'counterattack', iconSrc:'./assets/sprites/icons/Icon_09.png', name:'Skill: Serangan balik', detail:'Saat Bertahan, pantulkan 50% damage yang tertahan ke musuh.' },
      { id:'focusMastery', iconSrc:'./assets/sprites/icons/Icon_10.png', name:'Skill: Fokus ahli', detail:'Bisa menumpuk 3 fokus, bukan 2.' },
      { id:'ironArmor', iconSrc:'./assets/sprites/icons/Icon_06.png', name:'Skill: Zirah baja', detail:'Kurangi setiap serangan musuh sebesar 2 damage.' },
    ];
    const container = document.getElementById('level-up-options');
    container.innerHTML = '';
    choices.forEach(choice => {
      const isSkill = ['counterattack', 'focusMastery', 'ironArmor'].includes(choice.id);
      const alreadyOwned = isSkill && player.skills[choice.id];
      const button = document.createElement('button');
      button.className = 'upgrade-option';
      button.disabled = alreadyOwned;
      const icon = document.createElement('img');
      icon.className = 'upgrade-icon';
      icon.src = choice.iconSrc;
      icon.alt = '';
      const title = document.createElement('strong');
      title.textContent = choice.name;
      const detail = document.createElement('span');
      detail.textContent = alreadyOwned ? 'Skill sudah dimiliki.' : choice.detail;
      button.append(icon, title, detail);
      button.onclick = () => this.chooseLevelUpgrade(choice.id);
      container.appendChild(button);
    });
    this.showScreen('level-up');
  },

  chooseLevelUpgrade(id) {
    const player = G.player;
    if (!player || player.pendingLevelUps < 1 || this.levelUpResolved) return;
    const skillIds = ['counterattack', 'focusMastery', 'ironArmor'];
    if (skillIds.includes(id) && player.skills[id]) return;

    if (id === 'attack') player.baseAtk += 3;
    else if (id === 'vitality') {
      player.maxHp += 20;
      player.hp = Math.min(player.maxHp, player.hp + 20);
    } else if (id === 'study') player.bonusTime += 5;
    else if (skillIds.includes(id)) player.skills[id] = true;
    else return;

    player.pendingLevelUps--;
    this.levelUpResolved = true;
    document.getElementById('level-up-feedback').textContent =
      `Peningkatan dipilih! ${player.pendingLevelUps ? 'Bersiap memilih peningkatan berikutnya.' : 'Petualangan berlanjut.'}`;
    document.querySelectorAll('#level-up-options button').forEach(button => { button.disabled = true; });
    setTimeout(() => {
      if (player.pendingLevelUps > 0) this.showLevelUp();
      else this.advanceNode();
    }, 1200);
  },

  _loop(timestamp) {
    const dt = Math.min(timestamp - this.lastTime, 100);
    this.lastTime = timestamp;
    const screen = document.querySelector('.screen.active');
    if (screen && screen.id === 'screen-battle') {
      Battle.update(dt);
      Battle.render(this.ctx);
    }
    requestAnimationFrame(ts => this._loop(ts));
  },

  showScreen(name) {
    document.querySelectorAll('.screen').forEach(s => s.classList.remove('active'));
    const el = document.getElementById('screen-' + name);
    if (el) el.classList.add('active');
    // BGM per screen
    const bgmMap = {
      title:'title',
      map:'map',
      camp:'camp',
      battle:'battle',
      event:'map',
      shop:'map',
      'level-up':'camp',
      training:'camp',
    };
    if (bgmMap[name]) Audio.playBGM(bgmMap[name]);
    else Audio.stopBGM();
  },

  startGame(difficulty) {
    clearTimeout(this.trainingAdvanceTimeout);
    G.training = null;
    const base = GameData.PLAYER_BASE;
    G.player = {
      name: base.name,
      hp: base.maxHp, maxHp: base.maxHp,
      baseAtk: base.baseAtk,
      bonusAtk: 0, bonusTime: 0,
      level: 1, exp: 0,
      gold: 0,
      pendingLevelUps: 0,
      shopPurchases: {},
      skills: { counterattack:false, focusMastery:false, ironArmor:false },
    };
    G.stats = createRunStats();
    G.map = MapGen.generate(difficulty);
    G.currentNode = 0;
    this._renderMap();
    this.showScreen('map');
  },

  setQuestionPace(pace) {
    if (!['relaxed', 'normal', 'challenge'].includes(pace)) return;
    this.questionPace = pace;
  },

  setAccessibility(setting, enabled) {
    if (setting === 'noTimer') {
      this.noTimer = Boolean(enabled);
      return;
    }
    if (setting === 'largeText') {
      document.body.classList.toggle('large-text', Boolean(enabled));
      return;
    }
    if (setting === 'reducedMotion') {
      document.body.classList.toggle('reduced-motion', Boolean(enabled));
    }
  },

  startTraining(difficulty) {
    if (!['tk', 'sd'].includes(difficulty)) return;
    clearTimeout(this.trainingAdvanceTimeout);
    this.trainingDifficulty = difficulty;
    G.training = {
      difficulty,
      questionNumber: 0,
      totalQuestions: 10,
      correct: 0,
      wrong: 0,
      hintsUsed: 0,
      recentAnswers: [],
      byOperation: {},
      question: null,
      answered: false,
      hintShown: false,
    };
    this.showScreen('training');
    this._showTrainingQuestion();
  },

  _showTrainingQuestion() {
    const training = G.training;
    if (!training) return;
    if (training.questionNumber >= training.totalQuestions) {
      this._showTrainingResult(training);
      return;
    }
    training.questionNumber++;
    training.answered = false;
    training.hintShown = false;
    const recent = training.recentAnswers;
    const accuracy = recent.length
      ? recent.filter(Boolean).length / recent.length
      : null;
    const baseTier = GameData.getQuestionTier(training.difficulty);
    let tier = baseTier;
    if (training.difficulty === 'sd' && recent.length >= 4) {
      if (accuracy >= 0.8) tier = Math.min(3, baseTier + 1);
      else if (accuracy <= 0.4) tier = Math.max(1, baseTier - 1);
    }
    const easierTkQuestion = training.difficulty === 'tk' &&
      recent.length >= 4 && accuracy <= 0.4;
    training.question = QGen.generate(tier, { easier: easierTkQuestion });

    document.getElementById('training-progress').textContent =
      `Soal ${training.questionNumber} dari ${training.totalQuestions} · ${training.difficulty.toUpperCase()}`;
    document.getElementById('training-question-text').textContent = training.question.question;
    const hint = document.getElementById('training-hint');
    hint.textContent = training.question.hint;
    hint.classList.add('hidden');
    document.getElementById('training-hint-button').textContent = '💡 Lihat petunjuk';
    const feedback = document.getElementById('training-feedback');
    feedback.textContent = '';
    feedback.className = 'answer-explanation hidden';

    const grid = document.getElementById('training-answer-grid');
    grid.innerHTML = '';
    training.question.choices.forEach(choice => {
      const button = document.createElement('button');
      button.className = 'answer-btn';
      button.textContent = choice;
      button.onclick = () => this._answerTraining(choice);
      grid.appendChild(button);
    });
  },

  _answerTraining(choice) {
    const training = G.training;
    if (!training || training.answered) return;
    training.answered = true;
    const question = training.question;
    const correct = choice === question.answer;
    this.recordAnswer(training, question, correct);
    if (correct) Audio.sfx.correct();
    else Audio.sfx.wrong();

    document.querySelectorAll('#training-answer-grid .answer-btn').forEach(button => {
      button.disabled = true;
      if (Number(button.textContent) === question.answer) button.classList.add('correct');
      else if (Number(button.textContent) === choice) button.classList.add('wrong');
    });
    const feedback = document.getElementById('training-feedback');
    feedback.textContent = correct
      ? `✅ Benar! ${question.explanation}`
      : `Belum tepat. Jawaban: ${question.answer}. ${question.explanation}`;
    feedback.className = `answer-explanation ${correct ? 'correct-feedback' : 'wrong-feedback'}`;

    this.trainingAdvanceTimeout = setTimeout(() => {
      if (G.training !== training) return;
      this._showTrainingQuestion();
    }, 1400);
  },

  _showTrainingResult(training) {
    const total = training.correct + training.wrong;
    const accuracy = total ? Math.round(training.correct / total * 100) : 0;
    document.getElementById('training-report').innerHTML = `
      <div class="stat-row"><span>Soal dijawab</span><span>${total} / ${training.totalQuestions}</span></div>
      <div class="stat-row correct-row"><span>✅ Benar</span><span>${training.correct}</span></div>
      <div class="stat-row wrong-row"><span>❌ Perlu latihan</span><span>${training.wrong}</span></div>
      <div class="stat-row score-row"><span>Akurasi</span><span>${accuracy}%</span></div>
      <div class="stat-row"><span>Petunjuk digunakan</span><span>${training.hintsUsed}</span></div>
      ${this._operationSummary(training)}
    `;
    this.showScreen('training-result');
  },

  recordAnswer(stats, question, correct) {
    stats[correct ? 'correct' : 'wrong']++;
    const operation = Object.prototype.hasOwnProperty.call(OPERATION_LABELS, question.operation)
      ? question.operation
      : 'mixed';
    if (!stats.byOperation[operation]) stats.byOperation[operation] = { correct: 0, total: 0 };
    stats.byOperation[operation].total++;
    if (correct) stats.byOperation[operation].correct++;
    if (Array.isArray(stats.recentAnswers)) {
      stats.recentAnswers.push(correct);
      if (stats.recentAnswers.length > 5) stats.recentAnswers.shift();
    }
  },

  _operationSummary(stats) {
    const entries = Object.entries(stats.byOperation || {})
      .filter(([, operation]) => operation.total > 0);
    if (!entries.length) return '<p class="report-note">Belum ada data per jenis soal.</p>';
    entries.sort((a, b) =>
      (a[1].correct / a[1].total) - (b[1].correct / b[1].total),
    );
    const rows = entries.map(([key, operation]) => {
      const accuracy = Math.round(operation.correct / operation.total * 100);
      return `<div class="stat-row"><span>${OPERATION_LABELS[key]}</span><span>${operation.correct}/${operation.total} · ${accuracy}%</span></div>`;
    }).join('');
    const weakest = entries[0];
    const weakestAccuracy = weakest[1].correct / weakest[1].total;
    const note = weakestAccuracy === 1
      ? 'Semua jenis soal tercatat benar. Lanjutkan berlatih dengan variasi soal!'
      : `Fokus latihan berikutnya: ${OPERATION_LABELS[weakest[0]]}.`;
    return `<div class="operation-report">${rows}</div>
      <p class="report-note">${note}</p>`;
  },

  _renderMap() {
    const container = document.getElementById('map-nodes');
    container.innerHTML = '';
    container.classList.add('spire-map');
    const nodeStyle = {
      battle: { icon:'⚔️', label:'Prajurit' },
      elite: { icon:'☠️', label:'Elite' },
      camp: { icon:'🔥', label:'Kemah' },
      event: { icon:'🎁', label:'Peristiwa' },
      shop: { icon:'🛒', label:'Pedagang' },
      boss: { icon:'👑', label:'Jenderal' },
    };

    for (let floor = G.map.nodes.reduce((max, node) => Math.max(max, node.floor), 0); floor >= 0; floor--) {
      const row = document.createElement('div');
      row.className = 'map-floor';
      for (let col = 0; col < 3; col++) {
        const cell = document.createElement('div');
        cell.className = 'map-cell';
        const index = G.map.nodes.findIndex(node => node.floor === floor && node.col === col);
        if (index >= 0) {
          const node = G.map.nodes[index];
          const style = nodeStyle[node.type];
          const reachable = floor === G.map.currentFloor &&
            (floor === 0 ? col === 1 : Math.abs(col - G.map.previousColumn) <= 1);
          const button = document.createElement('button');
          button.className = `map-node ${node.type}-node`;
          if (node.cleared) button.classList.add('cleared');
          if (reachable) button.classList.add('clickable', 'current');
          else button.classList.add('future');
          button.innerHTML = `<span class="node-icon">${style.icon}</span><span class="node-label">${style.label}</span>`;
          button.disabled = !reachable || node.cleared;
          if (reachable && !node.cleared) {
            button.onclick = () => { Audio.sfx.buttonClick(); this.enterNode(index); };
          }
          cell.appendChild(button);
        }
        row.appendChild(cell);
      }
      container.appendChild(row);
    }

    const p = G.player;
    document.getElementById('map-player-stats').innerHTML =
      `<span>❤️ ${p.hp}/${p.maxHp}</span>
       <span>⚔️ ATK ${p.baseAtk + p.bonusAtk}</span>
       <span>🪙 ${p.gold}</span>
       <span>⭐ Lv.${p.level}</span>
       <span>✨ ${p.exp}/${GameData.EXP_PER_LEVEL * p.level} EXP</span>`;
  },

  enterNode(index) {
    G.currentNode = index;
    const node = G.map.nodes[index];
    if (node.type === 'camp') Camp.show();
    else if (node.type === 'event') Events.show();
    else if (node.type === 'shop') Merchant.show();
    else Battle.start(node.enemy, node.type === 'elite');
  },

  advanceNode() {
    const node = G.map.nodes[G.currentNode];
    if (!node) return;
    node.cleared = true;
    G.stats.stagesCleared++;
    if (node.type === 'boss') {
      this._showResult(true);
    } else {
      G.map.currentFloor = node.floor + 1;
      G.map.previousColumn = node.col;
      this._renderMap();
      this.showScreen('map');
    }
  },

  showGameOver() { this._showResult(false); },

  _showResult(won) {
    document.getElementById('result-title').textContent = won ? '🏆 Kamu Menang!' : '💀 Game Over';
    document.getElementById('result-title').className = 'result-title ' + (won ? 'win' : 'lose');

    const total = G.stats.correct + G.stats.wrong;
    const pct   = total > 0 ? Math.round(G.stats.correct / total * 100) : 0;

    // Pesan motivasi berdasarkan akurasi
    let msg = '';
    if (pct === 100)       msg = '🌟 Sempurna! Luar biasa!';
    else if (pct >= 80)    msg = '👏 Kerja bagus! Terus berlatih!';
    else if (pct >= 60)    msg = '💪 Bagus! Kamu bisa lebih baik!';
    else                   msg = '📚 Yuk belajar lagi, semangat!';

    document.getElementById('result-score').innerHTML = `
      <div class="stat-row"><span>Stage Diselesaikan</span><span>${G.stats.stagesCleared} / ${G.map.nodes.length}</span></div>
      <div class="stat-row"><span>Soal Dijawab</span><span>${total}</span></div>
      <div class="stat-row correct-row"><span>✅ Benar</span><span>${G.stats.correct}</span></div>
      <div class="stat-row wrong-row"><span>❌ Salah</span><span>${G.stats.wrong}</span></div>
      <div class="stat-row score-row"><span>Akurasi</span><span>${pct}%</span></div>
      <div class="stat-row"><span>Event kerajaan</span><span>${G.stats.eventsEncountered} · ${G.stats.positiveEvents} membantu / ${G.stats.negativeEvents} berisiko</span></div>
      ${this._operationSummary(G.stats)}
      <div class="stat-row" style="color:#c4b5fd;font-size:0.45rem;"><span colspan="2">${msg}</span></div>
    `;
    this.showScreen('result');
  },

  restart()   { this.showScreen('title'); },
  showTitle() {
    clearTimeout(this.trainingAdvanceTimeout);
    this.trainingAdvanceTimeout = null;
    this.showScreen('title');
  },
};

const Practice = {
  toggleHint() {
    const training = G.training;
    if (!training || training.answered || !training.question) return;
    const hint = document.getElementById('training-hint');
    const isShowing = hint.classList.toggle('hidden') === false;
    document.getElementById('training-hint-button').textContent =
      isShowing ? '🙈 Sembunyikan petunjuk' : '💡 Lihat petunjuk';
    if (isShowing && !training.hintShown) {
      training.hintsUsed++;
      training.hintShown = true;
    }
  },
};

window.MathQuest = { Audio, Battle, Camp, Game, Merchant, Practice };
