// PlaySurf Next Generation: poses da escolha de surfista, feitas com o esqueleto do jogo (o T parado vira gente).
// Referencial do corpo: altura 1, f = para a frente, u = para cima, o = para fora (do lado do braço). s=+1 braço direito (z>0), -1 esquerdo.
import * as THREE from 'three';
const V3 = THREE.Vector3, Q = THREE.Quaternion, M4 = THREE.Matrix4, D2R = Math.PI / 180;
// cada braço: w = punho [f,u,o]; hw/bk/cf no texto = largura do quadril, costas e peito do personagem; e = para onde o cotovelo aponta;
// d = direção dos dedos; p = para onde a palma olha; c = quanto a mão fecha (0..1); i = indicador esticado; t = polegar
const ARM = {
  // braço solto: r = direção do ombro ao punho, k = quanto do alcance (perto de 1 = quase esticado)
  relax: b => ({ r: [.08, -1, .13], k: .985, mo: b.at(.53) + .026, e: [-1, 0, .06], d: [.16, -1, -.10], p: [-.30, 0, -1], c: .30 }),
  relax2: b => ({ r: [.17, -1, .15], k: .968, mo: b.at(.53) + .030, e: [-1, 0, .10], d: [.30, -1, -.16], p: [-.42, 0, -1], c: .38 }),
  hip: b => ({ w: [-.012, .580, b.at(.580) + .020], e: [-.42, .05, 1], d: [.80, -.55, -.42], p: [-.30, -.25, -1], c: .30 }),
  hipLow: b => ({ w: [.006, .556, b.at(.556) + .020], e: [-.55, 0, 1], d: [.62, -.80, -.36], p: [-.35, -.15, -1], c: .36 }),
  fist: b => ({ w: [.0, .574, b.at(.574) + .030], e: [-.30, .05, 1], d: [-.15, -.45, -1], p: [-1, -.2, .2], c: .95 }),
  clawLow: b => ({ r: [.14, -1, .34], k: .95, mo: b.hw + .05, e: [-1, 0, .3], d: [.35, -1, -.05], p: [-.3, 0, -1], c: .12 }),
  belt: b => ({ w: [Math.min(.085, b.cf + .005), .572, b.at(.565) * .90], e: [-.55, 0, 1], d: [.10, -1, -.50], p: [-1, -.1, -.35], c: .30 }),
  pocket: b => ({ w: [.030, .528, b.at(.528) + .012], e: [-1, 0, .62], d: [.18, -1, -.30], p: [-.35, 0, -1], c: .22 }),
  wave: () => ({ w: [.085, .925, .235], e: [-.25, -1, .55], d: [.05, 1, .10], p: [1, 0, -.18], c: .12 }),
  shaka: () => ({ w: [.105, .880, .222], e: [-.25, -1, .50], d: [.02, 1, -.12], p: [-1, .05, -.25], c: .14, sh: 1 }),
  heart: b => ({ w: [b.cf + .022, .690, .050], e: [-.10, -.55, 1], d: [.05, .42, -1], p: [-1, 0, -.05], c: .16 }),
  lapel: b => ({ w: [b.cf + .030, .700, .072], e: [-.25, -.75, .9], d: [.0, .60, -.80], p: [-1, 0, -.1], c: .70 }),
  crossA: b => ({ w: [b.cf + .030, .668, -.052], e: [.05, -.85, .75], d: [-.10, .16, -1], p: [-1, -.2, .1], c: .22 }),
  crossB: b => ({ w: [b.cf + .056, .650, -.030], e: [.12, -.85, .75], d: [-.30, .22, -1], p: [-1, -.1, .25], c: .26 }),
  chin: b => ({ w: [b.cf + .070, .768, .030], e: [.10, -1, .22], d: [-.42, 1, -.18], p: [-1, -.35, 0], c: .55, i: 1 }),
  prop: b => ({ w: [b.cf + .040, .640, -.040], e: [-.05, -.7, .8], d: [-.08, .10, -1], p: [-1, .25, 0], c: .30 }),
  behind: () => ({ w: [-.075, .905, .088], e: [.10, .22, 1], d: [-.18, .28, -1], p: [1, 0, -.1], c: .25 }),
  back: b => ({ w: [-b.bk - .030, .548, .028], e: [-.42, -.1, 1], d: [-.10, -.42, -1], p: [-1, 0, .1], c: .35 }),
  look: () => ({ w: [.098, .925, .105], e: [.25, -.25, 1], d: [-.05, .16, -1], p: [-.30, -1, 0], c: .06 }),
  point: () => ({ w: [.06, 1.10, .33], e: [-.2, -.8, .9], d: [.10, 1, .42], p: [1, -.1, 0], c: .95, i: 1 }),
  guardF: b => ({ w: [.232, .735, .030], e: [.0, -1, .30], d: [.35, 1, -.05], p: [.10, .02, -1], c: .08 }),
  guardB: b => ({ w: [b.cf + .075, .650, .022], e: [-.35, -.55, .85], d: [.55, .85, -.25], p: [.05, .02, -1], c: .10 }),
  pray: b => ({ w: [b.cf + .052, .676, .018], e: [.0, -.45, 1], d: [.12, 1, -.08], p: [0, 0, -1], c: .03 }),
  claw: () => ({ w: [.172, .735, .172], e: [-.45, -.75, .75], d: [.80, .45, -.12], p: [.42, -.85, -.2], c: .62 }),
  offer: () => ({ w: [.165, .668, .165], e: [-.55, -1, .35], d: [1, .10, .42], p: [.0, 1, -.18], c: .14 }),
  offerLow: b => ({ w: [.105, .590, Math.max(.200, b.hw + .08)], e: [-.8, -.4, .5], d: [.75, -.35, .60], p: [.45, .80, -.25], c: .18 }),
  finger: () => ({ w: [.125, .835, .150], e: [-.20, -1, .42], d: [.12, 1, -.05], p: [.7, 0, -.7], c: .95, i: 1 }),
  tool: () => ({ w: [.165, .700, .118], e: [-.6, -1, .35], d: [.85, .42, -.22], p: [-.15, -.15, -1], c: .68 }),
  hold: b => ({ w: [b.cf + .100, .628, .072], e: [-.5, -.75, .6], d: [.62, .10, -.78], p: [-.75, .28, -.3], c: .55 }),
  fifth: () => ({ w: [.058, 1.055, .058], e: [.05, .1, 1], d: [.05, .62, -.80], p: [.1, -1, -.1], c: .16 }),
  second: () => ({ w: [.120, .722, .245], e: [-.35, -.15, 1], d: [.35, -.10, 1], p: [.8, -.6, -.2], c: .14 }),
  low: b => ({ w: [.075, .548, Math.max(.165, b.hw + .055)], e: [-.55, 0, 1], d: [.35, -.85, .45], p: [.2, -.35, -1], c: .12 }),
  ready: b => ({ w: [.105, .610, Math.max(.205, b.hw + .07)], e: [-.7, -.15, .8], d: [.75, -.62, -.15], p: [-.15, -.55, -.8], c: .55 }),
  strong: b => ({ r: [.10, -1, .30], k: .965, mo: b.at(.53) + .05, e: [-1, 0, .25], d: [.14, -1, -.16], p: [-.55, 0, -1], c: .86 }),
  selfie: () => ({ w: [.165, .880, .160], e: [-.1, -1, .55], d: [.25, 1, -.18], p: [-1, .1, -.2], c: .30 }),
  // selfie viva da modelo: vendo a foto, braço esticado para cima, e o V da outra mão
  phLow: () => ({ w: [.205, .720, .062], e: [-.45, -1, .50], d: [.42, 1, -.22], p: [-1, .42, -.12], c: .34 }),
  phUp: () => ({ r: [.56, .86, .30], k: .978, mo: 0, e: [-.35, -.55, 1], d: [.42, 1, .06], p: [-1, -.28, -.42], c: .34 }),
  vMid: () => ({ w: [.150, .720, .235], e: [-.55, -1, .75], d: [.40, .75, .22], p: [.55, -.35, -.55], c: .40 }),
  vee: () => ({ w: [.118, .842, .150], e: [-.20, -1, .62], d: [.02, 1, .10], p: [1, .02, -.10], c: .95, v2: 1 }),
  // o "67": as duas mãos na frente, palmas para cima, uma sobe enquanto a outra desce
  sixUp: () => ({ w: [.150, .738, .096], e: [-.75, -1, .30], d: [1, .20, .06], p: [-.12, 1, -.10], c: .10 }),
  sixDn: () => ({ w: [.172, .628, .104], e: [-1, -.75, .30], d: [1, -.10, .06], p: [.06, 1, -.10], c: .10 }),
  skirt: b => ({ r: [.16, -1, .42], k: .965, mo: b.hw + .05, e: [-1, 0, .5], d: [.30, -1, -.05], p: [-.2, 0, -1], c: .55 }),
  robot: b => ({ r: [.22, -1, .20], k: .93, mo: b.hw + .045, e: [-1, 0, .15], d: [.42, -1, -.04], p: [-.1, 0, -1], c: .15 }),
};
// personagem: [braço direito, braço esquerdo, perna de apoio (+1 direita), quanto solta o quadril, giro da cabeça, inclinação da cabeça, giro do peito]
const P = {
  pro: ['relax2', 'hipLow', -1, 1, 8, 3, -5], legend: ['crossB', 'crossA', 1, .7, -5, 0, 4], charger: ['relax', 'hip', -1, .9, 7, 2, -6], shredder: ['shaka', 'pocket', -1, 1, 8, 4, -6],
  girl: ['relax2', 'hip', -1, 1.2, 9, 4, -7], champ: ['hip', 'relax2', 1, 1.1, -7, -3, 6], wchamp: ['hip', 'hip', 1, 1, 6, 2, 5], cruiser: ['hipLow', 'relax', 1, .0, 6, 2, 0], theo2: ['sixUp', 'sixDn', -1, .45, 3, 4, -2], 'theo2#2': ['sixDn', 'sixUp', -1, .45, -3, -4, 2],
  chef: ['offer', 'hipLow', -1, .7, 7, 3, -5], boss: ['back', 'back', -1, .7, 6, 2, -5], gamer: ['hold', 'hold', 1, .8, 0, 0, 0], pizza: ['offer', 'relax', -1, .8, 8, 4, -5], disco: ['point', 'hip', -1, 1.4, 12, 4, -9],
  maddoctor: ['finger', 'prop', -1, .7, 8, 6, -5], cleanfreak: ['finger', 'hip', -1, .8, 6, 3, -5], shopaholic: ['offerLow', 'heart', -1, 1.1, 8, 5, -7], topmodel: ['selfie', 'hip', -1, 1.4, 10, 5, -8],
  ballerina: ['fifth', 'second', -1, .5, 8, 4, -4], magician: ['offer', 'back', -1, .7, 7, 3, -6], astronaut: ['wave', 'relax2', -1, .6, 6, 3, -4],
  samurai: ['ready', 'fist', -1, .5, 5, 0, -8], kungfu: ['guardF', 'guardB', -1, .4, 4, 0, -10], flyer: ['pray', 'pray', 1, .5, 5, 4, 0], empress: ['prop', 'relax', 1, .6, 6, 2, 4], nilequeen: ['heart', 'low', -1, .9, 8, 2, -6], marquise: ['skirt', 'skirt', 1, .5, 8, 4, 4],
  pirate: ['ready', 'fist', -1, 1, 8, 3, -7], cowboy: ['relax2', 'belt', -1, 1, 6, 2, -5], wizard: ['relax2', 'relax', -1, .5, 6, 3, -4], alien: ['wave', 'relax', -1, .4, 4, 4, -2], robot: ['robot', 'wave', 1, .3, 5, 3, 3],
  dragon: ['claw', 'claw', -1, .6, 6, 0, -5], gargoyle: ['claw', 'clawLow', 1, .6, -6, 0, 5], goblin: ['claw', 'claw', 1, .6, -6, 4, 4], angel: ['offerLow', 'offerLow', 1, .7, 5, 3, 3], thunder: ['strong', 'fist', -1, .7, 6, 0, -5],
  local: ['shaka', 'relax2', -1, 1, 8, 3, -5], haole: ['relax2', 'wave', 1, .9, -6, -4, 5], talent: ['relax2', 'pocket', -1, 1, 8, 3, -5], pro2: ['strong', 'hipLow', -1, .9, 7, 0, -5], adrenaline: ['strong', 'fist', -1, .8, 6, 0, -5],
  kurt: ['relax', 'pocket', -1, 1.1, 8, 8, -5], bob: ['point', 'heart', -1, 1, 8, 5, -6], amy: ['relax2', 'hip', -1, 1.3, 9, 5, -7], wolfgang: ['tool', 'back', -1, .6, 7, 3, -5], brad: ['pocket', 'relax2', -1, 1, 8, 4, -5], jimi: ['tool', 'hold', -1, 1, 8, 6, -7], john: ['chin', 'prop', -1, .8, 7, 3, -4],
  duke: ['crossB', 'crossA', 1, .6, -5, 0, 4], santos: ['look', 'hip', -1, .7, 8, 2, -5], pedro2: ['lapel', 'back', -1, .5, 6, 0, -4], tiradentes: ['offerLow', 'offerLow', 1, .5, 5, 3, 3], carmen: ['wave', 'hip', -1, 1.5, 10, 6, -8], einstein: ['chin', 'prop', -1, .7, 7, 5, -4],
  napoleon: ['heart', 'back', -1, .5, 6, 0, -5], cleopatra: ['low', 'hip', -1, .9, 8, 2, -6], leonardo: ['tool', 'relax', -1, .7, 7, 3, -5], frida: ['hipLow', 'relax2', 1, .9, -6, 0, 5], lincoln: ['lapel', 'relax', -1, .5, 6, 0, -4], caesar: ['offer', 'lapel', -1, .7, 7, 0, -6],
  mozart: ['tool', 'relax2', -1, .8, 8, 4, -6], darwin: ['chin', 'back', -1, .5, 6, 3, -4], newton: ['offer', 'relax', -1, .6, 7, 4, -5], curie: ['finger', 'prop', -1, .6, 6, 3, -4], shakespeare: ['heart', 'offerLow', -1, .8, 8, 4, -6], tut: ['crossB', 'crossA', 1, .3, 0, 0, 0], chaplin: ['relax2', 'hip', -1, 1.2, 8, 7, -5],
};
const mixV = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t), WC = new WeakMap();
export function makePoser(RIG) {
  const mesh = RIG.mesh, sk = mesh.skeleton, bones = sk.bones, nb = bones.length, ix = r => bones.indexOf(r.bone), b = RIG.b;
  const rest = sk.boneInverses.map(m => new V3().setFromMatrixPosition(new M4().copy(m).invert())), fwd = new V3(1, 0, 0), up = new V3(0, 1, 0);
  // junto de cada osso: qual peça do corpo o carrega
  const own = new Array(nb).fill(null), set = (r, k) => { if (r) own[ix(r)] = k };
  set(b.pel, 'pel'); RIG.spine.forEach((r, i) => set(r, 'sp' + i)); set(b.chest, 'chest'); if (b.neck) set(b.neck, 'neck'); set(b.head, 'head');
  RIG.arm.forEach((a, i) => { set(a.cl, 'cl' + i); set(a.up, 'up' + i); set(a.fo, 'fo' + i); a.tw.forEach((t, k) => set(t, 'tw' + k + i)); set(a.ha, 'ha' + i) });
  RIG.leg.forEach((l, i) => { set(l.th, 'th' + i); set(l.sh, 'sh' + i); set(l.ft, 'ft' + i) });
  // dedos: correntes de três ossos saindo da mão; o polegar é a corrente que nasce mais perto do punho
  const fing = [[], []], isB = o => o && o.isBone;
  RIG.arm.forEach((a, i) => { const h = bones[ix(a.ha)]; for (const c of h.children.filter(isB)) { const ch = [c]; for (let k; (k = ch[ch.length - 1].children.filter(isB)).length;) ch.push(k[0]); fing[i].push(ch.map(o => bones.indexOf(o))) }
    const hz = Math.abs(rest[ix(a.ha)].z); fing[i].sort((x, y) => rest[x[0]].x - rest[y[0]].x); let t = 0, m = 9; fing[i].forEach((c, k) => { const z = Math.abs(rest[c[c.length - 1]].z) - hz; if (z < m) { m = z; t = k } }); fing[i].thumb = t });
  const eul = new THREE.Euler(), rot = (x, y, z) => new Q().setFromEuler(eul.set(x * D2R, y * D2R, z * D2R, 'YXZ'));
  const basis = (y, xh) => { const Y = y.clone().normalize(), X = xh.clone().addScaledVector(Y, -xh.dot(Y)); if (X.lengthSq() < 1e-9) X.set(Y.y, Y.z, Y.x).addScaledVector(Y, -Y.dot(X)); X.normalize(); return new Q().setFromRotationMatrix(new M4().makeBasis(X, Y, new V3().crossVectors(X, Y))) };
  // transformação rígida: gira q em volta de a e leva a para t
  const rig = (q, a, t) => ({ q: q.clone(), t: t.clone().sub(a.clone().applyQuaternion(q)) }), app = (d, v) => v.clone().applyQuaternion(d.q).add(d.t);
  const turn = (d, a, q) => { const w = d.q.clone().multiply(q), p = app(d, a); return rig(w, a, p) }; // filho: gira q (no corpo parado) em volta da junta a
  return function pose(key, geo, P0, N0, still, two, over, L) { // L = boneco vivo: {m: medidas, pn: palmas, w: pesos, rip, b: {dx,dy,dz,cz,st,fx}, mid(D)}
    const def = over || P[two ? key + '#2' : key]; if (!def) return null; const [ar, al, sup, hipK, hy, ht, cy, hp = 0] = def, fs = 1, B = {}, D = {}, si = geo.attributes.skinIndex, sw = geo.attributes.skinWeight; if (!si || !sw) return null; const n = si.count, X = P0, X0 = L ? P0 : Float32Array.from(P0);
    // medidas do corpo na pose parada: largura do quadril, peito e costas
    if (L && L.m) Object.assign(B, L.m); else { let hw = 0, cf = -9, bk = 9; const cx = rest[ix(b.chest)].x; for (let i = 0; i < n; i++) { const x = X[i * 3], y = X[i * 3 + 1], z = Math.abs(X[i * 3 + 2]); if (y > .535 && y < .60 && z < .2) hw = Math.max(hw, z); if (y > .62 && y < .70 && z < .055) cf = Math.max(cf, x); if (y > .52 && y < .60 && z < .05) bk = Math.min(bk, x) }
      B.hw = Math.min(.15, Math.max(.07, hw)); B.at = y0 => { let m = 0; for (let i = 0; i < n; i++) { const z = Math.abs(X0[i * 3 + 2]); if (Math.abs(X0[i * 3 + 1] - y0) < .014 && z < .19) m = Math.max(m, z) } return Math.min(.17, Math.max(.06, m)) }; B.cf = Math.min(.14, Math.max(.03, cf)); B.bk = Math.min(.12, Math.max(.03, -bk)); B.cx = cx; if (L) L.m = B }
    const kid = key === 'theo2', J0 = v => { if (!kid || v.y < .6) return v; const u = Math.abs(v.z); return new V3(v.x, v.y, Math.sign(v.z) * (u - Math.min(u, .12) * .12 - Math.max(0, u - .12) * .20)) }, RS = bi => J0(rest[bi]);
    if (kid) for (const a of RIG.arm) { const e = J0(a.fo.A0), w = J0(a.ha.A0), s = e.z > 0 ? 1 : -1; for (let i = 0; i < n; i++) { const z = P0[i * 3 + 2] * s, y = P0[i * 3 + 1]; if (z < .15 || y < .6) continue; const t = Math.min(1, Math.max(0, (z - .15) / (Math.abs(w.z) - .15))), q = Math.min(1, Math.max(0, (z - Math.abs(e.z)) / (Math.abs(w.z) - Math.abs(e.z)))), ax = e.x + (w.x - e.x) * q, ay = e.y + (w.y - e.y) * q, m = 1 - .09 * t; P0[i * 3] = ax + (P0[i * 3] - ax) * m; P0[i * 3 + 1] = ay + (y - ay) * m } }
    // para onde a palma olha neste modelo: o eixo mais fino da mão, para baixo ou para a frente
    const palm = i => { if (L && L.pn && L.pn[i]) return L.pn[i].clone(); const h = J0(RIG.arm[i].ha.A0), s = h.z > 0 ? 1 : -1, z0 = Math.abs(h.z) + .022, z1 = z0 + .042; let c = 0, mx = 0, my = 0, xx = 0, yy = 0, xy = 0; for (let v = 0; v < n; v++) { const z = X0[v * 3 + 2] * s; if (z > z0 && z < z1 && X0[v * 3 + 1] > .55) { c++; mx += X0[v * 3]; my += X0[v * 3 + 1] } } if (c < 12) return new V3(0, -1, 0); mx /= c; my /= c;
      for (let v = 0; v < n; v++) { const z = X0[v * 3 + 2] * s; if (z > z0 && z < z1 && X0[v * 3 + 1] > .55) { const x = X0[v * 3] - mx, y = X0[v * 3 + 1] - my; xx += x * x; yy += y * y; xy += x * y } } const a = .5 * Math.atan2(2 * xy, xx - yy), N = new V3(-Math.sin(a), Math.cos(a), 0); if (N.x - N.y * 1.02 < 0) N.negate(); return N };
    if (L && !L.pn) L.pn = [palm(0), palm(1)]; const LV = L, lb = L && L.b || {}, lz = lb.cz || 0, k = still ? 0 : hipK, A = r => J0(r.A0);
    // tronco: o quadril cai para o lado da perna de apoio, o peito compensa, a cabeça volta para a frente
    const pel = A(b.pel), pT = pel.clone().add(new V3(.004 * k, -.006 - .004 * k, sup * .016 * k)).add(new V3(lb.dx || 0, lb.dy || 0, lb.dz || 0));
    D.pel = rig(rot(sup * 3.6 * k, -cy * .35 * k, 0), pel, pT);
    RIG.spine.forEach((r, i) => { D['sp' + i] = turn(D[i ? 'sp' + (i - 1) : 'pel'], A(r), rot(-sup * 2.6 * k, cy * .35 * k, -.8 - lz * .3)) });
    const lastS = 'sp' + (RIG.spine.length - 1); D.chest = turn(D[lastS] || D.pel, A(RIG.spine.length ? RIG.spine[RIG.spine.length - 1] : b.chest), rot(-sup * 1.4 * k, cy * .5 * k, 1.2 - lz * .4));
    const nq = rot(ht * .45 + sup * .5 * k, hy * .4 - cy * .2 * k, .8 + hp * .4), hq = rot(ht * .55, hy * .6, -.8 + hp * .6); if (b.neck) D.neck = turn(D.chest, A(b.neck), nq); D.head = turn(D.neck || D.chest, A(b.head), hq);
    if (L && L.mid) L.mid(D, app);
    // braços
    RIG.arm.forEach((a, i) => { const s = A(a.up).z > 0 ? 1 : -1, W = v => new V3(v[0], v[1], v[2] * s), S0 = A(a.up), lU = S0.distanceTo(A(a.fo)), lF = A(a.fo).distanceTo(A(a.ha)), which = s > 0 ? ar : al;
      const fixR = q => { if (q.r) { const v = new V3(...q.r).normalize().multiplyScalar((lU + lF) * q.k); q.w = [S0.x + v.x, S0.y - .010 + v.y, Math.max(Math.abs(S0.z) + v.z, q.mo)]; q.r = null } return q };
      // entre duas poses do mesmo braço (uma chave da animação)
      const sp = typeof which === 'function' ? which({ s, S0, lU, lF, B, D, app, named: nm => { const q = (LV.nq || (LV.nq = {}))[nm + i] || (LV.nq[nm + i] = fixR(ARM[nm](B))), v = new V3(q.w[0], q.w[1], q.w[2] * s); return { T: app(q.w[1] < .62 ? D.pel : D.chest, v), e: W(q.e), d: W(q.d), p: W(q.p), c: q.c, sh: q.sh } } }) : typeof which === 'string' ? ARM[which](B) : (() => { const a1 = fixR(ARM[which[0]](B)), b1 = fixR(ARM[which[1]](B)), t = which[2]; return { w: mixV(a1.w, b1.w, t), e: mixV(a1.e, b1.e, t), d: mixV(a1.d, b1.d, t), p: mixV(a1.p, b1.p, t), c: a1.c + (b1.c - a1.c) * t, v2: b1.v2 ? t : 0 } })();
      if (sp.r) { const v = new V3(...sp.r).normalize().multiplyScalar((lU + lF) * sp.k); sp.w = [S0.x + v.x, S0.y - .010 + v.y, Math.max(Math.abs(S0.z) + v.z, sp.mo)] }
      const VV = v => v.isVector3 ? v.clone() : W(v), T = sp.T ? sp.T.clone() : app(D.chest, new V3(sp.w[0], sp.w[1], sp.w[2] * s)); if (!sp.T && !sp.r && sp.w[1] < .62) { T.copy(app(D.pel, new V3(sp.w[0], sp.w[1], sp.w[2] * s))) } // mão no quadril acompanha o quadril
      // clavícula: desce com o braço solto, sobe com o braço no alto
      const dir0 = T.clone().sub(app(D.chest, S0)).normalize(), lift = dir0.y; D['cl' + i] = turn(D.chest, A(a.cl), rot(-s * (lift > 0 ? lift * 16 : (kid ? lift * 6 - 13 : lift * 13)), 0, 0)); if (dir0.x > .3) D['cl' + i] = turn(D['cl' + i], A(a.cl), rot(0, -s * -8 * (dir0.x - .3), 0));
      { const hg = Math.min(1, Math.max(0, -lift * 1.25)); D['cl' + i].t.add(new V3(0, -.007 * hg, -s * (kid ? .006 : .015) * hg)) } // braço solto: o ombro desce e fecha (o deltoide do T não alarga)
      const S = app(D['cl' + i], S0), dv = T.clone().sub(S); let L = dv.length(); const mx = (lU + lF) * .992, mn = Math.abs(lU - lF) + .03; if (L > mx) { dv.multiplyScalar(mx / L); L = mx } else if (L < mn) { dv.multiplyScalar(mn / L); L = mn } T.copy(S).add(dv);
      const u = dv.clone().normalize(), pol = VV(sp.e); pol.addScaledVector(u, -pol.dot(u)).normalize(); const ca = (lU * lU + L * L - lF * lF) / (2 * lU * L), h = lU * Math.sqrt(Math.max(0, 1 - ca * ca)), E = S.clone().addScaledVector(u, lU * ca).addScaledVector(pol, h);
      const dU = E.clone().sub(S).normalize(), dF = T.clone().sub(E).normalize(), a0U = A(a.fo).clone().sub(S0).normalize(), a0F = A(a.ha).clone().sub(A(a.fo)).normalize();
      const h0 = new V3().crossVectors(a0U, fwd).normalize(), h1 = new V3().crossVectors(dU, dF); if (h1.lengthSq() < 1e-6) h1.copy(h0); h1.normalize();
      const fr = (d, d0) => basis(d, h1).multiply(basis(d0, h0).invert()), qU = fr(dU, a0U), qF = fr(dF, a0F); D['up' + i] = rig(qU, S0, S); D['fo' + i] = rig(qF, A(a.fo), E);
      // mão: dedos em d, palma em p; a torção vai se espalhando pelo antebraço
      const fd0 = new V3(0, 0, s), pn0 = palm(i), qH = basis(VV(sp.d), VV(sp.p)).multiply(basis(fd0, pn0).invert()), rel = qF.clone().invert().multiply(qH); let tau = 2 * Math.atan2(rel.x * a0F.x + rel.y * a0F.y + rel.z * a0F.z, rel.w); tau = Math.atan2(Math.sin(tau), Math.cos(tau));
      // punho dentro do alcance humano: o que passar de 62° de dobra é cortado
      const tw = new Q().setFromAxisAngle(a0F, tau), sw2 = rel.clone().multiply(tw.clone().invert()); if (sw2.w < 0) sw2.set(-sw2.x, -sw2.y, -sw2.z, -sw2.w); const an = 2 * Math.acos(Math.min(1, sw2.w)), lim = 62 * D2R; if (an > lim) sw2.slerp(new Q(), 1 - lim / an);
      if (key === 'wizard') sw2.set(0, 0, 0, 1); // mão grande colada na manga: gira com o antebraço, sem dobrar o punho
      const qHf = qF.clone().multiply(sw2).multiply(tw), H0 = A(a.ha); D['ha' + i] = rig(qHf, H0, T);
      a.tw.forEach((t, j) => { D['tw' + j + i] = rig(qF.clone().multiply(new Q().setFromAxisAngle(a0F, tau * (j + 1) / 3)), A(a.fo), E) });
      // dedos
      const F = fing[i], ax = new V3().crossVectors(fd0, pn0).normalize(); F.forEach((ch, fi) => { const th = fi === F.thumb; let c = sp.c * (th ? .45 : 1); if (sp.i && !th && fi === (F.thumb === F.length - 1 ? F.length - 2 : 1)) c = .06; if (sp.v2 && !th && (fi === (F.thumb === F.length - 1 ? F.length - 2 : 1) || fi === (F.thumb === F.length - 1 ? F.length - 3 : 2))) c += (.03 - c) * sp.v2; if (sp.sh) c = th ? 0 : (fi === 0 || fi === F.length - 1) ? .05 : .95; let d = D['ha' + i]; ch.forEach((bi, m) => { d = turn(d, RS(bi), new Q().setFromAxisAngle(ax, c * [58, 78, 52][Math.min(m, 2)] * D2R)); D['b' + bi] = d }) }) });
    // pernas: apoio esticado, a outra solta com o joelho dobrado e o pé aberto
    RIG.leg.forEach((l, i) => { const H0 = A(l.th), s = H0.z > 0 ? 1 : -1, on = s === sup, K0 = A(l.sh), F0 = A(l.ft), H = app(D.pel, H0), open = on ? 6 : 6 + 12 * k, T = F0.clone().add(new V3(on ? -.004 * k : .036 * k, 0, s * ((on ? -.012 : -.012 + .018 * k) + (lb.st || 0)))).add(lb.ft ? new V3(lb.ft[i][0], lb.ft[i][1], s * lb.ft[i][2]) : new V3()), lT = H0.distanceTo(K0), lS = K0.distanceTo(F0), dv = T.clone().sub(H); let L = dv.length(); const mx = (lT + lS) * .9985; if (L > mx) { dv.multiplyScalar(mx / L); L = mx; T.copy(H).add(dv) }
      const u = dv.clone().normalize(), pol = new V3(1, 0, s * (on ? .06 : .10 + .16 * k)); pol.addScaledVector(u, -pol.dot(u)).normalize(); const ca = (lT * lT + L * L - lS * lS) / (2 * lT * L), h = lT * Math.sqrt(Math.max(0, 1 - ca * ca)), E = H.clone().addScaledVector(u, lT * ca).addScaledVector(pol, h);
      const side = new V3().crossVectors(u, pol), s0 = new V3().crossVectors(F0.clone().sub(H0).normalize(), fwd).normalize(), fr = (d, d0) => basis(d, side).multiply(basis(d0, s0).invert()); D['th' + i] = rig(fr(E.clone().sub(H).normalize(), K0.clone().sub(H0).normalize()), H0, H); D['sh' + i] = rig(fr(T.clone().sub(E).normalize(), F0.clone().sub(K0).normalize()), K0, E); D['ft' + i] = rig(rot(0, -s * open, lb.ft ? lb.ft[i][3] : 0), F0, T) });
    // cada osso com a sua transformação; quem não tem segue o pai
    const R = new Array(nb), get = i => { if (R[i]) return R[i]; const d = D['b' + i] || D[own[i]]; if (d) return R[i] = d; const p = bones[i].parent, j = bones.indexOf(p); return R[i] = j >= 0 ? get(j) : D.pel }; for (let i = 0; i < nb; i++) get(i); const hbx = geo.userData.hb; if (hbx) { const me = new Map(), o = {}; hbx.run(i => { if (!me.has(i)) me.set(i, new M4().makeRotationFromQuaternion(R[i].q).setPosition(R[i].t).elements); return me.get(i) }, i => o[i] || (o[i] = new Float64Array(16))); for (let i = hbx.base; i < hbx.base + hbx.n; i++) { const m = new M4().fromArray(o[i]); R[i] = { q: new Q().setFromRotationMatrix(m), t: new V3(o[i][12], o[i][13], o[i][14]) } } }
    // pele com quatérnios duais: ombro e pulso não murcham quando giram
    const mt = R.map(d => new M4().makeRotationFromQuaternion(d.q).setPosition(d.t).elements), dq = R.map(d => { const q = d.q, t = d.t; return [q.x, q.y, q.z, q.w, .5 * (t.x * q.w + t.y * q.z - t.z * q.y), .5 * (-t.x * q.z + t.y * q.w + t.z * q.x), .5 * (t.x * q.y - t.y * q.x + t.z * q.w), -.5 * (t.x * q.x + t.y * q.y + t.z * q.z)] });
    const st = (a, b2, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b2 - a))); return t * t * (3 - 2 * t) }, armI = [0, 1].map(j => RIG.arm.findIndex(a => (a.up.A0.z > 0) === (j === 0))), iCh = ix(b.chest), iPel = ix(b.pel), armB = new Set(bones.map((_, i) => i).filter(i => { let q = i; while (q >= 0 && !own[q]) q = bones.indexOf(bones[q].parent); return q >= 0 && /^(up|fo|tw|ha)/.test(own[q] || '') }));
    const weights = (g, PP) => { if (g.userData.hb) return [g.attributes.skinIndex, g.attributes.skinWeight]; if (!kid && WC.has(g) && WC.get(g)[2] === key) return WC.get(g); const I = g.attributes.skinIndex, Wt = g.attributes.skinWeight, m = I.count, oi = new Uint16Array(m * 4), ow = new Float32Array(m * 4), acc = new Map(); for (let i = 0; i < m; i++) { acc.clear(); for (let c = 0; c < 4; c++) { const w = Wt.getComponent(i, c); if (w > 0) { const j = I.getComponent(i, c); acc.set(j, (acc.get(j) || 0) + w) } }
        const x = PP[i * 3], y = PP[i * 3 + 1], z = PP[i * 3 + 2], u = Math.abs(z), a = RIG.arm[armI[z > 0 ? 0 : 1]], zu = Math.abs(A(a.up).z), zf = Math.abs(A(a.fo).z), zh = Math.abs(A(a.ha).z), ay = .795;
        const mix = (t, tgt) => { if (t <= 0) return; for (const [j, w] of acc) acc.set(j, w * (1 - t)); for (const [j, w] of tgt) if (w > 0) acc.set(j, (acc.get(j) || 0) + w * t) };
        const hang = st(zu + .008, zu + .04, u) * st(ay - .035, ay - .065, y) * Math.max(st(.575, .61, y), (key === 'marquise' ? st(.19, .215, u) * st(.44, .47, y) : 0)) * st(-.125, -.10, x) * (key === 'cleanfreak' ? 0 : 1); if (hang > 0) { const f = st(zf - .03, zf + .03, u), h = st(zh - .01, zh + .02, u); mix(hang, [[ix(a.up), 1 - f], [ix(a.fo), f * (1 - h)], [ix(a.ha), f * h]]) }
        // abaixo do peito nada pertence ao braço (saia, cinto, bolso): fica com o quadril
        const low = (1 - hang) * st(.67, .62, y); if (low > 0) { let q = 0; for (const [j, w] of acc) if (armB.has(j)) { q += w * low; acc.set(j, w * (1 - low)) } if (q > 0) acc.set(iPel, (acc.get(iPel) || 0) + q) }
        const wing = st(-.098, -.125, x) * Math.max(st(.58, .64, y) * st(.87, .82, y), st(.12, .16, u) * st(.30, .36, y)); mix(wing, [[iCh, 1]]);
        const L = [...acc].sort((p, q) => q[1] - p[1]).slice(0, 4), t = L.reduce((p, q) => p + q[1], 0) || 1; L.forEach((e, c) => { oi[i * 4 + c] = e[0]; ow[i * 4 + c] = e[1] / t }) } const get = A2 => ({ a: A2, count: m, getComponent: (i, c) => A2[i * 4 + c] }), out = [get(oi), get(ow), key]; if (!kid) WC.set(g, out); return out };
    const skin = (g, PP, NN) => { const kl = g.userData.hb ? 1 : .5, [I, Wt] = weights(g, PP), m = I.count, o = new Float64Array(8); for (let i = 0; i < m; i++) { o.fill(0); let pv = null; for (let c = 0; c < 4; c++) { const w = Wt.getComponent(i, c); if (!(w > 0)) continue; const q = dq[I.getComponent(i, c)]; if (!q) continue; let g2 = w; if (!pv) pv = q; else if (pv[0] * q[0] + pv[1] * q[1] + pv[2] * q[2] + pv[3] * q[3] < 0) g2 = -w; for (let e = 0; e < 8; e++) o[e] += g2 * q[e] }
        const l = Math.hypot(o[0], o[1], o[2], o[3]); if (!(l > 1e-6)) continue; const x = o[0] / l, y = o[1] / l, z = o[2] / l, w = o[3] / l, ex = o[4] / l, ey = o[5] / l, ez = o[6] / l, ew = o[7] / l, tx = 2 * (-ew * x + ex * w - ey * z + ez * y), ty = 2 * (-ew * y + ex * z + ey * w - ez * x), tz = 2 * (-ew * z - ex * y + ey * x + ez * w);
        const rv = (A2, j, ax2, ay2, az2) => { const vx = A2[j], vy = A2[j + 1], vz = A2[j + 2], cx = 2 * (y * vz - z * vy), cy2 = 2 * (z * vx - x * vz), cz = 2 * (x * vy - y * vx); A2[j] = vx + w * cx + y * cz - z * cy2 + ax2; A2[j + 1] = vy + w * cy2 + z * cx - x * cz + ay2; A2[j + 2] = vz + w * cz + x * cy2 - y * cx + az2 }; const bx = PP[i * 3], by = PP[i * 3 + 1], bz = PP[i * 3 + 2]; rv(PP, i * 3, tx, ty, tz); let lx = 0, ly = 0, lz = 0, sm = 0; for (let c = 0; c < 4; c++) { const w2 = Wt.getComponent(i, c); if (!(w2 > 0)) continue; const e = mt[I.getComponent(i, c)]; if (!e) continue; lx += w2 * (e[0] * bx + e[4] * by + e[8] * bz + e[12]); ly += w2 * (e[1] * bx + e[5] * by + e[9] * bz + e[13]); lz += w2 * (e[2] * bx + e[6] * by + e[10] * bz + e[14]); sm += w2 }
        if (sm > 1e-6) { PP[i * 3] += (lx / sm - PP[i * 3]) * kl; PP[i * 3 + 1] += (ly / sm - PP[i * 3 + 1]) * kl; PP[i * 3 + 2] += (lz / sm - PP[i * 3 + 2]) * kl } if (NN) rv(NN, i * 3, 0, 0, 0) } };
    if (L) { if (L.rip) L.rip.forEach((q, j) => { if (q) { const h = R[ix(RIG.arm[j].ha)]; for (const ch of fing[j]) for (const bi of ch) R[bi] = h } }); if (!L.w) L.w = weights(geo, X0); return R }
    const X1 = Float32Array.from(P0), N1 = N0 ? Float32Array.from(N0) : null; skin(geo, P0, N0);
    // mão que não combina com os dedos do esqueleto: se dobrar rasga, a mão vai inteira, do jeito que o modelo a fez
    if (geo.index) { const E2 = geo.index.array, zh = RIG.arm.map(a => A(a.ha)), rip = [0, 0]; for (let i = 0; i < E2.length; i += 3) { const p0 = E2[i] * 3; for (let j = 0; j < 2; j++) if (X0[p0 + 2] * Math.sign(zh[j].z) > Math.abs(zh[j].z) - .02 && X0[p0 + 1] > .55) for (let e = 0; e < 3; e++) { const p = E2[i + e] * 3, q = E2[i + (e + 1) % 3] * 3, r0 = Math.hypot(X0[p] - X0[q], X0[p + 1] - X0[q + 1], X0[p + 2] - X0[q + 2]), r1 = Math.hypot(P0[p] - P0[q], P0[p + 1] - P0[q + 1], P0[p + 2] - P0[q + 2]); if (r1 > .012 && r1 > r0 * 2.2) rip[j]++ } }; makePoser.rip = rip.map(v => v > 10)
      if (rip[0] > 10 || rip[1] > 10) { rip.forEach((r, j) => { if (r > 10) { if (key === 'wizard') { const w = ix(RIG.arm[j].tw[2]); for (const o of [ix(RIG.arm[j].fo), ix(RIG.arm[j].ha), ...RIG.arm[j].tw.map(ix)]) { dq[o] = dq[w]; mt[o] = mt[w] } } const h = ix(RIG.arm[j].ha); for (const ch of fing[j]) for (const bi of ch) { dq[bi] = dq[h]; mt[bi] = mt[h] } } }); P0.set(X1); if (N0) N0.set(N1); skin(geo, P0, N0) } }
    let bad = 0; const BB = new Map(); if (makePoser.check && geo.index) { const E2 = geo.index.array; for (let i = 0; i < E2.length; i += 3) for (let e = 0; e < 3; e++) { const p = E2[i + e] * 3, q = E2[i + (e + 1) % 3] * 3, r0 = Math.hypot(X0[p] - X0[q], X0[p + 1] - X0[q + 1], X0[p + 2] - X0[q + 2]), r1 = Math.hypot(P0[p] - P0[q], P0[p + 1] - P0[q + 1], P0[p + 2] - P0[q + 2]); if (r1 > .03 && r1 > r0 * 2.4) { bad++; const k2 = [X0[p], X0[p + 1], X0[p + 2]].map(v => Math.round(v * 12.5) / 12.5).join(','); BB.set(k2, (BB.get(k2) || 0) + 1) } } console.warn('estica', key, bad, [...BB].sort((a, b3) => b3[1] - a[1]).slice(0, 5).map(e => e.join('x')).join(' ')) }
    // chapéu, peruca, guitarra: vão junto com os ossos que os carregam
    const part = g => { if (!g || !g.attributes.skinIndex) return g; const c = new THREE.BufferGeometry(); for (const a of Object.keys(g.attributes)) if (a !== 'skinIndex' && a !== 'skinWeight' && a !== 'position' && a !== 'normal') c.setAttribute(a, g.attributes[a]); if (g.index) c.setIndex(g.index); const PP = Float32Array.from(g.attributes.position.array), NN = g.attributes.normal ? Float32Array.from(g.attributes.normal.array) : null; skin(g, PP, NN); c.setAttribute('position', new THREE.BufferAttribute(PP, 3)); if (NN) c.setAttribute('normal', new THREE.BufferAttribute(NN, 3)); return c };
    let tip = 0, best = -9, hi = 0, t0 = 0; const Pm = geo.attributes.position; for (let i = 0; i < n; i++) if (Pm.getZ(i) > best) { best = Pm.getZ(i); tip = i } for (let i = 0; i < n; i++) { hi = Math.max(hi, P0[i * 3 + 1]); t0 = Math.max(t0, Pm.getY(i)) }
    // a mão direita em cada chave: o celular vai preso nela
    const hi0 = RIG.arm.findIndex(a => a.up.A0.z > 0), hD = R[ix(RIG.arm[hi0].ha)], hand = { q: hD.q.clone(), t: hD.t.clone(), h0: A(RIG.arm[hi0].ha), pn: palm(hi0) };
    return { hand, hi, part, tip, bad, top: hi > t0 * 1.06 ? hi / 1.06 : t0 };
  };
}
