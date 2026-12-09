'use strict';
// roguelike.js — Branching sea route and ocean voyage events

const MapGen = {
  generate(difficulty) {
    const floors = [
      [{ col: 1, type: 'battle', enemy: 'redWarrior' }],
      [
        { col: 0, type: 'battle', enemy: 'redWarrior' },
        { col: 1, type: 'camp' },
        { col: 2, type: 'elite', enemy: 'redArcher' },
      ],
      [
        { col: 0, type: 'event' },
        { col: 1, type: 'battle', enemy: 'redArcher' },
        { col: 2, type: 'shop' },
      ],
      [
        { col: 0, type: 'elite', enemy: 'redLancer' },
        { col: 1, type: 'battle', enemy: 'redArcher' },
        { col: 2, type: 'event' },
      ],
      [
        { col: 0, type: 'battle', enemy: 'redLancer' },
        { col: 1, type: 'camp' },
        { col: 2, type: 'shop' },
      ],
      [
        { col: 0, type: 'event' },
        { col: 1, type: 'elite', enemy: 'redLancer' },
        { col: 2, type: 'battle', enemy: 'redLancer' },
      ],
      [
        { col: 0, type: 'shop' },
        { col: 1, type: 'battle', enemy: 'redArcher' },
        { col: 2, type: 'elite', enemy: 'redLancer' },
      ],
      [
        { col: 0, type: 'elite', enemy: 'redLancer' },
        { col: 1, type: 'event' },
        { col: 2, type: 'camp' },
      ],
      [{ col: 1, type: 'boss', enemy: 'redGeneral' }],
    ];

    const nodes = [];
    floors.forEach((floor, row) => {
      floor.forEach(node => nodes.push({
        ...node,
        id: `${row}-${node.col}`,
        floor: row,
        cleared: false,
      }));
    });

    return { nodes, difficulty, currentFloor: 0, previousColumn: 1 };
  },
};

const OCEAN_EVENTS = [
  {
    icon: '🧰',
    title: 'Peti Harta Terapung',
    description: 'Sebuah peti kayu mengapung di antara ombak tenang. Pilih perbekalan yang paling dibutuhkan kapalmu.',
    choices: [
      { label: 'Ambil koin emas', detail: '+18 koin', effect: { gold: 18 }, impact: 'positive' },
      { label: 'Minum eliksir laut', detail: '+20 HP', effect: { hp: 20 }, impact: 'positive' },
    ],
  },
  {
    icon: '🏝️',
    title: 'Mata Air Pulau Karang',
    description: 'Pulau kecil di kejauhan memiliki sumber air tawar dan langit cerah untuk menavigasi bintang.',
    choices: [
      { label: 'Perbaiki lambung & kru', detail: '+24 HP (tidak melebihi HP maksimum)', effect: { hp: 24 }, impact: 'positive' },
      { label: 'Kalibrasi kompas bintang', detail: '+8 detik waktu menjawab untuk sisa pelayaran', effect: { bonusTime: 8 }, impact: 'positive' },
    ],
  },
  {
    icon: '🚩',
    title: 'Panji Armada Biru',
    description: 'Panji kerajaan berkibar gagah di mercusuar pulau, membangkitkan semangat seluruh awak kapal.',
    choices: [
      { label: 'Berkah meriam', detail: '+2 bonus daya tembak', effect: { bonusAtk: 2 }, impact: 'positive' },
      { label: 'Hadiah upeti pelabuhan', detail: '+15 koin', effect: { gold: 15 }, impact: 'positive' },
    ],
  },
  {
    icon: '⛵',
    title: 'Perahu Pedagang Laut',
    description: 'Pedagang perahu menawarkan persediaan berlayar dengan harga pasti. Kamu juga boleh berlayar terus.',
    choices: [
      { label: 'Beli mesiu meriam', detail: 'Bayar 12 koin, dapat +2 bonus daya tembak', requiredGold: 12, effect: { gold: -12, bonusAtk: 2 }, impact: 'mixed' },
      { label: 'Beli botol eliksir', detail: 'Bayar 8 koin, pulihkan 18 HP', requiredGold: 8, effect: { gold: -8, hp: 18 }, impact: 'mixed' },
      { label: 'Lanjutkan berlayar', detail: 'Tidak ada perubahan', effect: {}, impact: 'neutral' },
    ],
  },
  {
    icon: '🪸',
    title: 'Selat Karang Tajam',
    description: 'Terumbu karang menghalangi jalur. Menyewa pemandu kapal butuh koin, sementara menerobos berisiko menggores lambung.',
    choices: [
      { label: 'Bayar pemandu selat', detail: 'Bayar 8 koin, tidak kehilangan HP', requiredGold: 8, effect: { gold: -8 }, impact: 'mixed' },
      { label: 'Terobos gelombang karang', detail: 'Kehilangan 8 HP, temukan 14 koin', effect: { hp: -8, gold: 14 }, impact: 'negative' },
    ],
  },
  {
    icon: '⚓',
    title: 'Bangkai Kapal Perompak',
    description: 'Bangkai kapal karam menyimpan koin emas di palka, tetapi balok kayunya mudah runtuh.',
    choices: [
      { label: 'Biarkan dan berlayar', detail: 'Aman, tidak ada perubahan', effect: {}, impact: 'neutral' },
      { label: 'Selami bangkai kapal', detail: 'Dapat 24 koin, kehilangan 10 HP', effect: { gold: 24, hp: -10 }, impact: 'negative' },
    ],
  },
  {
    icon: '🌫️',
    title: 'Kabut Samudra Tebal',
    description: 'Kabut tebal menyelimuti laut. Pilih rute pelayaran yang akibatnya sudah jelas.',
    choices: [
      { label: 'Nyalakan suar kapal', detail: 'Bayar 5 koin untuk jalur aman', requiredGold: 5, effect: { gold: -5 }, impact: 'mixed' },
      { label: 'Terabas kabut', detail: 'Kehilangan 7 HP, dapat 10 koin', effect: { hp: -7, gold: 10 }, impact: 'negative' },
    ],
  },
  {
    icon: '🪙',
    title: 'Peti Misteri Dasar Laut',
    description: 'Peti harta terkunci di atas rakit tua. Peluang mendapat emas berlimpah atau terkena jebakan sama besar.',
    choices: [
      { label: 'Lewati saja', detail: 'Aman, tidak ada perubahan', effect: {}, impact: 'neutral' },
      {
        label: 'Buka peti harta',
        detail: 'Peluang 50%: +30 koin. Peluang 50%: -10 HP.',
        gamble: true,
        impact: 'random',
      },
    ],
  },
];

const Events = {
  current: null,
  resolved: false,

  show() {
    this.current = OCEAN_EVENTS[Math.floor(Math.random() * OCEAN_EVENTS.length)];
    this.resolved = false;
    G.stats.eventsEncountered++;
    document.getElementById('event-icon').textContent = this.current.icon;
    document.getElementById('event-title').textContent = this.current.title;
    document.getElementById('event-description').textContent = this.current.description;
    const result = document.getElementById('event-result');
    result.textContent = '';
    result.className = 'event-result hidden';

    const choices = document.getElementById('event-choices');
    choices.innerHTML = '';
    this.current.choices.forEach((choice, index) => {
      const button = document.createElement('button');
      button.className = 'event-choice';
      button.disabled = Boolean(choice.requiredGold && G.player.gold < choice.requiredGold);
      button.innerHTML = `<strong>${choice.label}</strong><small>${choice.detail}</small>`;
      if (choice.requiredGold && G.player.gold < choice.requiredGold) {
        button.title = `Butuh ${choice.requiredGold} koin; kamu punya ${G.player.gold}.`;
      }
      button.onclick = () => this.choose(index);
      choices.appendChild(button);
    });
    Game.showScreen('event');
  },

  choose(index) {
    if (this.resolved || !this.current) return;
    const choice = this.current.choices[index];
    if (!choice || (choice.requiredGold && G.player.gold < choice.requiredGold)) return;
    this.resolved = true;
    if (window.Ocean3D && window.Ocean3D.openEventChest) {
      window.Ocean3D.openEventChest();
    }
    let impact = choice.impact;
    let effect = choice.effect || {};
    let outcome = '';
    if (choice.gamble) {
      const won = Math.random() < 0.5;
      impact = won ? 'positive' : 'negative';
      effect = won ? { gold: 30 } : { hp: -10 };
      outcome = won ? 'Berhasil! Harta karunnya kamu dapat!' : 'Ups, perangkap rakit aktif!';
    }

    const changes = this._applyEffect(effect);
    if (impact === 'positive') G.stats.positiveEvents++;
    else if (impact === 'negative' || impact === 'mixed') G.stats.negativeEvents++;
    const result = document.getElementById('event-result');
    result.textContent = [outcome, changes].filter(Boolean).join(' ');
    const feedbackClass = impact === 'positive'
      ? 'correct-feedback'
      : impact === 'neutral' ? 'neutral-feedback' : 'wrong-feedback';
    result.className = `event-result ${feedbackClass}`;
    document.querySelectorAll('#event-choices button').forEach(button => { button.disabled = true; });
    setTimeout(() => Game.advanceNode(), 1800);
  },

  _applyEffect(effect) {
    const player = G.player;
    const changes = [];
    if (effect.hp) {
      const previous = player.hp;
      player.hp = Math.max(1, Math.min(player.maxHp, player.hp + effect.hp));
      const amount = player.hp - previous;
      if (amount) changes.push(`HP ${amount > 0 ? '+' : ''}${amount}.`);
    }
    if (effect.gold) {
      const previous = player.gold;
      player.gold = Math.max(0, player.gold + effect.gold);
      const amount = player.gold - previous;
      if (amount) changes.push(`${amount > 0 ? '+' : ''}${amount} koin.`);
    }
    if (effect.bonusAtk) {
      player.bonusAtk += effect.bonusAtk;
      changes.push(`Bonus daya tembak +${effect.bonusAtk}.`);
    }
    if (effect.bonusTime) {
      player.bonusTime += effect.bonusTime;
      changes.push(`Waktu menjawab +${effect.bonusTime} detik.`);
    }
    if (!changes.length) changes.push('Tidak ada perubahan.');
    return changes.join(' ');
  },
};

const Merchant = {
  open: false,

  show() {
    this.open = true;
    document.getElementById('shop-gold-amount').textContent = `${G.player.gold} koin`;
    document.getElementById('shop-feedback').textContent =
      'Pilih perbekalan laut. Persediaan terbatas untuk seluruh pelayaran.';
    this._renderItems();
    Game.showScreen('shop');
  },

  _renderItems() {
    const container = document.getElementById('shop-items');
    container.innerHTML = '';
    GameData.SHOP_ITEMS.forEach(item => {
      const purchased = G.player.shopPurchases[item.id] || 0;
      const soldOut = purchased >= item.stock;
      const needsHealing = item.effect.type === 'heal' && G.player.hp >= G.player.maxHp;
      const button = document.createElement('button');
      button.className = 'shop-item';
      button.disabled = soldOut || G.player.gold < item.price || needsHealing;
      const icon = document.createElement('img');
      icon.className = 'shop-item-icon';
      icon.src = item.iconSrc;
      icon.alt = '';
      const name = document.createElement('strong');
      name.textContent = item.name;
      const description = document.createElement('span');
      description.textContent = item.description;
      const price = document.createElement('small');
      price.textContent = soldOut
        ? 'Stok habis'
        : needsHealing ? 'HP sudah penuh'
        : `🪙 ${item.price} · Stok ${item.stock - purchased}`;
      button.append(icon, name, description, price);
      button.onclick = () => this.buy(item.id);
      container.appendChild(button);
    });
  },

  buy(itemId) {
    if (!this.open) return;
    const item = GameData.SHOP_ITEMS.find(entry => entry.id === itemId);
    if (!item) return;
    const purchased = G.player.shopPurchases[item.id] || 0;
    if (purchased >= item.stock || G.player.gold < item.price ||
      (item.effect.type === 'heal' && G.player.hp >= G.player.maxHp)) return;

    G.player.gold -= item.price;
    G.player.shopPurchases[item.id] = purchased + 1;
    const amount = item.effect.amount;
    let result = '';
    if (item.effect.type === 'heal') {
      const healed = Math.min(amount, G.player.maxHp - G.player.hp);
      G.player.hp += healed;
      result = healed ? `Pulih ${healed} HP.` : 'HP sudah penuh.';
    } else if (item.effect.type === 'attack') {
      G.player.bonusAtk += amount;
      result = `Daya tembak bertambah ${amount}.`;
    } else if (item.effect.type === 'vitality') {
      G.player.maxHp += amount;
      G.player.hp = Math.min(G.player.maxHp, G.player.hp + amount);
      result = `HP maksimum bertambah ${amount}, dan pulih ${amount} HP.`;
    } else if (item.effect.type === 'time') {
      G.player.bonusTime += amount;
      result = `Waktu menjawab bertambah ${amount} detik.`;
    }

    document.getElementById('shop-gold-amount').textContent = `${G.player.gold} koin`;
    document.getElementById('shop-feedback').textContent = `${item.name} dibeli. ${result}`;
    this._renderItems();
  },

  leave() {
    if (!this.open) return;
    this.open = false;
    Game.advanceNode();
  },
};

const Camp = {
  show() {
    const p = G.player;
    document.getElementById('camp-player-hp').textContent = `HP Kapal: ${p.hp} / ${p.maxHp}`;
    document.getElementById('camp-heal-preview').textContent =
      `Pulihkan hingga ${Math.floor(p.maxHp * 0.4)} HP`;
    document.getElementById('camp-atk-preview').textContent =
      `Daya tembak meriam +3 (sekarang ${p.baseAtk + p.bonusAtk})`;
    document.getElementById('camp-time-preview').textContent =
      `Waktu menjawab +5 detik (total ${p.bonusTime + 5}s)`;
    const feedback = document.getElementById('camp-feedback');
    feedback.textContent = '';
    feedback.classList.remove('visible');
    document.querySelectorAll('.camp-option').forEach(option => {
      option.classList.remove('chosen');
      option.style.pointerEvents = '';
    });
    Game.showScreen('camp');
  },

  choose(option) {
    const p = G.player;
    let message = '';
    switch (option) {
      case 'rest': {
        const healing = Math.floor(p.maxHp * 0.4);
        p.hp = Math.min(p.maxHp, p.hp + healing);
        message = `🏝️ Berlabuh di pulau! Lambung pulih ${healing} HP!`;
        break;
      }
      case 'forge':
        p.bonusAtk += 3;
        message = '💣 Meriam kapal diperkuat (+3 ATK)!';
        break;
      case 'study':
        p.bonusTime += 5;
        message = '🧭 Peta bintang dipelajari! Waktu menjawab +5 detik!';
        break;
      default:
        return;
    }

    document.querySelectorAll('.camp-option').forEach(item => {
      item.classList.remove('chosen');
      item.style.pointerEvents = 'none';
    });
    const chosen = document.querySelector(`.camp-option[data-option="${option}"]`);
    if (chosen) chosen.classList.add('chosen');
    const feedback = document.getElementById('camp-feedback');
    feedback.textContent = message;
    feedback.classList.add('visible');
    setTimeout(() => Game.advanceNode(), 1200);
  },
};
