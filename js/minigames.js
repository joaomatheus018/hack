/* =========================================================
   GHOST // Minigame Engines
   Implementa todos os desafios jogáveis das 10 missões.
   ========================================================= */

window.GhostMinigames = (() => {
  let activeMission = null;
  let onWinCallback = null;
  let keyHandler = null;
  let terminalHook = null;

  function cleanup() {
    if (keyHandler) {
      document.removeEventListener('keydown', keyHandler);
      keyHandler = null;
    }
    terminalHook = null;
  }

  function launch(mission, onWin) {
    cleanup();
    activeMission = mission;
    onWinCallback = onWin;

    const titleEl = document.getElementById('mg-window-title');
    const bodyEl = document.getElementById('mg-body');
    titleEl.innerHTML = `<span>⚡</span> MISSÃO ${mission.num} // ${mission.name.toUpperCase()}`;

    const state = GhostStorage.getState();
    const autoHint = mission.type === 'decoder' && GhostStorage.hasSkill('cri-2');

    bodyEl.innerHTML = `
      <div class="mg-header-bar">
        <div class="mg-objective"><strong>Objetivo:</strong> ${mission.objective}</div>
        <div style="display:flex; gap:8px; align-items:center;">
          <button id="mg-btn-hint" class="cyber-btn secondary small">
            💡 USAR DICA (${state.extraHints})
          </button>
        </div>
      </div>
      <div id="mg-hint-area" class="mg-hint-box" style="display:${autoHint ? 'block' : 'none'}">
        ${autoHint ? `<strong>Dica automática (Decifrador Nato):</strong> ${mission.hints[0]}` : ''}
      </div>
      <div id="mg-arena" class="mg-arena"></div>
      <div id="mg-feedback"></div>
    `;

    let hintIdx = autoHint ? 1 : 0;
    const hintBtn = document.getElementById('mg-btn-hint');
    const hintArea = document.getElementById('mg-hint-area');

    hintBtn.addEventListener('click', () => {
      const s = GhostStorage.getState();
      if (hintIdx >= mission.hints.length) {
        setFeedback('Todas as dicas desta missão já foram reveladas.', 'info');
        return;
      }
      if (s.extraHints <= 0) {
        GhostAudio.error();
        setFeedback('Sem dicas extras! Compre pacotes de dicas na Loja.', 'error');
        return;
      }
      s.extraHints -= 1;
      GhostStorage.save();
      GhostApp.refreshHUD();
      hintBtn.textContent = `💡 USAR DICA (${s.extraHints})`;
      hintArea.style.display = 'block';
      hintArea.innerHTML = `<strong>Dica ${hintIdx + 1}:</strong> ${mission.hints[hintIdx]}`;
      hintIdx++;
      GhostAudio.notify();
    });

    const arena = document.getElementById('mg-arena');

    switch (mission.type) {
      case 'password':
        renderPasswordGame(arena, mission);
        break;
      case 'decoder':
        renderDecoderGame(arena, mission);
        break;
      case 'logic':
        renderLogicGame(arena, mission);
        break;
      case 'maze':
        renderMazeGame(arena, mission);
        break;
      case 'sequence':
        renderSequenceGame(arena, mission);
        break;
      case 'terminal_mission':
        renderTerminalMission(arena, mission);
        break;
    }
  }

  function setFeedback(msg, type = 'info') {
    const fb = document.getElementById('mg-feedback');
    if (!fb) return;
    fb.className = `mg-feedback ${type}`;
    fb.textContent = msg;
  }

  function triggerWin() {
    cleanup();
    GhostAudio.success();
    setFeedback(activeMission.completionMsg, 'success');
    const arena = document.getElementById('mg-arena');
    const doneBtn = document.createElement('button');
    doneBtn.className = 'cyber-btn primary';
    doneBtn.textContent = 'CONCLUIR MISSÃO & COLETAR RECOMPENSAS';
    doneBtn.addEventListener('click', () => {
      if (onWinCallback) onWinCallback(activeMission);
    });
    arena.appendChild(doneBtn);
  }

  /* ---------- 1. PASSWORD CRACKER ---------- */
  function renderPasswordGame(arena, mission) {
    const secret = mission.config.secret;
    const bonusAttempts = GhostStorage.hasSkill('cri-1') ? 2 : 0;
    let attemptsLeft = mission.config.maxAttempts + bonusAttempts;

    arena.innerHTML = `
      <p style="color:var(--text-muted); font-size:0.88rem;">${mission.config.clue}</p>
      <div style="font-family:var(--font-mono); font-size:0.84rem; color:var(--neon-cyan);">
        Tentativas restantes: <strong id="pw-attempts">${attemptsLeft}</strong>
        <span style="color:var(--text-muted); margin-left:10px;">(Verde = posição exata | Amarelo = dígito existe)</span>
      </div>
      <form id="pw-form" style="display:flex; gap:10px; max-width:340px;">
        <input type="text" id="pw-input" class="cyber-input" maxlength="${secret.length}" placeholder="Digite ${secret.length} dígitos" autocomplete="off" />
        <button type="submit" class="cyber-btn primary">TESTAR</button>
      </form>
      <div id="pw-history" class="cracker-history"></div>
    `;

    const form = document.getElementById('pw-form');
    const input = document.getElementById('pw-input');
    const hist = document.getElementById('pw-history');
    const attEl = document.getElementById('pw-attempts');
    input.focus();

    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const guess = input.value.trim();
      if (guess.length !== secret.length || !/^\d+$/.test(guess)) {
        GhostAudio.error();
        setFeedback(`Digite exatamente ${secret.length} dígitos numéricos.`, 'error');
        return;
      }

      const row = document.createElement('div');
      row.className = 'cracker-row';
      for (let i = 0; i < secret.length; i++) {
        const span = document.createElement('span');
        span.className = 'digit-pill';
        span.textContent = guess[i];
        if (guess[i] === secret[i]) {
          span.classList.add('exact');
        } else if (secret.includes(guess[i])) {
          span.classList.add('present');
        } else {
          span.classList.add('miss');
        }
        row.appendChild(span);
      }
      hist.prepend(row);
      input.value = '';

      if (guess === secret) {
        form.querySelector('button').disabled = true;
        input.disabled = true;
        triggerWin();
        return;
      }

      attemptsLeft--;
      attEl.textContent = attemptsLeft;
      GhostAudio.error();

      if (attemptsLeft <= 0) {
        setFeedback('Tentativas esgotadas! O sistema reiniciou o cofre. Tente novamente.', 'error');
        form.querySelector('button').disabled = true;
        input.disabled = true;
        const retry = document.createElement('button');
        retry.type = 'button';
        retry.className = 'cyber-btn secondary';
        retry.textContent = 'REINICIAR TENTATIVA';
        retry.addEventListener('click', () => launch(mission, onWinCallback));
        arena.appendChild(retry);
      } else {
        setFeedback('Senha incorreta. Analise os blocos coloridos e tente novamente.', 'info');
      }
    });
  }

  /* ---------- 2. DECODER ---------- */
  function renderDecoderGame(arena, mission) {
    const { displayCipher, answer, note, mode } = mission.config;
    arena.innerHTML = `
      <p style="color:var(--text-muted); font-size:0.88rem;">${note}</p>
      <div class="cipher-box">${displayCipher}</div>
      ${mode === 'caesar' ? `
        <div style="display:flex; align-items:center; gap:10px; flex-wrap:wrap; font-family:var(--font-mono); font-size:0.82rem;">
          <span>Simulador de César (deslocamento -3):</span>
          <span id="caesar-preview" style="color:var(--neon-cyan);">A→X, B→Y, C→Z, D→A...</span>
        </div>
      ` : ''}
      <form id="dec-form" style="display:flex; gap:10px; flex-wrap:wrap;">
        <input type="text" id="dec-input" class="cyber-input" style="flex:1; min-width:220px;" placeholder="Digite a mensagem decifrada..." autocomplete="off" />
        <button type="submit" class="cyber-btn primary">VALIDAR</button>
      </form>
    `;

    const form = document.getElementById('dec-form');
    const input = document.getElementById('dec-input');
    input.focus();

    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const val = input.value.trim().toUpperCase();
      if (val === answer.toUpperCase()) {
        form.querySelector('button').disabled = true;
        input.disabled = true;
        triggerWin();
      } else {
        GhostAudio.error();
        setFeedback('Decodificação incorreta. Verifique letras, espaços ou underscores.', 'error');
      }
    });
  }

  /* ---------- 3. LOGIC PUZZLE ---------- */
  function renderLogicGame(arena, mission) {
    const { prompt, options, answer } = mission.config;
    arena.innerHTML = `
      <div class="cipher-box">${prompt}</div>
      <div class="logic-options" id="logic-opts"></div>
    `;

    const optsEl = document.getElementById('logic-opts');
    options.forEach((opt) => {
      const btn = document.createElement('button');
      btn.className = 'cyber-btn';
      btn.textContent = `PORTA ${opt}`;
      btn.addEventListener('click', () => {
        if (opt === answer) {
          optsEl.querySelectorAll('button').forEach((b) => (b.disabled = true));
          triggerWin();
        } else {
          GhostAudio.error();
          setFeedback(`Porta ${opt} recusada pelo servidor. Analise o padrão novamente.`, 'error');
        }
      });
      optsEl.appendChild(btn);
    });
  }

  /* ---------- 4. FIREWALL MAZE ---------- */
  function renderMazeGame(arena, mission) {
    const { size, start, goal, walls } = mission.config;
    let pos = [...start];
    let visited = new Set([`${pos[0]},${pos[1]}`]);
    let shield = GhostStorage.hasSkill('inv-2') ? 1 : 0;
    let finished = false;

    const wallSet = new Set(walls.map(([r, c]) => `${r},${c}`));

    arena.innerHTML = `
      <div style="display:flex; justify-content:space-between; font-family:var(--font-mono); font-size:0.82rem; color:var(--text-muted);">
        <span>Use as setas, WASD ou clique em células adjacentes.</span>
        <span id="maze-shield" style="color:var(--neon-cyan);">Escudo Passo Fantasma: ${shield}</span>
      </div>
      <div id="maze-grid" class="maze-grid" style="grid-template-columns: repeat(${size}, 1fr); width:min(100%, ${size * 56}px);"></div>
      <div class="dpad">
        <div></div><button type="button" class="cyber-btn small" data-dir="-1,0">▲</button><div></div>
        <button type="button" class="cyber-btn small" data-dir="0,-1">◀</button>
        <button type="button" class="cyber-btn small" data-dir="1,0">▼</button>
        <button type="button" class="cyber-btn small" data-dir="0,1">▶</button>
      </div>
    `;

    const gridEl = document.getElementById('maze-grid');

    function draw() {
      gridEl.innerHTML = '';
      for (let r = 0; r < size; r++) {
        for (let c = 0; c < size; c++) {
          const cell = document.createElement('button');
          cell.type = 'button';
          cell.className = 'maze-cell';
          const key = `${r},${c}`;
          if (r === pos[0] && c === pos[1]) {
            cell.classList.add('player');
            cell.textContent = '◈';
          } else if (r === goal[0] && c === goal[1]) {
            cell.classList.add('goal');
            cell.textContent = '★';
          } else if (wallSet.has(key)) {
            cell.classList.add('wall');
            cell.textContent = '✖';
          } else if (visited.has(key)) {
            cell.classList.add('visited');
            cell.textContent = '·';
          }
          cell.addEventListener('click', () => {
            const dr = r - pos[0];
            const dc = c - pos[1];
            if (Math.abs(dr) + Math.abs(dc) === 1) move(dr, dc);
          });
          gridEl.appendChild(cell);
        }
      }
    }

    function move(dr, dc) {
      if (finished) return;
      const nr = pos[0] + dr;
      const nc = pos[1] + dc;
      if (nr < 0 || nr >= size || nc < 0 || nc >= size) return;

      const key = `${nr},${nc}`;
      if (wallSet.has(key)) {
        GhostAudio.error();
        if (shield > 0) {
          shield--;
          document.getElementById('maze-shield').textContent = `Escudo Passo Fantasma: ${shield}`;
          setFeedback('Colisão absorvida pelo Escudo Passo Fantasma!', 'info');
          return;
        }
        pos = [...start];
        visited = new Set([`${pos[0]},${pos[1]}`]);
        setFeedback('Bloqueio atingido! Pacote reiniciado no ponto inicial.', 'error');
        draw();
        return;
      }

      GhostAudio.click();
      pos = [nr, nc];
      visited.add(key);
      draw();

      if (nr === goal[0] && nc === goal[1]) {
        finished = true;
        triggerWin();
      }
    }

    arena.querySelectorAll('.dpad button').forEach((btn) => {
      btn.addEventListener('click', () => {
        const [dr, dc] = btn.getAttribute('data-dir').split(',').map(Number);
        move(dr, dc);
      });
    });

    keyHandler = (e) => {
      const map = {
        ArrowUp: [-1, 0], w: [-1, 0], W: [-1, 0],
        ArrowDown: [1, 0], s: [1, 0], S: [1, 0],
        ArrowLeft: [0, -1], a: [0, -1], A: [0, -1],
        ArrowRight: [0, 1], d: [0, 1], D: [0, 1]
      };
      if (map[e.key]) {
        e.preventDefault();
        move(...map[e.key]);
      }
    };
    document.addEventListener('keydown', keyHandler);
    draw();
  }

  /* ---------- 5. CODE SEQUENCE MEMORY ---------- */
  function renderSequenceGame(arena, mission) {
    const rounds = mission.config.rounds;
    const symbols = [
      { label: '0xA1', color: 'var(--neon-green)' },
      { label: '0xB2', color: 'var(--neon-cyan)' },
      { label: '0xC3', color: 'var(--neon-purple)' },
      { label: '0xF4', color: 'var(--neon-yellow)' }
    ];

    let currentRound = 0;
    let sequence = [];
    let userIndex = 0;
    let acceptingInput = false;

    const speedMs = GhostStorage.hasSkill('inv-1') ? 720 : 520;

    arena.innerHTML = `
      <div style="display:flex; justify-content:space-between; align-items:center; font-family:var(--font-mono); font-size:0.86rem;">
        <span>Rodada: <strong id="seq-round">1 / ${rounds.length}</strong></span>
        <button id="seq-start-btn" class="cyber-btn secondary small">INICIAR SEQUÊNCIA</button>
      </div>
      <div class="seq-pads" id="seq-pads"></div>
    `;

    const padsEl = document.getElementById('seq-pads');
    const startBtn = document.getElementById('seq-start-btn');
    const roundEl = document.getElementById('seq-round');

    const padButtons = symbols.map((sym, idx) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'seq-pad';
      btn.style.color = sym.color;
      btn.style.borderColor = sym.color;
      btn.textContent = sym.label;
      btn.addEventListener('click', () => handlePadClick(idx));
      padsEl.appendChild(btn);
      return btn;
    });

    function flashPad(idx) {
      const btn = padButtons[idx];
      btn.classList.add('lit');
      GhostAudio.click();
      setTimeout(() => btn.classList.remove('lit'), speedMs * 0.6);
    }

    function playRound() {
      acceptingInput = false;
      userIndex = 0;
      roundEl.textContent = `${currentRound + 1} / ${rounds.length}`;
      const len = rounds[currentRound];
      sequence = Array.from({ length: len }, () => Math.floor(Math.random() * 4));

      setFeedback('Observe a sequência...', 'info');
      sequence.forEach((padIdx, i) => {
        setTimeout(() => {
          flashPad(padIdx);
          if (i === sequence.length - 1) {
            setTimeout(() => {
              acceptingInput = true;
              setFeedback('Sua vez! Repita a sequência.', 'info');
            }, speedMs * 0.65);
          }
        }, (i + 1) * speedMs);
      });
    }

    function handlePadClick(idx) {
      if (!acceptingInput) return;
      flashPad(idx);

      if (idx !== sequence[userIndex]) {
        acceptingInput = false;
        GhostAudio.error();
        setFeedback('Sequência incorreta! Clique em "INICIAR SEQUÊNCIA" para tentar novamente.', 'error');
        startBtn.disabled = false;
        return;
      }

      userIndex++;
      if (userIndex === sequence.length) {
        acceptingInput = false;
        currentRound++;
        if (currentRound >= rounds.length) {
          startBtn.disabled = true;
          triggerWin();
        } else {
          GhostAudio.notify();
          setFeedback('Rodada concluída! Preparando próxima...', 'success');
          setTimeout(playRound, 800);
        }
      }
    }

    startBtn.addEventListener('click', () => {
      startBtn.disabled = true;
      currentRound = 0;
      playRound();
    });
  }

  /* ---------- 6. TERMINAL INTRUSION MISSION ---------- */
  function renderTerminalMission(arena, mission) {
    const steps = mission.config.steps;
    let stepIdx = 0;

    arena.innerHTML = `
      <p style="font-size:0.88rem; color:var(--text-muted);">
        Execute os comandos abaixo no console simulado desta missão:
      </p>
      <ul id="tm-steps" style="list-style:none; display:flex; flex-direction:column; gap:6px; font-family:var(--font-mono); font-size:0.84rem;"></ul>
      <form id="tm-form" style="display:flex; gap:8px;">
        <span style="font-family:var(--font-mono); color:var(--neon-green); align-self:center;">ghost@intrusion:~$</span>
        <input type="text" id="tm-input" class="cyber-input" style="flex:1;" placeholder="Digite o comando do passo atual..." autocomplete="off" />
        <button type="submit" class="cyber-btn primary small">EXEC</button>
      </form>
      <div id="tm-log" style="font-family:var(--font-mono); font-size:0.8rem; color:var(--neon-cyan); min-height:56px;"></div>
    `;

    const stepsEl = document.getElementById('tm-steps');
    const form = document.getElementById('tm-form');
    const input = document.getElementById('tm-input');
    const logEl = document.getElementById('tm-log');

    function renderSteps() {
      stepsEl.innerHTML = steps
        .map((st, i) => {
          const done = i < stepIdx;
          const curr = i === stepIdx;
          const color = done ? 'var(--neon-green)' : curr ? 'var(--neon-cyan)' : 'var(--text-dim)';
          const mark = done ? '[OK]' : curr ? '[>>]' : '[  ]';
          return `<li style="color:${color};">${mark} ${st.desc} — <code>${st.cmd}</code></li>`;
        })
        .join('');
    }

    renderSteps();
    input.focus();

    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const val = input.value.trim().toLowerCase();
      input.value = '';
      if (!val) return;

      if (val === steps[stepIdx].cmd) {
        GhostAudio.notify();
        logEl.textContent = `> Comando "${val}" executado com sucesso.`;
        stepIdx++;
        renderSteps();
        if (stepIdx >= steps.length) {
          form.querySelector('button').disabled = true;
          input.disabled = true;
          triggerWin();
        }
      } else {
        GhostAudio.error();
        setFeedback(`Comando inesperado. Passo atual exige: ${steps[stepIdx].cmd}`, 'error');
      }
    });
  }

  return {
    launch,
    cleanup,
    onTerminalCommand(cmd) {
      if (terminalHook) terminalHook(cmd);
    }
  };
})();
