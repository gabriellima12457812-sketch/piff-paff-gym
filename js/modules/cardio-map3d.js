/**
 * Piff Paff Gym — Mapa 3D Satélite Estilo Google Earth (MapLibre GL + Esri World Imagery)
 * - Sem necessidade de chave de API
 * - Câmera inclinada 3D (pitch 60°), rotação 360°, zoom e botão "Sobrevoar Rota" (flyover)
 * - Alternância entre Satélite Real (Google Earth) e Híbrido com rótulos de ruas/bairros
 */

const MAPLIBRE_CSS = 'https://unpkg.com/maplibre-gl@4.7.1/dist/maplibre-gl.css';
const MAPLIBRE_JS = 'https://unpkg.com/maplibre-gl@4.7.1/dist/maplibre-gl.js';

let loaderPromise = null;

function ensureMapLibreLoaded() {
  if (typeof window !== 'undefined' && window.maplibregl) {
    return Promise.resolve(window.maplibregl);
  }
  if (loaderPromise) return loaderPromise;

  loaderPromise = new Promise((resolve, reject) => {
    if (!document.querySelector('link[data-ppg-maplibre]')) {
      const link = document.createElement('link');
      link.rel = 'stylesheet';
      link.href = MAPLIBRE_CSS;
      link.setAttribute('data-ppg-maplibre', '1');
      document.head.appendChild(link);
    }

    const script = document.createElement('script');
    script.src = MAPLIBRE_JS;
    script.async = true;
    script.onload = () => {
      if (window.maplibregl) resolve(window.maplibregl);
      else reject(new Error('MapLibre não disponível'));
    };
    script.onerror = () => reject(new Error('Sem conexão para carregar Mapa 3D'));
    document.head.appendChild(script);
  });

  return loaderPromise;
}

const DEFAULT_DEMO_COORDS = [
  [-48.5480, -27.5945],
  [-48.5455, -27.5916],
  [-48.5442, -27.5882],
  [-48.5456, -27.5852],
  [-48.5491, -27.5831],
  [-48.5534, -27.5844],
  [-48.5549, -27.5880],
  [-48.5528, -27.5918],
  [-48.5496, -27.5941],
  [-48.5480, -27.5945],
];

function toLonLatPairs(routePoints) {
  if (Array.isArray(routePoints) && routePoints.length >= 2) {
    return routePoints.map((p) => [Number(p.lon), Number(p.lat)]);
  }
  return DEFAULT_DEMO_COORDS;
}

function buildMapStyle(satellite = true) {
  if (satellite) {
    return {
      version: 8,
      sources: {
        esri_sat: {
          type: 'raster',
          tiles: [
            'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}',
          ],
          tileSize: 256,
          attribution: 'Esri Satellite',
        },
        esri_labels: {
          type: 'raster',
          tiles: [
            'https://services.arcgisonline.com/ArcGIS/rest/services/Reference/World_Boundaries_and_Places/MapServer/tile/{z}/{y}/{x}',
          ],
          tileSize: 256,
        },
      },
      layers: [
        { id: 'sat-base', type: 'raster', source: 'esri_sat', minzoom: 0, maxzoom: 19 },
        { id: 'sat-labels', type: 'raster', source: 'esri_labels', minzoom: 0, maxzoom: 19, paint: { 'raster-opacity': 0.85 } },
      ],
    };
  }

  return {
    version: 8,
    sources: {
      carto_dark: {
        type: 'raster',
        tiles: [
          'https://a.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}.png',
        ],
        tileSize: 256,
      },
    },
    layers: [
      { id: 'dark-base', type: 'raster', source: 'carto_dark', minzoom: 0, maxzoom: 19 },
    ],
  };
}

export async function mountCardio3DMap(containerEl, routePoints = [], opts = {}) {
  if (!containerEl) return null;
  const { satellite = true, pitch = 60, bearing = -24, heightPx = 300 } = opts;

  containerEl.innerHTML = `
    <div class="map3d-shell" style="height:${heightPx}px;">
      <div class="map3d-canvas" id="ppg-map3d-target"></div>
      <div class="map3d-loading" id="ppg-map3d-loading">🌍 Carregando Satélite 3D...</div>
      <div class="map3d-hud-top">
        <span class="map3d-badge">🌍 SATÉLITE 3D</span>
        <div class="map3d-hud-btns">
          <button type="button" class="map3d-hud-btn" id="btn-map3d-fly">✈️ Sobrevoar</button>
          <button type="button" class="map3d-hud-btn" id="btn-map3d-style">${satellite ? '🌑 Dark' : '🛰️ Satélite'}</button>
        </div>
      </div>
    </div>
  `;

  const target = containerEl.querySelector('#ppg-map3d-target');
  const loadingEl = containerEl.querySelector('#ppg-map3d-loading');
  const flyBtn = containerEl.querySelector('#btn-map3d-fly');
  const styleBtn = containerEl.querySelector('#btn-map3d-style');

  let maplibregl;
  try {
    maplibregl = await ensureMapLibreLoaded();
  } catch {
    if (loadingEl) loadingEl.textContent = '⚠️ Mapa 3D indisponível offline. Trajeto GPS salvo normalmente.';
    return null;
  }

  const coords = toLonLatPairs(routePoints);
  const center = coords[Math.floor(coords.length / 2)];
  let isSat = satellite;
  let flyRaf = null;

  const map = new maplibregl.Map({
    container: target,
    style: buildMapStyle(isSat),
    center,
    zoom: 15.2,
    pitch,
    bearing,
    antialias: true,
    preserveDrawingBuffer: true,
  });

  const addRouteLayers = () => {
    if (map.getSource('ppg-route')) return;
    map.addSource('ppg-route', {
      type: 'geojson',
      data: {
        type: 'Feature',
        geometry: { type: 'LineString', coordinates: coords },
      },
    });

    map.addLayer({
      id: 'ppg-route-glow',
      type: 'line',
      source: 'ppg-route',
      layout: { 'line-cap': 'round', 'line-join': 'round' },
      paint: {
        'line-color': '#10b981',
        'line-width': 12,
        'line-opacity': 0.45,
        'line-blur': 4,
      },
    });

    map.addLayer({
      id: 'ppg-route-core',
      type: 'line',
      source: 'ppg-route',
      layout: { 'line-cap': 'round', 'line-join': 'round' },
      paint: {
        'line-color': '#6ee7b7',
        'line-width': 5,
        'line-opacity': 1,
      },
    });

    // Marcadores Início (Verde) e Fim (Dourado)
    map.addSource('ppg-endpoints', {
      type: 'geojson',
      data: {
        type: 'FeatureCollection',
        features: [
          { type: 'Feature', properties: { role: 'start' }, geometry: { type: 'Point', coordinates: coords[0] } },
          { type: 'Feature', properties: { role: 'end' }, geometry: { type: 'Point', coordinates: coords[coords.length - 1] } },
        ],
      },
    });

    map.addLayer({
      id: 'ppg-endpoints-layer',
      type: 'circle',
      source: 'ppg-endpoints',
      paint: {
        'circle-radius': 7,
        'circle-color': ['match', ['get', 'role'], 'start', '#10b981', '#f59e0b'],
        'circle-stroke-width': 2.5,
        'circle-stroke-color': '#ffffff',
      },
    });
  };

  map.on('load', () => {
    if (loadingEl) loadingEl.style.display = 'none';
    addRouteLayers();

    // Enquadra toda a rota mantendo inclinação 3D Google Earth
    const bounds = coords.reduce(
      (b, c) => b.extend(c),
      new maplibregl.LngLatBounds(coords[0], coords[0])
    );
    map.fitBounds(bounds, { padding: 52, pitch, bearing, duration: 900, maxZoom: 16.5 });
  });

  map.on('style.load', () => {
    addRouteLayers();
  });

  // Botão Sobrevoar (rotação orbital 3D suave estilo Google Earth)
  flyBtn?.addEventListener('click', () => {
    if (flyRaf) {
      cancelAnimationFrame(flyRaf);
      flyRaf = null;
      flyBtn.textContent = '✈️ Sobrevoar';
      return;
    }
    flyBtn.textContent = '⏹ Parar Voo';
    let curBearing = map.getBearing();
    const step = () => {
      if (!flyRaf) return;
      curBearing = (curBearing + 0.35) % 360;
      map.setBearing(curBearing);
      flyRaf = requestAnimationFrame(step);
    };
    flyRaf = requestAnimationFrame(step);
  });

  // Alternar Satélite 3D <-> Dark 3D
  styleBtn?.addEventListener('click', () => {
    isSat = !isSat;
    styleBtn.textContent = isSat ? '🌑 Dark' : '🛰️ Satélite';
    map.setStyle(buildMapStyle(isSat));
  });

  return {
    map,
    getSnapshotDataUrl() {
      try {
        return map.getCanvas().toDataURL('image/jpeg', 0.9);
      } catch {
        return null;
      }
    },
    destroy() {
      if (flyRaf) cancelAnimationFrame(flyRaf);
      flyRaf = null;
      try {
        map.remove();
      } catch {
        // ignore
      }
    },
  };
}
