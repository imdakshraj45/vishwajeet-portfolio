/* ==========================================================================
   Vishwajeet Singh Jhala · Portfolio interactions
   Plain JS, no dependencies. Everything degrades to a readable static page.
   ========================================================================== */
(() => {
  'use strict';

  /* ---------- Config: edit contact details here ---------- */
  const EMAIL = 'vishwajeetsinghjhala.jbltk@gmail.com';
  const LINKEDIN = 'https://www.linkedin.com/in/vishwajeet-singh-jhala-406051179/';
  const RESUME = 'assets/docs/Vishwajeet-Singh-Jhala-Resume.pdf';
  const CAREER_START = new Date(2021, 9, 1); // October 2021, first role at Lipi Data Systems

  /* ---------- Helpers ---------- */
  const d = document;
  const root = d.documentElement;
  const $ = (s, c = d) => c.querySelector(s);
  const $$ = (s, c = d) => Array.from(c.querySelectorAll(s));
  const mqReduce = window.matchMedia('(prefers-reduced-motion: reduce)');
  const reduced = () => mqReduce.matches;
  const pad2 = (n) => String(n).padStart(2, '0');
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const store = (kind) => ({
    get(k) { try { return window[kind].getItem(k); } catch (e) { return null; } },
    set(k, v) { try { window[kind].setItem(k, v); } catch (e) { /* storage blocked */ } },
  });
  const local = store('localStorage');
  const session = store('sessionStorage');

  /** Watch an element's visibility; calls cb(true|false) on change. */
  const watch = (el, cb, opts = {}) => {
    if (!el) return;
    if (!('IntersectionObserver' in window)) { cb(true); return; }
    new IntersectionObserver((entries) => entries.forEach((e) => cb(e.isIntersecting)), opts).observe(el);
  };

  /** UART 8N1 frame for a byte: start bit, 8 data bits LSB-first, stop bit. */
  const uartBits = (code) => {
    const bits = [0];
    for (let i = 0; i < 8; i++) bits.push((code >> i) & 1);
    bits.push(1);
    return bits;
  };

  /* ---------- Derived facts: years of experience, role durations ---------- */
  const now = new Date();
  const years = Math.max(1, Math.floor((now - CAREER_START) / (365.25 * 864e5)));
  $$('[data-years]').forEach((el) => { el.textContent = String(years); });

  const monthsBetween = (from, to) => {
    const [y1, m1] = from.split('-').map(Number);
    const [y2, m2] = to === 'now' ? [now.getFullYear(), now.getMonth() + 1] : to.split('-').map(Number);
    return (y2 - y1) * 12 + (m2 - m1) + 1;
  };
  const fmtDur = (m) => {
    const y = Math.floor(m / 12), r = m % 12, out = [];
    if (y) out.push(`${y} yr${y > 1 ? 's' : ''}`);
    if (r) out.push(`${r} mo${r > 1 ? 's' : ''}`);
    return out.join(' ');
  };
  $$('.rev-dur[data-from]').forEach((el) => { el.textContent = fmtDur(monthsBetween(el.dataset.from, el.dataset.to)); });

  const yearEl = $('#year');
  if (yearEl) yearEl.textContent = String(now.getFullYear());

  /* ---------- Theme switch ---------- */
  const toggle = $('#themeToggle');
  const metaTheme = $('meta[name="theme-color"]');
  const applyTheme = (t, persist) => {
    root.setAttribute('data-theme', t);
    if (toggle) toggle.setAttribute('aria-checked', String(t === 'light'));
    if (metaTheme) metaTheme.setAttribute('content', t === 'light' ? '#f4f1e9' : '#090b0a');
    if (persist) local.set('vsj-theme', t);
  };
  applyTheme(root.getAttribute('data-theme') === 'light' ? 'light' : 'dark', false);
  if (toggle) toggle.addEventListener('click', () => applyTheme(root.getAttribute('data-theme') === 'light' ? 'dark' : 'light', true));

  /* ---------- Scroll reveal (only enabled once JS runs) ---------- */
  root.classList.add('rv');
  const revealIO = 'IntersectionObserver' in window
    ? new IntersectionObserver((entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting) { e.target.classList.add('in'); revealIO.unobserve(e.target); }
        });
      }, { rootMargin: '0px 0px -8% 0px', threshold: 0.06 })
    : null;
  $$('.off-grid > .reveal, .cmd-ref.reveal').forEach((el, i) => { el.style.transitionDelay = `${(i % 4) * 70}ms`; });
  $$('.reveal').forEach((el) => { if (revealIO) revealIO.observe(el); else el.classList.add('in'); });

  /* ---------- Boot sequence ---------- */
  const heroStartFns = [];
  let heroStarted = false;
  const onHeroStart = (fn) => (heroStarted ? fn() : heroStartFns.push(fn));
  const startHero = () => {
    if (heroStarted) return;
    heroStarted = true;
    heroStartFns.forEach((fn) => fn());
  };

  const boot = $('#boot');
  if (root.classList.contains('booting') && boot) {
    const log = $('#bootLog');
    const row = (tag, label) => `${tag.padEnd(6)}${label} `.padEnd(42, '.') + ' <span class="ok">OK</span>';
    const lines = [
      '<span class="gold">VSJ-BOOT v5.0</span>  (c) 2026 Vishwajeet Singh Jhala',
      '',
      `[0.000] ${row('CPU', 'ARM Cortex-M4 @ 80 MHz')}`,
      `[0.006] ${row('CLK', 'HSE 8 MHz, PLL locked')}`,
      `[0.013] ${row('UART2', '115200 8N1')}`,
      `[0.021] ${row('RTOS', 'FreeRTOS scheduler up')}`,
      `[0.034] ${row('NBIOT', '+CEREG: 0,1 registered')}`,
      `[0.047] ${row('CHG', 'BC1.2 port detected')}`,
      `[0.058] ${row('FS', 'mounting /portfolio')}`,
      '',
      '<span class="gold">&gt;</span> Hello, I\'m Vishwajeet.',
    ];
    let i = 0, timer = 0, ended = false;
    const endBoot = () => {
      if (ended) return;
      ended = true;
      clearTimeout(timer);
      session.set('vsj-booted', '1');
      root.classList.add('booted');
      boot.classList.add('out');
      startHero();
      setTimeout(() => { root.classList.remove('booting', 'booted'); boot.remove(); }, 520);
      ['keydown', 'pointerdown', 'wheel', 'touchstart'].forEach((ev) => window.removeEventListener(ev, endBoot));
    };
    const next = () => {
      if (i < lines.length) {
        log.innerHTML += (i ? '\n' : '') + lines[i++];
        timer = setTimeout(next, i < 3 ? 140 : 95);
      } else {
        timer = setTimeout(endBoot, 520);
      }
    };
    ['keydown', 'pointerdown', 'wheel', 'touchstart'].forEach((ev) => window.addEventListener(ev, endBoot, { passive: true }));
    next();
  } else {
    if (boot) boot.remove();
    root.classList.remove('booting');
    startHero();
  }

  /* ---------- Navigation: scrolled state, battery, active link, mobile menu ---------- */
  const nav = $('#nav');
  const battFill = $('#battFill');
  const battPct = $('#battPct');
  const batt = $('#batt');
  const revs = $('#revs');
  let ticking = false;
  const onScroll = () => {
    ticking = false;
    const y = window.scrollY;
    if (nav) nav.classList.toggle('scrolled', y > 8);
    const max = d.documentElement.scrollHeight - window.innerHeight;
    const pct = max > 0 ? clamp(Math.round((y / max) * 100), 0, 100) : 0;
    if (battFill) battFill.style.width = `${pct}%`;
    if (battPct) battPct.textContent = `${pct}%`;
    if (batt) batt.dataset.level = pct < 25 ? 'low' : pct < 70 ? 'mid' : 'high';
    if (revs) {
      const r = revs.getBoundingClientRect();
      const p = clamp((window.innerHeight * 0.62 - r.top) / r.height, 0, 1);
      revs.style.setProperty('--p', p.toFixed(3));
    }
  };
  window.addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(onScroll); } }, { passive: true });
  window.addEventListener('resize', onScroll, { passive: true });
  onScroll();

  const links = $$('.nav-links a[data-nav]');
  const linkFor = Object.fromEntries(links.map((a) => [a.dataset.nav, a]));
  if ('IntersectionObserver' in window) {
    const secIO = new IntersectionObserver((entries) => {
      entries.forEach((e) => {
        if (!e.isIntersecting) return;
        links.forEach((a) => { a.classList.remove('is-active'); a.removeAttribute('aria-current'); });
        const a = linkFor[e.target.id];
        if (a) { a.classList.add('is-active'); a.setAttribute('aria-current', 'true'); }
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    $$('main > section[id]').forEach((s) => secIO.observe(s));
  }

  const menuBtn = $('#menuBtn');
  const navLinks = $('#navLinks');
  const setMenu = (open) => {
    if (!menuBtn || !navLinks) return;
    menuBtn.setAttribute('aria-expanded', String(open));
    menuBtn.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    navLinks.classList.toggle('open', open);
  };
  if (menuBtn) {
    menuBtn.addEventListener('click', () => setMenu(menuBtn.getAttribute('aria-expanded') !== 'true'));
    links.forEach((a) => a.addEventListener('click', () => setMenu(false)));
    d.addEventListener('keydown', (e) => { if (e.key === 'Escape') setMenu(false); });
    d.addEventListener('click', (e) => {
      if (navLinks.classList.contains('open') && !navLinks.contains(e.target) && !menuBtn.contains(e.target)) setMenu(false);
    });
  }

  /* ---------- Hero: typed line, readout count-up, probe parallax ---------- */
  const hero = $('.hero');
  watch(hero, (vis) => hero.classList.toggle('idle', !vis));

  const typeEl = $('#typeTarget');
  const phrases = ['battery chargers.', 'NB-IoT gas meters.', 'self-service kiosks.', 'STM32 and PIC MCUs.', 'products that ship.'];
  onHeroStart(() => {
    if (!typeEl || reduced()) return;
    let p = 0, n = phrases[0].length, del = true;
    const tick = () => {
      const word = phrases[p];
      if (del) {
        n--;
        if (n <= 0) { del = false; p = (p + 1) % phrases.length; }
        typeEl.textContent = phrases[p].slice(0, Math.max(0, n));
        setTimeout(tick, n <= 0 ? 260 : 26);
      } else {
        n++;
        typeEl.textContent = word.slice(0, n);
        if (n >= word.length) { del = true; setTimeout(tick, 1900); } else setTimeout(tick, 55 + Math.random() * 40);
      }
    };
    setTimeout(tick, 2200);
  });

  onHeroStart(() => {
    $$('[data-count]').forEach((el) => {
      const target = parseInt(el.textContent, 10) || 0;
      if (reduced()) { el.textContent = pad2(target); return; }
      const t0 = performance.now(), dur = 1100;
      const step = (t) => {
        const k = clamp((t - t0) / dur, 0, 1);
        el.textContent = pad2(Math.round(target * (1 - Math.pow(1 - k, 3))));
        if (k < 1) requestAnimationFrame(step);
      };
      el.textContent = '00';
      setTimeout(() => requestAnimationFrame(step), 350);
    });
  });

  const rig = $('#rig');
  if (rig && window.matchMedia('(pointer: fine)').matches) {
    const probes = $$('.probe', rig);
    hero.addEventListener('pointermove', (e) => {
      if (reduced()) return;
      const r = hero.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width - 0.5;
      const y = (e.clientY - r.top) / r.height - 0.5;
      probes.forEach((p, i) => {
        const k = (i + 1) * 6;
        p.style.translate = `${(x * k).toFixed(1)}px ${(y * k).toFixed(1)}px`;
      });
    });
    hero.addEventListener('pointerleave', () => probes.forEach((p) => { p.style.translate = '0px 0px'; }));
  }

  /* ---------- Logic-analyser strip ---------- */
  const laTrack = $('#laTrack');
  if (laTrack) {
    const MSG = "HELLO, I'M VISHWAJEET / EMBEDDED C / FREERTOS / STM32 / NB-IOT / COAP / BC1.2 / ";
    const BW = 8, HI = 52, LO = 76, IDLE = 3;
    let x = 0, level = 1, path = `M0 ${HI}`, marks = '';
    for (const ch of MSG) {
      const fx = x;
      for (const b of uartBits(ch.charCodeAt(0))) {
        if (b !== level) { path += `V${b ? HI : LO}`; level = b; }
        x += BW;
        path += `H${x}`;
      }
      x += IDLE * BW;
      path += `H${x}`;
      const bx = fx + BW, bw = 8 * BW;
      marks += `<rect class="lb" x="${bx + 1}" y="16" width="${bw - 2}" height="21" rx="6"/>` +
               `<text class="lc" x="${bx + bw / 2}" y="30.5">${esc(ch === ' ' ? 'SP' : ch)}</text>` +
               `<path class="lg" d="M${fx} 86v6"/>`;
    }
    const svg = `<svg viewBox="0 0 ${x} 96" width="${x}" height="96" preserveAspectRatio="xMinYMid meet">${marks}<path class="lt" d="${path}"/></svg>`;
    laTrack.innerHTML = svg + svg;
    laTrack.style.animationDuration = `${Math.round(x / 70)}s`;
  }

  /* ---------- Pinout ---------- */
  const GROUPS = { core: 'Core firmware', hw: 'MCU / module', comm: 'Bus / protocol', dbg: 'Debug / quality', pwr: 'Power rail' };
  const PINS = {
    1: ['VDD', 'Supply: years in production', `Powered since October 2021: ${years}+ years of production firmware across kiosks, smart meters and battery charging.`, 'Lipi · Secure Meters · Qualcomm'],
    2: ['EMB_C', 'Embedded C', 'The primary language: bare-metal and RTOS firmware written to C coding guidelines and MISRA rules, from kiosks to smart meters to charging firmware.', 'Lipi · Secure Meters · Qualcomm'],
    3: ['AT_CMD', 'AT-command scripting', 'Drives NB-IoT modems through AT commands. Integrated and customised an AT communication library so one codebase works with TN-23 and TX-62 modules.', 'Secure Meters'],
    4: ['RTOS', 'FreeRTOS', 'Task-based firmware on FreeRTOS, first learned and shipped on the metro token vending kiosk.', 'Lipi'],
    5: ['FSM', 'Finite-state machines', 'Designed the eGM WAN application as a finite-state machine using a structured recipe method, keeping it modular, scalable and easy to extend.', 'Secure Meters'],
    6: ['STM32', 'STM32L4xx microcontrollers', 'The main MCU family: kiosk firmware configured with STM32CubeMX, and an NB-IoT engine wired to an STM32 over UART.', 'Lipi · Secure Meters'],
    7: ['PIC', 'PIC microcontrollers', 'USB-connected firmware for the passbook dispenser and printing kiosk, driving its motors and sensors.', 'Lipi'],
    8: ['ARDUINO', 'Arduino', 'Arduino boards and the Arduino IDE for quick experiments and prototyping.', 'Bench'],
    9: ['NB_MOD', 'NB-IoT modules', 'Hands-on with TN-23, TX-62 and EXS-82 modules: integration, AT command flows and modem debugging with the Sony Altair tool.', 'Secure Meters'],
    10: ['CHG', 'Charging & fuel gauge', 'Charger-domain firmware: BC1.2 and advanced charger features, battery gauging and state-of-charge validation.', 'Qualcomm'],
    11: ['PSM', 'Power Saving Mode', 'Implemented Power Saving Mode on the electronic gas meter to make it more energy efficient.', 'Secure Meters'],
    12: ['GND', 'Ground', "Keeps everything grounded: NCC 'C' certificate holder, Dharohar volunteer and a regular on the cricket field.", 'Off-board'],
    24: ['UART', 'Universal async receiver/transmitter', 'The everyday bus: sensors on STM32 kiosks, and the NB-IoT engine to STM32 controller link.', 'Lipi · Secure Meters'],
    23: ['SPI', 'Serial Peripheral Interface', 'Synchronous serial links between the microcontroller and on-board peripherals.', 'Embedded projects'],
    22: ['USB', 'Universal Serial Bus', 'Microcontroller interfacing over USB on both the STM32 and PIC kiosk platforms.', 'Lipi'],
    21: ['UDP', 'User Datagram Protocol', 'Lightweight transport for the NB-IoT WAN application, where every byte on air costs battery.', 'Secure Meters'],
    20: ['COAP', 'Constrained Application Protocol', 'Implemented CoAP for constrained-device communication and used it for the gas meter\'s data over NB-IoT.', 'Secure Meters'],
    19: ['NB_IOT', 'Narrowband IoT over IPv4', 'Firmware compliant with NB-IoT module standards for IPv4, tested across network bands and in low-coverage areas.', 'Secure Meters'],
    18: ['THRIFT', 'Apache Thrift protocol', 'Learned the Thrift protocol and built a reusable library for it in the Technical Exploration Group.', 'Secure Meters · TEG'],
    17: ['JTAG', 'JTAG & J-Link debugging', 'On-target debugging with JTAG and J-Link to find and fix critical blocker issues.', 'Secure Meters · Lipi'],
    16: ['WSHARK', 'Wireshark & Sony Altair', 'Network-layer log analysis in Wireshark, plus the Sony Altair tool for NB-IoT modem debugging.', 'Secure Meters'],
    15: ['UTEST', 'Unit tests & Doxygen', 'Built a unit-test framework for libraries and WAN applications, and documented code with Doxygen.', 'Secure Meters'],
    14: ['MISRA', 'MISRA C & coding guidelines', 'Learned and applied C coding guidelines and MISRA standards in production source.', 'Lipi'],
    13: ['GIT', 'Git & Agile', 'Git version control, firmware flashing and mainlining inside Agile workflows.', 'Secure Meters · Qualcomm'],
  };
  const pinBtns = $$('.pin');
  const pd = {
    box: $('#pinDetail'), num: $('#pdNum'), group: $('#pdGroup'), name: $('#pdName'),
    full: $('#pdFull'), desc: $('#pdDesc'), used: $('#pdUsed'), wave: $('#pdWave path'), lbl: $('#pdWaveLbl'),
  };
  const wavePath = (text, w = 320, hi = 10, lo = 50) => {
    const bits = [1, 1];
    for (const ch of text) bits.push(...uartBits(ch.charCodeAt(0)), 1);
    bits.push(1, 1);
    const bw = w / bits.length;
    let x = 0, level = 1, p = `M0 ${hi}`;
    for (const b of bits) {
      if (b !== level) { p += `V${b ? hi : lo}`; level = b; }
      x += bw;
      p += `H${x.toFixed(2)}`;
    }
    return p;
  };
  let current = 0;
  const selectPin = (btn) => {
    const n = Number(btn.dataset.pin);
    if (n === current || !PINS[n]) return;
    current = n;
    const [name, full, desc, used] = PINS[n];
    const g = btn.dataset.g;
    pinBtns.forEach((b) => b.classList.toggle('is-on', b === btn));
    if (!pd.box) return;
    pd.box.dataset.g = g;
    pd.num.textContent = `PIN ${pad2(n)}`;
    pd.group.textContent = GROUPS[g];
    pd.group.dataset.g = g;
    pd.name.textContent = name;
    pd.full.textContent = full;
    pd.desc.textContent = desc;
    pd.used.textContent = used;
    pd.lbl.textContent = `'${name}' on the wire · UART 8N1, LSB first`;
    pd.wave.setAttribute('d', wavePath(name));
    pd.box.classList.remove('pd-swap');
    void pd.box.offsetWidth; // restart the swap animation
    pd.box.classList.add('pd-swap');
  };
  pinBtns.forEach((btn, idx) => {
    btn.setAttribute('aria-label', `Pin ${btn.dataset.pin}, ${PINS[btn.dataset.pin][0]}: ${PINS[btn.dataset.pin][1]}`);
    ['mouseenter', 'focus', 'click'].forEach((ev) => btn.addEventListener(ev, () => selectPin(btn)));
    btn.addEventListener('keydown', (e) => {
      const k = e.key === 'ArrowDown' || e.key === 'ArrowRight' ? 1 : e.key === 'ArrowUp' || e.key === 'ArrowLeft' ? -1 : 0;
      if (!k) return;
      e.preventDefault();
      pinBtns[(idx + k + pinBtns.length) % pinBtns.length].focus();
    });
  });
  const firstPin = $('.pin[data-pin="2"]');
  if (firstPin) selectPin(firstPin);

  /* ---------- Build screens: run only while visible ---------- */
  const screens = {};
  $$('.screen[data-anim]').forEach((el) => {
    screens[el.dataset.anim] = el;
    watch(el, (vis) => {
      el.classList.toggle('idle', !vis);
      el.dispatchEvent(new CustomEvent(vis ? 'screen:on' : 'screen:off'));
    }, { threshold: 0.15 });
  });

  // (a) CC/CV charge curve with a live state-of-charge readout
  (() => {
    const el = screens.charge;
    if (!el) return;
    const trI = $('#trI', el), trV = $('#trV', el), clipR = $('#chargeClipRect', el), cur = $('#chargeCursor', el);
    const socVal = $('#socVal', el), socFill = $('#socFill', el);
    const PRE = 24, CC = 220, END = 372, ZERO = 206;
    const I = (x) => (x < PRE ? 172 : x < CC ? 60 : x < END ? 60 + 138 * (1 - Math.exp(-(x - CC) / 45)) : ZERO);
    const V = (x) => (x < PRE ? 152 - (x / PRE) * 16 : x < CC ? 136 - 78 * (1 - Math.exp(-(x - PRE) / 70)) / (1 - Math.exp(-(CC - PRE) / 70)) : 58);
    let pi = '', pv = '';
    const cum = [0];
    for (let x = 0; x <= 400; x += 2) {
      pi += `${x ? 'L' : 'M'}${x} ${I(x).toFixed(1)}`;
      pv += `${x ? 'L' : 'M'}${x} ${V(x).toFixed(1)}`;
      if (x) cum.push(cum[cum.length - 1] + (ZERO - I(x)));
    }
    trI.setAttribute('d', pi);
    trV.setAttribute('d', pv);
    const total = cum[END / 2];
    const soc = (x) => clamp(Math.round(4 + 96 * (cum[Math.min(cum.length - 1, Math.round(x / 2))] / total)), 0, 100);
    const draw = (x) => {
      clipR.setAttribute('width', x.toFixed(1));
      cur.setAttribute('x1', x.toFixed(1));
      cur.setAttribute('x2', x.toFixed(1));
      const s = soc(x);
      socVal.textContent = String(s);
      socFill.style.width = `${s}%`;
    };
    draw(400);
    if (reduced()) return;
    let raf = 0, t0 = 0;
    const SWEEP = 7000, HOLD = 1600;
    const frame = (t) => {
      if (!t0) t0 = t;
      const e = (t - t0) % (SWEEP + HOLD);
      draw(Math.min(400, (e / SWEEP) * 400));
      raf = requestAnimationFrame(frame);
    };
    el.addEventListener('screen:on', () => { cancelAnimationFrame(raf); t0 = 0; raf = requestAnimationFrame(frame); });
    el.addEventListener('screen:off', () => cancelAnimationFrame(raf));
  })();

  // (b) eGM finite-state machine walking through its states
  (() => {
    const el = screens.fsm;
    if (!el) return;
    const nodes = $$('.node', el), cmd = $('#fsmCmd', el), res = $('#fsmRes', el);
    const STEPS = [
      ['> AT', 'OK'],
      ['> AT+CGATT=1', 'OK'],
      ['> AT+CEREG?', '+CEREG: 0,1'],
      ['> CoAP POST /meter', '2.04 Changed'],
      ['> AT+CPSMS=1', 'OK · radio asleep'],
    ];
    const SEQ = [0, 1, 2, 3, 4, 3, 4, 3, 4];
    const show = (s) => {
      nodes.forEach((n) => n.classList.toggle('is-on', Number(n.dataset.s) === s));
      cmd.textContent = STEPS[s][0];
      res.textContent = STEPS[s][1];
    };
    show(2);
    if (reduced()) return;
    let i = 0, timer = 0;
    const tick = () => { show(SEQ[i]); i = (i + 1) % SEQ.length; };
    el.addEventListener('screen:on', () => { clearInterval(timer); tick(); timer = setInterval(tick, 1500); });
    el.addEventListener('screen:off', () => clearInterval(timer));
  })();

  // (c) stepper motor: STEP / DIR / IR_SENSE traces and a dispense counter
  (() => {
    const el = screens.stepper;
    if (!el) return;
    const P = 16, X0 = 200, N = Math.ceil((190 + 96 * 2) / P);
    let step = `M${X0} 58`, ir = `M${X0} 178`;
    for (let k = 0; k < N; k++) {
      const x = X0 + k * P;
      step += `H${x + 4}V36H${x + 10}V58H${x + P}`;
      ir += k % 6 === 0 ? `H${x + 3}V156H${x + 13}V178H${x + P}` : `H${x + P}`;
    }
    $('.w-step', el).setAttribute('d', step);
    $('.w-dir', el).setAttribute('d', `M${X0} 118H${X0 + 8}V96H${X0 + N * P}`);
    $('.w-ir', el).setAttribute('d', ir);
    const counter = $('#dispCount', el);
    let count = 41, timer = 0;
    counter.textContent = String(count).padStart(4, '0');
    if (reduced()) return;
    el.addEventListener('screen:on', () => {
      clearInterval(timer);
      timer = setInterval(() => { count = (count + 1) % 10000; counter.textContent = String(count).padStart(4, '0'); }, 1200);
    });
    el.addEventListener('screen:off', () => clearInterval(timer));
  })();

  // (d) CoAP header decoder stepping field by field
  (() => {
    const el = screens.coap;
    if (!el) return;
    const fields = $$('.f', el), desc = $('#coapDesc', el);
    const TEXT = [
      'Ver = 1 · CoAP version 1, the first 2 bits of every message',
      'T = 0 · CON, a confirmable message that expects an ACK',
      'TKL = 4 · the token that follows is 4 bytes long',
      'Code = 0.02 · a POST request',
      'Message ID = 0x7D34 · pairs the ACK and filters duplicates',
      'Token = 6E 62 69 6F · matches the response to this request',
      'Option 11, Uri-Path = "meter" · the resource being posted to',
      '0xFF · payload marker: options end, data begins',
      'Payload · application data, such as a meter reading',
    ];
    const show = (i) => {
      fields.forEach((f, j) => f.classList.toggle('is-on', j === i));
      desc.textContent = TEXT[i];
    };
    show(3);
    if (reduced()) return;
    let i = 0, timer = 0;
    el.addEventListener('screen:on', () => {
      clearInterval(timer);
      show(i);
      timer = setInterval(() => { i = (i + 1) % fields.length; show(i); }, 1700);
    });
    el.addEventListener('screen:off', () => clearInterval(timer));
  })();

  /* ---------- Serial console ---------- */
  (() => {
    const out = $('#termOut'), live = $('#termLive'), form = $('#termForm'), input = $('#termInput');
    const ledTx = $('#ledTx'), ledRx = $('#ledRx');
    if (!out || !form) return;
    ledTx.classList.add('tx');
    ledRx.classList.add('rx');
    const blink = (led) => { led.classList.add('on'); clearTimeout(led._t); led._t = setTimeout(() => led.classList.remove('on'), 90); };

    const L = (t, c = '', href = '') => ({ t, c, href });
    const OK = L('OK', 'tl-ok');
    const COMMANDS = {
      'AT': () => [OK],
      'AT+HELP': () => [
        L('Supported commands:', 'tl-hi'),
        L('  AT            link check'),
        L('  ATI           identity'),
        L('  AT+SKILLS?    skill registers'),
        L('  AT+EXP?       work history'),
        L('  AT+EDU?       education'),
        L('  AT+CSQ        signal quality'),
        L('  AT+CGATT?     attach status'),
        L('  AT+HOBBY?     off-board interests'),
        L('  AT+CONTACT?   contact details'),
        L('  AT+RESUME     download the résumé (PDF)'),
        L('  AT+CLS        clear the screen'),
        OK,
      ],
      'ATI': () => [
        L('Vishwajeet Singh Jhala', 'tl-hi'),
        L('Senior Embedded Software Developer · Qualcomm'),
        L('Hyderabad, IN · from Udaipur · open to relocate'),
        L(`FW rev ${years}.x · in production since Oct 2021`, 'tl-dim'),
        OK,
      ],
      'AT+SKILLS?': () => [
        L('+SKILLS: LANG   = C, Embedded C, AT-command scripting'),
        L('+SKILLS: MCU    = STM32L4xx, PIC, Arduino'),
        L('+SKILLS: MODULE = TN-23, TX-62, EXS-82 (NB-IoT)'),
        L('+SKILLS: RTOS   = FreeRTOS'),
        L('+SKILLS: BUS    = UART, SPI, USB'),
        L('+SKILLS: NET    = NB-IoT, UDP, CoAP, IPv4'),
        L('+SKILLS: CHG    = BC1.2, battery gauging, SOC validation'),
        L('+SKILLS: DEBUG  = JTAG, J-Link, Wireshark, Sony Altair'),
        L('+SKILLS: QA     = unit tests, Doxygen, MISRA C'),
        OK,
      ],
      'AT+EXP?': () => [
        L('+EXP: 3,"Qualcomm","Senior Embedded Software Developer","Aug 2025-now"'),
        L('+EXP: 2,"Secure Meters Ltd.","Senior Embedded Software Developer","Dec 2022-Jul 2025"'),
        L('+EXP: 1,"Lipi Data Systems Ltd.","GET, Embedded Developer","Oct 2021-Nov 2022"'),
        OK,
      ],
      'AT+EDU?': () => [
        L('+EDU: "B.Tech, ECE","College of Technology and Engineering, MPUAT",2021,"7.15/10"'),
        L('+EDU: "XII","St. Gregorios Sr. Sec. School, CBSE",2017,"77.6%"'),
        L('+EDU: "X","St. Gregorios Sr. Sec. School, CBSE",2015,"8.6/10"'),
        OK,
      ],
      'AT+CSQ': () => [L('+CSQ: 31,99'), L('-51 dBm or better: full bars. A good time to reach out.', 'tl-dim'), OK],
      'AT+CGATT?': () => [L('+CGATT: 1'), L('Attached: Qualcomm, Hyderabad', 'tl-dim'), OK],
      'AT+HOBBY?': () => [L('+HOBBY: cricket, cooking, travelling, theatre'), L("+HOBBY: NCC 'C' certificate, Dharohar volunteer", 'tl-dim'), OK],
      'AT+CONTACT?': () => [
        L(`+CONTACT: email,"${EMAIL}"`, '', `mailto:${EMAIL}`),
        L('+CONTACT: linkedin,"in/vishwajeet-singh-jhala"', '', LINKEDIN),
        OK,
      ],
      'AT+RESUME': () => {
        const a = d.createElement('a');
        a.href = RESUME; a.download = ''; d.body.appendChild(a); a.click(); a.remove();
        return [L('+RESUME: sending Vishwajeet-Singh-Jhala-Resume.pdf'), L('Download started.', 'tl-dim', RESUME), OK];
      },
      'AT+CFUN=0': () => [L('Nice try. This radio stays on.', 'tl-dim'), OK],
      'AT+CPSMS=1': () => [L('Entering PSM… just kidding, still listening.', 'tl-dim'), OK],
    };
    const ALIAS = {
      'HELP': 'AT+HELP', '?': 'AT+HELP', 'AT+CLAC': 'AT+HELP', 'AT+HELP?': 'AT+HELP',
      'AT+WHOAMI': 'ATI', 'WHOAMI': 'ATI', 'AT+SKILLS': 'AT+SKILLS?', 'AT+EXP': 'AT+EXP?', 'AT+EDU': 'AT+EDU?',
      'AT+CONTACT': 'AT+CONTACT?', 'AT+HOBBY': 'AT+HOBBY?', 'AT+CSQ?': 'AT+CSQ', 'AT+RESUME?': 'AT+RESUME',
    };

    const queue = [];
    let busy = false;
    const scrollDown = () => { out.scrollTop = out.scrollHeight; };
    const addLine = (line) => new Promise((resolve) => {
      const div = d.createElement('div');
      div.className = `tl ${line.c}`.trim();
      out.appendChild(div);
      const finish = () => {
        if (line.href) {
          const a = d.createElement('a');
          a.href = line.href;
          if (/^https?:/.test(line.href)) { a.target = '_blank'; a.rel = 'noopener noreferrer'; }
          a.textContent = line.t;
          div.textContent = '';
          div.appendChild(a);
        } else div.textContent = line.t;
        scrollDown();
        resolve();
      };
      if (reduced() || !line.t) { finish(); return; }
      let i = 0;
      const step = () => {
        i = Math.min(line.t.length, i + 3);
        div.textContent = line.t.slice(0, i);
        blink(ledRx);
        scrollDown();
        if (i < line.t.length) setTimeout(step, 10); else finish();
      };
      step();
    });
    const pump = async () => {
      if (busy) return;
      busy = true;
      while (queue.length) {
        const job = queue.shift();
        if (job.clear) { out.innerHTML = ''; continue; }
        for (const line of job.lines) {
          // eslint-disable-next-line no-await-in-loop
          await addLine(line);
        }
        live.textContent = job.lines.map((l) => l.t).join('. ');
      }
      busy = false;
    };
    const run = (raw) => {
      const cmd = raw.trim().replace(/\s+/g, ' ').toUpperCase();
      if (!cmd) return;
      blink(ledTx);
      queue.push({ lines: [L(`> ${cmd}`, 'tl-cmd')] });
      if (['AT+CLS', 'CLS', 'CLEAR'].includes(cmd)) {
        queue.push({ clear: true });
      } else {
        const key = ALIAS[cmd] || cmd;
        let lines;
        if (COMMANDS[key]) lines = COMMANDS[key]();
        else if (cmd.startsWith('SUDO')) lines = [L('ERROR', 'tl-err'), L('No root here, this MCU runs bare-metal.', 'tl-dim')];
        else lines = [L('ERROR', 'tl-err'), L('Unknown command. Type AT+HELP for the list.', 'tl-dim')];
        queue.push({ lines });
      }
      pump();
    };

    const history = [];
    let hIdx = -1;
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const v = input.value;
      if (v.trim()) { history.unshift(v); hIdx = -1; }
      input.value = '';
      run(v);
    });
    input.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowUp' && history.length) { e.preventDefault(); hIdx = Math.min(history.length - 1, hIdx + 1); input.value = history[hIdx]; }
      if (e.key === 'ArrowDown') { e.preventDefault(); hIdx = Math.max(-1, hIdx - 1); input.value = hIdx < 0 ? '' : history[hIdx]; }
    });
    $$('[data-cmd]').forEach((b) => b.addEventListener('click', () => run(b.dataset.cmd)));

    let greeted = false;
    watch($('#term'), (vis) => {
      if (!vis || greeted) return;
      greeted = true;
      setTimeout(() => { run('AT'); run('ATI'); }, 350);
    }, { threshold: 0.4 });
  })();

  /* ---------- Contact: copy email, packet composer (mailto) ---------- */
  const copyBtn = $('#copyEmail');
  if (copyBtn) {
    copyBtn.addEventListener('click', async () => {
      let ok = false;
      try { await navigator.clipboard.writeText(EMAIL); ok = true; } catch (e) {
        const ta = d.createElement('textarea');
        ta.value = EMAIL; ta.setAttribute('readonly', ''); ta.className = 'sr-only';
        d.body.appendChild(ta); ta.select();
        try { ok = d.execCommand('copy'); } catch (err) { ok = false; }
        ta.remove();
      }
      if (!ok) { window.location.href = `mailto:${EMAIL}`; return; }
      copyBtn.classList.add('copied');
      copyBtn.setAttribute('aria-label', 'Email address copied');
      setTimeout(() => { copyBtn.classList.remove('copied'); copyBtn.setAttribute('aria-label', 'Copy email address'); }, 2000);
    });
  }

  const txForm = $('#txForm');
  if (txForm) {
    const status = $('#txStatus'), fill = $('#txFill');
    const fields = { name: $('#txName'), email: $('#txEmail'), message: $('#txMsg') };
    const say = (msg, err) => { status.textContent = msg; status.classList.toggle('err', !!err); };
    Object.values(fields).forEach((f) => f.addEventListener('input', () => f.removeAttribute('aria-invalid')));
    txForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const v = { name: fields.name.value.trim(), email: fields.email.value.trim(), message: fields.message.value.trim() };
      const bad = [];
      if (!v.name) bad.push('name');
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.email)) bad.push('email');
      if (!v.message) bad.push('message');
      Object.entries(fields).forEach(([k, f]) => { if (bad.includes(k)) f.setAttribute('aria-invalid', 'true'); });
      if (bad.length) {
        say(`ERROR · check the ${bad.join(', ')} field${bad.length > 1 ? 's' : ''}.`, true);
        fields[bad[0]].focus();
        return;
      }
      const subject = `Hello from ${v.name}`;
      const body = `${v.message}\n\n${v.name}\n${v.email}`;
      const href = `mailto:${EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
      say('Transmitting… ');
      fill.classList.remove('go');
      void fill.offsetWidth;
      fill.classList.add('go');
      setTimeout(() => {
        say('ACK 2.04 · opening your email app with the message ready to send.');
        window.location.href = href;
        setTimeout(() => fill.classList.remove('go'), 1500);
      }, reduced() ? 0 : 950);
    });
  }

  /* ---------- Footer uptime ---------- */
  const up = $('#uptime');
  if (up) {
    const t0 = Date.now();
    setInterval(() => {
      const s = Math.floor((Date.now() - t0) / 1000);
      up.textContent = `${pad2(Math.floor(s / 3600))}:${pad2(Math.floor((s % 3600) / 60))}:${pad2(s % 60)}`;
    }, 1000);
  }
})();
