/* Daftari Langu: kutengeneza PDF na picha nzuri za note (yenye mapambo na frame).
   Hakuna maktaba za nje: kurasa zinachorwa kwenye canvas, kisha PDF inaundwa kwa mkono. */
(function () {
    "use strict";

    const W = 1240, H = 1754; // A4 kwa 150 dpi
    const SERIF = "'Noto Serif', Georgia, 'Times New Roman', serif";
    const SANS = "system-ui, -apple-system, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif";

    const THEMES = [
        { id: "dhahabu", name: "Dhahabu", paper: "#fbf6ea", paper2: "#f4ead2", ink: "#2b2418", muted: "#7a6a4a", accent: "#b8923a", dark: false },
        { id: "zumaridi", name: "Zumaridi", paper: "#f4fbf7", paper2: "#e3f4ea", ink: "#10241b", muted: "#52705f", accent: "#0b7a53", dark: false },
        { id: "waridi", name: "Waridi", paper: "#fff6f8", paper2: "#ffe7ee", ink: "#35202a", muted: "#8b5c6e", accent: "#d8577f", dark: false },
        { id: "usiku", name: "Usiku", paper: "#111a2e", paper2: "#1b1f4a", ink: "#eaf0ff", muted: "#9aa8d0", accent: "#8f7cff", dark: true },
        { id: "safi", name: "Safi", paper: "#ffffff", paper2: "#f4f5f4", ink: "#161a18", muted: "#6b7570", accent: "#2f3a35", dark: false },
    ];
    const byTheme = (id) => THEMES.find((t) => t.id === id) || THEMES[0];

    const COLOR_LIGHT = { red: "#c5221f", orange: "#b35c00", green: "#0a7d55", blue: "#1a5fd0", purple: "#7a3fc4", pink: "#c2185b", gray: "#5c6963" };
    const COLOR_DARK = { red: "#ff8a80", orange: "#ffb74d", green: "#6ee7b7", blue: "#8ab4ff", purple: "#c9a0ff", pink: "#ff80ab", gray: "#b7c2bc" };

    function mkCanvas() {
        const c = document.createElement("canvas");
        c.width = W;
        c.height = H;
        return c;
    }

    // Namba za kubahatisha zinazorudia (kwa nyota na mapambo)
    function rng(seed) {
        let s = seed >>> 0;
        return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
    }

    /* ---------- Frame na mapambo ---------- */
    function roundRect(ctx, x, y, w, h, r) {
        ctx.beginPath();
        ctx.moveTo(x + r, y);
        ctx.arcTo(x + w, y, x + w, y + h, r);
        ctx.arcTo(x + w, y + h, x, y + h, r);
        ctx.arcTo(x, y + h, x, y, r);
        ctx.arcTo(x, y, x + w, y, r);
        ctx.closePath();
    }

    function diamond(ctx, x, y, r) {
        ctx.beginPath();
        ctx.moveTo(x, y - r); ctx.lineTo(x + r, y); ctx.lineTo(x, y + r); ctx.lineTo(x - r, y);
        ctx.closePath();
        ctx.fill();
    }

    function drawPaper(ctx, t) {
        const g = ctx.createLinearGradient(0, 0, W, H);
        g.addColorStop(0, t.paper);
        g.addColorStop(1, t.paper2);
        ctx.fillStyle = g;
        ctx.fillRect(0, 0, W, H);
    }

    function cornerFlourish(ctx, x, y, sx, sy, size, color) {
        ctx.save();
        ctx.translate(x, y);
        ctx.scale(sx, sy);
        ctx.strokeStyle = color;
        ctx.fillStyle = color;
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.arc(0, 0, size, 0, Math.PI / 2);
        ctx.stroke();
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(0, 0, size * 0.62, 0, Math.PI / 2);
        ctx.stroke();
        diamond(ctx, size * 0.72, size * 0.72, 9);
        ctx.beginPath();
        ctx.arc(0, 0, 8, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
    }

    function drawFrame(ctx, t) {
        drawPaper(ctx, t);
        ctx.save();
        if (t.id === "dhahabu") {
            ctx.strokeStyle = t.accent; ctx.lineWidth = 7; ctx.strokeRect(54, 54, W - 108, H - 108);
            ctx.lineWidth = 2; ctx.strokeRect(78, 78, W - 156, H - 156);
            cornerFlourish(ctx, 78, 78, 1, 1, 90, t.accent);
            cornerFlourish(ctx, W - 78, 78, -1, 1, 90, t.accent);
            cornerFlourish(ctx, 78, H - 78, 1, -1, 90, t.accent);
            cornerFlourish(ctx, W - 78, H - 78, -1, -1, 90, t.accent);
        } else if (t.id === "zumaridi") {
            ctx.strokeStyle = t.accent; ctx.lineWidth = 12; roundRect(ctx, 56, 56, W - 112, H - 112, 46); ctx.stroke();
            ctx.lineWidth = 3; ctx.setLineDash([2, 14]); ctx.lineCap = "round";
            roundRect(ctx, 86, 86, W - 172, H - 172, 28); ctx.stroke();
            ctx.setLineDash([]);
            ctx.fillStyle = t.accent;
            [[56, 56], [W - 56, 56], [56, H - 56], [W - 56, H - 56]].forEach(([x, y]) => { ctx.beginPath(); ctx.arc(x, y, 20, 0, Math.PI * 2); ctx.fill(); ctx.fillStyle = t.paper; ctx.beginPath(); ctx.arc(x, y, 8, 0, Math.PI * 2); ctx.fill(); ctx.fillStyle = t.accent; });
        } else if (t.id === "waridi") {
            // ukingo wa mawimbi (scallop)
            ctx.fillStyle = t.accent;
            const r = 22, inset = 60;
            for (let x = inset + r; x < W - inset; x += r * 2) {
                ctx.beginPath(); ctx.arc(x, inset, r, 0, Math.PI * 2); ctx.fill();
                ctx.beginPath(); ctx.arc(x, H - inset, r, 0, Math.PI * 2); ctx.fill();
            }
            for (let y = inset + r; y < H - inset; y += r * 2) {
                ctx.beginPath(); ctx.arc(inset, y, r, 0, Math.PI * 2); ctx.fill();
                ctx.beginPath(); ctx.arc(W - inset, y, r, 0, Math.PI * 2); ctx.fill();
            }
            ctx.fillStyle = t.paper;
            roundRect(ctx, inset + 4, inset + 4, W - 2 * inset - 8, H - 2 * inset - 8, 12); ctx.fill();
            ctx.strokeStyle = t.accent; ctx.lineWidth = 3; roundRect(ctx, 112, 112, W - 224, H - 224, 18); ctx.stroke();
        } else if (t.id === "usiku") {
            const rand = rng(7);
            for (let i = 0; i < 160; i++) {
                ctx.globalAlpha = 0.25 + rand() * 0.6;
                ctx.fillStyle = "#ffffff";
                const s = rand() * 2.6 + 0.6;
                ctx.beginPath(); ctx.arc(rand() * W, rand() * H, s, 0, Math.PI * 2); ctx.fill();
            }
            ctx.globalAlpha = 1;
            const g = ctx.createLinearGradient(0, 0, W, H);
            g.addColorStop(0, "#8f7cff"); g.addColorStop(1, "#4cc9f0");
            ctx.strokeStyle = g; ctx.lineWidth = 6; roundRect(ctx, 58, 58, W - 116, H - 116, 34); ctx.stroke();
            ctx.lineWidth = 2; ctx.globalAlpha = 0.5; roundRect(ctx, 82, 82, W - 164, H - 164, 22); ctx.stroke();
            ctx.globalAlpha = 1;
        } else {
            ctx.fillStyle = t.accent; ctx.fillRect(0, 0, W, 18);
            ctx.strokeStyle = "rgba(0,0,0,.14)"; ctx.lineWidth = 2; ctx.strokeRect(70, 70, W - 140, H - 140);
        }
        ctx.restore();
    }

    function drawDivider(ctx, t, y, width) {
        const cx = W / 2;
        ctx.save();
        ctx.strokeStyle = t.accent; ctx.fillStyle = t.accent; ctx.lineWidth = 2; ctx.globalAlpha = 0.85;
        ctx.beginPath(); ctx.moveTo(cx - width / 2, y); ctx.lineTo(cx - 24, y); ctx.moveTo(cx + 24, y); ctx.lineTo(cx + width / 2, y); ctx.stroke();
        diamond(ctx, cx, y, 9);
        ctx.restore();
    }

    function drawFooter(ctx, t, page, total, label) {
        ctx.save();
        ctx.fillStyle = t.muted;
        ctx.font = "500 22px " + SANS;
        ctx.textBaseline = "alphabetic";
        ctx.textAlign = "center";
        ctx.fillText(label + "   •   " + page + " / " + total, W / 2, H - 122);
        ctx.restore();
    }

    /* ---------- Kusoma maandishi tajiri kuwa vipande ---------- */
    function parseBlocks(note) {
        const blocks = [];
        if (note.type === "list") {
            (note.items || []).forEach((it) => blocks.push({ kind: "check", done: !!it.done, runs: [{ t: it.text || "", b: false, i: false, c: "", u: false }] }));
            return blocks;
        }
        let cur = null;
        const flush = () => { if (cur && cur.runs.length) blocks.push(cur); cur = null; };
        const start = (kind) => { flush(); cur = { kind: kind || "p", runs: [] }; };
        const add = (t, st) => {
            if (!cur) start("p");
            cur.runs.push({ t, b: st.b, i: st.i, c: st.c, u: st.u });
        };
        const walk = (node, st, listType, idx) => {
            node.childNodes.forEach((n) => {
                if (n.nodeType === 3) { add(n.nodeValue.replace(/\s+/g, " "), st); return; }
                if (n.nodeType !== 1) return;
                const tag = n.tagName;
                if (tag === "BR") { add("\n", st); return; }
                const s2 = Object.assign({}, st);
                if (tag === "B" || tag === "STRONG") s2.b = true;
                if (tag === "I" || tag === "EM") s2.i = true;
                if (tag === "U" || tag === "A") s2.u = true;
                if (n.getAttribute && n.getAttribute("data-c")) { const c = n.getAttribute("data-c"); s2.c = c === "none" ? "" : c; }
                if (tag === "H2") { start("h"); walk(n, Object.assign(s2, { b: true }), null); flush(); return; }
                if (tag === "UL" || tag === "OL") { flush(); let k = 0; n.childNodes.forEach((li) => { if (li.tagName === "LI") { k++; start(tag === "OL" ? "ol:" + k : "ul"); walk(li, s2, null); flush(); } }); return; }
                if (tag === "DIV" || tag === "P") { start("p"); walk(n, s2, null); flush(); return; }
                walk(n, s2, null);
            });
        };
        if (note.html) {
            const doc = new DOMParser().parseFromString("<body>" + note.html + "</body>", "text/html");
            walk(doc.body, { b: false, i: false, c: "", u: false }, null);
            flush();
        } else if (note.body) {
            note.body.split("\n").forEach((line) => blocks.push({ kind: "p", runs: [{ t: line, b: false, i: false, c: "", u: false }] }));
        }
        return blocks;
    }

    /* ---------- Kupanga na kuchora ---------- */
    async function loadBitmap(blob) {
        if (window.createImageBitmap) {
            try { return await createImageBitmap(blob); } catch (e) { /* jaribu njia nyingine */ }
        }
        return new Promise((resolve, reject) => {
            const u = URL.createObjectURL(blob);
            const img = new Image();
            img.onload = () => { URL.revokeObjectURL(u); resolve(img); };
            img.onerror = () => { URL.revokeObjectURL(u); reject(new Error("img")); };
            img.src = u;
        });
    }

    function fmtDate(ts) {
        try { return new Date(ts).toLocaleDateString("sw-TZ", { day: "numeric", month: "long", year: "numeric" }); }
        catch (e) { return new Date(ts).toDateString(); }
    }

    // note: modeli ya note; opts: { theme, getBlob(id)->Promise<Blob|null>, scale }
    async function render(note, opts) {
        opts = opts || {};
        const t = byTheme(opts.theme);
        const palette = t.dark ? COLOR_DARK : COLOR_LIGHT;
        const M = 150, LEFT = M, RIGHT = W - M, TOP = 150, BOTTOM = H - 190;
        const pages = [];
        let ctx = null, y = 0;

        const newPage = () => {
            const c = mkCanvas();
            ctx = c.getContext("2d");
            drawFrame(ctx, t);
            pages.push(c);
            y = TOP;
        };
        const ensure = (h) => { if (!ctx || y + h > BOTTOM) newPage(); };
        newPage();

        // --- Kichwa ---
        const title = (note.title || "").trim();
        if (title) {
            const size = title.length > 40 ? 52 : 64;
            ctx.font = "700 " + size + "px " + SERIF;
            const titleColor = note.titleColor ? palette[note.titleColor] : t.ink;
            const lines = wrap(ctx, [{ t: title, font: "700 " + size + "px " + SERIF, color: titleColor }], RIGHT - LEFT);
            ctx.textAlign = "center";
            lines.forEach((ln) => {
                y += size * 1.25;
                drawLine(ctx, ln, W / 2, y, "center");
            });
            ctx.textAlign = "left";
            y += 34;
            drawDivider(ctx, t, y, 420);
            y += 36;
        }
        // --- Tarehe na lebo ---
        const meta = [fmtDate(note.updatedAt || note.createdAt || Date.now())];
        if (note.due) meta.push("Ratiba: " + fmtDate(note.due));
        ctx.font = "500 24px " + SANS;
        ctx.fillStyle = t.muted;
        ctx.textAlign = "center";
        y += 26;
        ctx.fillText(meta.join("   •   "), W / 2, y);
        y += 22;
        if (note.tags && note.tags.length) {
            let x = 0;
            const gap = 12;
            ctx.font = "600 22px " + SANS;
            const items = note.tags.slice(0, 8).map((tg) => ({ s: "#" + tg, w: ctx.measureText("#" + tg).width + 28 }));
            const total = items.reduce((a, b) => a + b.w + gap, -gap);
            x = (W - total) / 2;
            y += 18;
            items.forEach((it) => {
                ctx.fillStyle = t.dark ? "rgba(255,255,255,.1)" : "rgba(0,0,0,.06)";
                roundRect(ctx, x, y, it.w, 38, 19); ctx.fill();
                ctx.fillStyle = t.accent;
                ctx.textAlign = "center";
                ctx.fillText(it.s, x + it.w / 2, y + 27);
                x += it.w + gap;
            });
            y += 38;
        }
        ctx.textAlign = "left";
        y += 44;

        // --- Mwili ---
        const base = 31;
        const blocks = parseBlocks(note);
        for (const b of blocks) {
            const isH = b.kind === "h";
            const size = isH ? 42 : base;
            const indent = b.kind === "p" || isH ? 0 : 46;
            const runs = b.runs.map((r) => ({
                t: r.t,
                font: (r.i ? "italic " : "") + (r.b || isH ? "700 " : "400 ") + size + "px " + SERIF,
                color: r.c ? palette[r.c] : (isH ? t.accent : t.ink),
                u: r.u,
            }));
            if (!runs.some((r) => r.t.trim()) && b.kind === "p") { y += size * 0.9; continue; }
            const lines = wrap(ctx, runs, RIGHT - LEFT - indent);
            const lh = size * (isH ? 1.3 : 1.6);
            if (isH) y += 14;
            for (let li = 0; li < lines.length; li++) {
                ensure(lh);
                y += lh;
                if (li === 0 && b.kind !== "p" && !isH) {
                    ctx.save();
                    if (b.kind === "ul") { ctx.fillStyle = t.accent; ctx.beginPath(); ctx.arc(LEFT + 14, y - size * 0.34, 7, 0, Math.PI * 2); ctx.fill(); }
                    else if (b.kind === "check") {
                        ctx.strokeStyle = t.accent; ctx.lineWidth = 3;
                        roundRect(ctx, LEFT + 2, y - size * 0.82, 30, 30, 8);
                        if (b.done) { ctx.fillStyle = t.accent; ctx.fill(); ctx.strokeStyle = t.paper; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(LEFT + 9, y - size * 0.5); ctx.lineTo(LEFT + 16, y - size * 0.28); ctx.lineTo(LEFT + 27, y - size * 0.7); ctx.stroke(); }
                        else ctx.stroke();
                    } else { ctx.fillStyle = t.accent; ctx.font = "700 " + size + "px " + SERIF; ctx.fillText(b.kind.split(":")[1] + ".", LEFT, y); }
                    ctx.restore();
                }
                const ln = lines[li];
                if (b.kind === "check" && b.done) ln.forEach((s) => { s.color = t.muted; s.strike = true; });
                drawLine(ctx, ln, LEFT + indent, y, "left");
            }
            y += isH ? 8 : size * 0.5;
        }

        // --- Picha ---
        const ids = (note.images || []).map((im) => (typeof im === "string" ? im : im && im.id)).filter(Boolean);
        if (ids.length && opts.getBlob) {
            y += 20;
            for (const id of ids) {
                let bmp = null;
                try { const blob = await opts.getBlob(id); if (blob) bmp = await loadBitmap(blob); } catch (e) { bmp = null; }
                if (!bmp) continue;
                const sw = bmp.width || bmp.naturalWidth, sh = bmp.height || bmp.naturalHeight;
                const maxW = RIGHT - LEFT, maxH = 760;
                const sc = Math.min(maxW / sw, maxH / sh);
                const dw = Math.round(sw * sc), dh = Math.round(sh * sc);
                const need = dh + 70;
                if (!ctx || y + need > BOTTOM) newPage();
                const x = Math.round((W - dw) / 2);
                ctx.save();
                ctx.shadowColor = "rgba(0,0,0,.28)"; ctx.shadowBlur = 24; ctx.shadowOffsetY = 8;
                ctx.fillStyle = "#fff";
                roundRect(ctx, x - 10, y - 10, dw + 20, dh + 20, 18); ctx.fill();
                ctx.restore();
                ctx.save();
                roundRect(ctx, x, y, dw, dh, 10); ctx.clip();
                ctx.drawImage(bmp, x, y, dw, dh);
                ctx.restore();
                if (bmp.close) bmp.close();
                y += dh + 60;
            }
        }

        // --- Mguu wa kurasa ---
        const label = "Daftari Langu";
        pages.forEach((c, i) => drawFooter(c.getContext("2d"), t, i + 1, pages.length, label));
        return pages;
    }

    // vipande: [{t, font, color, u}] -> mistari ya [{t, font, color, u, w}]
    function wrap(ctx, runs, maxW) {
        const lines = [];
        let line = [], lw = 0;
        const push = () => { lines.push(line); line = []; lw = 0; };
        runs.forEach((r) => {
            ctx.font = r.font;
            r.t.split(/(\n|\s+)/).forEach((tok) => {
                if (tok === "") return;
                if (tok === "\n") { push(); return; }
                const isSpace = /^\s+$/.test(tok);
                const w = ctx.measureText(tok).width;
                if (!isSpace && lw + w > maxW && line.length) push();
                if (isSpace && !line.length) return;
                if (w > maxW) {
                    // neno refu mno: livunje kwa herufi
                    let piece = "";
                    for (const ch of tok) {
                        if (ctx.measureText(piece + ch).width > maxW - lw && piece) {
                            line.push({ t: piece, font: r.font, color: r.color, u: r.u, w: ctx.measureText(piece).width });
                            push();
                            piece = "";
                        }
                        piece += ch;
                    }
                    if (piece) { const pw = ctx.measureText(piece).width; line.push({ t: piece, font: r.font, color: r.color, u: r.u, w: pw }); lw += pw; }
                    return;
                }
                line.push({ t: tok, font: r.font, color: r.color, u: r.u, w });
                lw += w;
            });
        });
        if (line.length || !lines.length) push();
        return lines.map((l) => { while (l.length && /^\s+$/.test(l[l.length - 1].t)) l.pop(); return l; });
    }

    function drawLine(ctx, segs, x, y, align) {
        const total = segs.reduce((a, s) => a + s.w, 0);
        let cx = align === "center" ? x - total / 2 : x;
        ctx.textAlign = "left";
        ctx.textBaseline = "alphabetic";
        segs.forEach((s) => {
            ctx.font = s.font;
            ctx.fillStyle = s.color;
            ctx.fillText(s.t, cx, y);
            if (s.u || s.strike) {
                ctx.strokeStyle = s.color;
                ctx.lineWidth = 2;
                ctx.beginPath();
                const ly = s.strike ? y - 10 : y + 5;
                ctx.moveTo(cx, ly); ctx.lineTo(cx + s.w, ly);
                ctx.stroke();
            }
            cx += s.w;
        });
    }

    /* ---------- PDF (kila ukurasa ni picha ya JPEG) ---------- */
    function canvasToJpeg(canvas, q) {
        return new Promise((resolve, reject) => {
            canvas.toBlob((b) => (b ? b.arrayBuffer().then((buf) => resolve(new Uint8Array(buf))) : reject(new Error("jpeg"))), "image/jpeg", q || 0.9);
        });
    }

    async function toPDF(canvases, info) {
        const enc = new TextEncoder();
        const chunks = [];
        const offsets = [];
        let pos = 0;
        const put = (data) => {
            const bytes = typeof data === "string" ? enc.encode(data) : data;
            chunks.push(bytes);
            pos += bytes.length;
        };
        const obj = (n, body) => { offsets[n] = pos; put(n + " 0 obj\n" + body + "\nendobj\n"); };

        const n = canvases.length;
        const PW = 595.28, PH = 841.89;
        put("%PDF-1.4\n%\xE2\xE3\xCF\xD3\n");
        const kids = [];
        for (let i = 0; i < n; i++) kids.push((4 + i * 3) + " 0 R");
        obj(1, "<< /Type /Catalog /Pages 2 0 R >>");
        obj(2, "<< /Type /Pages /Count " + n + " /Kids [" + kids.join(" ") + "] >>");
        const title = ((info && info.title) || "Daftari Langu").replace(/[^\x20-\x7E]/g, "?").replace(/[()\\]/g, "");
        obj(3, "<< /Title (" + title + ") /Producer (Daftari Langu) >>");
        for (let i = 0; i < n; i++) {
            const pageN = 4 + i * 3, contN = pageN + 1, imgN = pageN + 2;
            const jpg = await canvasToJpeg(canvases[i], 0.9);
            obj(pageN, "<< /Type /Page /Parent 2 0 R /MediaBox [0 0 " + PW + " " + PH + "] /Resources << /XObject << /Im0 " + imgN + " 0 R >> >> /Contents " + contN + " 0 R >>");
            const content = "q " + PW + " 0 0 " + PH + " 0 0 cm /Im0 Do Q";
            obj(contN, "<< /Length " + content.length + " >>\nstream\n" + content + "\nendstream");
            offsets[imgN] = pos;
            put(imgN + " 0 obj\n<< /Type /XObject /Subtype /Image /Width " + W + " /Height " + H + " /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length " + jpg.length + " >>\nstream\n");
            put(jpg);
            put("\nendstream\nendobj\n");
        }
        const total = 4 + n * 3;
        const xref = pos;
        let x = "xref\n0 " + total + "\n0000000000 65535 f \n";
        for (let i = 1; i < total; i++) x += String(offsets[i]).padStart(10, "0") + " 00000 n \n";
        x += "trailer\n<< /Size " + total + " /Root 1 0 R /Info 3 0 R >>\nstartxref\n" + xref + "\n%%EOF";
        put(x);
        return new Blob(chunks, { type: "application/pdf" });
    }

    function toPNG(canvas) {
        return new Promise((resolve, reject) => canvas.toBlob((b) => (b ? resolve(b) : reject(new Error("png"))), "image/png"));
    }

    window.DaftariExport = { THEMES, render, toPDF, toPNG };
})();
