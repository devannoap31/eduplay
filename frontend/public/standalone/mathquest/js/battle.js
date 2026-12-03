'use strict';
// battle.js — Math-driven turn-based combat

const Battle = {
  state: 'idle',
  player: null,
  enemy: null,
  enemyData: null,
  floats: [],
  currentQuestion: null,
  chosenAction: null,
  timerInterval: null,
  timeLeft: 0,
  block: 0,
  focus: 0,
  round: 1,

  async start(enemyId, isElite = false) {
    clearInterval(this.timerInterval);
    this.state = 'loading';
    this.floats = [];
    this.block = 0;
    this.focus = 0;
    this.round = 1;
    const enemyTemplate = GameData.ENEMIES[enemyId];
    const isBoss = G.map.nodes[G.currentNode].type === 'boss';
    const floorScale = 1 + G.map.currentFloor * 0.06;
    const hpScale = floorScale * (isElite ? 1.5 : 1);
    this.enemyData = {
      ...enemyTemplate,
      name: `${isElite ? '⭐ Elite ' : ''}${enemyTemplate.name}`,
      maxHp: Math.round(enemyTemplate.maxHp * hpScale),
      hp: Math.round(enemyTemplate.maxHp * hpScale),
      atkRange: enemyTemplate.atkRange.map(value => Math.max(1, Math.round(value * floorScale))),
      isBoss,
    };

    this.player = new Character('blueWarrior', false);
    this.enemy = new Character(enemyTemplate.sprite, true);
    this.player.setPos(GameData.PLAYER_BASE_X, GameData.CHARACTER_Y);
    this.enemy.setPos(GameData.ENEMY_BASE_X, GameData.CHARACTER_Y);

    Game.showScreen('battle');
    document.getElementById('loading-overlay').classList.remove('hidden');
    await Promise.all([this.player.loadAnimations(), this.enemy.loadAnimations()]);
    document.getElementById('loading-overlay').classList.add('hidden');

    this.state = 'idle';
    document.getElementById('enemy-name').textContent =
      this.enemyData.isBoss ? `👑 ${this.enemyData.name}` : this.enemyData.name;
    this._updateHpBars();
    this._updateRound();
    this._showAttackButtons();
    this._showBattleMessage('Giliranmu. Pilih tindakan, lalu jawab soal!');
  },

  update(dt) {
    if (!this.player || !this.enemy) return;
    this.player.update(dt);
    this.enemy.update(dt);
    this.floats = this.floats.filter(item => {
      item.y -= dt * 0.05;
      item.alpha -= dt / 1200;
      return item.alpha > 0;
    });
  },

  render(ctx) {
    if (!ctx || !this.player || !this.enemy) return;
    ctx.clearRect(0, 0, GameData.CANVAS_W, GameData.CANVAS_H);
    this.enemy.draw(ctx);
    this.player.draw(ctx);
    this.floats.forEach(item => {
      ctx.save();
      ctx.globalAlpha = Math.max(0, item.alpha);
      ctx.font = `bold ${item.size}px "Press Start 2P", monospace`;
      ctx.textAlign = 'center';
      ctx.lineWidth = 3;
      ctx.strokeStyle = '#101827';
      ctx.strokeText(item.text, item.x, item.y);
      ctx.fillStyle = item.color;
      ctx.fillText(item.text, item.x, item.y);
      ctx.restore();
    });
  },

  chooseAction(action) {
    if (this.state !== 'idle' || !GameData.ACTIONS[action]) return;
    if (action === 'power' && this.focus < 2) return;
    this.chosenAction = action;
    this.state = 'question';
    const recentAnswers = G.stats.recentAnswers;
    const recentAccuracy = recentAnswers.length
      ? recentAnswers.filter(Boolean).length / recentAnswers.length
      : null;
    const baseTier = GameData.getQuestionTier(G.map.difficulty);
    let tier = baseTier;
    if (G.map.difficulty === 'sd' && recentAnswers.length >= 4) {
      if (recentAccuracy >= 0.8) tier = Math.min(3, baseTier + 1);
      else if (recentAccuracy <= 0.4) tier = Math.max(1, baseTier - 1);
    }
    const easierTkQuestion = G.map.difficulty === 'tk' &&
      recentAnswers.length >= 4 && recentAccuracy <= 0.4;
    this.currentQuestion = QGen.generate(tier, { easier: easierTkQuestion });
    const baseTime = G.map.difficulty === 'tk' ? 30 : 22;
    const adaptiveTime = recentAnswers.length >= 4
      ? recentAccuracy <= 0.4 ? 8 : recentAccuracy >= 0.8 ? -3 : 0
      : 0;
    const paceAdjustment = { relaxed:10, normal:0, challenge:-5 }[Game.questionPace] || 0;
    this.timeLeft = Game.noTimer
      ? null
      : Math.max(15, baseTime + G.player.bonusTime + adaptiveTime + paceAdjustment);

    const curriculumLabel = G.map.difficulty === 'tk' ? '🌟 TK' : '📚 SD';
    document.getElementById('question-tier-label').textContent =
      `${curriculumLabel}${tier !== baseTier || easierTkQuestion ? ' • adaptif' : ''}`;
    document.getElementById('question-reward-label').textContent =
      `${GameData.ACTIONS[action].icon} ${GameData.ACTIONS[action].label}`;
    document.getElementById('question-text').textContent = this.currentQuestion.question;
    const hint = document.getElementById('question-hint');
    hint.textContent = this.currentQuestion.hint;
    hint.classList.add('hidden');
    document.getElementById('question-hint-button').textContent = '💡 Lihat petunjuk';
    const explanation = document.getElementById('answer-explanation');
    explanation.textContent = '';
    explanation.className = 'answer-explanation hidden';

    const grid = document.getElementById('answer-grid');
    grid.innerHTML = '';
    this.currentQuestion.choices.forEach(choice => {
      const button = document.createElement('button');
      button.className = 'answer-btn';
      button.textContent = choice;
      button.onclick = () => this._onAnswer(choice);
      grid.appendChild(button);
    });

    const bar = document.getElementById('timer-bar');
    const timerWrapper = document.querySelector('#question-modal .timer-wrapper');
    timerWrapper.classList.toggle('hidden', Game.noTimer);
    document.getElementById('timer-text').textContent = Game.noTimer ? '∞' : `${this.timeLeft}s`;
    bar.style.transition = 'none';
    bar.style.width = '100%';
    bar.style.background = 'linear-gradient(90deg, #22c55e, #86efac)';
    clearInterval(this.timerInterval);
    this.timerInterval = null;
    if (!Game.noTimer) {
      setTimeout(() => {
        bar.style.transition = `width ${this.timeLeft}s linear`;
        bar.style.width = '0%';
      }, 50);
      this.timerInterval = setInterval(() => {
        this.timeLeft--;
        document.getElementById('timer-text').textContent = `${this.timeLeft}s`;
        if (this.timeLeft <= 0) {
          clearInterval(this.timerInterval);
          this._onAnswer(null);
        }
      }, 1000);
    }
    document.getElementById('question-modal').classList.remove('hidden');
    this._hideAttackButtons();
  },

  _onAnswer(choice) {
    if (this.state !== 'question') return;
    clearInterval(this.timerInterval);
    document.querySelectorAll('#answer-grid .answer-btn').forEach(button => { button.disabled = true; });
    const correct = choice !== null && choice === this.currentQuestion.answer;
    Game.recordAnswer(G.stats, this.currentQuestion, correct);
    if (choice === null) Audio.sfx.timeout();
    else if (correct) Audio.sfx.correct();
    else Audio.sfx.wrong();

    document.querySelectorAll('#answer-grid .answer-btn').forEach(button => {
      if (Number(button.textContent) === this.currentQuestion.answer) {
        button.classList.add('correct');
      } else if (Number(button.textContent) === choice) {
        button.classList.add('wrong');
      }
    });
    const feedback = document.getElementById('answer-explanation');
    const resultText = choice === null
      ? `⏰ Waktu habis. Jawaban: ${this.currentQuestion.answer}.`
      : correct
        ? '✅ Benar!'
        : `Belum tepat. Jawaban yang benar: ${this.currentQuestion.answer}.`;
    feedback.textContent = `${resultText} ${this.currentQuestion.explanation}`;
    feedback.className = `answer-explanation ${correct ? 'correct-feedback' : 'wrong-feedback'}`;

    setTimeout(() => {
      document.getElementById('question-modal').classList.add('hidden');
      feedback.classList.add('hidden');
      document.getElementById('question-hint').classList.add('hidden');
      if (!correct) {
        this._showBattleMessage(choice === null
          ? 'Waktu habis. Musuh mendapat giliran!'
          : 'Belum tepat. Perhatikan cara menghitungnya, lalu coba lagi!');
        this._enemyTurn();
      } else {
        this._resolvePlayerAction();
      }
    }, 1500);
  },

  toggleHint() {
    if (this.state !== 'question' || !this.currentQuestion) return;
    const hint = document.getElementById('question-hint');
    const isShowing = hint.classList.toggle('hidden') === false;
    document.getElementById('question-hint-button').textContent =
      isShowing ? '🙈 Sembunyikan petunjuk' : '💡 Lihat petunjuk';
  },

  _resolvePlayerAction() {
    this.state = 'player_action';
    const action = this.chosenAction;
    const actionData = GameData.ACTIONS[action];

    if (action === 'attack' || action === 'power') {
      const focusSpent = this.focus;
      const multiplier = action === 'power'
        ? 1.8 + Math.max(0, focusSpent - 2) * 0.35
        : 1 + focusSpent * 0.35;
      const damage = Math.floor(
        (G.player.baseAtk + G.player.bonusAtk) * multiplier * (0.9 + Math.random() * 0.2),
      );
      this.focus = 0;
      this._updateFocusUI();
      this.player.targetX = GameData.PLAYER_ATTACK_X;
      this.player.forcePlay('Walk');
      setTimeout(() => {
        Audio.sfx.attack();
        this.player.forcePlay(actionData.animation, () => {
          this.enemyData.hp = Math.max(0, this.enemyData.hp - damage);
          this.enemy.blink();
          Audio.sfx.hit();
          this._spawnFloat(`-${damage}`, 'enemy');
          this._updateHpBars();
          this._showBattleMessage(action === 'power'
            ? `💥 Serangan pamungkas mengenai musuh: -${damage} HP`
            : `⚔️ Tebasan mengenai musuh: -${damage} HP`);
          if (this.enemyData.hp <= 0) {
            this.enemy.forcePlay('Death', () => this._onBattleWon());
          } else {
            this.enemy.forcePlay('Hurt', () => this._enemyTurn());
          }
        });
      }, 350);
      return;
    }

    if (action === 'defend') {
      this.block = 12 + G.player.level * 2;
      this.player.forcePlay(actionData.animation);
      this._showBattleMessage(`🛡️ Tangkisan siap! Serangan berikutnya berkurang ${this.block} HP.`);
    } else {
      const focusLimit = G.player.skills.focusMastery ? 3 : 2;
      this.focus = Math.min(focusLimit, this.focus + 1);
      this._updateFocusUI();
      this.player.forcePlay(actionData.animation);
      this._showBattleMessage(`✨ Fokus terkumpul (${this.focus}/${focusLimit}). Tebasan biasa menguat; pamungkas terbuka pada 2 fokus.`);
    }
    setTimeout(() => this._enemyTurn(), 650);
  },

  _enemyTurn() {
    if (this.state === 'battle_won' || this.state === 'battle_lost') return;
    this.state = 'enemy_turn';
    const enemyData = this.enemyData;
    const isSpecial = enemyData.specialEvery > 0 &&
      this.round % enemyData.specialEvery === 0;
    const rawDamage = Math.floor(
      (enemyData.atkRange[0] +
        Math.random() * (enemyData.atkRange[1] - enemyData.atkRange[0] + 1)) *
        (isSpecial ? enemyData.specialMultiplier : 1),
    );
    const blockUsed = this.block > 0;
    const armor = G.player.skills.ironArmor ? 2 : 0;
    const damage = Math.max(0, rawDamage - this.block - armor);
    const counterDamage = G.player.skills.counterattack && blockUsed
      ? Math.floor(Math.max(0, rawDamage - damage) * 0.5)
      : 0;
    this.block = 0;
    this._showBattleMessage(isSpecial
      ? `${enemyData.name} bersiap memakai ${enemyData.specialName}!`
      : `${enemyData.name} bersiap menyerang!`);
    this.enemy.targetX = GameData.ENEMY_ATTACK_X;
    this.enemy.forcePlay('Walk');
    setTimeout(() => {
      Audio.sfx.enemyAttack();
      this.enemy.forcePlay(enemyData.attackAnim, () => {
        G.player.hp = Math.max(0, G.player.hp - damage);
        if (counterDamage) {
          enemyData.hp = Math.max(0, enemyData.hp - counterDamage);
          this.enemy.blink();
        }
        this.player.blink();
        Audio.sfx.hit();
        this._spawnFloat(`-${damage}`, 'player');
        if (counterDamage) this._spawnFloat(`-${counterDamage}`, 'enemy');
        this._updateHpBars();
        const counterText = counterDamage ? ` Serangan balik: -${counterDamage} HP.` : '';
        this._showBattleMessage(isSpecial
          ? `${enemyData.specialName}! Kamu kehilangan ${damage} HP.${counterText}`
          : `${enemyData.name} menyerang: -${damage} HP.${counterText}`);
        this.player.forcePlay('Hurt', () => {
          this.enemy.targetX = GameData.ENEMY_BASE_X;
          this.enemy.forcePlay('Walk');
          if (G.player.hp <= 0) {
            this.player.forcePlay('Death', () => this._onBattleLost());
          } else if (enemyData.hp <= 0) {
            this.enemy.forcePlay('Death', () => this._onBattleWon());
          } else {
            this._returnToPlayerTurn();
          }
        });
      });
    }, 400);
  },

  _returnToPlayerTurn() {
    this.player.targetX = GameData.PLAYER_BASE_X;
    this.enemy.targetX = GameData.ENEMY_BASE_X;
    this.player.forcePlay('Walk');
    this.enemy.forcePlay('Walk');
    setTimeout(() => {
      this.player.forcePlay('Idle');
      this.enemy.forcePlay('Idle');
      this.round++;
      this.state = 'idle';
      this._updateRound();
      this._showAttackButtons();
      this._showBattleMessage('Giliranmu. Pilih tindakan, lalu jawab soal!');
    }, 500);
  },

  _onBattleWon() {
    this.state = 'battle_won';
    Audio.sfx.victory();
    Audio.stopBGM();
    const reward = this.enemyData.exp + (this.enemyData.isBoss ? 40 : this.enemyData.name.includes('Elite') ? 20 : 0);
    const baseGold = this.enemyData.isBoss
      ? 50
      : this.enemyData.name.includes('Elite') ? 25 : 10;
    const goldReward = baseGold + Math.floor(Math.random() * 6);
    G.player.exp += reward;
    G.player.gold += goldReward;
    const leveledUp = this._checkLevelUp();
    this._showBattleMessage(`🏆 Menang! +${reward} EXP, +${goldReward} koin.${leveledUp ? ' Pilih peningkatan level!' : ''}`);
    setTimeout(() => {
      if (G.player.pendingLevelUps > 0) Game.showLevelUp();
      else Game.advanceNode();
    }, 1400);
  },

  _onBattleLost() {
    this.state = 'battle_lost';
    Audio.sfx.gameOver();
    Audio.stopBGM();
    this._showBattleMessage('💀 Petualangan berakhir. Coba lagi!');
    setTimeout(() => Game.showGameOver(), 1600);
  },

  _checkLevelUp() {
    const player = G.player;
    let levelsGained = 0;
    while (player.exp >= GameData.EXP_PER_LEVEL * player.level) {
      const needed = GameData.EXP_PER_LEVEL * player.level;
      player.exp -= needed;
      player.level++;
      player.pendingLevelUps++;
      levelsGained++;
      Audio.sfx.levelUp();
    }
    return levelsGained;
  },

  _updateHpBars() {
    const playerPercent = Math.max(0, G.player.hp / G.player.maxHp * 100);
    document.getElementById('player-hp-bar').style.width = `${playerPercent}%`;
    document.getElementById('player-hp-text').textContent = `${G.player.hp}/${G.player.maxHp}`;
    document.getElementById('player-level-text').textContent = `Lv.${G.player.level}`;
    const enemyPercent = Math.max(0, this.enemyData.hp / this.enemyData.maxHp * 100);
    document.getElementById('enemy-hp-bar').style.width = `${enemyPercent}%`;
    document.getElementById('enemy-hp-text').textContent =
      `${this.enemyData.hp}/${this.enemyData.maxHp}`;
    this._updateFocusUI();
  },

  _updateFocusUI() {
    const indicator = document.getElementById('battle-focus-text');
    if (!indicator) return;
    const limit = G.player && G.player.skills.focusMastery ? 3 : 2;
    indicator.textContent = `Fokus ${this.focus}/${limit}`;
  },

  _updateRound() {
    document.getElementById('battle-round-text').textContent = `Giliran ${this.round}`;
  },

  _showAttackButtons() {
    document.getElementById('attack-buttons').classList.remove('hidden');
    document.getElementById('power-action-button').disabled = this.focus < 2;
  },

  _hideAttackButtons() {
    document.getElementById('attack-buttons').classList.add('hidden');
  },

  _showBattleMessage(message) {
    const element = document.getElementById('battle-message');
    element.textContent = message;
    element.classList.remove('hidden');
  },

  _spawnFloat(text, target) {
    this.floats.push({
      text,
      x: target === 'enemy' ? GameData.ENEMY_BASE_X + 100 : GameData.PLAYER_BASE_X + 100,
      y: GameData.CHARACTER_Y + 120,
      alpha: 1.2,
      color: target === 'enemy' ? '#fde047' : '#fca5a5',
      size: 18,
    });
  },
};
