'use strict';
// =============================================
//  data.js — Semua konstanta & konfigurasi game
// =============================================

const TINY_SWORDS_UNITS = './assets/sprites';

function unitAnimation(color, unit, name, file, frames, fps, loop = false, frameSize = 192) {
  return {
    name,
    frames,
    fps,
    loop,
    frameWidth: frameSize,
    frameHeight: frameSize,
    src: `${TINY_SWORDS_UNITS}/${color}%20Units/${unit}/${file}`,
  };
}

const GameData = {
  CANVAS_W: 800,
  CANVAS_H: 360,
  FRAME_SIZE: 192,
  SCALE: 1.6,

  PLAYER_BASE_X: 32,
  PLAYER_ATTACK_X: 205,
  ENEMY_BASE_X: 500,
  ENEMY_ATTACK_X: 365,
  CHARACTER_Y: 30,

  ACTIONS: {
    attack: { label:'Tebas', icon:'⚔️', animation:'Attack01' },
    defend: { label:'Tangkis', icon:'🛡️', animation:'Attack02' },
    focus:  { label:'Fokus', icon:'✨', animation:'Idle' },
    power:  { label:'Pamungkas', icon:'💥', animation:'Attack03' },
  },

  ENEMIES: {
    redWarrior: { id:'redWarrior', name:'Prajurit Merah', sprite:'redWarrior', maxHp:46, atkRange:[5,9], tier:1, exp:20, attackAnim:'Attack01', specialEvery:3, specialMultiplier:1.5, specialName:'Tebasan ganda', isBoss:false },
    redArcher:  { id:'redArcher', name:'Pemanah Merah', sprite:'redArcher', maxHp:58, atkRange:[7,12], tier:2, exp:30, attackAnim:'Attack01', specialEvery:2, specialMultiplier:1.5, specialName:'Hujan panah', isBoss:false },
    redLancer:  { id:'redLancer', name:'Penombak Merah', sprite:'redLancer', maxHp:76, atkRange:[9,14], tier:2, exp:45, attackAnim:'Attack01', specialEvery:2, specialMultiplier:1.6, specialName:'Tusukan tombak', isBoss:false },
    redGeneral: { id:'redGeneral', name:'Jenderal Merah', sprite:'redWarrior', maxHp:150, atkRange:[14,21], tier:3, exp:100, attackAnim:'Attack01', specialEvery:3, specialMultiplier:1.8, specialName:'Serangan komando', isBoss:true },
  },

  PLAYER_BASE: { name:'Ksatria Biru', maxHp:110, baseAtk:14 },
  EXP_PER_LEVEL: 60,
  SHOP_ITEMS: [
    { id:'potion', name:'Ramuan Medis', iconSrc:'./assets/sprites/icons/Icon_04.png', description:'Pulihkan 30 HP, maksimal sampai HP penuh.', price:15, stock:2, effect:{ type:'heal', amount:30 } },
    { id:'blade', name:'Batu Asah', iconSrc:'./assets/sprites/icons/Icon_05.png', description:'+3 ATK untuk sisa petualangan.', price:25, stock:1, effect:{ type:'attack', amount:3 } },
    { id:'ironArmor', name:'Zirah Baja', iconSrc:'./assets/sprites/icons/Icon_06.png', description:'+20 HP maksimum dan pulihkan 20 HP.', price:30, stock:1, effect:{ type:'vitality', amount:20 } },
    { id:'studyScroll', name:'Gulungan Belajar', iconSrc:'./assets/sprites/icons/Icon_11.png', description:'+8 detik waktu menjawab soal.', price:20, stock:1, effect:{ type:'time', amount:8 } },
  ],

  ANIM_DATA: {
    blueWarrior: [
      unitAnimation('Blue', 'Warrior', 'Idle', 'Warrior_Idle.png', 8, 7, true),
      unitAnimation('Blue', 'Warrior', 'Walk', 'Warrior_Run.png', 6, 9, true),
      unitAnimation('Blue', 'Warrior', 'Attack01', 'Warrior_Attack1.png', 4, 10),
      unitAnimation('Blue', 'Warrior', 'Attack02', 'Warrior_Guard.png', 6, 9),
      unitAnimation('Blue', 'Warrior', 'Attack03', 'Warrior_Attack2.png', 4, 10),
      unitAnimation('Blue', 'Warrior', 'Hurt', 'Warrior_Guard.png', 6, 10),
    ],
    redWarrior: [
      unitAnimation('Red', 'Warrior', 'Idle', 'Warrior_Idle.png', 8, 7, true),
      unitAnimation('Red', 'Warrior', 'Walk', 'Warrior_Run.png', 6, 9, true),
      unitAnimation('Red', 'Warrior', 'Attack01', 'Warrior_Attack1.png', 4, 10),
      unitAnimation('Red', 'Warrior', 'Attack02', 'Warrior_Guard.png', 6, 9),
      unitAnimation('Red', 'Warrior', 'Hurt', 'Warrior_Guard.png', 6, 10),
    ],
    redArcher: [
      unitAnimation('Red', 'Archer', 'Idle', 'Archer_Idle.png', 6, 7, true),
      unitAnimation('Red', 'Archer', 'Walk', 'Archer_Run.png', 4, 9, true),
      unitAnimation('Red', 'Archer', 'Attack01', 'Archer_Shoot.png', 8, 10),
      unitAnimation('Red', 'Archer', 'Hurt', 'Archer_Idle.png', 6, 10),
    ],
    redLancer: [
      unitAnimation('Red', 'Lancer', 'Idle', 'Lancer_Idle.png', 12, 7, true, 320),
      unitAnimation('Red', 'Lancer', 'Walk', 'Lancer_Run.png', 6, 9, true, 320),
      unitAnimation('Red', 'Lancer', 'Attack01', 'Lancer_Right_Attack.png', 3, 10, false, 320),
      unitAnimation('Red', 'Lancer', 'Attack02', 'Lancer_Right_Defence.png', 6, 9, false, 320),
      unitAnimation('Red', 'Lancer', 'Hurt', 'Lancer_Right_Defence.png', 6, 10, false, 320),
    ],
  },

  getQuestionTier(difficulty) {
    return difficulty === 'tk' ? 1 : 2;
  },
};
