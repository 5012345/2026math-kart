import { Synth, MusicPlayer, SONGS, midi } from './music.js';
// 공용 유틸: 수식 렌더링, 효과음, 테마/캐릭터 정의, 게임 상수

export const GAME = {
  GRID_GAP: 4.5,         // 출발 대열 줄 간격 (m) — 6코스 × 여러 줄
  GRID_FRONT: 2,         // 맨 앞줄이 출발선 뒤로 떨어진 거리 (m)
  START_GRACE: 3,
  ROOM_KEEP_MS: 12 * 60 * 60 * 1000, // 방 기록 보관: 12시간 뒤 교사 화면을 열면 지움
  INVINCIBLE_PER: 100,   // 정답 무적 거리 = 100m × 연속 정답 수
  HAZARD_MULT: 0.7,      // 맵 장애물: 속도 30% 감소
  HAZARD_TIME: 3,        // 돌부리·웅덩이 감속 시간(초)        // 출발 직후 충돌 없는 시간 (초)
  BASE_SPEED: 30,        // m/s 최고 속도 (화면 표시 108km/h) — 한 바퀴 약 55초
  GAS_UP: 0.55,          // 가속 버튼을 누르고 있을 때 스로틀이 오르는 속도 (/초) → 약 1.8초면 최고 속도
  GAS_DOWN: 0.3,         // 손을 떼면 스로틀이 내려가는 속도 (/초)
  BRAKE_DOWN: 1.6,       // 아래쪽 화살표(브레이크)
  BOOST_MULT: 1.9,       // 정답 부스트 배율
  BOOST_TIME: 3.0,       // 기본 부스트 시간(초)
  STREAK_BONUS: 0.6,     // 연속 정답마다 추가 부스트(초), 최대 4단계
  SLOW_MULT: 0.55,       // 오답 감속 배율
  SLOW_TIME: 2.0,
  COUNTDOWN: 4000,       // 3·2·1·GO (ms)
  RESULT_TIME: 3500,     // 정답 공개 시간 (ms)
  DEFAULT_Q_TIME: 12,    // 기본 문제 시간(초)
  PAD_MULT: 1.6, PAD_TIME: 1.3,      // 가속 발판
  NITRO_MULT: 1.9, NITRO_TIME: 2.2,  // 니트로 아이템
  BUMP_MULT: 0.7, BUMP_TIME: 0.7,    // 충돌 감속
  SPIN_TIME: 1.7,                    // 바나나: 3회전 후 정지
  FLY_TIME: 1.8,                     // 미사일: 공중 2바퀴
  BUBBLE_TIME: 1.5,                  // 물폭탄: 물방울에 갇힘
  FOG_TIME: 5.5,                     // 안개
  SHIELD_TIME: 6,                    // 방패
  MISSILE_DELAY: 1300,               // 미사일 경보 후 명중까지(ms)
};

export const ITEMS = {
  banana:  { emoji: '🍌', name: '바나나', desc: '뒤에 설치 · 밟으면 3바퀴 스핀' },
  missile: { emoji: '🚀', name: '미사일', desc: '바로 앞 레이서에게 투하' },
  fog:     { emoji: '🌫️', name: '안개',   desc: '뒤 레이서들 시야 가리기' },
  nitro:   { emoji: '💨', name: '니트로', desc: '잠깐 초고속 부스트' },
  shield:  { emoji: '🛡️', name: '방패',   desc: '공격·충돌을 막아요' },
  water:   { emoji: '💧', name: '물폭탄', desc: '앞쪽 레이서들을 물방울에 가둬요' },
};
/** 순위에 따라 아이템 확률이 달라짐 (앞쪽: 방어형, 뒤쪽: 공격·추격형) — rankFrac 0=1등, 1=꼴찌 */
export function rollItem(rankFrac, rnd = Math.random) {
  const lead = { banana: 34, shield: 26, fog: 24, nitro: 10, missile: 4, water: 2 };
  const back = { banana: 8, shield: 8, fog: 10, nitro: 28, missile: 28, water: 18 };
  const f = Math.max(0, Math.min(1, rankFrac));
  const w = Object.keys(lead).map((k) => [k, lead[k] * (1 - f) + back[k] * f]);
  let r = rnd() * w.reduce((a, [, v]) => a + v, 0);
  for (const [k, v] of w) { r -= v; if (r <= 0) return k; }
  return 'nitro';
}

export const THEMES = {
  snow:  { id: 'snow',  name: '설원 눈썰매',   emoji: '🛷', ride: '눈썰매',  desc: '눈 덮인 숲길을 미끄러져요' },
  falls: { id: 'falls', name: '폭포 서핑',     emoji: '🏄', ride: '서핑보드', desc: '폭포 아래 물길을 가르며 달려요' },
  road:  { id: 'road',  name: '고속도로 자전거', emoji: '🚴', ride: '자전거',  desc: '쭉 뻗은 고속도로를 질주해요' },
};

export const COLORS = ['#ff4d4f', '#ff9f1c', '#ffd60a', '#2ec4b6', '#3a86ff', '#8338ec', '#ff70a6', '#5c677d'];
export const EARS = [
  { id: 'none', label: '헬멧' }, { id: 'cat', label: '고양이' }, { id: 'bunny', label: '토끼' },
  { id: 'bear', label: '곰' }, { id: 'antenna', label: '안테나' }, { id: 'horn', label: '공룡' },
];
export const LANE_COLORS = ['#ff4d6d', '#3a86ff', '#2bb673', '#ffb703', '#9b5de5', '#00b4d8'];
export const LANE_LABELS = ['A', 'B', 'C', 'D', 'E', 'F'];

export const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

/** "$...$" 구간은 KaTeX, 나머지는 일반 텍스트로 렌더링한 HTML */
export function mathHTML(text) {
  const parts = String(text ?? '').split(/(\$[^$]+\$)/g);
  return parts.map((p) => {
    if (p.length > 2 && p.startsWith('$') && p.endsWith('$')) {
      try { return window.katex.renderToString(p.slice(1, -1), { throwOnError: false, displayMode: false }); }
      catch { return esc(p); }
    }
    return esc(p).replace(/\n/g, '<br>');
  }).join('');
}

export function shuffle(arr, rnd = Math.random) {
  const a = arr.slice();
  for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
  return a;
}

// ── 자동 별명: 학생이 이름을 입력하지 않도록 '형용사 + 동물'로 무작위 지정 (최대 8글자) ──
export const NICK_ADJ = ['용감한', '빠른', '신나는', '똑똑한', '반짝이는', '씩씩한', '날쌘', '행복한', '멋진', '엉뚱한', '상냥한', '힘센', '졸린', '배고픈', '수줍은', '튼튼한'];
export const NICK_ANIMAL = ['펭귄', '수달', '다람쥐', '고양이', '강아지', '판다', '여우', '토끼', '코알라', '부엉이', '돌고래', '햄스터', '거북이', '사자', '호랑이', '고래', '기린', '너구리', '오리', '치타'];
/** 방 안에서 겹치지 않는 별명 (taken: 이미 쓰인 별명들) */
export function randomNick(taken = new Set(), avoid = '') {
  const pick = (a) => a[Math.floor(Math.random() * a.length)];
  let nick = '';
  for (let i = 0; i < 60; i++) { nick = `${pick(NICK_ADJ)} ${pick(NICK_ANIMAL)}`; if (!taken.has(nick) && nick !== avoid) break; }
  return nick;
}
export function hashStr(s) { let h = 2166136261; for (const c of String(s)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; }

/** 0.1초까지: 01:23.4 */
export const fmtTimeD = (ms) => { const t = Math.max(0, Math.round(ms / 100)); const s = Math.floor(t / 10); return `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}.${t % 10}`; };
export const fmtTime = (ms) => { const s = Math.max(0, Math.floor(ms / 1000)); return `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`; };

// ── 효과음 (Web Audio로 합성 — 파일 없음) ──

// ZzFX 효과음 (Frank Force, MIT · vendor/zzfx/LICENSE) — 값: 볼륨, 랜덤, 주파수, 어택, 서스테인, 릴리즈, 파형, …
const ZZ = {
  count: [.9, 0, 660, , .05, .12, 1],
  go: [1.1, 0, 990, .01, .22, .35, 1, 1.3, , , , , , , , , , .85],
  move: [.5, 0, 520, , .02, .04, 1],
  ding: [1.1, 0, 523, .01, .12, .3, 1, 1.5, , , 262, .07, , , , , , .9],
  whoosh: [.7, 0, 300, .05, .25, .35, 4, 1, 9],
  wrong: [1, 0, 220, .01, .12, .28, 2, 2, -.5, , , , , .2],
  tick: [.4, 0, 1200, , .01, .02, 1],
  block: [1, 0, 1760, , .02, .45, 0, 1, , , , , , , , , , .6],
  hit: [.9, 0, 988, , .04, .12, 1, 1.5, , , 330, .06, .09],
  jump: [.9, 0, 320, .02, .12, .22, 1, 1.6, 8],
  land: [.8, .1, 90, , .02, .12, 4, 2],
  pad: [.9, 0, 600, .01, .08, .18, 1, 1.5, 12, , 300, .05],
  pickup: [, , 1675, , .06, .24, 1, 1.82, , , 837, .06],
  launch: [1, .05, 180, .02, .3, .3, 2, 1, 6, , , , , .6],
  beep: [.7, 0, 1000, , .06, .06, 1],
  note: [1, 0, 523, .01, .1, .28, 1, 1.2],
};

class Sound {
  constructor() { this.ctx = null; this.muted = localStorage.getItem('kmr-mute') === '1'; this.want = null; this.player = null; this.playing = null; }
  unlock() {
    if (!this.ctx) {
      try {
        this.ctx = new AudioContext();
        const comp = this.ctx.createDynamicsCompressor(); comp.threshold.value = -14; comp.ratio.value = 4; comp.connect(this.ctx.destination);
        this.master = this.ctx.createGain(); this.master.gain.value = this.muted ? 0 : 1; this.master.connect(comp);
        this.out = this.ctx.createGain(); this.out.gain.value = 1; this.out.connect(this.master);       // 효과음
        this.bgm = this.ctx.createGain(); this.bgm.gain.value = 0.32; this.bgm.connect(this.master);    // 배경음악
        this.syn = new Synth(this.ctx);
        // ZzFX는 소리를 만들기만 하고, 재생은 이 게임의 효과음 볼륨·음소거를 그대로 따르도록 같은 오디오로 내보냄
        import('../vendor/zzfx/ZzFX.js').then(({ ZZFX }) => {
          try { ZZFX.audioContext?.close?.(); } catch { /* 무시 */ }
          ZZFX.audioContext = this.ctx; ZZFX.sampleRate = this.ctx.sampleRate; this.Z = ZZFX;
        }).catch(() => { /* 실패하면 기존 합성음 사용 */ });
      } catch { /* 미지원 */ }
    }
    this.ctx?.resume?.();
    this._sync();
  }
  toggle() {
    this.muted = !this.muted; localStorage.setItem('kmr-mute', this.muted ? '1' : '0');
    if (this.master) this.master.gain.setTargetAtTime(this.muted ? 0 : 1, this.ctx.currentTime, 0.05);
    return this.muted;
  }
  /** 배경음악: 'snow' | 'falls' | 'road' | null(끄기). 같은 곡이면 그대로 둠 */
  music(name) { if (this.want === name) return; this.want = name; this._sync(); }
  _sync() {
    if (!this.ctx || this.playing === this.want) return;
    this.player?.stop(); this.player = null; this.playing = this.want;
    if (this.want && SONGS[this.want]) this.player = new MusicPlayer(this.syn, this.bgm, SONGS[this.want], () => this.muted);
  }
  get t0() { return this.ctx.currentTime + 0.01; }
  /** 음량을 k배로 키운 출력 (배경음악 위에서도 잘 들리도록) */
  _g(k) { const g = this.ctx.createGain(); g.gain.value = k; g.connect(this.out); return g; }
  ok() { return !this.muted && this.ctx && this.ctx.state !== 'closed'; }
  /** ZzFX 효과음 재생 (준비 전이면 false → 기존 합성음으로 대신) */
  zz(name, { delay = 0, k = 1, freq } = {}) {
    if (!this.Z || !ZZ[name]) return false;
    if (!this.ok()) return true;
    const p = ZZ[name].slice(); if (freq) p[2] = freq;
    const smp = this.Z.buildSamples(...p);
    const buf = this.ctx.createBuffer(1, smp.length, this.ctx.sampleRate); buf.getChannelData(0).set(smp);
    const src = this.ctx.createBufferSource(); src.buffer = buf;
    const g = this.ctx.createGain(); g.gain.value = 0.32 * k;
    src.connect(g).connect(this.out); src.start(this.ctx.currentTime + delay);
    return true;
  }
  tone(freq, dur, { type = 'sine', vol = 0.18, slide = 0, delay = 0 } = {}) {
    if (!this.ok()) return;
    const t = this.ctx.currentTime + delay;
    const o = this.ctx.createOscillator(); const g = this.ctx.createGain();
    o.type = type; o.frequency.setValueAtTime(freq, t);
    if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(40, freq + slide), t + dur);
    g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.001, t + dur);
    o.connect(g).connect(this.out); o.start(t); o.stop(t + dur + 0.02);
  }
  noise(dur, vol = 0.12) { if (this.ok()) this.syn.noise(this.out, this.t0, dur, vol, { f: 1400 }); }
  count() { if (this.zz('count')) return; this.tone(660, 0.18, { type: 'square', vol: 0.12 }); }
  go() { if (this.zz('go')) return; this.tone(990, 0.5, { type: 'square', vol: 0.14 }); }
  move() { if (this.zz('move')) return; this.tone(520, 0.05, { type: 'triangle', vol: 0.08 }); }
  boost() { if (this.zz('ding', { k: 1.1 })) { this.zz('whoosh', { delay: 0.05, k: 0.8 }); return; } this.noise(0.7, 0.18); this.tone(300, 0.6, { type: 'sawtooth', vol: 0.1, slide: 900 }); this.tone(880, 0.15, { vol: 0.15, delay: 0.05 }); this.tone(1320, 0.25, { vol: 0.15, delay: 0.15 }); }
  wrong() { if (this.zz('wrong')) return; this.tone(200, 0.35, { type: 'sawtooth', vol: 0.12, slide: -120 }); }
  tick() { if (this.zz('tick')) return; this.tone(1200, 0.04, { type: 'square', vol: 0.05 }); }
  /** 친구와 쿵! — 둔탁한 충돌음 + 용수철처럼 튕기는 소리 */
  bump() {
    if (!this.ok()) return; const s = this.syn, t = this.t0, o = this._g(2.2);
    s.kick(o, t, 0.9);
    s.noise(o, t, 0.12, 0.3, { type: 'lowpass', f: 900 });
    const g = this.ctx.createGain(); g.connect(o);
    s.osc(g, 'triangle', 220, t + 0.04, s.env(g, t + 0.04, 0.14, 0.005, 0.35), { slideTo: 520, vib: 18 });
  }
  /** 미사일 명중 — 큰 폭발 + 파편 + 공중으로 날아가며 떨어지는 휘파람 */
  boom() {
    if (!this.ok()) return; const s = this.syn, t = this.t0, o = this._g(1.6);
    s.noise(o, t, 1.0, 0.55, { type: 'lowpass', f: 4000, fTo: 120, a: 0.003 });
    const g = this.ctx.createGain(); g.connect(o); s.osc(g, 'sine', 110, t, s.env(g, t, 0.6, 0.003, 0.7), { slideTo: 28 });
    for (let i = 0; i < 7; i++) s.noise(o, t + 0.15 + Math.random() * 0.6, 0.03, 0.12, { type: 'highpass', f: 2500 + Math.random() * 3000 });
    const w = this.ctx.createGain(); w.connect(o); s.osc(w, 'triangle', 1400, t + 0.35, s.env(w, t + 0.35, 0.09, 0.05, 1.3), { slideTo: 260, vib: 7 });
  }
  /** 바나나 밟음 — 미끄러지는 휘슬 + 빙글빙글 도는 소리 */
  slip() {
    if (!this.ok()) return; const s = this.syn, t = this.t0, o = this._g(2.4);
    s.noise(o, t, 0.12, 0.25, { type: 'lowpass', f: 600 }); // 철퍽
    const g = this.ctx.createGain(); g.connect(o); s.osc(g, 'triangle', 500, t + 0.03, s.env(g, t + 0.03, 0.14, 0.01, 0.28), { slideTo: 1500 });
    const g2 = this.ctx.createGain(); g2.connect(o); s.osc(g2, 'triangle', 1500, t + 0.3, s.env(g2, t + 0.3, 0.12, 0.01, 0.5), { slideTo: 380 });
    for (let i = 0; i < 6; i++) { const gg = this.ctx.createGain(); gg.connect(o); const tt = t + 0.85 + i * 0.16; s.osc(gg, 'square', i % 2 ? 660 : 880, tt, s.env(gg, tt, 0.05 * (1 - i / 7), 0.004, 0.1)); }
  }
  /** 물폭탄에 갇힘 — 첨벙 + 보글보글 */
  splash() {
    if (!this.ok()) return; const s = this.syn, t = this.t0, o = this._g(2.2);
    s.noise(o, t, 0.5, 0.28, { type: 'lowpass', f: 2500, fTo: 300 });
    for (let i = 0; i < 7; i++) { const g = this.ctx.createGain(); g.connect(o); const tt = t + 0.15 + i * 0.11 + Math.random() * 0.04; const f = 280 + Math.random() * 300; s.osc(g, 'sine', f, tt, s.env(g, tt, 0.12, 0.005, 0.09), { slideTo: f * 2.6 }); }
  }
  /** 안개를 뒤집어씀 — 쉬이익 */
  fogged() { if (this.ok()) this.syn.noise(this._g(2.5), this.t0, 1.1, 0.16, { type: 'bandpass', f: 300, fTo: 2400, q: 0.6, a: 0.25 }); }
  /** 방패가 막아냄 — 팅! */
  block() { if (this.zz('block', { k: 1.2 })) { this.zz('block', { delay: 0.06, freq: 2640, k: 0.6 }); return; } [1760, 2640, 3520].forEach((f, i) => this.tone(f, 0.4 - i * 0.08, { type: 'sine', vol: 0.22 - i * 0.05 })); this.noise(0.05, 0.3); }
  /** 내 아이템이 친구에게 명중 */
  hitConfirm() { if (this.zz('hit', { k: 1.1 })) return; [988, 1319, 1976].forEach((f, i) => this.tone(f, 0.16, { type: 'square', vol: 0.11, delay: i * 0.08 })); }
  /** 눈더미 — 사각사각 파묻히는 소리 */
  snowdrift() {
    if (!this.ok()) return; const s = this.syn, t = this.t0, o = this._g(2.2);
    s.noise(o, t, 0.35, 0.18, { type: 'lowpass', f: 900, fTo: 300 });
    for (let i = 0; i < 12; i++) s.noise(o, t + i * 0.06 + Math.random() * 0.03, 0.05, 0.1, { type: 'bandpass', f: 2200 + Math.random() * 2500, q: 2.5 });
  }
  /** 돌부리에 걸림 — 딱! 쿵 + 휘청이는 소리 */
  rock() {
    if (!this.ok()) return; const s = this.syn, t = this.t0, o = this._g(2.2);
    s.noise(o, t, 0.05, 0.4, { type: 'bandpass', f: 2200, q: 3 }); s.kick(o, t + 0.02, 1);
    s.noise(o, t + 0.02, 0.2, 0.25, { type: 'lowpass', f: 700 });
    const g = this.ctx.createGain(); g.connect(o); s.osc(g, 'triangle', 420, t + 0.15, s.env(g, t + 0.15, 0.12, 0.01, 0.9), { slideTo: 220, vib: 6 });
  }
  /** 흙탕물 웅덩이 — 철퍼덕 */
  mud() {
    if (!this.ok()) return; const s = this.syn, t = this.t0, o = this._g(2.2);
    s.noise(o, t, 0.5, 0.38, { type: 'lowpass', f: 1100, fTo: 160 });
    for (let i = 0; i < 4; i++) { const g = this.ctx.createGain(); g.connect(o); const tt = t + 0.2 + i * 0.13; const f = 140 + Math.random() * 90; s.osc(g, 'sine', f, tt, s.env(g, tt, 0.16, 0.005, 0.12), { slideTo: f * 2.2 }); }
  }
  jump() { if (this.zz('jump')) return; this.tone(400, 0.35, { type: 'triangle', vol: 0.12, slide: 500 }); }
  land() { if (this.zz('land', { k: 1.2 })) return; this.noise(0.12, 0.15); }
  pad() { if (this.zz('pad')) return; this.tone(700, 0.12, { type: 'square', vol: 0.08, slide: 600 }); this.tone(1100, 0.15, { vol: 0.1, delay: 0.08 }); }
  pickup() { if (this.zz('pickup')) return; [880, 1175, 1568].forEach((f, i) => this.tone(f, 0.08, { type: 'square', vol: 0.07, delay: i * 0.05 })); }
  launch() { if (this.zz('launch')) return; this.noise(0.5, 0.15); this.tone(200, 0.5, { type: 'sawtooth', vol: 0.08, slide: 700 }); }
  alarm() { if (this.zz('beep')) { this.zz('beep', { delay: 0.25 }); this.zz('beep', { delay: 0.5 }); return; } [0, 0.25, 0.5].forEach((d) => this.tone(1000, 0.12, { type: 'square', vol: 0.08, delay: d })); }
  finish() { if (this.zz('note')) { [659, 784, 1047].forEach((f, i) => this.zz('note', { delay: (i + 1) * 0.12, freq: f })); return; } [523, 659, 784, 1047].forEach((f, i) => this.tone(f, 0.3, { type: 'triangle', vol: 0.15, delay: i * 0.12 })); }
  /** 축하 팡파르: level 'win'(우승·시상식) | 'podium'(2~3위) | 'good'(완주) */
  fanfare(level = 'win') {
    if (!this.ok()) return; const s = this.syn, o = this._g(level === 'win' ? 0.8 : 1); let t = this.t0;
    const N = (n) => midi(n);
    if (level === 'win') {
      for (let i = 0; i < 16; i++) s.snare(o, t + i * 0.055, 0.25 + i * 0.04); // 드럼롤
      t += 0.95;
      const seq = [['G4', 0, 0.16], ['C5', 0.18, 0.16], ['E5', 0.36, 0.16], ['G5', 0.54, 0.5], ['E5', 1.08, 0.16], ['G5', 1.26, 1.5]];
      seq.forEach(([n, d, len]) => s.note(o, 'brass', N(n), t + d, len));
      ['C4', 'E4', 'G4'].forEach((n) => s.note(o, 'brass', N(n), t + 1.26, 1.5, 0.55));
      s.note(o, 'bell', N('C7'), t + 1.26, 0.5); s.note(o, 'bell', N('G6'), t + 1.4, 0.5);
      s.kick(o, t + 1.26); s.crash(o, t + 1.26);
      s.applause(o, t + 1.3, 3.5);
    } else if (level === 'podium') {
      const seq = [['C5', 0, 0.14], ['E5', 0.15, 0.14], ['G5', 0.3, 0.14], ['C6', 0.45, 0.9]];
      seq.forEach(([n, d, len]) => s.note(o, 'brass', N(n), t + d, len, 0.9));
      s.crash(o, t + 0.45, 0.6); s.applause(o, t + 0.5, 2.2, 0.8);
    } else {
      ['E5', 'G5', 'C6', 'E6'].forEach((n, i) => s.note(o, 'bell', N(n), t + i * 0.13, 0.4));
      s.applause(o, t + 0.5, 1.6, 0.5);
    }
  }
}
export const sound = new Sound();

// ── 캐릭터 그리기 (원작 캐릭터: 둥근 헬멧 레이서) ──
export function shade(hex, amt) {
  const n = parseInt(hex.slice(1), 16);
  const c = (v) => Math.max(0, Math.min(255, Math.round(v + amt * 255)));
  return `rgb(${c(n >> 16)},${c((n >> 8) & 255)},${c(n & 255)})`;
}

export function drawEars(ctx, ears, r, color, back) {
  ctx.save();
  const dark = shade(color, -0.2);
  ctx.fillStyle = color; ctx.strokeStyle = '#1b1b2f'; ctx.lineWidth = r * 0.07;
  const pair = (fn) => { fn(-1); fn(1); };
  if (ears === 'cat') pair((s) => { ctx.beginPath(); ctx.moveTo(s * r * 0.85, -r * 0.35); ctx.lineTo(s * r * 0.75, -r * 1.25); ctx.lineTo(s * r * 0.25, -r * 0.85); ctx.closePath(); ctx.fill(); ctx.stroke(); });
  if (ears === 'bunny') pair((s) => { ctx.beginPath(); ctx.ellipse(s * r * 0.42, -r * 1.3, r * 0.2, r * 0.55, s * 0.15, 0, Math.PI * 2); ctx.fill(); ctx.stroke(); if (!back) { ctx.fillStyle = '#ffc2d6'; ctx.beginPath(); ctx.ellipse(s * r * 0.42, -r * 1.3, r * 0.09, r * 0.38, s * 0.15, 0, Math.PI * 2); ctx.fill(); ctx.fillStyle = color; } });
  if (ears === 'bear') pair((s) => { ctx.beginPath(); ctx.arc(s * r * 0.72, -r * 0.72, r * 0.3, 0, Math.PI * 2); ctx.fill(); ctx.stroke(); });
  if (ears === 'antenna') pair((s) => { ctx.beginPath(); ctx.moveTo(s * r * 0.3, -r * 0.9); ctx.lineTo(s * r * 0.55, -r * 1.45); ctx.stroke(); ctx.fillStyle = '#ffd60a'; ctx.beginPath(); ctx.arc(s * r * 0.55, -r * 1.5, r * 0.14, 0, Math.PI * 2); ctx.fill(); ctx.stroke(); ctx.fillStyle = color; });
  if (ears === 'horn') { ctx.fillStyle = dark; [-0.5, 0, 0.5].forEach((x) => { ctx.beginPath(); ctx.moveTo(x * r - r * 0.18, -r * 0.92 + Math.abs(x) * r * 0.25); ctx.lineTo(x * r, -r * 1.35 + Math.abs(x) * r * 0.3); ctx.lineTo(x * r + r * 0.18, -r * 0.92 + Math.abs(x) * r * 0.25); ctx.closePath(); ctx.fill(); ctx.stroke(); }); }
  ctx.restore();
}

/** 앞모습 머리+상체 (로비/순위표용) */
export function drawAvatarFront(ctx, cx, cy, r, av) {
  const color = av?.color || COLORS[4];
  ctx.save(); ctx.translate(cx, cy);
  ctx.lineJoin = 'round';
  // 몸
  ctx.fillStyle = shade(color, -0.1); ctx.strokeStyle = '#1b1b2f'; ctx.lineWidth = r * 0.07;
  ctx.beginPath(); ctx.ellipse(0, r * 1.05, r * 0.75, r * 0.5, 0, Math.PI, 0); ctx.fill(); ctx.stroke();
  drawEars(ctx, av?.ears, r, color, false);
  // 헬멧
  ctx.fillStyle = color; ctx.beginPath(); ctx.arc(0, 0, r, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  ctx.fillStyle = 'rgba(255,255,255,0.35)'; ctx.beginPath(); ctx.ellipse(-r * 0.4, -r * 0.5, r * 0.25, r * 0.15, -0.6, 0, Math.PI * 2); ctx.fill();
  // 얼굴
  ctx.fillStyle = '#ffe3c8'; ctx.beginPath(); ctx.ellipse(0, r * 0.2, r * 0.68, r * 0.55, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#1b1b2f';
  ctx.beginPath(); ctx.ellipse(-r * 0.25, r * 0.15, r * 0.09, r * 0.14, 0, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.ellipse(r * 0.25, r * 0.15, r * 0.09, r * 0.14, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#ff9eb5'; ctx.globalAlpha = 0.7;
  ctx.beginPath(); ctx.arc(-r * 0.45, r * 0.38, r * 0.1, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(r * 0.45, r * 0.38, r * 0.1, 0, Math.PI * 2); ctx.fill();
  ctx.globalAlpha = 1; ctx.lineWidth = r * 0.06; ctx.beginPath(); ctx.arc(0, r * 0.35, r * 0.15, 0.15 * Math.PI, 0.85 * Math.PI); ctx.stroke();
  // 고글
  ctx.fillStyle = '#1b1b2f'; ctx.fillRect(-r * 0.9, -r * 0.42, r * 1.8, r * 0.12);
  ctx.fillStyle = '#9be7ff'; ctx.strokeStyle = '#1b1b2f'; ctx.lineWidth = r * 0.06;
  [-1, 1].forEach((s) => { ctx.beginPath(); ctx.ellipse(s * r * 0.32, -r * 0.37, r * 0.24, r * 0.17, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke(); });
  ctx.restore();
}

/** 뒷모습 (레이스 화면용) */
export function drawAvatarBack(ctx, cx, cy, r, av, lean = 0) {
  const color = av?.color || COLORS[4];
  ctx.save(); ctx.translate(cx, cy); ctx.rotate(lean * 0.25);
  ctx.strokeStyle = '#1b1b2f'; ctx.lineWidth = r * 0.07; ctx.lineJoin = 'round';
  ctx.fillStyle = shade(color, -0.12);
  ctx.beginPath(); ctx.ellipse(0, r * 1.15, r * 0.8, r * 0.62, 0, Math.PI, 0); ctx.closePath(); ctx.fill(); ctx.stroke();
  drawEars(ctx, av?.ears, r, color, true);
  ctx.fillStyle = color; ctx.beginPath(); ctx.arc(0, 0, r, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  ctx.fillStyle = 'rgba(255,255,255,0.35)'; ctx.beginPath(); ctx.ellipse(-r * 0.35, -r * 0.45, r * 0.3, r * 0.18, -0.5, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#1b1b2f'; ctx.fillRect(-r * 0.98, -r * 0.42, r * 1.96, r * 0.14);
  ctx.fillStyle = shade(color, 0.25); ctx.beginPath(); ctx.arc(0, r * 0.25, r * 0.28, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
}

const avatarCache = new Map();
/** 앞모습 아바타 이미지 dataURL (HTML 목록용) */
export function avatarURL(av, size = 96) {
  const key = `${av?.color}|${av?.ears}|${size}`;
  if (avatarCache.has(key)) return avatarCache.get(key);
  const c = document.createElement('canvas'); c.width = c.height = size;
  drawAvatarFront(c.getContext('2d'), size / 2, size * 0.45, size * 0.3, av);
  const url = c.toDataURL();
  avatarCache.set(key, url);
  return url;
}

/** 꽃가루 축하 (canvas-confetti, ISC · vendor/confetti) — level: 'win' | 'podium' | 'good' | 'finish' */
export function celebrate(level = 'win') {
  const c = window.confetti; if (!c) return;
  const colors = ['#ffd60a', '#ff4d6d', '#3a86ff', '#2bb673', '#9b5de5', '#ffffff'];
  const base = { colors, disableForReducedMotion: true, zIndex: 300 };
  if (level === 'win') {
    c({ ...base, particleCount: 140, spread: 100, startVelocity: 45, origin: { y: 0.6 } });
    const end = performance.now() + 2600;
    (function frame() {
      c({ ...base, particleCount: 4, angle: 60, spread: 60, origin: { x: 0, y: 0.7 } });
      c({ ...base, particleCount: 4, angle: 120, spread: 60, origin: { x: 1, y: 0.7 } });
      if (performance.now() < end) requestAnimationFrame(frame);
    })();
  } else if (level === 'podium') {
    c({ ...base, particleCount: 90, spread: 80, origin: { x: 0.3, y: 0.65 } });
    setTimeout(() => c({ ...base, particleCount: 90, spread: 80, origin: { x: 0.7, y: 0.65 } }), 250);
  } else if (level === 'finish') {
    c({ ...base, particleCount: 50, spread: 70, startVelocity: 35, origin: { y: 0.45 }, scalar: 0.9 });
  } else {
    c({ ...base, particleCount: 60, spread: 70, origin: { y: 0.65 } });
  }
}

/**
 * 오늘의 칭호 — 순위와 상관없이 잘한 점을 칭찬
 * entries: [{ id, p: 플레이어, g: 진행(c 정답, b 최고연속, h 아이템 명중) }]
 */
export function computeAwards(entries, itemsOn = true) {
  const defs = [
    { key: 'streak', icon: '🔥', title: '연속 정답왕', val: (g) => g.b || 0, min: 2, unit: '연속' },
    { key: 'correct', icon: '🎯', title: '정답왕', val: (g) => g.c || 0, min: 1, unit: '문제' },
  ];
  if (itemsOn) defs.push({ key: 'hits', icon: '💥', title: '아이템 명중왕', val: (g) => g.h || 0, min: 1, unit: '번' });
  return defs.map((d) => {
    const best = Math.max(0, ...entries.map((e) => d.val(e.g)));
    if (best < d.min) return null;
    const winners = entries.filter((e) => d.val(e.g) === best);
    return { key: d.key, icon: d.icon, title: d.title, value: best, unit: d.unit, ids: winners.map((e) => e.id), names: winners.map((e) => e.p?.name || '') };
  }).filter(Boolean);
}
/** 이름 목록을 "가, 나 외 3명"처럼 줄임 */
export function shortNames(names, max = 2) {
  return names.length <= max ? names.join(', ') : `${names.slice(0, max).join(', ')} 외 ${names.length - max}명`;
}
