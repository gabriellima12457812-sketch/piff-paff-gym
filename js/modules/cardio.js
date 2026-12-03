/**
 * Piff Paff Gym — Corrida & Caminhada Detalhada + Tela Pronta para Postar no Instagram
 * - Cronômetro real (Date.now), rastreamento GPS com pontos da rota (Haversine + elevação + velocidade),
 *   parciais por KM (splits), cadência, zona de esforço e modo Esteira/Indoor
 * - Ao finalizar (Stop & Salvar): já salva no histórico e abre a tela "Pronto para Postar"
 *   com 3 modelos 9:16 (Neon GPS, Foto & Rota, Atleta Pro) e alternância [Com Mapa] / [Sem Mapa]
 */

import {
  CARDIO_POST_MODELS,
  renderCardioPostCanvas,
  shareOrDownloadCardioPost,
} from './cardio-poster.js';
import { mountCardio3DMap } from './cardio-map3d.js';

let active3DMapCtrl = null;
let showLive3DMap = false;

const CARDIO_MODES = {
  walk: {
    id: 'walk',
    label: 'Andar',
    icon: '🚶',
    met: 3.8,
    defaultKmh: 5.4,
    stepsPerMin: 108,
    desc: 'Caminhada aeróbica leve ou moderada',
  },
  run: {
    id: 'run',
    label: 'Correr',
    icon: '🏃',
    met: 9.2,
    defaultKmh: 9.6,
    stepsPerMin: 162,
    desc: 'Corrida contínua de rua ou esteira',
  },
  interval: {
    id: 'interval',
    label: 'Andar + Correr',
    icon: '⚡',
    met: 7.4,
    defaultKmh: 7.6,
    stepsPerMin: 136,
    desc: 'Alternância metabólica HIIT (caminhada + corrida)',
  },
};

let cardioState = {
  mode: 'run', // 'walk' | 'run' | 'interval'
  useGps: true,
  gpsStatus: 'idle', // 'idle' | 'searching' | 'active' | 'indoor'
  running: false,
  paused: false,
  accumulatedMs: 0,
  startedAtMs: null,
  gpsDistanceKm: 0,
  lastCoords: null,
  lastAltitude: null,
  elevationGainM: 0,
  currentSpeedKmh: 0,
  maxSpeedKmh: 0,
  routePoints: [],
  splits: [],
  nextSplitKm: 1,
  lastSplitMs: 0,
  locationLabel: '',
  watchId: null,
  tickInterval: null,
};

// Estado da tela pós-corrida "Pronto para Postar no Instagram"
let postStudio = {
  sessionId: null,
  model: 'neon', // 'neon' | 'overlay' | 'editorial'
  withMap: true,
  customPhotoUrl: null,
  lastCanvas: null,
};

function escapeHtml(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function haversineKm(lat1, lon1, lat2, lon2) {
  const R = 6371;
  const toRad = (deg) => (deg * Math.PI) / 180;
  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLon / 2) ** 2;
  return 2 * R * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

function getElapsedMs() {
  if (cardioState.running && cardioState.startedAtMs) {
    return cardioState.accumulatedMs + (Date.now() - cardioState.startedAtMs);
  }
  return cardioState.accumulatedMs;
}

function formatClock(ms) {
  const totalSec = Math.max(0, Math.floor(ms / 1000));
  const h = Math.floor(totalSec / 3600);
  const m = Math.floor((totalSec % 3600) / 60);
  const s = totalSec % 60;
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

function formatPace(minPerKm) {
  if (!Number.isFinite(minPerKm) || minPerKm <= 0 || minPerKm >= 40) return '--:--';
  const whole = Math.floor(minPerKm);
  let secs = Math.round((minPerKm % 1) * 60);
  if (secs === 60) return `${whole + 1}:00`;
  return `${whole}:${String(secs).padStart(2, '0')}`;
}

function getEffortZone(speedKmh, mode) {
  if (mode === 'walk' || speedKmh < 6.2) return 'Z2 · Queima de Gordura';
  if (speedKmh < 9.5) return 'Z3 · Aeróbico Moderado';
  if (speedKmh < 12.2) return 'Z4 · Limiar Intenso';
  return 'Z5 · Ritmo Máximo Pro';
}

function downsampleRoute(points, maxPts = 140) {
  if (!Array.isArray(points) || points.length <= maxPts) return points || [];
  const step = (points.length - 1) / (maxPts - 1);
  const out = [];
  for (let i = 0; i < maxPts; i++) {
    const p = points[Math.round(i * step)];
    if (p) out.push({ lat: Number(p.lat.toFixed(6)), lon: Number(p.lon.toFixed(6)) });
  }
  return out;
}

function computeLiveMetrics(weightKg = 75) {
  const ms = getElapsedMs();
  const hours = ms / 3600000;
  const mins = ms / 60000;
  const cfg = CARDIO_MODES[cardioState.mode] || CARDIO_MODES.run;

  const isRealGps = cardioState.gpsStatus === 'active' && cardioState.gpsDistanceKm > 0.01;
  const distanceKm = isRealGps ? cardioState.gpsDistanceKm : hours * cfg.defaultKmh;

  const avgSpeedKmh = hours > 0.001 ? distanceKm / hours : 0;
  const liveSpeedKmh = isRealGps && cardioState.currentSpeedKmh > 0.4 ? cardioState.currentSpeedKmh : avgSpeedKmh;
  const maxSpeedKmh = Math.max(cardioState.maxSpeedKmh || 0, liveSpeedKmh, avgSpeedKmh);

  const paceMinPerKm = distanceKm > 0.02 ? mins / distanceKm : 0;
  const paceLabel = formatPace(paceMinPerKm);
  const bestSplitMin = cardioState.splits.length
    ? Math.min(...cardioState.splits.map((sp) => Number(sp.paceMin) || 99))
    : paceMinPerKm;
  const bestPaceLabel = formatPace(bestSplitMin < 40 ? bestSplitMin : paceMinPerKm);

  const kcal = Math.round(cfg.met * (Number(weightKg) || 75) * hours);
  const steps = Math.round(mins * cfg.stepsPerMin);
  const cadence = mins > 0.05 ? Math.round(steps / mins) : cfg.stepsPerMin;
  const elevationGainM = Math.round(cardioState.elevationGainM || 0);
  const zoneLabel = getEffortZone(liveSpeedKmh || cfg.defaultKmh, cardioState.mode);

  // Registra parcial automática a cada KM completado
  if (cardioState.running && distanceKm >= cardioState.nextSplitKm) {
    const splitMs = Math.max(1000, ms - cardioState.lastSplitMs);
    const splitPaceMin = splitMs / 60000;
    cardioState.splits.push({
      km: cardioState.nextSplitKm,
      timeLabel: formatClock(splitMs),
      paceMin: Number(splitPaceMin.toFixed(2)),
      paceLabel: formatPace(splitPaceMin),
    });
    cardioState.lastSplitMs = ms;
    cardioState.nextSplitKm += 1;
  }

  return {
    ms,
    clock: formatClock(ms),
    distanceKm: Number(distanceKm.toFixed(2)),
    paceLabel,
    bestPaceLabel,
    avgSpeedKmh: Number(avgSpeedKmh.toFixed(1)),
    liveSpeedKmh: Number(liveSpeedKmh.toFixed(1)),
    maxSpeedKmh: Number(maxSpeedKmh.toFixed(1)),
    kcal,
    steps,
    cadence,
    elevationGainM,
    zoneLabel,
  };
}

function buildLiveRouteSvg(points) {
  if (!Array.isArray(points) || points.length < 2) {
    return `
      <div class="cardio-map-placeholder">
        <span>🛰️</span>
        <small>${
          cardioState.running
            ? cardioState.gpsStatus === 'active'
              ? 'Traçando seu percurso no mapa...'
              : 'Modo Esteira / Aguardando sinal GPS para desenhar o trajeto'
            : 'Inicie a corrida para rastrear o mapa da rota em tempo real'
        }</small>
      </div>
    `;
  }

  let minLat = Infinity, maxLat = -Infinity, minLon = Infinity, maxLon = -Infinity;
  for (const p of points) {
    if (p.lat < minLat) minLat = p.lat;
    if (p.lat > maxLat) maxLat = p.lat;
    if (p.lon < minLon) minLon = p.lon;
    if (p.lon > maxLon) maxLon = p.lon;
  }
  const latSpan = Math.max(0.0003, maxLat - minLat);
  const lonSpan = Math.max(0.0003, maxLon - minLon);
  const W = 320;
  const H = 136;
  const pad = 18;
  const scale = Math.min((W - pad * 2) / lonSpan, (H - pad * 2) / latSpan);
  const ox = (W - lonSpan * scale) / 2;
  const oy = (H - latSpan * scale) / 2;

  const coords = points.map((p) => ({
    x: Number((ox + (p.lon - minLon) * scale).toFixed(1)),
    y: Number((oy + (maxLat - p.lat) * scale).toFixed(1)),
  }));
  const poly = coords.map((c) => `${c.x},${c.y}`).join(' ');
  const first = coords[0];
  const last = coords[coords.length - 1];

  return `
    <svg viewBox="0 0 ${W} ${H}" class="cardio-live-map-svg" preserveAspectRatio="xMidYMid meet">
      <defs>
        <filter id="routeGlow" x="-30%" y="-30%" width="160%" height="160%">
          <feGaussianBlur stdDeviation="3.5" result="blur" />
          <feMerge><feMergeNode in="blur"/><feMergeNode in="SourceGraphic"/></feMerge>
        </filter>
      </defs>
      <polyline points="${poly}" fill="none" stroke="#10b981" stroke-width="5" stroke-linecap="round" stroke-linejoin="round" filter="url(#routeGlow)" />
      <polyline points="${poly}" fill="none" stroke="#a7f3d0" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" />
      <circle cx="${first.x}" cy="${first.y}" r="5" fill="#ffffff" stroke="#10b981" stroke-width="2.5" />
      <circle cx="${last.x}" cy="${last.y}" r="6" fill="#10b981" stroke="#fef08a" stroke-width="2.5" />
    </svg>
  `;
}

function stopGpsWatch() {
  if (cardioState.watchId !== null && typeof navigator !== 'undefined' && navigator.geolocation) {
    navigator.geolocation.clearWatch(cardioState.watchId);
  }
  cardioState.watchId = null;
  cardioState.lastCoords = null;
  cardioState.lastAltitude = null;
}

function startGpsWatch() {
  stopGpsWatch();
  if (!cardioState.useGps || typeof navigator === 'undefined' || !navigator.geolocation) {
    cardioState.gpsStatus = 'indoor';
    return;
  }

  cardioState.gpsStatus = 'searching';
  try {
    cardioState.watchId = navigator.geolocation.watchPosition(
      (pos) => {
        const { latitude, longitude, accuracy, altitude, speed } = pos.coords;
        if (accuracy && accuracy > 50) return;
        cardioState.gpsStatus = 'active';

        if (typeof speed === 'number' && Number.isFinite(speed) && speed >= 0) {
          const kmh = speed * 3.6;
          if (kmh < 42) {
            cardioState.currentSpeedKmh = kmh;
            if (kmh > cardioState.maxSpeedKmh) cardioState.maxSpeedKmh = kmh;
          }
        }

        if (cardioState.running) {
          if (typeof altitude === 'number' && Number.isFinite(altitude)) {
            if (cardioState.lastAltitude !== null) {
              const deltaAlt = altitude - cardioState.lastAltitude;
              if (deltaAlt > 0.8 && deltaAlt < 18) {
                cardioState.elevationGainM += deltaAlt;
              }
            }
            cardioState.lastAltitude = altitude;
          }

          if (cardioState.lastCoords) {
            const stepKm = haversineKm(
              cardioState.lastCoords.lat,
              cardioState.lastCoords.lon,
              latitude,
              longitude
            );
            if (stepKm >= 0.003 && stepKm <= 0.14) {
              cardioState.gpsDistanceKm += stepKm;
              cardioState.routePoints.push({
                lat: latitude,
                lon: longitude,
                ts: Date.now(),
              });
            }
          } else {
            cardioState.routePoints.push({
              lat: latitude,
              lon: longitude,
              ts: Date.now(),
            });
          }
        }
        cardioState.lastCoords = { lat: latitude, lon: longitude };
      },
      () => {
        cardioState.gpsStatus = 'indoor';
      },
      { enableHighAccuracy: true, maximumAge: 2500, timeout: 10000 }
    );
  } catch {
    cardioState.gpsStatus = 'indoor';
  }
}

function stopTickInterval() {
  if (cardioState.tickInterval) {
    clearInterval(cardioState.tickInterval);
    cardioState.tickInterval = null;
  }
}

export function resetCardioRuntime() {
  stopTickInterval();
  stopGpsWatch();
  cardioState.running = false;
  cardioState.paused = false;
  cardioState.accumulatedMs = 0;
  cardioState.startedAtMs = null;
  cardioState.gpsDistanceKm = 0;
  cardioState.elevationGainM = 0;
  cardioState.currentSpeedKmh = 0;
  cardioState.maxSpeedKmh = 0;
  cardioState.routePoints = [];
  cardioState.splits = [];
  cardioState.nextSplitKm = 1;
  cardioState.lastSplitMs = 0;
  cardioState.gpsStatus = 'idle';
  postStudio.sessionId = null;
  postStudio.customPhotoUrl = null;
}

export function isCardioRunning() {
  return cardioState.running || cardioState.paused;
}

export function getCardioQuickSummary() {
  if (!cardioState.running && !cardioState.paused) return null;
  const cfg = CARDIO_MODES[cardioState.mode] || CARDIO_MODES.run;
  return `${cfg.icon} ${cfg.label} · ${formatClock(getElapsedMs())}`;
}

function updateLiveCardioDom(weightKg) {
  const m = computeLiveMetrics(weightKg);
  const setTxt = (id, val) => {
    const el = document.getElementById(id);
    if (el) el.textContent = val;
  };

  setTxt('cardio-clock-val', m.clock);
  setTxt('cardio-dist-val', m.distanceKm.toFixed(2));
  setTxt('cardio-pace-val', m.paceLabel);
  setTxt('cardio-speed-val', m.liveSpeedKmh.toFixed(1));
  setTxt('cardio-kcal-val', String(m.kcal));
  setTxt('cardio-steps-val', m.steps.toLocaleString('pt-BR'));
  setTxt('cardio-elev-val', `+${m.elevationGainM}m`);
  setTxt('cardio-zone-pill', m.zoneLabel);
  setTxt('cardio-cadence-val', `${m.cadence} ppm`);
  setTxt('cardio-pts-count', `${cardioState.routePoints.length} pts GPS`);

  const gpsEl = document.getElementById('cardio-gps-pill');
  if (gpsEl) {
    gpsEl.textContent =
      cardioState.gpsStatus === 'active'
        ? '🛰️ GPS Ativo'
        : cardioState.gpsStatus === 'searching'
          ? '🛰️ Buscando GPS...'
          : '🏃 Modo Esteira / Estimado';
  }

  const mapWrap = document.getElementById('cardio-live-map-box');
  if (mapWrap && cardioState.routePoints.length >= 2) {
    mapWrap.innerHTML = buildLiveRouteSvg(cardioState.routePoints);
  }
}

function createSampleSession() {
  return {
    id: `cardio_demo_${Date.now()}`,
    mode: 'run',
    date: new Date().toISOString(),
    durationSec: 1712,
    durationLabel: '00:28:32',
    distanceKm: 5.24,
    paceLabel: '5:26',
    bestPaceLabel: '5:08',
    avgSpeedKmh: 11.0,
    maxSpeedKmh: 13.4,
    kcal: 418,
    steps: 4620,
    cadence: 164,
    elevationGainM: 42,
    zoneLabel: 'Z3 · Aeróbico Moderado',
    locationLabel: 'Beira-Mar · Corrida Matinal',
    routePoints: [
      { lat: -27.5945, lon: -48.5480 },
      { lat: -27.5916, lon: -48.5455 },
      { lat: -27.5882, lon: -48.5442 },
      { lat: -27.5852, lon: -48.5456 },
      { lat: -27.5831, lon: -48.5491 },
      { lat: -27.5844, lon: -48.5534 },
      { lat: -27.5880, lon: -48.5549 },
      { lat: -27.5918, lon: -48.5528 },
      { lat: -27.5941, lon: -48.5496 },
      { lat: -27.5945, lon: -48.5480 },
    ],
    splits: [
      { km: 1, timeLabel: '00:05:32', paceMin: 5.53, paceLabel: '5:32' },
      { km: 2, timeLabel: '00:05:24', paceMin: 5.4, paceLabel: '5:24' },
      { km: 3, timeLabel: '00:05:19', paceMin: 5.31, paceLabel: '5:19' },
      { km: 4, timeLabel: '00:05:08', paceMin: 5.13, paceLabel: '5:08' },
      { km: 5, timeLabel: '00:05:28', paceMin: 5.46, paceLabel: '5:28' },
    ],
    savedPostModel: 'neon',
    savedWithMap: true,
  };
}

/* ============================================================================
   TELA PÓS-CORRIDA: PRONTO PARA POSTAR NO INSTAGRAM (3 MODELOS · COM/SEM MAPA)
   ============================================================================ */
function renderCardioPostStudio(container, ctx, session, onBack) {
  const mCfg = CARDIO_MODES[session.mode] || CARDIO_MODES.run;
  const splits = Array.isArray(session.splits) ? session.splits : [];

  container.innerHTML = `
    <div class="screen-enter">
      <div class="subscreen-topbar">
        <button class="back-btn" id="btn-studio-back">← Corrida</button>
        <span class="subscreen-title">📸 Post Pronto (Insta)</span>
        <span class="pill pill-emerald pill-xs">9:16 HD</span>
      </div>

      <!-- Resumo Detalhado da Sessão Salva -->
      <section class="card mb-14">
        <div class="card-header-flex mb-8">
          <div>
            <div class="mini-eyebrow text-emerald">✓ SALVO NO HISTÓRICO · ${mCfg.icon} ${mCfg.label.toUpperCase()}</div>
            <h3 class="card-title">${Number(session.distanceKm || 0).toFixed(2)} km em ${escapeHtml(session.durationLabel || '00:00:00')}</h3>
          </div>
          <span class="pill pill-gold pill-xs">+40 pts</span>
        </div>

        <div class="cardio-detail-grid">
          <div class="cardio-detail-pill"><span>PACE MÉDIO</span><strong>${escapeHtml(session.paceLabel || '--:--')}</strong></div>
          <div class="cardio-detail-pill"><span>VEL. MÉDIA</span><strong>${Number(session.avgSpeedKmh || 0).toFixed(1)} km/h</strong></div>
          <div class="cardio-detail-pill"><span>CALORIAS</span><strong>${session.kcal || 0} kcal</strong></div>
          <div class="cardio-detail-pill"><span>PASSOS</span><strong>${Number(session.steps || 0).toLocaleString('pt-BR')}</strong></div>
          <div class="cardio-detail-pill"><span>ELEVAÇÃO</span><strong>+${Math.round(Number(session.elevationGainM || 0))}m</strong></div>
          <div class="cardio-detail-pill"><span>CADÊNCIA</span><strong>${Math.round(Number(session.cadence || 0))} ppm</strong></div>
        </div>

        ${
          splits.length > 0
            ? `
              <div class="cardio-splits-strip mt-10">
                ${splits
                  .slice(0, 6)
                  .map((sp) => `<span class="split-chip">KM ${sp.km}: <strong>${escapeHtml(sp.paceLabel)}</strong></span>`)
                  .join('')}
              </div>
            `
            : ''
        }
      </section>

      <!-- Controles do Post: 3 Modelos + Com/Sem Mapa + Local + Foto -->
      <section class="card mb-16">
        <div class="mini-eyebrow mb-8">1. ESCOLHA O MODELO DO POST (3 MODELOS)</div>
        <div class="pill-choice-row mb-12">
          ${CARDIO_POST_MODELS.map(
            (mod) => `
              <button
                type="button"
                class="choice-chip ${postStudio.model === mod.id ? 'active' : ''}"
                data-post-model="${mod.id}"
              >${mod.label}</button>
            `
          ).join('')}
        </div>

        <div class="mini-eyebrow mb-8">2. MAPA DO TRAJETO NO POST</div>
        <div class="segmented-control full-seg mb-12">
          <button type="button" class="seg-btn ${postStudio.withMap ? 'active' : ''}" data-post-map="1">🗺️ Com Mapa</button>
          <button type="button" class="seg-btn ${!postStudio.withMap ? 'active' : ''}" data-post-map="0">✨ Sem Mapa</button>
        </div>

        <div class="form-field mb-12">
          <label>Local / Nome do Percurso (aparece no post)</label>
          <div class="cardio-loc-row">
            <input
              type="text"
              id="studio-location-input"
              value="${escapeHtml(session.locationLabel || '')}"
              placeholder="Ex: Beira-Mar, Parque, Corrida Matinal..."
            />
            <button type="button" class="btn btn-sm btn-ghost" id="btn-apply-loc">Aplicar</button>
          </div>
        </div>

        ${
          postStudio.model === 'overlay'
            ? `
              <input type="file" id="studio-photo-input" accept="image/*" class="hidden" />
              <div class="mb-12">
                <button type="button" class="btn btn-ghost btn-full btn-sm" id="btn-studio-photo">
                  ${postStudio.customPhotoUrl ? '📷 Trocar Minha Foto de Fundo' : '📷 Adicionar Minha Foto de Fundo (Opcional)'}
                </button>
              </div>
            `
            : ''
        }

        <!-- Prévia em Alta Definição do Post 9:16 -->
        <div class="cardio-post-preview-wrap mb-14" id="cardio-post-preview">
          <div class="cardio-post-loading">Gerando prévia 9:16 HD...</div>
        </div>

        <div class="stack-10">
          <button type="button" class="btn btn-emerald btn-lg btn-full" id="btn-studio-share">
            📲 Postar / Salvar na Galeria (Instagram)
          </button>
          <button type="button" class="btn btn-ghost btn-full" id="btn-studio-save-pref">
            💾 Salvar Este Modelo no Histórico
          </button>
        </div>
      </section>

      <!-- Mapa 3D Interativo Estilo Google Earth da Rota -->
      <section class="card mb-16">
        <div class="card-header-flex mb-8">
          <div>
            <div class="mini-eyebrow text-emerald">SATÉLITE 3D · ESTILO GOOGLE EARTH</div>
            <h3 class="card-title">Explorar Trajeto em 3D</h3>
          </div>
          <button type="button" class="pill-btn-mini" id="btn-studio-snap-3d">📸 Usar 3D no Post</button>
        </div>
        <div id="studio-map3d-mount"></div>
      </section>
    </div>
  `;

  if (active3DMapCtrl) {
    active3DMapCtrl.destroy();
    active3DMapCtrl = null;
  }
  const studioMapMount = container.querySelector('#studio-map3d-mount');
  if (studioMapMount) {
    mountCardio3DMap(studioMapMount, session.routePoints, { heightPx: 290 }).then((ctrl) => {
      active3DMapCtrl = ctrl;
    });
  }

  const paintPreview = async () => {
    const wrap = container.querySelector('#cardio-post-preview');
    if (!wrap) return;
    try {
      const canvas = await renderCardioPostCanvas({
        session,
        user: ctx.user,
        gamification: ctx.data.gamification,
        model: postStudio.model,
        withMap: postStudio.withMap,
        customPhotoUrl: postStudio.customPhotoUrl,
      });
      postStudio.lastCanvas = canvas;
      const previewUrl = canvas.toDataURL('image/jpeg', 0.86);
      wrap.innerHTML = `<img src="${previewUrl}" alt="Prévia do Post de Corrida" class="cardio-post-preview-img" />`;
    } catch {
      wrap.innerHTML = `<div class="cardio-post-loading">Não foi possível gerar a prévia.</div>`;
    }
  };

  paintPreview();

  container.querySelector('#btn-studio-snap-3d')?.addEventListener('click', () => {
    const snap = active3DMapCtrl?.getSnapshotDataUrl();
    if (!snap) {
      ctx.toast('Aguarde o mapa 3D carregar completamente para capturar.', 'info');
      return;
    }
    postStudio.model = 'overlay';
    postStudio.customPhotoUrl = snap;
    session.savedPostModel = 'overlay';
    ctx.saveData();
    ctx.toast('🌍 Captura do Mapa 3D aplicada no seu Post!', 'success');
    renderCardioPostStudio(container, ctx, session, onBack);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });

  container.querySelector('#btn-studio-back')?.addEventListener('click', () => {
    if (active3DMapCtrl) {
      active3DMapCtrl.destroy();
      active3DMapCtrl = null;
    }
    postStudio.sessionId = null;
    postStudio.customPhotoUrl = null;
    renderCardioScreen(container, ctx, onBack);
  });

  container.querySelectorAll('[data-post-model]').forEach((btn) => {
    btn.addEventListener('click', () => {
      postStudio.model = btn.dataset.postModel;
      session.savedPostModel = postStudio.model;
      ctx.saveData();
      renderCardioPostStudio(container, ctx, session, onBack);
    });
  });

  container.querySelectorAll('[data-post-map]').forEach((btn) => {
    btn.addEventListener('click', () => {
      postStudio.withMap = btn.dataset.postMap === '1';
      session.savedWithMap = postStudio.withMap;
      ctx.saveData();
      renderCardioPostStudio(container, ctx, session, onBack);
    });
  });

  container.querySelector('#btn-apply-loc')?.addEventListener('click', () => {
    const inp = container.querySelector('#studio-location-input');
    session.locationLabel = String(inp?.value || '').trim();
    ctx.saveData();
    paintPreview();
    ctx.toast('Local atualizado no post! 📍', 'success');
  });

  const photoInput = container.querySelector('#studio-photo-input');
  container.querySelector('#btn-studio-photo')?.addEventListener('click', () => photoInput?.click());
  photoInput?.addEventListener('change', (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      postStudio.customPhotoUrl = reader.result;
      renderCardioPostStudio(container, ctx, session, onBack);
    };
    reader.readAsDataURL(file);
  });

  container.querySelector('#btn-studio-save-pref')?.addEventListener('click', () => {
    const inp = container.querySelector('#studio-location-input');
    if (inp) session.locationLabel = String(inp.value || '').trim();
    session.savedPostModel = postStudio.model;
    session.savedWithMap = postStudio.withMap;
    ctx.saveData();
    ctx.toast('Modelo de post salvo nesta corrida! 💾', 'success');
  });

  container.querySelector('#btn-studio-share')?.addEventListener('click', async () => {
    const btn = container.querySelector('#btn-studio-share');
    if (btn) {
      btn.disabled = true;
      btn.textContent = '⏳ Preparando imagem 1080×1920...';
    }
    try {
      const canvas =
        postStudio.lastCanvas ||
        (await renderCardioPostCanvas({
          session,
          user: ctx.user,
          gamification: ctx.data.gamification,
          model: postStudio.model,
          withMap: postStudio.withMap,
          customPhotoUrl: postStudio.customPhotoUrl,
        }));
      const fname = `piff-paff-corrida-${postStudio.model}-${postStudio.withMap ? 'mapa' : 'clean'}.png`;
      const res = await shareOrDownloadCardioPost(canvas, fname);
      if (res === 'shared') {
        ctx.toast('Pronto! Escolha Instagram ou "Salvar Imagem" para guardar na galeria! 📸', 'success');
      } else {
        ctx.toast('Imagem 9:16 baixada com sucesso! 📸', 'success');
      }
    } catch (err) {
      if (err?.name !== 'AbortError') {
        ctx.toast('Não foi possível exportar a imagem.', 'error');
      }
    } finally {
      if (btn) {
        btn.disabled = false;
        btn.textContent = '📲 Postar / Salvar na Galeria (Instagram)';
      }
    }
  });
}

/* ============================================================================
   TELA PRINCIPAL: CORRIDA & CAMINHADA DETALHADA + HISTÓRICO
   ============================================================================ */
export function renderCardioScreen(container, ctx, onBack) {
  if (!Array.isArray(ctx.data.cardioSessions)) {
    ctx.data.cardioSessions = [];
  }

  // Se uma sessão estiver aberta no Estúdio de Post Pós-Corrida, renderiza ela
  if (postStudio.sessionId) {
    const target = ctx.data.cardioSessions.find((s) => s.id === postStudio.sessionId);
    if (target) {
      renderCardioPostStudio(container, ctx, target, onBack);
      return;
    }
    postStudio.sessionId = null;
  }

  const weightKg = Number(ctx.data.bodyProfile?.weightKg || ctx.user.weightKg) || 75;
  const cfg = CARDIO_MODES[cardioState.mode] || CARDIO_MODES.run;
  const m = computeLiveMetrics(weightKg);
  const history = [...ctx.data.cardioSessions].reverse();
  const totalKmAll = ctx.data.cardioSessions.reduce((acc, s) => acc + (Number(s.distanceKm) || 0), 0);

  container.innerHTML = `
    <div class="screen-enter">
      <div class="subscreen-topbar">
        <button class="back-btn" id="btn-back-cardio-home">← Treino</button>
        <span class="subscreen-title">Corrida & Caminhada</span>
        <span class="pill pill-emerald pill-xs">${totalKmAll.toFixed(1)} km</span>
      </div>

      <!-- Seletor Rápido: Andar | Correr | Andar + Correr -->
      <div class="pill-choice-row mb-14">
        ${Object.values(CARDIO_MODES)
          .map(
            (mode) => `
          <button
            class="choice-chip ${cardioState.mode === mode.id ? 'active' : ''}"
            data-cardio-mode="${mode.id}"
            ${cardioState.running ? 'disabled' : ''}
          >
            ${mode.icon} ${mode.label}
          </button>
        `
          )
          .join('')}
      </div>

      <!-- Painel Principal Detalhado + Mapa ao Vivo -->
      <section class="card cardio-hero-card ${cardioState.running ? 'cardio-active' : ''} mb-16">
        <div class="cardio-top-row">
          <span class="mini-eyebrow text-emerald">${cfg.icon} ${cfg.label.toUpperCase()}</span>
          <button class="pill pill-neutral pill-xs cardio-gps-toggle" id="cardio-gps-pill" type="button">
            ${
              cardioState.gpsStatus === 'active'
                ? '🛰️ GPS Ativo'
                : cardioState.gpsStatus === 'searching'
                  ? '🛰️ Buscando GPS...'
                  : cardioState.useGps
                    ? '🛰️ GPS Pronto'
                    : '🏃 Modo Esteira'
            }
          </button>
        </div>

        <div class="cardio-clock-display" id="cardio-clock-val">${m.clock}</div>

        <div class="cardio-zone-row">
          <span class="pill pill-emerald pill-xs" id="cardio-zone-pill">${escapeHtml(m.zoneLabel)}</span>
          <span class="cardio-sub-pill" id="cardio-cadence-val">${m.cadence} ppm</span>
          <span class="cardio-sub-pill" id="cardio-pts-count">${cardioState.routePoints.length} pts GPS</span>
        </div>

        <!-- Mapa da Rota em Tempo Real (2D GPS ou 3D Satélite Google Earth) -->
        <div class="card-header-flex mt-12 mb-6">
          <span class="mini-eyebrow">MAPA DO PERCURSO</span>
          <button type="button" class="pill-btn-mini ${showLive3DMap ? 'active' : ''}" id="btn-toggle-live-3d">
            ${showLive3DMap ? '🛰️ Ver Traçado 2D' : '🌍 Abrir Mapa 3D (Earth)'}
          </button>
        </div>
        ${
          showLive3DMap
            ? `<div id="cardio-live-3d-mount" class="mb-10"></div>`
            : `
              <div class="cardio-live-map-card" id="cardio-live-map-box">
                ${buildLiveRouteSvg(cardioState.routePoints)}
              </div>
            `
        }

        <!-- 6 Métricas Detalhadas ao Vivo -->
        <div class="cardio-metrics-grid-6 mt-12">
          <div class="cardio-metric-box">
            <strong id="cardio-dist-val">${m.distanceKm.toFixed(2)}</strong>
            <span>km</span>
          </div>
          <div class="cardio-metric-box">
            <strong id="cardio-pace-val">${m.paceLabel}</strong>
            <span>min/km</span>
          </div>
          <div class="cardio-metric-box">
            <strong id="cardio-speed-val">${m.liveSpeedKmh.toFixed(1)}</strong>
            <span>km/h</span>
          </div>
          <div class="cardio-metric-box">
            <strong id="cardio-kcal-val">${m.kcal}</strong>
            <span>kcal</span>
          </div>
          <div class="cardio-metric-box">
            <strong id="cardio-steps-val">${m.steps.toLocaleString('pt-BR')}</strong>
            <span>passos</span>
          </div>
          <div class="cardio-metric-box">
            <strong id="cardio-elev-val">+${m.elevationGainM}m</strong>
            <span>elevação</span>
          </div>
        </div>

        <!-- Nome / Local opcional do trajeto -->
        <div class="form-field mt-12">
          <input
            type="text"
            id="cardio-live-location"
            placeholder="📍 Local do treino (opcional, ex: Beira-Mar, Parque...)"
            value="${escapeHtml(cardioState.locationLabel || '')}"
          />
        </div>

        ${
          cardioState.splits.length > 0
            ? `
              <div class="cardio-splits-strip mt-10">
                ${cardioState.splits
                  .map((sp) => `<span class="split-chip">KM ${sp.km}: <strong>${escapeHtml(sp.paceLabel)}</strong></span>`)
                  .join('')}
              </div>
            `
            : ''
        }

        <!-- Botões Iniciar / Pausar / Split / Stop & Gerar Post -->
        <div class="cardio-controls-row mt-14">
          ${
            !cardioState.running && !cardioState.paused
              ? `
                <button class="btn btn-emerald btn-lg btn-full" id="btn-cardio-start">
                  ▶ Iniciar ${cfg.label}
                </button>
              `
              : cardioState.running
                ? `
                  <button class="btn btn-ghost btn-lg" id="btn-cardio-pause">⏸ Pausar</button>
                  <button class="btn btn-ghost btn-sm" id="btn-cardio-split" title="Marcar Parcial">🏁 Volta</button>
                  <button class="btn btn-danger-solid btn-lg" id="btn-cardio-stop">⏹ Finalizar & Post</button>
                `
                : `
                  <button class="btn btn-emerald btn-lg" id="btn-cardio-resume">▶ Retomar</button>
                  <button class="btn btn-danger-solid btn-lg" id="btn-cardio-stop">⏹ Finalizar & Post</button>
                  <button class="btn btn-ghost btn-sm" id="btn-cardio-reset" title="Descartar">↺</button>
                `
          }
        </div>
      </section>

      <!-- Histórico de Corridas & Caminhadas com Acesso Direto ao Post -->
      <div class="card-header-flex mb-8">
        <div class="mini-eyebrow">HISTÓRICO & POSTS SALVOS (${history.length})</div>
        <button type="button" class="pill-btn-mini" id="btn-cardio-demo-post">📸 Testar 3 Modelos de Post</button>
      </div>

      ${
        history.length === 0
          ? `<div class="card empty-state-card">Nenhuma sessão salva ainda. Inicie uma corrida/caminhada ou toque em <strong>📸 Testar 3 Modelos de Post</strong> acima para ver a tela pronta do Instagram com mapa e sem mapa!</div>`
          : `
            <div class="stack-10">
              ${history
                .slice(0, 15)
                .map((s) => {
                  const mCfg = CARDIO_MODES[s.mode] || CARDIO_MODES.run;
                  const dt = new Date(s.date).toLocaleDateString('pt-BR', { day: '2-digit', month: 'short' });
                  return `
                    <div class="card cardio-history-row">
                      <div class="cardio-hist-left">
                        <span class="cardio-hist-icon">${mCfg.icon}</span>
                        <div>
                          <strong>${mCfg.label} · ${Number(s.distanceKm).toFixed(2)} km${s.locationLabel ? ` · ${escapeHtml(s.locationLabel)}` : ''}</strong>
                          <span>${dt} · ${escapeHtml(s.durationLabel)} · Pace ${escapeHtml(s.paceLabel)} · ${s.kcal} kcal${s.elevationGainM ? ` · +${s.elevationGainM}m` : ''}</span>
                        </div>
                      </div>
                      <div class="cardio-hist-actions">
                        <button type="button" class="cardio-post-mini-btn" data-open-post="${s.id}" title="Abrir post pronto para Instagram">📸 Post</button>
                        <button type="button" class="icon-mini-del" data-del-cardio="${s.id}" title="Excluir">×</button>
                      </div>
                    </div>
                  `;
                })
                .join('')}
            </div>
          `
      }
    </div>
  `;

  if (active3DMapCtrl) {
    active3DMapCtrl.destroy();
    active3DMapCtrl = null;
  }
  if (showLive3DMap) {
    const live3dMount = container.querySelector('#cardio-live-3d-mount');
    if (live3dMount) {
      mountCardio3DMap(live3dMount, cardioState.routePoints, { heightPx: 270 }).then((ctrl) => {
        active3DMapCtrl = ctrl;
      });
    }
  }

  if (cardioState.running && !cardioState.tickInterval) {
    cardioState.tickInterval = setInterval(() => updateLiveCardioDom(weightKg), 500);
  }

  container.querySelector('#btn-toggle-live-3d')?.addEventListener('click', () => {
    showLive3DMap = !showLive3DMap;
    renderCardioScreen(container, ctx, onBack);
  });

  container.querySelector('#btn-back-cardio-home')?.addEventListener('click', () => {
    if (active3DMapCtrl) {
      active3DMapCtrl.destroy();
      active3DMapCtrl = null;
    }
    if (typeof onBack === 'function') onBack();
  });

  container.querySelector('#cardio-live-location')?.addEventListener('input', (e) => {
    cardioState.locationLabel = e.target.value;
  });

  container.querySelectorAll('[data-cardio-mode]').forEach((btn) => {
    btn.addEventListener('click', () => {
      if (cardioState.running) return;
      cardioState.mode = btn.dataset.cardioMode;
      renderCardioScreen(container, ctx, onBack);
    });
  });

  container.querySelector('#cardio-gps-pill')?.addEventListener('click', () => {
    cardioState.useGps = !cardioState.useGps;
    if (!cardioState.useGps) {
      stopGpsWatch();
      cardioState.gpsStatus = 'indoor';
    } else if (cardioState.running) {
      startGpsWatch();
    } else {
      cardioState.gpsStatus = 'idle';
    }
    renderCardioScreen(container, ctx, onBack);
  });

  container.querySelector('#btn-cardio-start')?.addEventListener('click', () => {
    cardioState.running = true;
    cardioState.paused = false;
    cardioState.accumulatedMs = 0;
    cardioState.startedAtMs = Date.now();
    cardioState.gpsDistanceKm = 0;
    cardioState.elevationGainM = 0;
    cardioState.currentSpeedKmh = 0;
    cardioState.maxSpeedKmh = 0;
    cardioState.routePoints = [];
    cardioState.splits = [];
    cardioState.nextSplitKm = 1;
    cardioState.lastSplitMs = 0;
    startGpsWatch();
    stopTickInterval();
    cardioState.tickInterval = setInterval(() => updateLiveCardioDom(weightKg), 500);
    renderCardioScreen(container, ctx, onBack);
  });

  container.querySelector('#btn-cardio-pause')?.addEventListener('click', () => {
    if (!cardioState.running) return;
    cardioState.accumulatedMs = getElapsedMs();
    cardioState.startedAtMs = null;
    cardioState.running = false;
    cardioState.paused = true;
    stopTickInterval();
    renderCardioScreen(container, ctx, onBack);
  });

  container.querySelector('#btn-cardio-split')?.addEventListener('click', () => {
    const msNow = getElapsedMs();
    const splitMs = Math.max(1000, msNow - cardioState.lastSplitMs);
    const lapNum = cardioState.splits.length + 1;
    cardioState.splits.push({
      km: lapNum,
      timeLabel: formatClock(splitMs),
      paceMin: Number((splitMs / 60000).toFixed(2)),
      paceLabel: formatClock(splitMs).replace(/^00:/, ''),
    });
    cardioState.lastSplitMs = msNow;
    ctx.toast(`🏁 Volta ${lapNum} marcada (${formatClock(splitMs).replace(/^00:/, '')})!`, 'success');
    renderCardioScreen(container, ctx, onBack);
  });

  container.querySelector('#btn-cardio-resume')?.addEventListener('click', () => {
    cardioState.running = true;
    cardioState.paused = false;
    cardioState.startedAtMs = Date.now();
    if (cardioState.useGps && cardioState.watchId === null) startGpsWatch();
    stopTickInterval();
    cardioState.tickInterval = setInterval(() => updateLiveCardioDom(weightKg), 500);
    renderCardioScreen(container, ctx, onBack);
  });

  container.querySelector('#btn-cardio-reset')?.addEventListener('click', () => {
    resetCardioRuntime();
    renderCardioScreen(container, ctx, onBack);
  });

  container.querySelector('#btn-cardio-stop')?.addEventListener('click', () => {
    const finalMetrics = computeLiveMetrics(weightKg);
    const savedMode = cardioState.mode;
    const savedRoute = downsampleRoute(cardioState.routePoints, 140);
    const savedSplits = [...cardioState.splits];
    const savedLocation = String(cardioState.locationLabel || '').trim();
    const minSec = Math.floor(finalMetrics.ms / 1000);

    resetCardioRuntime();

    if (minSec < 5) {
      ctx.toast('Sessão muito curta (menos de 5s) descartada.', 'info');
      renderCardioScreen(container, ctx, onBack);
      return;
    }

    const newSession = {
      id: `cardio_${Date.now()}`,
      mode: savedMode,
      date: new Date().toISOString(),
      durationSec: minSec,
      durationLabel: finalMetrics.clock,
      distanceKm: finalMetrics.distanceKm,
      paceLabel: finalMetrics.paceLabel,
      bestPaceLabel: finalMetrics.bestPaceLabel,
      avgSpeedKmh: finalMetrics.avgSpeedKmh,
      maxSpeedKmh: finalMetrics.maxSpeedKmh,
      kcal: finalMetrics.kcal,
      steps: finalMetrics.steps,
      cadence: finalMetrics.cadence,
      elevationGainM: finalMetrics.elevationGainM,
      zoneLabel: finalMetrics.zoneLabel,
      locationLabel: savedLocation,
      routePoints: savedRoute,
      splits: savedSplits,
      savedPostModel: 'neon',
      savedWithMap: savedRoute.length >= 2 || true,
    };

    ctx.data.cardioSessions.push(newSession);

    if (ctx.data.gamification) {
      ctx.data.gamification.score = (ctx.data.gamification.score || 0) + 40;
    }
    ctx.saveData();
    ctx.refreshHeader();
    ctx.toast(`Corrida salva! ${finalMetrics.distanceKm.toFixed(2)} km · Post pronto! 📸`, 'success');

    // Abre automaticamente a tela pronta para postar com os 3 modelos e opção Com/Sem Mapa
    postStudio.sessionId = newSession.id;
    postStudio.model = newSession.savedPostModel || 'neon';
    postStudio.withMap = newSession.savedWithMap !== false;
    postStudio.customPhotoUrl = null;
    renderCardioScreen(container, ctx, onBack);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });

  container.querySelector('#btn-cardio-demo-post')?.addEventListener('click', () => {
    const demo = createSampleSession();
    ctx.data.cardioSessions.push(demo);
    ctx.saveData();
    postStudio.sessionId = demo.id;
    postStudio.model = 'neon';
    postStudio.withMap = true;
    postStudio.customPhotoUrl = null;
    ctx.toast('Corrida exemplo (5,24 km) salva — teste os 3 modelos de post! 📸', 'success');
    renderCardioScreen(container, ctx, onBack);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });

  container.querySelectorAll('[data-open-post]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const id = btn.dataset.openPost;
      const target = (ctx.data.cardioSessions || []).find((s) => s.id === id);
      if (!target) return;
      postStudio.sessionId = target.id;
      postStudio.model = target.savedPostModel || 'neon';
      postStudio.withMap = target.savedWithMap !== false;
      postStudio.customPhotoUrl = null;
      renderCardioScreen(container, ctx, onBack);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  });

  container.querySelectorAll('[data-del-cardio]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const id = btn.dataset.delCardio;
      ctx.data.cardioSessions = (ctx.data.cardioSessions || []).filter((s) => s.id !== id);
      ctx.saveData();
      renderCardioScreen(container, ctx, onBack);
    });
  });
}
