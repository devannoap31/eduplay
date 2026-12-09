'use strict';
// battle.js — Math-driven 3D naval turn-based combat

const Battle = {
  state: 'idle',
  enemyId: null,
  enemyData: null,
  currentQuestion: null,
  chosenAction: null,
  timerInterval: null,
  timeLeft: 0,
  block: 0,
  round: 1,
  sessionId: 0,

  cancel() {
    this.sessionId += 1;
    clearInterval(this.timerInterval);
    this.timerInterval = null;
    this.state = 'idle';
    const qModal = document.getElementById('question-modal');
    if (qModal) qModal.classList.add('hidden');
    const loading = document.getElementById('loading-overlay');
    if (loading) loading.classList.add('hidden');
  },

  async start(enemyId, isElite = false) {
    this.sessionId += 1;
    const activeSession = this.sessionId;
    clearInterval(this.timerInterval);
    this.state = 'loading';
    this.block = 0;
    this.round = 1;
    this.enemyId = enemyId;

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

    Game.showScreen('battle');
    const loadingOverlay = document.getElementById('loading-overlay');
    loadingOverlay.classList.remove('hidden');
    if (window.Ocean3D && window.Ocean3D.setupBattle) {
      await window.Ocean3D.setupBattle(enemyId, isElite);
    }
    loadingOverlay.classList.add('hidden');
    if (activeSession !== this.sessionId) return;

    this.state = 'idle';
    document.getElementById('enemy-name').textContent =
      this.enemyData.isBoss ? `👑 ${this.enemyData.name}` : this.enemyData.name;
    this._updateHpBars();
    this._updateRound();
    this._showAttackButtons();
    this._showBattleMessage('Giliranmu! Pilih tindakan armada, lalu jawab soal.');
  },

  chooseAction(action) {
    if (!G.map || this.state !== 'idle' || !GameData.ACTIONS[action]) return;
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
    this.currentQuestion = QGen.generate(tier, {
      easier: easierTkQuestion,
      mode: Game.subjectMode,
    });
    const baseTime = G.map.difficulty === 'tk' ? 30 : 22;
    const adaptiveTime = recentAnswers.length >= 4
      ? recentAccuracy <= 0.4 ? 8 : recentAccuracy >= 0.8 ? -3 : 0
      : 0;
    const paceAdjustment = { relaxed: 10, normal: 0, challenge: -5 }[Game.questionPace] || 0;
    this.timeLeft = Game.noTimer
      ? null
      : Math.max(15, baseTime + G.player.bonusTime + adaptiveTime + paceAdjustment);

    const curriculumLabel = G.map.difficulty === 'tk' ? '🌟 TK' : '📚 SD';
    const modeLabel = Game.subjectMode === 'word' ? ' · 🔤 Isi Huruf' : '';
    document.getElementById('question-tier-label').textContent =
      `${curriculumLabel}${modeLabel}${tier !== baseTier || easierTkQuestion ? ' • adaptif' : ''}`;
    document.getElementById('question-reward-label').textContent =
      `${GameData.ACTIONS[action].icon} ${GameData.ACTIONS[action].label}`;
    const fruitImg = document.getElementById('question-fruit-img');
    if (fruitImg) {
      if (this.currentQuestion.image) {
        fruitImg.src = this.currentQuestion.image;
        fruitImg.alt = this.currentQuestion.word || 'Buah';
        fruitImg.classList.remove('hidden');
      } else {
        fruitImg.classList.add('hidden');
      }
    }
    document.getElementById('question-text').textContent = this.currentQuestion.question;
    const hint = document.getElementById('question-hint');
    hint.textContent = this.currentQuestion.hint;
    hint.classList.add('hidden');
    document.getElementById('question-hint-button').textContent = '💡 Petunjuk mudah';
    const explanation = document.getElementById('answer-explanation');
    explanation.textContent = '';
    explanation.className = 'answer-explanation hidden';

    const grid = document.getElementById('answer-grid');
    grid.innerHTML = '';
    this.currentQuestion.choices.forEach(choice => {
      const button = document.createElement('button');
      button.className = 'answer-btn';
      button.textContent = choice;
      button.dataset.choice = String(choice);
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
      const btnVal = button.dataset.choice ?? button.textContent;
      if (btnVal === String(this.currentQuestion.answer)) {
        button.classList.add('correct');
      } else if (choice !== null && btnVal === String(choice)) {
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

    const activeSession = this.sessionId;
    setTimeout(() => {
      if (activeSession !== this.sessionId) return;
      document.getElementById('question-modal').classList.add('hidden');
      feedback.classList.add('hidden');
      document.getElementById('question-hint').classList.add('hidden');
      if (!correct) {
        this._showBattleMessage(choice === null
          ? 'Waktu habis! Kapal musuh mendapat giliran menembak!'
          : Game.subjectMode === 'word'
            ? 'Belum tepat! Perhatikan kata lengkapnya, lalu bersiap bertahan!'
            : 'Belum tepat! Perhatikan cara menghitungnya, lalu bersiap bertahan!');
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
      isShowing ? '🙈 Sembunyikan petunjuk' : '💡 Petunjuk mudah';
  },

  _resolvePlayerAction() {
    this.state = 'player_action';
    const activeSession = this.sessionId;
    const action = this.chosenAction;

    if (action === 'attack') {
      const damage = Math.floor(
        (G.player.baseAtk + G.player.bonusAtk) * (0.9 + Math.random() * 0.2),
      );
      Audio.sfx.attack();
      const onImpact = () => {
        if (activeSession !== this.sessionId) return;
        this.enemyData.hp = Math.max(0, this.enemyData.hp - damage);
        Audio.sfx.hit();
        this._updateHpBars();
        this._showBattleMessage(`💣 Tembakan meriam mengenai ${this.enemyData.name}: -${damage} HP`);
        if (this.enemyData.hp <= 0) {
          if (window.Ocean3D && window.Ocean3D.unitDeath) {
            window.Ocean3D.unitDeath('enemy', () => {
              if (activeSession === this.sessionId) this._onBattleWon();
            });
          } else {
            this._onBattleWon();
          }
        } else {
          setTimeout(() => {
            if (activeSession === this.sessionId) this._enemyTurn();
          }, 650);
        }
      };

      if (window.Ocean3D && window.Ocean3D.playerAttack) {
        window.Ocean3D.playerAttack(damage, onImpact);
      } else {
        setTimeout(onImpact, 450);
      }
      return;
    }

    if (action === 'defend') {
      this.block = 12 + G.player.level * 2;
      const healing = Math.min(10, G.player.maxHp - G.player.hp);
      G.player.hp += healing;
      if (healing > 0) {
        Audio.sfx.heal();
      }
      if (window.Ocean3D && window.Ocean3D.playerDefend) {
        window.Ocean3D.playerDefend(healing);
      }
      this._updateHpBars();
      this._showBattleMessage(
        `🌊 Perisai Ombak aktif! Lambung pulih ${healing} HP, tahan ${this.block} damage.`,
      );
      setTimeout(() => {
        if (activeSession === this.sessionId) this._enemyTurn();
      }, 750);
    }
  },

  _enemyTurn() {
    if (this.state === 'battle_won' || this.state === 'battle_lost') return;
    this.state = 'enemy_turn';
    const activeSession = this.sessionId;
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
      ? `${enemyData.name} menyiapkan ${enemyData.specialName}!`
      : `${enemyData.name} membidik meriam!`);
    Audio.sfx.enemyAttack();

    const onEnemyImpact = () => {
      if (activeSession !== this.sessionId) return;
      G.player.hp = Math.max(0, G.player.hp - damage);
      if (counterDamage) {
        enemyData.hp = Math.max(0, enemyData.hp - counterDamage);
      }
      Audio.sfx.hit();
      this._updateHpBars();
      const counterText = counterDamage ? ` Gelombang balik: -${counterDamage} HP!` : '';
      this._showBattleMessage(isSpecial
        ? `${enemyData.specialName}! Kapalmu kehilangan ${damage} HP.${counterText}`
        : `${enemyData.name} menembak: -${damage} HP.${counterText}`);

      setTimeout(() => {
        if (activeSession !== this.sessionId) return;
        if (G.player.hp <= 0) {
          if (window.Ocean3D && window.Ocean3D.unitDeath) {
            window.Ocean3D.unitDeath('player', () => {
              if (activeSession === this.sessionId) this._onBattleLost();
            });
          } else {
            this._onBattleLost();
          }
        } else if (enemyData.hp <= 0) {
          if (window.Ocean3D && window.Ocean3D.unitDeath) {
            window.Ocean3D.unitDeath('enemy', () => {
              if (activeSession === this.sessionId) this._onBattleWon();
            });
          } else {
            this._onBattleWon();
          }
        } else {
          this._returnToPlayerTurn();
        }
      }, 600);
    };

    if (window.Ocean3D && window.Ocean3D.enemyAttack) {
      window.Ocean3D.enemyAttack(damage, isSpecial, counterDamage, onEnemyImpact);
    } else {
      setTimeout(onEnemyImpact, 500);
    }
  },

  _returnToPlayerTurn() {
    const activeSession = this.sessionId;
    if (window.Ocean3D && window.Ocean3D.returnToBase) {
      window.Ocean3D.returnToBase();
    }
    setTimeout(() => {
      if (activeSession !== this.sessionId) return;
      this.round++;
      this.state = 'idle';
      this._updateRound();
      this._showAttackButtons();
      this._showBattleMessage('Giliranmu! Pilih tindakan armada, lalu jawab soal.');
    }, 450);
  },

  _onBattleWon() {
    const activeSession = this.sessionId;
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
    this._showBattleMessage(`🏆 Menang! +${reward} EXP, +${goldReward} koin emas.${leveledUp ? ' Pilih peningkatan armada!' : ''}`);
    setTimeout(() => {
      if (activeSession !== this.sessionId) return;
      if (G.player.pendingLevelUps > 0) Game.showLevelUp();
      else Game.advanceNode();
    }, 1400);
  },

  _onBattleLost() {
    const activeSession = this.sessionId;
    this.state = 'battle_lost';
    Audio.sfx.gameOver();
    Audio.stopBGM();
    this._showBattleMessage('💀 Kapal karam di lautan. Coba berlayar lagi!');
    setTimeout(() => {
      if (activeSession === this.sessionId) Game.showGameOver();
    }, 1600);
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
  },

  _updateRound() {
    document.getElementById('battle-round-text').textContent = `Gelombang ${this.round}`;
  },

  _showAttackButtons() {
    document.getElementById('attack-buttons').classList.remove('hidden');
  },

  _hideAttackButtons() {
    document.getElementById('attack-buttons').classList.add('hidden');
  },

  _showBattleMessage(message) {
    const element = document.getElementById('battle-message');
    element.textContent = message;
    element.classList.remove('hidden');
  },
};
