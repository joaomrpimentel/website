/* =========================================================
   CORDEL: the second card. a woodcut and four lines.
   the print sits under a solid block of ink, and a gouge takes
   the block away cut by cut. the woodcut is in gravura.js.
   ========================================================= */
(() => {
    const cv = document.getElementById('cordel');
    if (!cv) return;
    const W = 2100, H = 1350, PAPEL = '#dfa598', TINTA = '#191412', DUR = 7000;
    const SLAB = '"Bevan", "Rockwell", Georgia, serif', TEXTO = '"Vollkorn", Georgia, serif';
    const AX = 55, AY = 55;                         // the woodcut
    const X0 = 1240, X1 = 2035, CX = (X0 + X1) / 2;  // the text column
    /* a quadra in seven syllables, rhymed abcb. the door, the rain, the root and the
       flower are in Caeiro's poem and in the woodcut */
    const VERSOS = [
        'Saí só pra ver a chuva,',
        'deixei a porta encostada.',
        'Quem cresceu foi a raiz.',
        'A flor não me disse nada.',
    ];
    const calmo = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const g = cv.getContext('2d');
    const campo = document.getElementById('cordel-name');
    const CHAVE = 'cordel.nome';
    let impresso, fronte, bloco, cortes = [], feitos = 0, quadro = 0;

    function imprime() {                             // everything but the block, drawn once
        const c = document.createElement('canvas'); c.width = W; c.height = H;
        const p = c.getContext('2d'), r = sorte(2);
        p.fillStyle = PAPEL; p.fillRect(0, 0, W, H);
        for (let i = 0; i < 5800; i++) {             // flecks and short fibres
            p.strokeStyle = r() < 0.5 ? `rgba(90,40,30,${r() * 0.16})` : `rgba(255,240,225,${r() * 0.22})`;
            p.lineWidth = 1 + r() * 1.4;
            const x = r() * W, y = r() * H, a = r() * 6.283, l = 2 + r() * 13;
            p.beginPath(); p.moveTo(x, y); p.lineTo(x + Math.cos(a) * l, y + Math.sin(a) * l); p.stroke();
        }
        p.drawImage(gravura(), AX, AY);
        p.fillStyle = TINTA;
        const linha = (texto, y, corpo, familia, estilo = '', justo = false) => {
            p.font = `${estilo} ${corpo}px ${familia}`;
            const w = p.measureText(texto).width, max = X1 - X0;
            if (justo || w > max) p.font = `${estilo} ${corpo * max / w}px ${familia}`;
            p.textAlign = 'center';
            p.fillText(texto, CX, y);
        };
        linha('A FLOR', 232, 200, SLAB, '', true);
        linha('QUE OLHA', 420, 150, SLAB, '', true);
        p.fillRect(X0, 482, X1 - X0, 10); p.fillRect(X0, 504, X1 - X0, 4);
        p.textAlign = 'left';
        p.font = `600 60px ${TEXTO}`;
        const corpo = 60 * (X1 - X0) / Math.max(...VERSOS.map((v) => p.measureText(v).width));
        p.font = `600 ${corpo}px ${TEXTO}`;
        VERSOS.forEach((v, i) => p.fillText(v, X0, 652 + i * 112));
        p.fillRect(X0, 1094, X1 - X0, 4); p.fillRect(X0, 1108, X1 - X0, 10);
        linha('inspirado em Alberto Caeiro', 1192, 48, TEXTO, 'italic');
        linha('JOTAVERSE · SERRA, ES', 1284, 48, SLAB);
        return c;
    }

    /* the order of the cuts: out from the sun, across the sky, then the earth */
    function planeja() {
        const r = sorte(9);
        for (let y = -10; y < GH + 30; y += 30) for (let x = -10; x < GW + 30; x += 44) {
            const px = x + r() * 18, py = y + r() * 14, ceu = py < 610;
            const a = ceu ? Math.atan2(py - 205, px - 850) : Math.atan2(py - 935, px - 560) + Math.PI / 2;
            const ordem = ceu ? Math.hypot(px - 850, py - 205) : 1120 - Math.hypot(px - 560, (py - 935) * 1.2) * 0.6;
            cortes.push({ x: px, y: py, a: a + (r() - 0.5) * 0.4, l: 50 + r() * 22, o: ordem + r() * 150 });
        }
        cortes.sort((p, q) => p.o - q.o);
    }

    /* the canvas is kept at the size it is shown at: a 2100px one squeezed by css
       comes out jagged, drawImage filters it properly */
    function ajusta() {
        const w = Math.min(W, Math.round((cv.clientWidth || 700) * Math.max(1, devicePixelRatio)));
        if (cv.width === w) return;
        cv.width = w; cv.height = Math.round(w * H / W);
        base = null;
        if (fronte) desenha();
    }
    new ResizeObserver(ajusta).observe(cv);

    /* print + name at display size, filtered once; frames only add the block */
    let base = null;
    function reduz() {
        base = document.createElement('canvas'); base.width = cv.width; base.height = cv.height;
        const b = base.getContext('2d');
        b.scale(cv.width / W, cv.height / H);
        b.imageSmoothingQuality = 'high';
        b.drawImage(impresso, 0, 0);
        b.drawImage(fronte, AX + TESTA.x, AY + TESTA.y);
    }

    function desenha() {
        if (!base) reduz();
        const k = cv.width / W;
        g.drawImage(base, 0, 0);
        if (feitos < cortes.length) g.drawImage(bloco, AX * k, AY * k, GW * k, GH * k);
        cv.dispatchEvent(new Event('card:draw'));    // the home page mirrors it into a thumbnail
    }

    const nomeia = () => { fronte = testa(campo.value.trim(), SLAB); base = null; };
    campo.addEventListener('input', () => {
        campo.value = campo.value.replace(/[^\p{L}\p{N}\- ]/gu, '').toLocaleUpperCase('pt-BR').slice(0, 12);
        try { localStorage.setItem(CHAVE, campo.value); } catch { /* private mode */ }
        if (impresso) { nomeia(); desenha(); }
    });
    campo.addEventListener('keydown', (e) => { if (e.key === 'Enter') campo.blur(); });
    try { campo.value = localStorage.getItem(CHAVE) || ''; } catch { /* private mode */ }

    function entalha() {
        cancelAnimationFrame(quadro);
        if (calmo) { feitos = cortes.length; desenha(); return; }
        feitos = 0;
        bloco = document.createElement('canvas'); bloco.width = GW; bloco.height = GH;
        const b = bloco.getContext('2d');
        b.fillStyle = TINTA; b.fillRect(0, 0, GW, GH);
        b.globalCompositeOperation = 'destination-out';
        const t0 = performance.now();
        const passo = (t) => {
            const p = Math.max(0, Math.min(1, (t - t0) / DUR));
            const alvo = Math.floor(cortes.length * (p * p * 0.55 + p * 0.45));   // starts careful, speeds up
            for (; feitos < alvo; feitos++) {
                const c = cortes[feitos], dx = Math.cos(c.a) * c.l, dy = Math.sin(c.a) * c.l;
                goiva(b, c.x - dx, c.y - dy, c.x + dx, c.y + dy, 44);
            }
            desenha();
            if (p < 1) quadro = requestAnimationFrame(passo);
        };
        quadro = requestAnimationFrame(passo);
    }

    document.getElementById('cordel-again')?.addEventListener('click', () => impresso && entalha());
    document.getElementById('cordel-download')?.addEventListener('click', () => {
        if (!impresso) return;
        const c = document.createElement('canvas'); c.width = W; c.height = H;   // always the finished print
        const p = c.getContext('2d');
        p.drawImage(impresso, 0, 0); p.drawImage(fronte, AX + TESTA.x, AY + TESTA.y);
        c.toBlob((blob) => {
            if (!blob) return;
            const a = document.createElement('a');
            a.href = URL.createObjectURL(blob);
            a.download = 'jotaverse-a-flor-que-olha.png';
            a.click();
            setTimeout(() => URL.revokeObjectURL(a.href), 1000);
        });
    });

    Promise.allSettled([`40px ${SLAB}`, `600 40px ${TEXTO}`, `italic 40px ${TEXTO}`].map((f) => document.fonts.load(f))).then(() => {
        impresso = imprime();
        ajusta();
        nomeia();
        planeja();
        entalha();
    });
})();
