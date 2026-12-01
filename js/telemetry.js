/**
 * Piff Paff Gym — Telemetria Leve & Presença em Tempo Real
 * - Registra quais usuários estão ativos, aparelho (iPhone/Android/PC) e funções mais usadas
 * - Salva sempre localmente (ppg_v1_telemetry) e envia em tempo real para Supabase Free
 *   quando configurado em APP_CONFIG.BACKEND ou ppg_v1_cloud_cfg
 */

import { APP_CONFIG } from './config.js';

const TELEMETRY_KEY = `${APP_CONFIG.STORAGE_PREFIX}_telemetry`;
const CLOUD_CFG_KEY = `${APP_CONFIG.STORAGE_PREFIX}_cloud_cfg`;
const MAX_LOCAL_EVENTS = 400;

export const FEATURE_LABELS = {
  workouts: { label: 'Treinos', icon: '⚡', color: '#10b981' },
  atlas: { label: 'Atlas Anatômico', icon: '🧍', color: '#34d399' },
  cardio: { label: 'Corrida & Caminhada', icon: '🏃', color: '#22d3ee' },
  plate_scanner: { label: 'Foto do Prato', icon: '📸', color: '#f59e0b' },
  gym_match: { label: 'Gym Match (Namoro)', icon: '💘', color: '#f43f5e' },
  progress: { label: 'Progresso & Evolução', icon: '📈', color: '#a78bfa' },
  nutrition: { label: 'Nutrição (Água/Prot.)', icon: '💧', color: '#38bdf8' },
  spotify: { label: 'Spotify Workout', icon: '🎵', color: '#1db954' },
  profile: { label: 'Perfil & Conta', icon: '👤', color: '#a1a1aa' },
  login: { label: 'Login no App', icon: '🔐', color: '#6ee7b7' },
  register: { label: 'Novo Cadastro', icon: '✨', color: '#fbbf24' },
};

export function detectDeviceLabel() {
  if (typeof navigator === 'undefined') return 'Desconhecido';
  const ua = navigator.userAgent || '';
  const isPwa =
    typeof window !== 'undefined' &&
    (window.matchMedia?.('(display-mode: standalone)')?.matches || window.navigator.standalone === true);
  let os = 'Desktop';
  if (/iPhone|iPad|iPod/i.test(ua) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1)) {
    os = 'iPhone';
  } else if (/Android/i.test(ua)) {
    os = 'Android';
  }
  return isPwa ? `${os} (App)` : `${os} (Web)`;
}

export function getCloudConfig() {
  const fromConfig = {
    url: String(APP_CONFIG.BACKEND?.supabaseUrl || '').trim().replace(/\/+$/, ''),
    anonKey: String(APP_CONFIG.BACKEND?.supabaseAnonKey || '').trim(),
  };
  if (fromConfig.url && fromConfig.anonKey) return fromConfig;

  try {
    const saved = JSON.parse(localStorage.getItem(CLOUD_CFG_KEY) || 'null');
    if (saved?.url && saved?.anonKey) {
      return {
        url: String(saved.url).trim().replace(/\/+$/, ''),
        anonKey: String(saved.anonKey).trim(),
      };
    }
  } catch {
    // ignore
  }
  return { url: '', anonKey: '' };
}

export function saveCloudConfig(url, anonKey) {
  const clean = {
    url: String(url || '').trim().replace(/\/+$/, ''),
    anonKey: String(anonKey || '').trim(),
  };
  try {
    if (!clean.url || !clean.anonKey) {
      localStorage.removeItem(CLOUD_CFG_KEY);
    } else {
      localStorage.setItem(CLOUD_CFG_KEY, JSON.stringify(clean));
    }
  } catch {
    // ignore
  }
  return clean;
}

export function getLocalTelemetry() {
  try {
    const raw = JSON.parse(localStorage.getItem(TELEMETRY_KEY) || 'null');
    if (raw && typeof raw === 'object') {
      return {
        users: raw.users && typeof raw.users === 'object' ? raw.users : {},
        events: Array.isArray(raw.events) ? raw.events : [],
      };
    }
  } catch {
    // ignore
  }
  return { users: {}, events: [] };
}

function saveLocalTelemetry(store) {
  try {
    if (store.events.length > MAX_LOCAL_EVENTS) {
      store.events = store.events.slice(-MAX_LOCAL_EVENTS);
    }
    localStorage.setItem(TELEMETRY_KEY, JSON.stringify(store));
  } catch {
    // ignore quota errors
  }
}

async function pushToSupabase(userRow, eventRow) {
  const cfg = getCloudConfig();
  if (!cfg.url || !cfg.anonKey) return;

  const headers = {
    'Content-Type': 'application/json',
    apikey: cfg.anonKey,
    Authorization: `Bearer ${cfg.anonKey}`,
  };

  try {
    await fetch(`${cfg.url}/rest/v1/ppg_users`, {
      method: 'POST',
      headers: { ...headers, Prefer: 'resolution=merge-duplicates,return=minimal' },
      body: JSON.stringify(userRow),
    });
  } catch {
    // silencioso offline
  }

  if (eventRow) {
    try {
      await fetch(`${cfg.url}/rest/v1/ppg_events`, {
        method: 'POST',
        headers: { ...headers, Prefer: 'return=minimal' },
        body: JSON.stringify(eventRow),
      });
    } catch {
      // silencioso offline
    }
  }
}

export function trackFeature(user, featureKey, detail = '') {
  if (!user || !user.uid) return;
  try {
    const nowIso = new Date().toISOString();
    const device = detectDeviceLabel();
    const store = getLocalTelemetry();

    const prev = store.users[user.uid] || {};
    const totalActions = (Number(prev.total_actions) || 0) + 1;

    const userRow = {
      uid: user.uid,
      name: user.name || 'Atleta',
      username: user.username || 'atleta',
      email: user.email || '',
      role: user.role || 'athlete',
      level: user.level || 'intermediate',
      location: user.location || 'gym',
      device,
      last_feature: featureKey,
      last_seen: nowIso,
      total_actions: totalActions,
    };

    const eventRow = {
      uid: user.uid,
      user_name: user.name || 'Atleta',
      username: user.username || 'atleta',
      feature: featureKey,
      detail: String(detail || '').slice(0, 120),
      device,
      created_at: nowIso,
    };

    store.users[user.uid] = userRow;
    store.events.push(eventRow);
    saveLocalTelemetry(store);

    pushToSupabase(userRow, eventRow);
  } catch {
    // Telemetria nunca interrompe a experiência do usuário
  }
}

export function sendHeartbeat(user, currentFeature = 'workouts') {
  if (!user || !user.uid) return;
  try {
    const nowIso = new Date().toISOString();
    const device = detectDeviceLabel();
    const store = getLocalTelemetry();
    const prev = store.users[user.uid] || {};

    const userRow = {
      uid: user.uid,
      name: user.name || 'Atleta',
      username: user.username || 'atleta',
      email: user.email || '',
      role: user.role || 'athlete',
      level: user.level || 'intermediate',
      location: user.location || 'gym',
      device,
      last_feature: currentFeature || prev.last_feature || 'workouts',
      last_seen: nowIso,
      total_actions: Number(prev.total_actions) || 1,
    };

    store.users[user.uid] = userRow;
    saveLocalTelemetry(store);
    pushToSupabase(userRow, null);
  } catch {
    // silencioso
  }
}

export async function fetchCloudTelemetry(cfgOverride = null) {
  const cfg = cfgOverride || getCloudConfig();
  if (!cfg.url || !cfg.anonKey) return null;

  const headers = {
    apikey: cfg.anonKey,
    Authorization: `Bearer ${cfg.anonKey}`,
  };

  const [uRes, eRes] = await Promise.all([
    fetch(`${cfg.url}/rest/v1/ppg_users?select=*&order=last_seen.desc&limit=500`, { headers }),
    fetch(`${cfg.url}/rest/v1/ppg_events?select=*&order=created_at.desc&limit=1000`, { headers }),
  ]);

  if (!uRes.ok || !eRes.ok) {
    throw new Error(`Supabase HTTP ${uRes.status}/${eRes.status}`);
  }

  const usersArr = await uRes.json();
  const eventsArr = await eRes.json();
  return {
    source: 'cloud',
    users: Array.isArray(usersArr) ? usersArr : [],
    events: Array.isArray(eventsArr) ? eventsArr : [],
  };
}
