/* =====================================================================
   SCC: THE SECRET ROOM — ESCAPE THE UNKNOWN
   First-person 3D escape-room adventure (Three.js r128)
   ===================================================================== */
(function () {
  'use strict';

  const $ = (id) => document.getElementById(id);

  /* ------------------------------------------------------------------
     CONSTANTS & DATA
  ------------------------------------------------------------------ */
  const SAVE_KEY = 'scc_secret_room_save_v1';
  const RW = 10;          // room width (x)
  const RD = 10;          // room depth (z)
  const WH = 3.2;         // wall height
  const WT = 0.3;         // wall thickness
  const EYE = 1.65;
  const RADIUS = 0.3;
  const COL = { purple: 0x6b0acb, magenta: 0xd517db, blue: 0x0310ff, black: 0x000000, white: 0xffffff };
  const CODE = '7319';
  const SWITCH_ORDER = ['blue', 'magenta', 'purple', 'white'];

  const LEVELS = [
    { tag: 'LEVEL 1', name: 'THE UNKNOWN ROOM' },
    { tag: 'LEVEL 2', name: 'THE RESEARCH OFFICE' },
    { tag: 'LEVEL 3', name: 'THE EXPERIMENT LAB' },
    { tag: 'LEVEL 4', name: 'THE SECRET ARCHIVE' },
    { tag: 'FINAL LEVEL', name: 'THE CONTROL ROOM' }
  ];

  const ICONS = {
    key: '<svg viewBox="0 0 64 64"><circle cx="19" cy="32" r="10" fill="none" stroke="#ffd36b" stroke-width="5"/><path d="M29 32h29M50 32v11M41 32v8" stroke="#ffd36b" stroke-width="5" stroke-linecap="round" fill="none"/></svg>',
    card: '<svg viewBox="0 0 64 64"><rect x="5" y="14" width="54" height="36" rx="5" fill="#6b0acb" stroke="#d517db" stroke-width="3"/><rect x="11" y="22" width="14" height="11" rx="2" fill="#ffd36b"/><rect x="11" y="39" width="32" height="4" fill="#fff"/><circle cx="49" cy="25" r="5" fill="#0310ff"/></svg>',
    core: '<svg viewBox="0 0 64 64"><circle cx="32" cy="32" r="22" fill="none" stroke="#0310ff" stroke-width="4"/><circle cx="32" cy="32" r="13" fill="#d517db"/><circle cx="32" cy="32" r="6" fill="#fff"/><path d="M32 4v10M32 50v10M4 32h10M50 32h10" stroke="#6b0acb" stroke-width="4"/></svg>',
    drive: '<svg viewBox="0 0 64 64"><rect x="19" y="6" width="26" height="40" rx="5" fill="#0310ff" stroke="#fff" stroke-width="2"/><rect x="25" y="46" width="14" height="12" fill="#cfcfe8"/><rect x="25" y="14" width="14" height="8" fill="#d517db"/><rect x="28" y="49" width="3" height="6" fill="#555"/><rect x="34" y="49" width="3" height="6" fill="#555"/></svg>',
    doc: '<svg viewBox="0 0 64 64"><path d="M14 6h28l10 10v42H14z" fill="#efe8d6" stroke="#6b0acb" stroke-width="3"/><path d="M42 6v10h10" fill="none" stroke="#6b0acb" stroke-width="3"/><path d="M21 28h22M21 36h22M21 44h14" stroke="#6b0acb" stroke-width="3"/></svg>'
  };

  const ITEMS = {
    letter: {
      name: 'Secret Letter', icon: 'doc', doc: true, digit: 0, readText: 'read the message',
      desc: 'A hand-written letter signed by Dr. Veyron.',
      title: 'SECRET LETTER',
      text: 'To whoever wakes up in this room,\n\n' +
        'If you can read this, the Central System chose you.\n' +
        'I hid the key to the first door inside the desk drawer. Open it.\n\n' +
        'I split the SCC archive code between the rooms so nobody could find it alone.\n' +
        'The FIRST digit is  7.\n\n' +
        'Trust the system. Restore it.\n\n— Dr. A. Veyron'
    },
    key: {
      name: 'Small Brass Key', icon: 'key',
      desc: 'A small brass key. It looks like it fits the door of this room.'
    },
    memo: {
      name: 'Research Memo', icon: 'doc', doc: true, readText: 'read the document',
      desc: 'An internal memo about the laboratory power grid.',
      title: 'SCC RESEARCH MEMO #114',
      text: 'The Experiment Lab runs on a four-colour switch panel.\n\n' +
        'The grid only accepts ONE sequence. A wrong sequence causes a power surge and resets everything.\n\n' +
        'The correct sequence is printed on the LAB PROTOCOL sheet pinned on the wall of the lab.\n\n' +
        'The energy core is stored in the containment chamber. Do not leave it unattended.'
    },
    card: {
      name: 'Access Card', icon: 'card',
      desc: 'An SCC security access card. It should open the electronic door of the office.'
    },
    labnote: {
      name: 'Lab Protocol', icon: 'doc', doc: true, digit: 2, readText: 'read the protocol',
      desc: 'The lab power-up protocol sheet.',
      title: 'LAB PROTOCOL 7-B — POWER-UP',
      text: 'POWER-UP SEQUENCE (press in this order):\n\n' +
        '   1.  BLUE\n   2.  MAGENTA\n   3.  PURPLE\n   4.  WHITE\n\n' +
        'Once the grid is stable the containment chamber opens. Remove the ENERGY CORE.\n' +
        'The lab exit releases only when the core has been removed.\n\n' +
        'Archive code reminder: the THIRD digit is  1.'
    },
    core: {
      name: 'Energy Core', icon: 'core',
      desc: 'A humming SCC energy core. It powers the reactor socket in the Control Room.'
    },
    hidden: {
      name: 'Hidden File', icon: 'doc', doc: true, digit: 3, readText: 'read the hidden document',
      desc: 'A document that was hidden behind a loose wall panel.',
      title: 'HIDDEN FILE — EYES ONLY',
      text: 'If you found this behind the panel, you are close.\n\n' +
        'The FOURTH digit of the archive code is  9.\n\n' +
        'Combine the four digits you found in the four rooms and enter them on the archive terminal.\n' +
        'The vault holds the memory of the Central System.'
    },
    truth: {
      name: 'Classified Report', icon: 'doc', doc: true, readText: 'read the report',
      desc: 'Project ORIGIN — the truth about the SCC facility.',
      title: 'PROJECT ORIGIN — CLASSIFIED',
      text: 'SCC was never abandoned. The facility was sealed on purpose.\n\n' +
        'During the final experiment the Central System detected an unstable energy loop. To stop it spreading, the system locked every room and hid its own core and memory.\n\n' +
        'The ENERGY CORE stabilises the reactor.\nThe DATA DRIVE holds the memory of the system.\n\n' +
        'Place both in the CONTROL ROOM and restore the Central System. Only then will the facility open again.\n\n' +
        'You woke up in Room 0 because the system selected you to finish what the researchers could not.'
    },
    drive: {
      name: 'Data Drive', icon: 'drive',
      desc: 'The memory drive of the Central System. It belongs in the data station of the Control Room.'
    }
  };

  const TERMS = {
    pc1: {
      title: 'SCC INTERNAL MAIL — 1 MESSAGE', digit: 1,
      text: 'FROM:     A. Veyron\nTO:       Facility Security\nSUBJECT:  Drawer lock changed\n\n' +
        'I changed the lock code of the file cabinet drawer (right wall of this office) to:\n\n' +
        '        4 1 7 2\n\n' +
        'The SCC access card is inside. Nobody else should open it.\n\n' +
        'Archive code: the SECOND digit is  3.\nThe rest is hidden across the facility.'
    },
    pc2: {
      title: 'SCC SYSTEM LOG',
      text: '[ERR ] CENTRAL SYSTEM .......... OFFLINE\n[ERR ] LAB POWER GRID ........... SEQUENCE LOCK\n' +
        '[INFO] ENERGY CORE .............. IN LAB CHAMBER\n[INFO] DATA DRIVE ............... IN ARCHIVE VAULT\n' +
        '[WARN] ARCHIVE VAULT ............ 4-DIGIT CODE\n[INFO] CONTROL ROOM .............. NEEDS CORE + DRIVE\n\n> Read the memo on the desk for the lab procedure.'
    }
  };

  /* ------------------------------------------------------------------
     GAME STATE
  ------------------------------------------------------------------ */
  function newState() { return { v: 1, level: 0, inv: [], taken: {}, flags: {}, found: {}, time: 0 }; }

  let state = newState();
  let selected = null;
  let mode = 'menu';            // menu | playing | ui | paused | won
  let uiKind = null;            // reader | keypad | inventory
  let ending = null;
  let renderer = null, scene = null, camera = null, camLight = null, world = null, clock = null;
  let colliders = [], interactables = [], doors = [], updaters = [], roomLights = [];
  let ctrlScreens = [];
  let T = 0;
  let locked = false, dragging = false;
  let howtoReturn = 'menu';
  const keys = {};
  const player = { x: 0, z: -2, yaw: 0, pitch: 0, bob: 0 };
  let currentTarget = null;
  let lastObjective = '';
  let msgT = null, toastT = null, bannerT = null;
  let readerOnClose = null;

  /* ------------------------------------------------------------------
     SMALL HELPERS
  ------------------------------------------------------------------ */
  let seed = 7;
  function rnd() { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; }

  let actx = null;
  function sfx(f, d, type, vol) {
    try {
      if (!actx) actx = new (window.AudioContext || window.webkitAudioContext)();
      const o = actx.createOscillator(), g = actx.createGain();
      o.type = type || 'sine'; o.frequency.value = f;
      g.gain.value = vol || 0.05;
      g.gain.exponentialRampToValueAtTime(0.0001, actx.currentTime + (d || 0.15));
      o.connect(g); g.connect(actx.destination);
      o.start(); o.stop(actx.currentTime + (d || 0.15));
    } catch (e) { /* audio unavailable */ }
  }

  function msg(text, ms) {
    const el = $('msg');
    el.textContent = text;
    el.classList.add('show');
    clearTimeout(msgT);
    msgT = setTimeout(() => el.classList.remove('show'), ms || 3600);
  }
  function toast(text) {
    const el = $('toast');
    el.textContent = text;
    el.classList.remove('show');
    void el.offsetWidth;
    el.classList.add('show');
    clearTimeout(toastT);
    toastT = setTimeout(() => el.classList.remove('show'), 2700);
  }
  function banner(i) {
    const el = $('banner');
    $('bnNum').textContent = LEVELS[i].tag;
    $('bnName').textContent = LEVELS[i].name;
    el.classList.remove('show');
    void el.offsetWidth;
    el.classList.add('show');
  }
  function flash(red) {
    const f = $('flash');
    f.classList.toggle('white', !red);
    f.classList.add('on');
    setTimeout(() => f.classList.remove('on'), 90);
  }
  function fmtTime(s) {
    s = Math.floor(s);
    const m = Math.floor(s / 60), r = s % 60;
    return (m < 10 ? '0' : '') + m + ':' + (r < 10 ? '0' : '') + r;
  }

  /* ------------------------------------------------------------------
     SAVE / LOAD
  ------------------------------------------------------------------ */
  function saveGame() {
    try { localStorage.setItem(SAVE_KEY, JSON.stringify(state)); } catch (e) { /* ignore */ }
  }
  function loadSave() {
    try {
      const r = localStorage.getItem(SAVE_KEY);
      if (!r) return null;
      const o = JSON.parse(r);
      if (!o || o.v !== 1 || !o.flags || o.flags.restored) return null;
      const s = newState();
      s.level = Math.max(0, Math.min(4, o.level | 0));
      s.inv = Array.isArray(o.inv) ? o.inv.filter((id) => ITEMS[id]) : [];
      s.taken = o.taken || {};
      s.flags = o.flags || {};
      s.found = o.found || {};
      s.time = +o.time || 0;
      return s;
    } catch (e) { return null; }
  }
  function clearSave() { try { localStorage.removeItem(SAVE_KEY); } catch (e) { /* ignore */ } }

  /* ------------------------------------------------------------------
     THREE.JS SET-UP
  ------------------------------------------------------------------ */
  function init3D() {
    if (renderer) return;
    renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.outputEncoding = THREE.sRGBEncoding;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.25;
    $('stage').appendChild(renderer.domElement);

    scene = new THREE.Scene();
    scene.background = new THREE.Color(0x05030d);
    scene.fog = new THREE.FogExp2(0x08041c, 0.04);

    camera = new THREE.PerspectiveCamera(72, window.innerWidth / window.innerHeight, 0.05, 70);
    camera.rotation.order = 'YXZ';
    scene.add(camera);
    camLight = new THREE.PointLight(0xe0d4ff, 0.6, 7, 1.5);
    camera.add(camLight);

    scene.add(new THREE.AmbientLight(0x7a68c0, 0.75));
    scene.add(new THREE.HemisphereLight(0xa595ff, 0x1a1030, 0.5));

    clock = new THREE.Clock();
    window.addEventListener('resize', () => {
      renderer.setSize(window.innerWidth, window.innerHeight);
      camera.aspect = window.innerWidth / window.innerHeight;
      camera.updateProjectionMatrix();
    });
    requestAnimationFrame(frame);
  }

  /* ---- textures ---- */
  function canvasTex(w, h, draw) {
    const c = document.createElement('canvas');
    c.width = w; c.height = h;
    const g = c.getContext('2d');
    draw(g, w, h);
    const t = new THREE.CanvasTexture(c);
    t.encoding = THREE.sRGBEncoding;
    t.anisotropy = 4;
    return t;
  }
  const TEX = {};
  function makeBaseTextures() {
    TEX.floor = canvasTex(256, 256, (g, w, h) => {
      g.fillStyle = '#1b1636'; g.fillRect(0, 0, w, h);
      for (let i = 0; i < 900; i++) { g.fillStyle = 'rgba(255,255,255,' + (Math.random() * 0.05) + ')'; g.fillRect(Math.random() * w, Math.random() * h, 2, 2); }
      g.strokeStyle = 'rgba(160,120,255,0.35)'; g.lineWidth = 3; g.strokeRect(1, 1, w - 2, h - 2);
      g.strokeStyle = 'rgba(160,120,255,0.12)'; g.lineWidth = 1;
      g.beginPath(); g.moveTo(w / 2, 0); g.lineTo(w / 2, h); g.moveTo(0, h / 2); g.lineTo(w, h / 2); g.stroke();
    });
    TEX.floor.wrapS = TEX.floor.wrapT = THREE.RepeatWrapping;
    TEX.wall = canvasTex(256, 256, (g, w, h) => {
      const gr = g.createLinearGradient(0, 0, 0, h);
      gr.addColorStop(0, '#26204e'); gr.addColorStop(1, '#171236');
      g.fillStyle = gr; g.fillRect(0, 0, w, h);
      for (let i = 0; i < 700; i++) { g.fillStyle = 'rgba(255,255,255,' + (Math.random() * 0.04) + ')'; g.fillRect(Math.random() * w, Math.random() * h, 2, 2); }
      g.strokeStyle = 'rgba(190,150,255,0.22)'; g.lineWidth = 2;
      g.beginPath(); g.moveTo(0, 0); g.lineTo(0, h); g.moveTo(w / 2, 0); g.lineTo(w / 2, h); g.stroke();
      g.beginPath(); g.moveTo(0, h * 0.7); g.lineTo(w, h * 0.7); g.stroke();
      g.fillStyle = 'rgba(0,0,0,0.25)'; g.fillRect(0, h * 0.7, w, h * 0.3);
    });
    TEX.wall.wrapS = TEX.wall.wrapT = THREE.RepeatWrapping;
    TEX.ceil = canvasTex(128, 128, (g, w, h) => {
      g.fillStyle = '#0f0b24'; g.fillRect(0, 0, w, h);
      g.strokeStyle = 'rgba(140,100,230,0.25)'; g.lineWidth = 2; g.strokeRect(0, 0, w, h);
    });
    TEX.ceil.wrapS = TEX.ceil.wrapT = THREE.RepeatWrapping;
  }
  function texRep(base, rx, ry) {
    const t = base.clone();
    t.needsUpdate = true;
    t.repeat.set(rx, ry);
    return t;
  }
  function labelTex(lines, w, h, opt) {
    opt = opt || {};
    return canvasTex(w, h, (g) => {
      const gr = g.createLinearGradient(0, 0, w, h);
      gr.addColorStop(0, opt.bg1 || '#14092e'); gr.addColorStop(1, opt.bg2 || '#2a0a5e');
      g.fillStyle = gr; g.fillRect(0, 0, w, h);
      const lw = Math.max(3, w / 120);
      g.strokeStyle = opt.border || '#d517db'; g.lineWidth = lw;
      g.strokeRect(lw, lw, w - 2 * lw, h - 2 * lw);
      g.fillStyle = opt.color || '#ffffff';
      g.textAlign = 'center'; g.textBaseline = 'middle';
      const n = lines.length;
      const fs = opt.size || Math.min(h / (n + 1.2), w / 9);
      g.font = (opt.font || '800') + ' ' + fs + 'px ' + (opt.family || 'Montserrat, Arial, sans-serif');
      lines.forEach((t, i) => g.fillText(t, w / 2, (h * (i + 1)) / (n + 1)));
    });
  }
  function paperTex() {
    return canvasTex(256, 180, (g, w, h) => {
      g.fillStyle = '#efe8d6'; g.fillRect(0, 0, w, h);
      g.fillStyle = '#6b0acb'; g.fillRect(14, 14, 44, 10);
      g.fillStyle = 'rgba(35,26,60,0.55)';
      for (let y = 40; y < h - 14; y += 14) g.fillRect(14, y, w - 28 - ((y * 7) % 60), 3);
    });
  }
  function logoTex() {
    return canvasTex(256, 256, (g, w, h) => {
      g.fillStyle = 'rgba(0,0,0,0)'; g.clearRect(0, 0, w, h);
      g.translate(w / 2, h / 2);
      g.beginPath();
      for (let i = 0; i < 6; i++) { const a = Math.PI / 3 * i - Math.PI / 2; g.lineTo(Math.cos(a) * 100, Math.sin(a) * 100); }
      g.closePath();
      const gr = g.createLinearGradient(-100, -100, 100, 100);
      gr.addColorStop(0, '#0310ff'); gr.addColorStop(1, '#d517db');
      g.fillStyle = gr; g.fill();
      g.lineWidth = 6; g.strokeStyle = '#fff'; g.stroke();
      g.fillStyle = '#fff'; g.font = '900 64px Montserrat, Arial, sans-serif';
      g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('SCC', 0, 4);
    });
  }

  /* ---- mesh helpers ---- */
  function M(color, o) {
    o = o || {};
    const p = {
      color: color, roughness: o.r !== undefined ? o.r : 0.6, metalness: o.m || 0,
      emissive: o.e || 0x000000, emissiveIntensity: o.ei !== undefined ? o.ei : 1
    };
    if (o.t) { p.transparent = true; p.opacity = o.o !== undefined ? o.o : 0.5; }
    return new THREE.MeshStandardMaterial(p);
  }
  function B(color) { return new THREE.MeshBasicMaterial({ color: color }); }
  function box(parent, w, h, d, x, y, z, mat) {
    const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
    m.position.set(x, y, z);
    parent.add(m);
    return m;
  }
  function hitbox(parent, w, h, d, x, y, z) {
    const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), new THREE.MeshBasicMaterial({ visible: false }));
    m.position.set(x, y, z);
    parent.add(m);
    return m;
  }
  function addCol(cx, cz, w, d) {
    const c = { minX: cx - w / 2, maxX: cx + w / 2, minZ: cz - d / 2, maxZ: cz + d / 2, active: true };
    colliders.push(c);
    return c;
  }
  function addInter(group, def) {
    def.group = group;
    group.traverse((o) => { if (o.isMesh) o.userData.inter = def; });
    interactables.push(def);
    return def;
  }
  function removeInter(it) {
    it.dead = true;
    if (it.group && it.group.parent) it.group.parent.remove(it.group);
  }
  function vis(o) {
    while (o) { if (o.visible === false) return false; o = o.parent; }
    return true;
  }

  /* ------------------------------------------------------------------
     INVENTORY LOGIC
  ------------------------------------------------------------------ */
  function hasItem(id) { return state.inv.indexOf(id) >= 0; }
  function giveItem(id) {
    if (!hasItem(id)) state.inv.push(id);
    state.taken[id] = true;
    if (!ITEMS[id].doc) selected = id;
    toast('COLLECTED: ' + ITEMS[id].name.toUpperCase());
    sfx(660, 0.14, 'sine');
    refreshInventory();
    saveGame();
  }
  function removeItem(id) {
    state.inv = state.inv.filter((x) => x !== id);
    if (selected === id) selected = null;
    refreshInventory();
  }
  function selectItem(id) {
    if (!hasItem(id)) return;
    selected = id;
    refreshInventory();
    sfx(520, 0.07, 'triangle');
  }
  function learnDigit(i) {
    if (!state.found['d' + i]) {
      state.found['d' + i] = true;
      toast('NOTE ADDED — ARCHIVE CODE DIGIT ' + (i + 1) + ' = ' + CODE[i]);
      saveGame();
    }
  }
  function codeNotes() {
    const a = [];
    for (let i = 0; i < 4; i++) a.push(state.found['d' + i] ? CODE[i] : '?');
    return a;
  }

  function refreshInventory() {
    // hotbar
    const hb = $('hotbar');
    let h = '';
    state.inv.forEach((id, i) => {
      h += '<div class="slot' + (id === selected ? ' sel' : '') + '"><span class="num">' + (i + 1) + '</span>' + ICONS[ITEMS[id].icon] + '</div>';
    });
    hb.innerHTML = h;
    // inventory grid
    const grid = $('invGrid');
    if (!state.inv.length) {
      grid.innerHTML = '<div class="empty">Your inventory is empty.<br>Explore the room and collect objects with F.</div>';
    } else {
      grid.innerHTML = '';
      state.inv.forEach((id) => {
        const b = document.createElement('button');
        b.className = 'invitem' + (id === selected ? ' sel' : '');
        b.innerHTML = ICONS[ITEMS[id].icon] + '<span>' + ITEMS[id].name + '</span>';
        b.addEventListener('click', () => selectItem(id));
        grid.appendChild(b);
      });
    }
    const d = $('invDetail');
    if (selected && ITEMS[selected]) {
      const it = ITEMS[selected];
      d.innerHTML = '<b>' + it.name + '</b><br>' + it.desc +
        (it.doc ? '<br><button class="btn" id="invRead">READ</button>' : '<br><i>Selected. Close the inventory, look at the right object and press R.</i>');
      const rb = $('invRead');
      if (rb) rb.addEventListener('click', () => { readerOnClose = null; hideAllUI(); if (it.digit !== undefined) learnDigit(it.digit); openReader(it.title, it.text, 'paper'); });
    } else {
      d.innerHTML = state.inv.length ? 'Select an item to see its details.' : '';
    }
    $('invCode').textContent = codeNotes().join(' ');
  }

  /* ------------------------------------------------------------------
     UI OVERLAYS
  ------------------------------------------------------------------ */
  const UI_IDS = { reader: 'reader', keypad: 'keypad', inventory: 'inventory' };
  function hideAllUI() {
    ['reader', 'keypad', 'inventory'].forEach((k) => $(k).classList.add('hidden'));
    uiKind = null;
  }
  function showUI(kind) {
    hideAllUI();
    $(UI_IDS[kind]).classList.remove('hidden');
    uiKind = kind;
    mode = 'ui';
    clearKeys();
    if (document.exitPointerLock) { try { document.exitPointerLock(); } catch (e) { /* ignore */ } }
  }
  function closeUI() {
    const cb = readerOnClose;
    readerOnClose = null;
    hideAllUI();
    if (mode === 'ui') { mode = 'playing'; lockPointer(); }
    if (cb) cb();
  }
  function openReader(title, text, cls) {
    $('rdTitle').textContent = title;
    $('rdBody').textContent = text;
    $('readerCard').className = 'paper' + (cls === 'terminal' ? ' terminal' : '');
    showUI('reader');
    sfx(380, 0.1, 'triangle');
  }
  function readDoc(id) {
    const it = ITEMS[id];
    if (it.digit !== undefined) learnDigit(it.digit);
    openReader(it.title, it.text, 'paper');
  }
  function readTerm(id) {
    const t = TERMS[id];
    if (t.digit !== undefined) learnDigit(t.digit);
    openReader(t.title, t.text, 'terminal');
  }
  function toggleInventory() {
    if (uiKind === 'inventory') { closeUI(); return; }
    if (mode !== 'playing') return;
    refreshInventory();
    showUI('inventory');
  }

  /* ---- keypad ---- */
  let keypadCfg = null, keypadVal = '', keypadBusy = false;
  function buildKeypadButtons() {
    const wrap = $('kpKeys');
    wrap.innerHTML = '';
    ['1', '2', '3', '4', '5', '6', '7', '8', '9', 'C', '0', 'OK'].forEach((k) => {
      const b = document.createElement('button');
      b.textContent = k;
      if (k === 'C' || k === 'OK') b.className = 'act';
      b.addEventListener('click', () => keypadPress(k));
      wrap.appendChild(b);
    });
  }
  function renderKeypad() {
    let s = '';
    for (let i = 0; i < 4; i++) s += (i < keypadVal.length ? keypadVal[i] : '–') + ' ';
    $('kpDisplay').textContent = s.trim();
  }
  function openKeypad(cfg) {
    keypadCfg = cfg; keypadVal = ''; keypadBusy = false;
    $('kpTitle').textContent = cfg.title;
    $('kpHint').textContent = cfg.hint || '';
    $('kpStatus').textContent = '';
    $('kpDisplay').className = '';
    renderKeypad();
    showUI('keypad');
  }
  function keypadPress(k) {
    if (keypadBusy) return;
    sfx(700, 0.05, 'square', 0.03);
    if (k === 'C') keypadVal = '';
    else if (k === '<') keypadVal = keypadVal.slice(0, -1);
    else if (k === 'OK') { submitKeypad(); return; }
    else if (keypadVal.length < 4) keypadVal += k;
    $('kpDisplay').className = '';
    $('kpStatus').textContent = '';
    renderKeypad();
  }
  function submitKeypad() {
    if (keypadVal.length < 4) { $('kpStatus').textContent = 'ENTER 4 DIGITS'; return; }
    if (keypadVal === keypadCfg.code) {
      keypadBusy = true;
      const cfg = keypadCfg;
      $('kpDisplay').className = 'ok';
      $('kpStatus').textContent = 'ACCESS GRANTED';
      sfx(880, 0.3, 'sine', 0.06);
      setTimeout(() => { keypadBusy = false; closeUI(); cfg.onSuccess(); }, 700);
    } else {
      $('kpDisplay').className = 'bad';
      $('kpStatus').textContent = 'ACCESS DENIED';
      sfx(140, 0.35, 'sawtooth', 0.05);
      keypadVal = '';
      setTimeout(() => { renderKeypad(); }, 450);
    }
  }

  /* ------------------------------------------------------------------
     DOORS
  ------------------------------------------------------------------ */
  function openDoor(d, silent) {
    const door = doors[d];
    state.flags['door' + d] = true;
    if (!door) return;
    door.open = true;
    door.col.active = false;
    door.opening = true;
    door.lightMat.color.set(0x31ff7a);
    if (!silent) { toast('DOOR UNLOCKED'); sfx(300, 0.5, 'sawtooth', 0.04); }
    saveGame();
  }

  const DOOR_DEFS = [
    { need: 'key', locked: 'This door is locked. It needs a small key — select it in your inventory (I) and press R.' },
    { need: 'card', locked: 'Electronic lock. It needs an SCC access card — select it in your inventory (I) and press R.' },
    { need: null, locked: 'The lab exit is sealed. It needs the lab power restored and the energy core removed from its chamber.' },
    { need: null, locked: 'Sealed by a 4-digit code lock. Use the archive terminal.' }
  ];

  function createDoor(d) {
    const z = -(d + 1) * RD;
    const g = new THREE.Group();
    g.position.set(0, 0, z);
    world.add(g);
    const open = !!state.flags['door' + d];
    const slab = new THREE.Group();
    g.add(slab);
    box(slab, 2, 2.3, 0.14, 0, 1.15, 0, M(0x2b2050, { r: 0.35, m: 0.7 }));
    box(slab, 1.7, 0.08, 0.16, 0, 1.6, 0, B(COL.purple));
    box(slab, 1.7, 0.04, 0.16, 0, 0.5, 0, B(COL.magenta));
    box(slab, 0.1, 0.5, 0.2, 0.75, 1.1, 0, M(0xb7a8ee, { m: 0.9, r: 0.25 }));
    box(g, 0.12, 2.3, 0.4, -1.06, 1.15, 0, M(0x3a2a70, { m: 0.6, r: 0.4 }));
    box(g, 0.12, 2.3, 0.4, 1.06, 1.15, 0, M(0x3a2a70, { m: 0.6, r: 0.4 }));
    const lightMat = B(open ? 0x31ff7a : 0xff2244);
    box(g, 0.14, 0.22, 0.06, 1.35, 1.35, 0.18, lightMat);
    box(g, 0.14, 0.22, 0.06, 1.35, 1.35, -0.18, lightMat);
    const col = addCol(0, z, 2, 0.4);
    col.active = !open;
    const door = { d: d, g: g, slab: slab, lightMat: lightMat, col: col, open: open, opening: false };
    if (open) slab.visible = false;
    doors[d] = door;

    const def = DOOR_DEFS[d];
    const inter = {
      name: 'door' + d,
      e: () => door.open ? null : { text: 'inspect the door', fn: () => msg(def.locked) },
      use: {}
    };
    if (def.need === 'key') inter.use.key = { text: 'unlock the door with the key', fn: () => { removeItem('key'); openDoor(d); msg('Click! The key turns and the door unlocks.'); } };
    if (def.need === 'card') inter.use.card = { text: 'swipe the access card', fn: () => { removeItem('card'); openDoor(d); msg('ACCESS GRANTED. The door slides open.'); } };
    addInter(g, inter);

    updaters.push((dt) => {
      if (door.opening) {
        slab.position.y += dt * 1.7;
        if (slab.position.y > 2.4) { slab.visible = false; door.opening = false; }
      }
    });
  }

  /* ------------------------------------------------------------------
     ROOM SHELL
  ------------------------------------------------------------------ */
  const ROOM_TINT = [0xaeb6ff, 0xdccdff, 0xb4e4ff, 0xe6c4ff, 0xc2b8ff];
  const ROOM_LIGHT = [[0xbfc8ff, 1.0], [0xe9dcff, 1.25], [0xff9cf2, 1.25], [0xc29aff, 1.25], [0x8f9bff, 1.35]];

  function wallBox(cx, cz, w, d, tint) {
    const L = Math.max(w, d);
    const mat = new THREE.MeshStandardMaterial({ map: texRep(TEX.wall, L / 2.2, 1.3), color: tint, roughness: 0.7, metalness: 0.1 });
    box(world, w, WH, d, cx, WH / 2, cz, mat);
    addCol(cx, cz, w, d);
  }

  function buildShell(i) {
    const z0 = -i * RD, z1 = -(i + 1) * RD, cz = (z0 + z1) / 2;
    const tint = ROOM_TINT[i];
    const fl = new THREE.Mesh(new THREE.PlaneGeometry(RW, RD), new THREE.MeshStandardMaterial({ map: texRep(TEX.floor, 5, 5), roughness: 0.4, metalness: 0.3 }));
    fl.rotation.x = -Math.PI / 2; fl.position.set(0, 0, cz); world.add(fl);
    const ce = new THREE.Mesh(new THREE.PlaneGeometry(RW, RD), new THREE.MeshStandardMaterial({ map: texRep(TEX.ceil, 5, 5), roughness: 0.8 }));
    ce.rotation.x = Math.PI / 2; ce.position.set(0, WH, cz); world.add(ce);

    wallBox(-5, cz, WT, RD, tint);
    wallBox(5, cz, WT, RD, tint);
    if (i === 0) wallBox(0, 0, RW + WT, WT, tint);
    if (i < 4) {
      wallBox(-3.075, z1, 4.15, WT, tint);
      wallBox(3.075, z1, 4.15, WT, tint);
      box(world, 2, WH - 2.3, WT, 0, 2.3 + (WH - 2.3) / 2, z1, new THREE.MeshStandardMaterial({ map: texRep(TEX.wall, 1, 0.5), color: tint }));
      createDoor(i);
      const sign = new THREE.Mesh(new THREE.PlaneGeometry(1.8, 0.5), new THREE.MeshBasicMaterial({ map: labelTex([LEVELS[i].tag + ' · EXIT'], 512, 142, { size: 40 }) }));
      sign.position.set(0, 2.75, z1 + WT / 2 + 0.01);
      world.add(sign);
    } else {
      wallBox(0, z1, RW + WT, WT, tint);
    }

    // trims + ceiling lights
    [-4.82, 4.82].forEach((x) => box(world, 0.03, 0.06, RD - 0.3, x, 0.08, cz, B(COL.purple)));
    [-2.2, 2.2].forEach((x) => box(world, 0.3, 0.05, 5.5, x, WH - 0.03, cz, B(ROOM_LIGHT[i][0])));
    const L = new THREE.PointLight(ROOM_LIGHT[i][0], ROOM_LIGHT[i][1], 17, 1.4);
    L.position.set(0, WH - 0.5, cz);
    world.add(L);
    roomLights[i] = { light: L, base: ROOM_LIGHT[i][1] };

    // room title plate on the entry side (above the previous door, seen when turning around)
    const plate = new THREE.Mesh(new THREE.PlaneGeometry(1.5, 0.4), new THREE.MeshBasicMaterial({ map: labelTex([LEVELS[i].name], 512, 136, { size: 34 }) }));
    plate.position.set(2.8, 2.5, z0 - WT / 2 - 0.02);
    plate.rotation.y = Math.PI;
    if (i > 0) world.add(plate);
  }

  /* ------------------------------------------------------------------
     FURNITURE BUILDERS
  ------------------------------------------------------------------ */
  const BOOKC = [0x3b2c7a, 0x6b0acb, 0x2a3aa8, 0x8a1d9a, 0x4a4a6a, 0x1f1b4a];

  function makeShelf(x, z, s, len) {
    const g = new THREE.Group();
    g.position.set(x, 0, z);
    world.add(g);
    const metal = M(0x302860, { m: 0.6, r: 0.4 });
    [-len / 2 + 0.03, len / 2 - 0.03].forEach((zz) => box(g, 0.45, 2.2, 0.06, 0, 1.1, zz, metal));
    box(g, 0.04, 2.2, len, -s * 0.2, 1.1, 0, metal);
    for (let k = 0; k < 5; k++) {
      const y = 0.08 + k * 0.52;
      box(g, 0.45, 0.04, len, 0, y, 0, metal);
      if (k < 4) {
        let zz = -len / 2 + 0.12;
        while (zz < len / 2 - 0.22) {
          const w = 0.06 + rnd() * 0.1, h = 0.28 + rnd() * 0.15;
          if (rnd() > 0.2) box(g, 0.26, h, w, 0, y + 0.02 + h / 2, zz + w / 2, M(BOOKC[Math.floor(rnd() * BOOKC.length)], { r: 0.8 }));
          zz += w + 0.02;
        }
      }
    }
    addCol(x, z, 0.5, len);
    return g;
  }

  function makeCrate(x, z, sz, rot) {
    const g = new THREE.Group();
    g.position.set(x, 0, z); g.rotation.y = rot || 0; world.add(g);
    box(g, sz, sz, sz, 0, sz / 2, 0, M(0x3d3466, { r: 0.7, m: 0.2 }));
    box(g, sz + 0.02, 0.06, sz + 0.02, 0, sz * 0.8, 0, B(COL.purple));
    box(g, sz + 0.02, 0.06, sz + 0.02, 0, sz * 0.2, 0, B(COL.purple));
    addCol(x, z, sz * 1.15, sz * 1.15);
  }

  function makeChair(x, z, rot) {
    const g = new THREE.Group();
    g.position.set(x, 0, z); g.rotation.y = rot || 0; world.add(g);
    const m = M(0x2c2150, { r: 0.6 }), mt = M(0x7a7a9a, { m: 0.9, r: 0.3 });
    box(g, 0.46, 0.07, 0.46, 0, 0.5, 0, m);
    box(g, 0.46, 0.5, 0.06, 0, 0.8, -0.2, m);
    box(g, 0.06, 0.48, 0.06, 0, 0.25, 0, mt);
    box(g, 0.44, 0.04, 0.44, 0, 0.03, 0, mt);
    addCol(x, z, 0.5, 0.5);
  }

  function makePoster(x, y, z, rotY, w, h, tex) {
    const p = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: tex, transparent: true }));
    p.position.set(x, y, z); p.rotation.y = rotY; world.add(p);
  }

  // Paper object (letter, memo, note). mount: 'desk' | 'wallL' | 'wallR'
  function makePaper(parentX, parentY, parentZ, mount, docId, rotY) {
    const g = new THREE.Group();
    g.position.set(parentX, parentY, parentZ);
    world.add(g);
    const pl = new THREE.Mesh(new THREE.PlaneGeometry(0.32, 0.23), new THREE.MeshStandardMaterial({ map: paperTex(), roughness: 0.9, emissive: 0x2a2418, emissiveIntensity: 0.6 }));
    if (mount === 'desk') { pl.rotation.x = -Math.PI / 2; pl.rotation.z = rotY || 0; hitbox(g, 0.45, 0.1, 0.35, 0, 0.04, 0); }
    else if (mount === 'wallL') { pl.rotation.y = Math.PI / 2; hitbox(g, 0.1, 0.4, 0.5, 0.04, 0, 0); }
    else { pl.rotation.y = -Math.PI / 2; hitbox(g, 0.1, 0.4, 0.5, -0.04, 0, 0); }
    g.add(pl);
    const it = ITEMS[docId];
    const inter = {
      name: docId,
      e: () => ({ text: it.readText, fn: () => readDoc(docId) }),
      f: () => ({ text: 'collect the ' + it.name.toLowerCase(), fn: () => { giveItem(docId); removeInter(inter); } })
    };
    addInter(g, inter);
    return inter;
  }

  function makeKeyMesh() {
    const g = new THREE.Group();
    const gold = M(0xffcc55, { m: 0.9, r: 0.25, e: 0x553300, ei: 0.6 });
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.035, 0.01, 8, 16), gold);
    ring.rotation.x = Math.PI / 2; ring.position.x = -0.06; g.add(ring);
    box(g, 0.12, 0.015, 0.015, 0.02, 0, 0, gold);
    box(g, 0.015, 0.015, 0.04, 0.07, 0, 0.015, gold);
    box(g, 0.015, 0.015, 0.03, 0.045, 0, 0.012, gold);
    g.rotation.y = 0.6;
    hitbox(g, 0.3, 0.12, 0.2, 0, 0.03, 0);
    return g;
  }
  function makeCardMesh() {
    const g = new THREE.Group();
    const tex = canvasTex(256, 160, (c, w, h) => {
      const gr = c.createLinearGradient(0, 0, w, h);
      gr.addColorStop(0, '#6b0acb'); gr.addColorStop(1, '#d517db');
      c.fillStyle = gr; c.fillRect(0, 0, w, h);
      c.fillStyle = '#ffd36b'; c.fillRect(20, 40, 50, 40);
      c.fillStyle = '#fff'; c.font = '900 34px Montserrat, Arial'; c.textAlign = 'right'; c.fillText('SCC', w - 20, 50);
      c.font = '700 14px Montserrat, Arial'; c.fillText('ACCESS CARD', w - 20, 76);
      c.fillStyle = 'rgba(255,255,255,.8)'; c.fillRect(20, 120, w - 40, 8);
    });
    const m = new THREE.Mesh(new THREE.BoxGeometry(0.17, 0.012, 0.11), [M(0x222222), M(0x222222), new THREE.MeshBasicMaterial({ map: tex }), M(0x222222), M(0x222222), M(0x222222)]);
    g.add(m);
    g.rotation.y = -0.4;
    hitbox(g, 0.3, 0.1, 0.22, 0, 0.03, 0);
    return g;
  }

  // Desk with a drawer sliding out on side s (+1: desk on left wall facing +x, -1: right wall).
  function makeDrawerDesk(c) {
    const s = c.s;
    const g = new THREE.Group();
    g.position.set(c.x, 0, c.z);
    world.add(g);
    const wood = M(0x45366a, { r: 0.55, m: 0.15 }), dark = M(0x251c40, { r: 0.5, m: 0.3 });
    box(g, 1.0, 0.06, 2.0, 0, 0.78, 0, wood);
    box(g, 0.9, 0.75, 0.05, 0, 0.375, 0.975, dark);
    box(g, 0.9, 0.75, 0.05, 0, 0.375, -0.975, dark);
    box(g, 0.05, 0.75, 1.9, -s * 0.45, 0.375, 0, dark);
    box(g, 0.03, 0.02, 2.0, s * 0.5, 0.76, 0, B(COL.magenta));
    addCol(c.x, c.z, 1.0, 2.0);

    const dr = new THREE.Group();
    const closedX = s * 0.15, openX = s * 0.72;
    let open = !!state.flags[c.flag];
    dr.position.set(open ? openX : closedX, 0.55, 0);
    g.add(dr);
    box(dr, 0.6, 0.2, 0.8, 0, 0, 0, M(0x31265a, { r: 0.5, m: 0.2 }));
    box(dr, 0.05, 0.24, 0.86, s * 0.325, 0, 0, M(0x6040a8, { r: 0.4, m: 0.4 }));
    box(dr, 0.04, 0.04, 0.22, s * 0.37, 0, 0, M(0xd9ccff, { m: 0.9, r: 0.2 }));
    const api = {
      openDrawer: () => { open = true; state.flags[c.flag] = true; if (itemGroup) itemGroup.visible = true; sfx(240, 0.25, 'triangle', 0.05); saveGame(); }
    };
    const drawerInter = {
      name: c.flag,
      e: () => {
        if (open) return null;
        if (c.keypad) return { text: 'enter the drawer code', fn: () => openKeypad({ title: 'DRAWER LOCK', hint: 'Enter the 4-digit code', code: c.keypad, onSuccess: () => { api.openDrawer(); msg('The drawer unlocks and slides open.'); } }) };
        return { text: 'open the drawer', fn: () => { api.openDrawer(); msg('You open the drawer. Something is inside…'); } };
      }
    };
    addInter(dr, drawerInter);

    let itemGroup = null;
    if (!state.taken[c.item]) {
      itemGroup = c.item === 'key' ? makeKeyMesh() : makeCardMesh();
      itemGroup.position.set(s * 0.12, 0.125, 0);
      itemGroup.visible = open;
      dr.add(itemGroup);
      const it = ITEMS[c.item];
      const ii = {
        name: c.item,
        e: () => ({ text: 'inspect the ' + it.name.toLowerCase(), fn: () => msg(it.desc) }),
        f: () => ({ text: 'collect the ' + it.name.toLowerCase(), fn: () => { giveItem(c.item); removeInter(ii); } })
      };
      addInter(itemGroup, ii);
    }
    updaters.push((dt) => {
      const tx = open ? openX : closedX;
      dr.position.x += (tx - dr.position.x) * Math.min(1, dt * 7);
    });
    return api;
  }

  function makeScreen(w, h, lines, opt) {
    return new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: labelTex(lines, 512, Math.round(512 * h / w), opt) }));
  }

  function makeComputerDesk(x, z, termId, lines) {
    const g = new THREE.Group();
    g.position.set(x, 0, z);
    world.add(g);
    const wood = M(0x45366a, { r: 0.55, m: 0.15 }), dark = M(0x251c40, { r: 0.5, m: 0.3 });
    box(g, 2.0, 0.06, 0.9, 0, 0.78, 0, wood);
    box(g, 0.05, 0.75, 0.85, -0.95, 0.375, 0, dark);
    box(g, 0.05, 0.75, 0.85, 0.95, 0.375, 0, dark);
    box(g, 1.9, 0.5, 0.04, 0, 0.5, -0.4, dark);
    addCol(x, z, 2.0, 0.9);

    const mon = new THREE.Group();
    g.add(mon);
    const black = M(0x0b0818, { r: 0.4, m: 0.5 });
    box(mon, 0.35, 0.02, 0.2, 0, 0.82, -0.2, black);
    box(mon, 0.08, 0.25, 0.05, 0, 0.94, -0.22, black);
    box(mon, 0.86, 0.52, 0.04, 0, 1.2, -0.24, black);
    const scr = makeScreen(0.78, 0.44, lines, { bg1: '#06021a', bg2: '#1a0a4a', color: '#9dffd0', border: '#0310ff', font: '700', family: 'Courier New, monospace' });
    scr.position.set(0, 1.2, -0.215);
    mon.add(scr);
    box(mon, 0.5, 0.02, 0.16, 0, 0.82, 0.12, black);
    hitbox(mon, 0.9, 0.6, 0.2, 0, 1.15, -0.2);
    const label = termId === 'pc1' ? 'read the message' : 'inspect the computer';
    addInter(mon, { name: termId, e: () => ({ text: label, fn: () => readTerm(termId) }) });
    makeChair(x, z + 0.95, Math.PI);
    return g;
  }

  function makeLiveScreen(parent, w, h, x, y, z, rotX, draw) {
    const c = document.createElement('canvas');
    c.width = 512; c.height = Math.round(512 * h / w);
    const ctx = c.getContext('2d');
    const tex = new THREE.CanvasTexture(c);
    tex.encoding = THREE.sRGBEncoding;
    const mesh = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: tex }));
    mesh.position.set(x, y, z);
    mesh.rotation.x = rotX || 0;
    parent.add(mesh);
    const o = { redraw: () => { draw(ctx, c.width, c.height); tex.needsUpdate = true; } };
    o.redraw();
    ctrlScreens.push(o);
    return o;
  }

  /* ------------------------------------------------------------------
     ROOM 0 — THE UNKNOWN ROOM
  ------------------------------------------------------------------ */
  function buildRoom0() {
    // bed
    const bed = new THREE.Group();
    bed.position.set(3.9, 0, -8.2); world.add(bed);
    box(bed, 1.0, 0.3, 2.0, 0, 0.25, 0, M(0x2a2250, { m: 0.5, r: 0.5 }));
    box(bed, 0.9, 0.14, 1.9, 0, 0.47, 0, M(0x5a4aa0, { r: 0.95 }));
    box(bed, 0.6, 0.1, 0.35, 0, 0.58, -0.7, M(0xe8e0ff, { r: 0.95 }));
    box(bed, 1.0, 0.7, 0.06, 0, 0.55, -1.0, M(0x2a2250, { m: 0.5 }));
    addCol(3.9, -8.2, 1.0, 2.0);

    // desk + letter + drawer (key)
    makeDrawerDesk({ x: -3.9, z: -4, s: 1, flag: 'drawer0', item: 'key' });
    if (!state.taken.letter) makePaper(-3.9, 0.815, -3.3, 'desk', 'letter', 0.4);
    makeChair(-2.9, -4.4, -Math.PI / 2);

    // shelf + crates + lamp props
    makeShelf(4.4, -3.2, -1, 2.4);
    makeCrate(-4.1, -8.6, 0.8, 0.3);
    makeCrate(-3.3, -8.9, 0.6, -0.2);
    makeCrate(-4.2, -7.7, 0.5, 0.5);

    // posters
    makePoster(-4.83, 1.9, -6.5, Math.PI / 2, 0.9, 0.9, logoTex());
    makePoster(4.83, 1.9, -6.2, -Math.PI / 2, 0.9, 0.9, logoTex());
    const note = new THREE.Mesh(new THREE.PlaneGeometry(1.4, 0.5), new THREE.MeshBasicMaterial({ map: labelTex(['ROOM 0', 'UNKNOWN'], 512, 183, { size: 44 }) }));
    note.position.set(0, 2.0, -9.84); world.add(note);
  }

  /* ------------------------------------------------------------------
     ROOM 1 — THE RESEARCH OFFICE
  ------------------------------------------------------------------ */
  function buildRoom1() {
    makeComputerDesk(-2.6, -13.2, 'pc1', ['SCC MAIL', '1 NEW MESSAGE', '> PRESS E']);
    makeComputerDesk(2.4, -13.2, 'pc2', ['SYSTEM LOG', 'ERRORS: 4']);
    if (!state.taken.memo) makePaper(1.5, 0.815, -13.05, 'desk', 'memo', -0.3);

    // locked file cabinet desk with the access card
    const cab = makeDrawerDesk({ x: 3.9, z: -17.6, s: -1, flag: 'drawer1', item: 'card', keypad: '4172' });
    void cab;
    makeShelf(-4.4, -17.5, 1, 3.0);
    makeShelf(-4.4, -14.9, 1, 1.6);
    makeCrate(-3.6, -11.2, 0.7, 0.2);

    // whiteboard
    const wb = new THREE.Mesh(new THREE.PlaneGeometry(2.2, 1.2), new THREE.MeshBasicMaterial({ map: labelTex(['SCC · RESEARCH', 'PROJECT ORIGIN', 'STATUS: SEALED'], 512, 280, { bg1: '#e9e4f7', bg2: '#d8d0f0', color: '#2a0a5e', border: '#6b0acb', size: 36 }) }));
    wb.position.set(0, 1.8, -19.84); world.add(wb);
    makePoster(-4.83, 1.9, -12.5, Math.PI / 2, 0.9, 0.9, logoTex());
    makePoster(4.83, 1.9, -13, -Math.PI / 2, 0.9, 0.9, logoTex());
  }

  /* ------------------------------------------------------------------
     ROOM 2 — THE EXPERIMENT LAB
  ------------------------------------------------------------------ */
  function buildRoom2() {
    // lab table with flasks
    const tbl = new THREE.Group();
    tbl.position.set(-1.9, 0, -24.4); world.add(tbl);
    box(tbl, 2.6, 0.08, 1.0, 0, 0.9, 0, M(0x2a2a48, { m: 0.7, r: 0.3 }));
    box(tbl, 2.5, 0.8, 0.9, 0, 0.45, 0, M(0x1a1535, { m: 0.5 }));
    [[-0.9, 0xd517db], [-0.3, 0x0310ff], [0.3, 0x6b0acb], [0.9, 0x31ffe8]].forEach((p, k) => {
      const fl = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.1, 0.28, 16), M(p[1], { e: p[1], ei: 0.8, t: true, o: 0.7 }));
      fl.position.set(p[0], 1.08, k % 2 ? 0.15 : -0.15); tbl.add(fl);
    });
    addCol(-1.9, -24.4, 2.6, 1.0);
    makeCrate(3.9, -28.8, 0.8, 0.3);
    makeCrate(2.9, -28.9, 0.6, -0.4);

    // pipes
    const pipeM = M(0x4a4a78, { m: 0.8, r: 0.3 });
    const p1 = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.09, RD - 0.4, 12), pipeM);
    p1.rotation.x = Math.PI / 2; p1.position.set(-4.5, 2.8, -25); world.add(p1);
    const p2 = p1.clone(); p2.position.x = -4.1; world.add(p2);

    // lab protocol note on the left wall
    if (!state.taken.labnote) makePaper(-4.84, 1.5, -22.3, 'wallL', 'labnote');
    makePoster(-4.83, 2.2, -26.5, Math.PI / 2, 0.8, 0.8, logoTex());

    // --- switch panel on the right wall ---
    const panel = new THREE.Group();
    panel.position.set(4.8, 0, -24.5); world.add(panel);
    box(panel, 0.1, 1.15, 2.0, 0, 1.5, 0, M(0x15102e, { m: 0.6, r: 0.4 }));
    const plate = new THREE.Mesh(new THREE.PlaneGeometry(1.6, 0.3), new THREE.MeshBasicMaterial({ map: labelTex(['POWER GRID'], 512, 96, { size: 36 }) }));
    plate.position.set(-0.06, 2.3, 0); plate.rotation.y = -Math.PI / 2; panel.add(plate);
    const statusMat = B(state.flags.power ? 0x31ff7a : 0xff2244);
    box(panel, 0.04, 0.12, 1.6, -0.06, 2.0, 0, statusMat);

    const SW = [
      { id: 'purple', color: 0x6b0acb, z: -0.75, label: 'PURPLE' },
      { id: 'white', color: 0xffffff, z: -0.25, label: 'WHITE' },
      { id: 'blue', color: 0x0310ff, z: 0.25, label: 'BLUE' },
      { id: 'magenta', color: 0xd517db, z: 0.75, label: 'MAGENTA' }
    ];
    let seq = [];
    SW.forEach((sw) => {
      const btnG = new THREE.Group();
      btnG.position.set(-0.08, 1.55, sw.z);
      panel.add(btnG);
      sw.mat = M(sw.color, { e: sw.color, ei: state.flags.power ? 1.8 : 0.12, r: 0.3 });
      const b = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.1, 0.07, 24), sw.mat);
      b.rotation.z = Math.PI / 2; btnG.add(b);
      const lab = new THREE.Mesh(new THREE.PlaneGeometry(0.4, 0.12), new THREE.MeshBasicMaterial({ map: labelTex([sw.label], 256, 77, { size: 26 }) }));
      lab.position.set(-0.01, -0.22, 0); lab.rotation.y = -Math.PI / 2; btnG.add(lab);
      hitbox(btnG, 0.2, 0.5, 0.42, -0.02, -0.06, 0);
      addInter(btnG, {
        name: 'switch_' + sw.id,
        e: () => state.flags.power ? null : { text: 'press the ' + sw.label.toLowerCase() + ' switch', fn: () => press(sw) }
      });
    });
    function lightAll(on) { SW.forEach((s) => { s.mat.emissiveIntensity = on ? 1.8 : 0.12; }); }
    function press(sw) {
      if (state.flags.power) return;
      if (seq.indexOf(sw.id) >= 0) { msg('That switch is already active.'); return; }
      const expected = SWITCH_ORDER[seq.length];
      if (sw.id === expected) {
        seq.push(sw.id);
        sw.mat.emissiveIntensity = 1.8;
        sfx(440 + seq.length * 130, 0.2, 'sine', 0.06);
        if (seq.length === SWITCH_ORDER.length) powerOn();
        else msg('Switch accepted. The grid hums…');
      } else {
        seq = [];
        lightAll(false);
        flash(true);
        sfx(130, 0.45, 'sawtooth', 0.06);
        msg('WRONG SEQUENCE — power surge! The grid has been reset.');
      }
    }
    function powerOn() {
      state.flags.power = true;
      statusMat.color.set(0x31ff7a);
      lightAll(true);
      flash(false);
      sfx(900, 0.5, 'sine', 0.06);
      msg('POWER RESTORED — the containment chamber is opening.');
      saveGame();
      checkLabExit();
    }

    // --- containment chamber with the energy core ---
    const ch = new THREE.Group();
    ch.position.set(-3.2, 0, -28.2); world.add(ch);
    const metal = M(0x2c2556, { m: 0.8, r: 0.3 });
    const base = new THREE.Mesh(new THREE.CylinderGeometry(0.75, 0.85, 0.3, 24), metal);
    base.position.y = 0.15; ch.add(base);
    const topCap = new THREE.Mesh(new THREE.CylinderGeometry(0.75, 0.75, 0.15, 24), metal);
    topCap.position.y = 2.7; ch.add(topCap);
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.62, 0.03, 8, 32), B(COL.magenta));
    ring.rotation.x = Math.PI / 2; ring.position.y = 0.32; ch.add(ring);
    addCol(-3.2, -28.2, 1.5, 1.5);

    const glass = new THREE.Mesh(new THREE.CylinderGeometry(0.62, 0.62, 2.3, 24, 1, true), new THREE.MeshStandardMaterial({ color: 0x9ad0ff, transparent: true, opacity: 0.22, roughness: 0.05, metalness: 0.2, side: THREE.DoubleSide }));
    glass.position.y = 1.5; ch.add(glass);
    addInter(glass, { name: 'glass', e: () => ({ text: 'inspect the chamber', fn: () => msg('An energy core floats inside the containment chamber. It is sealed until the lab power is restored.') }) });
    if (state.flags.power) glass.visible = false;

    let core = null;
    if (!state.taken.core) {
      core = new THREE.Group();
      core.position.set(0, 1.35, 0);
      ch.add(core);
      const ico = new THREE.Mesh(new THREE.IcosahedronGeometry(0.24, 1), M(COL.magenta, { e: COL.magenta, ei: 1.6, r: 0.2, m: 0.3 }));
      core.add(ico);
      const r1 = new THREE.Mesh(new THREE.TorusGeometry(0.36, 0.02, 8, 32), B(COL.blue));
      core.add(r1);
      const r2 = new THREE.Mesh(new THREE.TorusGeometry(0.3, 0.02, 8, 32), B(0x31ffe8));
      r2.rotation.y = Math.PI / 2; core.add(r2);
      hitbox(core, 0.8, 0.8, 0.8, 0, 0, 0);
      const cl = new THREE.PointLight(COL.magenta, 0.9, 5, 1.5);
      core.add(cl);
      const ci = {
        name: 'core',
        e: () => ({ text: 'inspect the energy core', fn: () => msg(ITEMS.core.desc) }),
        f: () => state.flags.power ? { text: 'collect the energy core', fn: () => { giveItem('core'); removeInter(ci); msg('You take the Energy Core. Somewhere, a lock releases…'); checkLabExit(); } } : null
      };
      addInter(core, ci);
      updaters.push((dt) => { if (!ci.dead) { core.rotation.y += dt * 1.2; r1.rotation.x += dt * 1.6; r2.rotation.z += dt * 1.1; core.position.y = 1.35 + Math.sin(T * 2) * 0.05; } });
    }
    updaters.push((dt) => {
      if (state.flags.power && glass.visible) {
        glass.position.y += dt * 1.4;
        if (glass.position.y > 4) glass.visible = false;
      }
    });
  }

  function checkLabExit() {
    if (state.flags.power && state.taken.core && !state.flags.door2) {
      openDoor(2);
      msg('The lab exit unlocks.');
    }
  }

  /* ------------------------------------------------------------------
     ROOM 3 — THE SECRET ARCHIVE
  ------------------------------------------------------------------ */
  function buildRoom3() {
    // shelves
    makeShelf(-4.4, -31.8, 1, 2.0);
    makeShelf(-4.4, -38.4, 1, 2.0);
    makeShelf(4.4, -31.8, -1, 2.0);
    makeShelf(4.4, -33.9, -1, 2.0);
    makeShelf(4.4, -38.6, -1, 1.6);
    makeShelf(-2.2, -34.8, 1, 3.4);
    makeShelf(2.2, -34.8, -1, 3.4);
    // scattered papers
    for (let i = 0; i < 10; i++) {
      const p = new THREE.Mesh(new THREE.PlaneGeometry(0.3, 0.21), new THREE.MeshStandardMaterial({ color: 0xe8e0d0, roughness: 0.9 }));
      p.rotation.x = -Math.PI / 2; p.rotation.z = rnd() * 6;
      p.position.set((rnd() - 0.5) * 3, 0.01 + i * 0.0005, -31.5 - rnd() * 7);
      world.add(p);
    }

    // --- loose wall panel with hidden document ---
    const open = !!state.flags.panel;
    const recess = box(world, 0.02, 1.1, 1.0, -4.84, 1.3, -35, M(0x07040f));
    void recess;
    if (!state.taken.hidden) makePaper(-4.83, 1.3, -35, 'wallL', 'hidden');
    const pg = new THREE.Group();
    pg.position.set(-4.8, 1.3, open ? -33.9 : -35);
    world.add(pg);
    box(pg, 0.06, 1.1, 1.0, 0, 0, 0, M(0x40337a, { m: 0.5, r: 0.5 }));
    box(pg, 0.02, 1.0, 0.03, 0.035, 0, 0.35, B(COL.magenta));
    box(pg, 0.03, 0.08, 0.2, 0.04, 0, -0.25, M(0xd9ccff, { m: 0.9 }));
    let panelOpen = open;
    addInter(pg, {
      name: 'panel',
      e: () => panelOpen ? null : { text: 'inspect the loose panel', fn: () => { panelOpen = true; state.flags.panel = true; sfx(200, 0.4, 'triangle', 0.05); msg('The panel slides aside, revealing a hidden compartment!'); saveGame(); } }
    });
    updaters.push((dt) => {
      const tz = panelOpen ? -33.9 : -35;
      pg.position.z += (tz - pg.position.z) * Math.min(1, dt * 5);
    });

    // --- code terminal on the right wall ---
    const term = new THREE.Group();
    term.position.set(4.5, 0, -36.2); world.add(term);
    box(term, 0.7, 1.1, 1.3, 0, 0.55, 0, M(0x1a1236, { m: 0.6, r: 0.4 }));
    const kp = makeScreen(1.0, 0.55, ['ARCHIVE TERMINAL', 'ENTER CODE ▮'], { size: 34, border: '#0310ff' });
    kp.position.set(-0.36, 1.25, 0); kp.rotation.y = -Math.PI / 2; term.add(kp);
    box(term, 0.04, 0.7, 1.1, -0.34, 1.25, 0, M(0x0b0818));
    hitbox(term, 0.5, 1.5, 1.4, -0.2, 0.8, 0);
    addCol(4.5, -36.2, 0.7, 1.3);
    addInter(term, {
      name: 'terminal',
      e: () => state.flags.codeOK ? { text: 'check the terminal', fn: () => msg('ARCHIVE UNLOCKED. The vault is open and the Control Room door has been released.') } :
        { text: 'use the archive terminal', fn: () => openKeypad({ title: 'ARCHIVE TERMINAL', hint: 'Enter the 4-digit SCC archive code (see your notes)', code: CODE, onSuccess: codeSolved }) }
    });

    // --- vault ---
    const vault = new THREE.Group();
    vault.position.set(-2.9, 0, -38.2); world.add(vault);
    const steel = M(0x2f2a58, { m: 0.9, r: 0.25 });
    box(vault, 0.9, 0.6, 0.8, 0, 0.3, 0, M(0x1a1236, { m: 0.5 }));
    box(vault, 0.9, 0.05, 0.8, 0, 0.625, 0, steel);
    box(vault, 0.9, 0.05, 0.8, 0, 1.375, 0, steel);
    box(vault, 0.9, 0.8, 0.05, 0, 1.0, -0.375, steel);
    box(vault, 0.05, 0.8, 0.8, -0.425, 1.0, 0, steel);
    box(vault, 0.05, 0.8, 0.8, 0.425, 1.0, 0, steel);
    addCol(-2.9, -38.2, 0.9, 0.8);
    const hinge = new THREE.Group();
    hinge.position.set(-0.45, 1.0, 0.4); vault.add(hinge);
    box(hinge, 0.9, 0.8, 0.06, 0.45, 0, 0, M(0x4a3f8a, { m: 0.9, r: 0.2 }));
    const wheel = new THREE.Mesh(new THREE.TorusGeometry(0.12, 0.025, 8, 20), M(0xd9ccff, { m: 0.9 }));
    wheel.position.set(0.45, 0, 0.05); hinge.add(wheel);
    let vaultOpen = !!state.flags.codeOK;
    hinge.rotation.y = vaultOpen ? -1.9 : 0;
    addInter(hinge, { name: 'vault', e: () => vaultOpen ? null : { text: 'inspect the vault', fn: () => msg('A heavy vault. It opens when the archive code is entered on the terminal.') } });
    if (!state.taken.drive) {
      const dg = new THREE.Group();
      dg.position.set(0, 0.7, 0.05); vault.add(dg);
      box(dg, 0.1, 0.03, 0.2, 0, 0, 0, M(COL.blue, { e: COL.blue, ei: 0.9, m: 0.4 }));
      box(dg, 0.06, 0.03, 0.06, 0, 0, 0.12, M(0xcfcfe8, { m: 0.9 }));
      hitbox(dg, 0.4, 0.3, 0.4, 0, 0.05, 0);
      const di = {
        name: 'drive',
        e: () => vaultOpen ? { text: 'inspect the data drive', fn: () => msg(ITEMS.drive.desc) } : null,
        f: () => vaultOpen ? { text: 'collect the data drive', fn: () => { giveItem('drive'); removeInter(di); msg('You take the Data Drive — the memory of the Central System.'); } } : null
      };
      addInter(dg, di);
    }
    updaters.push((dt) => {
      const tr = vaultOpen ? -1.9 : 0;
      hinge.rotation.y += (tr - hinge.rotation.y) * Math.min(1, dt * 4);
    });
    world.userData.openVault = () => { vaultOpen = true; };
  }

  function codeSolved() {
    state.flags.codeOK = true;
    if (world.userData.openVault) world.userData.openVault();
    openDoor(3, true);
    giveItem('truth');
    sfx(700, 0.6, 'sine', 0.06);
    readerOnClose = () => msg('The vault is open and the Control Room door is unlocked. Take the Data Drive!', 5000);
    readDoc('truth');
    saveGame();
  }

  /* ------------------------------------------------------------------
     ROOM 4 — THE CONTROL ROOM
  ------------------------------------------------------------------ */
  function buildRoom4() {
    function drawStatus(g, w, h) {
      g.fillStyle = '#06021a'; g.fillRect(0, 0, w, h);
      g.strokeStyle = state.flags.restored ? '#31ff7a' : '#d517db'; g.lineWidth = 6; g.strokeRect(4, 4, w - 8, h - 8);
      g.textAlign = 'center'; g.textBaseline = 'middle';
      g.fillStyle = '#fff'; g.font = '800 ' + Math.round(h * 0.15) + 'px Montserrat, Arial';
      g.fillText('SCC CENTRAL SYSTEM', w / 2, h * 0.2);
      g.font = '700 ' + Math.round(h * 0.1) + 'px Montserrat, Arial';
      g.fillStyle = state.flags.coreIn ? '#31ff7a' : '#ff2244';
      g.fillText('REACTOR CORE: ' + (state.flags.coreIn ? 'ONLINE' : 'MISSING'), w / 2, h * 0.42);
      g.fillStyle = state.flags.driveIn ? '#31ff7a' : '#ff2244';
      g.fillText('MEMORY DRIVE: ' + (state.flags.driveIn ? 'ONLINE' : 'MISSING'), w / 2, h * 0.58);
      g.fillStyle = state.flags.restored ? '#31ff7a' : '#ffb020';
      g.font = '900 ' + Math.round(h * 0.14) + 'px Montserrat, Arial';
      g.fillText(state.flags.restored ? 'SYSTEM RESTORED' : 'SYSTEM OFFLINE', w / 2, h * 0.82);
    }
    // big wall screen
    const wallG = new THREE.Group(); world.add(wallG);
    box(wallG, 6.4, 2.5, 0.1, 0, 1.9, -49.8, M(0x120c2a, { m: 0.6 }));
    makeLiveScreen(wallG, 6.0, 2.2, 0, 1.9, -49.74, 0, drawStatus);

    // main console
    const con = new THREE.Group();
    con.position.set(0, 0, -47.6); world.add(con);
    box(con, 3.4, 0.9, 1.0, 0, 0.45, 0, M(0x1c1440, { r: 0.4, m: 0.6 }));
    box(con, 3.5, 0.06, 1.1, 0, 0.93, 0, M(0x2d2160, { r: 0.3, m: 0.7 }));
    box(con, 3.4, 0.04, 0.04, 0, 0.9, 0.52, B(COL.magenta));
    addCol(0, -47.6, 3.4, 1.0);
    [-1.1, 0, 1.1].forEach((x, k) => {
      box(con, 1.0, 0.6, 0.05, x, 1.5, -0.35, M(0x0b0818, { m: 0.5 }));
      makeLiveScreen(con, 0.92, 0.52, x, 1.5, -0.32, 0, (g, w, h) => {
        g.fillStyle = '#06021a'; g.fillRect(0, 0, w, h);
        g.textAlign = 'center'; g.textBaseline = 'middle';
        const lines = [['REACTOR', state.flags.coreIn], ['MEMORY', state.flags.driveIn], ['SYSTEM', state.flags.restored]][k];
        g.fillStyle = lines[1] ? '#31ff7a' : '#ff2244';
        g.font = '800 ' + Math.round(h * 0.2) + 'px Montserrat, Arial'; g.fillText(lines[0], w / 2, h * 0.35);
        g.font = '900 ' + Math.round(h * 0.26) + 'px Montserrat, Arial'; g.fillText(lines[1] ? 'OK' : 'OFF', w / 2, h * 0.68);
      });
    });
    // main button
    const btnMat = M(0xff2244, { e: 0xff2244, ei: 0.9, r: 0.3 });
    const btn = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.18, 0.08, 24), btnMat);
    btn.position.set(0, 1.0, 0.2); con.add(btn);
    box(con, 0.5, 0.04, 0.5, 0, 0.97, 0.2, M(0x0b0818));
    const bg = new THREE.Group(); bg.position.set(0, 1.0, 0.2);
    hitbox(bg, 0.7, 0.5, 0.7, 0, 0.1, 0); con.add(bg);
    function updateBtn() {
      const ready = state.flags.coreIn && state.flags.driveIn;
      btnMat.color.set(state.flags.restored ? 0x31ff7a : ready ? 0xffb020 : 0xff2244);
      btnMat.emissive.set(state.flags.restored ? 0x31ff7a : ready ? 0xffb020 : 0xff2244);
    }
    updateBtn();
    function refreshAll() { ctrlScreens.forEach((s) => s.redraw()); updateBtn(); }
    addInter(btn, {
      name: 'mainbutton',
      e: () => {
        if (state.flags.restored) return null;
        if (state.flags.coreIn && state.flags.driveIn) return { text: 'RESTORE THE CENTRAL SYSTEM', fn: startEnding };
        return { text: 'inspect the main switch', fn: () => msg('The main switch is dead. The Central System needs the Energy Core and the Data Drive.') };
      }
    });
    addInter(bg, {
      name: 'mainbutton2',
      e: () => {
        if (state.flags.restored) return null;
        if (state.flags.coreIn && state.flags.driveIn) return { text: 'RESTORE THE CENTRAL SYSTEM', fn: startEnding };
        return { text: 'inspect the main switch', fn: () => msg('The main switch is dead. The Central System needs the Energy Core and the Data Drive.') };
      }
    });

    // reactor socket (left)
    const rs = new THREE.Group();
    rs.position.set(-3.4, 0, -46.2); world.add(rs);
    const ped = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.55, 1.0, 24), M(0x241a4d, { m: 0.7, r: 0.35 }));
    ped.position.y = 0.5; rs.add(ped);
    const rim = new THREE.Mesh(new THREE.TorusGeometry(0.33, 0.04, 10, 32), M(COL.purple, { e: COL.purple, ei: 1.2 }));
    rim.rotation.x = Math.PI / 2; rim.position.y = 1.02; rs.add(rim);
    hitbox(rs, 1.0, 1.4, 1.0, 0, 0.9, 0);
    addCol(-3.4, -46.2, 1.0, 1.0);
    const plate1 = new THREE.Mesh(new THREE.PlaneGeometry(0.9, 0.3), new THREE.MeshBasicMaterial({ map: labelTex(['REACTOR SOCKET'], 512, 170, { size: 40 }) }));
    plate1.position.set(0, 1.9, -0.2); rs.add(plate1);
    function placeCore() {
      const cg = new THREE.Group(); cg.position.set(0, 1.35, 0); rs.add(cg);
      cg.add(new THREE.Mesh(new THREE.IcosahedronGeometry(0.22, 1), M(COL.magenta, { e: COL.magenta, ei: 1.8, r: 0.2 })));
      const r = new THREE.Mesh(new THREE.TorusGeometry(0.34, 0.02, 8, 32), B(COL.blue)); cg.add(r);
      const pl = new THREE.PointLight(COL.magenta, 1.2, 8, 1.4); cg.add(pl);
      updaters.push((dt) => { cg.rotation.y += dt * 1.5; r.rotation.x += dt * 1.8; });
    }
    if (state.flags.coreIn) placeCore();
    addInter(rs, {
      name: 'reactor',
      e: () => state.flags.coreIn ? null : { text: 'inspect the reactor socket', fn: () => msg('An empty reactor socket. It looks made for an Energy Core.') },
      use: {
        core: {
          text: 'insert the energy core',
          fn: () => { removeItem('core'); state.flags.coreIn = true; placeCore(); refreshAll(); sfx(500, 0.4, 'sine', 0.06); msg('The Energy Core locks into place. The reactor hums to life.'); saveGame(); }
        }
      }
    });

    // data station (right)
    const ds = new THREE.Group();
    ds.position.set(3.4, 0, -46.2); world.add(ds);
    box(ds, 0.8, 1.0, 0.8, 0, 0.5, 0, M(0x241a4d, { m: 0.7, r: 0.35 }));
    const slot = box(ds, 0.5, 0.08, 0.14, 0, 1.04, 0, M(0x050310));
    void slot;
    box(ds, 0.7, 0.04, 0.7, 0, 1.0, 0, M(COL.blue, { e: COL.blue, ei: 0.8 }));
    hitbox(ds, 1.0, 1.4, 1.0, 0, 0.9, 0);
    addCol(3.4, -46.2, 0.8, 0.8);
    const plate2 = new THREE.Mesh(new THREE.PlaneGeometry(0.9, 0.3), new THREE.MeshBasicMaterial({ map: labelTex(['DATA STATION'], 512, 170, { size: 40 }) }));
    plate2.position.set(0, 1.9, -0.2); ds.add(plate2);
    function placeDrive() {
      const dg = new THREE.Group(); dg.position.set(0, 1.2, 0); ds.add(dg);
      box(dg, 0.12, 0.3, 0.04, 0, 0, 0, M(COL.blue, { e: COL.blue, ei: 1.4, m: 0.4 }));
      const pl = new THREE.PointLight(COL.blue, 1.0, 7, 1.4); dg.add(pl);
    }
    if (state.flags.driveIn) placeDrive();
    addInter(ds, {
      name: 'datastation',
      e: () => state.flags.driveIn ? null : { text: 'inspect the data station', fn: () => msg('A data station with an empty drive slot.') },
      use: {
        drive: {
          text: 'insert the data drive',
          fn: () => { removeItem('drive'); state.flags.driveIn = true; placeDrive(); refreshAll(); sfx(560, 0.4, 'sine', 0.06); msg('The Data Drive clicks in. The memory of the system loads.'); saveGame(); }
        }
      }
    });
    makePoster(-4.83, 1.9, -45, Math.PI / 2, 0.9, 0.9, logoTex());
    makePoster(4.83, 1.9, -45, -Math.PI / 2, 0.9, 0.9, logoTex());

    // ending animation hooks
    world.userData.refreshCtrl = refreshAll;
  }

  function startEnding() {
    if (ending) return;
    state.flags.restored = true;
    ending = { t: 0, done: false };
    if (world.userData.refreshCtrl) world.userData.refreshCtrl();
    msg('RESTORING CENTRAL SYSTEM…', 4000);
    sfx(300, 1.5, 'sawtooth', 0.04);
    clearSave();
    updaters.push((dt) => {
      if (!ending) return;
      ending.t += dt;
      const L = roomLights[4];
      if (L) L.light.intensity = L.base + Math.abs(Math.sin(ending.t * 6)) * 3 * Math.min(1, ending.t / 1.5);
      if (ending.t > 0.6 && !ending.f1) { ending.f1 = true; flash(false); sfx(880, 0.6, 'sine', 0.06); }
      if (ending.t > 2.0 && !ending.f2) { ending.f2 = true; flash(false); sfx(1100, 0.8, 'sine', 0.06); }
      if (ending.t > 3.6 && !ending.done) { ending.done = true; winGame(); }
    });
  }

  /* ------------------------------------------------------------------
     WORLD BUILD
  ------------------------------------------------------------------ */
  function buildWorld() {
    if (world) scene.remove(world);
    world = new THREE.Group();
    scene.add(world);
    colliders = []; interactables = []; doors = []; updaters = []; roomLights = []; ctrlScreens = [];
    seed = 7;
    if (!TEX.floor) makeBaseTextures();
    for (let i = 0; i < 5; i++) buildShell(i);
    buildRoom0(); buildRoom1(); buildRoom2(); buildRoom3(); buildRoom4();

    // flicker in the first room
    updaters.push(() => {
      const L = roomLights[0];
      if (!L || state.level > 0) { if (L) L.light.intensity = L.base; return; }
      let f = 0.92 + 0.08 * Math.sin(T * 37) * Math.sin(T * 11);
      if (Math.sin(T * 3.1) > 0.985) f = 0.2;
      L.light.intensity = L.base * f;
    });
  }

  /* ------------------------------------------------------------------
     PLAYER, COLLISION, INTERACTION
  ------------------------------------------------------------------ */
  function blocked(x, z) {
    for (let i = 0; i < colliders.length; i++) {
      const c = colliders[i];
      if (!c.active) continue;
      if (x > c.minX - RADIUS && x < c.maxX + RADIUS && z > c.minZ - RADIUS && z < c.maxZ + RADIUS) return true;
    }
    return false;
  }
  function tryMove(dx, dz) {
    const nx = player.x + dx;
    if (!blocked(nx, player.z)) player.x = nx;
    const nz = player.z + dz;
    if (!blocked(player.x, nz)) player.z = nz;
  }

  const ray = null;
  let raycaster = null;
  function findTarget() {
    if (!raycaster) { raycaster = new THREE.Raycaster(); raycaster.far = 3.4; }
    raycaster.setFromCamera({ x: 0, y: 0 }, camera);
    const hits = raycaster.intersectObjects(world.children, true);
    for (let i = 0; i < hits.length; i++) {
      const h = hits[i];
      if (!vis(h.object)) continue;
      const it = h.object.userData.inter;
      if (it && !it.dead && h.distance <= 2.7) return it;
      return null;
    }
    return null;
  }
  void ray;

  function updatePrompt(it) {
    const el = $('prompt');
    if (!it) { if (el.innerHTML) el.innerHTML = ''; $('crosshair').classList.remove('active'); return; }
    const lines = [];
    const e = it.e && it.e(), f = it.f && it.f();
    if (e) lines.push(['E', e.text]);
    if (f) lines.push(['F', f.text]);
    if (selected && it.use && it.use[selected]) lines.push(['R', it.use[selected].text]);
    let html = '';
    lines.forEach((l) => { html += '<div class="line">Press <kbd>' + l[0] + '</kbd> to ' + l[1] + '</div>'; });
    if (el.innerHTML !== html) el.innerHTML = html;
    $('crosshair').classList.toggle('active', lines.length > 0);
  }

  function doE() {
    if (!currentTarget) return;
    const a = currentTarget.e && currentTarget.e();
    if (a) a.fn();
  }
  function doF() {
    if (!currentTarget) return;
    const a = currentTarget.f && currentTarget.f();
    if (a) a.fn();
    else if (currentTarget.e && currentTarget.e()) msg('You cannot pick that up.', 1800);
  }
  function doR() {
    if (!selected) { msg('No item selected. Press I to open your inventory and select one.', 2800); return; }
    const name = ITEMS[selected].name;
    if (!currentTarget) { msg('Look at a door, lock or machine to use the ' + name + '.', 2800); return; }
    const u = currentTarget.use && currentTarget.use[selected];
    if (u) { u.fn(); return; }
    msg('The ' + name + ' cannot be used on this.', 2400);
  }

  /* ------------------------------------------------------------------
     OBJECTIVES
  ------------------------------------------------------------------ */
  function objectiveText() {
    const f = state.flags;
    switch (state.level) {
      case 0:
        if (!f.door0) {
          if (!state.found.d0) return 'Inspect the desk and read the secret letter.';
          if (!f.drawer0) return 'Open the desk drawer.';
          if (!hasItem('key')) return 'Collect the small key from the drawer.';
          return 'Select the key (I), face the door and press R to unlock it.';
        }
        return 'The door is open. Move on.';
      case 1:
        if (!f.door1) {
          if (!state.found.d1) return 'Read the computer messages to find an access code.';
          if (!f.drawer1) return 'Open the locked file-cabinet drawer with the code.';
          if (!hasItem('card')) return 'Collect the access card from the drawer.';
          return 'Select the access card, face the door and press R.';
        }
        return 'The door is open. Move on.';
      case 2:
        if (!f.door2) {
          if (!f.power) return 'Read the lab protocol, then press the four switches in the correct order.';
          return 'Collect the energy core from the chamber to unlock the exit.';
        }
        return 'The lab exit is open. Move on.';
      case 3:
        if (!f.door3) {
          if (!f.panel) return 'Search the archive for hidden documents.';
          return 'Enter the 4-digit code on the archive terminal (check your inventory notes).';
        }
        if (!state.taken.drive) return 'Take the Data Drive from the open vault.';
        return 'Proceed to the Control Room.';
      default:
        if (!f.coreIn) return 'Insert the Energy Core into the reactor socket.';
        if (!f.driveIn) return 'Insert the Data Drive into the data station.';
        return 'Press the main switch to restore the Central System.';
    }
  }
  function updateObjective() {
    const t = objectiveText();
    if (t !== lastObjective) { lastObjective = t; $('objText').textContent = t; }
    const any = state.found.d0 || state.found.d1 || state.found.d2 || state.found.d3;
    $('objCode').textContent = any ? 'CODE NOTES: ' + codeNotes().join(' ') : '';
    const L = LEVELS[state.level];
    if ($('lvlName').textContent !== L.name) { $('lvlNum').textContent = L.tag; $('lvlName').textContent = L.name; }
  }

  /* ------------------------------------------------------------------
     GAME FLOW
  ------------------------------------------------------------------ */
  function lockPointer() {
    if (!renderer) return;
    const el = renderer.domElement;
    if (el.requestPointerLock) {
      try { const p = el.requestPointerLock(); if (p && p.catch) p.catch(() => {}); } catch (e) { /* ignore */ }
    }
  }
  function clearKeys() { for (const k in keys) keys[k] = false; }

  function spawnAt(level) {
    player.x = 0;
    player.z = level === 0 ? -2 : -level * RD - 1.6;
    player.yaw = 0; player.pitch = 0;
  }

  function startGame(fresh) {
    $('loading').classList.remove('hidden');
    const go = () => {
      if (go.done) return;
      go.done = true;
      if (fresh) { state = newState(); clearSave(); }
      else { const s = loadSave(); state = s || newState(); }
      selected = null;
      ending = null;
      init3D();
      buildWorld();
      spawnAt(state.level);
      refreshInventory();
      lastObjective = '';
      $('menu').classList.add('hidden');
      $('victory').classList.add('hidden');
      $('pause').classList.add('hidden');
      hideAllUI();
      $('hud').classList.remove('hidden');
      $('loading').classList.add('hidden');
      mode = 'playing';
      saveGame();
      banner(state.level);
      if (fresh) setTimeout(() => msg('You wake up in an unknown room. Look around… (Move: arrows / WASD, look: mouse, E interact)', 6000), 1500);
      lockPointer();
    };
    if (document.fonts && document.fonts.load) {
      Promise.all([document.fonts.load('800 24px Montserrat'), document.fonts.load('700 24px Montserrat')]).then(go, go);
      setTimeout(go, 1800);
    } else { go(); }
  }

  function pauseGame() {
    if (mode !== 'playing') return;
    mode = 'paused';
    clearKeys();
    $('pause').classList.remove('hidden');
  }
  function resumeGame() {
    if (mode !== 'paused') return;
    $('pause').classList.add('hidden');
    mode = 'playing';
    lockPointer();
  }
  function toMenu() {
    mode = 'menu';
    ending = null;
    clearKeys();
    if (document.exitPointerLock) { try { document.exitPointerLock(); } catch (e) { /* ignore */ } }
    hideAllUI();
    $('pause').classList.add('hidden');
    $('victory').classList.add('hidden');
    $('hud').classList.add('hidden');
    $('howto').classList.add('hidden');
    $('menu').classList.remove('hidden');
    $('btnContinue').disabled = !loadSave();
  }
  function winGame() {
    mode = 'won';
    clearKeys();
    clearSave();
    if (document.exitPointerLock) { try { document.exitPointerLock(); } catch (e) { /* ignore */ } }
    $('hud').classList.add('hidden');
    $('vTime').textContent = fmtTime(state.time);
    $('victory').classList.remove('hidden');
    sfx(660, 0.8, 'sine', 0.06);
  }

  function levelCheck() {
    const lv = Math.max(0, Math.min(4, Math.floor(-player.z / RD)));
    if (lv > state.level) {
      state.level = lv;
      saveGame();
      banner(lv);
      toast('CHECKPOINT SAVED');
    }
  }

  /* ------------------------------------------------------------------
     MAIN LOOP
  ------------------------------------------------------------------ */
  function frame() {
    requestAnimationFrame(frame);
    const dt = Math.min(clock.getDelta(), 0.05);
    if (!world) return;
    T += dt;
    if (mode === 'playing' || mode === 'ui') state.time += dt;
    if (mode === 'playing' || mode === 'ui' || mode === 'won') { for (let i = 0; i < updaters.length; i++) updaters[i](dt); }

    if (mode === 'playing') {
      if (!ending) {
        const f = ((keys.ArrowUp || keys.KeyW) ? 1 : 0) - ((keys.ArrowDown || keys.KeyS) ? 1 : 0);
        const s = ((keys.ArrowRight || keys.KeyD) ? 1 : 0) - ((keys.ArrowLeft || keys.KeyA) ? 1 : 0);
        if (f || s) {
          const sp = ((keys.ShiftLeft || keys.ShiftRight) ? 5.0 : 3.2) * dt;
          const len = Math.sqrt(f * f + s * s);
          const fx = -Math.sin(player.yaw), fz = -Math.cos(player.yaw);
          const rx = Math.cos(player.yaw), rz = -Math.sin(player.yaw);
          tryMove(((fx * f + rx * s) / len) * sp, ((fz * f + rz * s) / len) * sp);
          player.bob += dt * 9;
        }
      }
      levelCheck();
    }

    const bobY = Math.sin(player.bob) * 0.025;
    camera.position.set(player.x, EYE + bobY, player.z);
    camera.rotation.y = player.yaw;
    camera.rotation.x = player.pitch;
    camera.updateMatrixWorld();

    if (mode === 'playing' && !ending) {
      currentTarget = findTarget();
      updatePrompt(currentTarget);
      updateObjective();
      $('clickhint').classList.toggle('hidden', locked || dragging);
    } else {
      if (mode !== 'playing') $('clickhint').classList.add('hidden');
      currentTarget = null;
      if (mode !== 'ui') updatePrompt(null);
    }
    renderer.render(scene, camera);
  }

  /* ------------------------------------------------------------------
     INPUT
  ------------------------------------------------------------------ */
  const KEY_ALIAS = { z: 'KeyW', q: 'KeyA', w: 'KeyW', a: 'KeyA', s: 'KeyS', d: 'KeyD' };
  function keyCode(e) {
    if (e.code && e.code.indexOf('Arrow') === 0) return e.code;
    if (e.code === 'ShiftLeft' || e.code === 'ShiftRight') return e.code;
    const k = (e.key || '').toLowerCase();
    if (KEY_ALIAS[k]) return KEY_ALIAS[k];
    return e.code;
  }

  document.addEventListener('keydown', (e) => {
    const code = keyCode(e);
    const key = (e.key || '').toLowerCase();
    if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space'].indexOf(e.code) >= 0 && mode !== 'menu') e.preventDefault();

    if (mode === 'ui') {
      if (uiKind === 'keypad') {
        if (/^[0-9]$/.test(e.key)) { keypadPress(e.key); e.preventDefault(); return; }
        if (e.key === 'Backspace') { keypadPress('<'); e.preventDefault(); return; }
        if (e.key === 'Enter') { keypadPress('OK'); e.preventDefault(); return; }
        if (e.key === 'Escape') { closeUI(); return; }
        return;
      }
      if (uiKind === 'reader') {
        if (key === 'e' || e.key === 'Escape' || e.key === 'Enter' || e.code === 'Space') { closeUI(); e.preventDefault(); }
        return;
      }
      if (uiKind === 'inventory') {
        if (key === 'i' || e.key === 'Escape') { closeUI(); return; }
        if (/^[1-8]$/.test(e.key)) { const id = state.inv[+e.key - 1]; if (id) selectItem(id); }
        return;
      }
      return;
    }
    if (mode === 'paused') { if (e.key === 'Escape') resumeGame(); return; }
    if (mode !== 'playing' || ending) return;

    if (e.repeat) { keys[code] = true; return; }
    keys[code] = true;
    if (key === 'e') doE();
    else if (key === 'f') doF();
    else if (key === 'r') doR();
    else if (key === 'i') toggleInventory();
    else if (e.key === 'Escape') pauseGame();
    else if (/^[1-8]$/.test(e.key)) { const id = state.inv[+e.key - 1]; if (id) selectItem(id); }
  });
  document.addEventListener('keyup', (e) => { keys[keyCode(e)] = false; });
  window.addEventListener('blur', clearKeys);

  document.addEventListener('mousemove', (e) => {
    if (mode !== 'playing' || ending) return;
    if (locked || dragging) {
      player.yaw -= (e.movementX || 0) * 0.0022;
      player.pitch -= (e.movementY || 0) * 0.0022;
      player.pitch = Math.max(-1.45, Math.min(1.45, player.pitch));
    }
  });
  $('stage').addEventListener('mousedown', () => {
    if (mode === 'playing' && !locked) { dragging = true; lockPointer(); }
  });
  document.addEventListener('mouseup', () => { dragging = false; });
  document.addEventListener('pointerlockchange', () => {
    locked = !!renderer && document.pointerLockElement === renderer.domElement;
    if (locked) dragging = false;
    if (!locked && mode === 'playing' && !ending) pauseGame();
  });

  /* ------------------------------------------------------------------
     BUTTONS
  ------------------------------------------------------------------ */
  $('btnStart').addEventListener('click', () => startGame(true));
  $('btnContinue').addEventListener('click', () => startGame(false));
  $('btnHow').addEventListener('click', () => { howtoReturn = 'menu'; $('howto').classList.remove('hidden'); });
  $('btnHowBack').addEventListener('click', () => { $('howto').classList.add('hidden'); });
  $('btnResume').addEventListener('click', resumeGame);
  $('btnRestart').addEventListener('click', () => { $('pause').classList.add('hidden'); mode = 'menu'; startGame(false); });
  $('btnPauseHow').addEventListener('click', () => { howtoReturn = 'pause'; $('howto').classList.remove('hidden'); });
  $('btnQuit').addEventListener('click', toMenu);
  $('invClose').addEventListener('click', closeUI);
  $('rdClose').addEventListener('click', closeUI);
  $('kpClose').addEventListener('click', closeUI);
  $('btnAgain').addEventListener('click', () => startGame(true));
  $('btnVMenu').addEventListener('click', toMenu);
  $('clickhint').addEventListener('click', lockPointer);

  buildKeypadButtons();
  $('btnContinue').disabled = !loadSave();

  // test hook (only active when a test harness sets window.__SCC_TEST)
  if (window.__SCC_TEST) {
    window.__SCC = {
      get state() { return state; }, get player() { return player; }, get interactables() { return interactables; },
      get doors() { return doors; }, get colliders() { return colliders; }, get mode() { return mode; },
      setTarget: (t) => { currentTarget = t; }, doE, doF, doR, selectItem, keypadPress, closeUI, tryMove, blocked, levelCheck,
      objectiveText, frame: () => frame(), startGame, hasItem, get world() { return world; }
    };
  }
})();