/* =========================================================
   GHOST // Storage & State Manager
   Gerencia estado do jogador e persistência via localStorage.
   ========================================================= */

const GhostStorage = (() => {
  const STORAGE_KEY = 'ghost_hacker_sim_save_v1';

  function getDefaultState() {
    return {
      initialized: false,
      playerName: 'GhostOperative',
      avatar: '◈',
      level: 1,
      xp: 0,
      credits: 120,
      reputation: 0,
      extraHints: 2,
      completedMissions: [],
      unlockedSkills: [],
      purchasedItems: ['theme-default', 'avatar-default'],
      equippedTheme: 'theme-default',
      unlockedFiles: ['file-01'],
      unlockedAchievements: [],
      storyChoices: {},
      endingReached: null,
      activityLog: [
        { time: 'INÍCIO', text: 'Conexão estabelecida com o nó fantasma.' }
      ],
      settings: {
        sound: true,
        particles: true,
        scanlines: true
      }
    };
  }

  let state = loadRaw();

  function loadRaw() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return getDefaultState();
      const parsed = JSON.parse(raw);
      const def = getDefaultState();
      return {
        ...def,
        ...parsed,
        settings: { ...def.settings, ...(parsed.settings || {}) }
      };
    } catch (e) {
      return getDefaultState();
    }
  }

  function save() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (e) {
      console.warn('Falha ao salvar progresso no localStorage:', e);
    }
  }

  function xpForNextLevel(level) {
    return 100 + (level - 1) * 75;
  }

  function getRankTitle(level) {
    if (level >= 8) return 'Lenda Fantasma // Ghost';
    if (level >= 6) return 'Arquiteto de Intrusão';
    if (level >= 4) return 'Especialista Cyber';
    if (level >= 2) return 'Operador de Rede';
    return 'Iniciante // Script Kiddie';
  }

  function addActivity(text) {
    const now = new Date();
    const hh = String(now.getHours()).padStart(2, '0');
    const mm = String(now.getMinutes()).padStart(2, '0');
    state.activityLog.unshift({ time: `${hh}:${mm}`, text });
    if (state.activityLog.length > 15) {
      state.activityLog = state.activityLog.slice(0, 15);
    }
    save();
  }

  function hasSkill(skillId) {
    return state.unlockedSkills.includes(skillId);
  }

  function addRewards({ xp = 0, credits = 0, rep = 0 }) {
    // Skill bonuses
    let finalXp = xp;
    let finalCredits = credits;
    if (hasSkill('ana-2')) finalXp = Math.round(finalXp * 1.2);
    if (hasSkill('inv-3')) finalCredits = Math.round(finalCredits * 1.25);

    state.xp += finalXp;
    state.credits += finalCredits;
    state.reputation += rep;

    let leveledUp = false;
    while (state.xp >= xpForNextLevel(state.level)) {
      state.xp -= xpForNextLevel(state.level);
      state.level += 1;
      leveledUp = true;
    }
    save();
    return { finalXp, finalCredits, rep, leveledUp };
  }

  return {
    getState() {
      return state;
    },
    hasSavedGame() {
      return state.initialized;
    },
    startNewGame(name) {
      state = getDefaultState();
      state.initialized = true;
      state.playerName = name && name.trim() ? name.trim() : 'GhostOperative';
      addActivity(`Identidade "${state.playerName}" conectada à rede.`);
      save();
      return state;
    },
    resetAll() {
      localStorage.removeItem(STORAGE_KEY);
      state = getDefaultState();
      return state;
    },
    save,
    xpForNextLevel,
    getRankTitle,
    addActivity,
    addRewards,
    hasSkill
  };
})();
