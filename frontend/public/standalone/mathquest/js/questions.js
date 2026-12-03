'use strict';
// questions.js — Generator soal matematika TK & SD

const QGen = {
  generate(tier, options = {}) {
    tier = Math.max(1, Math.min(3, tier));
    let q;
    if (tier === 1)      q = this._tier1(options.easier ? 5 : 10);
    else if (tier === 2) q = this._tier2();
    else                 q = this._tier3();
    q.choices = this._makeChoices(q.answer, tier);
    return q;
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
      ? 'Tambah berarti menggabungkan dua kelompok. Mulai dari angka yang lebih besar.'
      : `Mulai dari ${a}, lalu hitung mundur sebanyak ${b}.`;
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
