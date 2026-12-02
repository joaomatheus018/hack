/* =========================================================
   GHOST // Main Application Controller
   ========================================================= */

const GhostApp = (() => {
  let missionFilter = 'all';

  function init() {
    applySettingsToDOM();
    initParticles();
    runBootSequence();
    bindStartScreen();
    bindDesktopEvents();
    bindModals();
    GhostTerminal.init();
  }

  /* ---------- BOOT SEQUENCE ---------- */
  function runBootSequence() {
    const log = document.getElementById('boot-log');
    const lines = [
      { text: '> Inicializando GHOST_KERNEL v2.4.0...', cls: 'info', delay: 100 },
      { text: '> Verificando integridade da rede fantasma...', cls: 'ok', delay: 320 },
      { text: '> Carregando módulos de criptografia e firewall...', cls: 'ok', delay: 560 },
      { text: '> AVISO: Atividade detectada nos servidores BLACK VEIL.', cls: 'warn', delay: 820 },
      { text: '> Sistema pronto. Aguardando autenticação do operador.', cls: 'ok', delay: 1080 }
    ];
    log.innerHTML = '';
    lines.forEach((l) => {
      setTimeout(() => {
        const div = document.createElement('div');
        div.className = `boot-line ${l.cls}`;
        div.textContent = l.text;
        log.appendChild(div);
        log.scrollTop = log.scrollHeight;
      }, l.delay);
    });

    const btnContinue = document.getElementById('btn-continue-sim');
    btnContinue.disabled = !GhostStorage.hasSavedGame();
  }

  /* ---------- START SCREEN ---------- */
  function bindStartScreen() {
    document.getElementById('btn-new-sim').addEventListener('click', () => {
      GhostAudio.click();
      openModal('modal-new-player');
      document.getElementById('input-player-name').focus();
    });

    document.getElementById('btn-confirm-new-player').addEventListener('click', () => {
      const name = document.getElementById('input-player-name').value;
      GhostStorage.startNewGame(name);
      GhostAudio.boot();
      closeModal('modal-new-player');
      enterDesktop();
    });

    document.getElementById('btn-continue-sim').addEventListener('click', () => {
      if (!GhostStorage.hasSavedGame()) return;
      GhostAudio.boot();
      enterDesktop();
    });

    document.getElementById('btn-start-settings').addEventListener('click', () => {
      GhostAudio.click();
      syncSettingsUI();
      openModal('modal-settings');
    });

    document.getElementById('btn-start-about').addEventListener('click', () => {
      GhostAudio.click();
      openModal('modal-about');
    });
  }

  function enterDesktop() {
    document.getElementById('start-screen').classList.remove('active');
    document.getElementById('desktop-screen').classList.add('active');
    applySettingsToDOM();
    refreshAll();
    openWindow('win-missions');
    showToast(`Bem-vindo, ${GhostStorage.getState().playerName}!`, 'success');
  }

  /* ---------- DESKTOP & WINDOWS ---------- */
  function bindDesktopEvents() {
    document.getElementById('btn-back-home').addEventListener('click', () => {
      GhostAudio.click();
      GhostMinigames.cleanup();
      document.getElementById('desktop-screen').classList.remove('active');
      document.getElementById('start-screen').classList.add('active');
      document.getElementById('btn-continue-sim').disabled = !GhostStorage.hasSavedGame();
    });

    document.querySelectorAll('.dock-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        GhostAudio.click();
        openWindow(btn.getAttribute('data-window'));
      });
    });

    document.querySelectorAll('.win-close').forEach((btn) => {
      btn.addEventListener('click', () => {
        GhostAudio.click();
        const winId = btn.getAttribute('data-close');
        if (winId === 'win-minigame') GhostMinigames.cleanup();
        document.getElementById(winId).classList.remove('active');
      });
    });

    document.querySelectorAll('.filter-pill').forEach((pill) => {
      pill.addEventListener('click', () => {
        GhostAudio.click();
        document.querySelectorAll('.filter-pill').forEach((p) => p.classList.remove('active'));
        pill.classList.add('active');
        missionFilter = pill.getAttribute('data-filter');
        renderMissions();
      });
    });

    document.getElementById('btn-toggle-sound').addEventListener('click', () => {
      const s = GhostStorage.getState();
      s.settings.sound = !s.settings.sound;
      GhostStorage.save();
      applySettingsToDOM();
      if (s.settings.sound) GhostAudio.click();
    });

    document.getElementById('btn-open-settings').addEventListener('click', () => {
      GhostAudio.click();
      syncSettingsUI();
      openModal('modal-settings');
    });
  }

  function openWindow(winId) {
    document.querySelectorAll('.os-window').forEach((w) => w.classList.remove('active'));
    document.querySelectorAll('.dock-btn').forEach((b) => {
      b.classList.toggle('active', b.getAttribute('data-window') === winId);
    });
    const target = document.getElementById(winId);
    if (target) target.classList.add('active');

    if (winId === 'win-missions') renderMissions();
    if (winId === 'win-story') renderStory();
    if (winId === 'win-files') renderFiles();
    if (winId === 'win-skills') renderSkills();
    if (winId === 'win-shop') renderShop();
    if (winId === 'win-ranking') renderRanking();
    if (winId === 'win-terminal') {
      GhostTerminal.updatePrompt();
      setTimeout(() => document.getElementById('terminal-input').focus(), 50);
    }
  }

  function refreshAll() {
    refreshHUD();
    renderMissions();
    renderActivity();
  }

  /* ---------- HUD & PROFILE ---------- */
  function refreshHUD() {
    const s = GhostStorage.getState();
    const needed = GhostStorage.xpForNextLevel(s.level);
    const pct = Math.min(100, Math.round((s.xp / needed) * 100));

    document.getElementById('hud-level').textContent = s.level;
    document.getElementById('hud-xp-text').textContent = `${s.xp} / ${needed}`;
    document.getElementById('hud-xp-fill').style.width = `${pct}%`;
    document.getElementById('hud-credits').textContent = s.credits;
    document.getElementById('hud-rep').textContent = s.reputation;
    document.getElementById('hud-avatar').textContent = s.avatar;
    document.getElementById('hud-name').textContent = s.playerName;

    document.getElementById('profile-avatar').textContent = s.avatar;
    document.getElementById('profile-name').textContent = s.playerName;
    document.getElementById('profile-rank').textContent = GhostStorage.getRankTitle(s.level);
    document.getElementById('profile-missions').textContent = `${s.completedMissions.length} / ${GHOST_DATA.missions.length}`;
    document.getElementById('profile-hints').textContent = s.extraHints;

    const unlockedChapters = GHOST_DATA.chapters.filter((ch) =>
      ch.reqMissions.every((m) => s.completedMissions.includes(m))
    ).length;
    document.getElementById('profile-chapter').textContent = `Cap. ${unlockedChapters}`;
  }

  function renderActivity() {
    const s = GhostStorage.getState();
    const list = document.getElementById('activity-list');
    list.innerHTML = s.activityLog
      .map(
        (item) =>
          `<li class="activity-item"><span class="activity-time">${item.time}</span>${item.text}</li>`
      )
      .join('');
  }

  /* ---------- MISSIONS ---------- */
  function renderMissions() {
    const s = GhostStorage.getState();
    const grid = document.getElementById('missions-grid');
    document.getElementById('missions-progress-text').textContent =
      `${s.completedMissions.length} de ${GHOST_DATA.missions.length} concluídas`;

    const filtered = GHOST_DATA.missions.filter((m) => {
      const done = s.completedMissions.includes(m.id);
      if (missionFilter === 'available') return !done;
      if (missionFilter === 'completed') return done;
      return true;
    });

    grid.innerHTML = '';
    filtered.forEach((m) => {
      const done = s.completedMissions.includes(m.id);
      const locked = s.level < m.requiredLevel;
      const card = document.createElement('div');
      card.className = `mission-card ${done ? 'completed' : ''} ${locked ? 'locked' : ''}`;
      card.innerHTML = `
        <div class="mission-top">
          <span class="mission-num">MISSÃO ${m.num} ${done ? '✔ CONCLUÍDA' : ''}</span>
          <span class="diff-badge ${m.diffClass}">${m.difficulty}</span>
        </div>
        <h3 class="mission-title">${m.name}</h3>
        <p class="mission-desc">${m.description}</p>
        <div class="mission-rewards">
          <span class="xp">+${m.xp} XP</span>
          <span>+₵ ${m.credits}</span>
          <span style="color:var(--neon-purple);">+${m.rep} REP</span>
        </div>
        <button class="cyber-btn ${done ? 'ghost' : 'primary'} small" ${locked ? 'disabled' : ''}>
          ${locked ? `REQUER NÍVEL ${m.requiredLevel}` : done ? 'REJOGAR MISSÃO' : 'INICIAR INVASÃO'}
        </button>
      `;

      if (!locked) {
        card.querySelector('button').addEventListener('click', () => {
          GhostAudio.click();
          openWindow('win-minigame');
          GhostMinigames.launch(m, handleMissionComplete);
        });
      }
      grid.appendChild(card);
    });
  }

  function handleMissionComplete(mission) {
    const s = GhostStorage.getState();
    const firstTime = !s.completedMissions.includes(mission.id);

    if (firstTime) {
      s.completedMissions.push(mission.id);
      const res = GhostStorage.addRewards({
        xp: mission.xp,
        credits: mission.credits,
        rep: mission.rep
      });

      if (mission.unlocksFile && !s.unlockedFiles.includes(mission.unlocksFile)) {
        s.unlockedFiles.push(mission.unlocksFile);
        showToast('Novo arquivo confidencial desbloqueado!', 'success');
      }

      GhostStorage.addActivity(`Missão ${mission.num} (${mission.name}) concluída!`);
      showToast(
        `Missão concluída! +${res.finalXp} XP | +₵ ${res.finalCredits}`,
        'success'
      );
      if (res.leveledUp) {
        GhostAudio.notify();
        showToast(`LEVEL UP! Você alcançou o Nível ${s.level}!`, 'success');
      }
      checkAchievements();
      GhostStorage.save();
    } else {
      showToast('Missão rejogada com sucesso!', 'info');
    }

    refreshAll();
    openWindow('win-missions');
  }

  /* ---------- STORY ---------- */
  function renderStory() {
    const s = GhostStorage.getState();
    const body = document.getElementById('story-body');
    body.innerHTML = GHOST_DATA.chapters
      .map((ch) => {
        const unlocked = ch.reqMissions.every((m) => s.completedMissions.includes(m));
        const chosenId = s.storyChoices[ch.choiceKey];
        const chosenObj = ch.choices.find((c) => c.id === chosenId);

        return `
          <div class="story-chapter ${unlocked ? '' : 'locked'}">
            <h3 style="font-family:var(--font-mono); color:var(--neon-cyan); margin-bottom:8px;">
              ${ch.title} ${unlocked ? '' : '🔒 (Bloqueado)'}
            </h3>
            <p style="font-size:0.9rem; color:var(--text-muted); margin-bottom:10px;">${ch.intro}</p>
            ${
              unlocked
                ? `
                  <p style="font-size:0.88rem; color:var(--neon-green); margin-bottom:10px;">
                    <strong>Revelação:</strong> ${ch.revelation}
                  </p>
                  ${
                    chosenObj
                      ? `<div class="mg-feedback success">Decisão tomada: ${chosenObj.outcome}</div>`
                      : `<div class="story-choices">
                          ${ch.choices
                            .map(
                              (c) =>
                                `<button class="cyber-btn secondary small story-choice-btn" data-ch="${ch.id}" data-choice="${c.id}">${c.label}</button>`
                            )
                            .join('')}
                        </div>`
                  }
                `
                : `<p style="font-family:var(--font-mono); font-size:0.78rem; color:var(--neon-yellow);">Conclua as missões necessárias para desbloquear este capítulo.</p>`
            }
          </div>
        `;
      })
      .join('');

    body.querySelectorAll('.story-choice-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        const ch = GHOST_DATA.chapters.find((c) => c.id === btn.getAttribute('data-ch'));
        const choice = ch.choices.find((c) => c.id === btn.getAttribute('data-choice'));
        s.storyChoices[ch.choiceKey] = choice.id;
        GhostStorage.addRewards({ credits: choice.credits || 0, rep: choice.rep || 0 });
        if (ch.id === 'ch4') {
          s.endingReached = choice.id;
          checkAchievements();
        }
        GhostStorage.addActivity(`Decisão em ${ch.title}.`);
        GhostAudio.success();
        showToast('Decisão registrada na história!', 'success');
        refreshHUD();
        renderActivity();
        renderStory();
      });
    });
  }

  /* ---------- FILES ---------- */
  function renderFiles() {
    const s = GhostStorage.getState();
    const list = document.getElementById('files-list');
    const viewer = document.getElementById('file-viewer');

    list.innerHTML = '';
    GHOST_DATA.files.forEach((f) => {
      const unlocked = s.unlockedFiles.includes(f.id);
      const btn = document.createElement('button');
      btn.className = `file-item ${unlocked ? '' : 'locked'}`;
      btn.innerHTML = `
        <div style="color:${unlocked ? 'var(--neon-cyan)' : 'var(--text-dim)'};">
          ${unlocked ? '📄' : '🔒'} ${f.title}
        </div>
        <div style="font-size:0.7rem; color:var(--text-muted);">${f.tag}</div>
      `;
      if (unlocked) {
        btn.addEventListener('click', () => {
          GhostAudio.click();
          list.querySelectorAll('.file-item').forEach((el) => el.classList.remove('active'));
          btn.classList.add('active');
          viewer.textContent = `=== ${f.title} [${f.tag}] ===\n\n${f.content}`;
        });
      }
      list.appendChild(btn);
    });
  }

  /* ---------- SKILLS ---------- */
  function renderSkills() {
    const s = GhostStorage.getState();
    const body = document.getElementById('skills-body');
    body.innerHTML = `<div class="skills-grid">${GHOST_DATA.skills
      .map(
        (cat) => `
        <div class="skill-cat-card">
          <h3 style="font-family:var(--font-mono); color:var(--neon-cyan);">${cat.icon} ${cat.category}</h3>
          ${cat.nodes
            .map((node) => {
              const unlocked = s.unlockedSkills.includes(node.id);
              return `
                <div class="skill-node ${unlocked ? 'unlocked' : ''}">
                  <div style="display:flex; justify-content:space-between; font-family:var(--font-mono); font-size:0.86rem;">
                    <strong>${node.name}</strong>
                    <span style="color:var(--neon-yellow);">${unlocked ? 'ATIVO' : `₵ ${node.cost}`}</span>
                  </div>
                  <p style="font-size:0.8rem; color:var(--text-muted);">${node.desc}</p>
                  ${
                    unlocked
                      ? ''
                      : `<button class="cyber-btn primary small buy-skill-btn" data-id="${node.id}" data-cost="${node.cost}">DESBLOQUEAR</button>`
                  }
                </div>
              `;
            })
            .join('')}
        </div>
      `
      )
      .join('')}</div>`;

    body.querySelectorAll('.buy-skill-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        const id = btn.getAttribute('data-id');
        const cost = Number(btn.getAttribute('data-cost'));
        if (s.credits < cost) {
          GhostAudio.error();
          showToast('Créditos insuficientes!', 'error');
          return;
        }
        s.credits -= cost;
        s.unlockedSkills.push(id);
        if (id === 'cri-3') s.extraHints += 1;
        if (id === 'ana-3') s.reputation += 25;
        GhostStorage.addActivity(`Habilidade desbloqueada!`);
        GhostStorage.save();
        checkAchievements();
        GhostAudio.success();
        showToast('Habilidade desbloqueada!', 'success');
        refreshHUD();
        renderActivity();
        renderSkills();
      });
    });
  }

  /* ---------- SHOP ---------- */
  function renderShop() {
    const s = GhostStorage.getState();
    const body = document.getElementById('shop-body');
    body.innerHTML = `<div class="shop-grid">${GHOST_DATA.shopItems
      .map((item) => {
        const owned = item.type !== 'consumable' && s.purchasedItems.includes(item.id);
        const equipped =
          (item.type === 'theme' && s.equippedTheme === item.value) ||
          (item.type === 'avatar' && s.avatar === item.value);

        let actionBtn = '';
        if (owned) {
          actionBtn = equipped
            ? `<button class="cyber-btn ghost small" disabled>EQUIPADO</button>`
            : `<button class="cyber-btn secondary small equip-item-btn" data-id="${item.id}">EQUIPAR</button>`;
        } else {
          actionBtn = `<button class="cyber-btn primary small buy-item-btn" data-id="${item.id}">COMPRAR (₵ ${item.price})</button>`;
        }

        return `
          <div class="shop-card">
            <div style="display:flex; justify-content:space-between; align-items:center;">
              <strong style="font-family:var(--font-mono); color:var(--neon-cyan);">${item.name}</strong>
              <span style="font-family:var(--font-mono); font-size:0.75rem; color:var(--neon-purple);">${item.type.toUpperCase()}</span>
            </div>
            <p style="font-size:0.84rem; color:var(--text-muted); flex:1;">${item.desc}</p>
            ${actionBtn}
          </div>
        `;
      })
      .join('')}</div>`;

    body.querySelectorAll('.buy-item-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        const item = GHOST_DATA.shopItems.find((i) => i.id === btn.getAttribute('data-id'));
        if (s.credits < item.price) {
          GhostAudio.error();
          showToast('Créditos insuficientes!', 'error');
          return;
        }
        s.credits -= item.price;
        if (item.type === 'consumable') {
          s.extraHints += item.value;
          showToast(`+${item.value} dicas adicionadas!`, 'success');
        } else {
          s.purchasedItems.push(item.id);
          if (item.type === 'theme') s.equippedTheme = item.value;
          if (item.type === 'avatar') s.avatar = item.value;
          showToast(`${item.name} comprado e equipado!`, 'success');
        }
        GhostStorage.addActivity(`Comprou: ${item.name}`);
        GhostStorage.save();
        applySettingsToDOM();
        GhostAudio.success();
        refreshHUD();
        renderActivity();
        renderShop();
      });
    });

    body.querySelectorAll('.equip-item-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        const item = GHOST_DATA.shopItems.find((i) => i.id === btn.getAttribute('data-id'));
        if (item.type === 'theme') s.equippedTheme = item.value;
        if (item.type === 'avatar') s.avatar = item.value;
        GhostStorage.save();
        applySettingsToDOM();
        GhostAudio.click();
        refreshHUD();
        renderShop();
      });
    });
  }

  /* ---------- ACHIEVEMENTS & RANKING ---------- */
  function checkAchievements() {
    const s = GhostStorage.getState();
    GHOST_DATA.achievements.forEach((ach) => {
      if (!s.unlockedAchievements.includes(ach.id) && ach.check(s)) {
        s.unlockedAchievements.push(ach.id);
        showToast(`🏆 Conquista: ${ach.name}`, 'success');
      }
    });
  }

  function renderRanking() {
    const s = GhostStorage.getState();
    const body = document.getElementById('ranking-body');

    const board = [
      ...GHOST_DATA.npcRanking,
      { name: `${s.playerName} (Você)`, level: s.level, rep: s.reputation, missions: s.completedMissions.length, isPlayer: true }
    ].sort((a, b) => b.rep - a.rep || b.level - a.level);

    body.innerHTML = `
      <h3 style="font-family:var(--font-mono); color:var(--neon-cyan); margin-bottom:10px;">CONQUISTAS DESBLOQUEADAS</h3>
      <div class="shop-grid" style="margin-bottom:22px;">
        ${GHOST_DATA.achievements
          .map((a) => {
            const ok = s.unlockedAchievements.includes(a.id);
            return `
              <div class="ach-card" style="opacity:${ok ? 1 : 0.45}; border-color:${ok ? 'var(--neon-green)' : 'var(--border-dim)'};">
                <strong style="font-family:var(--font-mono); color:${ok ? 'var(--neon-green)' : 'var(--text-muted)'};">
                  ${ok ? '🏆' : '🔒'} ${a.name}
                </strong>
                <p style="font-size:0.82rem; color:var(--text-muted);">${a.desc}</p>
              </div>
            `;
          })
          .join('')}
      </div>

      <h3 style="font-family:var(--font-mono); color:var(--neon-cyan);">RANKING LOCAL DA REDE</h3>
      <table class="rank-table">
        <thead>
          <tr><th>#</th><th>Operador</th><th>Nível</th><th>Missões</th><th>Reputação</th></tr>
        </thead>
        <tbody>
          ${board
            .map(
              (row, i) => `
              <tr class="${row.isPlayer ? 'is-player' : ''}">
                <td>${i + 1}</td>
                <td>${row.name}</td>
                <td>${row.level}</td>
                <td>${row.missions}/10</td>
                <td>${row.rep}</td>
              </tr>
            `
            )
            .join('')}
        </tbody>
      </table>
    `;
  }

  /* ---------- MODALS & SETTINGS ---------- */
  function openModal(id) {
    document.getElementById(id).classList.add('open');
  }
  function closeModal(id) {
    document.getElementById(id).classList.remove('open');
  }

  function syncSettingsUI() {
    const s = GhostStorage.getState();
    document.getElementById('setting-player-name').value = s.playerName;
    document.getElementById('setting-sound').checked = s.settings.sound;
    document.getElementById('setting-particles').checked = s.settings.particles;
    document.getElementById('setting-scanlines').checked = s.settings.scanlines;
  }

  function applySettingsToDOM() {
    const s = GhostStorage.getState();
    GhostAudio.setEnabled(s.settings.sound);
    document.getElementById('btn-toggle-sound').textContent = s.settings.sound ? '🔊' : '🔇';

    document.body.className = s.equippedTheme || 'theme-default';
    if (s.settings.particles) document.body.classList.add('fx-particles');
    if (s.settings.scanlines) document.body.classList.add('fx-scanlines');
  }

  function bindModals() {
    document.querySelectorAll('[data-close-modal]').forEach((btn) => {
      btn.addEventListener('click', () => closeModal(btn.getAttribute('data-close-modal')));
    });

    document.getElementById('btn-save-name').addEventListener('click', () => {
      const val = document.getElementById('setting-player-name').value.trim();
      if (!val) return;
      GhostStorage.getState().playerName = val;
      GhostStorage.save();
      refreshHUD();
      GhostTerminal.updatePrompt();
      showToast('Codinome atualizado!', 'success');
    });

    ['sound', 'particles', 'scanlines'].forEach((key) => {
      document.getElementById(`setting-${key}`).addEventListener('change', (e) => {
        GhostStorage.getState().settings[key] = e.target.checked;
        GhostStorage.save();
        applySettingsToDOM();
      });
    });

    document.getElementById('btn-reset-progress').addEventListener('click', () => {
      openModal('modal-confirm-reset');
    });

    document.getElementById('btn-confirm-reset').addEventListener('click', () => {
      GhostStorage.resetAll();
      closeModal('modal-confirm-reset');
      closeModal('modal-settings');
      GhostMinigames.cleanup();
      document.getElementById('desktop-screen').classList.remove('active');
      document.getElementById('start-screen').classList.add('active');
      document.getElementById('btn-continue-sim').disabled = true;
      applySettingsToDOM();
      showToast('Progresso reiniciado com sucesso.', 'warning');
    });
  }

  /* ---------- TOASTS ---------- */
  function showToast(msg, type = 'info') {
    const container = document.getElementById('toast-container');
    const t = document.createElement('div');
    t.className = `toast ${type}`;
    t.textContent = msg;
    container.appendChild(t);
    setTimeout(() => {
      t.style.opacity = '0';
      setTimeout(() => t.remove(), 250);
    }, 3200);
  }

  /* ---------- PARTICLE BACKGROUND ---------- */
  function initParticles() {
    const canvas = document.getElementById('bg-particles');
    const ctx = canvas.getContext('2d');
    let particles = [];

    function resize() {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    }
    window.addEventListener('resize', resize);
    resize();

    for (let i = 0; i < 42; i++) {
      particles.push({
        x: Math.random() * canvas.width,
        y: Math.random() * canvas.height,
        vx: (Math.random() - 0.5) * 0.45,
        vy: (Math.random() - 0.5) * 0.45,
        r: Math.random() * 1.8 + 0.8
      });
    }

    function frame() {
      if (document.body.classList.contains('fx-particles')) {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        ctx.fillStyle = 'rgba(0, 240, 255, 0.55)';
        ctx.strokeStyle = 'rgba(0, 255, 157, 0.12)';

        for (let i = 0; i < particles.length; i++) {
          const p = particles[i];
          p.x += p.vx;
          p.y += p.vy;
          if (p.x < 0 || p.x > canvas.width) p.vx *= -1;
          if (p.y < 0 || p.y > canvas.height) p.vy *= -1;

          ctx.beginPath();
          ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
          ctx.fill();

          for (let j = i + 1; j < particles.length; j++) {
            const q = particles[j];
            const dist = Math.hypot(p.x - q.x, p.y - q.y);
            if (dist < 120) {
              ctx.beginPath();
              ctx.moveTo(p.x, p.y);
              ctx.lineTo(q.x, q.y);
              ctx.stroke();
            }
          }
        }
      }
      requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);
  }

  return { init, refreshHUD, showToast };
})();

document.addEventListener('DOMContentLoaded', GhostApp.init);
