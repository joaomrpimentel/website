/* =========================================================
   the woodcut. drawn in two tones (ink / bare paper), then every
   edge is nudged by noise so it looks cut by hand. returns a
   canvas with ink on transparent, so the paper shows through.
   ========================================================= */
const GW = 1120, GH = 1240;

function sorte(seed) {                      // mulberry32
    return () => {
        seed = seed + 0x6D2B79F5 | 0;
        let t = Math.imul(seed ^ seed >>> 15, 1 | seed);
        t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
        return ((t ^ t >>> 14) >>> 0) / 4294967296;
    };
}

/* one gouge cut: a sliver, fat in the middle, sharp at both ends */
function goiva(g, x0, y0, x1, y1, w, curva = 0) {
    const mx = (x0 + x1) / 2, my = (y0 + y1) / 2, d = Math.hypot(x1 - x0, y1 - y0) || 1;
    const nx = -(y1 - y0) / d, ny = (x1 - x0) / d;
    g.beginPath();
    g.moveTo(x0, y0);
    g.quadraticCurveTo(mx + nx * (curva + w), my + ny * (curva + w), x1, y1);
    g.quadraticCurveTo(mx + nx * (curva - w), my + ny * (curva - w), x0, y0);
    g.fill();
}

function gravura() {
    const c = document.createElement('canvas');
    c.width = GW; c.height = GH;
    const g = c.getContext('2d', { willReadFrequently: true });
    const r = sorte(1915);
    const K = '#000', P = '#fff';
    const CH = 610;                         // ground line
    g.lineCap = g.lineJoin = 'round';
    g.fillStyle = K; g.fillRect(0, 0, GW, GH);

    const elipse = (x, y, a, b, cor, rot = 0) => { g.fillStyle = cor; g.beginPath(); g.ellipse(x, y, a, b, rot, 0, 7); g.fill(); };
    const traco = (pts, w0, w1, cor) => {   // tapered line through points (catmull-rom)
        g.fillStyle = cor;
        const q = (i) => pts[Math.max(0, Math.min(pts.length - 1, i))];
        const n = (pts.length - 1) * 22;
        for (let k = 0; k <= n; k++) {
            const i = Math.min(pts.length - 2, k / 22 | 0), t = k / 22 - i;
            const [a, b, d, e] = [q(i - 1), q(i), q(i + 1), q(i + 2)];
            const f = (j) => 0.5 * (2 * b[j] + (d[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * d[j] - e[j]) * t * t + (3 * b[j] - a[j] - 3 * d[j] + e[j]) * t * t * t);
            g.beginPath(); g.arc(f(0), f(1), (w0 + (w1 - w0) * k / n) / 2, 0, 7); g.fill();
        }
    };
    const olho = (x, y, a, olhar = 0, rot = 0) => {
        g.save(); g.translate(x, y); g.rotate(rot);
        const amendoa = (s) => { g.beginPath(); g.moveTo(-a * s, 0); g.quadraticCurveTo(0, -a * 1.15 * s, a * s, 0); g.quadraticCurveTo(0, a * 1.0 * s, -a * s, 0); g.fill(); };
        g.fillStyle = K; amendoa(1.22);
        g.fillStyle = P; amendoa(1);
        elipse(olhar * a * 0.3, -a * 0.03, a * 0.42, a * 0.46, K);
        g.fillStyle = P;
        for (let i = 0; i < 12; i++) { const t = i / 12 * 6.283; goiva(g, olhar * a * 0.3 + Math.cos(t) * a * 0.2, -a * 0.03 + Math.sin(t) * a * 0.2, olhar * a * 0.3 + Math.cos(t) * a * 0.4, -a * 0.03 + Math.sin(t) * a * 0.42, a * 0.03); }
        elipse(olhar * a * 0.3 - a * 0.08, -a * 0.12, a * 0.08, a * 0.08, P);
        g.restore();
    };

    /* --- sun that looks: rays right of the door, all the way across the sky --- */
    const sx = 850, sy = 205;
    g.fillStyle = P;
    for (let i = 0; i < 46; i++) {
        const t = i / 46 * 6.283 + (r() - 0.5) * 0.04, longo = i % 2 ? 215 : 300 + r() * 90;
        const cc = Math.cos(t), s = Math.sin(t);
        goiva(g, sx + cc * 142, sy + s * 142, sx + cc * longo, sy + s * longo, i % 2 ? 8 : 13, (r() - 0.5) * 10);
    }
    elipse(sx, sy, 122, 122, P);
    g.fillStyle = K;
    for (let i = 0; i < 40; i++) { const t = i / 40 * 6.283; goiva(g, sx + Math.cos(t) * 121, sy + Math.sin(t) * 121, sx + Math.cos(t) * (94 - r() * 14), sy + Math.sin(t) * (94 - r() * 14), 4); }
    olho(sx, sy - 8, 74, -0.75);
    g.fillStyle = K; goiva(g, sx - 38, sy + 68, sx + 38, sy + 68, 7, -14);
    // it is crying the rain
    g.fillStyle = P;

    /* --- rain on the left, out of a cloud with teeth --- */
    for (let y = 250; y < CH - 10; y += 46) for (let x = 24; x < 430; x += 31) {
        const xx = x + r() * 14 + (y / 46 % 2) * 14, yy = y + r() * 20;
        goiva(g, xx, yy, xx - 12, yy + 34 + r() * 16, 4.6);
    }
    const nuvem = [[95, 150, 82], [190, 105, 92], [300, 118, 88], [385, 165, 66], [240, 170, 96], [130, 185, 60]];
    nuvem.forEach(([x, y, q]) => elipse(x, y, q + 11, q + 11, K));
    nuvem.forEach(([x, y, q]) => elipse(x, y, q, q, P));
    g.fillStyle = K;
    nuvem.forEach(([x, y, q]) => { for (let i = 0; i < 9; i++) { const t = 3.5 + i * 0.29; goiva(g, x + Math.cos(t) * q * 0.86, y + Math.sin(t) * q * 0.86, x + Math.cos(t) * q * 0.55, y + Math.sin(t) * q * 0.55, 4); } });
    const boca = (x, y, a, b, n) => {       // open mouth, teeth top and bottom
        elipse(x, y, a, b, K);
        g.save(); g.beginPath(); g.ellipse(x, y, a * 0.93, b * 0.88, 0, 0, 7); g.clip();
        g.fillStyle = P;
        for (let i = 0; i < n; i++) {
            const w = 2 * a / n, tx = x - a + i * w;
            g.beginPath(); g.moveTo(tx + 2, y - b); g.lineTo(tx + w - 2, y - b); g.lineTo(tx + w * 0.6, y - b * 0.12 - r() * b * 0.2); g.closePath(); g.fill();
            g.beginPath(); g.moveTo(tx + 2, y + b); g.lineTo(tx + w - 2, y + b); g.lineTo(tx + w * 0.4, y + b * 0.25 + r() * b * 0.2); g.closePath(); g.fill();
        }
        g.restore();
    };
    boca(240, 192, 104, 40, 9);

    /* --- ground: a cut band, then earth in broken contour lines around the head --- */
    const fx = 560, fy = 935;               // the buried head
    g.fillStyle = P;
    for (let k = 0; k < 13; k++) {
        const a = 385 + k * 42, b = 300 + k * 36;
        for (let t = 0; t < 6.283;) {
            const passo = (60 + r() * 70) / a, x = fx + Math.cos(t) * a, y = fy + Math.sin(t) * b;
            const x2 = fx + Math.cos(t + passo) * a, y2 = fy + Math.sin(t + passo) * b;
            if (y > CH + 38 && y2 > CH + 38) goiva(g, x, y, x2, y2, 4 + r() * 3, -5);
            t += passo + 14 / a;
        }
    }
    const solo = (x) => CH + Math.sin(x * 0.011) * 9 + Math.sin(x * 0.037) * 4;
    g.fillStyle = P; g.beginPath(); g.moveTo(0, solo(0) - 5);
    for (let x = 0; x <= GW; x += 14) g.lineTo(x, solo(x) - 5);
    for (let x = GW; x >= 0; x -= 14) g.lineTo(x, solo(x) + 11 + (x % 28 ? 7 : 0));
    g.fill();
    for (let x = 6; x < GW; x += 13) goiva(g, x, solo(x), x + (r() - 0.5) * 22, solo(x) - 16 - r() * 24, 3.4);

    /* --- the head --- */
    const rosto = (s) => {
        g.beginPath(); g.moveTo(fx, fy - 262 * s);
        g.bezierCurveTo(fx + 215 * s, fy - 268 * s, fx + 300 * s, fy - 90 * s, fx + 262 * s, fy + 60 * s);
        g.bezierCurveTo(fx + 235 * s, fy + 200 * s, fx + 120 * s, fy + 272 * s, fx, fy + 276 * s);
        g.bezierCurveTo(fx - 120 * s, fy + 272 * s, fx - 235 * s, fy + 200 * s, fx - 262 * s, fy + 60 * s);
        g.bezierCurveTo(fx - 300 * s, fy - 90 * s, fx - 215 * s, fy - 268 * s, fx, fy - 262 * s);
        g.fill();
    };
    // wide, so there is forehead enough for a long name
    g.save(); g.translate(fx, 0); g.scale(1.18, 1); g.translate(-fx, 0);
    g.fillStyle = K; rosto(1.09);
    g.fillStyle = P; rosto(1);
    g.restore();
    // hatching wraps the cheeks and the forehead
    g.fillStyle = K;
    for (const l of [-1, 1]) {
        for (let i = 0; i < 27; i++) {
            const t = -1.0 + i * 0.085, a = 318 - Math.max(0, t) * 26, x = fx + l * Math.cos(t) * a, y = fy + 6 + Math.sin(t) * 272;
            goiva(g, x, y, x - l * (t > -0.95 && t < -0.3 ? 16 + r() * 10 : 58 + r() * 44),   // short beside the name
                y - Math.sin(t) * 22 + 8, 5.4, l * 5);
        }
        for (let i = 0; i < 7; i++) goiva(g, fx + l * (62 + i * 17), fy + 52 + i * 6, fx + l * (78 + i * 20), fy + 104 + i * 7, 4.2, l * 7);
    }
    // the forehead stays bare: testa() fills it
    // buried, but the eyes are open
    for (const l of [-1, 1]) {
        const ex = fx + l * 146, ey = fy - 22;
        g.fillStyle = K;
        goiva(g, ex - 82, ey - 62, ex + 82, ey - 62, 13, -30);
        olho(ex, ey, 62, l * -0.8, l * 0.08);
        g.fillStyle = K;
        for (let i = 0; i < 9; i++) { const u = -1 + i / 4; goiva(g, ex + u * 60, ey + 30 - Math.abs(u) * 24, ex + u * 78, ey + 64 - Math.abs(u) * 24, 4.2); }
    }
    // nose
    traco([[fx - 20, fy - 70], [fx - 22, fy + 10], [fx - 42, fy + 54], [fx - 18, fy + 70]], 5, 9, K);
    traco([[fx + 20, fy - 70], [fx + 22, fy + 10], [fx + 42, fy + 54], [fx + 18, fy + 70]], 5, 9, K);
    elipse(fx - 17, fy + 62, 10, 6, K); elipse(fx + 17, fy + 62, 10, 6, K);
    // the mouth, open on another field with the same door and the same child
    const my = fy + 168;
    elipse(fx, my, 142, 82, K);
    g.save(); g.beginPath(); g.ellipse(fx, my, 128, 70, 0, 0, 7); g.clip();
    g.fillStyle = P;
    for (let i = 0; i < 9; i++) { const tx = fx - 126 + i * 28; g.beginPath(); g.roundRect(tx + 2, my - 82, 24, 36 + r() * 9 - Math.abs(i - 4) * 1.5, 7); g.fill(); }
    for (let i = 0; i < 22; i++) { const t = 3.3 + i * 0.13; goiva(g, fx + Math.cos(t) * 52, my + 44 + Math.sin(t) * 52, fx + Math.cos(t) * 124, my + 44 + Math.sin(t) * 94, 3); }
    g.fillRect(fx - 140, my + 42, 280, 50);
    g.restore();
    porta(fx, my + 46, 0.27);

    /* --- roots leave the crown and turn into the stems above --- */
    const raiz = (pts, w0, w1) => { traco(pts, w0 + 14, w1 + 12, K); traco(pts, w0, w1, P); };
    const topo = fy - 235;
    raiz([[fx - 205, topo + 26], [fx - 262, topo - 22], [fx - 350, topo - 12], [fx - 400, topo + 60], [fx - 480, topo + 90], [fx - 535, topo + 190]], 20, 3);
    raiz([[fx + 205, topo + 26], [fx + 272, topo - 14], [fx + 350, topo + 26], [fx + 410, topo + 40], [fx + 470, topo + 150], [fx + 540, topo + 200]], 20, 3);
    raiz([[fx - 350, topo - 8], [fx - 405, topo + 120], [fx - 388, topo + 230], [fx - 440, topo + 340], [fx - 420, topo + 450]], 11, 3);
    raiz([[fx + 350, topo + 26], [fx + 398, topo + 140], [fx + 385, topo + 260], [fx + 438, topo + 350], [fx + 415, topo + 470]], 11, 3);
    raiz([[fx - 60, topo + 2], [fx - 100, topo - 50], [fx - 260, topo - 45], [fx - 385, CH + 20], [fx - 420, 520], [fx - 392, 420]], 24, 11);
    raiz([[fx + 60, topo + 2], [fx + 95, topo - 50], [fx + 170, topo - 55], [fx + 258, CH + 8], [fx + 238, 545], [fx + 262, 490]], 22, 10);
    raiz([[fx + 108, topo + 5], [fx + 190, topo - 30], [fx + 350, topo - 40], [fx + 425, CH + 10], [fx + 462, 520], [fx + 436, 440]], 24, 11);

    /* --- flowers: a mouth, an eye, a hand --- */
    const folha = (x, y, dx, dy) => { g.fillStyle = K; goiva(g, x, y, x + dx * 1.1, y + dy * 1.1, 25); g.fillStyle = P; goiva(g, x, y, x + dx, y + dy, 17); g.fillStyle = K; goiva(g, x + dx * 0.1, y + dy * 0.1, x + dx * 0.85, y + dy * 0.85, 2.5); };
    folha(142, 535, -84, -42); folha(146, 505, 82, -46); folha(1016, 535, 78, -40); folha(1012, 515, -62, -46);
    const petalas = (x, y, n, a, b, dentro) => {
        for (const [cor, e] of [[K, 9], [P, 0]]) for (let i = 0; i < n; i++) {
            const t = i / n * 6.283 + 0.2;
            elipse(x + Math.cos(t) * dentro, y + Math.sin(t) * dentro, a + e, b + e, cor, t);
        }
        g.fillStyle = K;
        for (let i = 0; i < n; i++) for (const d of [-0.13, 0, 0.13]) { const t = i / n * 6.283 + 0.2 + d; goiva(g, x + Math.cos(t) * dentro * 0.7, y + Math.sin(t) * dentro * 0.7, x + Math.cos(t) * (dentro + a * 0.62), y + Math.sin(t) * (dentro + a * 0.62), 3); }
    };
    petalas(168, 385, 11, 40, 19, 66); elipse(168, 385, 56, 56, K); elipse(168, 385, 49, 49, P); boca(168, 387, 40, 31, 6);
    petalas(996, 420, 12, 38, 17, 60); elipse(996, 420, 52, 52, K); olho(996, 420, 42, -0.8);
    // the hand, reaching for the child
    for (const [cor, e] of [[K, 13], [P, 0]]) {
        elipse(822, 462, 33 + e, 38 + e, cor);
        [[-30, 10, -76, -14, 17], [-22, -22, -52, -92, 16], [-4, -30, -14, -116, 17], [15, -28, 26, -104, 16], [28, -14, 58, -74, 14]].forEach(([a, b, x, y, w]) =>
            traco([[822 + a, 462 + b], [822 + (a + x) / 2 + 3, 462 + (b + y) / 2], [822 + x, 462 + y]], w + e * 1.7, w * 0.8 + e * 1.7, cor));
    }
    traco([[800, 545], [816, 515], [822, 488]], 13, 20, P);              // wrist, over the cut
    olho(822, 466, 25, -0.8);

    /* --- a door with no house, and the child --- */
    porta(520, solo(520) + 4, 1);

    function porta(x, y, k) {
        g.save(); g.translate(x, y); g.scale(k, k);
        g.fillStyle = K; g.fillRect(-122, -372, 244, 372);
        g.fillStyle = P; g.fillRect(-110, -360, 220, 360);
        g.fillStyle = K;
        for (let i = 0; i < 12; i++) { goiva(g, -101, -344 + i * 29, -99, -320 + i * 29, 3); goiva(g, 101, -344 + i * 29, 99, -320 + i * 29, 3); }
        g.fillRect(-88, -338, 176, 338);
        // stairs go down behind it, narrowing, to a small light
        g.fillStyle = P;
        for (let i = 0; i < 9; i++) { const w = 82 - i * 7.4, yy = -8 - i * 24; g.fillRect(-w, yy - 9 + i * 0.6, w * 2, 9 - i * 0.6); }
        elipse(0, -262, 25, 31, P); elipse(0, -262, 9, 25, K);
        // the leaf of the door hangs open
        g.fillStyle = P; g.beginPath(); g.moveTo(88, -338); g.lineTo(168, -372); g.lineTo(168, 16); g.lineTo(88, 0); g.fill();
        g.fillStyle = K; for (let i = 1; i < 5; i++) goiva(g, 88 + i * 16, -335 - i * 6, 88 + i * 16, i * 2 - 2, 3.4);
        elipse(103, -160, 6, 7, K);
        // child: sitting on the sill, knees up, face scooped out
        const corpo = (e, cor) => {
            traco([[-34, -118], [-46, -62], [-40, -26]], 58 + e, 66 + e, cor);
            traco([[-36, -30], [18, -76], [30, 2]], 30 + e, 22 + e, cor);
            traco([[26, 2], [52, 4]], 20 + e, 15 + e, cor);
            traco([[-42, -106], [-12, -62], [24, -66]], 19 + e, 14 + e, cor);
            elipse(-30, -172, 45 + e / 2, 49 + e / 2, cor);
        };
        corpo(20, K); corpo(0, P);
        g.fillStyle = K;
        for (let i = 0; i < 7; i++) goiva(g, -72 + i * 1.5, -112 + i * 13, -44, -106 + i * 13, 3.6, 4);
        traco([[-26, -34], [14, -66], [22, -10]], 3, 5, K);
        for (let i = 0; i < 9; i++) { const t = 3.5 + i * 0.29; goiva(g, -30 + Math.cos(t) * 46, -172 + Math.sin(t) * 50, -30 + Math.cos(t) * 33, -168 + Math.sin(t) * 36, 3.6); }   // hair
        elipse(-26, -166, 26, 29, K);
        g.fillStyle = P;                                                        // the hole goes in
        for (let i = 0; i < 3; i++) { g.lineWidth = 2.6; g.strokeStyle = P; g.beginPath(); g.ellipse(-25 + i, -165 + i, 21 - i * 6.5, 24 - i * 7, 0, 0, 7); g.stroke(); }
        g.restore();
    }

    return aspera(c);
}

/* hand-cut edges: sample through noise, drop a little ink. dark becomes
   ink, light becomes transparent */
function aspera(c, forca = 3.4) {
    const GW = c.width, GH = c.height, g = c.getContext('2d', { willReadFrequently: true }), r = sorte(77);
    const src = g.getImageData(0, 0, GW, GH), out = g.createImageData(GW, GH);
    const N = 64, tab = Float32Array.from({ length: N * N }, () => r() * 2 - 1);
    const ruido = (x, y) => {
        const xi = x | 0, yi = y | 0, u = x - xi, v = y - yi, p = (a, b) => tab[(b & 63) * N + (a & 63)];
        return (p(xi, yi) * (1 - u) + p(xi + 1, yi) * u) * (1 - v) + (p(xi, yi + 1) * (1 - u) + p(xi + 1, yi + 1) * u) * v;
    };
    for (let y = 0; y < GH; y++) for (let x = 0; x < GW; x++) {
        const dx = ruido(x / 15, y / 15) * forca, dy = ruido(x / 15 + 30, y / 15 + 9) * forca;
        const X = Math.max(0, Math.min(GW - 1, Math.round(x + dx))), Y = Math.max(0, Math.min(GH - 1, Math.round(y + dy)));
        const i = (y * GW + x) * 4;
        let tinta = 255 - src.data[(Y * GW + X) * 4];
        const falha = ruido(x / 2.3, y / 2.3) + ruido(x / 55, y / 55) * 0.55;   // where the ink did not take
        if (falha > 0.86) tinta *= 0.25; else tinta *= 0.96;
        out.data[i] = 25; out.data[i + 1] = 20; out.data[i + 2] = 18; out.data[i + 3] = tinta;
    }
    g.putImageData(out, 0, 0);
    return c;
}

/* the forehead of the buried face: whoever writes their name gets it cut
   there, bent along the skull. with no name it just wrinkles */
const TESTA = { x: 310, y: 722, w: 500, h: 116 };
function testa(nome, fonte) {
    const c = document.createElement('canvas');
    c.width = TESTA.w; c.height = TESTA.h;
    const g = c.getContext('2d', { willReadFrequently: true });
    g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height);
    g.fillStyle = '#000';
    const cx = c.width / 2;
    if (!nome) {
        for (let i = 0; i < 5; i++) goiva(g, cx - 118 + i * 9, 78 - i * 19, cx + 118 - i * 9, 78 - i * 19, 4.4, 15);
        return aspera(c);
    }
    const R = 1600, MAX = 455, r = sorte(nome.length * 31 + nome.charCodeAt(0));
    g.font = `98px ${fonte}`;
    g.textAlign = 'center'; g.textBaseline = 'alphabetic';
    const letras = [...nome], larg = letras.map((l) => g.measureText(l).width + 5);
    const total = larg.reduce((a, b) => a + b, 0), k = Math.min(1, MAX / total);
    let x = -total * k / 2;
    letras.forEach((l, i) => {
        const a = (x + larg[i] * k / 2) / R;
        g.save();
        g.translate(cx + Math.sin(a) * R, 92 + R - Math.cos(a) * R);
        g.rotate(a + (r() - 0.5) * 0.05);
        g.scale(k, Math.max(k, 0.86));        // long names get narrow, not short
        g.fillText(l, 0, 0);
        g.restore();
        x += larg[i] * k;
    });
    return aspera(c, 2);                      // gentler than the rest: it has to read
}
