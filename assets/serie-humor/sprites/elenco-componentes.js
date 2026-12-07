/**
 * Piff Paff Gym — Biblioteca de Componentes Reutilizáveis do Elenco Fixo
 * Use este módulo para compor personagens e mascotes anatômicos em novos episódios 9:16.
 */
(function (global) {
  const ELENCO_BASE = './assets/serie-humor/sprites/';

  const PERSONAGENS = {
    maromba_raiz: {
      nome: 'O "Maromba Raiz"',
      papel: 'Protagonista',
      sprite: ELENCO_BASE + 'maromba_raiz.png',
      cor: '#10b981',
    },
    frango_iniciante: {
      nome: 'O "Frango Iniciante"',
      papel: 'Aprendiz',
      sprite: ELENCO_BASE + 'frango_iniciante.png',
      cor: '#38bdf8',
    },
    seco_definido: {
      nome: 'O "Seco Definido"',
      papel: 'Trincado da Marmita',
      sprite: ELENCO_BASE + 'seco_definido.png',
      cor: '#22c55e',
    },
    falso_magro: {
      nome: 'O "Falso Magro"',
      papel: 'Rei do Abdominal',
      sprite: ELENCO_BASE + 'falso_magro.png',
      cor: '#f59e0b',
    },
    personal_paciente: {
      nome: 'O "Personal Paciente"',
      papel: 'Instrutor',
      sprite: ELENCO_BASE + 'personal_paciente.png',
      cor: '#a855f7',
    },
    mascote_biceps: {
      nome: 'Bíceps Falante',
      papel: 'Mascote Interno (Raio-X)',
      sprite: ELENCO_BASE + 'mascote_biceps.png',
      cor: '#ef4444',
    },
    mascote_coracao: {
      nome: 'Coração Falante',
      papel: 'Mascote Interno (Raio-X)',
      sprite: ELENCO_BASE + 'mascote_coracao.png',
      cor: '#fb7185',
    },
    mascote_lombar: {
      nome: 'Coluna Lombar Falante',
      papel: 'Mascote Interno (Raio-X)',
      sprite: ELENCO_BASE + 'mascote_lombar.png',
      cor: '#22d3ee',
    },
  };

  /**
   * Desenha um personagem ou mascote em um contexto HTML5 Canvas 2D com transformações animadas.
   */
  function drawCharacter(ctx, img, opts = {}) {
    const {
      x = 540,
      y = 960,
      height = 900,
      flipX = false,
      rotation = 0,
      scaleX = 1,
      scaleY = 1,
      alpha = 1,
      glowColor = null,
      glowBlur = 24,
    } = opts;
    if (!img || !img.width) return;
    const aspect = img.width / img.height;
    const drawH = height;
    const drawW = drawH * aspect;

    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.translate(x, y);
    ctx.rotate(rotation);
    ctx.scale((flipX ? -1 : 1) * scaleX, scaleY);
    if (glowColor) {
      ctx.shadowColor = glowColor;
      ctx.shadowBlur = glowBlur;
    }
    ctx.drawImage(img, -drawW / 2, -drawH / 2, drawW, drawH);
    ctx.restore();
  }

  /**
   * Desenha o zoom circular estilo Raio-X para os Órgãos & Músculos Falantes.
   */
  function drawXRayBubble(ctx, mascotImg, opts = {}) {
    const {
      cx = 760,
      cy = 520,
      radius = 210,
      targetX = 480,
      targetY = 820,
      ringColor = '#22d3ee',
      bgColor = '#042f2e',
      label = '',
      t = 0,
      shakeAmp = 0,
      pulseAmp = 0.04,
      frost = false,
    } = opts;

    ctx.save();
    // Linha pontilhada ligando ao ponto anatômico
    ctx.beginPath();
    ctx.setLineDash([12, 10]);
    ctx.lineDashOffset = -t * 60;
    ctx.moveTo(targetX, targetY);
    ctx.lineTo(cx, cy);
    ctx.strokeStyle = ringColor;
    ctx.lineWidth = 5;
    ctx.stroke();
    ctx.setLineDash([]);

    // Ponto alvo pulsante no corpo
    const dotR = 12 + Math.sin(t * 10) * 4;
    ctx.beginPath();
    ctx.arc(targetX, targetY, dotR + 8, 0, Math.PI * 2);
    ctx.fillStyle = ringColor + '44';
    ctx.fill();
    ctx.beginPath();
    ctx.arc(targetX, targetY, dotR, 0, Math.PI * 2);
    ctx.fillStyle = '#ffffff';
    ctx.fill();
    ctx.lineWidth = 4;
    ctx.strokeStyle = ringColor;
    ctx.stroke();

    // Círculo de raio-X com grade
    ctx.save();
    ctx.beginPath();
    ctx.arc(cx, cy, radius, 0, Math.PI * 2);
    ctx.clip();

    const grad = ctx.createRadialGradient(cx, cy, 20, cx, cy, radius);
    grad.addColorStop(0, bgColor);
    grad.addColorStop(1, '#020617');
    ctx.fillStyle = grad;
    ctx.fillRect(cx - radius, cy - radius, radius * 2, radius * 2);

    // Grade de raio-X
    ctx.strokeStyle = ringColor + '28';
    ctx.lineWidth = 2;
    const step = 32;
    for (let gx = cx - radius; gx <= cx + radius; gx += step) {
      ctx.beginPath();
      ctx.moveTo(gx, cy - radius);
      ctx.lineTo(gx, cy + radius);
      ctx.stroke();
    }
    for (let gy = cy - radius; gy <= cy + radius; gy += step) {
      ctx.beginPath();
      ctx.moveTo(cx - radius, gy);
      ctx.lineTo(cx + radius, gy);
      ctx.stroke();
    }

    // Mascote animado dentro do raio-X
    const sx = shakeAmp ? Math.sin(t * 58) * shakeAmp : 0;
    const sy = shakeAmp ? Math.cos(t * 65) * shakeAmp : 0;
    const sc = 1 + Math.sin(t * 14) * pulseAmp;
    drawCharacter(ctx, mascotImg, {
      x: cx + sx,
      y: cy + sy + 8,
      height: radius * 1.48,
      scaleX: sc,
      scaleY: sc,
    });

    // Efeito de gelo/congelamento opcional
    if (frost) {
      const fGrad = ctx.createRadialGradient(cx, cy, radius * 0.45, cx, cy, radius);
      fGrad.addColorStop(0, 'rgba(186,230,253,0)');
      fGrad.addColorStop(1, 'rgba(125,211,252,0.55)');
      ctx.fillStyle = fGrad;
      ctx.fillRect(cx - radius, cy - radius, radius * 2, radius * 2);
    }
    ctx.restore();

    // Borda neon dupla
    ctx.beginPath();
    ctx.arc(cx, cy, radius, 0, Math.PI * 2);
    ctx.shadowColor = ringColor;
    ctx.shadowBlur = 28;
    ctx.strokeStyle = ringColor;
    ctx.lineWidth = 8;
    ctx.stroke();
    ctx.shadowBlur = 0;

    // Etiqueta inferior do raio-X
    if (label) {
      ctx.font = '900 28px "Plus Jakarta Sans", "DejaVu Sans", sans-serif';
      const tw = ctx.measureText(label).width;
      const bw = tw + 44;
      const bh = 48;
      const bx = cx - bw / 2;
      const by = cy + radius - 22;
      ctx.fillStyle = '#09090b';
      ctx.beginPath();
      ctx.roundRect(bx, by, bw, bh, 24);
      ctx.fill();
      ctx.strokeStyle = ringColor;
      ctx.lineWidth = 3;
      ctx.stroke();
      ctx.fillStyle = '#ffffff';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(label, cx, by + bh / 2 + 1);
    }

    ctx.restore();
  }

  global.PiffPaffElenco = { PERSONAGENS, drawCharacter, drawXRayBubble };
})(typeof window !== 'undefined' ? window : globalThis);
