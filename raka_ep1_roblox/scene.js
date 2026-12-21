// ##################################################################################################
// #  SCENE  Miliarder di Balik Baju Lusuh - Episode 1. Waktu presisi dari audit vo.wav (spec.json) #
// ##################################################################################################
const stage = makeStage({ sky: '#2a1d12', sun: 1.35, hemi: 1.15, ground: '#d9c89f', shadow: [-16, 16, 14, -24], glow: .68 }), { scene, camera } = stage;
const B = SPEC.bounds, T = SPEC.times, SUBS = SPEC.subs, GOLD = '#d9a93c';
const sceneIdx = (t) => { for (let i = 7; i > 0; i--) if (t >= B[i]) return i; return 0; };
const win = (t, a, b) => t >= a && t < b;
const blend = (a, b, t, t0, t1) => mix(a, b, smooth(t0, t1, t));
const blinkFace = (t, seed, base = 'smile') => ((t + seed * 1.37) % 3.8) > 3.68 ? 'blink' : base;

// ---------- lobi restoran
const room = makeRoom(scene, { w: 22, d: 40, h: 14, back: -20, wall: '#e9c98c', ceiling: '#f2e0b8', skirting: '#c9a14a', lamps: 0, floor: '#e8e2d4' });
const lobby = group(scene);
add(lobby, block(5.2, .06, 34, { r: .02, shade: 0 }), '#a31621', 0, .04, -4).castShadow = false;
for (const sx of [-2.45, 2.45]) add(lobby, block(.22, .07, 34, { r: .01, shade: 0 }), '#e8be54', sx, .045, -4).castShadow = false;
for (const x of [-9.2, 9.2]) for (const z of [-4, -12, -18]) add(lobby, block(1.2, 13, 1.2, { r: .12 }), GOLD, x, 6.5, z);
const chand = (x, z) => { const g = group(lobby, x, 11.2, z); add(g, tube(.08, 2.6), GOLD, 0, 1.3, 0); add(g, tube(1.5, .25, { seg: 24 }), GOLD, 0, 0, 0); for (let i = 0; i < 8; i++) { const a = i / 8 * TAU; add(g, ball(.3), glowing('#fff0b8', 1.8), Math.cos(a) * 1.5, -.35, Math.sin(a) * 1.5); } add(g, ball(.45), glowing('#fff0b8', 2.0), 0, -.5, 0); };
chand(0, -3); chand(0, -11); chand(0, 5);
for (const [x, z] of [[-8, -8], [8, -8], [-8, -15], [8, -15], [-8.2, 2], [8.2, 2]]) { add(lobby, tube(1.4, .2, { seg: 24 }), '#f7f2e8', x, 2.4, z); add(lobby, tube(.15, 2.3), GOLD, x, 1.2, z); add(lobby, ball(.14), glowing('#ffd98a', 1.9), x, 2.75, z); }
const dustR = rng(99);
const goldDust = Array.from({ length: 28 }, () => {
  const m = add(lobby, ball(.055 + dustR() * .045), glowing('#ffe599', 1.9));
  m.castShadow = false;
  return { m, x: (dustR() - .5) * 16, y: 1.2 + dustR() * 8.5, z: -16 + dustR() * 24, ph: dustR() * TAU, sp: .5 + dustR() * .9 };
});
// pintu kaca masuk + lampu konvoi
const glassTex = paint(256, 512, (g, w, h) => { const s = g.createLinearGradient(0, 0, 0, h); s.addColorStop(0, '#06102e'); s.addColorStop(1, '#1d3a7a'); g.fillStyle = s; g.fillRect(0, 0, w, h); const r = rng(5); for (let i = 0; i < 60; i++) { g.fillStyle = `rgba(255,220,140,${.2 + r() * .5})`; g.fillRect(r() * w, h * .45 + r() * h * .5, 3 + r() * 5, 3 + r() * 6); } });
const glass = new THREE.Mesh(new THREE.PlaneGeometry(9, 9.5), new THREE.MeshBasicMaterial({ map: glassTex })); glass.position.set(0, 4.9, -19.78); lobby.add(glass);
for (const x of [-4.6, 4.6]) add(lobby, block(.4, 9.8, .5), GOLD, x, 4.9, -19.7); add(lobby, block(9.6, .4, .5), GOLD, 0, 9.9, -19.7); add(lobby, block(.2, 9.5, .3), GOLD, 0, 4.9, -19.7);
const glowTex = paint(128, 128, (g) => { const s = g.createRadialGradient(64, 64, 0, 64, 64, 64); s.addColorStop(0, 'rgba(255,255,245,1)'); s.addColorStop(.25, 'rgba(255,240,190,.8)'); s.addColorStop(1, 'rgba(255,220,140,0)'); g.fillStyle = s; g.fillRect(0, 0, 128, 128); });
const blueGlowTex = paint(128, 128, (g) => { const s = g.createRadialGradient(64, 64, 0, 64, 64, 64); s.addColorStop(0, 'rgba(220,240,255,1)'); s.addColorStop(.3, 'rgba(110,175,255,.75)'); s.addColorStop(1, 'rgba(60,120,255,0)'); g.fillStyle = s; g.fillRect(0, 0, 128, 128); });
const lights = []; for (let k = 0; k < 3; k++) for (const s of [-1, 1]) { const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: glowTex, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false })); lobby.add(m); lights.push({ m, k, s }); }
const convoyFlare = new THREE.Mesh(new THREE.PlaneGeometry(12, 2.2), new THREE.MeshBasicMaterial({ map: glowTex, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false }));
convoyFlare.position.set(0, 2.8, -19.55); lobby.add(convoyFlare);
const strobes = [-2.6, 2.6].map((x, idx) => {
  const m = new THREE.Mesh(new THREE.PlaneGeometry(3.4, 3.4), new THREE.MeshBasicMaterial({ map: blueGlowTex, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false }));
  m.position.set(x, 5.2, -19.52); lobby.add(m); return { m, idx };
});

// ---------- luar gedung (flashback CEO)
const ext = group(scene); makeStreet(ext, { road: 12, length: 120 });
const starR = rng(21);
const stars = Array.from({ length: 42 }, () => {
  const m = add(ext, ball(.18 + starR() * .16), glowing('#fff8dc', 2.0));
  m.castShadow = false;
  m.position.set((starR() - .5) * 95, 28 + starR() * 55, -52 - starR() * 18);
  return { m, ph: starR() * TAU, sp: 2.0 + starR() * 2.5 };
});
const towerTex = paint(256, 512, (g, w, h) => { g.fillStyle = '#121b36'; g.fillRect(0, 0, w, h); const r = rng(11); for (let y = 8; y < h; y += 20) for (let x = 8; x < w; x += 18) { g.fillStyle = r() > .28 ? `rgba(255,216,130,${.62 + r() * .38})` : '#1d2b54'; g.fillRect(x, y, 11, 12); } });
add(ext, block(34, 80, 10, { r: .3, shade: 0 }), plastic('#ffffff', { map: towerTex }), 0, 40, -36).castShadow = false;
// Pilar vertikal & aksen lantai emas 3D pada fasad menara agar tidak terlihat polos
for (const px of [-16.6, -8.5, 8.5, 16.6]) add(ext, block(.8, 80, .8, { r: .1 }), GOLD, px, 40, -30.9).castShadow = false;
for (const py of [18, 34, 50, 66, 80.5]) add(ext, block(35.2, 1.1, 11.2, { r: .15 }), glowing('#ffd86b', 1.25), 0, py, -36).castShadow = false;
// Kanopi pintu masuk mewah + kaca lobi berpendar + 4 pilar emas
add(ext, block(26, 7.5, 8, { r: .3 }), '#1f2438', 0, 3.75, -30);
add(ext, block(27, .9, 9.2, { r: .15 }), glowing('#ffd86b', 1.25), 0, 7.6, -29.6);
add(ext, block(16, 6.2, .4, { r: .1 }), glowing('#ffdf9e', 1.2), 0, 3.3, -25.9).castShadow = false;
for (const cx of [-11, -6.5, 6.5, 11]) add(ext, block(.9, 7.2, .9, { r: .1 }), GOLD, cx, 3.6, -26.2);
const beamTex = paint(64, 256, (g, w, h) => { const s = g.createLinearGradient(0, h, 0, 0); s.addColorStop(0, 'rgba(255,228,150,.55)'); s.addColorStop(.55, 'rgba(170,210,255,.22)'); s.addColorStop(1, 'rgba(140,190,255,0)'); g.fillStyle = s; g.fillRect(0, 0, w, h); });
const beams = [-14, 14].map((x, idx) => {
  const piv = group(ext, x, 6, -32);
  const m = new THREE.Mesh(new THREE.PlaneGeometry(8, 72), new THREE.MeshBasicMaterial({ map: beamTex, transparent: true, opacity: .75, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide }));
  m.position.set(0, 36, 0); piv.add(m); return { piv, idx };
});
const signTex = paint(1024, 256, (g, w, h) => { g.fillStyle = '#1b1405'; g.fillRect(0, 0, w, h); g.strokeStyle = '#ffd24a'; g.lineWidth = 10; g.strokeRect(8, 8, w - 16, h - 16); chalk(g, 'GRAND AURELIA', w / 2, h * .2, h * .55, '#ffd24a', 4); });
const sign = new THREE.Mesh(new THREE.PlaneGeometry(16, 4.0), new THREE.MeshBasicMaterial({ map: signTex })); sign.position.set(0, 11.4, -26.2); ext.add(sign);
const limo = group(ext, -4.0, 0, 2.4);
add(limo, block(3.4, 1.5, 10.6, { r: .4 }), '#0d0d14', 0, .95, 0);
add(limo, block(3.48, .12, 10.2, { r: .04 }), glowing('#ffd86b', 1.2), 0, .95, 0);
add(limo, block(3.0, 1.0, 5.4, { r: .3 }), '#161620', 0, 2.1, .4);
add(limo, block(3.04, .55, 4.6, { r: .1 }), '#354873', 0, 2.15, .4);
for (const sx of [-1, 1]) {
  for (const z of [-3.3, 3.3]) { add(limo, block(.5, 1.4, 1.4, { r: .3 }), '#050505', sx * 1.55, .7, z); add(limo, block(.54, .65, .65, { r: .2 }), '#d9c27a', sx * 1.56, .7, z); }
  add(limo, ball(.32), glowing('#fff3c4', 2.4), sx * 1.1, 1.1, 5.35);
  add(limo, block(.65, .28, .15, { r: .06 }), glowing('#ff3b30', 1.8), sx * 1.05, 1.05, -5.32);
  const hl = new THREE.Mesh(new THREE.PlaneGeometry(3.2, 3.2), new THREE.MeshBasicMaterial({ map: glowTex, transparent: true, opacity: .65, blending: THREE.AdditiveBlending, depthWrite: false }));
  hl.position.set(sx * 1.1, 1.1, 5.6); limo.add(hl);
}

// ---------- tokoh
const mk = (o) => makeKid(o);
const raka = mk({ shirt: '#8a6c4a', collar: '#7a5d3d', pants: '#2f2a2a', hair: ['spiky', '#3b2616'], shoes: '#c98a3a', sole: '#e8d9a8' });
const rakaT = mk({ shirt: '#17171c', collar: '#ffffff', pants: '#17171c', hair: ['spiky', '#3b2616'], shoes: '#0a0a0a', sole: '#222' });
add(rakaT.elbowR, block(.9, .22, .9, { r: .05 }), glowing('#ffd24a', 2.0), 0, -.55, 0);
const watchGlow = new THREE.Mesh(new THREE.PlaneGeometry(2.2, 2.2), new THREE.MeshBasicMaterial({ map: glowTex, transparent: true, opacity: .85, blending: THREE.AdditiveBlending, depthWrite: false }));
watchGlow.position.set(0, -.55, .55); rakaT.elbowR.add(watchGlow);
const bram = mk({ shirt: '#8a8f9c', collar: '#8a8f9c', pants: '#6b6f7a', hair: ['short', '#0c0c0e'], shoes: '#0b0b0b', sole: '#222', glasses: '#101010' });
add(bram.trunk, block(.24, 1.1, .05, { r: .02 }), '#d41f2b', 0, 1.1, .52); for (const x of [-1, 1]) add(bram.head, block(.42, .3, .04, { r: .03 }), '#0b0b0b', x * .26, .1, .78);
const nadia = mk({ shirt: '#c1121f', collar: '#c1121f', skirt: '#c1121f', hair: ['long', '#f2d27a'], shoes: '#7a0c14', sole: '#4a0509' });
add(nadia.trunk, block(.9, .1, .3, { r: .04 }), GOLD, 0, 1.85, .46);
const sinta = mk({ shirt: '#ffffff', collar: '#222226', skirt: '#1c1c20', hair: ['pony', '#241a1a'], shoes: '#222', sole: '#111' });
add(sinta.trunk, block(1.3, 1.2, .06, { r: .03 }), '#f4f4f4', 0, .7, .55);
const G = [['#b03a48', 'curly', '#2a1d1a'], ['#2f6bff', 'short', '#8a5a2b'], ['#6a4c93', 'bob', '#111'], ['#e07a1f', 'spiky', '#caa24d'], ['#1b998b', 'pony', '#5a3a22'], ['#f2c14e', 'swoop', '#2a1d1a'], ['#d1495b', 'long', '#6b3e1f'], ['#4a7c59', 'buns', '#111']];
const GP = [[-5.6, -11], [-6.6, -7.8], [-5.5, -4.4], [-6.9, -1.2], [5.6, -11.4], [6.6, -8.2], [5.5, -4.8], [6.9, -1.6]];
const guests = G.map(([c, h, hc], i) => { const k = mk({ shirt: c, pants: '#2b2d42', hair: [h, hc] }); k.i = i; scene.add(k.root); return k; });
[raka, rakaT, bram, nadia, sinta].forEach((k) => scene.add(k.root));
// properti
const stain = add(raka.trunk, block(1.15, .95, .05, { r: .03 }), '#5a3b22', .12, 1.18, .52);
const phone = group(raka.elbowR, 0, -.92, .22);
add(phone, block(.48, .88, .12, { r: .05 }), glowing('#ffd24a', 2.0), 0, 0, 0);
add(phone, block(.38, .72, .04, { r: .02 }), '#101420', 0, 0, .06);
add(phone, block(.18, .22, .04, { r: .03 }), '#1a1508', -.1, .24, -.065);
const phoneGlow = new THREE.Mesh(new THREE.PlaneGeometry(2.8, 2.8), new THREE.MeshBasicMaterial({ map: glowTex, transparent: true, opacity: .85, blending: THREE.AdditiveBlending, depthWrite: false }));
phoneGlow.position.set(0, -.92, .42); raka.elbowR.add(phoneGlow);
const tissue = add(sinta.elbowR, block(.58, .08, .58, { r: .02 }), '#ffffff', 0, -.85, .32);
const glassCup = add(bram.elbowR, tube(.22, .6), '#cfe9ff', 0, -.9, .35);
const paperTex = paint(128, 128, (g) => { g.fillStyle = '#e9e4d6'; g.fillRect(0, 0, 128, 128); const r = rng(3); g.fillStyle = '#6d6a62'; for (let y = 6; y < 128; y += 9) for (let x = 6; x < 120; x += 14) g.fillRect(x, y, 5 + r() * 7, 3); g.fillStyle = '#3d3b36'; g.fillRect(8, 8, 52, 20); });
const box = add(scene, block(1.2, 1.0, 1.2, { r: .08 }), plastic('#ffffff', { map: paperTex }));
add(box, block(.5, .2, .3, { r: .05 }), '#c0392b', 0, .52, 0);
const drops = Array.from({ length: 18 }, (_, i) => { const r = rng(40 + i), m = add(scene, ball(.09 + r() * .09), i % 3 === 0 ? glowing('#f0a83a', 1.3) : '#c97b24'); return { m, vx: (r() - .5) * 4.2, vy: 2.2 + r() * 3.6, vz: .4 + r() * 2.6 }; });
const coins = Array.from({ length: 10 }, (_, i) => { const r = rng(70 + i), m = add(scene, tube(.22, .065, { seg: 16 }), glowing('#ffd84d', 1.25)); return { m, x: -.4 + r() * 2.5, z: 2.5 + r() * 1.4, d: r() * .14, spin: 12 + r() * 8 }; });

// ---------- sistem gerak luwes (napas, ayunan tubuh, squash-stretch, transisi halus)
function idleP(t, s = 0, o = {}) {
  const br = Math.sin(t * 2.5 + s), sw = Math.sin(t * 1.25 + s * 1.7);
  return {
    ...REST,
    sq: 1 + .014 * br,
    lean: 1.2 * br,
    roll: 1.8 * sw,
    twist: 2.5 * Math.sin(t * .9 + s),
    armL: [3 * sw, 6 + br, 10 + 2 * br],
    armR: [-3 * sw, 6 + br, 10 - 2 * br],
    legL: [1.5 * sw, 2, 4 + 2 * Math.max(0, sw)],
    legR: [-1.5 * sw, 2, 4 + 2 * Math.max(0, -sw)],
    head: [1.8 * br, 5 * Math.sin(t * 1.1 + s), 2 * sw],
    face: blinkFace(t, s, 'smile'),
    ...o,
  };
}
function walkP(t, speed = 7.2, s = 0, o = {}) {
  const ph = t * speed + s, sn = Math.sin(ph), cs = Math.cos(ph), step = Math.abs(sn);
  return {
    ...REST,
    y: .14 * step,
    sq: 1 - .035 * (1 - step),
    lean: 4 + 2.5 * step,
    twist: 10 * sn,
    roll: 3.5 * cs,
    legL: [36 * sn, 2, 8 + 32 * Math.max(0, cs)],
    legR: [-36 * sn, 2, 8 + 32 * Math.max(0, -cs)],
    armL: [-28 * sn, 7, 14 + 14 * Math.max(0, -sn)],
    armR: [28 * sn, 7, 14 + 14 * Math.max(0, sn)],
    head: [-2 + 2.5 * step, -6 * sn, -2 * cs],
    face: blinkFace(t, s, 'smile'),
    ...o,
  };
}

const HOLD_L = [22, 6, 68], HOLD_R = [22, 6, 68];
const kStart = T.kneel, kPick = T.kneel + 1.5, kEnd = T.senyum - .4;

// ---------- RAKA (disamar)
function rakaP(t) {
  const standHold = (x, yaw = 0, face = blinkFace(t, 0, 'smile')) => idleP(t, 0, {
    x, z: 1.5, yaw, face,
    armL: [22 + 1.5 * Math.sin(t * 2.5), 6, 68],
    armR: [22 + 1.5 * Math.sin(t * 2.5), 6, 68],
    head: [1.5 * Math.sin(t * 2.2), 12 * Math.sin(t * .85), 2.5 * Math.sin(t * 1.1)],
  });

  // 1. Masuk lobi dengan santai menoleh kanan-kiri, lalu perlahan berhenti di z=1.5
  if (t < 8.6) {
    const prog = smooth(0, 8.2, t);
    const z = lerp(-14, 1.5, prog), x = .35 * Math.sin(t * .8) * (1 - smooth(6.8, 8.2, t));
    const look = 26 * Math.sin(t * 1.15), bob = 4 * Math.sin(t * 7.2);
    const w = walkP(t, 7.2, 0, { x, z, armL: [22 + bob, 6, 68 - bob], armR: [22 - bob, 6, 68 + bob], head: [0, look, 2 * Math.sin(t * 1.1)], face: blinkFace(t, 0, 'smile') });
    return t < 7.3 ? w : blend(w, standHold(0), t, 7.3, 8.5);
  }
  // 2. Berdiri santai & close-up menyamar
  if (t < T.brak) {
    const lookBram = t > B[2] + .8 ? smooth(B[2] + .8, B[2] + 2.0, t) * -28 : 0;
    const p = standHold(0, lookBram * .35, blinkFace(t, 0, t > B[1] && t < B[2] ? 'grin' : 'smile'));
    p.head = [p.head[0] - (t > B[1] && t < B[2] ? 3 : 0), lookBram || p.head[1], p.head[2]];
    return p;
  }
  // 3. BRAK! Tersenggol Bram -> mundur terhuyung + kaget, lalu kembali tenang
  const a = t - T.brak;
  const calm = (x = .95, yaw = -14) => idleP(t, 2, {
    x, z: 1.5, yaw,
    armL: [6 + 2 * Math.sin(t * 2.2), 8, 12],
    armR: [4 - 2 * Math.sin(t * 2.2), 8, 12],
    head: [2 * Math.sin(t * 1.8), -10 + 5 * Math.sin(t * .9), 2 * Math.sin(t * 1.2)],
    face: blinkFace(t, 2, 'smile'),
  });
  if (a < 1.85) {
    const recoil = Math.sin(Math.PI * clamp(a / .85));
    const hitPose = {
      ...REST, x: lerp(0, .95, easeOut(clamp(a / .45))), z: 1.5 + .25 * recoil, yaw: -16 * easeOut(clamp(a / .4)),
      lean: -20 * recoil, side: 14 * recoil, twist: -18 * recoil, sq: 1 - .1 * Math.sin(Math.PI * clamp(a / .35)),
      armL: [62 * recoil, 42 * recoil + 10, 26], armR: [54 * recoil, 46 * recoil + 10, 22],
      legL: [-18 * recoil, 4, 24 * recoil], legR: [24 * recoil, 4, 28 * recoil],
      head: [-10 * recoil, -22 * recoil, 10 * recoil], face: a < .55 ? 'wince' : 'shock',
    };
    return a < .95 ? hitPose : blend(hitPose, calm(), t, T.brak + .95, T.brak + 1.85);
  }
  // 4. Tenang saat dihina Bram & diputus Nadia
  if (t < kStart) {
    const p = calm(.95, t > T.nadia ? -24 : -18);
    if (t > T.selesai && t < T.marah) { p.head = [6, -18, 4]; p.face = 'smile'; }
    return p;
  }
  // 5. Berlutut pelan memungut kotak kado yang penyok + dibantu Sinta
  const kneelPose = {
    ...POSES.crouch(), x: .95, z: 1.5, yaw: t > T.sinta + .5 ? 20 * smooth(T.sinta + .5, T.sinta + 1.4, t) : -6,
    armL: [34, 4, 52], armR: [34, 4, 52],
    lean: 22 + 2 * Math.sin(t * 2.5), sq: .95 + .012 * Math.sin(t * 2.5),
    head: [t > T.sinta + .8 ? -4 : 16, t > T.sinta + .8 ? 22 : 0, 4 * Math.sin(t * 2)],
    face: blinkFace(t, 3, 'smile'),
  };
  if (t < kEnd) {
    const down = smooth(kStart, kStart + .75, t);
    const up = smooth(kEnd - .75, kEnd, t);
    if (up > 0) return mix(kneelPose, standHold(.95, 18, 'smile'), up);
    return mix(calm(.95, -18), kneelPose, down);
  }
  // 6. Tersenyum hangat mengangguk ke Sinta -> kembali berdiri tenang saat Bram lempar koin
  if (t < T.santai - .4) {
    const nod = win(t, T.senyum, T.senyum + 2.0) ? 14 * Math.sin((t - T.senyum) * Math.PI * 1.6) : 0;
    const yaw = t < B[4] ? lerp(20, 24, smooth(kEnd, T.senyum + .8, t)) : -18;
    const p = standHold(.95, yaw, blinkFace(t, 4, t > T.koin && t < T.diam ? 'focus' : 'smile'));
    p.head = [nod + (t > T.koin && t < T.tunjuk ? 18 : 0), t < B[4] ? 16 : -14, 0];
    return p;
  }
  // 7. Santai menepuk debu di bahu kirinya sambil tersenyum tipis!
  const brushEnd = T.ponsel - .45;
  const relaxed = idleP(t, 5, { x: .95, z: 1.5, yaw: -10, armL: [8, 8, 16], armR: [8, 8, 16], face: 'grin', head: [-3, -6, 3] });
  if (t < brushEnd) {
    const b = t - T.santai;
    const pat = Math.sin(Math.max(0, b - .35) * 9.5);
    const brushPose = idleP(t, 5, {
      x: .95, z: 1.5, yaw: -6, lean: -4, twist: -8,
      armL: [6, 8, 14],
      armR: [68 + 10 * pat, -24 + 8 * pat, 112 - 12 * pat],
      head: [8, -16, -6], face: 'grin',
    });
    const inK = smooth(T.santai - .3, T.santai + .35, t);
    const outK = smooth(brushEnd - .5, brushEnd, t);
    const p = mix(standHold(.95, -12, 'smile'), brushPose, inK);
    return outK > 0 ? mix(p, relaxed, outK) : p;
  }
  // 8. Mengambil ponsel emas dari saku celana lalu mengangkatnya di depan dada agar terlihat jelas!
  const pocketPose = idleP(t, 6, { x: .95, z: 1.5, yaw: -10, lean: 4, twist: 8, armL: [4, 8, 12], armR: [-8, 14, 42], head: [14, 12, 0], face: 'focus' });
  const talking = win(t, T.batal, T.batal + .82) || win(t, T.konvoi, T.konvoi + 1.8) || win(t, T.limamenit, T.limamenit + 1.9);
  const phonePose = idleP(t, 6, {
    x: .95, z: 1.5, yaw: -14, lean: -2, twist: -8,
    armL: [6, 8, 18],
    armR: [66 + (talking ? 4 * Math.sin(t * 10) : 0), -22, 62],
    head: [2 + (talking ? 2.5 * Math.sin(t * 11) : 0), 10, 0],
    face: talking ? (Math.sin(t * 18) > -.1 ? 'go' : 'focus') : blinkFace(t, 6, 'focus'),
  });
  if (t < T.ponsel + .15) return blend(relaxed, pocketPose, t, brushEnd, T.ponsel + .05);
  return blend(pocketPose, phonePose, t, T.ponsel + .05, T.ponsel + .65);
}

// ---------- KOTAK KADO KORAN (mengikuti tangan Raka secara natural di depan perut)
function boxP(t, R) {
  const y0 = R.y || 0;
  const held = { x: R.x + Math.sin((R.yaw || 0) * D) * .96, y: y0 + 2.42, z: R.z + Math.cos((R.yaw || 0) * D) * .96, rz: 0, sy: 1 };
  if (t < T.brak) return held;
  const a = t - T.brak, f = clamp(a / .48);
  const floorP = { x: 1.15, y: .5, z: 3.05, rz: 15, sy: .82 };
  if (t < kPick) {
    const y = .5 + 1.92 * (1 - f * f) + (a > .48 ? .48 * Math.max(0, Math.sin((a - .48) * 10)) * Math.exp(-(a - .48) * 3.4) : 0);
    return { x: lerp(held.x, floorP.x, easeOut(f)), y, z: lerp(held.z, floorP.z, easeOut(f)), rz: lerp(0, 15, f), sy: lerp(1, .82, f) };
  }
  const heldD = { ...held, y: y0 + 2.38, sy: .85, rz: 6 };
  if (t < T.santai - .3) {
    const k = smooth(kPick, kPick + .95, t);
    return { x: lerp(floorP.x, heldD.x, k), y: lerp(floorP.y, heldD.y, k), z: lerp(floorP.z, heldD.z, k), rz: lerp(15, 6, k), sy: .84 };
  }
  const putK = smooth(T.santai - .3, T.santai + .35, t);
  return { x: lerp(heldD.x, 2.35, putK), y: lerp(heldD.y, .46, putK), z: lerp(heldD.z, 2.25, putK), rz: lerp(6, 10, putK), sy: .84 };
}

// ---------- BRAM (Manajer Sombong)
function bramP(t) {
  if (t < B[2]) return null;
  const smugIdle = (x, yaw = 18, face = 'grin') => idleP(t, 1, {
    x, z: 1.5, yaw, lean: -5, face,
    armL: [14, 18, 28], armR: [6, 10, 16],
    head: [-6, -4 + 4 * Math.sin(t * 1.1), 2 * Math.sin(t * 1.3)],
  });

  // 1. Masuk angkuh, merapikan dasi (tangan kiri) & membawa gelas (tangan kanan) sampai menabrak bahu Raka!
  if (t < T.brak) {
    const k = clamp((t - B[2]) / (T.brak - B[2]));
    const fixTie = t >= B[2] + 3.0 && t < T.brak - .45;
    const patTie = fixTie ? 8 * Math.sin(t * 9) : 0;
    return walkP(t, 7.0, 1, {
      x: lerp(-11.5, -1.35, k), z: 1.5, yaw: 68 * (1 - smooth(T.brak - .6, T.brak, t)) + 20 * smooth(T.brak - .6, T.brak, t),
      lean: -5, face: 'grin', head: [-6, -8, 0],
      armL: fixTie ? [64 + patTie, -26, 118] : [-18 * Math.sin(t * 7), 8, 14],
      armR: [76, 8, 92],
    });
  }
  // 2. Menyenggol bahu Raka dengan sengaja -> langkah santai ke -1.95
  if (t < T.brak + 1.2) {
    const a = t - T.brak, b = Math.sin(Math.PI * clamp(a / .65));
    const bump = {
      ...REST, x: lerp(-1.35, -1.9, smooth(.35, 1.2, a)), z: 1.5, yaw: 34,
      lean: 12 * b - 4, twist: 34 * b, side: -10 * b,
      armL: [24, 20, 32], armR: [95 * b + 65 * (1 - b), 18, 70],
      head: [-4, 14, -6 * b], face: 'grin',
    };
    return a < .65 ? bump : blend(bump, smugIdle(-1.9, 26), t, T.brak + .65, T.brak + 1.2);
  }
  // 3. Tertawa keras! ("Bram malah tertawa keras!")
  if (t < T.hei) {
    const laughOn = smooth(T.tawa - .3, T.tawa + .2, t);
    const laughPose = idleP(t, 1, {
      x: -1.9, z: 1.5, yaw: 28,
      lean: -15 - 3 * Math.sin(t * 14), roll: 5 * Math.sin(t * 11),
      armL: [34, 28, 72], armR: [62, 16, 82],
      head: [-22 + 5 * Math.sin(t * 14), 6, 4 * Math.sin(t * 11)],
      face: Math.sin(t * 14) > -.2 ? 'happy' : 'grin',
    });
    return mix(smugIdle(-1.9, 26), laughPose, laughOn);
  }
  // 4. Menghina Raka ("Hei pengemis, salah tempat! Bau bajumu...")
  if (t < T.tamu + 1.6) {
    const talk = win(t, T.hei, 43.35) || win(t, 43.7, 45.4);
    const waveNose = win(t, 43.7, 45.4);
    const insult = {
      ...POSES.point(t, 1), x: -1.9, z: 1.5, yaw: 44,
      armL: waveNose ? [82, 12, 95 + 16 * Math.sin(t * 14)] : [22, 22, 32],
      armR: [86 + (talk ? 8 * Math.sin(t * 14) : 0), 6, 10],
      face: talk ? (Math.sin(t * 17) > 0 ? 'yell2' : 'yell') : 'grin',
    };
    return t < T.hei + .35 ? blend(smugIdle(-1.9, 28), insult, t, T.hei, T.hei + .35) : insult;
  }
  // 5. Nadia mendekat & menggandeng lengan Bram (Adegan 4, jarak rapi tanpa clipping)
  if (t < B[5]) {
    const p = smugIdle(-1.8, 20, t > T.selesai && t < T.marah ? 'happy' : 'grin');
    p.armL = [12, 10, 22];
    return p;
  }
  // 6. Adegan 6: Bram kembali menghampiri dengan wajah kesal ("Tidak lama kemudian, Bram kembali menghampiri...")
  if (t < T.koin - .45) {
    const wk = clamp((t - B[5]) / 2.2);
    const walkBack = walkP(t, 7.6, 2, { x: lerp(-4.8, -1.75, wk), z: 1.5, yaw: lerp(72, 34, smooth(1.6, 2.2, t - B[5])), lean: 8, face: 'focus', head: [4, 0, 0] });
    const annoyed = idleP(t, 2, { x: -1.75, z: 1.5, yaw: 34, lean: 6, armL: [18, 14, 34], armR: [16, 14, 30], face: 'focus', head: [4, 8, -4] });
    return wk < 1 ? walkBack : blend(walkBack, annoyed, t, B[5] + 2.0, B[5] + 2.5);
  }
  // 7. Melempar uang receh ke lantai! (wind-up -> lempar pas T.koin = 88.94s)
  if (t < T.tunjuk) {
    const a = t - (T.koin - .45);
    const wind = smooth(0, .4, a), thr = smooth(.45, .78, a);
    return idleP(t, 2, {
      x: -1.75, z: 1.5, yaw: 36,
      lean: lerp(-8, 16, thr) * wind, twist: lerp(-24, 28, thr) * wind,
      armL: [18, 14, 34],
      armR: [lerp(20, lerp(148, 28, thr), wind), 14, lerp(40, lerp(58, 12, thr), wind)],
      head: [lerp(-6, 12, thr), 10, 0], face: thr > .2 ? 'yell' : 'focus',
    });
  }
  // 8. Menunjuk pintu keluar di belakang (-z) lalu membual angkuh!
  if (t < T.ambil) {
    const k = smooth(T.tunjuk, T.tunjuk + .45, t);
    const backK = smooth(T.tunjuk + 1.5, T.ambil - .1, t);
    const pointExit = idleP(t, 2, {
      x: -1.75, z: 1.5, yaw: -148, lean: 6, twist: -18,
      armL: [14, 14, 24], armR: [90 + 6 * Math.sin(t * 11), 10, 12],
      head: [-4, 26, 0], face: 'grin',
    });
    return backK > 0 ? mix(pointExit, smugIdle(-1.75, 34, 'grin'), backK) : mix(smugIdle(-1.75, 36, 'focus'), pointExit, k);
  }
  // 9. Dialog "Ambil itu... mengangkatku jadi Direktur. Jadi, enyah dari sini!"
  if (t < T.diam) {
    const talk = win(t, T.ambil, 94.25) || win(t, 94.43, 97.3) || win(t, T.enyah, 98.9);
    const shoo = win(t, T.enyah, 99.1);
    return idleP(t, 2, {
      x: -1.75, z: 1.5, yaw: 38, lean: shoo ? 10 : -5,
      twist: shoo ? 18 * Math.sin(t * 12) : 6 * Math.sin(t * 5),
      armL: [18, 14, 34],
      armR: shoo ? [92, 22 + 24 * Math.sin(t * 14), 18] : [68 + 10 * Math.sin(t * 9), 14, 32],
      head: [-6 + (talk ? 4 * Math.sin(t * 14) : 0), 8, 0],
      face: talk ? (Math.sin(t * 18) > 0 ? 'yell2' : 'yell') : 'grin',
    });
  }
  // 10. Konvoi datang -> terkunci kaget/pucat gemetar sampai fade to black (tanpa tangan bertumpuk / senyum!)
  if (t < B[7]) {
    const shockK = smooth(T.konvoi + .4, T.konvoi + 1.3, t);
    const shocked = idleP(t, 2, {
      x: -2.2, z: 1.5, yaw: lerp(20, -140, smooth(T.konvoi + .5, T.konvoi + 1.8, t)),
      lean: -8, armL: [34, 22, 46], armR: [34, 22, 46], head: [-6, 12, 0], face: 'shock',
    });
    return mix(smugIdle(-2.2, 20, 'grin'), shocked, shockK);
  }
  const shiv = Math.sin(t * 22);
  const dread = smooth(B[7] + 1.5, B[7] + 3.2, t);
  return idleP(t, 1, {
    x: -1.55, z: 1.5, yaw: 6, lean: -7 - 2 * dread, roll: 1.6 * shiv * dread, sq: 1 - .02 * dread,
    armL: [28 + 5 * dread, 20 + 6 * dread, 44 + 4 * shiv * dread],
    armR: [28 + 5 * dread, 20 + 6 * dread, 44 - 4 * shiv * dread],
    legL: [4 * dread, 2, 10 * dread + 3 * shiv * dread], legR: [4 * dread, 2, 10 * dread - 3 * shiv * dread],
    head: [-6, 8 + 4 * Math.sin(t * 4) * dread, 2 * shiv * dread],
    face: t > B[7] + 3.0 ? 'worry' : 'shock',
  });
}

// ---------- NADIA (Tunangan Matre)
function nadiaP(t) {
  if (t < B[3]) return null;
  // 1. Berjalan mendekat lalu menggandeng Bram dengan jarak natural (x = -4.15 di sebelah Bram -1.8)
  const arr = T.gandeng + .85;
  const linked = (face = 'sideeye', talking = false) => idleP(t, 3, {
    x: -4.15, z: 1.58, yaw: 28, lean: -3,
    armL: talking ? [42 + 12 * Math.sin(t * 11), 16, 44] : [12, 10, 24],
    armR: [26, -12, 46],
    head: [-5 + (talking ? 3.5 * Math.sin(t * 13) : 0), 18, 4 * Math.sin(t * 2)],
    face,
  });
  if (t < arr) {
    const k = clamp((t - T.nadia) / (arr - T.nadia));
    const wk = walkP(t, 7.6, 3, { x: lerp(-9.5, -4.15, k), z: lerp(-4.5, 1.58, k), yaw: lerp(52, 28, smooth(.7, 1, k)), face: 'sideeye' });
    return k < .82 ? wk : blend(wk, linked(), t, arr - .5, arr);
  }
  // 2. Menatap jijik & berkata "Raka, kita selesai! Aku butuh masa depan jelas..."
  if (t < B[4]) {
    const talking = win(t, T.selesai, 55.55) || win(t, 55.87, 58.45);
    const f = talking ? (Math.sin(t * 17) > 0 ? 'yell' : 'awkward') : (t > T.jijik ? 'sideeye' : 'awkward');
    return linked(f, talking);
  }
  if (t < B[5]) return null;
  // 3. Adegan 6-7: berdiri sinis di belakang Bram, lalu syok saat lampu konvoi datang!
  if (t < B[7]) {
    const shockK = smooth(T.konvoi + .6, T.konvoi + 1.5, t);
    const sh = idleP(t, 3, { x: -4.2, z: 1.3, yaw: 16, lean: -7, armL: [36, 20, 56], armR: [36, 20, 56], head: [-6, -10, 0], face: 'shock' });
    const base = idleP(t, 3, { x: -4.2, z: 1.3, yaw: 24, armL: [18, 8, 42], armR: [18, 8, 42], face: t > T.diam ? 'shock' : 'sideeye' });
    return mix(base, sh, shockK);
  }
  // 4. Cliffhanger: terkunci ekspresi kaget/pucat gemetar sampai fade to black (tanpa tangan bertumpuk!)
  const shiv = Math.sin(t * 22 + 1.2);
  const dread = smooth(B[7] + 1.6, B[7] + 3.2, t);
  return idleP(t, 3, {
    x: 1.55, z: 1.5, yaw: -6, lean: -7 - 2 * dread, roll: 1.6 * shiv * dread, sq: 1 - .02 * dread,
    armL: [32 + 6 * dread, 22 + 6 * dread, 52 + 4 * shiv * dread],
    armR: [32 + 6 * dread, 22 + 6 * dread, 52 - 4 * shiv * dread],
    legL: [4 * dread, 2, 10 * dread + 3 * shiv * dread], legR: [4 * dread, 2, 10 * dread - 3 * shiv * dread],
    head: [-6, -8 - 4 * Math.sin(t * 4) * dread, 2 * shiv * dread],
    face: 'shock',
  });
}

// ---------- SINTA (Pelayan Baik Hati)
function sintaP(t) {
  const ts = T.sinta - 1.2;
  if (t < ts || (t >= B[4] && t < B[5])) return null;
  if (t >= B[5]) {
    const sadK = smooth(T.sinta2 - .2, T.sinta2 + .8, t);
    const norm = idleP(t, 4, { x: 4.3, z: .8, yaw: -32, armL: [18, 6, 40], armR: [18, 6, 40], face: t > T.diam ? 'shock' : 'worry' });
    const sad = idleP(t, 4, { x: 4.3, z: .8, yaw: -32, lean: 12, armL: [22, 4, 48], armR: [22, 4, 48], head: [30, -6, 6], face: 'worry' });
    return mix(norm, sad, sadK);
  }
  // Berjalan mendekati Raka dengan jarak rapi (x = 3.35) dan pose tangan lebih rendah/natural
  const arr = T.sinta + 1.4;
  const wipe = Math.sin(t * 7.0);
  const whisper = win(t, T.bisik, T.senyum);
  const helpPose = {
    ...POSES.crouch(), x: 3.35, z: 1.85, yaw: -60,
    lean: whisper ? 16 : 22,
    armL: [14, 12, 34],
    armR: whisper ? [34, -6, 52] : [44 + 7 * wipe, -10 + 6 * wipe, 48 + 8 * wipe],
    head: whisper ? [6, -14, 6] : [12, -12, 4],
    face: whisper ? (Math.sin(t * 14) > 0 ? 'worry' : 'smile') : 'worry',
  };
  const standWarm = idleP(t, 4, { x: 3.4, z: 1.85, yaw: -54, armL: [16, 6, 38], armR: [16, 6, 38], head: [4, -12, 4], face: blinkFace(t, 4, 'smile') });
  if (t < arr) {
    const k = clamp((t - ts) / (arr - ts));
    const wk = walkP(t, 7.6, 4, { x: lerp(7.8, 3.35, k), z: lerp(-2.2, 1.85, k), yaw: lerp(-45, -60, k), face: 'worry' });
    return k < .78 ? wk : blend(wk, helpPose, t, arr - .55, arr);
  }
  if (t < kEnd - .75) return helpPose;
  return blend(helpPose, standWarm, t, kEnd - .75, kEnd);
}

// ---------- RAKA CEO (Flashback — bergeser ke kanan limusin agar tidak menutupi papan GRAND AURELIA)
function rakaTP(t) {
  const k = t - B[4];
  const walkOut = walkP(t, 6.8, 5, {
    x: lerp(-1.4, 2.2, smooth(.2, 3.2, k)),
    z: lerp(2.8, 5.8, smooth(.2, 3.2, k)),
    yaw: lerp(42, 14, smooth(.2, 3.2, k)),
    face: 'grin',
  });
  const checkWatch = idleP(t, 5, {
    x: 2.2, z: 5.8, yaw: 14, lean: -2, twist: -8,
    armL: [6, 8, 14],
    armR: [62, -18, 92],
    head: [16, -14, 0],
    face: 'grin',
  });
  const turnK = smooth(T.gedung - .2, T.gedung + 1.2, t);
  const admire = idleP(t, 5, {
    x: 2.2, z: 5.8, yaw: lerp(14, 180, turnK), lean: -5,
    armL: [-10, 10, 22], armR: [-10, 10, 22],
    head: [-28 * smooth(T.gedung + .8, T.milik + .5, t), 0, 0],
    face: 'smile',
  });
  if (t < T.turun + .2) return walkOut;
  if (t < T.turun + .8) return blend(walkOut, checkWatch, t, T.turun + .2, T.turun + .8);
  if (t < T.gedung - .3) return checkWatch;
  return blend(checkWatch, admire, t, T.gedung - .3, T.gedung + .5);
}

// ---------- TAMU RESTORAN (variasi tawa & reaksi natural, tidak serempak seperti robot)
function guestP(t, i) {
  const idx = sceneIdx(t);
  if (idx === 4) return null;
  const lf = win(t, 0, B[1]) || win(t, T.tawa, T.tamu + 2.0) || win(t, T.selesai, T.selesai + 4.2);
  const shock = t >= T.diam - .2;
  const yaw = GP[i][0] < 0 ? 58 : -58;
  const ph = i * 1.47;
  if (shock) {
    const sK = smooth(T.diam - .2, T.diam + .4, t);
    const sh = idleP(t, ph, { x: GP[i][0], z: GP[i][1], yaw, lean: -7, armL: [46, 22, 68], armR: [46, 22, 68], head: [-6, (i % 2 ? 10 : -10), 0], face: 'shock' });
    return mix(idleP(t, ph, { x: GP[i][0], z: GP[i][1], yaw }), sh, sK);
  }
  if (lf) {
    const b = Math.sin(t * (9.5 + (i % 3) * 1.4) + ph);
    const pt = i % 2 === 0;
    return idleP(t, ph, {
      x: GP[i][0], z: GP[i][1], yaw,
      lean: pt ? 6 + 3 * b : -6 + 4 * b,
      roll: 5 * Math.sin(t * 5 + ph),
      armL: [pt ? 34 : 110 + 20 * b, 24, pt ? 54 : 34],
      armR: [pt ? 88 + 8 * b : 110 - 20 * b, pt ? 8 : 24, pt ? 12 : 34],
      head: [-8 + 5 * b, 0, 5 * b],
      face: b > -.1 ? 'happy' : 'grin',
    });
  }
  return idleP(t, ph, { x: GP[i][0], z: GP[i][1], yaw });
}

// ---------- kamera per adegan (disesuaikan dengan timestamp akurat vo.wav)
const CAMS = [
  [[B[0], [0, 6, 17, 0, 4.2, -7]], [8.3, [.8, 5, 10.5, 0, 4, -1.5]], [B[1], [1.2, 5.2, 8.2, .2, 4.6, .5]]],
  [[B[1], [1.5, 4.8, 6.5, 0, 4.6, 1.5]], [B[2], [.7, 4.7, 5.1, 0, 4.6, 1.5]]],
  [[B[2], [-8.2, 1.8, 9.5, -8.5, 4.3, 1.5]], [30.2, [-3.0, 2.2, 9.8, -3.2, 4.3, 1.5]], [T.brak - .1, [-.4, 4.6, 9.0, -.4, 3.6, 1.5]], [36.0, [.2, 4.4, 9.5, -.2, 3.6, 1.5]], [B[3], [-.6, 5.0, 10.0, -1.0, 4.2, 1.5]]],
  [[B[3], [-2.8, 5.2, 11.8, -2.8, 4.2, 1.4]], [T.selesai, [-2.2, 4.9, 10.2, -2.5, 4.5, 1.5]], [T.marah, [.4, 4.8, 8.4, .8, 4.4, 1.5]], [T.kneel + .4, [1.5, 3.7, 9.6, 1.2, 2.7, 1.8]], [T.sinta + 1.2, [1.9, 3.6, 9.8, 1.8, 2.6, 1.8]], [B[4], [1.7, 4.2, 9.4, 1.6, 3.8, 1.7]]],
  [[B[4], [7.8, 5.0, 23.5, -.8, 4.6, -2.5]], [T.turun + 1.0, [5.8, 4.6, 19.5, .4, 5.2, 1.0]], [T.gedung, [4.2, 4.6, 25.5, 0, 14, -22]], [T.milik + 1.2, [2.4, 4.2, 30.0, 0, 34, -34]], [B[5], [2.0, 4.0, 32.0, 0, 42, -34]]],
  [[B[5], [.2, 6.4, 13.5, -.4, 3.8, 1.5]], [T.koin, [.4, 8.6, 15.8, .3, 2.4, 1.8]], [T.ambil, [-.4, 5.2, 11.2, -.8, 4.1, 1.5]], [B[6], [.8, 4.8, 11.8, 1.2, 3.6, 1.2]]],
  [[B[6], [.6, 4.9, 10.2, .9, 4.2, 1.5]], [T.ponsel, [1.0, 4.6, 9.8, 1.2, 4.0, 1.5]], [T.batal, [.8, 4.6, 9.2, 1.0, 4.1, 1.5]], [B[7], [.4, 4.7, 9.4, .5, 4.3, 1.5]]],
  [[B[7], [0, 4.6, 9.2, 0, 4.4, 1.5]], [B[8], [0, 4.6, 6.6, 0, 4.5, 1.5]]],
];

// ---------- overlay sinematik + teks efek dramatis + subtitle karaoke + kartu penutup
const root = document.getElementById('root');
const vigEl = document.createElement('div'); vigEl.style.cssText = 'position:absolute;inset:0;pointer-events:none;background:radial-gradient(ellipse at center,rgba(0,0,0,0) 52%,rgba(0,0,0,.58) 100%);opacity:.25;'; root.appendChild(vigEl);
const barTop = document.createElement('div'); barTop.style.cssText = 'position:absolute;left:0;right:0;top:0;height:0px;background:#05060a;pointer-events:none;'; root.appendChild(barTop);
const barBot = document.createElement('div'); barBot.style.cssText = 'position:absolute;left:0;right:0;bottom:0;height:0px;background:#05060a;pointer-events:none;'; root.appendChild(barBot);
const flashEl = document.createElement('div'); flashEl.style.cssText = 'position:absolute;inset:0;background:#fff7e0;opacity:0;pointer-events:none;'; root.appendChild(flashEl);

const calloutEl = document.createElement('div');
calloutEl.style.cssText = "position:absolute;left:70px;right:70px;top:240px;text-align:center;pointer-events:none;font:800 72px/1.1 'Montserrat',sans-serif;display:none;";
const calloutBox = document.createElement('span');
calloutBox.style.cssText = 'display:inline-block;padding:18px 42px;border-radius:26px;letter-spacing:.03em;text-shadow:0 5px 0 rgba(0,0,0,.55),0 12px 28px rgba(0,0,0,.55);box-shadow:0 16px 40px rgba(0,0,0,.45);';
calloutEl.appendChild(calloutBox); root.appendChild(calloutEl);

const CALLOUTS = [
  { t0: 18.8, t1: 20.8, text: '0 ROBUX?!', bg: 'linear-gradient(135deg,#ff3b30,#d91e2a)', col: '#fff', brd: '4px solid #ffd400', tilt: -3, shake: 0 },
  { t0: T.brak, t1: T.brak + 1.65, text: 'BRAK!!', bg: 'linear-gradient(135deg,#ff2d20,#b80d0d)', col: '#ffe14d', brd: '5px solid #fff', tilt: -5, shake: 12, size: 96 },
  { t0: T.selesai, t1: T.selesai + 1.8, text: '"KITA SELESAI!"', bg: 'rgba(18,12,20,.88)', col: '#ff5252', brd: '4px solid #ff5252', tilt: 2, shake: 4, size: 64 },
  { t0: T.flash + .15, t1: 75.5, text: '1 JAM SEBELUMNYA...', bg: 'rgba(8,14,34,.82)', col: '#ffd86b', brd: '3px solid #ffd86b', tilt: 0, shake: 0, size: 46, top: 190 },
  { t0: T.milik, t1: B[5] - .15, text: 'PEMILIK ASLI!', bg: 'linear-gradient(135deg,#f5c542,#c98a12)', col: '#141008', brd: '4px solid #fff7d1', tilt: -2, shake: 0, size: 76 },
  { t0: T.ponsel, t1: T.ponsel + 2.1, text: 'PONSEL EMAS', bg: 'linear-gradient(135deg,#241c08,#47360d)', col: '#ffd86b', brd: '4px solid #ffd86b', tilt: 2, shake: 0, size: 64 },
  { t0: T.batal, t1: T.batal + 2.3, text: 'PROMOSI DIBATALKAN!', bg: 'linear-gradient(135deg,#c9182b,#7a0917)', col: '#ffd86b', brd: '4px solid #ffd86b', tilt: -2, shake: 5, size: 58 },
];
let callKey = -1;
function drawCallouts(t) {
  let k = -1; for (let i = 0; i < CALLOUTS.length; i++) if (t >= CALLOUTS[i].t0 && t < CALLOUTS[i].t1) { k = i; break; }
  if (k < 0) { calloutEl.style.display = 'none'; callKey = -1; return; }
  const c = CALLOUTS[k], a = t - c.t0, rem = c.t1 - t;
  if (k !== callKey) {
    callKey = k; calloutEl.style.display = '';
    calloutEl.style.top = (c.top || 240) + 'px';
    calloutBox.textContent = c.text;
    calloutBox.style.background = c.bg; calloutBox.style.color = c.col; calloutBox.style.border = c.brd;
    calloutBox.style.fontSize = (c.size || 72) + 'px';
  }
  const pop = a < .22 ? lerp(.55, 1, back(a / .22)) : 1 + .02 * Math.sin(a * 8);
  const out = rem < .22 ? smooth(0, .22, rem) : 1;
  const shk = c.shake ? Math.sin(a * 55) * c.shake * Math.exp(-a * 5.5) : 0;
  calloutEl.style.opacity = clamp(a / .08) * out;
  calloutBox.style.transform = `translate(${shk.toFixed(1)}px,${(shk * .4).toFixed(1)}px) rotate(${c.tilt}deg) scale(${(pop * lerp(.88, 1, out)).toFixed(3)})`;
}

const subEl = document.createElement('div');
subEl.style.cssText = "position:absolute;left:56px;right:56px;top:1275px;text-align:center;font:800 54px/1.32 'Montserrat',sans-serif;color:#fff;pointer-events:none;";
const pill = document.createElement('span');
pill.style.cssText = 'display:inline-flex;flex-wrap:wrap;justify-content:center;align-items:baseline;column-gap:18px;row-gap:6px;max-width:100%;background:linear-gradient(180deg,rgba(14,14,22,.82),rgba(8,8,14,.9));border:2px solid rgba(255,212,0,.32);border-radius:36px;padding:18px 36px;box-shadow:0 14px 36px rgba(0,0,0,.48);text-shadow:0 3px 0 #000,0 -2px 0 #000,2px 0 0 #000,-2px 0 0 #000,0 6px 14px rgba(0,0,0,.7);';
subEl.appendChild(pill); root.appendChild(subEl);

const fadeEl = document.createElement('div');
fadeEl.style.cssText = "position:absolute;inset:0;background:radial-gradient(circle at center,#181208 0%,#050508 75%);opacity:0;display:flex;align-items:center;justify-content:center;font-family:'Montserrat',sans-serif;text-align:center;padding:0 80px;pointer-events:none;";
fadeEl.innerHTML = `<div id="endCard" style="opacity:0;transform:scale(.9)">
  <div style="display:inline-block;font:800 30px/1 'Montserrat',sans-serif;letter-spacing:.18em;color:#141008;background:#ffd24a;padding:12px 28px;border-radius:999px;margin-bottom:34px">EPISODE 1 SELESAI</div>
  <div style="font:800 84px/1.12 'Montserrat',sans-serif;color:#ffd24a;text-shadow:0 8px 32px rgba(255,210,74,.38)">BERSAMBUNG KE<br>EPISODE 2</div>
  <div style="width:220px;height:6px;background:linear-gradient(90deg,transparent,#ffd24a,transparent);margin:34px auto"></div>
  <div style="font:800 38px/1.35 'Montserrat',sans-serif;color:#fff;opacity:.92">Tulis tebakanmu di kolom komentar!</div>
</div>`;
root.appendChild(fadeEl);
const endCard = fadeEl.querySelector('#endCard');

let subKey = -2, wordSpans = [], wordRanges = [];
function subs(t) {
  let k = -1; for (let i = 0; i < SUBS.length; i++) if (t >= SUBS[i].t0 && t < SUBS[i].t1) { k = i; break; }
  if (t >= B[8] - 1.35) k = -1;
  if (k !== subKey) {
    subKey = k; subEl.style.display = k < 0 ? 'none' : '';
    if (k >= 0) {
      const ws = SUBS[k].w;
      const tot = ws.reduce((s, [w]) => s + w.length + 1, 0);
      let acc = 0; wordRanges = [];
      pill.innerHTML = ws.map(([w, h], idx) => {
        const p0 = acc / tot; acc += w.length + 1; const p1 = acc / tot;
        wordRanges.push([p0, p1, h]);
        return `<span data-i="${idx}" style="display:inline-block;padding:0 2px;color:${h ? '#ffd400' : '#ffffff'}">${w}</span>`;
      }).join('');
      wordSpans = Array.from(pill.querySelectorAll('span'));
    }
  }
  if (k >= 0) {
    const s = SUBS[k], a = t - s.t0, dur = Math.max(.1, s.t1 - s.t0), prog = clamp(a / dur);
    const pop = a < .14 ? lerp(.88, 1, back(a / .14)) : 1;
    const dy = a < .12 ? lerp(12, 0, easeOut(a / .12)) : 0;
    pill.style.transform = `translateY(${dy.toFixed(1)}px) scale(${pop.toFixed(3)})`;
    wordSpans.forEach((sp, idx) => {
      const [p0, p1, h] = wordRanges[idx], active = prog >= p0 && prog < p1 + .02;
      if (active) {
        sp.style.color = h ? '#ff9f1c' : '#ffe347';
        sp.style.transform = 'scale(1.06) translateY(-2px)';
      } else {
        sp.style.color = h ? '#ffd400' : (prog >= p1 ? '#ffffff' : 'rgba(255,255,255,.86)');
        sp.style.transform = 'scale(1)';
      }
    });
  }
}

// ---------- helper camera shake & flash deterministik
function shakeAt(t, t0, amp, dur = .65, freq = 42) {
  const a = t - t0; if (a < 0 || a > dur) return [0, 0];
  const d = Math.exp(-a * (5.0 / dur)) * amp;
  return [Math.sin(a * freq) * d, Math.cos(a * freq * 1.37) * d * .85];
}
function flashPulse(t, t0, peak = .85, dur = .55) {
  const a = t - t0; if (a < -.08 || a > dur) return 0;
  return a < 0 ? peak * smooth(-.08, 0, a) : peak * Math.exp(-a * (5.5 / dur));
}

// ---------- satu frame
const hide = (k, v) => { k.root.visible = v; };
function renderAt(t) {
  const i = sceneIdx(t), interior = i !== 4;
  room.group.visible = lobby.visible = interior; ext.visible = !interior;
  // cahaya
  if (!interior) {
    scene.background.set('#060e28'); stage.sun.color.set('#9ab8ff'); stage.sun.intensity = 1.22; stage.hemi.intensity = .96;
  } else {
    const k = smooth(T.konvoi - .8, T.konvoi + 1.8, t);
    scene.background.set('#2a1d12'); stage.sun.color.set('#ffe2b4').lerp(new THREE.Color('#a8c4ff'), k * .8);
    stage.sun.intensity = lerp(1.38, 1.02, k); stage.hemi.intensity = lerp(1.18, .92, k);
  }
  if (interior) {
    goldDust.forEach((p) => {
      p.m.position.set(p.x + Math.sin(t * p.sp + p.ph) * .35, p.y + Math.cos(t * p.sp * .7 + p.ph) * .28, p.z);
      p.m.scale.setScalar(.75 + .35 * Math.sin(t * 2.4 + p.ph));
    });
  } else {
    stars.forEach((s) => { s.m.scale.setScalar(.7 + .45 * Math.sin(t * s.sp + s.ph)); });
    beams.forEach(({ piv, idx }) => { piv.rotation.z = (idx === 0 ? .28 : -.28) + Math.sin(t * .75 + idx * 2.1) * .26; });
    watchGlow.scale.setScalar(.85 + .35 * Math.sin(t * 8));
  }
  // tokoh & properti
  const R = rakaP(t); const rk = interior && t < B[7]; hide(raka, rk); if (rk) pose(raka, R);
  stain.visible = t >= T.brak + .15;
  const phOn = t >= T.ponsel; phone.visible = phoneGlow.visible = phOn;
  if (phOn) { const s = 1.0 + .35 * Math.sin(t * 9); phoneGlow.scale.set(s, s, 1); }
  const bp = boxP(t, R); box.visible = rk; box.position.set(bp.x, bp.y, bp.z); box.rotation.set(0, .2, bp.rz * D); box.scale.set(1, bp.sy, 1);
  const bP = bramP(t); hide(bram, interior && !!bP); if (bP && interior) pose(bram, bP);
  glassCup.visible = t >= B[2] && t < T.brak + 2.2;
  const nP = nadiaP(t); hide(nadia, interior && !!nP); if (nP && interior) pose(nadia, nP);
  const sP = sintaP(t); hide(sinta, interior && !!sP); if (sP && interior) pose(sinta, sP);
  tissue.visible = t >= T.sinta - 1.0 && t < kEnd - .2;
  hide(rakaT, !interior); if (!interior) pose(rakaT, rakaTP(t));
  guests.forEach((g) => { const p = guestP(t, g.i); hide(g, interior && !!p); if (p && interior) pose(g, p); });
  // tetesan minuman (tepat saat Brak!) & koin logam (tepat saat Bram melempar!)
  drops.forEach((d) => {
    const raw = t - T.brak;
    const a = raw < .4 ? raw * .65 : .26 + (raw - .4);
    d.m.visible = raw > 0 && raw < 3.4;
    if (d.m.visible) d.m.position.set(R.x + .1 + d.vx * a * .5, Math.max(.12, 3.6 + d.vy * a - 7 * a * a), 1.8 + d.vz * a * .6);
  });
  coins.forEach((c) => {
    const a = t - (T.koin + .15) - c.d; c.m.visible = interior && a > 0;
    if (c.m.visible) { const f = clamp(a / .52); c.m.position.set(lerp(-1.4, c.x, f), .1 + 2.4 * 4 * f * (1 - f) + (a > .52 ? .28 * Math.max(0, Math.sin((a - .52) * 10)) * Math.exp(-(a - .52) * 4) : 0), lerp(2.1, c.z, f)); c.m.rotation.set(f < 1 ? a * c.spin : 0, a * 2, 0); }
  });
  // konvoi + flare + strobo VIP
  const ka = t - (T.konvoi - .25);
  lights.forEach(({ m, k, s }) => { const a = ka - k * .85, f = easeOut(a / 6.5), sc = lerp(.5, 4.6, f), x = [-2.8, 0, 2.8][k]; m.visible = a > 0; m.scale.set(sc * 1.7, sc * 1.7, 1); m.position.set(x + s * (.6 + .35 * sc), [1.8, 2.4, 1.8][k] + .2 * sc, -19.7); m.material.opacity = clamp(a / .6); });
  convoyFlare.visible = ka > 0;
  if (ka > 0) { const cf = easeOut(ka / 4.2); convoyFlare.material.opacity = .55 * cf; convoyFlare.scale.set(1 + .5 * cf, 1 + .3 * cf, 1); }
  strobes.forEach(({ m, idx }) => {
    m.visible = ka > .5;
    if (m.visible) { const pulse = Math.max(0, Math.sin(t * 14 + idx * Math.PI)); m.material.opacity = .5 * (pulse ** 3) * clamp((ka - .5) / 1.1); }
  });
  // kamera + camera shake + dynamic FOV
  const c = track(t, CAMS[i]), h = .045 * Math.sin(t * 1.9);
  const sh1 = shakeAt(t, T.brak, .48, .75, 46);
  const sh2 = shakeAt(t, T.selesai, .16, .45, 36);
  const sh3 = shakeAt(t, T.flash, .28, .6, 32);
  const sh4 = shakeAt(t, T.koin + .15, .14, .45, 40);
  const shConv = ka > 0 && t < B[8] ? [Math.sin(t * 28) * .045 * clamp(ka / 2), Math.cos(t * 34) * .035 * clamp(ka / 2)] : [0, 0];
  const sx = sh1[0] + sh2[0] + sh3[0] + sh4[0] + shConv[0];
  const sy = sh1[1] + sh2[1] + sh3[1] + sh4[1] + shConv[1];
  const targetFov = i === 1 ? 52 : (i === 6 && t >= T.ponsel ? 56 : (i === 7 ? lerp(56, 50, smooth(B[7], B[8], t)) : 58));
  if (Math.abs(camera.fov - targetFov) > .05) { camera.fov = targetFov; camera.updateProjectionMatrix(); }
  camera.position.set(c[0] + h + sx, c[1] + h * .6 + sy, c[2]);
  camera.lookAt(c[3] + h * .5 + sx * .4, c[4] + sy * .4, c[5]);
  camera.updateMatrixWorld();
  // overlay sinematik
  const lb = (i === 4 ? smooth(B[4], B[4] + .45, t) * (1 - smooth(B[5] - .45, B[5], t)) : 0);
  barTop.style.height = barBot.style.height = Math.round(lb * 140) + 'px';
  flashEl.style.opacity = Math.min(1, flashPulse(t, T.flash, .9, .55) + flashPulse(t, B[5], .75, .5) + flashPulse(t, T.brak, .35, .22));
  const tense = win(t, T.selesai, T.sinta) || win(t, T.koin, T.santai) || ka > 0;
  vigEl.style.opacity = i === 4 ? .55 : (tense ? .48 : .22);

  stage.render(); subs(t); drawCallouts(t);
  const fo = smooth(B[8] - 1.45, B[8] - .55, t), co = smooth(B[8] - 1.15, B[8] - .35, t);
  fadeEl.style.opacity = fo; endCard.style.opacity = co;
  endCard.style.transform = `scale(${lerp(.86, 1.0, back(co)).toFixed(3)})`;
}
window.addEventListener('hf-seek', (e) => renderAt(e.detail.time));
renderAt(window.__hfThreeTime || 0);
</script>
</div>
</body></html>
