/**
 * Piff Paff Gym — Gerador de Posts 9:16 (1080x1920) para Corrida & Caminhada
 * 3 Modelos prontos para Instagram (Stories / Reels / Feed):
 *  1. 'neon'     — Dark Neon GPS (estilo Strava Pro com grade cartográfica + rota esmeralda)
 *  2. 'overlay'  — Foto + Dados Flutuantes (usa foto do atleta ou fundo dark + rota/dados)
 *  3. 'editorial'— Card Atleta Pro (placar editorial gigante + 6 métricas + mapa tático)
 * Todos suportam alternância em 1 toque: [Com Mapa] | [Sem Mapa]
 */

import { getRankForScore } from '../config.js';

export const CARDIO_POST_MODELS = [
  { id: 'neon', label: '⚡ Neon GPS', desc: 'Dark Esmeralda com mapa tático' },
  { id: 'overlay', label: '📸 Foto & Rota', desc: 'Sua foto + dados sobrepostos' },
  { id: 'editorial', label: '🏆 Atleta Pro', desc: 'Editorial Dourado completo' },
];

// Rota elegante de fallback caso a corrida tenha sido na esteira/sem pontos GPS suficientes
const SAMPLE_ROUTE = [
  { lat: -27.5945, lon: -48.5480 },
  { lat: -27.5920, lon: -48.5458 },
  { lat: -27.5892, lon: -48.5446 },
  { lat: -27.5865, lon: -48.5452 },
  { lat: -27.5841, lon: -48.5476 },
  { lat: -27.5834, lon: -48.5512 },
  { lat: -27.5853, lon: -48.5542 },
  { lat: -27.5884, lon: -48.5551 },
  { lat: -27.5916, lon: -48.5535 },
  { lat: -27.5938, lon: -48.5508 },
  { lat: -27.5945, lon: -48.5480 },
];

function drawRoundedRect(ctx, x, y, w, h, r) {
  const rad = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + rad, y);
  ctx.arcTo(x + w, y, x + w, y + h, rad);
  ctx.arcTo(x + w, y + h, x, y + h, rad);
  ctx.arcTo(x, y + h, x, y, rad);
  ctx.arcTo(x, y, x + w, y, rad);
  ctx.closePath();
}

function loadImage(src) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = reject;
    img.src = src;
  });
}

function drawImageCover(ctx, img, x, y, w, h) {
  const imgRatio = img.width / img.height;
  const boxRatio = w / h;
  let drawW = w;
  let drawH = h;
  let ox = x;
  let oy = y;
  if (imgRatio > boxRatio) {
    drawH = h;
    drawW = h * imgRatio;
    ox = x - (drawW - w) / 2;
  } else {
    drawW = w;
    drawH = w / imgRatio;
    oy = y - (drawH - h) / 2;
  }
  ctx.drawImage(img, ox, oy, drawW, drawH);
}

/**
 * Normaliza pontos GPS (lat/lon) para caber dentro de uma caixa (x, y, w, h) mantendo proporção real
 */
function normalizeRoute(points, x, y, w, h, pad = 42) {
  const src = Array.isArray(points) && points.length >= 2 ? points : SAMPLE_ROUTE;
  let minLat = Infinity, maxLat = -Infinity, minLon = Infinity, maxLon = -Infinity;
  for (const p of src) {
    if (p.lat < minLat) minLat = p.lat;
    if (p.lat > maxLat) maxLat = p.lat;
    if (p.lon < minLon) minLon = p.lon;
    if (p.lon > maxLon) maxLon = p.lon;
  }

  const latSpan = Math.max(0.0004, maxLat - minLat);
  const lonSpan = Math.max(0.0004, maxLon - minLon);
  const innerW = w - pad * 2;
  const innerH = h - pad * 2;
  const scale = Math.min(innerW / lonSpan, innerH / latSpan);
  const usedW = lonSpan * scale;
  const usedH = latSpan * scale;
  const startX = x + (w - usedW) / 2;
  const startY = y + (h - usedH) / 2;

  return src.map((p) => ({
    x: startX + (p.lon - minLon) * scale,
    y: startY + (maxLat - p.lat) * scale,
  }));
}

/**
 * Desenha um mapa tático dark elegante com malha viária estilizada + rota luminosa
 */
function drawStylizedMapBox(ctx, session, x, y, w, h, opts = {}) {
  const {
    accent = '#10b981',
    accentLight = '#6ee7b7',
    transparentBg = false,
    showCardFrame = true,
  } = opts;

  ctx.save();
  if (showCardFrame) {
    drawRoundedRect(ctx, x, y, w, h, 34);
    ctx.clip();
  }

  if (!transparentBg) {
    // Fundo cartográfico Dark Premium
    const bgGrad = ctx.createLinearGradient(x, y, x + w, y + h);
    bgGrad.addColorStop(0, '#0c1211');
    bgGrad.addColorStop(0.5, '#0b0e12');
    bgGrad.addColorStop(1, '#09090b');
    ctx.fillStyle = bgGrad;
    ctx.fillRect(x, y, w, h);

    // Grade de ruas e quadras sutis estilo mapa escuro
    ctx.strokeStyle = 'rgba(255,255,255,0.045)';
    ctx.lineWidth = 2;
    const step = 64;
    for (let gx = x; gx <= x + w; gx += step) {
      ctx.beginPath();
      ctx.moveTo(gx, y);
      ctx.lineTo(gx, y + h);
      ctx.stroke();
    }
    for (let gy = y; gy <= y + h; gy += step) {
      ctx.beginPath();
      ctx.moveTo(x, gy);
      ctx.lineTo(x + w, gy);
      ctx.stroke();
    }

    // Avenidas diagonais sutis
    ctx.strokeStyle = 'rgba(16,185,129,0.07)';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(x - 40, y + h * 0.72);
    ctx.lineTo(x + w + 40, y + h * 0.22);
    ctx.moveTo(x + w * 0.18, y - 30);
    ctx.lineTo(x + w * 0.78, y + h + 30);
    ctx.stroke();

    // Curvas topográficas suaves
    ctx.strokeStyle = 'rgba(255,255,255,0.03)';
    ctx.lineWidth = 2;
    for (let r = 120; r <= 440; r += 80) {
      ctx.beginPath();
      ctx.ellipse(x + w * 0.52, y + h * 0.5, r * 1.15, r * 0.72, 0.25, 0, Math.PI * 2);
      ctx.stroke();
    }
  }

  const pts = normalizeRoute(session.routePoints, x, y, w, h, transparentBg ? 40 : 72);
  const isRealGps = Array.isArray(session.routePoints) && session.routePoints.length >= 2;

  if (pts.length >= 2) {
    // Halo externo brilhante da rota
    ctx.save();
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.shadowColor = accent;
    ctx.shadowBlur = 26;
    ctx.strokeStyle = accent;
    ctx.lineWidth = 14;
    ctx.beginPath();
    pts.forEach((pt, idx) => (idx === 0 ? ctx.moveTo(pt.x, pt.y) : ctx.lineTo(pt.x, pt.y)));
    ctx.stroke();

    // Núcleo luminoso interno da rota
    ctx.shadowBlur = 0;
    ctx.strokeStyle = accentLight;
    ctx.lineWidth = 5;
    ctx.stroke();
    ctx.restore();

    // Marcador INÍCIO (ponto esmeralda com anel branco)
    const first = pts[0];
    const last = pts[pts.length - 1];
    ctx.beginPath();
    ctx.arc(first.x, first.y, 15, 0, Math.PI * 2);
    ctx.fillStyle = '#ffffff';
    ctx.fill();
    ctx.beginPath();
    ctx.arc(first.x, first.y, 9, 0, Math.PI * 2);
    ctx.fillStyle = accent;
    ctx.fill();

    // Marcador FIM (ponto dourado/coral se diferente do início)
    ctx.beginPath();
    ctx.arc(last.x, last.y, 16, 0, Math.PI * 2);
    ctx.fillStyle = '#09090b';
    ctx.fill();
    ctx.lineWidth = 5;
    ctx.strokeStyle = '#f59e0b';
    ctx.stroke();
  }

  // Etiqueta no canto superior do mapa
  if (!transparentBg) {
    const locTxt = session.locationLabel
      ? `📍 ${session.locationLabel}`
      : isRealGps
        ? '🛰️ ROTA GPS REAL'
        : '🗺️ TRAJETO DO TREINO';
    ctx.font = '800 22px Inter, system-ui, sans-serif';
    const tw = ctx.measureText(locTxt).width + 38;
    drawRoundedRect(ctx, x + 22, y + 22, tw, 46, 23);
    ctx.fillStyle = 'rgba(9,9,11,0.84)';
    ctx.fill();
    ctx.strokeStyle = 'rgba(16,185,129,0.45)';
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.fillStyle = '#a7f3d0';
    ctx.textAlign = 'left';
    ctx.fillText(locTxt, x + 41, y + 52);

    // Legenda Início / Fim
    ctx.textAlign = 'right';
    ctx.fillStyle = '#a1a1aa';
    ctx.font = '700 20px Inter, system-ui, sans-serif';
    ctx.fillText('● Início   ◉ Fim', x + w - 26, y + h - 22);
  }

  ctx.restore();

  if (showCardFrame && !transparentBg) {
    ctx.save();
    drawRoundedRect(ctx, x, y, w, h, 34);
    ctx.strokeStyle = 'rgba(16,185,129,0.42)';
    ctx.lineWidth = 3;
    ctx.stroke();
    ctx.restore();
  }
}

function modeTitle(mode) {
  if (mode === 'walk') return 'CAMINHADA CONCLUÍDA';
  if (mode === 'interval') return 'TREINO HIIT CONCLUÍDO';
  return 'CORRIDA CONCLUÍDA';
}

function formatDatePt(iso) {
  try {
    const d = new Date(iso || Date.now());
    return d.toLocaleDateString('pt-BR', { day: '2-digit', month: 'short', year: 'numeric' }) +
      ' · ' +
      d.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });
  } catch {
    return '';
  }
}

function drawMetricTile(ctx, x, y, w, h, label, value, unit, accent = '#34d399') {
  ctx.save();
  drawRoundedRect(ctx, x, y, w, h, 24);
  ctx.fillStyle = 'rgba(20, 20, 25, 0.92)';
  ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,0.09)';
  ctx.lineWidth = 2;
  ctx.stroke();

  ctx.textAlign = 'left';
  ctx.fillStyle = '#a1a1aa';
  ctx.font = '800 20px Inter, system-ui, sans-serif';
  ctx.fillText(label, x + 26, y + 42);

  ctx.fillStyle = accent;
  ctx.font = '900 50px Inter, system-ui, sans-serif';
  ctx.fillText(String(value), x + 26, y + 104);

  if (unit) {
    ctx.fillStyle = '#d4d4d8';
    ctx.font = '600 22px Inter, system-ui, sans-serif';
    ctx.fillText(unit, x + 26, y + 138);
  }
  ctx.restore();
}

export async function renderCardioPostCanvas({
  session,
  user,
  gamification,
  model = 'neon', // 'neon' | 'overlay' | 'editorial'
  withMap = true,
  customPhotoUrl = null,
}) {
  const W = 1080;
  const H = 1920;
  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d');

  const distStr = Number(session.distanceKm || 0).toFixed(2);
  const clockStr = session.durationLabel || '00:00:00';
  const paceStr = session.paceLabel || '--:--';
  const kcalStr = String(session.kcal || 0);
  const stepsStr = Number(session.steps || 0).toLocaleString('pt-BR');
  const avgKmhStr = Number(session.avgSpeedKmh || 0).toFixed(1);
  const elevStr = `+${Math.round(Number(session.elevationGainM || 0))}m`;
  const cadenceStr = `${Math.round(Number(session.cadence || 0))} ppm`;
  const athleteName = user?.name || 'Atleta Piff Paff';
  const rank = getRankForScore(gamification?.score || 0);
  const dateLabel = formatDatePt(session.date);

  // =========================================================================
  // MODELO 1: NEON GPS (Dark Esmeralda Estilo Strava Pro)
  // =========================================================================
  if (model === 'neon') {
    ctx.fillStyle = '#09090b';
    ctx.fillRect(0, 0, W, H);

    const glow = ctx.createRadialGradient(W / 2, 220, 40, W / 2, 220, 720);
    glow.addColorStop(0, 'rgba(16,185,129,0.22)');
    glow.addColorStop(1, 'rgba(9,9,11,0)');
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, W, 1000);

    // Header
    ctx.textAlign = 'center';
    ctx.fillStyle = '#34d399';
    ctx.font = '900 30px Inter, system-ui, sans-serif';
    ctx.fillText('⚡ PIFF PAFF GYM · RUN CLUB', W / 2, 110);

    ctx.fillStyle = '#ffffff';
    ctx.font = '900 56px Inter, system-ui, sans-serif';
    ctx.fillText(modeTitle(session.mode), W / 2, 186);

    ctx.fillStyle = '#a1a1aa';
    ctx.font = '600 26px Inter, system-ui, sans-serif';
    ctx.fillText(`${athleteName} · ${dateLabel}`, W / 2, 236);

    if (withMap) {
      // Mapa grande em destaque
      drawStylizedMapBox(ctx, session, 64, 286, W - 128, 690, {
        accent: '#10b981',
        accentLight: '#a7f3d0',
      });

      // Placar principal logo abaixo do mapa
      ctx.textAlign = 'center';
      ctx.fillStyle = '#ffffff';
      ctx.font = '900 132px Inter, system-ui, sans-serif';
      ctx.fillText(`${distStr}`, W / 2 - 68, 1138);
      ctx.fillStyle = '#34d399';
      ctx.font = '900 54px Inter, system-ui, sans-serif';
      ctx.fillText('KM', W / 2 + 178, 1138);

      // Grid 2x2 de métricas detalhadas
      const gx = 64;
      const gw = (W - 128 - 24) / 2;
      drawMetricTile(ctx, gx, 1190, gw, 166, 'TEMPO TOTAL', clockStr, session.zoneLabel || 'Zona Aeróbica', '#ffffff');
      drawMetricTile(ctx, gx + gw + 24, 1190, gw, 166, 'PACE MÉDIO', paceStr, 'min / km', '#34d399');
      drawMetricTile(ctx, gx, 1380, gw, 166, 'CALORIAS', kcalStr, `kcal · ${avgKmhStr} km/h`, '#fbbf24');
      drawMetricTile(ctx, gx + gw + 24, 1380, gw, 166, 'PASSOS & ELEVAÇÃO', stepsStr, `${cadenceStr} · ${elevStr}`, '#6ee7b7');
    } else {
      // SEM MAPA: Placar tipográfico gigante + 6 métricas completas + Splits
      drawRoundedRect(ctx, 64, 296, W - 128, 360, 38);
      const heroGrad = ctx.createLinearGradient(64, 296, W - 64, 656);
      heroGrad.addColorStop(0, 'rgba(16,185,129,0.22)');
      heroGrad.addColorStop(1, 'rgba(18,18,24,0.95)');
      ctx.fillStyle = heroGrad;
      ctx.fill();
      ctx.strokeStyle = 'rgba(16,185,129,0.55)';
      ctx.lineWidth = 3;
      ctx.stroke();

      ctx.textAlign = 'center';
      ctx.fillStyle = '#6ee7b7';
      ctx.font = '800 26px Inter, system-ui, sans-serif';
      ctx.fillText(session.locationLabel ? `📍 ${session.locationLabel.toUpperCase()}` : 'DISTÂNCIA PERCORRIDA', W / 2, 372);

      ctx.fillStyle = '#ffffff';
      ctx.font = '900 176px Inter, system-ui, sans-serif';
      ctx.fillText(distStr, W / 2, 548);

      ctx.fillStyle = '#34d399';
      ctx.font = '900 38px Inter, system-ui, sans-serif';
      ctx.fillText('QUILÔMETROS COMPLETADOS', W / 2, 614);

      const gx = 64;
      const gw = (W - 128 - 24) / 2;
      drawMetricTile(ctx, gx, 700, gw, 175, 'TEMPO TOTAL', clockStr, 'duração ativa', '#ffffff');
      drawMetricTile(ctx, gx + gw + 24, 700, gw, 175, 'PACE MÉDIO', paceStr, 'min / km', '#34d399');
      drawMetricTile(ctx, gx, 900, gw, 175, 'VELOCIDADE MÉDIA', `${avgKmhStr}`, 'km/h', '#60a5fa');
      drawMetricTile(ctx, gx + gw + 24, 900, gw, 175, 'CALORIAS', kcalStr, 'kcal queimadas', '#fbbf24');
      drawMetricTile(ctx, gx, 1100, gw, 175, 'PASSOS', stepsStr, cadenceStr, '#a7f3d0');
      drawMetricTile(ctx, gx + gw + 24, 1100, gw, 175, 'ELEVAÇÃO / ESFORÇO', elevStr, session.zoneLabel || 'Zona Aeróbica', '#f472b6');

      // Splits se existirem
      const splits = Array.isArray(session.splits) ? session.splits.slice(0, 4) : [];
      if (splits.length > 0) {
        drawRoundedRect(ctx, 64, 1316, W - 128, 224, 28);
        ctx.fillStyle = 'rgba(20,20,25,0.92)';
        ctx.fill();
        ctx.strokeStyle = 'rgba(255,255,255,0.1)';
        ctx.lineWidth = 2;
        ctx.stroke();

        ctx.textAlign = 'left';
        ctx.fillStyle = '#34d399';
        ctx.font = '800 22px Inter, system-ui, sans-serif';
        ctx.fillText('PARCIAIS POR KM (SPLITS)', 96, 1364);

        const sw = (W - 192) / splits.length;
        splits.forEach((sp, i) => {
          const sx = 96 + i * sw;
          ctx.fillStyle = '#a1a1aa';
          ctx.font = '700 22px Inter, system-ui, sans-serif';
          ctx.fillText(`KM ${sp.km}`, sx, 1424);
          ctx.fillStyle = '#ffffff';
          ctx.font = '900 38px Inter, system-ui, sans-serif';
          ctx.fillText(sp.paceLabel, sx, 1482);
        });
      }
    }

    // Rodapé
    drawRoundedRect(ctx, 64, 1620, W - 128, 176, 30);
    ctx.fillStyle = 'rgba(16,185,129,0.12)';
    ctx.fill();
    ctx.strokeStyle = 'rgba(16,185,129,0.45)';
    ctx.lineWidth = 2.5;
    ctx.stroke();

    ctx.textAlign = 'center';
    ctx.fillStyle = '#ffffff';
    ctx.font = '900 36px Inter, system-ui, sans-serif';
    ctx.fillText(`Patente ${rank.current.name} · +40 pts no Score`, W / 2, 1694);
    ctx.fillStyle = '#6ee7b7';
    ctx.font = '700 26px Inter, system-ui, sans-serif';
    ctx.fillText('Treino registrado no app Piff Paff Gym', W / 2, 1752);

    return canvas;
  }

  // =========================================================================
  // MODELO 2: FOTO + OVERLAY (Sticker de Corrida sobre Foto ou Fundo Dark)
  // =========================================================================
  if (model === 'overlay') {
    ctx.fillStyle = '#09090b';
    ctx.fillRect(0, 0, W, H);

    if (customPhotoUrl) {
      try {
        const bgImg = await loadImage(customPhotoUrl);
        drawImageCover(ctx, bgImg, 0, 0, W, H);
      } catch {
        // Fallback gradiente dark
      }
    } else {
      const grad = ctx.createLinearGradient(0, 0, W, H);
      grad.addColorStop(0, '#071a14');
      grad.addColorStop(0.5, '#0c1014');
      grad.addColorStop(1, '#09090b');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, W, H);
    }

    // Vinheta superior e inferior para leitura perfeita sobre qualquer foto
    const topV = ctx.createLinearGradient(0, 0, 0, 460);
    topV.addColorStop(0, 'rgba(9,9,11,0.88)');
    topV.addColorStop(1, 'rgba(9,9,11,0)');
    ctx.fillStyle = topV;
    ctx.fillRect(0, 0, W, 460);

    const botV = ctx.createLinearGradient(0, H - 960, 0, H);
    botV.addColorStop(0, 'rgba(9,9,11,0)');
    botV.addColorStop(0.45, 'rgba(9,9,11,0.78)');
    botV.addColorStop(1, 'rgba(9,9,11,0.96)');
    ctx.fillStyle = botV;
    ctx.fillRect(0, H - 960, W, 960);

    // Selo superior
    drawRoundedRect(ctx, W / 2 - 230, 88, 460, 62, 31);
    ctx.fillStyle = 'rgba(9,9,11,0.78)';
    ctx.fill();
    ctx.strokeStyle = '#10b981';
    ctx.lineWidth = 2.5;
    ctx.stroke();

    ctx.textAlign = 'center';
    ctx.fillStyle = '#6ee7b7';
    ctx.font = '900 26px Inter, system-ui, sans-serif';
    ctx.fillText('⚡ PIFF PAFF GYM · CORRIDA', W / 2, 128);

    ctx.fillStyle = '#e4e4e7';
    ctx.font = '700 24px Inter, system-ui, sans-serif';
    ctx.fillText(
      session.locationLabel ? `📍 ${session.locationLabel} · ${dateLabel}` : dateLabel,
      W / 2,
      196
    );

    // Traçado transparente flutuante no centro-inferior quando Com Mapa está ativo
    if (withMap) {
      drawStylizedMapBox(ctx, session, 140, 560, W - 280, 520, {
        accent: '#10b981',
        accentLight: '#ecfdf5',
        transparentBg: true,
        showCardFrame: false,
      });
    }

    // Números gigantes estilo sticker de Stories no terço inferior
    ctx.textAlign = 'center';
    ctx.fillStyle = '#6ee7b7';
    ctx.font = '800 28px Inter, system-ui, sans-serif';
    ctx.fillText('DISTÂNCIA', W / 2, 1185);

    ctx.fillStyle = '#ffffff';
    ctx.font = '900 162px Inter, system-ui, sans-serif';
    ctx.fillText(`${distStr} km`, W / 2, 1340);

    // 3 colunas limpas de dados
    const cols = [
      { lbl: 'TEMPO', val: clockStr },
      { lbl: 'PACE', val: `${paceStr}/km` },
      { lbl: 'CALORIAS', val: `${kcalStr} kcal` },
    ];
    const colW = (W - 120) / 3;
    cols.forEach((c, i) => {
      const cx = 60 + colW * i + colW / 2;
      ctx.fillStyle = '#a1a1aa';
      ctx.font = '800 22px Inter, system-ui, sans-serif';
      ctx.fillText(c.lbl, cx, 1460);
      ctx.fillStyle = i === 1 ? '#34d399' : '#ffffff';
      ctx.font = '900 44px Inter, system-ui, sans-serif';
      ctx.fillText(c.val, cx, 1522);
    });

    // Sub-faixa Passos / Velocidade / Elevação
    drawRoundedRect(ctx, 76, 1595, W - 152, 84, 42);
    ctx.fillStyle = 'rgba(255,255,255,0.08)';
    ctx.fill();
    ctx.fillStyle = '#f4f4f5';
    ctx.font = '700 25px Inter, system-ui, sans-serif';
    ctx.fillText(`👣 ${stepsStr} passos   ·   ⚡ ${avgKmhStr} km/h   ·   ⛰️ ${elevStr}`, W / 2, 1646);

    ctx.fillStyle = '#a1a1aa';
    ctx.font = '700 24px Inter, system-ui, sans-serif';
    ctx.fillText(`@${(user?.username || 'atleta').toLowerCase()} · Piff Paff Gym`, W / 2, 1780);

    return canvas;
  }

  // =========================================================================
  // MODELO 3: EDITORIAL ATLETA PRO (Dourado & Dark Luxo Completo)
  // =========================================================================
  ctx.fillStyle = '#09090b';
  ctx.fillRect(0, 0, W, H);

  const goldGlow = ctx.createRadialGradient(W / 2, 180, 30, W / 2, 180, 680);
  goldGlow.addColorStop(0, 'rgba(245,158,11,0.22)');
  goldGlow.addColorStop(1, 'rgba(9,9,11,0)');
  ctx.fillStyle = goldGlow;
  ctx.fillRect(0, 0, W, 920);

  // Moldura editorial dourada
  drawRoundedRect(ctx, 36, 36, W - 72, H - 72, 42);
  ctx.strokeStyle = 'rgba(245,158,11,0.38)';
  ctx.lineWidth = 3;
  ctx.stroke();

  ctx.textAlign = 'center';
  ctx.fillStyle = '#fbbf24';
  ctx.font = '900 28px Inter, system-ui, sans-serif';
  ctx.fillText('🏆 PIFF PAFF PRO · PERFORMANCE REPORT', W / 2, 128);

  ctx.fillStyle = '#ffffff';
  ctx.font = '900 62px Inter, system-ui, sans-serif';
  ctx.fillText(athleteName.toUpperCase(), W / 2, 212);

  ctx.fillStyle = '#a1a1aa';
  ctx.font = '600 26px Inter, system-ui, sans-serif';
  ctx.fillText(`${modeTitle(session.mode)} · ${dateLabel}`, W / 2, 260);

  // Bloco gigante KM Dourado
  ctx.fillStyle = '#fbbf24';
  ctx.font = '900 184px Inter, system-ui, sans-serif';
  ctx.fillText(distStr, W / 2, 470);
  ctx.fillStyle = '#f4f4f5';
  ctx.font = '800 34px Inter, system-ui, sans-serif';
  ctx.fillText('QUILÔMETROS  ·  ' + (session.zoneLabel || 'ZONA AERÓBICA').toUpperCase(), W / 2, 532);

  // Linha divisória
  ctx.strokeStyle = 'rgba(245,158,11,0.35)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(96, 578);
  ctx.lineTo(W - 96, 578);
  ctx.stroke();

  if (withMap) {
    // 4 métricas compactas + Mapa Tático Dourado/Esmeralda abaixo
    const gx = 76;
    const gw = (W - 152 - 22) / 2;
    drawMetricTile(ctx, gx, 616, gw, 154, 'TEMPO', clockStr, 'duração', '#ffffff');
    drawMetricTile(ctx, gx + gw + 22, 616, gw, 154, 'PACE MÉDIO', paceStr, 'min / km', '#fbbf24');
    drawMetricTile(ctx, gx, 792, gw, 154, 'VELOCIDADE / KCAL', `${avgKmhStr} km/h`, `${kcalStr} kcal`, '#34d399');
    drawMetricTile(ctx, gx + gw + 22, 792, gw, 154, 'PASSOS / ELEVAÇÃO', stepsStr, `${cadenceStr} · ${elevStr}`, '#fde68a');

    drawStylizedMapBox(ctx, session, 76, 984, W - 152, 620, {
      accent: '#f59e0b',
      accentLight: '#fef08a',
    });
  } else {
    // SEM MAPA: 6 métricas amplas + resumo completo
    const gx = 76;
    const gw = (W - 152 - 22) / 2;
    drawMetricTile(ctx, gx, 626, gw, 190, 'TEMPO TOTAL', clockStr, 'cronômetro real', '#ffffff');
    drawMetricTile(ctx, gx + gw + 22, 626, gw, 190, 'PACE MÉDIO', paceStr, 'min / km', '#fbbf24');
    drawMetricTile(ctx, gx, 844, gw, 190, 'VELOCIDADE', `${avgKmhStr} km/h`, `pico ${Number(session.maxSpeedKmh || session.avgSpeedKmh || 0).toFixed(1)} km/h`, '#34d399');
    drawMetricTile(ctx, gx + gw + 22, 844, gw, 190, 'CALORIAS', kcalStr, 'kcal estimadas', '#f97316');
    drawMetricTile(ctx, gx, 1062, gw, 190, 'PASSOS & CADÊNCIA', stepsStr, cadenceStr, '#6ee7b7');
    drawMetricTile(ctx, gx + gw + 22, 1062, gw, 190, 'ELEVAÇÃO', elevStr, session.locationLabel || 'Percurso registrado', '#fde68a');

    drawRoundedRect(ctx, 76, 1300, W - 152, 260, 30);
    ctx.fillStyle = 'rgba(245,158,11,0.1)';
    ctx.fill();
    ctx.strokeStyle = 'rgba(245,158,11,0.4)';
    ctx.lineWidth = 2.5;
    ctx.stroke();

    ctx.textAlign = 'center';
    ctx.fillStyle = '#fbbf24';
    ctx.font = '900 32px Inter, system-ui, sans-serif';
    ctx.fillText('RESUMO DE DESEMPENHO', W / 2, 1372);
    ctx.fillStyle = '#f4f4f5';
    ctx.font = '700 28px Inter, system-ui, sans-serif';
    ctx.fillText(`Melhor Pace: ${session.bestPaceLabel || paceStr} /km · ${session.zoneLabel || 'Aeróbico'}`, W / 2, 1438);
    ctx.fillStyle = '#a1a1aa';
    ctx.font = '600 25px Inter, system-ui, sans-serif';
    ctx.fillText(`Patente ${rank.current.name} · Score atualizado (+40 pts)`, W / 2, 1498);
  }

  // Rodapé editorial
  ctx.textAlign = 'center';
  ctx.fillStyle = '#fbbf24';
  ctx.font = '900 34px Inter, system-ui, sans-serif';
  ctx.fillText('⚡ PIFF PAFF GYM', W / 2, 1732);
  ctx.fillStyle = '#a1a1aa';
  ctx.font = '600 24px Inter, system-ui, sans-serif';
  ctx.fillText('Disciplina diária · Treino · Corrida · Evolução', W / 2, 1784);

  return canvas;
}

export async function shareOrDownloadCardioPost(canvas, fileName = 'piff-paff-corrida.png') {
  const blob = await new Promise((resolve) => canvas.toBlob(resolve, 'image/png', 0.96));
  if (!blob) throw new Error('Falha ao gerar imagem PNG');

  if (navigator.canShare) {
    const file = new File([blob], fileName, { type: 'image/png' });
    if (navigator.canShare({ files: [file] })) {
      await navigator.share({
        files: [file],
        title: 'Minha Corrida — Piff Paff Gym',
        text: 'Corrida concluída no Piff Paff Gym ⚡🏃',
      });
      return 'shared';
    }
  }

  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = fileName;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 6000);
  return 'downloaded';
}
