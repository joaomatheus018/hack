/* =========================================================
   GHOST // Virtual Terminal Simulator
   Terminal 100% simulado com comandos fictícios seguros.
   ========================================================= */

const GhostTerminal = (() => {
  let outputEl = null;
  let inputEl = null;
  let promptEl = null;
  let history = [];
  let historyIdx = -1;
  let connectedNode = null;

  function init() {
    outputEl = document.getElementById('terminal-output');
    inputEl = document.getElementById('terminal-input');
    promptEl = document.getElementById('terminal-prompt');
    const form = document.getElementById('terminal-form');

    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const raw = inputEl.value.trim();
      if (!raw) return;
      history.unshift(raw);
      historyIdx = -1;
      inputEl.value = '';
      executeCommand(raw);
    });

    inputEl.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowUp') {
        e.preventDefault();
        if (historyIdx < history.length - 1) {
          historyIdx++;
          inputEl.value = history[historyIdx];
        }
      } else if (e.key === 'ArrowDown') {
        e.preventDefault();
        if (historyIdx > 0) {
          historyIdx--;
          inputEl.value = history[historyIdx];
        } else {
          historyIdx = -1;
          inputEl.value = '';
        }
      } else if (e.key.length === 1) {
        GhostAudio.key();
      }
    });

    document.querySelectorAll('.quick-cmd').forEach((btn) => {
      btn.addEventListener('click', () => {
        const cmd = btn.getAttribute('data-cmd');
        executeCommand(cmd);
        inputEl.focus();
      });
    });

    printWelcome();
  }

  function printWelcome() {
    clear();
    appendLine('GHOST_SHELL v2.4 // Ambiente Virtual Seguro', 'ok');
    appendLine('Digite "help" para listar os comandos disponíveis.', 'sys');
  }

  function clear() {
    if (outputEl) outputEl.innerHTML = '';
  }

  function appendLine(text, cls = '') {
    if (!outputEl) return;
    const div = document.createElement('div');
    div.className = `term-line ${cls}`;
    div.textContent = text;
    outputEl.appendChild(div);
    outputEl.scrollTop = outputEl.scrollHeight;
  }

  function updatePrompt() {
    if (!promptEl) return;
    const s = GhostStorage.getState();
    const user = (s.playerName || 'ghost').toLowerCase().replace(/\s+/g, '');
    const host = connectedNode || 'node';
    promptEl.textContent = `${user}@${host}:~$`;
  }

  function executeCommand(raw) {
    GhostAudio.click();
    updatePrompt();
    appendLine(`${promptEl.textContent} ${raw}`, 'cmd');

    const parts = raw.trim().split(/\s+/);
    const cmd = parts[0].toLowerCase();
    const arg = parts.slice(1).join(' ');
    const state = GhostStorage.getState();

    // Notify active terminal mission if any
    if (window.GhostMinigames && window.GhostMinigames.onTerminalCommand) {
      window.GhostMinigames.onTerminalCommand(raw.trim().toLowerCase());
    }

    switch (cmd) {
      case 'help':
        appendLine('Comandos disponíveis:', 'ok');
        appendLine('  help              - Lista todos os comandos');
        appendLine('  status            - Exibe status do operador e rede');
        appendLine('  whoami            - Mostra sua identidade virtual');
        appendLine('  scan [ip]         - Escaneia nós virtuais fictícios');
        appendLine('  connect [ip]      - Conecta a um nó simulado');
        appendLine('  decrypt <texto>   - Tenta decifrar Cifra de César (-3)');
        appendLine('  ls                - Lista arquivos desbloqueados');
        appendLine('  cat <arquivo>     - Lê um arquivo desbloqueado');
        appendLine('  trace             - Rastreia tráfego da Black Veil');
        appendLine('  clear             - Limpa o terminal');
        break;

      case 'clear':
        clear();
        break;

      case 'whoami':
        appendLine(`Operador: ${state.playerName} | Nível ${state.level} (${GhostStorage.getRankTitle(state.level)})`, 'ok');
        break;

      case 'status':
        appendLine(`--- STATUS DO SISTEMA ---`, 'ok');
        appendLine(`Codinome: ${state.playerName} | Nível: ${state.level} | XP: ${state.xp}/${GhostStorage.xpForNextLevel(state.level)}`);
        appendLine(`Créditos: ₵ ${state.credits} | Reputação: ${state.reputation}`);
        appendLine(`Missões concluídas: ${state.completedMissions.length}/${GHOST_DATA.missions.length}`);
        appendLine(`Nó conectado: ${connectedNode || 'local (VPN Fantasma)'}`);
        if (GhostStorage.hasSkill('ana-1')) {
          appendLine(`[Scanner Profundo ATIVO] Vulnerabilidade detectada em 10.99.0.1 (Proxy Black Veil).`, 'warn');
        }
        break;

      case 'scan': {
        const target = arg || 'rede-local';
        appendLine(`Iniciando varredura simulada em [${target}]...`, 'sys');
        setTimeout(() => {
          appendLine(`+ 10.42.0.12  [ABERTO]  Subservidor Logística (Porta 126)`, 'ok');
          appendLine(`+ 10.99.0.1   [FILTRADO] Proxy Black Veil`, 'warn');
          appendLine(`+ 10.99.9.99  [PROTEGIDO] Núcleo ORACLE`, 'err');
        }, 250);
        break;
      }

      case 'connect':
        if (!arg) {
          appendLine('Uso: connect <ip_simulado> (ex: connect 10.99.0.1)', 'err');
        } else {
          connectedNode = arg;
          updatePrompt();
          appendLine(`Túnel virtual estabelecido com ${arg}. Latência: 14ms.`, 'ok');
        }
        break;

      case 'decrypt':
        if (!arg) {
          appendLine('Uso: decrypt <texto_cifrado>', 'err');
        } else {
          const decoded = arg.toUpperCase().replace(/[A-Z]/g, (c) => {
            const code = c.charCodeAt(0) - 65;
            return String.fromCharCode(((code - 3 + 26) % 26) + 65);
          });
          appendLine(`Resultado (César -3): ${decoded}`, 'ok');
        }
        break;

      case 'ls': {
        const unlocked = GHOST_DATA.files.filter((f) => state.unlockedFiles.includes(f.id));
        unlocked.forEach((f) => appendLine(`  ${f.title}  [${f.tag}]`, 'ok'));
        break;
      }

      case 'cat': {
        if (!arg) {
          appendLine('Uso: cat <nome_do_arquivo>', 'err');
          break;
        }
        const file = GHOST_DATA.files.find(
          (f) => f.title.toLowerCase() === arg.toLowerCase() && state.unlockedFiles.includes(f.id)
        );
        if (!file) {
          appendLine(`Arquivo "${arg}" não encontrado ou bloqueado.`, 'err');
        } else {
          appendLine(`=== ${file.title} ===`, 'ok');
          appendLine(file.content);
        }
        break;
      }

      case 'trace':
        appendLine('Rastreando pacotes da BLACK VEIL...', 'sys');
        appendLine('Rota: Nó Fantasma -> Proxy 10.99.0.1 -> Subterrâneo Setor Sul -> ORACLE', 'warn');
        break;

      case 'ghost':
        appendLine('Somos os fantasmas na máquina. Nenhuma rede é impenetrável.', 'ok');
        break;

      default:
        appendLine(`Comando não reconhecido: "${cmd}". Digite "help".`, 'err');
    }
  }

  return { init, updatePrompt, appendLine };
})();
