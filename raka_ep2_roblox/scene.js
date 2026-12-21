// ##################################################################################################
// #  SCENE  Miliarder di Balik Baju Lusuh - Episode 2 (TAMAT). Waktu presisi audit vo.wav          #
// ##################################################################################################
const stage = makeStage({ sky: '#2a1d12', sun: 1.35, hemi: 1.15, ground: '#d9c89f', shadow: [-16, 16, 14, -24], glow: .68 }), { scene, camera } = stage;
const B = SPEC.bounds, T = SPEC.times, SUBS = SPEC.subs, GOLD = '#d9a93c';
const sceneIdx = (t) => { for (let i = 6; i > 0; i--) if (t >= B[i]) return i; return 0; };
const win = (t, a, b) => t >= a && t < b;
const blend = (a, b, t, t0, t1) => mix(a, b, smooth(t0, t1, t));
const blinkFace = (t, seed, base = 'smile') => ((t + seed * 1.37) % 3.8) > 3.68 ? 'blink' : base;

// ---------- lobi restoran + bukaan pintu kaca menuju halaman malam 3D
const room = makeRoom(scene, { w: 22, d: 40, h: 14, back: -20, wall: '#e9c98c', ceiling: '#f2e0b8', skirting: '#c9a14a', lamps: 0, floor: '#e8e2d4' });
// Ganti dinding belakang utuh & skirting belakang agar pintu kaca benar-benar terbuka ke luar 3D
room.group.children.forEach((ch) => { if (ch.position.z <= -19.8) ch.visible = false; });
const lobby = group(scene);
// Panel dinding belakang kiri, kanan, dan atas di sekeliling pintu masuk (bukaan x: -4.5..4.5, y: 0..9.8)
add(lobby, block(6.5, 14, .4, { r: .02, shade: .08 }), '#e4c180', -7.75, 7, -20.0).castShadow = false;
add(lobby, block(6.5, 14, .4, { r: .02, shade: .08 }), '#e4c180', 7.75, 7, -20.0).castShadow = false;
add(lobby, block(9.2, 4.2, .4, { r: .02, shade: .08 }), '#e4c180', 0, 11.9, -20.0).castShadow = false;
for (const sx of [-1, 1]) add(lobby, block(6.4, .7, .2, { r: .05 }), '#c9a14a', sx * 7.8, .3, -19.8);

// Karpet merah dengan lis emas (konsisten dengan Ep 1)
add(lobby, block(5.2, .06, 36, { r: .02, shade: 0 }), '#a31621', 0, .04, -5).castShadow = false;
for (const sx of [-2.45, 2.45]) add(lobby, block(.22, .07, 36, { r: .01, shade: 0 }), '#e8be54', sx, .045, -5).castShadow = false;
for (const x of [-9.2, 9.2]) for (const z of [-4, -12, -18]) add(lobby, block(1.2, 13, 1.2, { r: .12 }), GOLD, x, 6.5, z);
const chand = (x, z) => { const g = group(lobby, x, 11.2, z); add(g, tube(.08, 2.6), GOLD, 0, 1.3, 0); add(g, tube(1.5, .25, { seg: 24 }), GOLD, 0, 0, 0); for (let i = 0; i < 8; i++) { const a = i / 8 * TAU; add(g, ball(.3), glowing('#fff0b8', 1.8), Math.cos(a) * 1.5, -.35, Math.sin(a) * 1.5); } add(g, ball(.45), glowing('#fff0b8', 2.0), 0, -.5, 0); };
chand(0, -3); chand(0, -11); chand(0, 5);
for (const [x, z] of [[-8, -8], [8, -8], [-8, -15], [8, -15], [-8.2, 2], [8.2, 2]]) { add(lobby, tube(1.4, .2, { seg: 24 }), '#f7f2e8', x, 2.4, z); add(lobby, tube(.15, 2.3), GOLD, x, 1.2, z); add(lobby, ball(.14), glowing('#ffd98a', 1.9), x, 2.75, z); }

// Partikel debu emas melayang (ambient mewah konsisten Ep 1)
const dustR = rng(99);
const goldDust = Array.from({ length: 30 }, () => {
  const m = add(lobby, ball(.055 + dustR() * .045), glowing('#ffe599', 1.9));
  m.castShadow = false;
  return { m, x: (dustR() - .5) * 16, y: 1.2 + dustR() * 8.5, z: -16 + dustR() * 24, ph: dustR() * TAU, sp: .5 + dustR() * .9 };
});

// Papan nama mewah GRAND AURELIA di atas pintu masuk (ukuran huruf pas agar tidak terpotong!)
const signTex = paint(1024, 220, (g, w, h) => {
  g.fillStyle = '#1b1405'; g.fillRect(0, 0, w, h);
  g.strokeStyle = '#ffd24a'; g.lineWidth = 10; g.strokeRect(8, 8, w - 16, h - 16);
  chalk(g, 'GRAND AURELIA', w / 2, h * .28, h * .37, '#ffd24a', 4);
});
const signMesh = new THREE.Mesh(new THREE.PlaneGeometry(8.8, 1.9), new THREE.MeshBasicMaterial({ map: signTex }));
signMesh.position.set(0, 11.15, -19.72); lobby.add(signMesh);

// Kusen pintu & daun pintu kaca otomatis yang terbuka lebar
for (const x of [-4.6, 4.6]) add(lobby, block(.4, 9.8, .5), GOLD, x, 4.9, -19.7);
add(lobby, block(9.6, .4, .5), GOLD, 0, 9.9, -19.7);
const doorMat = new THREE.MeshStandardMaterial({ color: '#9ac8ff', transparent: true, opacity: .30, roughness: .15, metalness: .1 });
const doors = [-1, 1].map((s) => {
  const g = group(lobby, s * 2.2, 4.9, -19.35);
  add(g, block(4.3, 9.4, .12, { r: .03 }), doorMat).castShadow = false;
  add(g, block(.16, 9.4, .22), GOLD, -s * 2.1, 0, 0);
  add(g, block(.16, 9.4, .22), GOLD, s * 2.1, 0, 0);
  add(g, block(4.3, .16, .22), GOLD, 0, 4.6, 0);
  add(g, block(.12, 1.6, .24), GOLD, -s * 1.6, -.3, .14); // pegangan pintu emas
  return g;
});

// ---------- Halaman malam 3D di luar pintu kaca + Konvoi Mobil Hitam Mewah 3D!
const glowTex = paint(128, 128, (g) => { const s = g.createRadialGradient(64, 64, 0, 64, 64, 64); s.addColorStop(0, 'rgba(255,255,248,1)'); s.addColorStop(.28, 'rgba(255,242,200,.82)'); s.addColorStop(1, 'rgba(255,220,140,0)'); g.fillStyle = s; g.fillRect(0, 0, 128, 128); });
const blueGlowTex = paint(128, 128, (g) => { const s = g.createRadialGradient(64, 64, 0, 64, 64, 64); s.addColorStop(0, 'rgba(220,245,255,1)'); s.addColorStop(.32, 'rgba(100,180,255,.82)'); s.addColorStop(1, 'rgba(50,110,255,0)'); g.fillStyle = s; g.fillRect(0, 0, 128, 128); });

const nightBgTex = paint(512, 512, (g, w, h) => {
  const s = g.createLinearGradient(0, 0, 0, h); s.addColorStop(0, '#04091c'); s.addColorStop(.62, '#0d1d47'); s.addColorStop(1, '#1a3269'); g.fillStyle = s; g.fillRect(0, 0, w, h);
  const r = rng(15);
  for (let i = 0; i < 65; i++) { g.fillStyle = `rgba(255,246,210,${.3 + r() * .7})`; g.fillRect(r() * w, r() * h * .45, 2 + r() * 3, 2 + r() * 3); }
  // Siluet gedung kota di kejauhan
  for (let x = 0; x < w; x += 28) {
    const bh = 110 + r() * 140; g.fillStyle = '#091126'; g.fillRect(x, h - bh, 24, bh);
    for (let wy = h - bh + 12; wy < h - 14; wy += 14) for (let wx = x + 4; wx < x + 18; wx += 8) if (r() > .45) { g.fillStyle = `rgba(255,220,130,${.35 + r() * .45})`; g.fillRect(wx, wy, 4, 6); }
  }
});
const nightBackdrop = new THREE.Mesh(new THREE.PlaneGeometry(46, 26), new THREE.MeshBasicMaterial({ map: nightBgTex }));
nightBackdrop.position.set(0, 10, -48); lobby.add(nightBackdrop);
// Aspal jalan & trotoar luar pintu
add(lobby, block(36, .3, 30, { r: .02, shade: 0 }), '#1d202b', 0, -.14, -35).castShadow = false;
add(lobby, block(12, .12, 4.5, { r: .04, shade: 0 }), '#cfc9be', 0, .02, -22).castShadow = false;

// 3 mobil hitam mewah 3D (SUV/limo konvoi) mendekat ke depan pintu!
function mkConvoyCar(x0, zStart, zEnd, yawDeg) {
  const g = group(lobby, x0, 0, zStart); g.rotation.y = yawDeg * D;
  add(g, block(3.2, 1.35, 7.6, { r: .35 }), '#0b0c12', 0, .92, 0);
  add(g, block(3.28, .1, 7.3, { r: .03 }), glowing('#ffd86b', 1.15), 0, .92, 0);
  add(g, block(2.8, .92, 4.0, { r: .28 }), '#141620', 0, 1.98, -.2);
  add(g, block(2.85, .52, 3.4, { r: .08 }), '#2c416b', 0, 2.02, -.2);
  const flares = [];
  for (const sx of [-1, 1]) {
    for (const z of [-2.4, 2.4]) { add(g, block(.45, 1.25, 1.25, { r: .28 }), '#050506', sx * 1.48, .65, z); add(g, block(.48, .55, .55, { r: .18 }), '#d9c27a', sx * 1.49, .65, z); }
    add(g, ball(.28), glowing('#eef7ff', 2.6), sx * 1.05, 1.05, 3.82);
    const fl = new THREE.Mesh(new THREE.PlaneGeometry(3.4, 3.4), new THREE.MeshBasicMaterial({ map: glowTex, transparent: true, opacity: .88, blending: THREE.AdditiveBlending, depthWrite: false }));
    fl.position.set(sx * 1.05, 1.05, 4.05); g.add(fl); flares.push(fl);
  }
  return { g, x0, zStart, zEnd, flares };
}
const convoyCars = [
  mkConvoyCar(0, -40, -24.2, 0),
  mkConvoyCar(-4.2, -45, -28.0, 12),
  mkConvoyCar(4.2, -45, -28.0, -12),
];
const flood = new THREE.Mesh(new THREE.PlaneGeometry(16, 12), new THREE.MeshBasicMaterial({ map: blueGlowTex, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, opacity: 0 }));
flood.position.set(0, 4.6, -18.5); lobby.add(flood);
const convoyFlare = new THREE.Mesh(new THREE.PlaneGeometry(13, 2.6), new THREE.MeshBasicMaterial({ map: glowTex, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false }));
convoyFlare.position.set(0, 2.6, -19.1); lobby.add(convoyFlare);
const strobes = [-2.9, 2.9].map((x, idx) => {
  const m = new THREE.Mesh(new THREE.PlaneGeometry(3.6, 3.6), new THREE.MeshBasicMaterial({ map: blueGlowTex, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false }));
  m.position.set(x, 5.4, -19.0); lobby.add(m); return { m, idx };
});

// ---------- tokoh
const mk = (o) => makeKid(o);
const raka = mk({ shirt: '#8a6c4a', collar: '#7a5d3d', pants: '#2f2a2a', hair: ['spiky', '#3b2616'], shoes: '#c98a3a', sole: '#e8d9a8' });
const phone = group(raka.elbowR, 0, -.88, .22);
add(phone, block(.46, .84, .11, { r: .05 }), glowing('#ffd24a', 1.9), 0, 0, 0);
add(phone, block(.36, .68, .04, { r: .02 }), '#101420', 0, 0, .06);
const phoneGlow = new THREE.Mesh(new THREE.PlaneGeometry(2.2, 2.2), new THREE.MeshBasicMaterial({ map: glowTex, transparent: true, opacity: .75, blending: THREE.AdditiveBlending, depthWrite: false }));
phoneGlow.position.set(0, -.88, .4); raka.elbowR.add(phoneGlow);

function buildBram(skin) {
  const k = mk({ shirt: '#8a8f9c', collar: '#8a8f9c', pants: '#6b6f7a', hair: ['short', '#0c0c0e'], shoes: '#0b0b0b', sole: '#222', skin });
  add(k.trunk, block(.24, 1.1, .05, { r: .02 }), '#d41f2b', 0, 1.1, .52);
  const sh = group(k.head);
  for (const x of [-1, 1]) add(sh, block(.42, .3, .04, { r: .03 }), '#0b0b0b', x * .26, .1, .78);
  add(sh, block(.2, .06, .04), '#0b0b0b', 0, .14, .78);
  k.shades = sh;
  return k;
}
function buildNadia(skin) {
  const k = mk({ shirt: '#c1121f', collar: '#c1121f', skirt: '#c1121f', hair: ['long', '#f2d27a'], shoes: '#7a0c14', sole: '#4a0509', skin });
  add(k.trunk, block(.9, .1, .3, { r: .04 }), GOLD, 0, 1.85, .46);
  k.tears = [-1, 1].map((x) => add(k.head, ball(.09), glowing('#8fd8ff', 1.3), x * .35, -.14, .8));
  return k;
}
const bram = buildBram(), bramP_ = buildBram('#e8e2e0'), nadia = buildNadia(), nadiaP_ = buildNadia('#e8e2e0');
// Tetes keringat panik untuk Bram & Nadia pucat
for (const k of [bramP_, nadiaP_]) {
  k.sweat = add(k.head, ball(.11), glowing('#9fdcff', 1.35), .82, .52, .38);
  k.sweat.scale.set(.85, 1.35, .85);
}
const sinta = mk({ shirt: '#ffffff', collar: '#222226', skirt: '#1c1c20', hair: ['pony', '#241a1a'], shoes: '#222', sole: '#111' });
add(sinta.trunk, block(1.3, 1.2, .06, { r: .03 }), '#f4f4f4', 0, .7, .55);
const sintaTears = [-1, 1].map((x) => add(sinta.head, ball(.085), glowing('#9fdcff', 1.3), x * .35, -.14, .8));
// Lencana mini tersemat di seragam Sinta setelah diterima!
const sintaPinnedBadge = group(sinta.trunk, .42, 1.42, .54);
add(sintaPinnedBadge, block(.34, .42, .06, { r: .03 }), glowing('#f0be38', 1.35), 0, 0, 0);

const suit = { shirt: '#15151a', collar: '#ffffff', pants: '#15151a', hair: ['short', '#0a0a0a'], shoes: '#050505', sole: '#111' };
const mkGuard = (big) => {
  const k = mk(suit); k.root.scale.setScalar(big);
  add(k.head, block(.12, .2, .12), '#222', .72, -.05, .1);
  add(k.head, tube(.025, .5), '#222', .74, -.35, .1);
  add(k.trunk, block(.22, 1.0, .05), '#222', 0, 1.1, .52);
  // Kacamata hitam pengawal VIP
  for (const x of [-1, 1]) add(k.head, block(.38, .24, .04, { r: .02 }), '#08080a', x * .25, .1, .78);
  return k;
};
const guards = Array.from({ length: 8 }, () => mkGuard(1.08)), chief = mkGuard(1.16);
const G = [['#b03a48', 'curly', '#2a1d1a'], ['#2f6bff', 'short', '#8a5a2b'], ['#6a4c93', 'bob', '#111'], ['#e07a1f', 'spiky', '#caa24d'], ['#1b998b', 'pony', '#5a3a22'], ['#f2c14e', 'swoop', '#2a1d1a'], ['#d1495b', 'long', '#6b3e1f'], ['#4a7c59', 'buns', '#111']];
const GP = [[-5.6, -11], [-6.6, -8], [-6.6, -4.6], [-7.3, -1.4], [5.6, -11.5], [6.6, -8.4], [6.8, -5], [7.3, -1.8]];
const guests = G.map(([c, h, hc], i) => { const k = mk({ shirt: c, pants: '#2b2d42', hair: [h, hc] }); k.i = i; return k; });
const staff = [[-7, -14.5], [7, -14.5], [-8.4, -5.5], [8.4, -6.5]].map(([x, z], i) => {
  const k = mk({ shirt: '#ffffff', collar: '#222', pants: i % 2 ? '#1c1c20' : null, skirt: i % 2 ? null : '#1c1c20', hair: [['pony', 'bob', 'short', 'buns'][i], '#241a1a'] });
  k.i = 10 + i; k.px = x; k.pz = z; return k;
});
[raka, bram, bramP_, nadia, nadiaP_, sinta, chief, ...guards, ...guests, ...staff].forEach((k) => scene.add(k.root));

// ---------- properti detail: kotak koran + cincin berlian biru, koin, lencana emas berukir, sertifikat, konfeti
const paperTex = paint(128, 128, (g) => { g.fillStyle = '#e9e4d6'; g.fillRect(0, 0, 128, 128); const r = rng(3); g.fillStyle = '#6d6a62'; for (let y = 6; y < 128; y += 9) for (let x = 6; x < 120; x += 14) g.fillRect(x, y, 5 + r() * 7, 3); g.fillStyle = '#3d3b36'; g.fillRect(8, 8, 52, 20); });
const paperM = plastic('#ffffff', { map: paperTex });
const boxG = group(scene);
add(boxG, block(1.15, .62, 1.15, { r: .07 }), paperM, 0, 0, 0);
const hinge = group(boxG, 0, .31, -.575);
add(hinge, block(1.15, .26, 1.15, { r: .07 }), paperM, 0, .13, .575);
add(hinge, block(.46, .14, .28, { r: .04 }), '#c0392b', 0, .29, .575);
// Bantalan beludru biru tua di dalam kotak
add(boxG, block(.96, .08, .96, { r: .03, shade: 0 }), '#13164a', 0, .30, 0);
const ring = group(boxG, 0, .54, .04);
add(ring, shaded(new THREE.TorusGeometry(.24, .055, 12, 28), .1), glowing('#ffd452', 1.25), 0, 0, 0, 0, 90, 0);
// Berlian biru bercahaya + halo seimbang (tidak mencuci warna biru berlian!) & kilau bintang!
const gem = add(ring, new THREE.OctahedronGeometry(.25), glowing('#28b4ff', 1.75), 0, .30, 0);
const gemHalo = new THREE.Mesh(new THREE.PlaneGeometry(1.45, 1.45), new THREE.MeshBasicMaterial({ map: blueGlowTex, transparent: true, opacity: .44, blending: THREE.AdditiveBlending, depthWrite: false }));
gemHalo.position.set(0, .32, .12); ring.add(gemHalo);
const ringSparks = Array.from({ length: 8 }, (_, i) => {
  const m = add(ring, ball(.042), glowing('#bae6fd', 2.2)); m.castShadow = false;
  return { m, a: i / 8 * TAU, r: .42 + (i % 2) * .2 };
});

// Koin di lantai & koin yang dipungut Raka
const coinsFloor = Array.from({ length: 8 }, (_, i) => {
  const r = rng(70 + i);
  return add(scene, tube(.21, .06, { seg: 18 }), glowing('#ffd84d', 1.2), i === 0 ? -1.15 : -.3 + r() * 2.4, .05, i === 0 ? 2.55 : 2.4 + r() * 1.4);
});
const heldCoin = group(scene);
add(heldCoin, tube(.42, .1, { seg: 20 }), glowing('#ffd84d', 1.45), 0, 0, 0, 90, 0, 0);
const coinHalo = new THREE.Mesh(new THREE.PlaneGeometry(1.6, 1.6), new THREE.MeshBasicMaterial({ map: glowTex, transparent: true, opacity: .75, blending: THREE.AdditiveBlending, depthWrite: false }));
coinHalo.position.z = .12; heldCoin.add(coinHalo);
const tmpV = new THREE.Vector3();

// Lencana Emas Manajer berdetail (bukan kotak kuning polos!)
const badgeTex = paint(256, 320, (g, w, h) => {
  const gr = g.createLinearGradient(0, 0, w, h); gr.addColorStop(0, '#fff2a8'); gr.addColorStop(.5, '#e8b931'); gr.addColorStop(1, '#a87410');
  g.fillStyle = gr; g.fillRect(0, 0, w, h);
  g.strokeStyle = '#5a3a05'; g.lineWidth = 14; g.strokeRect(12, 12, w - 24, h - 24);
  g.strokeStyle = '#fff9d6'; g.lineWidth = 4; g.strokeRect(24, 24, w - 48, h - 48);
  // Bintang VIP di atas
  g.fillStyle = '#3b2400'; g.font = '800 84px sans-serif'; g.textAlign = 'center'; g.fillText('★', w / 2, 118);
  g.font = '800 34px sans-serif'; g.fillText('MANAJER', w / 2, 186);
  g.fillStyle = '#5a3a05'; g.fillRect(46, 206, w - 92, 5);
  g.font = '700 22px sans-serif'; g.fillText('GRAND AURELIA', w / 2, 246);
  g.fillText('VIP ACCESS', w / 2, 278);
});
const goldBadge = group(scene);
add(goldBadge, block(.82, 1.02, .12, { r: .06 }), glowing('#f0be38', 1.35), 0, 0, 0);
const badgeFace = new THREE.Mesh(new THREE.PlaneGeometry(.76, .95), new THREE.MeshBasicMaterial({ map: badgeTex }));
badgeFace.position.z = .07; goldBadge.add(badgeFace);
const badgeFaceBack = badgeFace.clone(); badgeFaceBack.rotation.y = Math.PI; badgeFaceBack.position.z = -.07; goldBadge.add(badgeFaceBack);
const badgeHalo = new THREE.Mesh(new THREE.PlaneGeometry(2.4, 2.4), new THREE.MeshBasicMaterial({ map: glowTex, transparent: true, opacity: .65, blending: THREE.AdditiveBlending, depthWrite: false }));
badgeHalo.position.z = -.1; goldBadge.add(badgeHalo);
const sintaPinFace = new THREE.Mesh(new THREE.PlaneGeometry(.30, .38), new THREE.MeshBasicMaterial({ map: badgeTex }));
sintaPinFace.position.z = .04; sintaPinnedBadge.add(sintaPinFace);

// Sertifikat Kepemilikan + halo emas
const certTex = paint(512, 380, (g, w, h) => {
  g.fillStyle = '#fbf3dc'; g.fillRect(0, 0, w, h);
  g.strokeStyle = '#d9a93c'; g.lineWidth = 12; g.strokeRect(10, 10, w - 20, h - 20);
  g.strokeStyle = '#8a6214'; g.lineWidth = 3; g.strokeRect(24, 24, w - 48, h - 48);
  g.fillStyle = '#3b2a0a'; g.font = '800 28px sans-serif'; g.textAlign = 'center'; g.fillText('SERTIFIKAT KEPEMILIKAN', w / 2, 66);
  g.font = '700 22px sans-serif'; g.fillStyle = '#8a6214'; g.fillText('GRAND AURELIA', w / 2, 98);
  g.fillStyle = '#f1bf94'; g.fillRect(48, 130, 146, 146);
  g.strokeStyle = '#c9972e'; g.lineWidth = 4; g.strokeRect(48, 130, 146, 146);
  g.fillStyle = '#3b2616'; g.beginPath(); g.moveTo(48, 150); g.lineTo(68, 112); g.lineTo(96, 140); g.lineTo(122, 106); g.lineTo(152, 140); g.lineTo(178, 112); g.lineTo(194, 150); g.fill();
  g.fillStyle = '#221b1d'; g.fillRect(84, 180, 14, 22); g.fillRect(144, 180, 14, 22); g.fillRect(96, 234, 48, 8);
  g.fillStyle = '#3b2a0a'; g.font = '800 23px sans-serif'; g.textAlign = 'left'; g.fillText('PEMILIK TUNGGAL', 214, 168);
  g.font = '800 44px sans-serif'; g.fillText('RAKA', 214, 222);
  g.fillRect(214, 244, 235, 6); g.fillRect(214, 268, 185, 6);
  g.fillStyle = '#b5121b'; g.beginPath(); g.arc(w - 86, h - 76, 42, 0, TAU); g.fill();
  g.fillStyle = '#ffd24a'; g.font = '800 40px sans-serif'; g.textAlign = 'center'; g.fillText('★', w - 86, h - 62);
});
const cert = group(chief.trunk, 0, 1.85, 1.25);
add(cert, block(3.15, 2.35, .15, { r: .05 }), GOLD, 0, 0, 0);
const cp = new THREE.Mesh(new THREE.PlaneGeometry(2.85, 2.1), new THREE.MeshBasicMaterial({ map: certTex }));
cp.position.z = .09; cert.add(cp);
const certHalo = new THREE.Mesh(new THREE.PlaneGeometry(5.2, 4.2), new THREE.MeshBasicMaterial({ map: glowTex, transparent: true, opacity: .55, blending: THREE.AdditiveBlending, depthWrite: false }));
certHalo.position.z = -.12; cert.add(certHalo);

// Konfeti emas perayaan saat Sinta jadi Manajer Baru
const confR = rng(404);
const confetti = Array.from({ length: 34 }, (_, i) => {
  const col = ['#ffd24a', '#fff3b0', '#ff6b6b', '#6ad4ff'][i % 4];
  const m = add(lobby, block(.22, .14, .03, { r: .01, shade: 0 }), glowing(col, 1.35));
  m.castShadow = false;
  return { m, x: (confR() - .5) * 14 + 1.5, y0: 9.5 + confR() * 4.5, z: -6 + confR() * 10, sp: 1.4 + confR() * 1.4, ph: confR() * TAU, rx: 3 + confR() * 5 };
});

// ---------- sistem gerak luwes (konsisten dengan Ep 1)
function idleP(t, s = 0, o = {}) {
  const br = Math.sin(t * 2.5 + s), sw = Math.sin(t * 1.25 + s * 1.7);
  return {
    ...REST,
    sq: 1 + .014 * br,
    lean: 1.2 * br,
    roll: 1.8 * sw,
    twist: 2.5 * Math.sin(t * .9 + s),
    armL: [3 * sw, 8 + br, 10 + 2 * br],
    armR: [-3 * sw, 8 + br, 10 - 2 * br],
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
    legL: [34 * sn, 2, 8 + 30 * Math.max(0, cs)],
    legR: [-34 * sn, 2, 8 + 30 * Math.max(0, -cs)],
    armL: [-24 * sn, 8, 12 + 12 * Math.max(0, -sn)],
    armR: [24 * sn, 8, 12 + 12 * Math.max(0, sn)],
    head: [-2 + 2.5 * step, -5 * sn, -2 * cs],
    face: blinkFace(t, s, 'smile'),
    ...o,
  };
}

const mouth = (t, a, b, f1, f2, rate = 15) => (t >= a && t < b && Math.sin(t * rate) > 0 ? f2 : f1);
const HOLD_BOX = [36, 12, 66];
const BOX_FLOOR = { x: 1.9, y: .45, z: 2.55 };
const kneelT = T.bukaKotak - .55, pickUp = T.bukaKotak + .85, setDown = T.tutup + 1.05;

// ---------- RAKA
function rakaP(t) {
  // 0: Menutup ponsel emas -> berbalik tenang menghadap pintu saat terbuka & pengawal membungkuk
  if (t < T.buka - 1.1) {
    const putDown = smooth(.6, 2.2, t);
    return idleP(t, 0, {
      x: .8, z: 1.5, yaw: 0,
      armR: [lerp(72, 2, putDown), lerp(-18, 8, putDown), lerp(64, 10, putDown)],
      head: [lerp(6, 0, putDown), lerp(8, 0, putDown), 0],
      face: blinkFace(t, 0, 'smile'),
    });
  }
  if (t < B[1]) {
    const turn = smooth(T.buka - 1.1, T.buka + .5, t);
    const stepAside = smooth(T.bungkuk - .9, T.bungkuk + .4, t);
    const nod = win(t, T.selamat + .3, T.selamat + 1.5) ? 10 * Math.sin((t - T.selamat - .3) * Math.PI * 1.4) : 0;
    return idleP(t, 0, {
      x: lerp(.8, 2.35, stepAside), z: 1.5, yaw: 180 * turn,
      head: [nod, 0, 0], face: blinkFace(t, 0, 'focus'),
    });
  }
  // 1: Berdiri tenang berwibawa saat Bram & Nadia syok & sertifikat dibuka
  if (t < B[2]) {
    const k = smooth(B[1], B[1] + 1.4, t);
    return idleP(t, 0, {
      x: lerp(2.35, 2.5, k), z: lerp(1.5, 1.85, k), yaw: lerp(180, 290, k),
      face: blinkFace(t, 0, 'focus'),
    });
  }
  // 2: Berjalan pelan mendekati Bram -> berlutut memungut 1 koin -> taruh di telapak tangan Bram -> pecat!
  if (t < T.koin - .55) {
    const k = smooth(B[2] + .8, T.koin - .85, t);
    const wk = walkP(t, 6.2, 0, { x: lerp(2.5, .25, k), z: lerp(1.85, 1.5, k), yaw: 290, face: 'focus' });
    const st = idleP(t, 0, { x: .25, z: 1.5, yaw: 290, face: 'focus' });
    return k < .85 ? wk : blend(wk, st, t, T.koin - 1.2, T.koin - .75);
  }
  if (t < B[3]) {
    const crouchK = smooth(T.koin - .55, T.koin + .45, t) * (1 - smooth(T.koin + 1.25, T.koin + 2.1, t));
    const handOut = smooth(T.taruh - .4, T.taruh + .35, t) * (1 - smooth(T.taruh + 1.7, T.taruh + 2.4, t));
    const talkFire = win(t, T.ambil, 48.45) || win(t, T.batal, 50.85) || win(t, T.pecat, 52.24);
    const pointFire = smooth(T.pecat - .25, T.pecat + .18, t) * (1 - smooth(T.satpam, T.satpam + .5, t));
    const spFace = talkFire ? (Math.sin(t * 16) > -.1 ? 'go' : 'focus') : blinkFace(t, 0, 'focus');
    const base = idleP(t, 0, {
      x: .25, z: 1.5, yaw: 290,
      armL: [lerp(4, 72, Math.max(handOut, pointFire)), lerp(8, 12, handOut), lerp(10, pointFire > .2 ? 14 : 26, Math.max(handOut, pointFire))],
      head: [talkFire ? 3 * Math.sin(t * 12) : 0, 0, 0],
      face: spFace,
    });
    const cr = { ...POSES.crouch(), x: .25, z: 1.5, yaw: 290, armL: [44, 6, 48], armR: [10, 12, 20], head: [14, 0, 0], face: 'focus' };
    return mix(base, cr, crouchK);
  }
  // 3: Mundur 1 langkah dari Nadia -> pungut & buka kotak koran (cincin berlian biru!) -> "Kita benar-benar selesai!"
  if (t < T.mundur) {
    const k = smooth(B[3], B[3] + 1.2, t);
    return idleP(t, 0, { x: lerp(.25, .85, k), z: 1.5, yaw: 290, head: [10, 0, 0], face: 'focus' });
  }
  if (t < kneelT) {
    const k = smooth(T.mundur, kneelT, t);
    return idleP(t, 0, { x: lerp(.85, 1.55, k), z: 1.5, yaw: lerp(290, 360, k), face: 'focus' });
  }
  if (t < pickUp + .75) {
    const k = smooth(kneelT, kneelT + .6, t) * (1 - smooth(pickUp, pickUp + .75, t));
    const cr = { ...POSES.crouch(), x: 1.55, z: 1.5, yaw: 360, armL: [36, 8, 52], armR: [36, 8, 52], head: [14, 0, 0], face: 'focus' };
    return mix(idleP(t, 0, { x: 1.55, z: 1.5, yaw: 360, armL: HOLD_BOX, armR: HOLD_BOX, face: 'focus' }), cr, k);
  }
  if (t < setDown + .65) {
    const talkRing = win(t, T.tadinya, 74.77) || win(t, 75.35, 77.16) || win(t, T.selesai, 78.77);
    const spFace = talkRing ? (Math.sin(t * 15) > 0 ? 'go' : 'focus') : blinkFace(t, 0, 'focus');
    const lookNadia = t >= T.tadinya - .3 && t < B[4] ? -28 * smooth(T.tadinya - .3, T.tadinya + .3, t) : 0;
    return idleP(t, 0, {
      x: 1.55, z: 1.5, yaw: 360,
      armL: HOLD_BOX, armR: HOLD_BOX,
      head: [talkRing ? 3 * Math.sin(t * 11) : 6 * smooth(T.cincin - 1.2, T.cincin, t), lookNadia, 0],
      face: spFace,
    });
  }
  // 4: Berbalik menghampiri Sinta -> menyerahkan lencana emas -> senyum hangat
  if (t < T.sinta + 1.4) {
    const k = smooth(setDown + .55, T.sinta + 1.35, t);
    const wk = walkP(t, 6.4, 0, { x: lerp(1.55, 1.65, k), z: lerp(1.5, 1.6, k), yaw: lerp(360, 442, k), face: 'smile' });
    const st = idleP(t, 0, { x: 1.65, z: 1.6, yaw: 442, face: 'smile' });
    return k < .8 ? wk : blend(wk, st, t, T.sinta + 1.0, T.sinta + 1.4);
  }
  if (t < B[5]) {
    const give = smooth(T.lencana - .45, T.lencana + .25, t) * (1 - smooth(T.lencana + 1.8, T.lencana + 2.5, t));
    const talkSinta = win(t, T.terima, 91.74) || win(t, 92.36, 95.01);
    const clap = t >= T.tepuk;
    const cs = (1 + Math.sin(t * 13)) * .5;
    return idleP(t, 0, {
      x: 1.65, z: 1.6, yaw: 442,
      armL: clap ? [68, 4 + 18 * cs, 58] : [lerp(4, 48, give), lerp(8, 14, give), lerp(10, 34, give)],
      armR: clap ? [68, 4 + 18 * cs, 58] : [lerp(-4, 48, give), lerp(8, 14, give), lerp(10, 34, give)],
      head: [talkSinta ? 4 * Math.sin(t * 10) : 0, 0, 0],
      face: clap ? 'happy' : (talkSinta ? (Math.sin(t * 14) > 0 ? 'happy' : 'smile') : blinkFace(t, 0, 'smile')),
    });
  }
  // 5: Penutup hangat bersama Sinta di kanan foreground agar Bram & Nadia terlihat keluar di kiri belakang!
  return idleP(t, 2, {
    x: 1.55, z: 2.0, yaw: 350,
    armL: [6, 10, 14], armR: [6, 10, 14],
    face: blinkFace(t, 2, t > T.kebaikan ? 'happy' : 'smile'),
    head: [0, -6 + 6 * Math.sin(t * .9), 0],
  });
}

// ---------- KOTAK KADO KORAN & CINCIN BERLIAN BIRU (posisi lebih rendah agar tidak menutupi wajah Raka!)
function boxPose(t, R) {
  const open = smooth(T.bukaKotak + .8, T.terbelalak + .1, t) - smooth(T.tutup, T.tutup + .85, t);
  hinge.rotation.x = -108 * D * open;
  ring.visible = open > .12;
  if (ring.visible) {
    gem.rotation.y = t * 1.9;
    const pulse = 1 + .12 * Math.sin(t * 7);
    gem.scale.setScalar(pulse);
    gemHalo.scale.setScalar(.85 + .35 * Math.sin(t * 6.5));
    ringSparks.forEach((sp, idx) => {
      const a = sp.a + t * 2.2;
      sp.m.position.set(Math.cos(a) * sp.r, .32 + Math.sin(t * 4 + idx) * .22, Math.sin(a) * sp.r * .6 + .08);
      sp.m.scale.setScalar(.55 + .55 * Math.sin(t * 9 + idx * 1.3));
    });
  }
  // Posisi dipegang pada tinggi dada/perut (y=2.65, bukan 3.5!) dan sedikit miring ke kamera
  const held = { x: 1.55, y: 2.65, z: 2.82, rx: 14, rz: 0 };
  const floor = { x: BOX_FLOOR.x, y: BOX_FLOOR.y, z: BOX_FLOOR.z, rx: 0, rz: 10 };
  let p = floor;
  if (t >= kneelT + .5 && t < setDown) {
    const k = smooth(kneelT + .5, pickUp + .35, t);
    p = { x: lerp(floor.x, held.x, k), y: lerp(floor.y, held.y, k), z: lerp(floor.z, held.z, k), rx: lerp(0, held.rx, k), rz: lerp(10, 0, k) };
  } else if (t >= setDown) {
    const k = smooth(setDown, setDown + .8, t);
    p = { x: lerp(held.x, 1.35, k), y: lerp(held.y, .45, k), z: lerp(held.z, 2.55, k), rx: lerp(held.rx, 0, k), rz: 6 * k };
  }
  boxG.position.set(p.x, p.y, p.z);
  boxG.rotation.set(p.rx * D, .12, p.rz * D);
  boxG.scale.set(1, t < kneelT ? .86 : 1, 1);
}

// ---------- BRAM (kaget terkunci pucat + gemetar saat terima koin + digiring keluar di kiri)
function bramP(t) {
  if (t < T.buka + .7) {
    return idleP(t, 1, { x: -2.4, z: 1.5, yaw: 14, lean: -5, armL: [14, 14, 24], armR: [8, 10, 16], head: [-4, -6, 0], face: 'grin' });
  }
  const shiv = Math.sin(t * 24);
  if (t < T.koin - .8) {
    const talkPanik = win(t, T.panik, 25.79);
    const lookCert = smooth(T.sertif - .3, T.sertif + .4, t);
    return idleP(t, 1, {
      x: -2.4, z: 1.5, yaw: lerp(16, 8, lookCert),
      lean: -6, roll: 1.4 * shiv * (talkPanik ? 1 : .4),
      armL: [talkPanik ? 22 + 8 * Math.sin(t * 14) : 16, 26, 26],
      armR: [talkPanik ? 22 - 8 * Math.sin(t * 14) : 16, 26, 26],
      head: [-5, lookCert * 12, 1.5 * shiv],
      face: talkPanik ? (Math.sin(t * 15) > 0 ? 'awkward' : 'worry') : (t > T.lenyap ? 'worry' : 'shock'),
    });
  }
  const holdCoin = smooth(T.taruh - .5, T.taruh + .25, t) * (1 - smooth(T.satpam, T.satpam + .7, t));
  if (t < T.keluar) {
    // Saat satpam mengapit, Bram digeser sedikit ke kiri (-3.4) agar tidak menabrak Nadia yang berlutut!
    const shiftL = smooth(T.satpam + .5, B[3] + .5, t);
    const caught = smooth(T.satpam, T.satpam + .9, t);
    return idleP(t, 1, {
      x: lerp(-2.4, -3.55, shiftL), z: lerp(1.5, .9, shiftL), yaw: lerp(62, 24, caught),
      lean: lerp(4, 10, caught),
      roll: 1.8 * shiv * (holdCoin + .35),
      armL: [lerp(6, 12, caught), 12, 16],
      armR: [lerp(6, 56, holdCoin), 12, lerp(14, 34, holdCoin)],
      head: [lerp(20, 32, caught), 0, 1.8 * shiv * holdCoin],
      face: t < T.satpam + 1.5 ? 'shock' : 'worry',
    });
  }
  const q = smooth(T.keluar, T.keluar + 11.5, t);
  return walkP(t, 5.0, 1, {
    x: lerp(-3.55, -2.5, Math.min(1, q * 1.4)), z: lerp(.9, -18.0, q), yaw: 180,
    lean: 13, head: [32, 0, 0], face: 'worry',
  });
}

// ---------- NADIA (pucat kaget -> berlutut memohon di ruang bersih -> digiring keluar)
function nadiaP(t) {
  if (t < T.buka + .7) {
    return idleP(t, 3, { x: -4.85, z: 1.5, yaw: 24, armR: [18, 16, 32], head: [-3, 18, 0], face: 'sideeye' });
  }
  if (t < T.nadia) {
    const shiv = Math.sin(t * 22 + 1);
    return idleP(t, 3, {
      x: -4.85, z: 1.5, yaw: 16, lean: -6, roll: 1.2 * shiv,
      armL: [20, 18, 36], armR: [20, 18, 36],
      head: [-6, 6, 1.2 * shiv], face: t > T.sertif ? 'worry' : 'shock',
    });
  }
  if (t < T.keluar) {
    const walkK = clamp((t - T.nadia) / 1.55);
    const kneelK = smooth(T.berlutut - .2, T.berlutut + .8, t);
    if (walkK < 1) {
      return walkP(t, 7.2, 3, { x: lerp(-4.85, -.3, walkK), z: lerp(1.5, 2.05, walkK), yaw: lerp(35, 68, walkK), face: 'worry' });
    }
    const talkBeg = win(t, T.maaf, 59.30) || win(t, T.bercanda, 61.84);
    const shockRing = t >= T.terbelalak;
    const ple = {
      ...POSES.crouch(),
      x: -.3, z: 2.05, yaw: 48,
      lean: shockRing ? -4 : 14 + (talkBeg ? 3 * Math.sin(t * 10) : 0),
      armL: shockRing ? [40, 22, 60] : [36 + (talkBeg ? 8 * Math.sin(t * 10) : 0), 16, 68],
      armR: shockRing ? [40, 22, 60] : [36 + (talkBeg ? 8 * Math.sin(t * 10) : 0), 16, 68],
      head: [shockRing ? -12 : -14 + (talkBeg ? 4 * Math.sin(t * 12) : 0), 6, 0],
      face: shockRing ? 'shock' : (talkBeg ? (Math.sin(t * 15) > 0 ? 'awkward' : 'worry') : 'worry'),
    };
    return mix(idleP(t, 3, { x: -.3, z: 2.05, yaw: 50, face: 'worry' }), ple, kneelK);
  }
  const q = smooth(T.keluar, T.keluar + 11.5, t);
  return walkP(t, 5.0, 3, {
    x: lerp(-.3, -.7, Math.min(1, q * 1.4)), z: lerp(2.05, -18.0, q), yaw: 180,
    lean: 13, head: [32, 0, 0], face: 'worry',
  });
}

// ---------- SINTA (gugup di sudut -> haru bahagia menerima lencana emas manajer)
function sintaP(t) {
  const nervous = idleP(t, 4, {
    x: 4.8, z: .65, yaw: -22,
    armL: [24, 10, 46], armR: [24, 10, 46],
    head: [22, -6, 0], face: blinkFace(t, 4, 'worry'),
  });
  if (t < T.sinta) return nervous;
  if (t < B[5]) {
    const turnK = smooth(T.sinta, T.sinta + 1.8, t);
    const recvK = smooth(T.lencana - .45, T.lencana + .3, t) * (1 - smooth(T.lencana + 2.4, T.lencana + 3.2, t));
    const happy = t >= T.lencana + .5;
    const joyBounce = t >= T.tepuk ? .09 * Math.abs(Math.sin(t * 8)) : 0;
    return idleP(t, 4, {
      x: lerp(4.8, 5.05, turnK), y: joyBounce, z: lerp(.65, 1.6, turnK), yaw: lerp(-22, -90, turnK),
      armL: [lerp(24, 48, recvK), 14, lerp(46, 36, recvK)],
      armR: [lerp(24, 48, recvK), 14, lerp(46, 36, recvK)],
      head: [lerp(22, happy ? -4 : 2, turnK), 0, happy ? 4 * Math.sin(t * 3) : 0],
      face: happy ? 'happy' : blinkFace(t, 4, 'worry'),
    });
  }
  // Berdiri bangga di kanan Raka (jarak lega 2.65 stud — bebas clipping lengan!)
  return idleP(t, 4, {
    x: 4.2, z: 2.0, yaw: -12,
    armL: [14, 10, 26], armR: [14, 10, 26],
    head: [0, -8, 3 * Math.sin(t * 1.8)],
    face: blinkFace(t, 4, 'happy'),
  });
}

// ---------- TAMU & KARYAWAN (tepuk tangan meriah tidak serempak seperti robot!)
const CLAP = (t, i) => {
  const rate = 12.5 + (i % 4) * 1.4, s = (1 + Math.sin(t * rate + i * .85)) * .5;
  return {
    armL: [74 + 6 * s, 4 + 22 * s, 58],
    armR: [74 + 6 * s, 4 + 22 * s, 58],
    lean: 2 + 2 * s, head: [-4 + 3 * s, 0, 3 * Math.sin(t * 3 + i)], face: 'happy',
  };
};
function guestP(t, g) {
  const px = g.px ?? GP[g.i][0], pz = g.pz ?? GP[g.i][1], yaw = px < 0 ? 56 : -56;
  if (t >= T.tepuk - .25 && t < T.keluar + 3.8) return idleP(t, g.i, { ...CLAP(t, g.i), x: px, z: pz, yaw });
  if (t >= T.terbelalak && t < B[4]) return idleP(t, g.i, { x: px, z: pz, yaw, lean: -7, armL: [46, 22, 66], armR: [46, 22, 66], face: 'shock' });
  if (t >= T.buka + .5 && t < B[3]) return idleP(t, g.i, { x: px, z: pz, yaw, armL: [26, 18, 44], armR: [26, 18, 44], face: 'shock' });
  return idleP(t, g.i, { x: px, z: pz, yaw, face: blinkFace(t, g.i, 'smile') });
}

// ---------- PENGAWAL & KEPALA PENGAWAL
function guardP(t, i) {
  const row = i >> 1, col = i % 2 ? 1 : -1, tx = col * 2.6, tz = -5.2 - row * 2.8;
  // Tunda pengawal masuk sedikit (t=8.35s) agar konvoi mobil hitam 3D di luar pintu terlihat jelas dulu di 5-8s!
  const t0 = 8.35 + row * .22, marchK = clamp((t - t0) / 3.2);
  if (t < t0) return null;
  // Membungkuk serentak di 12.05..14.35, lalu tegak kembali saat "Selamat datang kembali, Tuan Raka!" (14.93)
  const bow = smooth(T.bungkuk, T.bungkuk + .65, t) * (1 - smooth(T.selamat - .65, T.selamat - .05, t));
  // 2 pengawal mengapit Bram di kiri (-5.2 & -2.0) sehingga bebas dari Nadia!
  if (t >= T.satpam && (i === 0 || i === 1) && t < T.keluar) {
    const f = smooth(T.satpam, T.satpam + 1.0, t);
    const shiftL = smooth(T.satpam + .5, B[3] + .5, t);
    const bx = lerp(-2.4, -3.55, shiftL) + (i === 0 ? -1.65 : 1.55);
    const bz = lerp(1.5, .9, shiftL);
    const wk = walkP(t, 7.5, i, { x: lerp(tx, bx, f), z: lerp(tz, bz, f), yaw: i ? -45 : 45, face: 'focus' });
    const grip = idleP(t, i, { x: bx, z: bz, yaw: i ? -58 : 58, armL: i ? [40, 18, 44] : [6, 10, 12], armR: i ? [6, 10, 12] : [40, 18, 44], face: 'focus' });
    return f < .85 ? wk : blend(wk, grip, t, T.satpam + .85, T.satpam + 1.15);
  }
  if (t >= T.keluar && (i === 0 || i === 1)) {
    const p = i === 0 ? bramP(t) : nadiaP(t);
    return walkP(t, 5.0, i, { x: p.x + (i === 0 ? -1.75 : 1.75), z: p.z + .3, yaw: 180, face: 'focus' });
  }
  if (marchK < 1) return walkP(t, 8.6, i, { x: tx, z: lerp(-21.5, tz, marchK), yaw: 0, face: 'focus' });
  // Saat Bram & Nadia digiring keluar, barisan pengawal sedikit melebar agar jalan pintu utama terlihat jelas
  const partK = smooth(T.keluar - .3, T.keluar + 1.2, t);
  const gx = lerp(tx, col * 4.2, partK);
  return idleP(t, i, {
    ...(bow > 0 ? { lean: 72 * bow, head: [12 * bow, 0, 0], armL: [4, 8, 6], armR: [4, 8, 6] } : { armL: [4, 8, 12], armR: [4, 8, 12] }),
    x: gx, z: tz, yaw: 0, face: 'focus',
  });
}
function chiefP(t) {
  const t0 = 8.2, marchK = clamp((t - t0) / 3.2);
  if (t < t0) return null;
  const bow = smooth(T.bungkuk, T.bungkuk + .65, t) * (1 - smooth(T.selamat - .65, T.selamat - .05, t));
  const up = smooth(T.sertif - .75, T.sertif - .15, t) * (1 - smooth(B[2] - .55, B[2] - .08, t));
  if (marchK < 1) return walkP(t, 8.6, 9, { x: 0, z: lerp(-21.5, -3.4, marchK), yaw: 0, face: 'focus' });
  const talkSalute = win(t, T.selamat, 16.02);
  const stepSide = smooth(T.keluar - .3, T.keluar + 1.2, t);
  return idleP(t, 9, {
    ...(bow > 0 ? { lean: 72 * bow, head: [12 * bow, 0, 0] } : {}),
    armL: [lerp(4, 78, up), 14, lerp(10, 62, up)],
    armR: [lerp(-4, 78, up), 14, lerp(10, 62, up)],
    x: lerp(0, 4.4, stepSide), z: lerp(-3.4, -4.6, stepSide), yaw: lerp(0, -35, stepSide),
    face: talkSalute ? (Math.sin(t * 15) > 0 ? 'go' : 'focus') : 'focus',
  });
}

// ---------- kamera sinematik per adegan (framing bersih & seimbang di semua 7 adegan!)
const CAMS = [
  // 0: Konvoi 3D terlihat jelas di 5-8s -> Pengawal berbaris membungkuk -> Tegak hormat "Tuan Raka!"
  [[B[0], [0, 5.4, 12.6, 0, 4.4, -8]], [T.buka, [0, 5.8, 11.0, 0, 3.8, -22]], [8.2, [0, 6.4, 10.6, 0, 3.6, -18]], [T.bungkuk, [0, 8.2, 9.6, 0, 3.2, -6]], [T.selamat - .4, [-.4, 6.0, 8.8, 0, 4.1, -3.5]], [B[1], [-.4, 5.8, 8.2, 0, 4.1, -3.5]]],
  // 1: Bram & Nadia syok -> Close-up Sertifikat Kepemilikan utuh tanpa terpotong!
  [[B[1], [-3.4, 4.6, 10.8, -3.4, 4.2, 1.5]], [T.panik, [-3.3, 4.5, 9.2, -3.3, 4.2, 1.5]], [T.sertif - .55, [-3.3, 4.5, 9.2, -3.3, 4.2, 1.5]], [T.sertif - .05, [0, 4.7, 6.2, 0, 4.35, -1.8]], [T.pemilik, [0, 4.7, 5.7, 0, 4.35, -1.8]], [B[2], [0, 4.7, 5.6, 0, 4.35, -1.8]]],
  // 2: Karma Bram - Koin jelas di telapak tangan & Pecat!
  [[B[2], [-.2, 4.5, 9.2, -1.1, 4.0, 1.5]], [T.koin - .4, [-.4, 3.7, 8.4, -.6, 2.2, 2.3]], [T.taruh - .3, [-1.0, 3.9, 8.2, -1.1, 3.1, 1.2]], [T.ambil, [-1.0, 4.4, 8.8, -1.0, 4.1, 1.5]], [T.pecat, [-1.4, 4.6, 10.4, -1.8, 4.0, 1.5]], [B[3], [-1.4, 4.6, 10.8, -1.8, 4.0, 1.5]]],
  // 3: Karma Nadia & Berlian Biru (framing sedikit mundur agar callout & wajah Raka lapang!)
  [[B[3], [-.9, 4.4, 10.8, -.8, 3.5, 1.7]], [T.maaf, [.2, 4.2, 10.4, .2, 3.0, 1.9]], [T.mundur, [.6, 4.3, 9.8, .6, 3.5, 1.8]], [T.bukaKotak, [1.2, 3.8, 8.8, 1.4, 2.7, 2.2]], [T.terbelalak, [1.55, 4.5, 8.8, 1.55, 3.2, 2.6]], [T.cincin - .3, [1.55, 4.4, 7.6, 1.55, 3.25, 2.8]], [T.tadinya + .8, [1.55, 4.4, 7.7, 1.55, 3.25, 2.8]], [T.selesai - .6, [.4, 4.5, 9.6, .35, 3.6, 1.8]], [B[4], [.4, 4.5, 9.8, .35, 3.6, 1.8]]],
  // 4: Pengangkatan Sinta (lencana emas tampil jelas di atas tangan & di atas subtitle!)
  [[B[4], [1.9, 4.6, 10.8, 2.6, 4.0, 1.6]], [T.sinta + 1.2, [3.35, 4.4, 10.4, 3.35, 4.1, 1.7]], [T.lencana - .3, [3.35, 4.3, 9.0, 3.35, 3.85, 1.7]], [T.terima + .5, [3.35, 4.4, 9.8, 3.35, 4.1, 1.7]], [T.tepuk - .5, [3.2, 4.6, 10.6, 3.1, 4.0, 1.5]], [T.tepuk + .7, [2.0, 6.6, 17.0, 2.0, 3.6, -4.0]], [B[5], [2.0, 6.6, 17.5, 2.0, 3.6, -4.0]]],
  // 5: Split kontras — Raka & Sinta di kanan depan, Bram & Nadia digiring keluar di kiri belakang!
  [[B[5], [3.0, 4.7, 10.8, .2, 3.8, -5.0]], [T.jangan, [3.3, 5.0, 12.4, -.1, 3.8, -6.5]], [B[6], [3.4, 5.3, 14.5, -.2, 3.8, -7.5]]],
  // 6: Layar Tamat & CTA
  [[B[6], [0, 5, 10, 0, 4, 0]], [B[7], [0, 5, 10, 0, 4, 0]]],
];

// ---------- overlay sinematik + callout dramatis + subtitle karaoke + layar TAMAT
const root = document.getElementById('root');
const vigEl = document.createElement('div'); vigEl.style.cssText = 'position:absolute;inset:0;pointer-events:none;background:radial-gradient(ellipse at center,rgba(0,0,0,0) 52%,rgba(0,0,0,.58) 100%);opacity:.25;'; root.appendChild(vigEl);
const flashEl = document.createElement('div'); flashEl.style.cssText = 'position:absolute;inset:0;background:#fff7e0;opacity:0;pointer-events:none;'; root.appendChild(flashEl);

// Callout pop-up bergaya sinematik Ep 1 (disinkronkan ke momen klimaks!)
const calloutEl = document.createElement('div');
calloutEl.style.cssText = "position:absolute;left:60px;right:60px;top:210px;text-align:center;pointer-events:none;font:800 68px/1.1 'Montserrat',sans-serif;display:none;";
const calloutBox = document.createElement('span');
calloutBox.style.cssText = 'display:inline-block;padding:18px 44px;border-radius:30px;letter-spacing:.03em;text-shadow:0 4px 0 rgba(0,0,0,.45),0 10px 26px rgba(0,0,0,.5);box-shadow:0 16px 40px rgba(0,0,0,.48);';
calloutEl.appendChild(calloutBox); root.appendChild(calloutEl);

const CALLOUTS = [
  { t0: T.selamat - .1, t1: B[1] + .3, text: 'PEMILIK ASLI!', bg: 'linear-gradient(135deg,#ffe27a,#c98a12)', col: '#1a1102', brd: '4px solid #fff7d1', tilt: -2, shake: 4, size: 70 },
  { t0: T.sertif, t1: T.sertif + 2.8, text: 'TERBONGKAR!', bg: 'linear-gradient(135deg,#ffd24a,#d97706)', col: '#1a1102', brd: '4px solid #fff', tilt: 2, shake: 6, size: 68 },
  { t0: T.pecat - .05, t1: T.satpam + 1.2, text: 'RESMI DIPECAT!', bg: 'linear-gradient(135deg,#e11d48,#881337)', col: '#ffe14d', brd: '5px solid #ffd400', tilt: -3, shake: 11, size: 74 },
  { t0: T.cincin - .1, t1: T.tadinya - .15, text: 'BERLIAN MILIARAN!', bg: 'linear-gradient(135deg,#0c2b5e,#1d4ed8)', col: '#bae6fd', brd: '4px solid #7dd3fc', tilt: -2, shake: 4, size: 62 },
  { t0: T.manajer - .05, t1: T.tepuk + 1.6, text: 'MANAJER BARU!', bg: 'linear-gradient(135deg,#ffe27a,#d99b1e)', col: '#1f1402', brd: '4px solid #fff', tilt: 2, shake: 0, size: 70 },
  { t0: T.karma - .1, t1: B[6] - .15, text: 'KARMA INSTAN!', bg: 'linear-gradient(135deg,#1f1b24,#4c1d24)', col: '#ffd24a', brd: '4px solid #ffd24a', tilt: -2, shake: 3, size: 66 },
];
let callKey = -1;
function drawCallouts(t) {
  let k = -1; for (let i = 0; i < CALLOUTS.length; i++) if (t >= CALLOUTS[i].t0 && t < CALLOUTS[i].t1) { k = i; break; }
  if (k < 0) { calloutEl.style.display = 'none'; callKey = -1; return; }
  const c = CALLOUTS[k], a = t - c.t0, rem = c.t1 - t;
  if (k !== callKey) {
    callKey = k; calloutEl.style.display = '';
    calloutBox.textContent = c.text;
    calloutBox.style.background = c.bg; calloutBox.style.color = c.col; calloutBox.style.border = c.brd;
    calloutBox.style.fontSize = (c.size || 68) + 'px';
  }
  const pop = a < .22 ? lerp(.55, 1, back(a / .22)) : 1 + .02 * Math.sin(a * 8);
  const out = rem < .22 ? smooth(0, .22, rem) : 1;
  const shk = c.shake ? Math.sin(a * 55) * c.shake * Math.exp(-a * 5.2) : 0;
  calloutEl.style.opacity = clamp(a / .08) * out;
  calloutBox.style.transform = `translate(${shk.toFixed(1)}px,${(shk * .4).toFixed(1)}px) rotate(${c.tilt}deg) scale(${(pop * lerp(.88, 1, out)).toFixed(3)})`;
}

// Layar penutup TAMAT & Pilihan Cerita A/B (di belakang subtitle agar subtitle tetap jernih di atas!)
const F = "font-family:'Montserrat',sans-serif;font-weight:800;";
const endEl = document.createElement('div');
endEl.style.cssText = `position:absolute;inset:0;opacity:0;background:radial-gradient(circle at 50% 35%,#231d14 0%,#0b0c12 72%);overflow:hidden;pointer-events:none;${F}`;
root.appendChild(endEl);
const spark = Array.from({ length: 42 }, (_, i) => {
  const r = rng(200 + i), d = document.createElement('div');
  d.style.cssText = `position:absolute;width:${8 + r() * 13}px;height:${8 + r() * 13}px;background:${i % 4 === 0 ? '#7dd3fc' : '#ffd24a'};border-radius:3px;transform:rotate(45deg);box-shadow:0 0 14px rgba(255,210,74,.6);`;
  endEl.appendChild(d); return { d, x: r() * 1080, y: r() * 1920, v: 32 + r() * 64, p: r() * 6 };
});
const topPill = document.createElement('div');
topPill.style.cssText = 'position:absolute;left:0;right:0;top:175px;text-align:center;';
topPill.innerHTML = '<span style="display:inline-block;font-size:32px;letter-spacing:.18em;color:#141008;background:linear-gradient(135deg,#ffe27a,#d9a93c);padding:12px 34px;border-radius:999px;box-shadow:0 8px 24px rgba(255,210,74,.35)">EPISODE 2 • FINAL</span>';
endEl.appendChild(topPill);
const title = document.createElement('div');
title.style.cssText = 'position:absolute;left:0;right:0;top:270px;text-align:center;font-size:102px;color:#ffd24a;text-shadow:0 6px 0 rgba(0,0,0,.5),0 0 42px rgba(255,210,74,.55);';
title.textContent = 'CERITA TAMAT';
endEl.appendChild(title);
const divider = document.createElement('div');
divider.style.cssText = 'position:absolute;left:340px;right:340px;top:418px;height:5px;background:linear-gradient(90deg,transparent,#ffd24a,transparent);';
endEl.appendChild(divider);
const subPrompt = document.createElement('div');
subPrompt.style.cssText = 'position:absolute;left:60px;right:60px;top:452px;text-align:center;font-size:38px;color:rgba(255,255,255,.92);letter-spacing:.02em;';
subPrompt.textContent = 'PILIH CERITA BARU BERIKUTNYA:';
endEl.appendChild(subPrompt);

const mkCard = (x, letter, tag, txt, bg, brd, accent) => {
  const d = document.createElement('div');
  d.style.cssText = `position:absolute;left:${x}px;top:545px;width:448px;height:465px;border:5px solid ${brd};border-radius:38px;background:${bg};text-align:center;color:#fff;box-shadow:0 20px 50px rgba(0,0,0,.55);padding-top:26px;`;
  d.innerHTML = `<div style="display:inline-block;font-size:26px;letter-spacing:.12em;color:${accent};background:rgba(0,0,0,.4);padding:8px 22px;border-radius:999px;margin-bottom:8px">${tag}</div>
    <div style="font-size:168px;color:${accent};line-height:1.05;text-shadow:0 8px 28px rgba(0,0,0,.5)">${letter}</div>
    <div style="font-size:42px;line-height:1.22;padding:12px 22px 0;text-shadow:0 3px 10px rgba(0,0,0,.6)">${txt}</div>`;
  endEl.appendChild(d); return d;
};
const cardA = mkCard(72, 'A', 'MISTERI HOROR', 'Horor Sekolah<br>Tengah Malam', 'linear-gradient(160deg,rgba(48,25,84,.88),rgba(18,12,34,.92))', '#c084fc', '#e9d5ff');
const cardB = mkCard(560, 'B', 'DRAMA PLOT TWIST', 'Siswa Miskin<br>Ternyata Jenius', 'linear-gradient(160deg,rgba(82,56,12,.88),rgba(24,18,8,.92))', '#ffd24a', '#ffe27a');
const callBtn = document.createElement('div');
callBtn.style.cssText = 'position:absolute;left:0;right:0;top:1075px;text-align:center;font-size:46px;color:#1a1102;';
callBtn.innerHTML = '<span style="background:linear-gradient(135deg,#ffe27a,#d99b1e);border:4px solid #fff7d1;border-radius:999px;padding:18px 52px;display:inline-block;box-shadow:0 14px 36px rgba(255,210,74,.38)">Ketik A / B di Komentar &amp; Follow!</span>';
endEl.appendChild(callBtn);

// Subtitle karaoke pil gelap (tepat di atas endEl agar selalu tajam & terbaca!)
const subEl = document.createElement('div');
subEl.style.cssText = "position:absolute;left:56px;right:56px;top:1275px;text-align:center;font:800 54px/1.32 'Montserrat',sans-serif;color:#fff;pointer-events:none;";
const pill = document.createElement('span');
pill.style.cssText = 'display:inline-flex;flex-wrap:wrap;justify-content:center;align-items:baseline;column-gap:18px;row-gap:6px;max-width:100%;background:linear-gradient(180deg,rgba(14,14,22,.84),rgba(8,8,14,.92));border:2px solid rgba(255,212,0,.34);border-radius:36px;padding:18px 36px;box-shadow:0 14px 36px rgba(0,0,0,.48);text-shadow:0 3px 0 #000,0 -2px 0 #000,2px 0 0 #000,-2px 0 0 #000,0 6px 14px rgba(0,0,0,.7);';
subEl.appendChild(pill); root.appendChild(subEl);

let subKey = -2, wordSpans = [], wordRanges = [];
function drawSubs(t) {
  let k = -1; for (let i = 0; i < SUBS.length; i++) if (t >= SUBS[i].t0 && t < SUBS[i].t1) { k = i; break; }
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

const popIn = (el, a, extraScale = 1) => {
  const s = a < 0 ? 0 : a < .28 ? lerp(.4, 1, back(a / .28)) : 1 + .018 * Math.sin(a * 5);
  el.style.transform = `scale(${(s * extraScale).toFixed(3)})`;
  el.style.opacity = a < 0 ? 0 : clamp(a / .14);
};

function drawEndScreen(t) {
  const op = smooth(B[6] - .15, B[6] + .45, t);
  endEl.style.opacity = op;
  if (op > 0) {
    popIn(topPill, t - B[6] - .05);
    popIn(title, t - T.tamat + .05);
    subPrompt.style.opacity = smooth(T.tanya - .1, T.tanya + .35, t);
    divider.style.opacity = smooth(T.tamat, T.tamat + .4, t);
    popIn(cardA, t - T.ketikA + .08, t >= T.ketikA && t < T.ketikB ? 1.03 : 1);
    popIn(cardB, t - T.ketikB + .08, t >= T.ketikB && t < T.follow ? 1.03 : 1);
    popIn(callBtn, t - T.follow + .1, 1 + (t > T.follow + .3 ? .025 * Math.sin((t - T.follow) * 7) : 0));
    spark.forEach((s) => {
      s.d.style.left = s.x + 'px';
      s.d.style.top = ((s.y - t * s.v) % 1920 + 1920) % 1920 + 'px';
      s.d.style.opacity = .25 + .65 * Math.abs(Math.sin(t * 2.4 + s.p));
    });
  }
}

// ---------- helper camera shake & flash deterministik
function shakeAt(t, t0, amp, dur = .65, freq = 42) {
  const a = t - t0; if (a < 0 || a > dur) return [0, 0];
  const d = Math.exp(-a * (5.0 / dur)) * amp;
  return [Math.sin(a * freq) * d, Math.cos(a * freq * 1.37) * d * .85];
}
function flashPulse(t, t0, peak = .8, dur = .5) {
  const a = t - t0; if (a < -.08 || a > dur) return 0;
  return a < 0 ? peak * smooth(-.08, 0, a) : peak * Math.exp(-a * (5.5 / dur));
}

// ---------- render satu frame
const hide = (k, v) => { k.root.visible = v; };
function renderAt(t) {
  const i = sceneIdx(t);
  // Pintu kaca terbuka lebar + konvoi 3D melaju mendekati pintu + lampu sorot & strobo VIP
  const op = easeOut(clamp((t - T.buka) / 1.15));
  doors[0].position.x = -2.2 - 4.25 * op;
  doors[1].position.x = 2.2 + 4.25 * op;
  convoyCars.forEach((car, idx) => {
    const f = easeOut(clamp((t - (T.buka - .9) - idx * .45) / 4.2));
    car.g.position.z = lerp(car.zStart, car.zEnd, f);
    car.flares.forEach((fl) => { fl.scale.setScalar(.75 + .45 * f + .12 * Math.sin(t * 9 + idx)); });
  });
  const ka = t - (T.buka - .2);
  flood.material.opacity = op * (i === 4 ? .06 : i === 5 ? .14 : .26);
  convoyFlare.visible = ka > 0 && i < 4;
  if (convoyFlare.visible) {
    const cf = easeOut(clamp(ka / 3.0));
    convoyFlare.material.opacity = (i === 0 ? .55 : .24) * cf;
    convoyFlare.scale.set(1 + .45 * cf, 1 + .25 * cf, 1);
  }
  strobes.forEach(({ m, idx }) => {
    m.visible = ka > .3 && i < 4;
    if (m.visible) { const pulse = Math.max(0, Math.sin(t * 14 + idx * Math.PI)); m.material.opacity = (i === 0 ? .52 : .2) * (pulse ** 3) * clamp(ka / .9); }
  });

  // Cahaya & mood warna per adegan (biru-putih konvoi -> dramatis -> hangat keemasan untuk Sinta!)
  const coolK = i === 4 ? 0 : i === 5 ? .22 : smooth(T.buka - .4, T.buka + 1.4, t) * .72;
  stage.sun.color.set('#ffe2b4').lerp(new THREE.Color('#a8c8ff'), coolK);
  stage.sun.intensity = lerp(1.38, 1.06, coolK);
  stage.hemi.intensity = lerp(1.18, .96, coolK);
  if (i === 4) { stage.sun.color.set('#ffe4a8'); stage.sun.intensity = 1.42; }

  // Debu emas melayang
  goldDust.forEach((p) => {
    p.m.position.set(p.x + Math.sin(t * p.sp + p.ph) * .35, p.y + Math.cos(t * p.sp * .7 + p.ph) * .28, p.z);
    p.m.scale.setScalar(.75 + .35 * Math.sin(t * 2.4 + p.ph));
  });

  // Konfeti perayaan saat Sinta jadi Manajer Baru
  const confA = t - T.tepuk;
  confetti.forEach((cf) => {
    cf.m.visible = confA > 0 && confA < 7.5;
    if (cf.m.visible) {
      const y = cf.y0 - confA * cf.sp;
      cf.m.visible = y > .15;
      cf.m.position.set(cf.x + Math.sin(t * 2.4 + cf.ph) * .65, y, cf.z + Math.cos(t * 1.9 + cf.ph) * .4);
      cf.m.rotation.set(t * cf.rx, t * 2.8 + cf.ph, t * 1.7);
    }
  });

  // Tokoh & properti
  const R = rakaP(t); pose(raka, R);
  phone.visible = phoneGlow.visible = t < 2.25;
  boxPose(t, R);
  coinsFloor[0].visible = t < T.koin + .85;

  const pale = t >= T.buka + .7;
  hide(bram, !pale); hide(bramP_, pale); hide(nadia, !pale); hide(nadiaP_, pale);
  const bk = pale ? bramP_ : bram, nk = pale ? nadiaP_ : nadia;
  pose(bk, bramP(t)); pose(nk, nadiaP(t));
  if (pale) {
    bk.sweat.position.y = .52 - .12 * ((t * 1.6) % 1);
    nk.sweat.position.y = .52 - .12 * (((t + .5) * 1.6) % 1);
  }
  bk.shades.visible = t < T.sertif + .6;
  const sl = smooth(T.sunyi, T.sertif, t);
  bk.shades.position.y = -.30 * sl; bk.shades.rotation.z = .36 * sl * Math.sin(t * 3.2);

  // Koin di tangan Raka -> telapak tangan Bram (menghadap kamera agar bulat emasnya terbaca jelas!)
  const srcCoin = t >= T.koin + .85 && t < T.taruh + .4 ? raka.elbowL : (t >= T.taruh + .4 && t < T.satpam + 1.8 ? bk.elbowR : null);
  heldCoin.visible = !!srcCoin;
  if (srcCoin) {
    srcCoin.updateWorldMatrix(true, false);
    tmpV.set(0, -.92, .32); srcCoin.localToWorld(tmpV);
    heldCoin.position.set(tmpV.x, tmpV.y + .28, tmpV.z + .68);
    heldCoin.rotation.y = .25 * Math.sin(t * 4.5);
    coinHalo.scale.setScalar(.85 + .25 * Math.sin(t * 8));
  }
  // Air mata Nadia & Sinta
  nk.tears.forEach((m, idx) => { m.visible = t > T.berlutut + .5 && t < T.keluar + 4; m.position.y = -.14 - .16 * (((t * 1.8) + idx * .4) % 1); });
  pose(sinta, sintaP(t));
  sintaTears.forEach((m, idx) => { m.visible = t > T.lencana + .8 && t < B[5] + 2; m.position.y = -.14 - .14 * (((t * 1.5) + idx * .35) % 1); });
  sintaPinnedBadge.visible = t >= T.lencana + 2.2;

  // Kepala pengawal & sertifikat
  const cP = chiefP(t); hide(chief, !!cP); if (cP) pose(chief, cP);
  cert.visible = t >= T.sertif - .75 && t < B[2] - .08;
  if (cert.visible) certHalo.scale.setScalar(.92 + .18 * Math.sin(t * 5));

  guards.forEach((g, n) => { const p = guardP(t, n); hide(g, !!p); if (p) pose(g, p); });
  guests.forEach((g) => pose(g, guestP(t, g)));
  staff.forEach((g) => pose(g, guestP(t, g)));

  // Lencana emas manajer ditampilkan jelas di antara Raka & Sinta, tepat di atas tangan & subtitle!
  goldBadge.visible = t >= T.lencana - .35 && t < T.lencana + 2.5;
  if (goldBadge.visible) {
    const k = smooth(T.lencana - .1, T.lencana + 1.35, t);
    goldBadge.position.set(lerp(2.7, 3.85, k), lerp(3.75, 3.70, k) + .10 * Math.sin(t * 5.5), 2.85);
    goldBadge.rotation.y = .22 * Math.sin(t * 3.0);
    goldBadge.scale.setScalar(1.32 + .07 * Math.sin(t * 6));
    badgeHalo.scale.setScalar(.85 + .25 * Math.sin(t * 7));
  }

  // Kamera + camera shake + dynamic FOV
  const c = track(t, CAMS[i]), h = .042 * Math.sin(t * 1.9);
  const sh1 = shakeAt(t, T.buka, .32, .6, 40);
  const sh2 = shakeAt(t, T.sertif, .22, .5, 36);
  const sh3 = shakeAt(t, T.pecat, .40, .65, 46);
  const sh4 = shakeAt(t, T.cincin, .20, .5, 34);
  const sx = sh1[0] + sh2[0] + sh3[0] + sh4[0];
  const sy = sh1[1] + sh2[1] + sh3[1] + sh4[1];
  const targetFov = (i === 1 && t >= T.sertif - .2) ? 50 : (i === 3 && t >= T.cincin - .6 && t < T.selesai - .6 ? 52 : (i === 4 && t >= T.lencana - .4 && t < T.terima ? 52 : 58));
  if (Math.abs(camera.fov - targetFov) > .05) { camera.fov = targetFov; camera.updateProjectionMatrix(); }
  camera.position.set(c[0] + h + sx, c[1] + h * .6 + sy, c[2]);
  camera.lookAt(c[3] + h * .5 + sx * .4, c[4] + sy * .4, c[5]);
  camera.updateMatrixWorld();

  // Flash & vignette sinematik
  flashEl.style.opacity = Math.min(1, flashPulse(t, T.buka, .45, .35) + flashPulse(t, T.sertif, .55, .4) + flashPulse(t, T.pecat, .38, .28) + flashPulse(t, T.cincin, .62, .45) + flashPulse(t, T.manajer, .35, .35));
  const tense = win(t, T.sunyi, T.pecat + 1.5) || win(t, T.nadia, T.selesai + .5);
  vigEl.style.opacity = i === 6 ? .18 : (tense ? .46 : (i === 4 ? .16 : .26));

  stage.render();
  drawEndScreen(t);
  drawSubs(t);
  drawCallouts(t);
}
window.addEventListener('hf-seek', (e) => renderAt(e.detail.time));
renderAt(window.__hfThreeTime || 0);
</script>
</div>
</body></html>
