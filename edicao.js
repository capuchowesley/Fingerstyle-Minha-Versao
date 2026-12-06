/* ===== EDIÇÃO AUTOMÁTICA DO VÍDEO (título animado, CTAs e final de venda) =====
   Desenha por cima do quadro que o app grava. Configuração: edicao-config.js */
(function(){
  var C = window.EDICAO_CFG || {};
  var KEY = 'vgEdicao';
  var R = { enabled: C.ativo !== false, on: false };
  try { var s = localStorage.getItem(KEY); if (s === '0') R.enabled = false; if (s === '1') R.enabled = true; } catch (e) {}

  var SERIF = '"Playfair Display","DM Serif Display",Georgia,"Times New Roman",serif';
  var SANS = 'Inter,"Segoe UI",Roboto,Arial,sans-serif';
  var cv, ctx, t0 = 0, buf = null, bufLoading = null, outro = null, snap = null, ended = false, onFinish = null;

  function ease(x){ x = Math.max(0, Math.min(1, x)); return 1 - Math.pow(1 - x, 3); }
  function easeBack(x){ x = Math.max(0, Math.min(1, x)); var c = 1.70158; return 1 + (c + 1) * Math.pow(x - 1, 3) + c * Math.pow(x - 1, 2); }
  function rr(c, x, y, w, h, r){ r = Math.min(r, w / 2, h / 2); c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); }

  function tituloLinhas(){
    var n = (typeof state !== 'undefined') ? state.hinoN : null;
    var l1;
    if (n != null) l1 = 'Hino ' + String(n).padStart(3, '0');
    else { var fn = document.getElementById('fileName'); l1 = ((fn && fn.textContent) || 'Hino').replace(/\.(mid|midi|mxl|xml|musicxml)$/i, '').replace(/^\d+\s*[–-]\s*/, ''); }
    return [l1, C.subtitulo || ''];
  }

  // ---------- título animado: barra azul + duas faixas brancas que "abrem" da esquerda ----------
  function drawTitle(c, W, H, t){
    var D = C.tituloSeg || 4.5; if (t > D + 0.6) return;
    var lines = tituloLinhas().filter(Boolean); if (!lines.length) return;
    var fs = Math.round(H * 0.139), bh = Math.round(fs * 1.17), gap = Math.round(H * 0.007);
    c.save(); c.font = '900 ' + fs + 'px ' + SERIF;
    var ws = lines.map(function(s){ return c.measureText(s).width + fs * 0.52; });
    var maxW = W * 0.84; ws = ws.map(function(w){ return Math.min(w, maxW); });
    var totH = bh * lines.length + gap * (lines.length - 1);
    var bx = Math.round(W * 0.111), top = Math.round(H / 2 - totH / 2);
    var barW = Math.round(W * 0.104), pad = Math.round(H * 0.042);
    var out = ease((t - D) / 0.45);                 // saída: tudo recolhe para a esquerda
    var inBar = ease(t / 0.28);
    // barra azul
    var barX = bx - Math.round(W * 0.032), barY = top - pad, barH = totH + pad * 2;
    c.globalAlpha = Math.min(1, inBar * 1.4) * (1 - out);
    c.fillStyle = C.corDestaque || '#0b5fa5';
    rr(c, barX - (1 - inBar) * 60, barY + (1 - inBar) * 40, barW, barH - (1 - inBar) * 80, 28 * H / 1080); c.fill();
    // faixas brancas com o texto (revelação da esquerda para a direita)
    lines.forEach(function(s, i){
      var p = ease((t - 0.12 - i * 0.1) / 0.5) * (1 - out), w = ws[i];
      if (p <= 0.001) return;
      var y = top + i * (bh + gap);
      c.save(); c.globalAlpha = 1; c.beginPath(); c.rect(bx, y - 4, w * p + 2, bh + 8); c.clip();
      c.fillStyle = '#fff'; c.fillRect(bx, y, w, bh);
      c.fillStyle = '#000'; c.textBaseline = 'alphabetic'; c.font = '900 ' + fs + 'px ' + SERIF;
      c.fillText(s, bx + fs * 0.26, y + bh * 0.76, w - fs * 0.3);
      c.restore();
    });
    c.restore();
  }

  // ---------- CTAs: pílula que entra pelo lado, fica e sai ----------
  function ctaAtual(t){
    var L = C.ctas || []; if (!L.length) return null;
    var first = C.primeiroCtaSeg == null ? 12 : C.primeiroCtaSeg, every = Math.max(4, C.intervaloSeg || 22), dur = C.duracaoCtaSeg || 5;
    if (t < first) return null;
    var k = Math.floor((t - first) / every), lt = (t - first) - k * every;
    if (lt > dur) return null;
    return { cta: L[k % L.length], t: lt, dur: dur, idx: k };
  }
  function drawCta(c, W, H, t){
    var a = ctaAtual(t); if (!a) return;
    var fs = Math.round(H * 0.044), h = Math.round(fs * 1.9), padX = Math.round(fs * 0.8), m = Math.round(H * 0.058);
    c.save(); c.font = '800 ' + fs + 'px ' + SANS;
    var ic = a.cta.icone || '', tw = c.measureText(a.cta.texto || '').width, iw = ic ? fs * 1.5 : 0;
    var w = Math.round(padX * 2 + iw + tw);
    var pos = C.posicaoCta || 'topo-direita', right = pos.indexOf('direita') >= 0, bottom = pos.indexOf('baixo') >= 0;
    var pin = easeBack(a.t / 0.45), pout = ease((a.t - (a.dur - 0.4)) / 0.4), prog = Math.max(0, pin) * (1 - pout);
    var off = (1 - Math.min(prog, 1)) * (w + m + 40) * (right ? 1 : -1);
    var x = (right ? W - m - w : m) + off, y = bottom ? H - m - h - Math.round(H * 0.01) : m;
    c.shadowColor = 'rgba(0,0,0,.45)'; c.shadowBlur = 18; c.shadowOffsetY = 5;
    rr(c, x, y, w, h, h / 2); c.fillStyle = 'rgba(9,11,25,.94)'; c.fill();
    c.shadowColor = 'transparent'; c.lineWidth = 3; c.strokeStyle = C.corDestaque || '#0b5fa5'; c.stroke();
    // círculo do ícone (pulsa de leve)
    var pulse = 1 + 0.07 * Math.sin(a.t * 7);
    if (ic) {
      var cx = x + padX * 0.6 + fs * 0.75, cy = y + h / 2, rad = fs * 0.78 * pulse;
      c.beginPath(); c.arc(cx, cy, rad, 0, 7); c.fillStyle = C.corDestaque || '#0b5fa5'; c.fill();
      c.font = Math.round(fs * 0.95) + 'px ' + SANS + ',"Apple Color Emoji","Noto Color Emoji","Segoe UI Emoji"';
      c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = '#fff'; c.fillText(ic, cx, cy + 2);
    }
    c.font = '800 ' + fs + 'px ' + SANS; c.textAlign = 'left'; c.textBaseline = 'middle'; c.fillStyle = '#fff';
    c.fillText(a.cta.texto || '', x + padX * 0.6 + iw + padX * 0.4, y + h / 2 + 2);
    c.restore();
  }

  // ---------- tela final de venda ----------
  function drawOutro(c, W, H, t){
    var p = ease(t / 0.6);
    if (snap) { c.drawImage(snap, 0, 0, W, H); }
    c.fillStyle = 'rgba(5,7,18,' + (0.86 * p) + ')'; c.fillRect(0, 0, W, H);
    c.save(); c.globalAlpha = p; c.textAlign = 'center';
    var cx = W / 2, cy = H / 2, fs = Math.round(H * 0.07);
    var cardW = Math.round(W * 0.78), cardH = Math.round(H * 0.5), sc = 0.92 + 0.08 * ease(t / 0.7);
    c.translate(cx, cy); c.scale(sc, sc); c.translate(-cx, -cy);
    rr(c, cx - cardW / 2, cy - cardH / 2, cardW, cardH, 40); c.fillStyle = '#f7f0df'; c.fill();
    rr(c, cx - cardW / 2, cy - cardH / 2, Math.round(W * 0.018), cardH, 20); c.fillStyle = C.corDestaque || '#0b5fa5'; c.fill();
    c.fillStyle = '#000'; c.textBaseline = 'middle';
    c.font = '900 ' + fs + 'px ' + SERIF;
    var tit = C.finalTitulo || '', words = tit.split(' '), l1 = tit, l2 = '';
    if (c.measureText(tit).width > cardW * 0.86 && words.length > 1) { var h = Math.ceil(words.length / 2); l1 = words.slice(0, h).join(' '); l2 = words.slice(h).join(' '); }
    c.fillText(l1, cx, cy - H * (l2 ? 0.12 : 0.08)); if (l2) c.fillText(l2, cx, cy - H * 0.04);
    var bw = Math.round(cardW * 0.62), bh = Math.round(H * 0.105), by = cy + H * 0.075;
    var bp = 1 + 0.03 * Math.sin(t * 5);
    c.save(); c.translate(cx, by + bh / 2); c.scale(bp, bp); c.translate(-cx, -(by + bh / 2));
    rr(c, cx - bw / 2, by, bw, bh, bh / 2); c.fillStyle = C.corDestaque || '#0b5fa5'; c.fill();
    c.fillStyle = '#fff'; c.font = '800 ' + Math.round(H * 0.048) + 'px ' + SANS;
    c.fillText('👆 ' + (C.finalTexto || ''), cx, by + bh / 2 + 2); c.restore();
    c.restore();
  }

  // ---------- áudio final (sua voz) ----------
  function loadAudio(raw){
    if (bufLoading) return bufLoading;
    var f = C.audioFinal; if (!f) return (bufLoading = Promise.resolve(null));
    bufLoading = fetch(f).then(function(r){ if (!r.ok) throw new Error('sem áudio'); return r.arrayBuffer(); })
      .then(function(ab){ return new Promise(function(ok, no){ raw.decodeAudioData(ab, ok, no); }); })
      .then(function(b){ buf = b; return b; }).catch(function(){ buf = null; return null; });
    return bufLoading;
  }

  // ---------- marca d'água: símbolo do violão + "Fingerstyle CCB" no canto ----------
  var logo = null;
  function loadLogo(){ if (logo || !C.marca || C.marca.ativo === false) return; logo = new Image(); logo.src = C.marca.arquivo || 'marca.png'; }
  function drawMarca(c, W, H){
    var M = C.marca; if (!M || M.ativo === false || !logo || !logo.complete || !logo.naturalWidth) return;
    var sc = M.tamanho || 1, ih = Math.round(H * 0.075 * sc), iw = Math.round(ih * logo.naturalWidth / logo.naturalHeight);
    var fs = Math.round(H * 0.0205 * sc), pad = Math.round(H * 0.012 * sc), gap = Math.round(H * 0.006 * sc), mg = Math.round(H * 0.022);
    c.save(); c.font = '800 ' + fs + 'px ' + SERIF;
    var txt = M.texto == null ? 'Fingerstyle CCB' : M.texto, tw = txt ? c.measureText(txt).width : 0;
    var bw = Math.round(Math.max(iw, tw) + pad * 2.4), bh = Math.round(ih + (txt ? gap + fs * 1.1 : 0) + pad * 2);
    var right = (M.posicao || 'baixo-direita').indexOf('direita') >= 0, bottom = (M.posicao || 'baixo-direita').indexOf('topo') < 0;
    var x = right ? W - mg - bw : mg, y = bottom ? H - mg - bh : mg;
    c.globalAlpha = M.opacidade == null ? 0.92 : M.opacidade;
    rr(c, x, y, bw, bh, Math.round(bh * 0.16)); c.fillStyle = 'rgba(9,11,25,.9)'; c.fill();
    c.lineWidth = Math.max(1.5, H / 540); c.strokeStyle = C.corDestaque || '#0b5fa5'; c.stroke();
    c.drawImage(logo, x + (bw - iw) / 2, y + pad, iw, ih);
    if (txt) { c.fillStyle = '#f4ecd6'; c.textAlign = 'center'; c.textBaseline = 'alphabetic'; c.fillText(txt, x + bw / 2, y + pad + ih + gap + fs * 0.85); }
    c.restore();
  }

  // ---------- API usada pelo index.html ----------
  R.start = function(o){          // o: {canvas, dest, raw, onFinish}
    ended = false; outro = null; snap = null; cv = o.canvas; ctx = cv.getContext('2d'); onFinish = o.onFinish;
    t0 = performance.now(); R.raw = o.raw; R.dest = o.dest; R.on = R.enabled;
    if (R.on) { bufLoading = null; loadAudio(o.raw); loadLogo(); }
  };
  R.draw = function(){
    if (!R.on || !cv) return; var W = cv.width, H = cv.height, now = performance.now(), t = (now - t0) / 1000;
    if (outro) { drawOutro(ctx, W, H, (now - outro.t) / 1000); drawMarca(ctx, W, H); return; }
    drawTitle(ctx, W, H, t); drawCta(ctx, W, H, t); drawMarca(ctx, W, H);
  };
  R.onEnd = function(){           // chamado quando o hino chega ao fim durante a gravação
    if (!R.on || outro || !cv) return false;
    try { snap = document.createElement('canvas'); snap.width = cv.width; snap.height = cv.height; snap.getContext('2d').drawImage(cv, 0, 0); } catch (e) { snap = null; }
    outro = { t: performance.now() };
    loadAudio(R.raw).then(function(b){
      var wait = (C.finalSemAudioSeg || 6) * 1000;
      if (b) {
        try {
          var raw = R.raw, src = raw.createBufferSource(); src.buffer = b;
          var g = raw.createGain(); g.gain.value = 1; src.connect(g);
          if (R.dest) g.connect(R.dest); g.connect(raw.destination);
          src.start(raw.currentTime + 0.5); wait = (b.duration + 1.6) * 1000;
        } catch (e) { console.warn('áudio final:', e); }
      } else if (typeof toast === 'function') toast('Áudio final não encontrado (audio/venda.mp3) — gravando só a tela final.');
      setTimeout(function(){ if (onFinish) onFinish(); }, wait);
    });
    return true;
  };
  R.stop = function(){ R.on = false; outro = null; snap = null; };
  R.toggle = function(){ R.enabled = !R.enabled; try { localStorage.setItem(KEY, R.enabled ? '1' : '0'); } catch (e) {} return R.enabled; };
  window.REC_FX = R;
})();
