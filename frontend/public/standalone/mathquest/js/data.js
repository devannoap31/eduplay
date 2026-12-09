'use strict';
// =============================================
//  data.js — Semua konstanta & konfigurasi game (Tema Laut 3D)
// =============================================

const GameData = {
  ACTIONS: {
    attack: { label: 'Tembak Meriam', icon: '💣' },
    defend: { label: 'Perisai Ombak', icon: '🌊' },
  },

  ENEMIES: {
    redWarrior: {
      id: 'redWarrior',
      name: 'Sekoci Perompak',
      maxHp: 46,
      atkRange: [5, 9],
      tier: 1,
      exp: 20,
      specialEvery: 3,
      specialMultiplier: 1.5,
      specialName: 'Tembakan beruntun',
      isBoss: false,
    },
    redArcher: {
      id: 'redArcher',
      name: 'Kapal Penembak',
      maxHp: 58,
      atkRange: [7, 12],
      tier: 2,
      exp: 30,
      specialEvery: 2,
      specialMultiplier: 1.5,
      specialName: 'Hujan peluru meriam',
      isBoss: false,
    },
    redLancer: {
      id: 'redLancer',
      name: 'Kapal Hantu',
      maxHp: 76,
      atkRange: [9, 14],
      tier: 2,
      exp: 45,
      specialEvery: 2,
      specialMultiplier: 1.6,
      specialName: 'Gelombang hantu',
      isBoss: false,
    },
    redGeneral: {
      id: 'redGeneral',
      name: 'Armada Kapten Merah',
      maxHp: 150,
      atkRange: [14, 21],
      tier: 3,
      exp: 100,
      specialEvery: 3,
      specialMultiplier: 1.8,
      specialName: 'Tembakan armada penuh',
      isBoss: true,
    },
  },

  PLAYER_BASE: { name: 'Armada Biru', maxHp: 110, baseAtk: 14 },
  EXP_PER_LEVEL: 60,
  SHOP_ITEMS: [
    {
      id: 'potion',
      name: 'Eliksir Samudra',
      iconSrc: './assets/icons/bottle-large.png',
      description: 'Pulihkan 30 HP lambung kapal, maksimal sampai HP penuh.',
      price: 15,
      stock: 2,
      effect: { type: 'heal', amount: 30 },
    },
    {
      id: 'blade',
      name: 'Mesiu Meriam',
      iconSrc: './assets/icons/cannon.png',
      description: '+3 daya tembak meriam untuk sisa pelayaran.',
      price: 25,
      stock: 1,
      effect: { type: 'attack', amount: 3 },
    },
    {
      id: 'ironArmor',
      name: 'Lambung Kayu Ek',
      iconSrc: './assets/icons/barrel.png',
      description: '+20 HP maksimum kapal dan pulihkan 20 HP.',
      price: 30,
      stock: 1,
      effect: { type: 'vitality', amount: 20 },
    },
    {
      id: 'studyScroll',
      name: 'Kompas Navigasi',
      iconSrc: './assets/icons/chest.png',
      description: '+8 detik waktu menjawab soal.',
      price: 20,
      stock: 1,
      effect: { type: 'time', amount: 8 },
    },
  ],

  getQuestionTier(difficulty) {
    return difficulty === 'tk' ? 1 : 2;
  },
};
