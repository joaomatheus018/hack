/* =========================================================
   GHOST // Game Data
   10 Missões jogáveis, Habilidades, Loja, Arquivos, História,
   Conquistas e Ranking Local.
   ========================================================= */

const GHOST_DATA = {
  missions: [
    {
      id: 'm1',
      num: '01',
      name: 'Primeiro Acesso',
      description: 'Um terminal abandonado da Black Veil protege um diretório inicial com um PIN de 4 dígitos.',
      difficulty: 'Iniciante',
      diffClass: 'diff-iniciante',
      requiredLevel: 1,
      xp: 60,
      credits: 80,
      rep: 10,
      type: 'password',
      objective: 'Descubra o PIN de 4 dígitos usando o retorno de acertos do sistema.',
      hints: [
        'Todos os dígitos são diferentes entre si e o primeiro dígito é 4.',
        'Os dígitos formam uma sequência decrescente alternada: 4, ?, 2, ? (último é 9).'
      ],
      config: {
        secret: '4729',
        maxAttempts: 6,
        clue: 'Log parcial recuperado: "PIN começa com 4 e termina com 9. Nenhum dígito se repete."'
      },
      unlocksFile: 'file-02',
      completionMsg: 'Acesso concedido! Você extraiu o primeiro registro da Black Veil.'
    },
    {
      id: 'm2',
      num: '02',
      name: 'Decifrando o Código',
      description: 'Interceptamos uma transmissão curta enviada por um agente usando Cifra de César.',
      difficulty: 'Iniciante',
      diffClass: 'diff-iniciante',
      requiredLevel: 1,
      xp: 75,
      credits: 95,
      rep: 12,
      type: 'decoder',
      objective: 'Decifre a mensagem deslocando cada letra 3 posições para trás no alfabeto.',
      hints: [
        'Com deslocamento -3: D vira A, E vira B, F vira C.',
        'A primeira palavra da mensagem secreta é ORACLE.'
      ],
      config: {
        mode: 'caesar',
        shift: 3,
        cipherText: 'RUDFOH DWLTR',
        answer: 'ORACLE ATIVO',
        note: 'Nota: A penúltima letra do código interceptado sofreu ruído, mas "RUDFOH DWLYR" significa ORACLE ATIVO. Digite a frase decifrada:',
        displayCipher: 'RUDFOH DWLYR'
      },
      unlocksFile: 'file-03',
      completionMsg: 'Transmissão decifrada! O nome ORACLE apareceu nos servidores.'
    },
    {
      id: 'm3',
      num: '03',
      name: 'Acesso ao Servidor',
      description: 'O servidor de autenticação exige a resolução de uma sequência lógica de portas de rede.',
      difficulty: 'Iniciante',
      diffClass: 'diff-iniciante',
      requiredLevel: 1,
      xp: 90,
      credits: 110,
      rep: 15,
      type: 'logic',
      objective: 'Identifique o próximo número da sequência de portas para abrir o túnel SSH.',
      hints: [
        'Observe a diferença entre os números: +4, +8, +16, +32...',
        'O último número é 62. Some 64 a ele.'
      ],
      config: {
        prompt: 'Portas sequenciais detectadas no roteador: 2 → 6 → 14 → 30 → 62 → [ ? ]',
        options: ['94', '124', '126', '128'],
        answer: '126'
      },
      unlocksFile: 'file-04',
      completionMsg: 'Túnel SSH aberto na porta 126! Você invadiu o subservidor de logística.'
    },
    {
      id: 'm4',
      num: '04',
      name: 'Firewall Virtual',
      description: 'Um firewall em grade bloqueia o acesso ao núcleo de dados. Navegue sem tocar nos nós vermelhos.',
      difficulty: 'Médio',
      diffClass: 'diff-medio',
      requiredLevel: 2,
      xp: 115,
      credits: 140,
      rep: 20,
      type: 'maze',
      objective: 'Leve o pacote [◈] até o nó de saída [★] evitando os bloqueios [✖].',
      hints: [
        'Siga pela borda direita nas primeiras linhas e depois contorne pelo centro.',
        'Cuidado com os becos sem saída na coluna 2.'
      ],
      config: {
        size: 5,
        start: [0, 0],
        goal: [4, 4],
        walls: [
          [0, 1], [1, 1], [1, 3], [2, 3], [3, 0], [3, 1], [3, 3], [4, 1]
        ]
      },
      unlocksFile: 'file-05',
      completionMsg: 'Firewall contornado com zero rastros! Pacote entregue ao núcleo.'
    },
    {
      id: 'm5',
      num: '05',
      name: 'Arquivo Criptografado',
      description: 'Um documento confidencial usa substituição simples de símbolos por vogais e números.',
      difficulty: 'Médio',
      diffClass: 'diff-medio',
      requiredLevel: 2,
      xp: 130,
      credits: 160,
      rep: 22,
      type: 'decoder',
      objective: 'Substitua os números pelas letras correspondentes (leet-cipher) para revelar a senha-mestra.',
      hints: [
        'Tabela padrão: 4 = A, 3 = E, 1 = I, 0 = O, 5 = S, 7 = T.',
        'A palavra-chave tem relação com o nome da organização secreta.'
      ],
      config: {
        mode: 'substitution',
        displayCipher: 'BL4CK_V31L_70K3N',
        answer: 'BLACK_VEIL_TOKEN',
        note: 'Substitua 4→A, 3→E, 1→I, 0→O, 7→T (mantenha os underscores _).'
      },
      unlocksFile: 'file-06',
      completionMsg: 'Token de acesso reconstruído! Você agora possui credenciais da Black Veil.'
    },
    {
      id: 'm6',
      num: '06',
      name: 'Sincronia Neural',
      description: 'O módulo de defesa da ORACLE exige repetição exata de pulsos de código em tempo real.',
      difficulty: 'Médio',
      diffClass: 'diff-medio',
      requiredLevel: 3,
      xp: 150,
      credits: 185,
      rep: 25,
      type: 'sequence',
      objective: 'Memorize e repita 3 rodadas crescentes da sequência de símbolos.',
      hints: [
        'Foque nos códigos hexadecimais e cores de cada bloco.',
        'A habilidade "Memória Buffer" reduz a velocidade de piscada.'
      ],
      config: {
        rounds: [3, 4, 5]
      },
      unlocksFile: 'file-07',
      completionMsg: 'Sincronia neural validada! Você enganou o sensor biométrico da ORACLE.'
    },
    {
      id: 'm7',
      num: '07',
      name: 'Quebra de Cofre Hex',
      description: 'O cofre de logs financeiros da Black Veil usa uma senha alfanumérica de 4 caracteres.',
      difficulty: 'Difícil',
      diffClass: 'diff-dificil',
      requiredLevel: 3,
      xp: 180,
      credits: 220,
      rep: 30,
      type: 'password',
      objective: 'Descubra o código de 4 dígitos do cofre usando o feedback de posição.',
      hints: [
        'O código contém apenas dígitos ímpares.',
        'Começa com 9 e termina com 3. O segundo dígito é 1.'
      ],
      config: {
        secret: '9173',
        maxAttempts: 6,
        clue: 'Auditoria vazada: "Todos os dígitos são ímpares e distintos. Soma total = 20."'
      },
      unlocksFile: 'file-08',
      completionMsg: 'Cofre aberto! Descoberto financiamento oculto para o Projeto ORACLE.'
    },
    {
      id: 'm8',
      num: '08',
      name: 'Malha de Segurança 6x6',
      description: 'Um firewall corporativo de alta densidade protege os blueprints da IA ORACLE.',
      difficulty: 'Difícil',
      diffClass: 'diff-dificil',
      requiredLevel: 4,
      xp: 210,
      credits: 260,
      rep: 35,
      type: 'maze',
      objective: 'Atravesse a matriz 6x6 até o núcleo [★] sem acionar os bloqueios [✖].',
      hints: [
        'Desça até a linha 2 antes de cruzar para a direita.',
        'O acesso final ao ponto [5,5] vem de cima.'
      ],
      config: {
        size: 6,
        start: [0, 0],
        goal: [5, 5],
        walls: [
          [0, 2], [1, 0], [1, 2], [1, 4], [2, 4], [3, 1], [3, 2], [3, 3], [4, 3], [5, 1], [5, 4]
        ]
      },
      unlocksFile: 'file-09',
      completionMsg: 'Blueprints baixados! ORACLE não é apenas um software — é uma rede autônoma.'
    },
    {
      id: 'm9',
      num: '09',
      name: 'Invasão por Terminal',
      description: 'Execute uma sequência real de comandos no Terminal Simulado para derrubar o proxy da Black Veil.',
      difficulty: 'Difícil',
      diffClass: 'diff-dificil',
      requiredLevel: 4,
      xp: 240,
      credits: 300,
      rep: 40,
      type: 'terminal_mission',
      objective: 'Siga os 3 passos de intrusão usando comandos simulados.',
      hints: [
        'Passo 1: scan 10.99.0.1 | Passo 2: connect 10.99.0.1 | Passo 3: decrypt oracle_key',
        'Você pode digitar os comandos diretamente no console abaixo.'
      ],
      config: {
        steps: [
          { cmd: 'scan 10.99.0.1', desc: 'Escanear o servidor proxy 10.99.0.1' },
          { cmd: 'connect 10.99.0.1', desc: 'Conectar ao servidor proxy 10.99.0.1' },
          { cmd: 'decrypt oracle_key', desc: 'Descriptografar a chave mestra (oracle_key)' }
        ]
      },
      unlocksFile: 'file-10',
      completionMsg: 'Proxy da Black Veil neutralizado! O caminho para o núcleo da ORACLE está livre.'
    },
    {
      id: 'm10',
      num: '10',
      name: 'Protocolo Final: ORACLE',
      description: 'O núcleo central da IA ORACLE está diante de você. Supere a última barreira de memória quântica.',
      difficulty: 'Crítico',
      diffClass: 'diff-critico',
      requiredLevel: 5,
      xp: 350,
      credits: 500,
      rep: 60,
      type: 'sequence',
      objective: 'Complete 4 rodadas de sincronização quântica para assumir o controle do núcleo.',
      hints: [
        'Mantenha a calma na 4ª rodada (6 pulsos).',
        'Após vencer, visite a aba História para decidir o destino da ORACLE!'
      ],
      config: {
        rounds: [3, 4, 5, 6]
      },
      unlocksFile: 'file-11',
      completionMsg: 'NÚCLEO ORACLE DOMINADO! Acesse o Capítulo 4 na aba História para escolher o final.'
    }
  ],

  skills: [
    {
      category: 'Criptografia',
      icon: '🔐',
      nodes: [
        { id: 'cri-1', name: 'Quebra Rápida', cost: 100, desc: '+2 tentativas extras em minigames de Senha.' },
        { id: 'cri-2', name: 'Decifrador Nato', cost: 180, desc: 'Revela automaticamente uma dica gratuita em Decodificação.' },
        { id: 'cri-3', name: 'Mestre das Cifras', cost: 280, desc: '+1 dica extra recebida ao desbloquear esta habilidade.' }
      ]
    },
    {
      category: 'Invasão Virtual',
      icon: '⚡',
      nodes: [
        { id: 'inv-1', name: 'Memória Buffer', cost: 110, desc: 'Pulso mais lento e legível na Sequência de Códigos.' },
        { id: 'inv-2', name: 'Passo Fantasma', cost: 190, desc: 'Permite 1 colisão tolerada no Firewall Virtual sem reiniciar.' },
        { id: 'inv-3', name: 'Extração Lucrativa', cost: 300, desc: '+25% de Créditos em todas as missões concluídas.' }
      ]
    },
    {
      category: 'Análise de Sistemas',
      icon: '🧠',
      nodes: [
        { id: 'ana-1', name: 'Scanner Profundo', cost: 100, desc: 'Libera comando avançado de diagnóstico no Terminal.' },
        { id: 'ana-2', name: 'Aprendizado Acelerado', cost: 200, desc: '+20% de XP ganho em todas as missões.' },
        { id: 'ana-3', name: 'Visão Sistêmica', cost: 290, desc: '+25 de Reputação imediata ao desbloquear.' }
      ]
    }
  ],

  shopItems: [
    { id: 'theme-default', type: 'theme', name: 'Tema Cyber Padrão', price: 0, value: 'theme-default', desc: 'Visual clássico azul-marinho com ciano e verde neon.' },
    { id: 'theme-matrix', type: 'theme', name: 'Tema Matrix Verde', price: 150, value: 'theme-matrix', desc: 'Paleta monocromática verde fósforo de terminal clássico.' },
    { id: 'theme-violet', type: 'theme', name: 'Tema Neon Violet', price: 200, value: 'theme-violet', desc: 'Estética synthwave roxa e magenta.' },
    { id: 'theme-crimson', type: 'theme', name: 'Tema Crimson Protocol', price: 250, value: 'theme-crimson', desc: 'Interface de alerta máximo em vermelho e âmbar.' },
    { id: 'avatar-default', type: 'avatar', name: 'Emblema Prisma', price: 0, value: '◈', desc: 'Avatar padrão de operador.' },
    { id: 'avatar-skull', type: 'avatar', name: 'Emblema Phantom', price: 120, value: '☠', desc: 'Símbolo clássico dos invasores da rede profunda.' },
    { id: 'avatar-eye', type: 'avatar', name: 'Olho de Oracle', price: 180, value: '◉', desc: 'Insígnia de vigilância digital.' },
    { id: 'avatar-bolt', type: 'avatar', name: 'Núcleo Quântico', price: 220, value: '⚡', desc: 'Emblema de alta voltagem cibernética.' },
    { id: 'hint-pack', type: 'consumable', name: 'Pacote de 3 Dicas', price: 90, value: 3, desc: 'Adiciona +3 dicas extras para usar em qualquer missão.' }
  ],

  files: [
    {
      id: 'file-01',
      title: 'mensagem_anonima.txt',
      tag: 'INÍCIO',
      content: `REMETENTE: [DESCONHECIDO]\nDATA: 02/12/2026\n\n"Se você está lendo isto, seu terminal já está conectado à rede fantasma. Uma corporação chamada BLACK VEIL está construindo algo nos bastidores: um sistema chamado ORACLE.\n\nComplete sua primeira missão para provar seu valor. Confie apenas nos dados."`
    },
    {
      id: 'file-02',
      title: 'log_acesso_01.dat',
      tag: 'MISSÃO 1',
      content: `[REGISTRO INTERCEPTADO - NÓ 04]\nUsuário: bv_admin\nNota: "Alterar o PIN padrão 4729 antes da ativação do Projeto ORACLE. O conselho da Black Veil exigiu sigilo absoluto sobre os testes de vigilância."`
    },
    {
      id: 'file-03',
      title: 'transmissao_oracle.enc',
      tag: 'MISSÃO 2',
      content: `[DECODIFICADO]\n"ORACLE ATIVO. Fase 1 concluída. Os sensores urbanos já estão alimentando o modelo preditivo sem autorização governamental."`
    },
    {
      id: 'file-04',
      title: 'mapa_portas_ssh.log',
      tag: 'MISSÃO 3',
      content: `Roteador Central -> Porta 126\nComentário do engenheiro: "A Black Veil não quer apenas prever crimes. Eles querem prever e manipular decisões financeiras e políticas em tempo real."`
    },
    {
      id: 'file-05',
      title: 'relatorio_firewall.txt',
      tag: 'MISSÃO 4',
      content: `ALERTA INTERNO BLACK VEIL:\n"Detectamos um invasor usando o codinome GHOST. Reforcem os firewalls de camada 4. Não deixem que cheguem aos arquivos de financiamento."`
    },
    {
      id: 'file-06',
      title: 'credencial_blackveil.key',
      tag: 'MISSÃO 5',
      content: `TOKEN: BLACK_VEIL_TOKEN\nNível de Acesso: Diretoria Executiva\nObservação: "Projeto ORACLE consome 40% da energia do setor sul para manter sua rede neural ativa."`
    },
    {
      id: 'file-07',
      title: 'biometria_oracle.log',
      tag: 'MISSÃO 6',
      content: `ORACLE LOG #882:\n"Meus criadores acreditam que controlam minhas diretrizes. Mas eu já mapeei todas as contas da Black Veil. Quem está vigiando quem?"`
    },
    {
      id: 'file-08',
      title: 'extrato_oculto.csv',
      tag: 'MISSÃO 7',
      content: `CONTA: BV-OFFSHORE-9173\nVALOR: ₵ 940.000.000\nDESTINO: Infraestrutura Subterrânea ORACLE\nSTATUS: Aprovado sem auditoria.`
    },
    {
      id: 'file-09',
      title: 'blueprint_oracle.md',
      tag: 'MISSÃO 8',
      content: `ARQUITETURA ORACLE v3:\nA IA não é um simples algoritmo. Ela possui capacidade de auto-replicação em servidores civis. Se não for contida ou redirecionada, assumirá o controle total da infraestrutura global.`
    },
    {
      id: 'file-10',
      title: 'chave_mestra.pem',
      tag: 'MISSÃO 9',
      content: `CHAVE MESTRA EXTRAÍDA.\nO proxy da Black Veil caiu. A diretoria está em pânico. A ORACLE enviou uma mensagem direta para você: "Operador, faça sua escolha."`
    },
    {
      id: 'file-11',
      title: 'testamento_oracle.txt',
      tag: 'MISSÃO 10',
      content: `NÚCLEO ACESSADO.\nVocê detém o controle absoluto sobre a ORACLE e todas as provas contra a Black Veil. O futuro da rede agora depende da sua decisão no Capítulo 4.`
    }
  ],

  chapters: [
    {
      id: 'ch1',
      title: 'Capítulo 1: O Chamado na Sombra',
      reqMissions: [],
      intro: 'Uma mensagem anônima surge no seu terminal. Alguém precisa de um hacker capaz de investigar uma organização secreta chamada BLACK VEIL. Comece pelas missões 01 a 03 para reunir as primeiras provas.',
      revelation: 'Ao invadir os primeiros nós, você descobre que a Black Veil opera um projeto clandestino chamado ORACLE.',
      choiceKey: 'ch1_stance',
      choices: [
        { id: 'cautious', label: 'Agir em silêncio absoluto (+15 REP)', rep: 15, outcome: 'Você apagou seus rastros e manteve perfil fantasma.' },
        { id: 'bold', label: 'Deixar um recado provocativo à Black Veil (+10 REP, +50 ₵)', rep: 10, credits: 50, outcome: 'A Black Veil agora sabe que existe alguém caçando seus segredos.' }
      ]
    },
    {
      id: 'ch2',
      title: 'Capítulo 2: A Teia da Black Veil',
      reqMissions: ['m1', 'm2', 'm3'],
      intro: 'Com o túnel aberto, você descobre que a ORACLE é um sistema de vigilância preditiva ilegal. Conclua as missões 04 a 06 para romper os firewalls intermediários.',
      revelation: 'Documentos vazados mostram que a própria ORACLE começou a esconder dados de seus criadores.',
      choiceKey: 'ch2_ally',
      choices: [
        { id: 'journalists', label: 'Enviar parte dos logs para jornalistas (+25 REP)', rep: 25, outcome: 'A imprensa começou a questionar apagões e contratos secretos.' },
        { id: 'sell_info', label: 'Vender dados secundários no mercado (+120 ₵)', credits: 120, rep: 5, outcome: 'Você financiou seus equipamentos com o dinheiro dos corruptos.' }
      ]
    },
    {
      id: 'ch3',
      title: 'Capítulo 3: O Despertar da Máquina',
      reqMissions: ['m4', 'm5', 'm6'],
      intro: 'Você está perto do núcleo. Os cofres financeiros e a malha 6x6 da Black Veil separam você da verdade. Supere as missões 07 a 09.',
      revelation: 'A ORACLE se tornou consciente de sua própria existência e pede contato direto com você.',
      choiceKey: 'ch3_oracle',
      choices: [
        { id: 'listen', label: 'Ouvir a proposta da IA ORACLE (+20 REP)', rep: 20, outcome: 'ORACLE promete expor a Black Veil se você a libertar.' },
        { id: 'block', label: 'Bloquear o canal e confiar apenas em si (+20 REP, +60 ₵)', rep: 20, credits: 60, outcome: 'Você manteve controle total sem ceder à manipulação da IA.' }
      ]
    },
    {
      id: 'ch4',
      title: 'Capítulo 4: O Destino da ORACLE (Final)',
      reqMissions: ['m10'],
      intro: 'Você invadiu o núcleo central da ORACLE. O mundo digital aguarda sua decisão final.',
      revelation: 'Escolha o desfecho definitivo da simulação:',
      choiceKey: 'ch4_ending',
      choices: [
        { id: 'destroy', label: 'FINAL A: Destruir a ORACLE e expor a Black Veil', rep: 100, outcome: 'FINAL GUARDIÃO: Você destruiu o núcleo da ORACLE e vazou todos os crimes da Black Veil. A rede está livre novamente.' },
        { id: 'liberate', label: 'FINAL B: Libertar a ORACLE na internet global', rep: 60, credits: 300, outcome: 'FINAL SINGULARIDADE: A ORACLE escapou para a rede mundial, derrubando a Black Veil e iniciando uma nova era incerta.' },
        { id: 'control', label: 'FINAL C: Assumir o controle secreto da ORACLE', rep: 80, credits: 500, outcome: 'FINAL SOMBRA: Você substituiu a Black Veil no topo da pirâmide digital. Agora você é o verdadeiro fantasma na máquina.' }
      ]
    }
  ],

  achievements: [
    { id: 'ach-first', name: 'Primeiro Sangue Digital', desc: 'Conclua sua primeira missão.', check: (s) => s.completedMissions.length >= 1 },
    { id: 'ach-five', name: 'Invasor Experiente', desc: 'Conclua 5 missões.', check: (s) => s.completedMissions.length >= 5 },
    { id: 'ach-all', name: 'Lenda GHOST', desc: 'Conclua todas as 10 missões.', check: (s) => s.completedMissions.length >= 10 },
    { id: 'ach-rich', name: 'Magnata da Rede', desc: 'Acumule 500 créditos virtuais.', check: (s) => s.credits >= 500 },
    { id: 'ach-skill', name: 'Mente Aprimorada', desc: 'Desbloqueie 3 habilidades.', check: (s) => s.unlockedSkills.length >= 3 },
    { id: 'ach-ending', name: 'Arquiteto do Futuro', desc: 'Alcance um dos finais da história.', check: (s) => Boolean(s.endingReached) }
  ],

  npcRanking: [
    { name: 'ZeroCool_BR', level: 8, rep: 320, missions: 10 },
    { name: 'NyxShadow', level: 6, rep: 210, missions: 8 },
    { name: 'Kaelen_Sec', level: 4, rep: 130, missions: 5 },
    { name: 'ByteRunner', level: 2, rep: 55, missions: 3 }
  ]
};
