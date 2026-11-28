/**
 * Piff Paff Gym — Gym Match (Namoro & Conexões Fitness)
 * - Perfis fitness com foto real, objetivo (Namoro / Parceiro de Treino / Ambos), distância e compatibilidade
 * - Swipe com Passar, Super Treino e Curtir + modal comemorativo "DEU GYM MATCH!"
 * - Chat integrado com sugestões de quebra-gelo e respostas em tempo real
 * - Perfil Match editável e 100% isolado por UID em ctx.data.gymMatch
 */

const MATCH_PROFILES = [
  {
    id: 'gm_camila',
    name: 'Camila Duarte',
    age: 25,
    gender: 'F',
    distanceKm: 1.4,
    intent: 'both',
    matrix: 'Shape-V & Glúteo Pro',
    schedule: '07h00 · Manhã',
    gym: 'Smart / Zona Sul',
    compatibility: 96,
    online: true,
    photo: './assets/match/p1.jpg',
    bio: 'Treino pesado de manhã e café gelado depois. Procurando alguém que leve saúde, treino e bom humor a sério.',
    tags: ['Glúteo & Lower', 'Dieta Flexível', 'Café pós-treino'],
    replies: [
      'Amei o match! 😍 Você costuma treinar de manhã também?',
      'Bora marcar um treino juntos essa semana e um açaí pós-treino! 💪✨',
      'Adorei seu perfil no Piff Paff Gym! Qual divisão você tá fazendo agora?',
    ],
  },
  {
    id: 'gm_lucas',
    name: 'Lucas Ferreira',
    age: 27,
    gender: 'M',
    distanceKm: 2.1,
    intent: 'dating',
    matrix: 'Push / Pull / Legs',
    schedule: '19h00 · Noite',
    gym: 'Bluefit / Centro',
    compatibility: 94,
    online: true,
    photo: './assets/match/p2.jpg',
    bio: 'Foco em hipertrofia limpa e corrida aos domingos. Curto viajar, cozinhar comida fit de verdade e boa companhia.',
    tags: ['Hipertrofia', 'Corrida 5K', 'Cozinha Fit'],
    replies: [
      'E aí! Que massa dar match aqui no Piff Paff! 🔥',
      'Topo demais treinar juntos! Qual horário fica melhor pra você?',
      'Se você também não pula treino de perna, já ganhou pontos extras 😂💪',
    ],
  },
  {
    id: 'gm_marina',
    name: 'Marina Costa',
    age: 24,
    gender: 'F',
    distanceKm: 0.9,
    intent: 'dating',
    matrix: 'Estética Feminina Pro',
    schedule: '18h30 · Noite',
    gym: 'Ironberg / Jardins',
    compatibility: 95,
    online: true,
    photo: './assets/match/p3.jpg',
    bio: 'Disciplina de segunda a sábado e sushi no domingo. Quero conhecer alguém parceiro na academia e fora dela.',
    tags: ['Treino Noturno', 'Cardio', 'Sushi & Viagens'],
    replies: [
      'Oi!! Que legal te encontrar por aqui 💘',
      'Eu treino sempre às 18h30! Bora combinar um treino e conversar?',
      'Adoro gente focada na evolução! Qual seu exercício favorito?',
    ],
  },
  {
    id: 'gm_rafael',
    name: 'Rafael Mendes',
    age: 29,
    gender: 'M',
    distanceKm: 3.0,
    intent: 'both',
    matrix: 'FST-7 / Atleta Pro',
    schedule: '06h30 · Manhã',
    gym: 'Bodytech / Vila Nova',
    compatibility: 91,
    online: false,
    photo: './assets/match/p4.jpg',
    bio: '6 anos de musculação, fã de FST-7 e trilha nos fins de semana. Sempre animado pra um treino forte ou um jantar.',
    tags: ['FST-7', 'Trilhas', 'Pré-treino'],
    replies: [
      'Fala! Show esse match! 💪⚡',
      'Se quiser testar um treino de peito/costas pesado juntos, só chamar!',
      'Curti demais sua energia! Treina há quanto tempo?',
    ],
  },
  {
    id: 'gm_julia',
    name: 'Júlia Nogueira',
    age: 26,
    gender: 'F',
    distanceKm: 1.8,
    intent: 'partner',
    matrix: 'Corrida + Musculação',
    schedule: '07h30 · Manhã',
    gym: 'Parque + Academia',
    compatibility: 92,
    online: true,
    photo: './assets/match/p5.jpg',
    bio: 'Buscando companhia pra puxar o ritmo na musculação e bater 10km no parque no sábado de manhã!',
    tags: ['Corrida 10K', 'Upper/Lower', 'Lifestyle'],
    replies: [
      'Oi! Adorei o match! 🏃‍♀️💪',
      'Tô precisando de parceria pro longão de sábado e treino de superiores!',
      'Qual seu pace atual na corrida ou foco no treino?',
    ],
  },
  {
    id: 'gm_thiago',
    name: 'Thiago Alencar',
    age: 30,
    gender: 'M',
    distanceKm: 2.5,
    intent: 'dating',
    matrix: 'Classic Physique',
    schedule: '20h00 · Noite',
    gym: 'Panobianco / Moema',
    compatibility: 93,
    online: true,
    photo: './assets/match/p6.jpg',
    bio: 'Empreendedor, apaixonado por musculação clássica e boa música. Procurando uma conexão leve e verdadeira.',
    tags: ['Classic', 'Música', 'Jantar Fit'],
    replies: [
      'Oi! Muito bom dar match com você! 😊',
      'Depois de um treino bom às 20h, um jantar leve cai super bem né?',
      'Me conta: qual sua meta no app esse mês?',
    ],
  },
  {
    id: 'gm_beatriz',
    name: 'Beatriz Santos',
    age: 23,
    gender: 'F',
    distanceKm: 1.2,
    intent: 'both',
    matrix: 'Funcional + Glúteo',
    schedule: '18h00 · Tarde',
    gym: 'Selfit / Pinheiros',
    compatibility: 97,
    online: true,
    photo: './assets/match/p7.jpg',
    bio: 'Energia lá em cima, playlist de treino no talo e zero desculpas. Vamos evoluir juntos dentro e fora da academia?',
    tags: ['Playlist Pesada', 'Glúteo', 'Good Vibes'],
    replies: [
      'Aeee deu match!! 💘🔥 97% de compatibilidade não falha!',
      'Bora trocar playlist de treino e marcar um dia pra treinar juntos!',
      'Adorei seu perfil! Que horas você costuma ir pra academia?',
    ],
  },
  {
    id: 'gm_bruno',
    name: 'Bruno Oliveira',
    age: 28,
    gender: 'M',
    distanceKm: 1.6,
    intent: 'partner',
    matrix: 'Força & Upper/Lower',
    schedule: '19h30 · Noite',
    gym: 'Smart / Paulista',
    compatibility: 90,
    online: false,
    photo: './assets/match/p8.jpg',
    bio: 'Foco em progressão de carga no supino e agachamento. Procurando dupla pra revezar e puxar série até a falha!',
    tags: ['Progressão de Carga', 'Spotter', 'Supino'],
    replies: [
      'Bora pra cima! Curti o match! 🏋️‍♂️',
      'Precisando de um parceiro pra dar aquele apoio nas cargas máximas!',
      'Qual dia da semana você treina peito ou perna?',
    ],
  },
];

const ICEBREAKERS = [
  'Bora treinar juntos essa semana? 💪',
  'Qual horário você costuma treinar? ⏰',
  'Amei seu foco! Qual sua meta agora? 🔥',
];

let matchSubTab = 'discover'; // 'discover' | 'matches' | 'profile'
let activeChatProfileId = null;
let filterIntent = 'all'; // 'all' | 'dating' | 'partner'
let filterGender = 'all'; // 'all' | 'F' | 'M'

function escapeHtml(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function intentLabel(intent) {
  if (intent === 'dating') return '💘 Namoro Fitness';
  if (intent === 'partner') return '🏋️ Parceiro de Treino';
  return '✨ Namoro & Treino';
}

export function ensureGymMatchState(ctx) {
  if (!ctx.data.gymMatch || typeof ctx.data.gymMatch !== 'object') {
    ctx.data.gymMatch = {
      likedIds: [],
      passedIds: [],
      superIds: [],
      matches: [],
      myProfile: {
        enabled: true,
        intent: 'both',
        genderPref: 'all',
        age: 26,
        schedule: '18h30 · Noite',
        gymName: 'Minha Academia',
        bio: 'Focado(a) nos treinos com o Piff Paff Gym! Curto saúde, evolução e boa companhia.',
      },
    };
  }
  const gm = ctx.data.gymMatch;
  if (!Array.isArray(gm.likedIds)) gm.likedIds = [];
  if (!Array.isArray(gm.passedIds)) gm.passedIds = [];
  if (!Array.isArray(gm.superIds)) gm.superIds = [];
  if (!Array.isArray(gm.matches)) gm.matches = [];
  if (!gm.myProfile) {
    gm.myProfile = {
      enabled: true,
      intent: 'both',
      genderPref: 'all',
      age: 26,
      schedule: '18h30 · Noite',
      gymName: 'Minha Academia',
      bio: 'Focado(a) nos treinos com o Piff Paff Gym!',
    };
  }
  return gm;
}

export function getGymMatchSummary(ctx) {
  const gm = ensureGymMatchState(ctx);
  return {
    matchCount: gm.matches.length,
    enabled: gm.myProfile.enabled !== false,
  };
}

export function resetGymMatchView() {
  matchSubTab = 'discover';
  activeChatProfileId = null;
}

function getDiscoverQueue(gm) {
  const seen = new Set([...gm.likedIds, ...gm.passedIds]);
  return MATCH_PROFILES.filter((p) => {
    if (seen.has(p.id)) return false;
    if (filterGender !== 'all' && p.gender !== filterGender) return false;
    if (filterIntent === 'dating' && p.intent !== 'dating' && p.intent !== 'both') return false;
    if (filterIntent === 'partner' && p.intent !== 'partner' && p.intent !== 'both') return false;
    return true;
  });
}

export function renderGymMatchScreen(container, ctx, onBack) {
  const gm = ensureGymMatchState(ctx);

  // Se estiver dentro de um chat específico
  if (activeChatProfileId) {
    renderMatchChatScreen(container, ctx, gm, activeChatProfileId, onBack);
    return;
  }

  const queue = getDiscoverQueue(gm);
  const currentCard = queue[0] || null;

  container.innerHTML = `
    <div class="screen-enter">
      <div class="subscreen-topbar">
        <button class="back-btn" id="btn-match-back">← Voltar</button>
        <span class="subscreen-title">💘 Gym Match</span>
        <span class="pill pill-rose pill-xs">${gm.matches.length} match${gm.matches.length === 1 ? '' : 'es'}</span>
      </div>

      <div class="segmented-control full-seg mb-14">
        <button class="seg-btn ${matchSubTab === 'discover' ? 'active' : ''}" data-mtab="discover">🔥 Descobrir</button>
        <button class="seg-btn ${matchSubTab === 'matches' ? 'active' : ''}" data-mtab="matches">💬 Matches (${gm.matches.length})</button>
        <button class="seg-btn ${matchSubTab === 'profile' ? 'active' : ''}" data-mtab="profile">⚙️ Meu Perfil</button>
      </div>

      ${
        matchSubTab === 'discover'
          ? renderDiscoverSection(currentCard, queue.length, gm)
          : matchSubTab === 'matches'
          ? renderMatchesListSection(gm)
          : renderMyMatchProfileSection(ctx, gm)
      }
    </div>
  `;

  bindGymMatchEvents(container, ctx, gm, currentCard, onBack);
}

function renderDiscoverSection(card, remainingCount, gm) {
  return `
    <!-- Filtros rápidos -->
    <div class="match-filters-wrap mb-12">
      <div class="pill-choice-row mb-8">
        <button class="choice-chip ${filterIntent === 'all' ? 'active' : ''}" data-mintent="all">✨ Todos</button>
        <button class="choice-chip ${filterIntent === 'dating' ? 'active' : ''}" data-mintent="dating">💘 Namoro</button>
        <button class="choice-chip ${filterIntent === 'partner' ? 'active' : ''}" data-mintent="partner">🏋️ Parceiro</button>
      </div>
      <div class="pill-choice-row">
        <button class="choice-chip ${filterGender === 'all' ? 'active' : ''}" data-mgender="all">Todos</button>
        <button class="choice-chip ${filterGender === 'F' ? 'active' : ''}" data-mgender="F">Mulheres</button>
        <button class="choice-chip ${filterGender === 'M' ? 'active' : ''}" data-mgender="M">Homens</button>
      </div>
    </div>

    ${
      !card
        ? `
          <section class="card empty-state-card match-empty-card">
            <div class="match-empty-ico">💘</div>
            <h3>Você explorou todos os perfis desse filtro!</h3>
            <p class="hint-line mt-6 mb-14">Você já tem <strong>${gm.matches.length}</strong> match(es). Pode conversar com eles ou reexplorar a fila.</p>
            <div class="match-empty-actions">
              <button type="button" class="btn btn-emerald flex-1" id="btn-match-reset-queue">↺ Reexplorar Perfis</button>
              ${
                gm.matches.length > 0
                  ? `<button type="button" class="btn btn-ghost flex-1" id="btn-match-open-list">💬 Ver Matches</button>`
                  : ''
              }
            </div>
          </section>
        `
        : `
          <article class="match-card" id="active-match-card">
            <div class="match-photo-wrap">
              <img src="${card.photo}" alt="${escapeHtml(card.name)}" class="match-photo" />
              <div class="match-photo-top-badges">
                <span class="match-compat-pill">⚡ ${card.compatibility}% Match</span>
                <span class="match-dist-pill">${card.online ? '<i class="match-online-dot"></i> Online · ' : ''}📍 ${card.distanceKm.toFixed(1)} km</span>
              </div>
              <div class="match-photo-gradient">
                <div class="match-intent-badge">${intentLabel(card.intent)}</div>
                <h2 class="match-name">${escapeHtml(card.name)}, <span>${card.age}</span></h2>
                <p class="match-submeta">🏋️ ${escapeHtml(card.matrix)} · ⏰ ${escapeHtml(card.schedule)}</p>
              </div>
            </div>

            <div class="match-card-body">
              <p class="match-bio">${escapeHtml(card.bio)}</p>
              <div class="match-tags-row">
                <span class="match-tag">📍 ${escapeHtml(card.gym)}</span>
                ${card.tags.map((t) => `<span class="match-tag">${escapeHtml(t)}</span>`).join('')}
              </div>

              <div class="match-actions-row mt-14">
                <button type="button" class="match-act-btn act-pass" id="btn-match-pass" title="Passar">
                  <span>✕</span>
                  <small>Passar</small>
                </button>
                <button type="button" class="match-act-btn act-super" id="btn-match-super" title="Super Treino">
                  <span>⚡</span>
                  <small>Super Treino</small>
                </button>
                <button type="button" class="match-act-btn act-like" id="btn-match-like" title="Curtir">
                  <span>💘</span>
                  <small>Curtir</small>
                </button>
              </div>
              <div class="match-queue-hint">${remainingCount} perfil(is) disponível(is) na sua região</div>
            </div>
          </article>
        `
    }
  `;
}

function renderMatchesListSection(gm) {
  if (gm.matches.length === 0) {
    return `
      <section class="card empty-state-card match-empty-card">
        <div class="match-empty-ico">💬</div>
        <h3>Nenhum match ainda</h3>
        <p class="hint-line mt-6 mb-14">Toque em <strong>💘 Curtir</strong> ou <strong>⚡ Super Treino</strong> na aba Descobrir para conectar com pessoas que treinam no mesmo ritmo!</p>
        <button type="button" class="btn btn-emerald" id="btn-goto-discover-empty">🔥 Descobrir Perfis</button>
      </section>
    `;
  }

  return `
    <div class="stack-10">
      ${gm.matches
        .map((m) => {
          const prof = MATCH_PROFILES.find((p) => p.id === m.profileId);
          if (!prof) return '';
          const lastMsg = m.messages?.[m.messages.length - 1];
          return `
            <button type="button" class="match-list-row" data-open-chat="${prof.id}">
              <div class="match-list-avatar-wrap">
                <img src="${prof.photo}" alt="${escapeHtml(prof.name)}" class="match-list-avatar" />
                ${prof.online ? '<span class="match-avatar-online"></span>' : ''}
              </div>
              <div class="match-list-info">
                <div class="match-list-head">
                  <strong>${escapeHtml(prof.name)}, ${prof.age}</strong>
                  ${m.isSuper ? '<span class="pill pill-gold pill-xs">⚡ Super</span>' : '<span class="pill pill-rose pill-xs">💘 Match</span>'}
                </div>
                <span class="match-list-preview">
                  ${lastMsg ? escapeHtml(lastMsg.text) : `${intentLabel(prof.intent)} · Toque para conversar`}
                </span>
              </div>
              <span class="nav-row-chevron">›</span>
            </button>
          `;
        })
        .join('')}
    </div>
  `;
}

function renderMyMatchProfileSection(ctx, gm) {
  const mp = gm.myProfile;
  return `
    <section class="card">
      <div class="card-header-flex mb-12">
        <div>
          <div class="mini-eyebrow text-emerald">SEU PERFIL NO GYM MATCH</div>
          <h3 class="card-title">${escapeHtml(ctx.user.name)}</h3>
        </div>
        <span class="pill ${mp.enabled !== false ? 'pill-emerald' : 'pill-neutral'} pill-xs">
          ${mp.enabled !== false ? 'Visível' : 'Pausado'}
        </span>
      </div>

      <form id="form-gym-match-profile" class="modal-form">
        <label class="match-toggle-row">
          <div>
            <strong>Aparecer no Gym Match</strong>
            <span>Outros atletas da região podem ver e curtir seu perfil</span>
          </div>
          <input type="checkbox" name="enabled" ${mp.enabled !== false ? 'checked' : ''} />
        </label>

        <div class="form-field">
          <label>Seu Objetivo no Gym Match</label>
          <select name="intent">
            <option value="both" ${mp.intent === 'both' ? 'selected' : ''}>✨ Namoro & Parceiro de Treino</option>
            <option value="dating" ${mp.intent === 'dating' ? 'selected' : ''}>💘 Namoro Fitness</option>
            <option value="partner" ${mp.intent === 'partner' ? 'selected' : ''}>🏋️ Apenas Parceiro de Treino</option>
          </select>
        </div>

        <div class="form-grid-2">
          <div class="form-field">
            <label>Idade</label>
            <input type="number" name="age" min="18" max="80" value="${Number(mp.age) || 26}" />
          </div>
          <div class="form-field">
            <label>Horário de Treino</label>
            <input type="text" name="schedule" value="${escapeHtml(mp.schedule || '')}" placeholder="Ex: 18h30 · Noite" />
          </div>
        </div>

        <div class="form-field">
          <label>Academia / Bairro</label>
          <input type="text" name="gymName" value="${escapeHtml(mp.gymName || '')}" placeholder="Ex: Smart Fit · Centro" />
        </div>

        <div class="form-field">
          <label>Bio Fitness</label>
          <textarea name="bio" rows="3" placeholder="Conte seu estilo de treino e o que procura...">${escapeHtml(mp.bio || '')}</textarea>
        </div>

        <button type="submit" class="btn btn-emerald btn-full">✓ Salvar Meu Perfil Match</button>
      </form>
    </section>
  `;
}

function renderMatchChatScreen(container, ctx, gm, profileId, onBack) {
  const prof = MATCH_PROFILES.find((p) => p.id === profileId);
  const matchObj = gm.matches.find((m) => m.profileId === profileId);
  if (!prof || !matchObj) {
    activeChatProfileId = null;
    renderGymMatchScreen(container, ctx, onBack);
    return;
  }

  const msgs = Array.isArray(matchObj.messages) ? matchObj.messages : [];

  container.innerHTML = `
    <div class="screen-enter">
      <div class="subscreen-topbar">
        <button class="back-btn" id="btn-chat-back">← Matches</button>
        <div class="match-chat-head-user">
          <img src="${prof.photo}" alt="${escapeHtml(prof.name)}" class="match-chat-mini-avatar" />
          <div>
            <strong>${escapeHtml(prof.name)}</strong>
            <span>${prof.online ? '🟢 Online agora' : `📍 ${prof.distanceKm.toFixed(1)} km`}</span>
          </div>
        </div>
        <span class="pill pill-emerald pill-xs">${prof.compatibility}%</span>
      </div>

      <section class="card match-chat-card">
        <div class="match-chat-messages" id="match-chat-messages">
          <div class="match-chat-system">
            💘 Vocês deram Gym Match! · ${escapeHtml(prof.matrix)} (${escapeHtml(prof.schedule)})
          </div>
          ${msgs
            .map(
              (msg) => `
              <div class="match-bubble ${msg.from === 'me' ? 'bubble-me' : 'bubble-them'}">
                <p>${escapeHtml(msg.text)}</p>
                <span>${escapeHtml(msg.time || '')}</span>
              </div>
            `
            )
            .join('')}
        </div>

        <div class="match-icebreakers">
          ${ICEBREAKERS.map(
            (txt) => `<button type="button" class="match-ice-btn" data-ice="${escapeHtml(txt)}">${escapeHtml(txt)}</button>`
          ).join('')}
        </div>

        <form id="form-match-chat" class="match-chat-input-row">
          <input
            type="text"
            id="match-chat-input"
            placeholder="Escreva uma mensagem..."
            autocomplete="off"
            required
          />
          <button type="submit" class="btn btn-emerald btn-sm">Enviar</button>
        </form>
      </section>
    </div>
  `;

  const msgBox = container.querySelector('#match-chat-messages');
  if (msgBox) msgBox.scrollTop = msgBox.scrollHeight;

  container.querySelector('#btn-chat-back')?.addEventListener('click', () => {
    activeChatProfileId = null;
    matchSubTab = 'matches';
    renderGymMatchScreen(container, ctx, onBack);
  });

  const sendMessage = (text) => {
    const clean = String(text || '').trim();
    if (!clean) return;
    const nowTime = new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });
    matchObj.messages.push({ from: 'me', text: clean, time: nowTime });
    ctx.saveData();
    renderMatchChatScreen(container, ctx, gm, profileId, onBack);

    // Resposta amigável automática no modo demonstração
    const replyIndex = matchObj.messages.filter((m) => m.from === 'them').length % prof.replies.length;
    setTimeout(() => {
      if (activeChatProfileId !== profileId) return;
      const replyTime = new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });
      matchObj.messages.push({ from: 'them', text: prof.replies[replyIndex], time: replyTime });
      ctx.saveData();
      renderMatchChatScreen(container, ctx, gm, profileId, onBack);
    }, 850);
  };

  container.querySelector('#form-match-chat')?.addEventListener('submit', (e) => {
    e.preventDefault();
    const inp = container.querySelector('#match-chat-input');
    sendMessage(inp?.value);
  });

  container.querySelectorAll('[data-ice]').forEach((btn) => {
    btn.addEventListener('click', () => sendMessage(btn.dataset.ice));
  });
}

function triggerMatchSuccessModal(container, ctx, gm, profile, isSuper, onBack) {
  const initials = escapeHtml((ctx.user?.name || 'EU').slice(0, 2).toUpperCase());
  ctx.openModal(
    isSuper ? '⚡ DEU SUPER GYM MATCH!' : '💘 DEU GYM MATCH!',
    `
      <div class="match-celebrate-modal">
        <div class="match-celebrate-avatars">
          <div class="match-celeb-me">${initials}</div>
          <div class="match-celeb-heart">${isSuper ? '⚡' : '💘'}</div>
          <img src="${profile.photo}" alt="${escapeHtml(profile.name)}" class="match-celeb-them" />
        </div>
        <h3>Você e ${escapeHtml(profile.name.split(' ')[0])} combinaram!</h3>
        <p>${profile.compatibility}% de compatibilidade fitness · ${escapeHtml(profile.matrix)}</p>
        <div class="stack-10 mt-14">
          <button type="button" class="btn btn-emerald btn-full btn-lg" id="btn-celeb-chat">
            💬 Mandar Mensagem Agora
          </button>
          <button type="button" class="btn btn-ghost btn-full" id="btn-celeb-keep">
            Continuar Explorando
          </button>
        </div>
      </div>
    `,
    (modalBody) => {
      modalBody.querySelector('#btn-celeb-chat')?.addEventListener('click', () => {
        ctx.closeModal();
        activeChatProfileId = profile.id;
        matchSubTab = 'matches';
        renderGymMatchScreen(container, ctx, onBack);
      });
      modalBody.querySelector('#btn-celeb-keep')?.addEventListener('click', () => {
        ctx.closeModal();
        renderGymMatchScreen(container, ctx, onBack);
      });
    }
  );
}

function bindGymMatchEvents(container, ctx, gm, currentCard, onBack) {
  container.querySelector('#btn-match-back')?.addEventListener('click', () => {
    if (typeof onBack === 'function') onBack();
  });

  container.querySelectorAll('[data-mtab]').forEach((btn) => {
    btn.addEventListener('click', () => {
      matchSubTab = btn.dataset.mtab;
      renderGymMatchScreen(container, ctx, onBack);
    });
  });

  container.querySelectorAll('[data-mintent]').forEach((btn) => {
    btn.addEventListener('click', () => {
      filterIntent = btn.dataset.mintent;
      renderGymMatchScreen(container, ctx, onBack);
    });
  });

  container.querySelectorAll('[data-mgender]').forEach((btn) => {
    btn.addEventListener('click', () => {
      filterGender = btn.dataset.mgender;
      renderGymMatchScreen(container, ctx, onBack);
    });
  });

  const handleLike = (isSuper) => {
    if (!currentCard) return;
    if (!gm.likedIds.includes(currentCard.id)) gm.likedIds.push(currentCard.id);
    if (isSuper && !gm.superIds.includes(currentCard.id)) gm.superIds.push(currentCard.id);

    const alreadyMatched = gm.matches.some((m) => m.profileId === currentCard.id);
    // Alta chance de match na demo (Super Treino = 100%, Curtir = ~80% / primeiros 2 sempre dão match)
    const shouldMatch = !alreadyMatched && (isSuper || gm.matches.length < 2 || currentCard.compatibility >= 92);

    if (shouldMatch) {
      const nowTime = new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });
      gm.matches.unshift({
        profileId: currentCard.id,
        matchedAt: new Date().toISOString(),
        isSuper,
        messages: [
          {
            from: 'them',
            text: currentCard.replies[0],
            time: nowTime,
          },
        ],
      });
      ctx.data.gamification.score = (Number(ctx.data.gamification.score) || 0) + 15;
      ctx.saveData();
      ctx.refreshHeader();
      renderGymMatchScreen(container, ctx, onBack);
      triggerMatchSuccessModal(container, ctx, gm, currentCard, isSuper, onBack);
    } else {
      ctx.saveData();
      ctx.toast(`💘 Curtida enviada para ${currentCard.name.split(' ')[0]}!`);
      renderGymMatchScreen(container, ctx, onBack);
    }
  };

  container.querySelector('#btn-match-pass')?.addEventListener('click', () => {
    if (!currentCard) return;
    if (!gm.passedIds.includes(currentCard.id)) gm.passedIds.push(currentCard.id);
    ctx.saveData();
    renderGymMatchScreen(container, ctx, onBack);
  });

  container.querySelector('#btn-match-like')?.addEventListener('click', () => handleLike(false));
  container.querySelector('#btn-match-super')?.addEventListener('click', () => handleLike(true));

  container.querySelector('#btn-match-reset-queue')?.addEventListener('click', () => {
    gm.passedIds = [];
    gm.likedIds = gm.matches.map((m) => m.profileId);
    ctx.saveData();
    ctx.toast('Fila de perfis atualizada! 🔥', 'success');
    renderGymMatchScreen(container, ctx, onBack);
  });

  container.querySelector('#btn-match-open-list')?.addEventListener('click', () => {
    matchSubTab = 'matches';
    renderGymMatchScreen(container, ctx, onBack);
  });

  container.querySelector('#btn-goto-discover-empty')?.addEventListener('click', () => {
    matchSubTab = 'discover';
    renderGymMatchScreen(container, ctx, onBack);
  });

  container.querySelectorAll('[data-open-chat]').forEach((btn) => {
    btn.addEventListener('click', () => {
      activeChatProfileId = btn.dataset.openChat;
      renderGymMatchScreen(container, ctx, onBack);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  });

  container.querySelector('#form-gym-match-profile')?.addEventListener('submit', (e) => {
    e.preventDefault();
    const fd = new FormData(e.target);
    gm.myProfile = {
      enabled: fd.get('enabled') === 'on',
      intent: String(fd.get('intent') || 'both'),
      genderPref: gm.myProfile?.genderPref || 'all',
      age: Math.max(18, Math.min(80, Number(fd.get('age')) || 26)),
      schedule: String(fd.get('schedule') || '').trim() || '18h30 · Noite',
      gymName: String(fd.get('gymName') || '').trim() || 'Minha Academia',
      bio: String(fd.get('bio') || '').trim(),
    };
    ctx.saveData();
    ctx.toast('Perfil do Gym Match atualizado! 💘', 'success');
    renderGymMatchScreen(container, ctx, onBack);
  });
}
