'use strict';
// questions.js — Generator soal Matematika & Isi Huruf Buah-Buahan (TK & SD)

const FRUIT_BANK = [
  { word: 'APEL', image: './assets/fruits/Apple.png', icon: '🍏', clue: 'Buah renyah dan segar berwarna hijau atau merah' },
  { word: 'PISANG', image: './assets/fruits/Banana.png', icon: '🍌', clue: 'Buah panjang melengkung berwarna kuning' },
  { word: 'CERI', image: './assets/fruits/Cherry.png', icon: '🍒', clue: 'Buah merah kecil mungil bertangkai dua' },
  { word: 'ANGGUR', image: './assets/fruits/Grape.png', icon: '🍇', clue: 'Buah ungu bulat kecil yang bergerombol' },
  { word: 'KIWI', image: './assets/fruits/Kiwi.png', icon: '🥝', clue: 'Buah cokelat berbulu dengan daging hijau segar' },
  { word: 'LEMON', image: './assets/fruits/Lemon.png', icon: '🍋', clue: 'Buah kuning cerah yang rasanya asam segar' },
  { word: 'JERUK', image: './assets/fruits/Orange.png', icon: '🍊', clue: 'Buah berwarna oranye yang kaya vitamin C' },
  { word: 'PERSIK', image: './assets/fruits/Peach.png', icon: '🍑', clue: 'Buah manis lembut berwarna jingga kemerahan' },
  { word: 'PIR', image: './assets/fruits/Pear.png', icon: '🍐', clue: 'Buah hijau manis berbentuk seperti lonceng' },
  { word: 'NANAS', image: './assets/fruits/Pineapple.png', icon: '🍍', clue: 'Buah kuning bermahkota daun hijau runcing' },
  { word: 'STROBERI', image: './assets/fruits/Strawberry.png', icon: '🍓', clue: 'Buah merah berbintik dengan rasa manis asam' },
  { word: 'SEMANGKA', image: './assets/fruits/Watermelon.png', icon: '🍉', clue: 'Buah besar berair merah di dalam dan hijau di luar' },
];

const FRUIT_SYLLABLE_BANK = [
  { parts: ['A', 'PE', 'L'], idx: 1, word: 'APEL', image: './assets/fruits/Apple.png', clue: 'Buah renyah dan segar berwarna hijau atau merah' },
  { parts: ['PI', 'SA', 'NG'], idx: 1, word: 'PISANG', image: './assets/fruits/Banana.png', clue: 'Buah panjang melengkung berwarna kuning' },
  { parts: ['CE', 'RI'], idx: 1, word: 'CERI', image: './assets/fruits/Cherry.png', clue: 'Buah merah kecil mungil bertangkai dua' },
  { parts: ['ANG', 'GU', 'R'], idx: 1, word: 'ANGGUR', image: './assets/fruits/Grape.png', clue: 'Buah ungu bulat kecil yang bergerombol' },
  { parts: ['KI', 'WI'], idx: 0, word: 'KIWI', image: './assets/fruits/Kiwi.png', clue: 'Buah cokelat berbulu dengan daging hijau segar' },
  { parts: ['LE', 'MO', 'N'], idx: 1, word: 'LEMON', image: './assets/fruits/Lemon.png', clue: 'Buah kuning cerah yang rasanya asam segar' },
  { parts: ['JE', 'RU', 'K'], idx: 1, word: 'JERUK', image: './assets/fruits/Orange.png', clue: 'Buah berwarna oranye yang kaya vitamin C' },
  { parts: ['PER', 'SI', 'K'], idx: 1, word: 'PERSIK', image: './assets/fruits/Peach.png', clue: 'Buah manis lembut berwarna jingga kemerahan' },
  { parts: ['NA', 'NA', 'S'], idx: 1, word: 'NANAS', image: './assets/fruits/Pineapple.png', clue: 'Buah kuning bermahkota daun hijau runcing' },
  { parts: ['STRO', 'BE', 'RI'], idx: 1, word: 'STROBERI', image: './assets/fruits/Strawberry.png', clue: 'Buah merah berbintik dengan rasa manis asam' },
  { parts: ['SE', 'MA', 'NGKA'], idx: 1, word: 'SEMANGKA', image: './assets/fruits/Watermelon.png', clue: 'Buah besar berair merah di dalam dan hijau di luar' },
];

const VOWELS = ['A', 'I', 'U', 'E', 'O'];
const CONSONANTS = ['B', 'C', 'D', 'G', 'H', 'J', 'K', 'L', 'M', 'N', 'P', 'R', 'S', 'T', 'W'];
const ALL_LETTERS = [...VOWELS, ...CONSONANTS];

const QGen = {
  generate(tier, options = {}) {
    tier = Math.max(1, Math.min(3, tier));
    const mode = options.mode ||
      (typeof Game !== 'undefined' && Game.subjectMode) ||
      'math';
    if (mode === 'word') {
      return this._generateWord(tier, options);
    }
    let q;
    if (tier === 1)      q = this._tier1(options.easier ? 5 : 10);
    else if (tier === 2) q = this._tier2();
    else                 q = this._tier3();
    q.choices = this._makeChoices(q.answer, tier);
    return q;
  },

  _generateWord(tier, options = {}) {
    if (tier === 1) {
      const pool = options.easier
        ? FRUIT_BANK.filter((item) => item.word.length <= 5)
        : FRUIT_BANK;
      return this._makeMissingLetterQuestion(pool);
    }
    if (tier === 2 && Math.random() < 0.5) {
      const longPool = FRUIT_BANK.filter((item) => item.word.length >= 5);
      return this._makeMissingLetterQuestion(longPool);
    }
    return this._makeSyllableQuestion(FRUIT_SYLLABLE_BANK);
  },

  _makeMissingLetterQuestion(bank) {
    const entry = bank[this._rand(0, bank.length - 1)];
    const word = entry.word;
    const minIdx = word.length <= 3 ? 1 : 0;
    const maxIdx = word.length - 1;
    const candidateIndices = [];
    for (let i = minIdx; i <= maxIdx; i += 1) {
      if (i > 0 || word.length >= 4) candidateIndices.push(i);
    }
    const hideIdx = candidateIndices[this._rand(0, candidateIndices.length - 1)];
    const answer = word[hideIdx];
    const masked = word
      .split('')
      .map((ch, idx) => (idx === hideIdx ? '_' : ch))
      .join(' ');

    const isVowel = VOWELS.includes(answer);
    const pool = isVowel ? VOWELS : CONSONANTS;
    const choiceSet = new Set([answer]);
    let guard = 0;
    while (choiceSet.size < 4 && guard++ < 80) {
      const candidate = pool[this._rand(0, pool.length - 1)];
      if (candidate !== answer) choiceSet.add(candidate);
    }
    while (choiceSet.size < 4) {
      const candidate = ALL_LETTERS[this._rand(0, ALL_LETTERS.length - 1)];
      if (candidate !== answer) choiceSet.add(candidate);
    }

    return {
      question: masked,
      image: entry.image,
      word: entry.word,
      answer,
      choices: this._shuffle([...choiceSet]),
      hint: `Petunjuk buah: ${entry.clue}. Sebutkan huruf yang kurang!`,
      explanation: `Buah ini adalah ${word} (kurang huruf ${answer}).`,
      operation: 'missing_letter',
    };
  },

  _makeSyllableQuestion(bank) {
    const entry = bank[this._rand(0, bank.length - 1)];
    const answer = entry.parts[entry.idx];
    const masked = entry.parts
      .map((part, idx) => (idx === entry.idx ? '[ _ ]' : part))
      .join(' ');

    const choiceSet = new Set([answer]);
    const letters = answer.split('');
    let guard = 0;
    while (choiceSet.size < 4 && guard++ < 80) {
      let distractor;
      if (letters.length === 2 && VOWELS.includes(letters[1]) && Math.random() < 0.72) {
        if (Math.random() < 0.5) {
          distractor = letters[0] + VOWELS[this._rand(0, VOWELS.length - 1)];
        } else {
          distractor = CONSONANTS[this._rand(0, CONSONANTS.length - 1)] + letters[1];
        }
      } else {
        const other = bank[this._rand(0, bank.length - 1)];
        distractor = other.parts[other.idx];
      }
      if (distractor && distractor.length === answer.length && distractor !== answer) {
        choiceSet.add(distractor);
      }
    }
    while (choiceSet.size < 4) {
      const fallback = CONSONANTS[this._rand(0, CONSONANTS.length - 1)] + VOWELS[this._rand(0, VOWELS.length - 1)];
      if (fallback !== answer) choiceSet.add(fallback);
    }

    return {
      question: masked,
      image: entry.image,
      word: entry.word,
      answer,
      choices: this._shuffle([...choiceSet]),
      hint: `Petunjuk buah: ${entry.clue}. Sambung suku kata yang hilang!`,
      explanation: `Buah ini adalah ${entry.word} (sambung dengan "${answer}").`,
      operation: 'syllable_join',
    };
  },

  _tier1(max) {
    const op = Math.random() < 0.5 ? '+' : '-';
    let a = this._rand(1, max), b = this._rand(1, max);
    if (op === '-' && a < b) [a,b] = [b,a];
    const answer = op === '+' ? a + b : a - b;
    const explanation = op === '+'
      ? `Gabungkan ${a} dan ${b}: ${a} + ${b} = ${answer}.`
      : `Kurangi ${b} dari ${a}: ${a} - ${b} = ${answer}.`;
    const hint = op === '+'
      ? `Bayangkan ada ${a} kerang. Tambah ${b} kerang lagi. Hitung semua kerangnya.`
      : `Bayangkan ada ${a} mutiara. Ambil ${b} mutiara. Hitung mutiara yang tersisa.`;
    return {
      question:`${a} ${op} ${b} = ?`,
      answer,
      explanation,
      hint,
      operation:op === '+' ? 'addition' : 'subtraction',
    };
  },

  _tier2() {
    const type = this._rand(0,2);
    if (type === 0) {
      const op = Math.random() < 0.5 ? '+' : '-';
      let a = this._rand(10,80), b = this._rand(5,40);
      if (op === '-' && a < b) [a,b] = [b,a];
      const answer = op === '+' ? a + b : a - b;
      return {
        question:`${a} ${op} ${b} = ?`,
        answer,
        explanation:`${a} ${op} ${b} = ${answer}.`,
        hint:op === '+'
          ? 'Pisahkan puluhan dan satuan, lalu jumlahkan.'
          : 'Kurangi satuan terlebih dahulu, lalu periksa puluhannya.',
        operation:op === '+' ? 'addition' : 'subtraction',
      };
    } else if (type === 1) {
      const a = this._rand(2,10), b = this._rand(2,10);
      return {
        question:`${a} × ${b} = ?`,
        answer:a*b,
        explanation:`Ada ${a} kelompok, masing-masing berisi ${b}: ${a} × ${b} = ${a*b}.`,
        hint:'Perkalian adalah penjumlahan berulang dari kelompok yang sama besar.',
        operation:'multiplication',
      };
    } else {
      const b = this._rand(2,10), ans = this._rand(2,10);
      return {
        question:`${b*ans} ÷ ${b} = ?`,
        answer:ans,
        explanation:`Bagi ${b*ans} menjadi ${b} kelompok sama banyak: hasilnya ${ans}.`,
        hint:`Pikirkan: angka berapa yang dikali ${b} menghasilkan ${b*ans}?`,
        operation:'division',
      };
    }
  },

  _tier3() {
    const type = this._rand(0,2);
    if (type === 0) {
      const a = this._rand(2,9)*10, b = this._rand(2,9);
      return {
        question:`${a} × ${b} = ?`,
        answer:a*b,
        explanation:`Kalikan ${a} dengan ${b}: ${a} × ${b} = ${a*b}.`,
        hint:'Gunakan perkalian bersusun atau pecah salah satu angka menjadi puluhan dan satuan.',
        operation:'multiplication',
      };
    } else if (type === 1) {
      const b = this._rand(2,9), ans = this._rand(10,20);
      return {
        question:`${b*ans} ÷ ${b} = ?`,
        answer:ans,
        explanation:`Bagi ${b*ans} dengan ${b}: ${b*ans} ÷ ${b} = ${ans}.`,
        hint:`Gunakan operasi kebalikan: cari angka yang jika dikali ${b} hasilnya ${b*ans}.`,
        operation:'division',
      };
    } else {
      const b = this._rand(2,9), c = this._rand(2,9), a = this._rand(5,30);
      const product = b * c;
      const answer = a + product;
      return {
        question:`${a} + (${b} × ${c}) = ?`,
        answer,
        explanation:`Kerjakan perkalian dulu: ${b} × ${c} = ${product}. Lalu ${a} + ${product} = ${answer}.`,
        hint:'Kerjakan perkalian di dalam kurung terlebih dahulu, baru lakukan penjumlahan.',
        operation:'mixed',
      };
    }
  },

  _makeChoices(answer, tier) {
    const choices = new Set([answer]);
    let i = 0;
    while (choices.size < 4 && i++ < 100) {
      const d = this._makeDistractor(answer, tier);
      if (d > 0 && d !== answer) choices.add(d);
    }
    while (choices.size < 4) choices.add(answer + choices.size * 3);
    return this._shuffle([...choices]);
  },

  _makeDistractor(answer, tier) {
    const s = this._rand(0,4);
    if (s===0) return answer + this._rand(1,3);
    if (s===1) return answer - this._rand(1,3);
    if (s===2) return answer + this._rand(-6,6) * (tier>1?2:1);
    if (s===3) { const r=parseInt(String(answer).split('').reverse().join('')); return (r>0&&r!==answer)?r:answer+5; }
    return answer + this._rand(5,15);
  },

  _rand(min,max){ return Math.floor(Math.random()*(max-min+1))+min; },
  _shuffle(arr){ for(let i=arr.length-1;i>0;i--){ const j=Math.floor(Math.random()*(i+1));[arr[i],arr[j]]=[arr[j],arr[i]]; } return arr; },
};
