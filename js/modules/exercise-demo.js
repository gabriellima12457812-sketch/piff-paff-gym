/**
 * Piff Paff Gym — Execução Real de Estúdio (27 Exercícios Reais Distintos em Estúdio Escuro + Músculo Esmeralda)
 * Transição leve via GPU entre Posição Inicial e Pico de Contração, iniciando apenas após decodificação dos 2 quadros.
 */

let activeCleanupFns = new Set();

export function stopAllDemoVideos() {
  for (const fn of activeCleanupFns) {
    fn();
  }
  activeCleanupFns.clear();
}

function normalizeText(value = '') {
  return String(value)
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '');
}

const MOTION_VECTORS = {
  bench_press: { dy: '-3px', dx: '0px' },
  db_bench_press: { dy: '-3px', dx: '0px' },
  chest_fly: { dy: '0px', dx: '0px' },
  pushup: { dy: '-3px', dx: '0px' },
  pulldown: { dy: '3px', dx: '0px' },
  row: { dy: '-2px', dx: '-2px' },
  db_row: { dy: '-3px', dx: '0px' },
  shrug: { dy: '-3px', dx: '0px' },
  lateral_raise: { dy: '-2px', dx: '0px' },
  shoulder_press: { dy: '-3px', dx: '0px' },
  face_pull: { dy: '0px', dx: '-3px' },
  biceps_curl: { dy: '-2px', dx: '0px' },
  db_curl: { dy: '-3px', dx: '0px' },
  triceps_ext: { dy: '3px', dx: '0px' },
  db_triceps: { dy: '-3px', dx: '0px' },
  bench_dip: { dy: '-3px', dx: '0px' },
  squat: { dy: '3px', dx: '0px' },
  bulgarian_lunge: { dy: '3px', dx: '0px' },
  leg_ext: { dy: '-2px', dx: '0px' },
  leg_curl: { dy: '-2px', dx: '0px' },
  hip_thrust: { dy: '-3px', dx: '0px' },
  rdl_hinge: { dy: '3px', dx: '0px' },
  back_ext: { dy: '-3px', dx: '0px' },
  abs_core: { dy: '3px', dx: '0px' },
  plank: { dy: '0px', dx: '0px' },
  leg_raise: { dy: '-3px', dx: '0px' },
  calf_raise: { dy: '-4px', dx: '0px' },
};

export function detectExerciseMotion(name = '', muscle = '') {
  const n = normalizeText(name);
  const m = normalizeText(muscle);

  // 1. Regras exatas de máxima prioridade (equipamento + movimento específicos)
  if (n.includes('panturrilha')) return 'calf_raise';
  if (n.includes('elevacao de pernas')) return 'leg_raise';
  if (n.includes('face pull') || n.includes('crucifixo inverso') || n.includes('y-t-w')) return 'face_pull';
  if (n.includes('supino') && n.includes('halter')) return 'db_bench_press';
  if (n.includes('supino')) return 'bench_press';
  if (n.includes('crossover') || n.includes('crucifixo') || n.includes('voador') || n.includes('peck deck') || n.includes('fly')) return 'chest_fly';
  if (n.includes('desenvolvimento') || n.includes('arnold') || n.includes('militar')) return 'shoulder_press';
  if (n.includes('flexao pike')) return 'pushup';
  if (n.includes('triceps') && n.includes('halter')) return 'db_triceps';
  if (n.includes('flexao diamante') || n.includes('mergulho') || (n.includes('paralelas') && !m.includes('peito'))) return 'bench_dip';
  if (n.includes('triceps')) return 'triceps_ext';
  if (n.includes('encolhimento')) return 'shrug';

  // 2. Pernas específicas (máquinas & unilaterais antes de agachamento/stiff genérico)
  if (n.includes('flexora') || n.includes('slider') || n.includes('hamstring') || n.includes('nordica')) return 'leg_curl';
  if (n.includes('extensora') || n.includes('extensao de joelho')) return 'leg_ext';
  if (
    n.includes('bulgaro') ||
    n.includes('passada') ||
    n.includes('afundo') ||
    n.includes('avanco') ||
    n.includes('lunge') ||
    n.includes('step-up') ||
    n.includes('subida no caixote')
  ) return 'bulgarian_lunge';

  // 3. Lombar & Core específicos
  if (n.includes('extensao lombar') || n.includes('banco romano') || n.includes('hiperextensao') || n.includes('superman') || n.includes('bird-dog')) return 'back_ext';
  if (n.includes('prancha') || n.includes('vacuum') || n.includes('dead bug')) return 'plank';

  // 4. Cardio / Finishers metabólicos
  if (n.includes('burpee') || n.includes('mountain climber')) return 'pushup';
  if (n.includes('pular corda') || (n.includes('corda') && m.includes('cardio')) || n.includes('corrida')) return 'calf_raise';
  if (n.includes('bike') || n.includes('esteira') || n.includes('hiit') || n.includes('eliptico')) return 'squat';

  // 5. Costas, Bíceps & demais exercícios
  if (n.includes('flexao')) return 'pushup';
  if (n.includes('puxada') || n.includes('barra fixa') || n.includes('pulldown') || n.includes('pullover') || n.includes('dead hang')) return 'pulldown';
  if (
    n.includes('remada unilateral') ||
    n.includes('serrote') ||
    (n.includes('remada') && (n.includes('halter') || n.includes('mochila')))
  ) return 'db_row';
  if (n.includes('remada') || n.includes('cavalinho')) return 'row';
  if (n.includes('elevacao lateral') || n.includes('elevacao frontal')) return 'lateral_raise';
  if (
    n.includes('rosca') &&
    (n.includes('halter') || n.includes('martelo') || n.includes('inclinada') || n.includes('concentrada') || n.includes('alternada') || n.includes('elastico'))
  ) return 'db_curl';
  if (n.includes('rosca') || n.includes('curl')) return 'biceps_curl';
  if (
    n.includes('hip thrust') ||
    n.includes('pelvica') ||
    n.includes('ponte') ||
    n.includes('abdutora') ||
    n.includes('abducao') ||
    n.includes('coice') ||
    n.includes('frog') ||
    n.includes('clamshell') ||
    n.includes('monster walk')
  ) return 'hip_thrust';
  if (n.includes('stiff') || n.includes('rdl') || n.includes('terra') || n.includes('rack pull') || n.includes('good morning')) return 'rdl_hinge';
  if (n.includes('agachamento') || n.includes('leg press') || n.includes('wall sit') || n.includes('sissy') || n.includes('hack') || n.includes('pistol')) return 'squat';
  if (n.includes('abdominal') || n.includes('crunch') || n.includes('canivete') || n.includes('twist')) return 'abs_core';

  // 6. Fallback por grupo muscular alvo
  if (m.includes('peito')) return 'bench_press';
  if (m.includes('costas')) return 'pulldown';
  if (m.includes('trapezio')) return 'shrug';
  if (m.includes('ombro')) return 'lateral_raise';
  if (m.includes('biceps') || m.includes('antebraco') || m.includes('braco')) return 'db_curl';
  if (m.includes('triceps')) return 'triceps_ext';
  if (m.includes('gluteo')) return 'hip_thrust';
  if (m.includes('posterior')) return 'rdl_hinge';
  if (m.includes('lombar')) return 'back_ext';
  if (m.includes('panturrilha')) return 'calf_raise';
  if (m.includes('perna') || m.includes('quadriceps') || m.includes('cardio')) return 'squat';
  if (m.includes('abd') || m.includes('core')) return 'abs_core';
  return 'bench_press';
}

export function buildYoutubeSearchUrl(exerciseName) {
  return `https://www.youtube.com/results?search_query=${encodeURIComponent(
    `como fazer ${exerciseName} execucao correta`
  )}`;
}

export function renderExerciseDemoMarkup(exerciseName, muscleName, compact = false) {
  const motion = detectExerciseMotion(exerciseName, muscleName);
  const vec = MOTION_VECTORS[motion] || { dy: '-3px', dx: '0px' };
  const ytUrl = buildYoutubeSearchUrl(exerciseName);
  const safeName = String(exerciseName).replace(/"/g, '&quot;');
  const srcA = `./assets/demos/${motion}_a.jpg?v=5`;
  const srcB = `./assets/demos/${motion}_b.jpg?v=5`;

  return `
    <div
      class="demo-video-stage demo-studio-player ${compact ? 'demo-video-compact' : ''}"
      data-demo-stage
      data-motion="${motion}"
      style="--demo-dx:${vec.dx};--demo-dy:${vec.dy};"
      role="region"
      aria-label="Demonstração real de execução de ${safeName}"
    >
      <div class="demo-frames-wrap">
        <img
          class="demo-frame-img demo-frame-a"
          src="${srcA}"
          alt="Posição inicial — ${safeName}"
          loading="eager"
          decoding="sync"
        />
        <img
          class="demo-frame-img demo-frame-b"
          src="${srcB}"
          alt="Pico de contração — ${safeName}"
          loading="eager"
          decoding="sync"
        />
      </div>

      <div class="demo-video-hud-top">
        <span class="demo-live-pill"><span class="demo-rec-dot"></span> EXECUÇÃO REAL</span>
        <span class="demo-phase-badge" data-phase-label>POSIÇÃO INICIAL</span>
      </div>

      <a
        href="${ytUrl}"
        target="_blank"
        rel="noopener noreferrer"
        class="demo-yt-link"
        title="Ver vídeo completo no YouTube"
      >▶ YouTube ↗</a>

      <div class="demo-cadence-bar" aria-hidden="true">
        <div class="demo-cadence-fill"></div>
      </div>
    </div>
  `;
}

export function mountDemoVideos(container, { preserveExisting = false } = {}) {
  if (!preserveExisting) stopAllDemoVideos();
  if (!container) return () => {};

  const stages = Array.from(container.querySelectorAll('[data-demo-stage]'));
  if (!stages.length) return () => {};

  let disposed = false;
  const localCleanups = [];

  // Só ativa a transição leve após o frame B estar 100% decodificado (evita sumir/piscar no iOS)
  stages.forEach((stage) => {
    const imgB = stage.querySelector('.demo-frame-b');
    const markReady = () => {
      if (disposed) return;
      if (imgB && imgB.naturalWidth > 0) {
        stage.classList.add('is-ready');
      }
    };

    if (imgB) {
      if (imgB.complete && imgB.naturalWidth > 0) {
        markReady();
      } else {
        imgB.addEventListener('load', markReady, { once: true });
        if (typeof imgB.decode === 'function') {
          imgB.decode().then(markReady).catch(() => {});
        }
      }
    }

    // Toque na área permite pausar na contração máxima para observar o músculo
    const onTap = (e) => {
      if (e.target.closest('a')) return;
      if (!stage.classList.contains('is-ready')) return;
      const locked = stage.classList.toggle('is-peak-locked');
      const badge = stage.querySelector('[data-phase-label]');
      if (badge) {
        badge.textContent = locked ? 'PICO · CONTRAÇÃO' : 'POSIÇÃO INICIAL';
        badge.classList.toggle('is-peak', locked);
      }
    };
    stage.addEventListener('click', onTap);
    localCleanups.push(() => stage.removeEventListener('click', onTap));
  });

  // Sincronização leve do rótulo de fase (ciclo de 3.2s controlado por CSS GPU)
  const CYCLE_MS = 3200;
  const startedAt = performance.now();
  const intervalId = setInterval(() => {
    if (disposed || !container.isConnected) {
      cleanup();
      return;
    }
    const p = ((performance.now() - startedAt) % CYCLE_MS) / CYCLE_MS;
    const inPeak = p >= 0.40 && p < 0.88;

    for (let i = 0; i < stages.length; i++) {
      const stage = stages[i];
      if (!stage.classList.contains('is-ready') || stage.classList.contains('is-peak-locked')) continue;
      const badge = stage.querySelector('[data-phase-label]');
      if (!badge) continue;
      const nextText = inPeak ? 'PICO · CONTRAÇÃO' : 'POSIÇÃO INICIAL';
      if (badge.textContent !== nextText) {
        badge.textContent = nextText;
        badge.classList.toggle('is-peak', inPeak);
      }
    }
  }, 160);

  const cleanup = () => {
    if (disposed) return;
    disposed = true;
    clearInterval(intervalId);
    for (const fn of localCleanups) fn();
    activeCleanupFns.delete(cleanup);
  };

  activeCleanupFns.add(cleanup);
  return cleanup;
}
