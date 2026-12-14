// =========================================================================
// 1. SIMULASI MIKROSKOP HIDUP DI LATAR BELAKANG (CANVAS 2D REALISTIS)
// =========================================================================
const canvas = document.getElementById('microscopeCanvas');
const ctx = canvas.getContext('2d');

let width = (canvas.width = window.innerWidth);
let height = (canvas.height = window.innerHeight);

window.addEventListener('resize', () => {
  width = canvas.width = window.innerWidth;
  height = canvas.height = window.innerHeight;
});

let zoomFactor = 1.0;
let gramFilter = 'normal';
const mouse = { x: width / 2, y: height / 2, active: false };

window.addEventListener('mousemove', (e) => {
  mouse.x = e.clientX;
  mouse.y = e.clientY;
  mouse.active = true;
});

class Microbe {
  constructor() {
    this.reset(true);
  }

  reset(initial = false) {
    this.x = initial ? Math.random() * width : (Math.random() < 0.5 ? -40 : width + 40);
    this.y = Math.random() * height;
    const types = ['kokus', 'basil', 'spirilum'];
    this.type = types[Math.floor(Math.random() * types.length)];
    this.isGramPos = Math.random() > 0.45;
    this.angle = Math.random() * Math.PI * 2;
    this.speed = 0.25 + Math.random() * 0.55;
    this.wobble = Math.random() * 100;
    this.scale = 0.7 + Math.random() * 0.7;
  }

  update() {
    this.wobble += 0.04;
    this.angle += Math.sin(this.wobble) * 0.018;

    if (mouse.active) {
      const dx = this.x - mouse.x;
      const dy = this.y - mouse.y;
      const dist = Math.hypot(dx, dy);
      if (dist < 130 && dist > 1) {
        this.x += (dx / dist) * 0.9;
        this.y += (dy / dist) * 0.9;
      }
    }

    this.x += Math.cos(this.angle) * this.speed * zoomFactor;
    this.y += Math.sin(this.angle) * this.speed * zoomFactor;

    if (this.x < -80 || this.x > width + 80 || this.y < -80 || this.y > height + 80) {
      this.reset(false);
    }
  }

  getColors() {
    if (gramFilter === 'gram-pos') {
      return this.isGramPos
        ? { fill: 'rgba(147, 51, 234, 0.55)', stroke: '#d8b4fe' }
        : { fill: 'rgba(148, 163, 184, 0.18)', stroke: 'rgba(148,163,184,0.35)' };
    }
    if (gramFilter === 'gram-neg') {
      return !this.isGramPos
        ? { fill: 'rgba(244, 114, 182, 0.55)', stroke: '#fbcfe8' }
        : { fill: 'rgba(148, 163, 184, 0.18)', stroke: 'rgba(148,163,184,0.35)' };
    }
    if (this.type === 'kokus') return { fill: 'rgba(168, 85, 247, 0.35)', stroke: '#c084fc' };
    if (this.type === 'basil') return { fill: 'rgba(16, 185, 129, 0.32)', stroke: '#6ee7b7' };
    return { fill: 'rgba(245, 158, 11, 0.32)', stroke: '#fcd34d' };
  }

  draw() {
    const s = this.scale * zoomFactor;
    const colors = this.getColors();

    ctx.save();
    ctx.translate(this.x, this.y);
    ctx.rotate(this.angle);
    ctx.scale(s, s);
    ctx.fillStyle = colors.fill;
    ctx.strokeStyle = colors.stroke;
    ctx.lineWidth = 1.6;

    if (this.type === 'kokus') {
      for (let i = -1; i <= 1; i++) {
        ctx.beginPath();
        ctx.arc(i * 11, Math.sin(this.wobble + i) * 2, 6.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      }
    } else if (this.type === 'basil') {
      ctx.beginPath();
      ctx.roundRect(-18, -7, 36, 14, 7);
      ctx.fill();
      ctx.stroke();

      ctx.beginPath();
      ctx.moveTo(-18, 0);
      for (let x = 0; x <= 26; x += 4) {
        ctx.lineTo(-18 - x, Math.sin(this.wobble * 2 + x * 0.25) * 4);
      }
      ctx.stroke();
    } else {
      ctx.beginPath();
      for (let x = -22; x <= 22; x += 3) {
        const y = Math.sin(x * 0.25 + this.wobble) * 6;
        if (x === -22) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.lineWidth = 4;
      ctx.stroke();
    }

    ctx.restore();
  }
}

const microbes = Array.from({ length: 42 }, () => new Microbe());

function animateMicroscope() {
  ctx.fillStyle = '#040b16';
  ctx.fillRect(0, 0, width, height);

  const grad = ctx.createRadialGradient(mouse.x, mouse.y, 20, mouse.x, mouse.y, 460);
  grad.addColorStop(0, 'rgba(14, 116, 144, 0.22)');
  grad.addColorStop(0.6, 'rgba(15, 23, 42, 0.08)');
  grad.addColorStop(1, 'rgba(4, 11, 22, 0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, width, height);

  ctx.strokeStyle = 'rgba(56, 189, 248, 0.04)';
  ctx.lineWidth = 1;
  const step = 60 * zoomFactor;
  for (let x = 0; x < width; x += step) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, height);
    ctx.stroke();
  }
  for (let y = 0; y < height; y += step) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(width, y);
    ctx.stroke();
  }

  microbes.forEach((m) => {
    m.update();
    m.draw();
  });

  requestAnimationFrame(animateMicroscope);
}
animateMicroscope();

const zoomSlider = document.getElementById('zoomSlider');
const zoomValue = document.getElementById('zoomValue');
zoomSlider.addEventListener('input', (e) => {
  const val = Number(e.target.value);
  zoomValue.textContent = `${val}x`;
  zoomFactor = val / 400;
});

function setGramFilter(mode) {
  gramFilter = mode;
  document.querySelectorAll('.filter-btn').forEach((btn) => {
    btn.classList.toggle('active', btn.dataset.filter === mode);
  });
}

document.querySelectorAll('.filter-btn').forEach((btn) => {
  btn.addEventListener('click', () => setGramFilter(btn.dataset.filter));
});

// =========================================================================
// 2. NAVIGASI CABANG PETA KONSEP
// =========================================================================
document.querySelectorAll('.nav-pill').forEach((pill) => {
  pill.addEventListener('click', () => {
    document.querySelectorAll('.nav-pill').forEach((p) => p.classList.remove('active'));
    pill.classList.add('active');
    const target = pill.dataset.target;

    document.querySelectorAll('.concept-section').forEach((sec) => {
      if (target === 'all' || sec.dataset.category === target) {
        sec.classList.remove('hidden-section');
      } else {
        sec.classList.add('hidden-section');
      }
    });
  });
});

// =========================================================================
// 3. ANATOMI SEL BAKTERI INTERAKTIF & ANIMASI FLAGELUM
// =========================================================================
const organelleData = {
  kapsul: {
    badge: 'Lapisan Terluar',
    title: 'Kapsul',
    func: 'Fungsi Utama: Melindungi sel bakteri dari kekeringan, fagositosis sel imun inang, serta kondisi lingkungan ekstrem.',
    extra: 'Tersusun atas lapisan polisakarida atau polipeptida kental yang meningkatkan virulensi bakteri patogen.'
  },
  dinding: {
    badge: 'Pelindung Struktural',
    title: 'Dinding Sel',
    func: 'Fungsi Utama: Memberi bentuk sel yang tetap dan perlindungan mekanis agar sel tidak pecah akibat tekanan osmotik.',
    extra: 'Tersusun atas peptidoglikan (gabungan protein dan polisakarida) yang menjadi dasar pengelompokan Gram positif dan Gram negatif.'
  },
  membran: {
    badge: 'Regulator Transportasi',
    title: 'Membran Plasma',
    func: 'Fungsi Utama: Mengatur keluar masuknya zat (bersifat selektif permeabel) dan tempat berlangsungnya respirasi seluler.',
    extra: 'Tersusun atas lapisan fosfolipid bilayer dan protein, terletak tepat di sebelah dalam dinding sel.'
  },
  ribosom: {
    badge: 'Pabrik Protein',
    title: 'Ribosom',
    func: 'Fungsi Utama: Tempat berlangsungnya sintesis protein di dalam sitoplasma sel bakteri.',
    extra: 'Ribosom bakteri berukuran 70S (lebih kecil dari sel eukariotik) dan tersebar bebas di dalam sitoplasma.'
  },
  nukleoid: {
    badge: 'Pusat Informasi Genetik',
    title: 'Nukleoid (DNA)',
    func: 'Fungsi Utama: Pengendali seluruh aktivitas sel dan pembawa informasi genetik yang diwariskan.',
    extra: 'Berupa DNA sirkuler untai ganda yang terkonsentrasi di wilayah sitoplasma tanpa dibungkus membran inti (prokariotik).'
  },
  pili: {
    badge: 'Alat Pelekatan & Konjugasi',
    title: 'Pili (Fimbriae)',
    func: 'Fungsi Utama: Alat perlekatan sel bakteri pada permukaan substrat atau sel inang, serta jembatan transfer DNA saat konjugasi.',
    extra: 'Berupa rambut-rambut halus dan pendek yang tumbuh di permukaan luar dinding sel.'
  },
  flagelum: {
    badge: 'Alat Gerak',
    title: 'Flagelum (Bulu Cambuk)',
    func: 'Fungsi Utama: Alat pergerakan (lokomosi) bakteri di lingkungan cair menuju nutrisi atau menjauhi zat beracun.',
    extra: 'Tersusun atas protein flagelin yang berputar seperti baling-baling.'
  }
};

function selectOrganelle(partKey) {
  const data = organelleData[partKey];
  if (!data) return;

  document.querySelectorAll('.org-btn').forEach((b) => {
    b.classList.toggle('active', b.dataset.part === partKey);
  });

  document.querySelectorAll('.organelle-group').forEach((g) => {
    g.classList.toggle('highlighted', g.dataset.part === partKey);
  });

  document.querySelector('.inspector-badge').textContent = data.badge;
  document.getElementById('orgTitle').textContent = data.title;
  document.getElementById('orgFunc').innerHTML = `<strong>Fungsi Utama:</strong> ${data.func.replace('Fungsi Utama: ', '')}`;
  document.getElementById('orgExtra').textContent = data.extra;
}

document.querySelectorAll('.org-btn, .organelle-group').forEach((el) => {
  el.addEventListener('click', () => selectOrganelle(el.dataset.part));
});

let flagellaActive = true;
let flagPhase = 0;
const flagPath = document.getElementById('flagellumPath');
const flagCore = document.getElementById('flagellumCore');
const toggleFlagellaBtn = document.getElementById('toggleFlagellaBtn');

toggleFlagellaBtn.addEventListener('click', () => {
  flagellaActive = !flagellaActive;
  toggleFlagellaBtn.textContent = flagellaActive ? '🌊 Hentikan Gerak Flagelum' : '🌊 Aktifkan Gerak Flagelum';
});

function animateFlagellum() {
  if (flagellaActive) {
    flagPhase += 0.14;
    const y1 = 190 + Math.sin(flagPhase) * 26;
    const y2 = 190 - Math.sin(flagPhase) * 26;
    const y3 = 185 + Math.cos(flagPhase) * 22;
    const d = `M 415 190 Q 475 ${y1}, 520 190 T 605 ${y3}`;
    flagPath.setAttribute('d', d);
    flagCore.setAttribute('d', d);
  }
  requestAnimationFrame(animateFlagellum);
}
animateFlagellum();

// =========================================================================
// 4. SIMULASI TABUNG KEBUTUHAN OKSIGEN
// =========================================================================
const tubeDots = document.getElementById('tubeDots');

function renderOxygenTube(mode) {
  tubeDots.innerHTML = '';
  for (let i = 0; i < 24; i++) {
    const dot = document.createElement('span');
    dot.style.position = 'absolute';
    dot.style.width = '6px';
    dot.style.height = '6px';
    dot.style.borderRadius = '50%';
    dot.style.background = mode === 'aerob' ? '#34d399' : '#fbbf24';
    dot.style.boxShadow = `0 0 6px ${mode === 'aerob' ? '#34d399' : '#fbbf24'}`;
    dot.style.left = `${14 + Math.random() * 68}%`;
    const topPos = mode === 'aerob' ? 14 + Math.random() * 24 : 62 + Math.random() * 26;
    dot.style.top = `${topPos}%`;
    tubeDots.appendChild(dot);
  }
}

document.querySelectorAll('.oxy-btn').forEach((btn) => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('.oxy-btn').forEach((b) => b.classList.remove('active'));
    btn.classList.add('active');
    renderOxygenTube(btn.dataset.oxy);
  });
});
renderOxygenTube('aerob');

// =========================================================================
// 5. ANIMASI REPRODUKSI BAKTERI
// =========================================================================
const reproCanvas = document.getElementById('reproCanvas');
const rCtx = reproCanvas.getContext('2d');
let reproMode = 'biner';
let reproProgress = 0;

const reproDescriptions = {
  biner:
    '<strong>Pembelahan Biner (Aseksual):</strong> Terjadi pada kondisi lingkungan yang baik. Satu sel induk menggandakan DNA-nya lalu membelah menjadi dua sel anakan yang identik.',
  konjugasi:
    '<strong>Konjugasi (Pertukaran Materi Genetik):</strong> Terjadi melalui pembentukan jembatan sitoplasma (pilus seks) antara dua bakteri untuk mentransfer plasmid DNA, sehingga menambah variasi genetik.'
};

document.querySelectorAll('.repro-tab').forEach((tab) => {
  tab.addEventListener('click', () => {
    document.querySelectorAll('.repro-tab').forEach((t) => t.classList.remove('active'));
    tab.classList.add('active');
    reproMode = tab.dataset.mode;
    reproProgress = 0;
    document.getElementById('reproDescription').innerHTML = reproDescriptions[reproMode];
  });
});

document.getElementById('replayReproBtn').addEventListener('click', () => {
  reproProgress = 0;
});

function drawBacteriumCell(ctx, x, y, w, h, color, dnaColor) {
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = color;
  ctx.strokeStyle = '#fde68a';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.roundRect(-w / 2, -h / 2, w, h, h / 2);
  ctx.fill();
  ctx.stroke();

  ctx.strokeStyle = dnaColor;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(0, 0, Math.min(w, h) * 0.22, 0, Math.PI * 1.7);
  ctx.stroke();
  ctx.restore();
}

function animateRepro() {
  const w = reproCanvas.width;
  const h = reproCanvas.height;
  rCtx.clearRect(0, 0, w, h);

  reproProgress = Math.min(1, reproProgress + 0.0045);
  const t = reproProgress;

  rCtx.font = '600 13px Plus Jakarta Sans';
  rCtx.fillStyle = '#94a3b8';

  if (reproMode === 'biner') {
    if (t < 0.35) {
      const stretch = 130 + (t / 0.35) * 60;
      drawBacteriumCell(rCtx, w / 2, h / 2, stretch, 76, '#ea580c', '#38bdf8');
      rCtx.fillText('Tahap 1: Sel memanjang & DNA bereplikasi', 24, 28);
    } else if (t < 0.7) {
      const p = (t - 0.35) / 0.35;
      const offset = 45 + p * 35;
      drawBacteriumCell(rCtx, w / 2 - offset, h / 2, 115, 74, '#ea580c', '#38bdf8');
      drawBacteriumCell(rCtx, w / 2 + offset, h / 2, 115, 74, '#ea580c', '#38bdf8');
      rCtx.fillText('Tahap 2: Pembentukan sekat pemisah (septum)', 24, 28);
    } else {
      const p = (t - 0.7) / 0.3;
      const offset = 80 + p * 65;
      drawBacteriumCell(rCtx, w / 2 - offset, h / 2, 115, 74, '#0284c7', '#facc15');
      drawBacteriumCell(rCtx, w / 2 + offset, h / 2, 115, 74, '#0284c7', '#facc15');
      rCtx.fillStyle = '#6ee7b7';
      rCtx.fillText('Tahap 3: Terbentuk 2 sel bakteri anakan yang identik!', 24, 28);
    }
  } else {
    const leftX = w / 2 - 140;
    const rightX = w / 2 + 140;

    const bridgeProgress = Math.min(1, t / 0.35);
    rCtx.strokeStyle = '#f472b6';
    rCtx.lineWidth = 10;
    rCtx.beginPath();
    rCtx.moveTo(leftX + 55, h / 2);
    rCtx.lineTo(leftX + 55 + 170 * bridgeProgress, h / 2);
    rCtx.stroke();

    drawBacteriumCell(rCtx, leftX, h / 2, 125, 76, '#7e22ce', '#facc15');
    drawBacteriumCell(rCtx, rightX, h / 2, 125, 76, '#0369a1', t > 0.75 ? '#facc15' : '#38bdf8');

    if (t >= 0.35 && t <= 0.85) {
      const p = (t - 0.35) / 0.5;
      const dnaX = leftX + 55 + 170 * p;
      rCtx.fillStyle = '#facc15';
      rCtx.beginPath();
      rCtx.arc(dnaX, h / 2, 8, 0, Math.PI * 2);
      rCtx.fill();
      rCtx.fillStyle = '#fbcfe8';
      rCtx.fillText('Transfer plasmid DNA melalui jembatan sitoplasma...', 24, 28);
    } else if (t > 0.85) {
      rCtx.fillStyle = '#6ee7b7';
      rCtx.fillText('Konjugasi selesai: Sel resipien memperoleh variasi genetik baru!', 24, 28);
    } else {
      rCtx.fillText('Pembentukan jembatan sitoplasma antar dua bakteri...', 24, 28);
    }
  }

  requestAnimationFrame(animateRepro);
}
animateRepro();

// =========================================================================
// 6. BANK 30 SOAL PILIHAN GANDA MATERI BAKTERI KELAS X SMA
// =========================================================================
const bankSoal30 = [
  {
    cat: 'Pengertian & Ciri Umum',
    q: 'Bakteri dikelompokkan ke dalam kingdom Monera karena memiliki ciri utama berupa...',
    options: [
      'A. Bersel banyak dan memiliki klorofil',
      'B. Bersel tunggal dan bersifat prokariotik (tidak memiliki membran inti)',
      'C. Memiliki membran inti dan dinding sel selulosa',
      'D. Hidup secara parasit obligat di dalam sel inang',
      'E. Memiliki mitokondria dan badan Golgi yang kompleks'
    ],
    ans: 1
  },
  {
    cat: 'Pengertian & Ciri Umum',
    q: 'Kisaran ukuran tubuh bakteri pada umumnya adalah...',
    options: [
      'A. 0,1 – 5 µm',
      'B. 10 – 50 µm',
      'C. 0,5 – 2 mm',
      'D. 100 – 500 nm',
      'E. 1 – 5 cm'
    ],
    ans: 0
  },
  {
    cat: 'Pengertian & Ciri Umum',
    q: 'Komponen utama penyusun dinding sel bakteri sejati (Eubacteria) adalah...',
    options: [
      'A. Kitin',
      'B. Selulosa',
      'C. Peptidoglikan',
      'D. Lignin',
      'E. Pektin'
    ],
    ans: 2
  },
  {
    cat: 'Pengertian & Ciri Umum',
    q: 'Kemampuan beberapa jenis bakteri untuk bertahan hidup pada kondisi lingkungan ekstrem (panas tinggi, kekeringan, atau zat kimia) dilakukan dengan cara membentuk...',
    options: [
      'A. Kapsul',
      'B. Plasmid',
      'C. Endospora',
      'D. Mesosom',
      'E. Vakuola gas'
    ],
    ans: 2
  },
  {
    cat: 'Pengertian & Ciri Umum',
    q: 'Istilah kosmopolit pada ciri-ciri bakteri memiliki arti bahwa bakteri...',
    options: [
      'A. Hanya hidup di lingkungan bersuhu tinggi',
      'B. Dapat ditemukan hidup di berbagai macam habitat (air, tanah, udara, makhluk hidup)',
      'C. Selalu bersifat merugikan bagi manusia',
      'D. Mampu berfotosintesis seperti tumbuhan tingkat tinggi',
      'E. Hanya berkembang biak secara seksual'
    ],
    ans: 1
  },
  {
    cat: 'Struktur Sel Bakteri',
    q: 'Bagian struktur sel bakteri yang berfungsi untuk melindungi sel dari kekeringan dan serangan fagositosis sel darah putih inang adalah...',
    options: [
      'A. Ribosom',
      'B. Kapsul',
      'C. Nukleoid',
      'D. Flagelum',
      'E. Sitoplasma'
    ],
    ans: 1
  },
  {
    cat: 'Struktur Sel Bakteri',
    q: 'Fungsi utama dinding sel pada bakteri adalah...',
    options: [
      'A. Mengatur keluar masuknya ion secara selektif',
      'B. Tempat berlangsungnya sintesis protein',
      'C. Memberi bentuk sel yang tetap dan perlindungan mekanis',
      'D. Sebagai alat perlekatan pada substrat',
      'E. Menyimpan cadangan makanan berupa glikogen'
    ],
    ans: 2
  },
  {
    cat: 'Struktur Sel Bakteri',
    q: 'Bagian sel bakteri yang bersifat selektif permeabel untuk mengatur keluar masuknya zat adalah...',
    options: [
      'A. Kapsul',
      'B. Dinding sel',
      'C. Membran plasma',
      'D. Pili',
      'E. Nukleoid'
    ],
    ans: 2
  },
  {
    cat: 'Struktur Sel Bakteri',
    q: 'Organel berukuran kecil di dalam sitoplasma bakteri yang berfungsi sebagai tempat sintesis protein adalah...',
    options: [
      'A. Lisosom',
      'B. Ribosom',
      'C. Peroksisom',
      'D. Sentriol',
      'E. Nukleolus'
    ],
    ans: 1
  },
  {
    cat: 'Struktur Sel Bakteri',
    q: 'Materi genetik utama bakteri yang mengendalikan seluruh aktivitas sel dan tidak dibungkus membran inti disebut...',
    options: [
      'A. Nukleus',
      'B. Nukleoid (DNA)',
      'C. Kromatin eukariotik',
      'D. Sentromer',
      'E. Kinetokor'
    ],
    ans: 1
  },
  {
    cat: 'Struktur Sel Bakteri',
    q: 'Struktur berupa rambut-rambut halus di permukaan sel bakteri yang berfungsi untuk perlekatan pada sel inang maupun jembatan konjugasi disebut...',
    options: [
      'A. Flagelum',
      'B. Silia',
      'C. Pili',
      'D. Pseudopodia',
      'E. Hifa'
    ],
    ans: 2
  },
  {
    cat: 'Struktur Sel Bakteri',
    q: 'Alat gerak berbentuk cambuk panjang yang membantu bakteri berpindah tempat di medium cair adalah...',
    options: [
      'A. Pili',
      'B. Kapsul',
      'C. Flagelum',
      'D. Mesosom',
      'E. Klorosom'
    ],
    ans: 2
  },
  {
    cat: 'Klasifikasi Bakteri',
    q: 'Bakteri yang memiliki bentuk sel bulat seperti bola dikelompokkan ke dalam tipe...',
    options: [
      'A. Basil',
      'B. Kokus',
      'C. Spirilum',
      'D. Vibrio',
      'E. Spiroseta'
    ],
    ans: 1
  },
  {
    cat: 'Klasifikasi Bakteri',
    q: 'Bakteri berbentuk batang (silindris) disebut...',
    options: [
      'A. Kokus',
      'B. Spirilum',
      'C. Basil',
      'D. Sarkina',
      'E. Stafilokokus'
    ],
    ans: 2
  },
  {
    cat: 'Klasifikasi Bakteri',
    q: 'Bakteri yang memiliki bentuk sel berlekuk-lekuk seperti gelombang atau spiral adalah...',
    options: [
      'A. Monokokus',
      'B. Diplobasil',
      'C. Streptokokus',
      'D. Spirilum',
      'E. Tetrakokus'
    ],
    ans: 3
  },
  {
    cat: 'Klasifikasi Bakteri',
    q: 'Dalam metode pewarnaan Gram, bakteri Gram positif akan menyerap zat warna kristal violet sehingga tampak berwarna...',
    options: [
      'A. Merah muda',
      'B. Ungu',
      'C. Hijau',
      'D. Kuning',
      'E. Bening transparan'
    ],
    ans: 1
  },
  {
    cat: 'Klasifikasi Bakteri',
    q: 'Bakteri Gram negatif tampak berwarna merah muda setelah pewarnaan Gram karena...',
    options: [
      'A. Tidak memiliki membran plasma',
      'B. Lapisan peptidoglikannya tipis sehingga kristal violet luntur saat dicuci alkohol dan menyerap safranin',
      'C. Lapisan peptidoglikannya sangat tebal',
      'D. Mengandung pigmen fikoeritrin',
      'E. Tidak memiliki dinding sel sama sekali'
    ],
    ans: 1
  },
  {
    cat: 'Klasifikasi Bakteri',
    q: 'Bakteri yang mutlak memerlukan oksigen bebas (O₂) untuk proses respirasi selulernya disebut bakteri...',
    options: [
      'A. Anaerob obligat',
      'B. Aerob',
      'C. Fermentatif',
      'D. Kemolitotrof',
      'E. Saprofit'
    ],
    ans: 1
  },
  {
    cat: 'Klasifikasi Bakteri',
    q: 'Jika bakteri dikultur dalam tabung reaksi berisi medium cair dan seluruh koloninya berkumpul di bagian dasar tabung yang tidak mengandung oksigen, maka bakteri tersebut bersifat...',
    options: [
      'A. Aerob',
      'B. Anaerob',
      'C. Fotoautotrof',
      'D. Termofilik',
      'E. Halofilik'
    ],
    ans: 1
  },
  {
    cat: 'Reproduksi Bakteri',
    q: 'Reproduksi aseksual pada bakteri yang berlangsung sangat cepat pada kondisi lingkungan yang baik dan menghasilkan dua sel anakan identik disebut...',
    options: [
      'A. Konjugasi',
      'B. Pembelahan biner',
      'C. Pembentukan tunas',
      'D. Fragmentasi',
      'E. Singami'
    ],
    ans: 1
  },
  {
    cat: 'Reproduksi Bakteri',
    q: 'Pertukaran materi genetik secara langsung melalui jembatan sitoplasma antara dua sel bakteri disebut...',
    options: [
      'A. Transduksi',
      'B. Transformasi',
      'C. Konjugasi',
      'D. Pembelahan biner',
      'E. Mitosis'
    ],
    ans: 2
  },
  {
    cat: 'Reproduksi Bakteri',
    q: 'Keuntungan utama dari proses konjugasi bagi populasi bakteri adalah...',
    options: [
      'A. Menghasilkan keturunan yang 100% identik dengan induknya',
      'B. Menambah variasi genetik sehingga meningkatkan daya adaptasi',
      'C. Memperkecil ukuran sel bakteri',
      'D. Menghentikan metabolisme sel',
      'E. Menghasilkan endospora dalam jumlah besar'
    ],
    ans: 1
  },
  {
    cat: 'Metabolisme & Nutrisi',
    q: 'Bakteri yang mampu menyusun zat organik sendiri dari zat anorganik menggunakan energi cahaya atau energi kimia disebut bakteri...',
    options: [
      'A. Heterotrof',
      'B. Saprofit',
      'C. Parasit',
      'D. Autotrof',
      'E. Dekomposer'
    ],
    ans: 3
  },
  {
    cat: 'Metabolisme & Nutrisi',
    q: 'Bakteri heterotrof yang memperoleh nutrisi dengan cara menguraikan sisa-sisa organisme yang telah mati disebut...',
    options: [
      'A. Parasit',
      'B. Saprofit',
      'C. Fotoautotrof',
      'D. Kemoautotrof',
      'E. Simbion mutualisme'
    ],
    ans: 1
  },
  {
    cat: 'Metabolisme & Nutrisi',
    q: 'Berdasarkan sumber karbonnya, bakteri autotrof memanfaatkan senyawa...',
    options: [
      'A. Glukosa',
      'B. Karbon dioksida (CO₂)',
      'C. Asam amino',
      'D. Asam lemak',
      'E. Selulosa'
    ],
    ans: 1
  },
  {
    cat: 'Metabolisme & Nutrisi',
    q: 'Jenis metabolisme penguraian senyawa organik tanpa oksigen yang menghasilkan produk berupa alkohol atau asam laktat adalah...',
    options: [
      'A. Respirasi aerob',
      'B. Fotosintesis',
      'C. Fermentasi',
      'D. Kemosintesis',
      'E. Fiksasi nitrogen'
    ],
    ans: 2
  },
  {
    cat: 'Peran & Pencegahan',
    q: 'Peran bakteri sebagai dekomposer di dalam ekosistem sangat penting karena berfungsi untuk...',
    options: [
      'A. Menyebabkan penyakit layu pada tanaman',
      'B. Menguraikan bahan organik sisa makhluk hidup menjadi unsur hara bagi tanah',
      'C. Membusukkan makanan kaleng',
      'D. Menghasilkan racun botulinum',
      'E. Menghambat pertumbuhan akar tanaman'
    ],
    ans: 1
  },
  {
    cat: 'Peran & Pencegahan',
    q: 'Contoh produk pangan bioteknologi konvensional yang memanfaatkan peran bakteri menguntungkan adalah...',
    options: [
      'A. Tempe dan tapai ketan',
      'B. Yogurt, keju, dan nata de coco',
      'C. Roti tawar dan bir',
      'D. Kecap manis dan tauco',
      'E. Oncom merah'
    ],
    ans: 1
  },
  {
    cat: 'Peran & Pencegahan',
    q: 'Bakteri yang dikenal sebagai penghasil antibiotik alami (streptomisin) dan berperan dalam produksi antibiotik adalah...',
    options: [
      'A. Clostridium botulinum',
      'B. Mycobacterium tuberculosis',
      'C. Streptomyces',
      'D. Vibrio cholerae',
      'E. Salmonella typhi'
    ],
    ans: 2
  },
  {
    cat: 'Peran & Pencegahan',
    q: 'Salah satu upaya pengendalian penyakit akibat bakteri yang tepat untuk mencegah terjadinya resistensi antibiotik adalah...',
    options: [
      'A. Mengonsumsi antibiotik setiap kali mengalami flu ringan',
      'B. Menghentikan konsumsi antibiotik segera setelah demam turun',
      'C. Menggunakan antibiotik sesuai resep dan anjuran dokter hingga tuntas',
      'D. Mencampur berbagai jenis antibiotik tanpa pemeriksaan medis',
      'E. Menyimpan makanan matang di ruang terbuka selama berhari-hari'
    ],
    ans: 2
  }
];

// =========================================================================
// 7. LOGIKA EVALUASI 30 SOAL & PENYIMPANAN KE REKAP GURU (SPREADSHEET)
// =========================================================================
const STORAGE_KEY = 'sman8_bulukumba_bakteri_rekap_v1';
const WEBHOOK_KEY = 'sman8_bulukumba_gsheet_webhook';

let currentStudent = null;
let currentQuestionIdx = 0;
let userAnswers = new Array(bankSoal30.length).fill(null);
let timerInterval = null;
let remainingSeconds = 45 * 60; // 45 Menit

const quizModal = document.getElementById('quizModal');
const teacherModal = document.getElementById('teacherModal');

const identityForm = document.getElementById('studentIdentityForm');
const quizWorkArea = document.getElementById('quizWorkArea');
const quizResultArea = document.getElementById('quizResultArea');

document.getElementById('quizToggleBtn').addEventListener('click', () => {
  resetQuizToIdentity();
  quizModal.classList.remove('hidden');
});

document.getElementById('closeQuizBtn').addEventListener('click', () => {
  clearInterval(timerInterval);
  quizModal.classList.add('hidden');
});

function resetQuizToIdentity() {
  clearInterval(timerInterval);
  identityForm.classList.remove('hidden');
  quizWorkArea.classList.add('hidden');
  quizResultArea.classList.add('hidden');
}

identityForm.addEventListener('submit', (e) => {
  e.preventDefault();
  const name = document.getElementById('studentName').value.trim();
  const kelas = document.getElementById('studentClass').value;
  const nisn = document.getElementById('studentNisn').value.trim();

  if (!name || !kelas || !nisn) return;

  currentStudent = { name, kelas, nisn };
  userAnswers = new Array(bankSoal30.length).fill(null);
  currentQuestionIdx = 0;
  remainingSeconds = 45 * 60;

  document.getElementById('activeStudentLabel').innerHTML =
    `👤 <strong>${name}</strong> • Kelas <strong>${kelas}</strong> (NISN: ${nisn})`;

  identityForm.classList.add('hidden');
  quizResultArea.classList.add('hidden');
  quizWorkArea.classList.remove('hidden');

  buildQuestionGrid();
  renderQuestion(0);
  startQuizTimer();
});

function startQuizTimer() {
  clearInterval(timerInterval);
  updateTimerDisplay();
  timerInterval = setInterval(() => {
    remainingSeconds--;
    updateTimerDisplay();
    if (remainingSeconds <= 0) {
      clearInterval(timerInterval);
      finishAndSaveEvaluation();
    }
  }, 1000);
}

function updateTimerDisplay() {
  const m = String(Math.floor(remainingSeconds / 60)).padStart(2, '0');
  const s = String(remainingSeconds % 60).padStart(2, '0');
  document.getElementById('quizTimer').textContent = `⏱️ ${m}:${s}`;
}

function buildQuestionGrid() {
  const grid = document.getElementById('questionNumberGrid');
  grid.innerHTML = '';
  bankSoal30.forEach((_, idx) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'q-num-btn';
    btn.textContent = idx + 1;
    btn.addEventListener('click', () => renderQuestion(idx));
    grid.appendChild(btn);
  });
}

function updateQuestionGridState() {
  const btns = document.querySelectorAll('.q-num-btn');
  let answeredCount = 0;
  btns.forEach((btn, idx) => {
    btn.classList.toggle('current', idx === currentQuestionIdx);
    const isAnswered = userAnswers[idx] !== null;
    btn.classList.toggle('answered', isAnswered);
    if (isAnswered) answeredCount++;
  });
  document.getElementById('answeredCounter').textContent = `Terjawab: ${answeredCount} / ${bankSoal30.length}`;
}

function renderQuestion(idx) {
  currentQuestionIdx = idx;
  const item = bankSoal30[idx];

  document.getElementById('quizProgress').textContent = `Soal Nomor ${idx + 1} dari ${bankSoal30.length}`;
  document.getElementById('qCategoryBadge').textContent = item.cat;
  document.getElementById('quizQuestion').textContent = item.q;

  const optionsDiv = document.getElementById('quizOptions');
  optionsDiv.innerHTML = '';

  item.options.forEach((optText, optIdx) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'quiz-opt-btn';
    if (userAnswers[idx] === optIdx) {
      btn.classList.add('selected');
    }
    btn.textContent = optText;
    btn.addEventListener('click', () => {
      userAnswers[idx] = optIdx;
      renderQuestion(idx);
    });
    optionsDiv.appendChild(btn);
  });

  document.getElementById('prevQuestionBtn').disabled = idx === 0;
  document.getElementById('nextQuestionBtn').disabled = idx === bankSoal30.length - 1;
  updateQuestionGridState();
}

document.getElementById('prevQuestionBtn').addEventListener('click', () => {
  if (currentQuestionIdx > 0) renderQuestion(currentQuestionIdx - 1);
});

document.getElementById('nextQuestionBtn').addEventListener('click', () => {
  if (currentQuestionIdx < bankSoal30.length - 1) renderQuestion(currentQuestionIdx + 1);
});

document.getElementById('submitQuizBtn').addEventListener('click', () => {
  const unanswered = userAnswers.filter((a) => a === null).length;
  if (unanswered > 0) {
    const ok = confirm(`Masih ada ${unanswered} soal yang belum dijawab. Tetap kirim hasil evaluasi sekarang?`);
    if (!ok) return;
  }
  finishAndSaveEvaluation();
});

let lastEvaluationRecord = null;

function finishAndSaveEvaluation() {
  clearInterval(timerInterval);

  let correct = 0;
  bankSoal30.forEach((item, idx) => {
    if (userAnswers[idx] === item.ans) correct++;
  });

  const wrong = bankSoal30.length - correct;
  const score = Math.round((correct / bankSoal30.length) * 100);
  const status = score >= 75 ? 'TUNTAS' : 'REMEDIAL';

  const now = new Date();
  const timestamp = now.toLocaleString('id-ID', {
    dateStyle: 'short',
    timeStyle: 'medium'
  });

  const record = {
    timestamp,
    nisn: currentStudent.nisn,
    name: currentStudent.name,
    kelas: currentStudent.kelas,
    correct,
    wrong,
    score,
    status,
    guru: 'Muhammad Yusuf Gunawan, S.Pd, M.Kes.',
    nip: '197807032002121005',
    sekolah: 'SMAN 8 Bulukumba'
  };

  lastEvaluationRecord = record;
  saveRecordToLocal(record);
  sendToOptionalGoogleSheet(record);

  // Tampilkan Ringkasan Hasil
  quizWorkArea.classList.add('hidden');
  quizResultArea.classList.remove('hidden');

  document.getElementById('finalScoreValue').textContent = score;
  document.getElementById('resultStudentMeta').innerHTML =
    `Nama: <strong>${record.name}</strong> | Kelas: <strong>${record.kelas}</strong> | NISN: <strong>${record.nisn}</strong>`;
  document.getElementById('resCorrectCount').textContent = `Benar: ${correct} / 30`;
  document.getElementById('resWrongCount').textContent = `Salah: ${wrong}`;
  document.getElementById('resPredicate').textContent = `Status: ${status} (KKTP 75)`;
}

function getAllRecords() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY)) || [];
  } catch {
    return [];
  }
}

function saveRecordToLocal(record) {
  const list = getAllRecords();
  list.push(record);
  localStorage.setItem(STORAGE_KEY, JSON.stringify(list));
}

function sendToOptionalGoogleSheet(record) {
  const url = localStorage.getItem(WEBHOOK_KEY);
  if (!url) return;
  fetch(url, {
    method: 'POST',
    mode: 'no-cors',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(record)
  }).catch(() => {});
}

// =========================================================================
// 8. APLIKASI GURU MATA PELAJARAN & DOWNLOAD SPREADSHEET (.XLS & .CSV)
// =========================================================================
document.getElementById('teacherPanelBtn').addEventListener('click', openTeacherDashboard);
document.getElementById('openTeacherFromResultBtn').addEventListener('click', () => {
  quizModal.classList.add('hidden');
  openTeacherDashboard();
});

document.getElementById('closeTeacherBtn').addEventListener('click', () => {
  teacherModal.classList.add('hidden');
});

function openTeacherDashboard() {
  const savedUrl = localStorage.getItem(WEBHOOK_KEY) || '';
  document.getElementById('googleSheetUrlInput').value = savedUrl;
  renderTeacherTable();
  teacherModal.classList.remove('hidden');
}

document.getElementById('filterClassSelect').addEventListener('change', renderTeacherTable);

function getFilteredRecords() {
  const filterClass = document.getElementById('filterClassSelect').value;
  const all = getAllRecords();
  if (filterClass === 'ALL') return all;
  return all.filter((r) => r.kelas === filterClass);
}

function renderTeacherTable() {
  const records = getFilteredRecords();
  const tbody = document.getElementById('teacherTableBody');
  document.getElementById('teacherRecordCount').textContent = `Total Peserta: ${records.length} siswa`;

  if (records.length === 0) {
    tbody.innerHTML =
      '<tr><td colspan="9" class="empty-row">Belum ada data evaluasi siswa untuk filter ini.</td></tr>';
    return;
  }

  tbody.innerHTML = records
    .map(
      (r, idx) => `
      <tr>
        <td>${idx + 1}</td>
        <td>${r.timestamp}</td>
        <td>${r.nisn}</td>
        <td><strong>${r.name}</strong></td>
        <td>${r.kelas}</td>
        <td>${r.correct}</td>
        <td>${r.wrong}</td>
        <td><strong>${r.score}</strong></td>
        <td><span class="${r.status === 'TUNTAS' ? 'badge-tuntas' : 'badge-remedial'}">${r.status}</span></td>
      </tr>
    `
    )
    .join('');
}

// Download Spreadsheet Format Excel (.XLS) dengan Kop Identitas Guru & Sekolah
document.getElementById('exportExcelBtn').addEventListener('click', () => {
  const records = getFilteredRecords();
  if (records.length === 0) {
    alert('Belum ada data nilai siswa untuk diunduh.');
    return;
  }

  const rowsHtml = records
    .map(
      (r, i) => `
      <tr>
        <td>${i + 1}</td>
        <td>${r.timestamp}</td>
        <td>'${r.nisn}</td>
        <td>${r.name}</td>
        <td>${r.kelas}</td>
        <td>${r.correct}</td>
        <td>${r.wrong}</td>
        <td>${r.score}</td>
        <td>${r.status}</td>
      </tr>
    `
    )
    .join('');

  const excelTemplate = `
    <html xmlns:o="urn:schemas-microsoft-com:office:office"
          xmlns:x="urn:schemas-microsoft-com:office:excel"
          xmlns="http://www.w3.org/TR/REC-html40">
    <head><meta charset="UTF-8"></head>
    <body>
      <table>
        <tr><td colspan="9"><strong>REKAPITULASI NILAI EVALUASI BIOLOGI — MATERI BAKTERI (KELAS X)</strong></td></tr>
        <tr><td colspan="9">Sekolah: SMAN 8 Bulukumba</td></tr>
        <tr><td colspan="9">Guru Mata Pelajaran: Muhammad Yusuf Gunawan, S.Pd, M.Kes. (NIP. 197807032002121005)</td></tr>
        <tr><td colspan="9"></td></tr>
      </table>
      <table border="1">
        <thead>
          <tr style="background-color:#0284c7;color:#ffffff;font-weight:bold;">
            <th>No</th>
            <th>Waktu Pengiriman</th>
            <th>NIS / NISN</th>
            <th>Nama Lengkap Siswa</th>
            <th>Kelas</th>
            <th>Jumlah Benar</th>
            <th>Jumlah Salah</th>
            <th>Skor Akhir (0-100)</th>
            <th>Keterangan (KKTP 75)</th>
          </tr>
        </thead>
        <tbody>
          ${rowsHtml}
        </tbody>
      </table>
    </body>
    </html>
  `;

  const blob = new Blob([excelTemplate], { type: 'application/vnd.ms-excel;charset=utf-8;' });
  triggerDownload(blob, 'Rekap_Nilai_Bakteri_SMAN8_Bulukumba.xls');
});

// Download Spreadsheet Format CSV (.CSV)
document.getElementById('exportCsvBtn').addEventListener('click', () => {
  const records = getFilteredRecords();
  if (records.length === 0) {
    alert('Belum ada data nilai siswa untuk diunduh.');
    return;
  }
  downloadRecordsAsCsv(records, 'Rekap_Nilai_Bakteri_SMAN8_Bulukumba.csv');
});

// Download Bukti Hasil Individu Siswa (.CSV)
document.getElementById('downloadStudentCsvBtn').addEventListener('click', () => {
  if (!lastEvaluationRecord) return;
  const safeName = lastEvaluationRecord.name.replace(/\s+/g, '_');
  downloadRecordsAsCsv([lastEvaluationRecord], `Hasil_Evaluasi_Bakteri_${safeName}.csv`);
});

function downloadRecordsAsCsv(records, filename) {
  const headerInfo = [
    ['REKAPITULASI NILAI EVALUASI BIOLOGI - MATERI BAKTERI KELAS X'],
    ['Sekolah', 'SMAN 8 Bulukumba'],
    ['Guru Mata Pelajaran', 'Muhammad Yusuf Gunawan, S.Pd, M.Kes.'],
    ['NIP', '197807032002121005'],
    [],
    ['No', 'Waktu Kirim', 'NIS/NISN', 'Nama Siswa', 'Kelas', 'Benar', 'Salah', 'Skor Akhir', 'Keterangan']
  ];

  const dataRows = records.map((r, i) => [
    i + 1,
    `"${r.timestamp}"`,
    `"${r.nisn}"`,
    `"${r.name}"`,
    `"${r.kelas}"`,
    r.correct,
    r.wrong,
    r.score,
    `"${r.status}"`
  ]);

  const csvContent =
    '﻿' +
    [...headerInfo, ...dataRows].map((row) => row.join(',')).join('
');

  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  triggerDownload(blob, filename);
}

function triggerDownload(blob, filename) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

document.getElementById('clearRecordsBtn').addEventListener('click', () => {
  if (confirm('Yakin ingin menghapus seluruh data rekap nilai siswa yang tersimpan di browser ini?')) {
    localStorage.removeItem(STORAGE_KEY);
    renderTeacherTable();
  }
});

document.getElementById('saveWebhookBtn').addEventListener('click', () => {
  const val = document.getElementById('googleSheetUrlInput').value.trim();
  if (val) {
    localStorage.setItem(WEBHOOK_KEY, val);
    alert('URL Google Apps Script berhasil disimpan! Hasil siswa akan otomatis diteruskan ke Google Sheets.');
  } else {
    localStorage.removeItem(WEBHOOK_KEY);
    alert('URL Google Apps Script dihapus.');
  }
});

document.getElementById('retakeQuizBtn').addEventListener('click', resetQuizToIdentity);
