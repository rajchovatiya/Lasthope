// Healing Room — step flow, candle (flame + smoke + melt), ambient sound, mala counter.

interface RitualCfg {
  key: string;
  label: string;
  wax: [string, string, string];
  switchwords: string;
  chants: number;
  intent: string;
}
interface Cfg {
  lang: 'en' | 'hi';
  wa: string;
  rituals: RitualCfg[];
  prayer: string[];
  s: { breatheIn: string; breatheHold: string; breatheOut: string; waMsg: string };
}

const STEPS = ['intro', 'choose', 'names', 'light', 'breathe', 'chant', 'prayer', 'done'] as const;
type Step = (typeof STEPS)[number];
const STORE = 'lasthope-room';

export function initRoom() {
  const cfg: Cfg = JSON.parse(document.getElementById('room-config')!.textContent!);
  const room = document.querySelector<HTMLElement>('[data-room]')!;
  const $ = <T extends Element = HTMLElement>(sel: string) => room.querySelector<T>(sel)!;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

  const saved = load();
  let ritual: RitualCfg | undefined;
  let names = { you: saved.you ?? '', partner: saved.partner ?? '' };
  let lit = false;

  /* ── Sound ─────────────────────────────── */
  const sound = createSound();
  const soundBtn = $('[data-sound]');
  soundBtn.addEventListener('click', () => {
    const on = sound.toggle();
    soundBtn.setAttribute('aria-pressed', String(on));
  });

  /* ── Step navigation ───────────────────── */
  let breathTimer = 0;
  function go(step: Step) {
    room.dataset.step = step;
    const i = STEPS.indexOf(step);
    room.querySelectorAll('.room__dots li').forEach((li, k) => li.classList.toggle('on', k < i));
    document.documentElement.classList.toggle('room-locked', step !== 'intro');
    if (step !== 'intro') scrollTo({ top: 0 });
    room.querySelectorAll<HTMLElement>('[data-panel]').forEach((p) => {
      const active = p.dataset.panel === step;
      p.toggleAttribute('hidden', !active);
      if (active) {
        p.classList.remove('enter');
        void p.offsetWidth;
        p.classList.add('enter');
      }
    });
    room.classList.toggle('can-light', step === 'light');
    clearTimeout(breathTimer);
    if (step === 'names') setTimeout(() => $<HTMLInputElement>('input[name=you]').focus({ preventScroll: true }), 400);
    if (step === 'breathe') startBreath();
    if (step === 'chant') startChant();
    if (step === 'prayer') startPrayer();
    if (step === 'done') finish();
  }
  room.querySelectorAll<HTMLElement>('[data-go]').forEach((b) =>
    b.addEventListener('click', () => {
      if (b.dataset.go === 'choose') sound.start();
      go(b.dataset.go as Step);
    }),
  );

  /* ── Choose ritual ─────────────────────── */
  function pick(key: string) {
    ritual = cfg.rituals.find((r) => r.key === key);
    if (!ritual) return false;
    const [l, m, d] = ritual.wax;
    room.style.setProperty('--wax-l', l);
    room.style.setProperty('--wax-m', m);
    room.style.setProperty('--wax-d', d);
    // Light wax (white/cream) needs dark gold letters; coloured wax gets light gold
    const hex = m.replace('#', '');
    const [r, g, b] = [0, 2, 4].map((i) => parseInt(hex.slice(i, i + 2), 16));
    const lum = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
    room.style.setProperty('--ink', lum > 0.7 ? '#7a4a12' : '#ffe6a8');
    return true;
  }

  // Fit the candle to the space left above the panel
  const altar = $('[data-altar]');
  new ResizeObserver(() => {
    const h = altar.clientHeight;
    room.style.setProperty('--s', Math.max(0.38, Math.min(1.1, (h - 24) / 360)).toFixed(3));
  }).observe(altar);
  room.querySelectorAll<HTMLElement>('[data-choose]').forEach((b) =>
    b.addEventListener('click', () => {
      pick(b.dataset.choose!);
      sound.bowl(0.5);
      go('names');
    }),
  );

  /* ── Names (written live on the candle) ── */
  const form = $<HTMLFormElement>('[data-names]');
  const youIn = form.elements.namedItem('you') as HTMLInputElement;
  const partnerIn = form.elements.namedItem('partner') as HTMLInputElement;
  youIn.value = names.you;
  partnerIn.value = names.partner;
  const outYou = $('[data-out="you"]');
  const outPartner = $('[data-out="partner"]');
  const clean = (v: string) => v.replace(/\s+/g, ' ').trim().slice(0, 20);
  const paintNames = () => {
    names = { you: clean(youIn.value), partner: clean(partnerIn.value) };
    outYou.textContent = names.you;
    outPartner.textContent = names.partner;
    room.classList.toggle('has-names', !!(names.you || names.partner));
  };
  form.addEventListener('input', paintNames);
  paintNames();
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    paintNames();
    if (!names.you) return youIn.focus();
    if (!names.partner) return partnerIn.focus();
    youIn.blur();
    partnerIn.blur();
    save({ ...load(), you: names.you, partner: names.partner });
    sound.chime();
    go(lit ? 'breathe' : 'light');
  });

  /* ── Light the candle (press & hold) ───── */
  const wick = $('[data-wick]');
  let holdStart = 0;
  let holdRaf = 0;
  const HOLD_MS = 1100;
  const stopHold = () => {
    cancelAnimationFrame(holdRaf);
    if (!lit) room.style.setProperty('--hold', '0');
  };
  wick.addEventListener('pointerdown', (e) => {
    if (room.dataset.step !== 'light' || lit) return;
    e.preventDefault();
    wick.setPointerCapture(e.pointerId);
    holdStart = performance.now();
    const tick = () => {
      const t = Math.min(1, (performance.now() - holdStart) / HOLD_MS);
      room.style.setProperty('--hold', String(t));
      if (t >= 1) return ignite();
      holdRaf = requestAnimationFrame(tick);
    };
    tick();
  });
  ['pointerup', 'pointercancel', 'pointerleave'].forEach((ev) => wick.addEventListener(ev, stopHold));
  wick.addEventListener('keydown', (e) => {
    if ((e.key === 'Enter' || e.key === ' ') && room.dataset.step === 'light') ignite();
  });

  function ignite() {
    if (lit) return;
    lit = true;
    cancelAnimationFrame(holdRaf);
    room.classList.add('is-lit');
    sound.ignite();
    smoke.puff();
    navigator.vibrate?.(30);
    // Wax melts slowly for the rest of the session
    requestAnimationFrame(() => room.classList.add('is-melting'));
    setTimeout(() => go('breathe'), 2200);
  }

  /* ── Breathing ─────────────────────────── */
  function startBreath() {
    const el = $('[data-breath]');
    const label = $('[data-breath-label]');
    const phases: [string, number, string][] = [
      ['in', 4000, cfg.s.breatheIn],
      ['hold', 2000, cfg.s.breatheHold],
      ['out', 6000, cfg.s.breatheOut],
    ];
    let cycle = 0;
    let k = 0;
    const next = () => {
      if (room.dataset.step !== 'breathe') return;
      if (cycle === 3) return go('chant');
      const [cls, ms, text] = phases[k];
      el.dataset.phase = cls;
      el.style.setProperty('--ms', `${ms}ms`);
      label.textContent = text;
      if (cls === 'in') sound.breath();
      k = (k + 1) % 3;
      if (k === 0) cycle++;
      breathTimer = window.setTimeout(next, ms);
    };
    next();
  }

  /* ── Switchwords + mala counter ────────── */
  const fill = (tpl: string) =>
    tpl.replaceAll('{you}', names.you).replaceAll('{partner}', names.partner);
  let count = 0;
  function startChant() {
    if (!ritual) pick(cfg.rituals[0].key);
    // Keep each name as one token, even if it has a space ("Priya Sharma")
    const words = ritual!.switchwords
      .split(/\s+/)
      .filter(Boolean)
      .map((w) =>
        w === '{you}' ? { text: names.you, name: true } : w === '{partner}' ? { text: names.partner, name: true } : { text: w, name: false },
      );
    const sw = $('[data-switchwords]');
    sw.replaceChildren(
      ...words.map((w, i) => {
        const span = document.createElement('span');
        span.textContent = w.text;
        span.style.setProperty('--i', String(i));
        if (w.name) span.className = 'is-name';
        return span;
      }),
    );
    count = 0;
    const total = ritual!.chants;
    $('[data-total]').textContent = String(total);
    $('[data-count]').textContent = '0';
    const ring = $('[data-bead-ring]');
    ring.innerHTML = '';
    for (let i = 0; i < total; i++) {
      const a = (i / total) * Math.PI * 2 - Math.PI / 2;
      const c = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
      c.setAttribute('cx', String(60 + Math.cos(a) * 52));
      c.setAttribute('cy', String(60 + Math.sin(a) * 52));
      c.setAttribute('r', '4.2');
      ring.appendChild(c);
    }
  }
  const bead = $('[data-bead]');
  bead.addEventListener('click', () => {
    if (!ritual || count >= ritual.chants) return;
    count++;
    $('[data-count]').textContent = String(count);
    $('[data-bead-ring]').children[count - 1]?.classList.add('on');
    bead.classList.remove('pulse');
    void bead.offsetWidth;
    bead.classList.add('pulse');
    sound.tick(count === ritual.chants);
    navigator.vibrate?.(12);
    flare();
    if (count === ritual.chants) setTimeout(() => go('prayer'), 1400);
  });

  /* ── Angel prayer ──────────────────────── */
  let prayerTimer = 0;
  function startPrayer() {
    const box = $('[data-prayer]');
    const lines = cfg.prayer.map((l) => fill(l.replace('{intent}', ritual?.intent ?? '')));
    box.replaceChildren(
      ...lines.map((l, i) => {
        const p = document.createElement('p');
        p.textContent = l;
        p.style.setProperty('--d', `${i * 0.35}s`);
        return p;
      }),
    );
    let k = 0;
    const step = () => {
      if (room.dataset.step !== 'prayer') return;
      box.querySelectorAll('p').forEach((p, i) => p.classList.toggle('now', i === k));
      box.querySelector('p.now')?.scrollIntoView({ block: 'nearest', behavior: reduce ? 'auto' : 'smooth' });
      if (k < lines.length - 1) prayerTimer = window.setTimeout(step, 4200);
      k++;
    };
    clearTimeout(prayerTimer);
    prayerTimer = window.setTimeout(step, 1200);
  }
  $('[data-amen]').addEventListener('click', () => {
    sound.bowl(1);
    flare();
    go('done');
  });

  /* ── Done: 7-day journey ───────────────── */
  function finish() {
    const st = load();
    const today = new Date().toISOString().slice(0, 10);
    const days = new Set(st.days ?? []);
    days.add(today);
    const list = [...days].sort().slice(-7);
    save({ ...st, days: list, ritual: ritual?.key });
    const n = list.length;
    $('[data-day]').textContent = String(n);
    room.querySelectorAll('[data-streak] li').forEach((li, i) => li.classList.toggle('on', i < n));
    const msg = cfg.s.waMsg.replace('{label}', ritual?.label ?? '');
    $<HTMLAnchorElement>('[data-wa]').href = `https://wa.me/${cfg.wa}?text=${encodeURIComponent(msg)}`;
  }

  /* ── Candle: flame flicker + smoke ─────── */
  const smoke = createSmoke($<HTMLCanvasElement>('[data-smoke]'), () => {
    const f = room.querySelector('.flame__outer')!.getBoundingClientRect();
    return { x: f.left + f.width / 2, y: f.top + f.height * 0.22 };
  });
  let flareUntil = 0;
  function flare() {
    flareUntil = performance.now() + 700;
  }
  // Organic flicker: smoothed random walk drives CSS variables.
  let sx = 0, sy = 1, sg = 1, tx = 0, ty = 1, tg = 1, lastPick = 0;
  let tiltX = 0;
  addEventListener('deviceorientation', (e) => {
    if (e.gamma != null) tiltX = Math.max(-25, Math.min(25, e.gamma)) / 25;
  });
  room.addEventListener('pointermove', (e) => {
    if (e.pointerType === 'mouse') tiltX = (e.clientX / innerWidth - 0.5) * 0.8;
  });
  const loop = (t: number) => {
    if (lit && !reduce) {
      if (t - lastPick > 90 + Math.random() * 140) {
        lastPick = t;
        tx = (Math.random() - 0.5) * 6 - tiltX * 8;
        ty = 0.94 + Math.random() * 0.14;
        tg = 0.85 + Math.random() * 0.3;
      }
      const boost = t < flareUntil ? 1.25 : 1;
      sx += (tx - sx) * 0.12;
      sy += (ty * boost - sy) * 0.15;
      sg += (tg * boost - sg) * 0.1;
      room.style.setProperty('--skew', `${sx.toFixed(2)}deg`);
      room.style.setProperty('--fy', sy.toFixed(3));
      room.style.setProperty('--glow', sg.toFixed(3));
    }
    smoke.frame(lit, tiltX);
    requestAnimationFrame(loop);
  };
  requestAnimationFrame(loop);

  /* ── Start ─────────────────────────────── */
  const q = new URLSearchParams(location.search).get('for');
  if (q && pick(q)) {
    room.dataset.preselected = q;
    // "Enter" skips straight to names when a ritual is chosen from the home page
    $('[data-panel="intro"] [data-go]').setAttribute('data-go', 'names');
  } else {
    pick(saved.ritual ?? cfg.rituals[0].key);
  }
  go('intro');
}

/* ── Storage ─────────────────────────────── */
interface Saved {
  you?: string;
  partner?: string;
  days?: string[];
  ritual?: string;
}
function load(): Saved {
  try {
    return JSON.parse(localStorage.getItem(STORE) || '{}');
  } catch {
    return {};
  }
}
function save(v: Saved) {
  try {
    localStorage.setItem(STORE, JSON.stringify(v));
  } catch {}
}

/* ── Smoke ───────────────────────────────── */
function createSmoke(canvas: HTMLCanvasElement, origin: () => { x: number; y: number }) {
  const ctx = canvas.getContext('2d')!;
  const dpr = Math.min(devicePixelRatio || 1, 2);
  type P = { x: number; y: number; vx: number; vy: number; r: number; a: number; life: number; age: number; seed: number };
  const ps: P[] = [];
  const resize = () => {
    const r = canvas.getBoundingClientRect();
    canvas.width = r.width * dpr;
    canvas.height = r.height * dpr;
  };
  resize();
  addEventListener('resize', resize);
  const spawn = (big: boolean) => {
    const o = origin();
    const r = canvas.getBoundingClientRect();
    ps.push({
      x: (o.x - r.left) * dpr + (Math.random() - 0.5) * 2 * dpr,
      y: (o.y - r.top) * dpr,
      vx: (Math.random() - 0.5) * (big ? 1.2 : 0.15) * dpr,
      vy: -(big ? 0.8 + Math.random() * 1.2 : 0.55 + Math.random() * 0.35) * dpr,
      r: (big ? 6 + Math.random() * 8 : 1.6 + Math.random() * 1.6) * dpr,
      a: big ? 0.22 : 0.1 + Math.random() * 0.06,
      life: big ? 140 + Math.random() * 80 : 220 + Math.random() * 120,
      age: 0,
      seed: Math.random() * 1000,
    });
  };
  let acc = 0;
  return {
    puff() {
      for (let i = 0; i < 34; i++) spawn(true);
    },
    frame(lit: boolean, tilt: number) {
      if (lit) {
        acc += 0.55;
        while (acc >= 1) {
          spawn(false);
          acc--;
        }
      }
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      for (let i = ps.length - 1; i >= 0; i--) {
        const p = ps[i];
        p.age++;
        const k = p.age / p.life;
        if (k >= 1) {
          ps.splice(i, 1);
          continue;
        }
        // Curling wisp: sideways drift grows with height
        p.vx += Math.sin(p.seed + p.age * 0.045) * 0.018 * dpr * (0.3 + k * 2) - tilt * 0.004 * dpr;
        p.x += p.vx;
        p.y += p.vy;
        p.vy *= 0.997;
        p.r += 0.09 * dpr * (1 + k * 2);
        const alpha = p.a * Math.sin(Math.PI * Math.min(1, k * 1.6 + 0.05)) * (1 - k);
        const g = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.r);
        g.addColorStop(0, `rgba(222,214,230,${alpha})`);
        g.addColorStop(1, 'rgba(222,214,230,0)');
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fill();
      }
    },
  };
}

/* ── Sound (generated in the browser — no files, no copyright) ── */
function createSound() {
  let ctx: AudioContext | null = null;
  let master: GainNode | null = null;
  let on = true;
  const ensure = () => {
    if (!ctx) {
      ctx = new AudioContext();
      master = ctx.createGain();
      master.gain.value = on ? 0.9 : 0;
      master.connect(ctx.destination);
    }
    if (ctx.state === 'suspended') ctx.resume();
    return ctx;
  };
  const bowlAt = (freq: number, vol: number, dur = 6) => {
    const c = ensure();
    const t = c.currentTime;
    [1, 2.71, 5.15].forEach((m, i) => {
      const o = c.createOscillator();
      const g = c.createGain();
      o.type = 'sine';
      o.frequency.value = freq * m;
      o.detune.value = (Math.random() - 0.5) * 6;
      g.gain.setValueAtTime(0, t);
      g.gain.linearRampToValueAtTime((vol * 0.18) / (i + 1), t + 0.02);
      g.gain.exponentialRampToValueAtTime(0.0001, t + dur / (i * 0.6 + 1));
      o.connect(g).connect(master!);
      o.start(t);
      o.stop(t + dur);
    });
  };
  let droneStarted = false;
  return {
    start() {
      const c = ensure();
      if (droneStarted) return;
      droneStarted = true;
      // Soft tanpura-like drone: Sa (A2) + Pa (E3) + Sa (A3), gently breathing
      const filter = c.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.value = 900;
      const dg = c.createGain();
      dg.gain.setValueAtTime(0, c.currentTime);
      dg.gain.linearRampToValueAtTime(0.055, c.currentTime + 4);
      filter.connect(dg).connect(master!);
      [110, 164.81, 220, 220.6].forEach((f, i) => {
        const o = c.createOscillator();
        o.type = i === 1 ? 'triangle' : 'sawtooth';
        o.frequency.value = f;
        const g = c.createGain();
        g.gain.value = i === 0 ? 0.5 : 0.22;
        const lfo = c.createOscillator();
        const lg = c.createGain();
        lfo.frequency.value = 0.07 + i * 0.03;
        lg.gain.value = 0.12;
        lfo.connect(lg).connect(g.gain);
        o.connect(g).connect(filter);
        o.start();
        lfo.start();
      });
      bowlAt(220, 0.8, 8);
    },
    bowl(vol = 1) {
      bowlAt(196, vol, 7);
    },
    chime() {
      bowlAt(523.25, 0.5, 3);
      setTimeout(() => bowlAt(659.25, 0.4, 3), 140);
    },
    tick(last: boolean) {
      bowlAt(last ? 261.63 : 784, last ? 0.9 : 0.35, last ? 6 : 1.6);
    },
    breath() {
      bowlAt(146.83, 0.25, 3);
    },
    ignite() {
      const c = ensure();
      const t = c.currentTime;
      const len = 0.9;
      const buf = c.createBuffer(1, c.sampleRate * len, c.sampleRate);
      const d = buf.getChannelData(0);
      for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / d.length, 2);
      const src = c.createBufferSource();
      src.buffer = buf;
      const f = c.createBiquadFilter();
      f.type = 'bandpass';
      f.frequency.setValueAtTime(400, t);
      f.frequency.exponentialRampToValueAtTime(2400, t + 0.25);
      const g = c.createGain();
      g.gain.value = 0.5;
      src.connect(f).connect(g).connect(master!);
      src.start(t);
      setTimeout(() => bowlAt(293.66, 0.6, 6), 250);
    },
    toggle() {
      on = !on;
      if (master && ctx) master.gain.setTargetAtTime(on ? 0.9 : 0, ctx.currentTime, 0.2);
      return on;
    },
  };
}
