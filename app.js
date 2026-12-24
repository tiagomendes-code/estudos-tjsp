"use strict";

(() => {
  const CATALOGO = window.CATALOGO || [];
  const CONTEUDO = window.CONTEUDO || {};
  const HISTORICO = window.HISTORICO || [];
  const TRILHA = window.TRILHA || null;
  const SIMULADOS = window.SIMULADOS || [];
  const BLOCOS = window.BLOCOS || [];
  const TREINO = window.TREINO || [];
  const AUDIOS = window.AUDIOS || {};
  const CHAVE = "estudos-tjsp:v1";
  // Edital 02/2026 do TJSP (Vunesp): prova prevista para 14/03/2027, à tarde; o horário sai na convocação.
  // Sem data, PROVA = null mostra PROVA_TEXTO no lugar da contagem de dias.
  const PROVA = new Date(2027, 2, 14);
  const PROVA_TEXTO = "Prova em 14/03/2027";
  // Aviso que some depois do fim das inscrições.
  const INSCRICAO_FIM = new Date(2026, 11, 10);
  const INSCRICAO_TEXTO = "Inscrições de 28/10 a 10/12/2026 em www.vunesp.com.br · taxa de R$ 81.";
  const LETRAS = ["A", "B", "C", "D", "E"];
  const DIF = { facil: "fácil", media: "média", dificil: "difícil" };
  const CATS = [
    // Edital 02/2026 do TJSP, Anexo VIII: 70 questões de mesmo peso. O edital dá o total por bloco (16, 30 e 24),
    // mas não divide as 30 de Direito: est = true usa a divisão da prova de 2025 (Folha Dirigida, 21/10/2026).
    { id: "por", nome: "Língua Portuguesa", curto: "Português", peso: 16, pts: 1 },
    { id: "adm", nome: "Direito Administrativo", curto: "Administrativo", peso: 6, pts: 1, est: true },
    { id: "ppn", nome: "Direito Processual Penal", curto: "Proc. Penal", peso: 5, pts: 1, est: true },
    { id: "pci", nome: "Direito Processual Civil", curto: "Proc. Civil", peso: 5, pts: 1, est: true },
    { id: "con", nome: "Direito Constitucional", curto: "Constitucional", peso: 5, pts: 1, est: true },
    { id: "int", nome: "Legislação Interna do TJSP", curto: "Leg. Interna", peso: 5, pts: 1, est: true },
    { id: "pen", nome: "Direito Penal", curto: "Penal", peso: 4, pts: 1, est: true },
    { id: "inf", nome: "Informática", curto: "Informática", peso: 9, pts: 1 },
    { id: "rac", nome: "Raciocínio Lógico", curto: "Rac. Lógico", peso: 7, pts: 1 },
    { id: "ata", nome: "Atualidades e Pessoa com Deficiência", curto: "Atualidades", peso: 4, pts: 1 },
    { id: "mat", nome: "Matemática", curto: "Matemática", peso: 4, pts: 1 },
  ];
  const STATUS = {
    dom: { rot: "Dominada", plural: "Dominadas" },
    and: { rot: "Em andamento", plural: "Em andamento" },
    dif: { rot: "Com dificuldade", plural: "Com dificuldade" },
    nao: { rot: "Não estudada", plural: "Não estudadas" },
  };
  const ICONE = {
    dom: '<svg viewBox="0 0 16 16" class="ic-dom" aria-hidden="true"><circle cx="8" cy="8" r="7" fill="currentColor"/><path d="M4.7 8.3l2.1 2.1 4.5-4.7" fill="none" stroke="#fff" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    and: '<svg viewBox="0 0 16 16" class="ic-and" aria-hidden="true"><circle cx="8" cy="8" r="6.1" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="M8 1.9a6.1 6.1 0 0 1 0 12.2z" fill="currentColor"/></svg>',
    dif: '<svg viewBox="0 0 16 16" class="ic-dif" aria-hidden="true"><path d="M8 1.2l7.2 13H.8z" fill="currentColor"/><path d="M8 5.8v3.9M8 11.9v.1" stroke="#fff" stroke-width="1.8" stroke-linecap="round"/></svg>',
    nao: '<svg viewBox="0 0 16 16" class="ic-nao" aria-hidden="true"><circle cx="8" cy="8" r="6.1" fill="none" stroke="currentColor" stroke-width="1.8" stroke-dasharray="2.6 2.2"/></svg>',
  };
  const ICONE_PEG = '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M8 1.2l7.2 13H.8z" fill="currentColor"/><path d="M8 5.8v3.9M8 11.9v.1" stroke="#fff" stroke-width="1.8" stroke-linecap="round"/></svg>';
  const MATERIA = Object.fromEntries(CATALOGO.map(m => [m.id, m]));
  const SIM = Object.fromEntries(SIMULADOS.map(s => [s.id, s]));
  // Provões usam o mesmo motor do simulado: entram no mapa, mas ficam fora da lista da prova geral.
  BLOCOS.forEach(b => { SIM[b.id] = b; });
  const TRE = Object.fromEntries(TREINO.map(t => [t.id, t]));
  const REDACAO = window.REDACAO || null;
  const RED = REDACAO ? Object.fromEntries(REDACAO.temas.map(t => [t.id, t])) : {};
  const N_SIMULADOS = 10;
  // Edital 02/2026, Cap. IX: objetiva e redação juntas em 5 horas. Sem a redação, a referência da objetiva
  // é 3h30 (sobra 1h30 para rascunho e passar a limpo a redação).
  const TEMPO_PROVA = 3.5 * 3600 * 1000;
  const TEMPO_TEXTO = "3h30";
  const PONTOS_TOTAL = 70;
  const PONTOS_MIN = 35;
  const ORDEM_PROVA = ["por", "pen", "ppn", "pci", "con", "adm", "int", "ata", "mat", "inf", "rac"];
  // Cap. X: Português e Direito eliminam quem acerta menos da metade; Conhecimentos Gerais só classifica.
  const BLOCOS_EDITAL = [
    { nome: "Língua Portuguesa", cats: ["por"], elimina: true },
    { nome: "Conhecimentos em Direito", cats: ["pen", "ppn", "pci", "con", "adm", "int"], elimina: true },
    { nome: "Conhecimentos Gerais", cats: ["ata", "mat", "inf", "rac"], elimina: false },
  ];
  const naProva = c => `${c.est ? "cerca de " : ""}${c.peso} ${c.peso === 1 ? "questão" : "questões"} na prova`;
  const NOME_CAT = Object.fromEntries(CATS.map(c => [c.id, c.nome]));
  // Pedido do dono (28/11/2026): botão para dominar a matéria à mão a partir de 75% de acerto.
  const DOMINAR_MIN = 0.75;
  // Ícones de traço do layout novo (abas, atalhos, configurações).
  const ICO = {
    inicio: '<path d="M3 11l9-7 9 7"/><path d="M5 10v10h14V10"/>',
    estudar: '<path d="M5 4h11a3 3 0 0 1 3 3v13H8a3 3 0 0 1-3-3z"/><path d="M5 17a3 3 0 0 1 3-3h11"/>',
    simulado: '<rect x="5" y="4" width="14" height="17" rx="2"/><path d="M9 4V3h6v1M9 10h6M9 14h6M9 18h4"/>',
    erros: '<path d="M4 12a8 8 0 1 0 2.6-5.9"/><path d="M4 4v5h5"/>',
    ajustes: '<path d="M4 7h9M17 7h3M4 17h3M11 17h9"/><circle cx="15" cy="7" r="2"/><circle cx="9" cy="17" r="2"/>',
    play: '<path d="M8 5l11 7-11 7z"/>',
    seta: '<path d="M9 6l6 6-6 6"/>',
    voltar: '<path d="M15 6l-6 6 6 6"/>',
    baixo: '<path d="M12 5v14M6 13l6 6 6-6"/>',
    certo: '<path d="M5 12l5 5L20 7"/>',
    alerta: '<path d="M12 4l9 16H3z"/><path d="M12 10v4M12 17v.5"/>',
    vazio: '<circle cx="12" cy="12" r="7"/>',
    cadeado: '<rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>',
    mapa: '<rect x="4" y="4" width="6" height="6" rx="1"/><rect x="14" y="4" width="6" height="6" rx="1"/><rect x="4" y="14" width="6" height="6" rx="1"/><rect x="14" y="14" width="6" height="6" rx="1"/>',
    fechar: '<path d="M6 6l12 12M18 6L6 18"/>',
    som: '<path d="M4 10v4h4l5 4V6L8 10z"/><path d="M16.5 9.5a3.5 3.5 0 0 1 0 5"/>',
    pc: '<rect x="3" y="4" width="18" height="12" rx="2"/><path d="M8 20h8M12 16v4"/>',
    salvar: '<path d="M12 4v11M7 10l5 5 5-5M5 20h14"/>',
    abrir: '<path d="M12 15V4M7 9l5-5 5 5M5 20h14"/>',
    lixo: '<path d="M5 7h14M10 7V5h4v2M7 7l1 13h8l1-13"/>',
    mais: '<path d="M12 5v14M5 12h14"/>',
    letra: '<path d="M4 19l5-14h2l5 14M6.5 13h7"/><path d="M17 19h4"/>',
    video: '<rect x="3" y="6" width="13" height="12" rx="2"/><path d="M16 10l5-3v10l-5-3"/>',
  };
  const ico = (nome, tam) => `<svg class="ico" viewBox="0 0 24 24" aria-hidden="true"${tam ? ` style="width:${tam}px;height:${tam}px"` : ""}>${ICO[nome]}</svg>`;

  const $ = s => document.querySelector(s);
  const esc = s => String(s == null ? "" : s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
  const fmtPct = p => (p == null ? "sem dados" : Math.round(p * 100) + "%");
  const plural = (n, um, varios) => n + " " + (n === 1 ? um : varios);
  const indices = q => q.alternativas.map((_, i) => i);
  const embaralhar = a => {
    const b = a.slice();
    for (let i = b.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [b[i], b[j]] = [b[j], b[i]];
    }
    return b;
  };

  // ---------- aparência e sons (só deste aparelho) ----------
  // O index.html já aplica o tema antes de pintar; aqui só se troca e se guarda a escolha.
  const CHAVE_TEMA = CHAVE + ":tema";
  const CHAVE_SONS = CHAVE + ":sons";
  const lerPref = (k, padrao) => { try { const v = localStorage.getItem(k); return v === null ? padrao : v; } catch (e) { return padrao; } };
  const gravarPref = (k, v) => { try { localStorage.setItem(k, v); } catch (e) { /* sem armazenamento: vale só até fechar */ } };
  let temaAtual = lerPref(CHAVE_TEMA, "auto");
  let sonsLigados = lerPref(CHAVE_SONS, "1") === "1";
  function aplicarTema(t) {
    temaAtual = t;
    gravarPref(CHAVE_TEMA, t);
    if (t === "claro" || t === "escuro") document.documentElement.dataset.tema = t;
    else delete document.documentElement.dataset.tema;
  }

  // Som suave gerado na hora (sem arquivo): um toque curto ao marcar e duas notas leves ao concluir.
  // O volume é baixo de propósito; a chave fica em Configurações.
  let ctxAudio = null;
  function somSuave(tipo, forcar) {
    if (!sonsLigados && !forcar) return;
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    if (!ctxAudio) ctxAudio = new AC();
    const ac = ctxAudio;
    if (ac.state === "suspended") ac.resume();
    const notas = tipo === "ok" ? [[660, 0, 0.045], [990, 0.1, 0.035]] : [[520, 0, 0.03]];
    const dur = tipo === "ok" ? 0.3 : 0.14;
    for (const [freq, atraso, pico] of notas) {
      const o = ac.createOscillator();
      const g = ac.createGain();
      const t0 = ac.currentTime + atraso;
      o.type = "sine";
      o.frequency.value = freq;
      g.gain.setValueAtTime(0.0001, t0);
      g.gain.exponentialRampToValueAtTime(pico, t0 + 0.012);
      g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
      o.connect(g);
      g.connect(ac.destination);
      o.start(t0);
      o.stop(t0 + dur + 0.05);
    }
  }

  // ---------- progresso ----------
  let semArmazenamento = false;
  function carregar() {
    try {
      const v = JSON.parse(localStorage.getItem(CHAVE) || "null");
      if (v && v.v === 1) return normalizar(v);
    } catch (e) {
      semArmazenamento = true;
    }
    return normalizar({});
  }
  function normalizar(v) {
    // dom: matérias que a pessoa marcou como dominadas com 75% ou mais ({ on, em }); desfazer grava on:false
    // para que a troca chegue aos outros aparelhos em vez de a marca antiga voltar na mescla.
    return { v: 1, resp: v.resp || {}, lidas: v.lidas || {}, videos: v.videos || {}, ultimo: v.ultimo || null, sims: v.sims || {}, treino: v.treino || {}, red: v.red || {}, dom: v.dom || {} };
  }
  let E = carregar();
  const temProgresso = x => [x.resp, x.lidas, x.videos, x.sims, x.treino, x.red, x.dom].some(o => Object.keys(o || {}).length);

  // Aberto pelo servidor do PC (abrir-quiz.bat), o progresso fica num arquivo do servidor e é o mesmo
  // no computador e no celular; o navegador guarda uma cópia para não perder nada se a conexão cair.
  // Aberto direto do index.html, continua só no navegador, como antes.
  // No APK do celular o app roda de dentro do aparelho (funciona sem rede) e fala com o servidor do PC
  // pela ponte nativa (window.Apk): o WebView não manda corpo de PUT nem guarda o login por conta própria.
  const APK = typeof window.Apk === "object" && window.Apk !== null;
  // Versão de iPhone (iphone/montar.py): vem da internet e roda guardada no aparelho. Não há PC para sincronizar.
  const IPHONE = window.VERSAO_IPHONE === true;
  const REMOTO = !IPHONE && (APK || location.protocol === "http:" || location.protocol === "https:");
  const API_PROGRESSO = "api/progresso";
  let idApk = 0;
  const esperaApk = {};
  window.__apk = (id, status, texto) => {
    const f = esperaApk[id];
    delete esperaApk[id];
    if (f) f(status, texto);
  };
  // Status 0 = PC fora de alcance (fora de casa, servidor desligado).
  function chamarApi(metodo, corpo) {
    const resposta = (status, texto) => {
      if (status === 0) throw new Error("PC fora de alcance");
      let j = null;
      try { j = JSON.parse(texto); } catch (e) { j = null; }
      return { status, j };
    };
    if (APK) return new Promise(ok => { const id = ++idApk; esperaApk[id] = (st, tx) => ok([st, tx]); Apk.api(id, metodo, corpo || ""); })
      .then(([st, tx]) => resposta(st, tx));
    const opcoes = metodo === "PUT" ? { method: "PUT", headers: { "Content-Type": "application/json" }, body: corpo } : { cache: "no-store" };
    return fetch(API_PROGRESSO, opcoes).then(r => r.text().then(tx => resposta(r.status, tx)));
  }
  // Login vencido ou encerrado em outro lugar: no navegador volta para a tela de senha; no APK pede para conectar.
  function pedirLogin() {
    if (APK) mudarSync("login");
    else location.assign("login");
  }
  let revServidor = Number(lerLocal(":rev")) || 0;
  let pendenteLocal = lerLocal(":pendente") === "1";
  let mudancas = 0, enviando = false, reenviar = false, substituirNoServidor = false, timerEnvio = null;
  let estadoSync = REMOTO ? "ok" : "local";
  let enderecoCelular = null;
  let senhaCelular = null;

  function lerLocal(sufixo) {
    try {
      return localStorage.getItem(CHAVE + sufixo);
    } catch (e) {
      return null;
    }
  }

  function guardarLocal(pendente) {
    pendenteLocal = pendente;
    try {
      localStorage.setItem(CHAVE, JSON.stringify(E));
      localStorage.setItem(CHAVE + ":rev", String(revServidor));
      localStorage.setItem(CHAVE + ":pendente", pendente ? "1" : "0");
    } catch (e) {
      semArmazenamento = true;
    }
  }

  // substituir: importar e zerar trocam o progresso inteiro, sem juntar com o que está no servidor.
  function salvar(substituir) {
    cacheSim = null;
    guardarLocal(true);
    if (!REMOTO) return;
    mudancas++;
    if (substituir) substituirNoServidor = true;
    clearTimeout(timerEnvio);
    timerEnvio = setTimeout(enviarProgresso, 400);
  }

  function enviarProgresso() {
    if (!REMOTO) return;
    if (enviando) { reenviar = true; return; }
    enviando = true;
    const lote = mudancas;
    const trocar = substituirNoServidor;
    chamarApi("PUT", JSON.stringify({ rev: revServidor, dados: E }))
      .then(({ status, j }) => {
        if (status === 401) { guardarLocal(true); pedirLogin(); return; }
        if (status === 200) {
          revServidor = j.rev;
          if (trocar) substituirNoServidor = false;
          guardarLocal(mudancas !== lote);
          mudarSync("ok");
        } else if (status === 409) {
          // Outro aparelho gravou antes: junta as duas versões e tenta de novo.
          if (!trocar) { E = mesclar(E, j.dados); atualizarTela(); }
          revServidor = j.rev;
          guardarLocal(true);
          reenviar = true;
        } else {
          throw new Error("servidor respondeu " + status);
        }
      })
      .catch(erro => {
        console.error("[quiz] progresso não foi salvo no servidor:", erro);
        mudarSync("offline");
      })
      .finally(() => {
        enviando = false;
        if (reenviar) { reenviar = false; enviarProgresso(); }
      });
  }

  function puxarProgresso() {
    if (!REMOTO || enviando) return;
    chamarApi("GET")
      .then(({ status, j }) => {
        if (status === 401) { pedirLogin(); return null; }
        if (status !== 200 || !j) throw new Error("servidor respondeu " + status);
        return j;
      })
      .then(j => {
        if (!j) return;
        mudarSync("ok");
        if (pendenteLocal || !j.dados) {
          if (pendenteLocal || temProgresso(E)) enviarProgresso();
          return;
        }
        if (j.rev === revServidor) return;
        E = normalizar(j.dados);
        revServidor = j.rev;
        guardarLocal(false);
        atualizarTela();
      })
      .catch(erro => {
        console.error("[quiz] progresso do servidor não foi lido:", erro);
        mudarSync("offline");
      });
  }

  // Junta duas versões do progresso sem perder resposta nem simulado entregue de nenhum aparelho.
  function mesclar(a, b) {
    if (!b) return a;
    b = normalizar(b);
    const m = { v: 1, resp: {}, lidas: { ...b.lidas, ...a.lidas }, videos: { ...b.videos, ...a.videos }, ultimo: null, sims: {}, treino: { ...b.treino, ...a.treino }, red: {}, dom: {} };
    // Dominar à mão: vale a decisão mais recente de cada matéria, venha de qual aparelho vier.
    for (const k of new Set([...Object.keys(a.dom), ...Object.keys(b.dom)])) {
      const x = a.dom[k], y = b.dom[k];
      m.dom[k] = !x ? y : !y ? x : ((y.em || "") > (x.em || "") ? y : x);
    }
    // Redação: vale o texto salvo por último em cada tema, de qualquer aparelho.
    for (const k of new Set([...Object.keys(a.red), ...Object.keys(b.red)])) {
      const x = a.red[k], y = b.red[k];
      m.red[k] = !x ? y : !y ? x : ((y.em || "") > (x.em || "") ? y : x);
    }
    const t = r => (r && r.t) || "";
    for (const k of new Set([...Object.keys(a.resp), ...Object.keys(b.resp)])) {
      const x = a.resp[k], y = b.resp[k];
      if (!x || !y) { m.resp[k] = x || y; continue; }
      m.resp[k] = { p: t(y.p) && t(y.p) < t(x.p) ? y.p : x.p, u: t(y.u) > t(x.u) ? y.u : x.u, n: Math.max(x.n || 1, y.n || 1) };
    }
    m.ultimo = !a.ultimo ? b.ultimo : !b.ultimo ? a.ultimo : (b.ultimo.em > a.ultimo.em ? b.ultimo : a.ultimo);
    const nResp = x => Object.keys(x.resp || {}).length;
    for (const id of new Set([...Object.keys(a.sims), ...Object.keys(b.sims)])) {
      const sa = a.sims[id] || {}, sb = b.sims[id] || {};
      const porFim = {};
      for (const x of [...(sb.tentativas || []), ...(sa.tentativas || [])]) porFim[x.fim] = x;
      const tentativas = Object.values(porFim).sort((x, y) => (x.fim < y.fim ? -1 : 1));
      const entregues = new Set(tentativas.map(x => x.inicio));
      const abertas = [sa.atual, sb.atual].filter(x => x && !entregues.has(x.inicio));
      let atual = abertas[0] || null;
      for (const x of abertas.slice(1)) {
        const melhor = x.inicio === atual.inicio
          ? nResp(x) > nResp(atual) || (nResp(x) === nResp(atual) && (x.gasto || 0) > (atual.gasto || 0))
          : x.inicio > atual.inicio;
        if (melhor) atual = x;
      }
      m.sims[id] = { ...sb, ...sa, tentativas, atual };
    }
    return m;
  }

  function atualizarTela() {
    cacheSim = null;
    // No meio de um simulado ou de uma sequência de questões, redesenhar perderia a tela atual:
    // muda só a barra lateral, e o resto aparece na próxima navegação.
    if ((prova && $("#prova")) || (sessao && $("#runner")) || $("#red-txt")) renderSide(rota());
    else render();
  }

  function mudarSync(estado) {
    if (estadoSync === estado) return;
    estadoSync = estado;
    const r = rota();
    renderSide(r);
    if (r.tipo === "config") $("#main").innerHTML = telaConfig();
  }

  const textoSync = () => ({
    local: IPHONE ? "O progresso fica salvo só neste iPhone. Apagar o ícone apaga o progresso: salve um backup de vez em quando."
      : "O progresso fica salvo neste computador, no navegador que abre o aplicativo.",
    ok: "O progresso fica no servidor do PC e é o mesmo no computador e no celular.",
    offline: "Sem conexão com o PC agora. As respostas ficam guardadas neste aparelho e sobem quando a conexão voltar.",
    login: "Este celular ainda não está conectado ao PC. As respostas ficam guardadas aqui e sobem depois de conectar (no Wi-Fi de casa).",
  })[estadoSync];

  const ultimaTentativa = id => {
    const st = E.sims[id];
    return st && st.tentativas && st.tentativas.length ? st.tentativas[st.tentativas.length - 1] : null;
  };

  // Vale a última tentativa de cada simulado; questão em branco conta como erro, como na prova.
  let cacheSim = null;
  function simPorMateria() {
    if (cacheSim) return cacheSim;
    cacheSim = {};
    for (const s of SIMULADOS) {
      const t = ultimaTentativa(s.id);
      if (!t) continue;
      for (const q of s.questoes) {
        const x = cacheSim[q.mid] || (cacheSim[q.mid] = { resp: 0, ac: 0 });
        x.resp++;
        if (t.resp[q.mid + "/" + q.qid] === q.correta) x.ac++;
      }
    }
    return cacheSim;
  }

  // ---------- números de cada matéria ----------
  const questoesDaUnidade = (c, uid) => c.questoes.filter(q => q.unidade === uid);
  // As versões extras usam ids próprios (v2q01...): a busca cai nelas quando não acha nas 15 da matéria.
  const acharQuestao = (mid, qid) => CONTEUDO[mid].questoes.find(q => q.id === qid) ||
    (CONTEUDO[mid].versoes || []).flatMap(v => v.questoes).find(q => q.id === qid);
  const acharVersao = (mid, vid) => ((CONTEUDO[mid] && CONTEUDO[mid].versoes) || []).find(v => v.id === vid);
  // Acertos na primeira tentativa de cada questão da versão; null enquanto faltar alguma.
  function resultadoVersao(mid, v) {
    const rs = v.questoes.map(q => E.resp[mid + "/" + q.id]);
    return rs.every(Boolean) ? rs.filter(r => r.p.c).length : null;
  }
  // Revisão de um dia: quem não dominou de primeira refaz as 15 no dia seguinte, valendo a última
  // tentativa. A espera é de 20 horas para caber quem estuda de madrugada e volta na noite seguinte.
  const ESPERA_REVISAO = 20 * 3600 * 1000;
  const marca = t => +new Date(t || 0);
  function revisao(mid) {
    const qs = ((CONTEUDO[mid] || {}).questoes) || [];
    const rs = qs.map(q => E.resp[mid + "/" + q.id]);
    if (!qs.length || !rs.every(Boolean)) return null;
    const liberou = Math.max(...rs.map(r => marca(r.p.t))) + ESPERA_REVISAO;
    const feita = rs.every(r => marca(r.u.t) >= liberou);
    return {
      feita,
      total: qs.length,
      acertos: feita ? rs.filter(r => r.u.c).length : null,
      // Depois de uma rodada, a próxima revisão só abre no dia seguinte.
      liberaEm: Math.max(...rs.map(r => Math.max(marca(r.p.t), marca(r.u.t)))) + ESPERA_REVISAO,
    };
  }
  const acharUnidade = (mid, uid) => CONTEUDO[mid].unidades.find(u => u.id === uid);
  const porArtigo = c => c.unidades.every(u => /^art/i.test(u.rotulo));

  function stats(id) {
    const c = CONTEUDO[id];
    const qs = c ? c.questoes : [];
    let resp = 0, ac = 0, erros = 0;
    for (const q of qs) {
      const r = E.resp[id + "/" + q.id];
      if (!r) continue;
      resp++;
      if (r.p.c) ac++;
      if (!r.u.c) erros++;
    }
    const lidas = c ? c.unidades.filter(u => E.lidas[id + "/" + u.id]).length : 0;
    const vistos = (MATERIA[id].videos || []).filter(v => E.videos[v.id]).length;
    const hist = HISTORICO.filter(h => h.materia === id);
    const hResp = hist.reduce((s, h) => s + h.resp, 0);
    const hAc = hist.reduce((s, h) => s + h.ac, 0);
    const sm = simPorMateria()[id] || { resp: 0, ac: 0 };
    const tot = resp + hResp + sm.resp;
    const p = tot ? (ac + hAc + sm.ac) / tot : null;
    // Dominar pede as 15 feitas com no máximo 1 erro na primeira tentativa, ou um histórico
    // grande e bom que as respostas novas não contradigam.
    // Uma ou duas questões soltas do simulado antigo não contam como matéria estudada;
    // elas aparecem só como sinal de erro no painel.
    const estudou = lidas || resp || vistos || hResp >= 3 || hist.some(h => !h.resp);
    // Versão extra com no máximo 1 erro na primeira tentativa também domina: é o caminho de quem errou
    // mais de uma nas 15 da matéria, já que a primeira tentativa delas não muda mais.
    const versaoOk = ((c && c.versoes) || []).some(v => {
      const acertos = resultadoVersao(id, v);
      return acertos !== null && acertos >= v.questoes.length - 1;
    });
    // Refazer as 15 no dia seguinte e acertar 14 também domina: é a prova de que ficou aprendido.
    const rev = revisao(id);
    const revisaoOk = !!(rev && rev.feita && rev.acertos >= qs.length - 1);
    // A pessoa pode dominar à mão com 75% ou mais na primeira tentativa, depois de fazer todas as questões.
    // A marca só vale enquanto a conta continuar de pé.
    const libera = !!(qs.length && resp === qs.length && ac / qs.length >= DOMINAR_MIN);
    const manual = libera && !!(E.dom[id] && E.dom[id].on);
    let st;
    if (versaoOk || revisaoOk || manual) st = "dom";
    // Errar bastante nos simulados já aponta dificuldade, mesmo sem ter aberto a matéria.
    else if (!estudou && sm.resp < 5) st = "nao";
    else if (tot >= 5 && p < 0.7) st = "dif";
    else if ((qs.length && resp === qs.length && ac >= qs.length - 1) ||
             (hResp >= 15 && hAc / hResp >= 0.9 && (!resp || ac / resp >= 0.9))) st = "dom";
    else st = "and";
    return { id, c, tem: !!c, total: qs.length, resp, ac, erros, lidas, vistos, nUnid: c ? c.unidades.length : 0, hist, hResp, hAc, sm, tot, p, st, rev, libera, manual };
  }
  const todas = () => CATALOGO.map(m => stats(m.id));

  function errosAtuais(mid) {
    const lista = [];
    for (const id of mid === "todas" ? Object.keys(CONTEUDO) : [mid]) {
      for (const q of CONTEUDO[id].questoes) {
        const r = E.resp[id + "/" + q.id];
        if (r && !r.u.c) lista.push({ mid: id, qid: q.id });
      }
    }
    return lista;
  }

  function unidadesComMaisErros(n) {
    const lista = [];
    for (const id of Object.keys(CONTEUDO)) {
      for (const u of CONTEUDO[id].unidades) {
        const erros = questoesDaUnidade(CONTEUDO[id], u.id).filter(q => {
          const r = E.resp[id + "/" + q.id];
          return r && !r.p.c;
        }).length;
        if (erros) lista.push({ mid: id, uid: u.id, rotulo: u.rotulo, materia: MATERIA[id] ? MATERIA[id].titulo : id, erros });
      }
    }
    return lista.sort((a, b) => b.erros - a.erros).slice(0, n);
  }

  function diasProva() {
    if (!PROVA) return null;
    const h = new Date();
    const hoje = new Date(h.getFullYear(), h.getMonth(), h.getDate());
    return Math.max(0, Math.round((PROVA - hoje) / 86400000));
  }

  function sugestao(L) {
    const dif = L.filter(s => s.st === "dif" && s.tem).sort((a, b) => a.p - b.p)[0];
    if (dif) return { s: dif, motivo: "Reforce a matéria em que você mais erra" };
    const meio = L.find(s => s.st === "and" && s.tem && s.resp < s.total);
    if (meio) return { s: meio, motivo: "Termine o que você começou" };
    const nova = L.find(s => s.st === "nao" && s.tem);
    if (nova) return { s: nova, motivo: "Comece uma matéria nova" };
    return null;
  }

  // ---------- rotas ----------
  function rota() {
    const [tipo, a, b] = location.hash.replace(/^#\/?/, "").split("/").filter(Boolean).map(decodeURIComponent);
    if (tipo === "c" && CATS.some(c => c.id === a)) return { tipo: "categoria", cat: a };
    if (tipo === "m" && MATERIA[a]) return { tipo: "materia", id: a };
    if (tipo === "u" && CONTEUDO[a] && CONTEUDO[a].unidades.some(u => u.id === b)) return { tipo: "unidade", id: a, uid: b };
    if (tipo === "q" && CONTEUDO[a]) return { tipo: "quiz", id: a };
    if (tipo === "v" && acharVersao(a, b)) return { tipo: "versao", id: a, vid: b };
    if (tipo === "e" && (a === "todas" || CONTEUDO[a])) return { tipo: "erros", id: a };
    if (tipo === "s" && !a) return { tipo: "simulados" };
    if (tipo === "s" && SIM[a] && !SIM[a].bloco) return { tipo: "simulado", id: a };
    if (tipo === "b" && !a) return { tipo: "blocos" };
    if (tipo === "r" && !a) return { tipo: "revisao" };
    if (tipo === "t" && !a) return { tipo: "treinos" };
    if (tipo === "t" && TRE[a]) return { tipo: "treino", id: a };
    if (tipo === "b" && SIM[a] && SIM[a].bloco) return { tipo: "bloco", id: a };
    if (tipo === "g" && !a && TRILHA) return { tipo: "trilha" };
    if (tipo === "red" && !a && REDACAO) return { tipo: "redacao" };
    if (tipo === "red" && RED[a]) return { tipo: "tema", id: a };
    if (tipo === "estudar") return { tipo: "estudar", cat: CATS.some(c => c.id === a) ? a : null };
    if (tipo === "config" && !a) return { tipo: "config" };
    return { tipo: "painel" };
  }

  // ---------- peças ----------
  const chip = st => `<span class="chip">${ICONE[st]}${STATUS[st].rot}</span>`;

  function barraStatus(lista) {
    const ordem = ["dom", "and", "dif", "nao"];
    const conta = st => lista.filter(s => s.st === st).length;
    const segs = ordem.filter(st => conta(st));
    const descr = ordem.map(st => `${STATUS[st].plural}: ${conta(st)}`).join(", ");
    return `<div class="stack" role="img" aria-label="${esc(descr)}">${segs.map(st =>
      `<i class="seg seg-${st}" style="flex:${conta(st)}" data-tip="${esc(`${STATUS[st].plural}: ${conta(st)} de ${lista.length}`)}"></i>`).join("")}</div>
      <ul class="legenda">${ordem.map(st => `<li><span class="sw seg-${st}"></span>${STATUS[st].plural} <b>${conta(st)}</b></li>`).join("")}</ul>`;
  }

  function cartao(s) {
    const m = MATERIA[s.id];
    const corpo = s.tem
      ? `<p class="cm-sub">${s.resp} de ${s.total} questões · ${s.lidas} de ${s.nUnid} ${porArtigo(s.c) ? "artigos" : "tópicos"} lidos</p>
         <div class="meter" role="img" aria-label="${s.resp} de ${s.total} questões respondidas"><i style="width:${s.total ? (s.resp / s.total) * 100 : 0}%"></i></div>`
      : `<p class="cm-sub">Conteúdo em preparação</p>`;
    const hist = s.hResp ? `<p class="cm-hist">Histórico: ${s.hAc} de ${s.hResp} certas antes deste app</p>`
      : s.hist.length ? `<p class="cm-hist">Estudada antes em videoaula</p>` : "";
    return `<a class="card-m${s.tem ? "" : " pend"}" href="#/m/${s.id}">
      <div class="cm-top">${chip(s.st)}${s.tot >= 3 ? `<span class="cm-pct">${fmtPct(s.p)} de acerto</span>` : ""}</div>
      <h3>${esc(m.titulo)}</h3>${corpo}${hist}</a>`;
  }

  let filtroStatus = "todas";

  function secaoCategoria(cat, lista) {
    const vis = filtroStatus === "todas" ? lista : lista.filter(s => s.st === filtroStatus);
    return `<section class="cat" id="cat-${cat.id}">
      <div class="cat-head"><h2><a href="#/c/${cat.id}">${cat.nome}</a></h2><span class="cat-peso">${cat.peso} questões na prova · ${plural(lista.length, "matéria", "matérias")}</span></div>
      ${barraStatus(lista)}
      ${vis.length ? `<div class="grade">${vis.map(cartao).join("")}</div>` : `<p class="vazio">Nenhuma matéria nesta situação.</p>`}
    </section>`;
  }

  function filtros() {
    return `<div class="filtros" role="group" aria-label="Filtrar por situação">${["todas", "dif", "and", "nao", "dom"].map(f =>
      `<button data-filtro="${f}" class="${filtroStatus === f ? "on" : ""}" aria-pressed="${filtroStatus === f}">${f === "todas" ? "Todas" : STATUS[f].plural}</button>`).join("")}</div>`;
  }

  // ---------- telas ----------
  function telaPainel() {
    const L = todas();
    if (!L.length) return `<div class="bloco"><h2>Catálogo vazio</h2><p>Rode <b>python ferramentas/montar.py</b> na pasta do aplicativo para gerar os arquivos.</p></div>`;
    const conta = st => L.filter(s => s.st === st).length;
    const dias = diasProva();
    const ranking = L.filter(s => s.tot >= 3 && s.p < 0.9).sort((a, b) => a.p - b.p || b.tot - a.tot).slice(0, 6);
    const artigos = unidadesComMaisErros(6);
    const isolados = L.filter(s => s.tot < 3 && s.hResp > s.hAc).sort((a, b) => (b.hResp - b.hAc) - (a.hResp - a.hAc));
    const sug = sugestao(L);
    const nErros = errosAtuais("todas").length;
    const prontas = L.filter(s => s.tem).length;
    const ps = proximoSimulado();
    // Cartão grande: continua o último tópico aberto; sem ele, a sugestão do que estudar.
    let hero = "";
    const ult = E.ultimo;
    const [, tipoUlt, midUlt, uidUlt] = ult ? String(ult.hash).split("/") : [];
    if (ult) {
      let sub = "", frac = null;
      const c = tipoUlt === "u" && CONTEUDO[midUlt];
      const i = c ? c.unidades.findIndex(u => u.id === uidUlt) : -1;
      if (i >= 0) {
        sub = `${porArtigo(c) ? "Artigo" : "Tópico"} ${i + 1} de ${c.unidades.length} · ${c.unidades[i].rotulo}`;
        frac = (i + 1) / c.unidades.length;
      }
      hero = heroHtml("Continuar de onde parou", MATERIA[midUlt] ? MATERIA[midUlt].titulo : ult.titulo, sub, frac, ult.hash, "Continuar");
    } else if (sug) {
      hero = heroHtml(sug.motivo, MATERIA[sug.s.id].titulo, `${sug.s.resp} de ${sug.s.total} questões feitas`, sug.s.total ? sug.s.resp / sug.s.total : null, "#/m/" + sug.s.id, sug.s.resp ? "Continuar" : "Começar");
    }
    const atalhos = [];
    if (ult && sug && sug.s.id !== midUlt) atalhos.push(atalhoHtml(`#/m/${sug.s.id}`, "estudar", "", esc(sug.motivo), esc(MATERIA[sug.s.id].titulo)));
    if (ps) atalhos.push(atalhoHtml(`#/s/${ps.s.id}`, "simulado", "", `Simulado ${pad(ps.s.n)}`,
      ps.atual ? `Em andamento · ${Object.keys(ps.atual.resp).length} de ${ps.s.questoes.length}` : `${ps.s.questoes.length} questões · ${TEMPO_TEXTO}`));
    if (nErros) atalhos.push(atalhoHtml("#/e/todas", "erros", " aviso-ic", "Revisar erros", plural(nErros, "questão para refazer", "questões para refazer")));
    const nDom = conta("dom");
    return `
      <header class="topo so-pc">
        <div><p class="sobre">Escrevente Técnico Judiciário · TJSP · Vunesp</p><h1>Início</h1></div>
        <p class="prazo">${dias === null ? PROVA_TEXTO : `<b>${dias}</b> ${dias === 1 ? "dia" : "dias"} para a prova`}</p>
      </header>
      ${semArmazenamento ? `<p class="aviso">Este navegador não está deixando salvar o progresso. Use o Firefox ou o Chrome normal, fora da janela anônima.</p>` : ""}
      ${new Date() <= new Date(INSCRICAO_FIM.getTime() + 86400000) ? `<p class="aviso"><span class="so-pc">${INSCRICAO_TEXTO}</span><span class="so-cel"><b>Inscrição até ${pad(INSCRICAO_FIM.getDate())}/${pad(INSCRICAO_FIM.getMonth() + 1)}</b> · vunesp.com.br</span></p>` : ""}
      ${prontas < L.length ? `<p class="aviso">${prontas} de ${L.length} matérias já têm conteúdo. As outras aparecem como "Conteúdo em preparação" até ficarem prontas.</p>` : ""}
      ${hero}
      ${atalhos.length ? `<div class="atalhos">${atalhos.join("")}</div>` : ""}
      <section class="progresso so-cel">
        <div class="sec-h"><h2>Seu progresso</h2><span>${nDom} de ${L.length} matérias dominadas</span></div>
        <div class="cartao-lista">${CATS.map(cat => {
          const l = L.filter(s => MATERIA[s.id].categoria === cat.id);
          const d = l.filter(s => s.st === "dom").length;
          return `<a class="pg-linha" href="#/estudar/${cat.id}"><span class="pg-top"><b>${cat.curto}</b><span>${d} <small>de ${l.length}</small></span></span>
            <span class="trilho-b" role="img" aria-label="${d} de ${l.length} matérias dominadas"><i style="width:${l.length ? (d / l.length) * 100 : 0}%"></i></span>
            <span class="pg-info">${naProva(cat)}${cat.est ? " (como em 2025)" : ""}</span></a>`;
        }).join("")}</div>
      </section>
      <section class="tiles so-pc" aria-label="Situação das matérias">${["dom", "and", "dif", "nao"].map(st =>
        `<button class="tile${filtroStatus === st ? " on" : ""}" data-filtro="${st}" data-rolar="1" aria-pressed="${filtroStatus === st}">
          <span class="tile-rot">${ICONE[st]}${STATUS[st].plural}</span><span class="tile-n">${conta(st)}</span><span class="tile-de">de ${L.length} matérias</span></button>`).join("")}
      </section>
      <section class="${hero ? "painel-erros" : "duas"}">
        ${!hero ? `<div class="bloco"><h2>Próximo passo</h2><p class="vazio">Assim que houver conteúdo pronto, a sugestão aparece aqui.</p></div>` : ""}
        <div class="bloco">
          <h2>Onde você mais erra</h2>
          ${ranking.length ? `<ol class="rank">${ranking.map(s => `<li><a href="#/m/${s.id}">
              <span class="rank-t">${esc(MATERIA[s.id].titulo)}</span><span class="rank-v"><b>${fmtPct(s.p)}</b> de acerto em ${s.tot}</span>
              <span class="rank-bar" role="img" aria-label="${fmtPct(s.p)} de acerto"><i style="width:${Math.round(s.p * 100)}%"></i></span></a></li>`).join("")}</ol>`
            : `<p class="vazio">Ainda não há respostas suficientes. A matéria entra aqui depois de 3 questões respondidas.</p>`}
          ${isolados.length ? `<h3 class="sub">Errou no simulado antigo (poucas questões)</h3><ul class="rank-art">${isolados.map(s =>
            `<li><a href="#/m/${s.id}"><b>${esc(MATERIA[s.id].titulo)}</b><span>${s.hResp - s.hAc} de ${s.hResp}</span></a></li>`).join("")}</ul>` : ""}
          ${artigos.length ? `<h3 class="sub">Artigos e tópicos com mais erros</h3><ul class="rank-art">${artigos.map(a =>
            `<li><a href="#/u/${a.mid}/${a.uid}"><b>${esc(a.rotulo)}</b> ${esc(a.materia)}<span>${plural(a.erros, "erro", "erros")}</span></a></li>`).join("")}</ul>` : ""}
        </div>
      </section>
      <section id="materias" class="so-pc">
        ${filtros()}
        ${CATS.map(cat => secaoCategoria(cat, L.filter(s => MATERIA[s.id].categoria === cat.id))).join("")}
      </section>`;
  }

  function heroHtml(rotulo, titulo, sub, frac, href, botao) {
    return `<section class="hero"><span class="hero-rot">${esc(rotulo)}</span>
      <div><div class="hero-t">${esc(titulo)}</div>${sub ? `<div class="hero-s">${esc(sub)}</div>` : ""}</div>
      ${frac != null ? `<div class="hero-barra" aria-hidden="true"><i style="width:${Math.round(frac * 100)}%"></i></div>` : ""}
      <a class="hero-btn" href="${esc(href)}">${ico("play", 18)}${botao}</a></section>`;
  }

  // rotulo e sub chegam já escapados.
  const atalhoHtml = (href, icone, extra, rotulo, sub) =>
    `<a class="atalho" href="${href}"><span class="at-ic${extra}">${ico(icone, 19)}</span><b>${rotulo}</b><span class="at-s">${sub}</span></a>`;

  // ---------- estudar (escolha da disciplina e lista das matérias) ----------
  let catEstudar = null;
  function subMateria(s) {
    if (!s.tem) return { t: "Conteúdo em preparação", cls: "" };
    const pct = s.resp ? Math.round((s.ac / s.resp) * 100) + "% de acerto" : "";
    if (s.st === "dom") return { t: "Dominada" + (pct ? " · " + pct : ""), cls: "dom" };
    if (s.st === "dif") return { t: "Com dificuldade · " + fmtPct(s.p) + " de acerto", cls: "dif" };
    if (s.st === "nao") return { t: "Não estudada", cls: "" };
    if (s.libera) return { t: pct + " · já pode marcar como dominada", cls: "and" };
    return { t: `${s.resp} de ${s.total} questões · ${s.lidas} de ${s.nUnid} ${porArtigo(s.c) ? "artigos" : "tópicos"}`, cls: "and" };
  }
  const ICONE_LISTA = { dom: "certo", and: "play", dif: "alerta", nao: "vazio" };

  function telaEstudar(catPedida) {
    const L = todas();
    if (catPedida) catEstudar = catPedida;
    if (!catEstudar) catEstudar = (E.ultimo && MATERIA[String(E.ultimo.hash).split("/")[2]] || {}).categoria || CATS[0].id;
    const cat = CATS.find(c => c.id === catEstudar) || CATS[0];
    const lista = L.filter(s => MATERIA[s.id].categoria === cat.id);
    const extras = [];
    if (TREINO.length) extras.push(`<a class="extra" href="#/t">${ico("mais")}<span><b>Treino de matemática e lógica</b><small>${TREINO.reduce((n, t) => n + t.questoes.length, 0)} questões</small></span></a>`);
    if (TRILHA) extras.push(`<a class="extra" href="#/g">${ico("letra")}<span><b>${esc(TRILHA.titulo)}</b><small>${TRILHA.aulas.length} aulas</small></span></a>`);
    if (BLOCOS.some(b => !b.revisao)) extras.push(`<a class="extra" href="#/b">${ico("simulado")}<span><b>Provões</b><small>por matéria</small></span></a>`);
    if (REDACAO) extras.push(`<a class="extra" href="#/red">${ico("estudar")}<span><b>Redação</b><small>${REDACAO.temas.length} temas</small></span></a>`);
    return `<header class="est-topo"><h1>Estudar</h1><p>${plural(L.length, "matéria", "matérias")} em ${CATS.length} disciplinas</p></header>
      <div class="disc-grade" role="group" aria-label="Escolha a disciplina">${CATS.map(c => {
        const l = L.filter(s => MATERIA[s.id].categoria === c.id);
        const d = l.filter(s => s.st === "dom").length;
        return `<button class="disc${c.id === cat.id ? " on" : ""}" data-disc="${c.id}" aria-pressed="${c.id === cat.id}"><b>${c.curto}</b>
          <span>${d} de ${l.length} · ${c.est ? "~" : ""}${c.peso} questões</span>
          <span class="trilho-b" aria-hidden="true"><i style="width:${l.length ? (d / l.length) * 100 : 0}%"></i></span></button>`;
      }).join("")}</div>
      ${extras.length ? `<div class="extras">${extras.join("")}</div>` : ""}
      <div class="sec-h"><h2>${cat.nome}</h2><span>${naProva(cat)}</span></div>
      <ul class="lista-m cartao-lista">${lista.map(s => {
        const sub = subMateria(s);
        return `<li><a class="lm" href="#/m/${s.id}"><span class="lm-ic lm-${s.st}">${ico(ICONE_LISTA[s.st], 17)}</span>
          <span class="lm-txt"><span class="lm-t">${esc(MATERIA[s.id].titulo)}</span><span class="lm-s ${sub.cls}">${esc(sub.t)}</span></span>${ico("seta")}</a></li>`;
      }).join("")}</ul>`;
  }

  // ---------- configurações ----------
  let mostrarSenha = false;
  function telaConfig() {
    const opTema = (id, nome, sub, prev) => `<button class="tema-op" role="radio" aria-checked="${temaAtual === id}" data-op-tema="${id}">
      <span class="tema-prev">${prev.map(p => `<span class="prev-${p}"><i></i><i style="width:80%"></i><i style="width:60%"></i></span>`).join("")}</span>
      <b>${nome}</b><small>${sub}</small></button>`;
    let conexao;
    if (APK) {
      conexao = `<div class="cfg-linha"><span class="cfg-ic">${ico("pc", 19)}</span><span class="cfg-txt">
          <b>${estadoSync === "login" ? "Não conectado" : estadoSync === "offline" ? "PC fora de alcance agora" : "Conectado ao PC"}</b>
          <span>${estadoSync === "login" ? "O app funciona normalmente só no celular. Conectar serve para juntar o progresso com o do PC de casa, no mesmo Wi-Fi." : esc(textoSync())}</span></span></div>
        <button class="btn ghost" data-pc>${estadoSync === "login" ? "Conectar ao PC" : "Trocar a conexão com o PC"}</button>`;
    } else {
      conexao = `<div class="cfg-linha"><span class="cfg-ic">${ico(IPHONE ? "salvar" : "pc", 19)}</span><span class="cfg-txt"><b>Progresso</b><span>${esc(textoSync())}</span></span></div>
        ${enderecoCelular ? `<p class="cfg-cel">No app do celular, toque em <b>Conectar ao PC</b> e digite o endereço <b>${esc(enderecoCelular)}</b>. O celular precisa estar no mesmo Wi-Fi.
          ${senhaCelular ? `<br>Senha: ${mostrarSenha ? `<b>${esc(senhaCelular)}</b> ` : ""}<button class="linkbtn" data-cfg="senha" style="background:none;border:0;padding:0;margin:0;cursor:pointer">${mostrarSenha ? "esconder" : "mostrar a senha"}</button>` : ""}</p>` : ""}
        ${REMOTO && !["localhost", "127.0.0.1"].includes(location.hostname) ? `<form method="post" action="sair"><button class="btn ghost">Sair deste aparelho</button></form>` : ""}`;
    }
    return `<nav class="trilha"><a href="#/">Início</a><span>›</span><span>Configurações</span></nav>
      <div class="cfg"><h1>Configurações</h1>
      <section class="cfg-sec"><h2>Aparência</h2>
        <div class="temas" role="radiogroup" aria-label="Aparência do app">
          ${opTema("auto", "Automático", "Igual ao aparelho", ["claro", "escuro"])}
          ${opTema("claro", "Claro", "Melhor de dia", ["claro"])}
          ${opTema("escuro", "Escuro", "Melhor à noite", ["escuro"])}
        </div></section>
      <section class="cfg-sec"><h2>Sons</h2><div class="cfg-card">
        <div class="cfg-linha"><span class="cfg-ic">${ico("som", 19)}</span>
          <span class="cfg-txt"><b>Sons suaves</b><span>Um toque baixinho ao marcar, concluir e dominar</span></span>
          <button class="chave" role="switch" aria-checked="${sonsLigados}" aria-label="Sons suaves" data-cfg="sons"></button></div>
        <button class="btn ghost" data-cfg="ouvir">${ico("play", 16)}Ouvir exemplo</button>
      </div></section>
      <section class="cfg-sec"><h2>${IPHONE ? "Neste aparelho" : "Conexão com o PC"}</h2><div class="cfg-card">${conexao}</div></section>
      <section class="cfg-sec"><h2>Progresso</h2><div class="cfg-card"><div class="cfg-lista">
        <button class="cfg-acao" data-cfg="exportar">${ico("salvar")}<span class="cfg-txt"><b>Salvar backup</b><span>Guarda um arquivo com tudo o que você já fez</span></span></button>
        <label class="cfg-acao">${ico("abrir")}<span class="cfg-txt"><b>Restaurar backup</b><span>Traz de volta um backup salvo antes</span></span><input type="file" id="bImport" accept=".json,application/json"></label>
        <button class="cfg-acao perigo" data-cfg="zerar">${ico("lixo")}<span class="cfg-txt"><b>${zerarArmado ? "Toque de novo para apagar tudo" : "Zerar progresso"}</b><span>${zerarArmado ? "Isso não tem volta" : "Pede confirmação antes de apagar"}</span></span></button>
      </div></div></section>
      </div>`;
  }

  function telaCategoria(catId) {
    const cat = CATS.find(c => c.id === catId);
    const lista = todas().filter(s => MATERIA[s.id].categoria === catId);
    return `<nav class="trilha"><a href="#/">Início</a><span>›</span><span>${cat.curto}</span></nav>
      <header class="topo"><div><p class="sobre">${cat.peso} questões na prova</p><h1>${cat.nome}</h1></div></header>
      ${filtros()}${secaoCategoria(cat, lista)}`;
  }

  function historicoHtml(s) {
    if (!s.hist.length) return "";
    return `<div class="bloco hist"><h2>Histórico antes deste app</h2><ul>${s.hist.map(h =>
      `<li>${esc(h.fonte)}: ${h.resp ? `${h.ac} de ${h.resp} certas na primeira tentativa` : "estudada"}</li>`).join("")}</ul>
      <p class="mini">O histórico conta na situação da matéria. As 15 questões deste aplicativo são novas.</p></div>`;
  }

  function videosHtml(m) {
    const vs = m.videos || [];
    if (!vs.length) return "";
    const data = d => d.split("-").reverse().join("/");
    return `<section class="bloco videos"><h2>Videoaulas</h2><div class="v-grade">${vs.map(v => {
      // A mesma aula aparece em mais de uma matéria e na trilha: assistida em um lugar vale em todos.
      const k = v.id;
      const vista = !!E.videos[k];
      const url = "https://www.youtube.com/watch?v=" + encodeURIComponent(v.id);
      return `<div class="v-card${vista ? " vista" : ""}">
        <a class="v-thumb" href="${url}" target="_blank" rel="noopener"><img src="https://i.ytimg.com/vi/${encodeURIComponent(v.id)}/mqdefault.jpg" alt="" loading="lazy"><span class="v-dur">${esc(v.duracao)}</span></a>
        <div class="v-info"><span class="v-tipo">${v.tipo === "aula" ? "Explicação" : "Questões comentadas"}</span>
          <a class="v-tit" href="${url}" target="_blank" rel="noopener">${esc(v.titulo)}</a>
          <span class="mini">${esc(v.canal)} · publicado em ${esc(data(v.publicado))}</span>
          <button class="btn ghost small" data-assistir="${esc(k)}" aria-pressed="${vista}">${vista ? "Assistida" : "Marcar como assistida"}</button></div></div>`;
    }).join("")}</div><p class="mini">Os vídeos abrem no YouTube, em outra aba. Marque como assistida quando terminar: conta na situação da matéria.</p></section>`;
  }

  const unidadeConcluida = (id, u) => E.lidas[id + "/" + u.id] &&
    questoesDaUnidade(CONTEUDO[id], u.id).every(q => E.resp[id + "/" + q.id]);

  // Resumo dos pontos que mais caem: explicação curta primeiro, letra da lei a um toque.
  // Fica recolhido para não empurrar a lista de tópicos para baixo.
  function essencialHtml(c) {
    const e = c.essencial;
    if (!e || !e.itens || !e.itens.length) return "";
    return `<details class="bloco essencial"><summary><h2>Resumo do que mais cai</h2><span class="mini">${esc(e.intro)}</span></summary>
      <div class="ess-corpo">${e.itens.map(it => `<div class="ess-item"><span class="ess-rot">${esc(it.rotulo)}</span>
        <p class="ess-simples">${esc(it.simples)}</p>
        ${it.pegadinha ? `<p class="ess-peg"><b>Pegadinha:</b> ${esc(it.pegadinha)}</p>` : ""}
        <details class="ess-lei"><summary>Texto da Constituição</summary>${it.texto.map(t => `<blockquote>${esc(t)}</blockquote>`).join("")}</details></div>`).join("")}</div></details>`;
  }

  // Aviso da revisão de um dia: quando abre, quanto deu a última e o que falta para dominar.
  function revisaoHtml(id, s) {
    const r = s.rev;
    if (!r) return "";
    const dominouNaRevisao = r.feita && r.acertos >= r.total - 1;
    if (s.st === "dom" && !dominouNaRevisao) return "";
    const feito = r.feita ? `Última revisão: ${r.acertos} de ${r.total}. ` : "";
    if (dominouNaRevisao) return `<p class="mini">${feito}Matéria dominada na revisão de um dia.</p>`;
    const falta = r.liberaEm - Date.now();
    const alvo = `Acertando ${r.total - 1} ou mais, a matéria fica dominada.`;
    if (falta > 0) {
      const horas = Math.ceil(falta / 3600000);
      return `<p class="mini">${feito}Revisão de um dia: refaça as ${r.total} questões ${horas > 1 ? `daqui a ${horas} horas` : "daqui a pouco"}. ${alvo}</p>`;
    }
    return `<p class="mini">${feito}Revisão de um dia liberada: <a href="#/q/${id}">refazer as ${r.total} questões</a>. ${alvo}</p>`;
  }

  // ---------- aula em áudio ----------
  // Uma faixa por tópico, narrada a partir do texto da própria matéria (ferramentas/audio.py). O player fica
  // fora do #main: trocar de tela não interrompe a aula. Posição e velocidade ficam só neste aparelho.
  const CHAVE_AUDIO = CHAVE + ":audio";
  const VELOCIDADES = [1, 1.25, 1.5, 1.75];
  const fmtSeg = seg => { const t = Math.max(0, Math.round(seg || 0)); return Math.floor(t / 60) + ":" + String(t % 60).padStart(2, "0"); };
  const faixasDe = id => (CONTEUDO[id] ? CONTEUDO[id].unidades : []).filter(u => AUDIOS[id] && AUDIOS[id][u.id]);
  let posA = (() => {
    try { return Object.assign({ vel: 1, pos: {}, ouvidas: {} }, JSON.parse(localStorage.getItem(CHAVE_AUDIO) || "{}")); }
    catch (e) { return { vel: 1, pos: {}, ouvidas: {} }; }
  })();
  const guardarAudio = () => { try { localStorage.setItem(CHAVE_AUDIO, JSON.stringify(posA)); } catch (e) { /* sem armazenamento: só não lembra a posição */ } };

  function audioMateriaHtml(id) {
    const fs = faixasDe(id);
    if (!fs.length) return "";
    const total = fs.reduce((n, u) => n + AUDIOS[id][u.id].seg, 0);
    const ouvidas = fs.filter(u => posA.ouvidas[id + "/" + u.id]).length;
    const nUnid = CONTEUDO[id].unidades.length;
    const parcial = fs.length < nUnid ? `${fs.length} de ${nUnid} tópicos narrados (os outros chegam nos próximos dias)` : "Todos os tópicos narrados";
    return `<div class="bloco aula-audio"><h2>Aula em áudio</h2>
      <p class="mini">${parcial} · ${Math.round(total / 60)} min · ${ouvidas} de ${fs.length} ouvidos. A narração segue o texto da matéria, com as pegadinhas no fim de cada tópico.</p>
      <div class="acoes"><button class="btn" data-ouvir="${id}">▶ ${ouvidas && ouvidas < fs.length ? "Continuar ouvindo" : "Ouvir a matéria"}</button></div></div>`;
  }

  const som = new Audio();
  som.preload = "auto";
  const barra = document.createElement("div");
  barra.className = "player";
  barra.hidden = true;
  barra.innerHTML = `<div class="pl-info"><b id="plTit"></b><span class="mini" id="plSub"></span></div>
    <div class="pl-linha"><input type="range" id="plPos" min="0" max="1000" value="0" aria-label="Posição na faixa">
      <span class="pl-tempo" id="plTempo">0:00</span></div>
    <div class="pl-ctrl">
      <button data-pl="ant" aria-label="Tópico anterior">⏮</button>
      <button data-pl="volta" aria-label="Voltar 15 segundos">−15</button>
      <button data-pl="play" class="pl-play" aria-label="Tocar ou pausar">▶</button>
      <button data-pl="frente" aria-label="Avançar 15 segundos">+15</button>
      <button data-pl="prox" aria-label="Próximo tópico">⏭</button>
      <button data-pl="vel" class="pl-vel" aria-label="Velocidade">1x</button>
      <button data-pl="fechar" aria-label="Fechar o player">✕</button>
    </div>`;
  document.body.appendChild(barra);
  let tocador = null;   // { id, fila: [uid], i, inicio, url, pedido }

  function tocarAula(id, uid) {
    const fila = faixasDe(id).map(u => u.id);
    if (!fila.length) return;
    // Sem tópico escolhido: continua do primeiro ainda não ouvido (ou do começo, se já ouviu tudo).
    let i = uid ? fila.indexOf(uid) : fila.findIndex(u => !posA.ouvidas[id + "/" + u]);
    if (i < 0) i = 0;
    tocador = { id, fila, i };
    carregarFaixa();
  }

  function carregarFaixa(inicio) {
    const t = tocador;
    const uid = t.fila[t.i];
    const k = t.id + "/" + uid;
    const pedido = t.pedido = {};
    t.inicio = inicio != null ? inicio : (posA.pos[k] || 0);
    som.pause();
    barra.hidden = false;
    document.body.classList.add("com-player");
    pintarBarra("Carregando…");
    // Baixa a faixa inteira e toca de um blob: avançar e voltar funcionam igual no navegador e no APK,
    // sem depender do servidor aceitar pedido de pedaço do arquivo.
    fetch("audio/" + t.id + "/" + uid + ".ogg?h=" + AUDIOS[t.id][uid].h)
      .then(r => { if (!r.ok) throw new Error("faixa respondeu " + r.status); return r.blob(); })
      .then(b => {
        if (t.pedido !== pedido || tocador !== t) return;   // trocou de faixa enquanto baixava
        if (t.url) URL.revokeObjectURL(t.url);
        t.url = URL.createObjectURL(b);
        som.src = t.url;
        som.playbackRate = posA.vel;
        return som.play();
      })
      .catch(erro => {
        console.error("[quiz] áudio não tocou:", erro);
        pintarBarra(APK ? "Esta faixa ainda não foi baixada do PC. Abra o app no Wi-Fi de casa para baixar." : "Não consegui abrir esta faixa.");
      });
  }

  function pintarBarra(sub) {
    if (!tocador) return;
    const c = CONTEUDO[tocador.id];
    const u = c.unidades.find(x => x.id === tocador.fila[tocador.i]);
    $("#plTit").textContent = u.rotulo + " · " + u.titulo;
    $("#plSub").textContent = sub || (MATERIA[tocador.id].titulo + " · faixa " + (tocador.i + 1) + " de " + tocador.fila.length);
    barra.querySelector('[data-pl="play"]').textContent = som.paused ? "▶" : "❚❚";
    barra.querySelector('[data-pl="vel"]').textContent = String(posA.vel).replace(".", ",") + "x";
    barra.querySelector('[data-pl="ant"]').disabled = tocador.i === 0;
    barra.querySelector('[data-pl="prox"]').disabled = tocador.i === tocador.fila.length - 1;
  }

  function avisarApk() {
    // O APK mantém o áudio tocando com a tela apagada enquanto isto estiver ligado.
    if (APK && typeof Apk.tocando === "function") {
      const u = tocador && CONTEUDO[tocador.id].unidades.find(x => x.id === tocador.fila[tocador.i]);
      Apk.tocando(!som.paused, u ? MATERIA[tocador.id].titulo + " · " + u.rotulo : "");
    }
  }

  som.addEventListener("loadedmetadata", () => {
    if (tocador && tocador.inicio && tocador.inicio < som.duration - 2) som.currentTime = tocador.inicio;
  });
  let ultimoGuardado = 0;
  som.addEventListener("timeupdate", () => {
    if (!tocador || !som.duration) return;
    $("#plPos").value = String(Math.round(som.currentTime / som.duration * 1000));
    $("#plTempo").textContent = fmtSeg(som.currentTime) + " / " + fmtSeg(som.duration);
    if (Math.abs(som.currentTime - ultimoGuardado) > 5) {
      ultimoGuardado = som.currentTime;
      posA.pos[tocador.id + "/" + tocador.fila[tocador.i]] = Math.floor(som.currentTime);
      guardarAudio();
    }
  });
  som.addEventListener("play", () => { pintarBarra(); avisarApk(); });
  som.addEventListener("pause", () => { pintarBarra(); avisarApk(); });
  som.addEventListener("ended", () => {
    const k = tocador.id + "/" + tocador.fila[tocador.i];
    posA.ouvidas[k] = new Date().toISOString();
    delete posA.pos[k];
    guardarAudio();
    if (tocador.i < tocador.fila.length - 1) { tocador.i++; carregarFaixa(0); }
    else { pintarBarra("Fim da aula desta matéria."); avisarApk(); }
  });
  $("#plPos").addEventListener("input", e => { if (som.duration) som.currentTime = e.target.value / 1000 * som.duration; });
  barra.addEventListener("click", e => {
    const b = e.target.closest("[data-pl]");
    if (!b || !tocador) return;
    const a = b.dataset.pl;
    if (a === "play") { if (som.paused) som.play().catch(() => carregarFaixa()); else som.pause(); }
    else if (a === "volta") som.currentTime = Math.max(0, som.currentTime - 15);
    else if (a === "frente") som.currentTime = Math.min(som.duration || 0, som.currentTime + 15);
    else if (a === "ant" && tocador.i > 0) { tocador.i--; carregarFaixa(0); }
    else if (a === "prox" && tocador.i < tocador.fila.length - 1) { tocador.i++; carregarFaixa(0); }
    else if (a === "vel") {
      posA.vel = VELOCIDADES[(VELOCIDADES.indexOf(posA.vel) + 1) % VELOCIDADES.length];
      som.playbackRate = posA.vel;
      guardarAudio();
      pintarBarra();
    } else if (a === "fechar") {
      som.pause();
      tocador = null;
      barra.hidden = true;
      document.body.classList.remove("com-player");
      avisarApk();
    }
  });
  document.addEventListener("click", e => {
    const b = e.target.closest("[data-ouvir]");
    if (b) tocarAula(b.dataset.ouvir, b.dataset.uid);
  });

  function telaMateria(id) {
    const m = MATERIA[id];
    const s = stats(id);
    const cat = CATS.find(c => c.id === m.categoria);
    const topo = `<nav class="trilha"><a href="#/">Início</a><span>›</span><a href="#/estudar/${cat.id}">${cat.curto}</a></nav>
      <header class="m-head">${chip(s.st)}<h1>${esc(m.titulo)}</h1>${s.tem ? `<p class="resumo">${esc(s.c.resumo)}</p>` : ""}</header>`;
    if (!s.tem) {
      return topo + `<div class="bloco preparo"><h2>Conteúdo em preparação</h2>
        <p>Esta matéria ainda está sendo escrita e revisada. Quando ficar pronta, aparece aqui com a explicação em ordem e as 15 questões.</p>
        <p class="mini">O que o edital cobra: ${esc(m.escopo)}</p></div>` + videosHtml(m) + historicoHtml(s);
    }
    const c = s.c;
    const artigo = porArtigo(c);
    const proxima = c.unidades.find(u => !unidadeConcluida(id, u)) || c.unidades[0];
    const linhas = c.unidades.map(u => {
      const qs = questoesDaUnidade(c, u.id);
      const rs = qs.map(q => E.resp[id + "/" + q.id]).filter(Boolean);
      const ac = rs.filter(r => r.p.c).length;
      const lida = !!E.lidas[id + "/" + u.id];
      const estado = rs.length ? `${rs.length} de ${qs.length} feitas · ${plural(ac, "certa", "certas")}` : plural(qs.length, "questão", "questões");
      return `<li><a href="#/u/${id}/${u.id}"><span class="u-rot">${esc(u.rotulo)}</span><span class="u-tit">${esc(u.titulo)}</span>
        <span class="u-est">${lida ? ICONE.dom.replace('class="ic-dom"', "") : ""}${estado}</span></a></li>`;
    }).join("");
    return topo + `
      <div class="m-stats">
        <div><span class="mini">Questões respondidas</span><b>${s.resp} de ${s.total}</b></div>
        <div><span class="mini">Acerto na 1ª tentativa</span><b>${s.resp ? fmtPct(s.ac / s.resp) : "sem dados"}</b></div>
        <div><span class="mini">${artigo ? "Artigos lidos" : "Tópicos lidos"}</span><b>${s.lidas} de ${s.nUnid}</b></div>
        <div><span class="mini">Erros para revisar</span><b>${s.erros}</b></div>
      </div>
      ${s.sm.resp ? `<p class="mini">Nos simulados: ${s.sm.ac} de ${plural(s.sm.resp, "questão certa", "questões certas")}.</p>` : ""}
      ${dominarHtml(s)}
      <div class="acoes">
        <a class="btn" href="#/u/${id}/${proxima.id}">${s.lidas ? "Continuar" : "Começar"} por ${esc(proxima.rotulo)}</a>
        <a class="btn ghost" href="#/q/${id}">Fazer as ${s.total} questões</a>
        ${(c.versoes || []).map(v => {
          const acertos = resultadoVersao(id, v);
          return `<a class="btn ghost" href="#/v/${id}/${v.id}">${esc(v.titulo)}${acertos === null ? " · 15 questões novas" : ` · ${acertos} de ${v.questoes.length} na 1ª tentativa`}</a>`;
        }).join("")}
        ${s.erros ? `<a class="btn ghost" href="#/e/${id}">Revisar ${plural(s.erros, "erro", "erros")}</a>` : ""}
      </div>
      ${c.versoes && c.versoes.length && s.st !== "dom" ? `<p class="mini">As versões extras têm questões diferentes das 15 da matéria e podem ser feitas no mesmo dia. Vale a primeira tentativa: 14 ou mais certas em uma delas dominam a matéria.</p>` : ""}
      ${revisaoHtml(id, s)}
      ${essencialHtml(c)}
      ${audioMateriaHtml(id)}
      ${videosHtml(m)}
      <p class="fonte">Fonte: ${esc(c.fonte)}</p>
      <ol class="unidades" aria-label="${artigo ? "Artigos em ordem" : "Tópicos em ordem"}">${linhas}</ol>
      ${historicoHtml(s)}`;
  }

  // Cartão de dominar: libera com 75% de acerto na primeira tentativa, depois de fazer todas as questões.
  function dominarHtml(s) {
    if (!s.total) return "";
    const minimo = Math.ceil(s.total * DOMINAR_MIN);
    const frac = s.ac / s.total;
    let corpo;
    if (s.manual) {
      corpo = `<p class="feito">Você marcou esta matéria como dominada.</p>
        <button class="btn ghost" data-dom="desfazer">Desfazer</button>`;
    } else if (s.st === "dom") {
      corpo = `<p class="feito">Matéria dominada.</p>`;
    } else if (s.libera) {
      corpo = `<p>Você acertou <b>${s.ac} de ${s.total} (${Math.round(frac * 100)}%)</b> na primeira tentativa. Já pode marcar a matéria como dominada.</p>
        <button class="btn" data-dom="marcar">${ico("certo", 18)}Marcar como dominada</button>`;
    } else {
      const falta = s.resp < s.total
        ? `Faça as ${s.total} questões primeiro: ${s.resp ? `faltam ${s.total - s.resp}` : "nenhuma feita ainda"}.`
        : `Você tem ${s.ac}; faltam ${minimo - s.ac}.`;
      corpo = `<p>Libera com <b>75% de acerto: ${minimo} de ${s.total}</b>. ${falta}</p>
        <button class="btn trancado" aria-disabled="true" disabled>${ico("cadeado", 17)}Marcar como dominada</button>`;
    }
    return `<section class="bloco dominar"><h2><span class="dom-ic">${ico("certo", 18)}</span>Dominar esta matéria</h2>
      <div class="dom-barra"><div class="trilho-b" role="img" aria-label="${s.ac} de ${s.total} certas na primeira tentativa"><i class="${s.libera ? "libera" : ""}" style="width:${Math.round(frac * 100)}%"></i></div>
        <span class="dom-marca" aria-hidden="true"></span><span class="dom-rot" aria-hidden="true">75%</span></div>
      ${corpo}
      ${s.st === "dom" && !s.manual ? "" : `<p class="mini">Sem marcar, ela fica dominada sozinha com ${s.total - 1} de ${s.total}.</p>`}</section>`;
  }

  function telaUnidade(id, uid) {
    const m = MATERIA[id];
    const c = CONTEUDO[id];
    const i = c.unidades.findIndex(u => u.id === uid);
    const u = c.unidades[i];
    const ant = c.unidades[i - 1];
    const prox = c.unidades[i + 1];
    const artigo = /^art/i.test(u.rotulo);
    const lida = !!E.lidas[id + "/" + uid];
    const nq = questoesDaUnidade(c, uid).length;
    E.ultimo = { hash: "#/u/" + id + "/" + uid, titulo: m.titulo + " · " + u.rotulo, em: new Date().toISOString() };
    salvar();
    const n = c.unidades.length;
    const segs = c.unidades.map((x, j) => `<i class="${j === i ? "atual" : E.lidas[id + "/" + x.id] ? "feito" : ""}"></i>`).join("");
    // Concluir marca o tópico como lido e já abre o próximo (ou as questões da matéria, no último).
    const destino = prox ? `#/u/${id}/${prox.id}` : `#/q/${id}`;
    return `<div class="u-barra">
        <nav class="trilha"><a href="#/">Início</a><span>›</span><a href="#/m/${id}">${esc(m.titulo)}</a></nav>
        <div class="u-linha"><p class="u-pos">${porArtigo(c) ? "Artigo" : "Tópico"} ${i + 1} de ${n}</p>
          ${nq ? `<button class="u-pular" data-pular>${plural(nq, "questão", "questões")}${ico("baixo", 15)}</button>` : ""}</div>
        <div class="u-segs" style="grid-template-columns:repeat(${n}, minmax(0, 1fr))" aria-hidden="true">${segs}</div>
      </div>
      <header class="u-head">
        <h1><span class="u-rotulo">${esc(u.rotulo)}</span>${esc(u.titulo)}</h1>
        ${AUDIOS[id] && AUDIOS[id][uid] ? `<button class="btn ghost small" data-ouvir="${id}" data-uid="${uid}">▶ Ouvir este tópico · ${fmtSeg(AUDIOS[id][uid].seg)}</button>` : ""}</header>
      <article class="bloco expl">
        ${u.explicacao}
        ${u.letraDaLei && u.letraDaLei.length ? `<div class="lei"><h2>Letra da lei</h2>${u.letraDaLei.map(t => `<blockquote>${esc(t)}</blockquote>`).join("")}</div>` : ""}
        ${u.pegadinhas && u.pegadinhas.length ? `<div class="peg"><h2>${ICONE_PEG}Pegadinhas da banca</h2><ul>${u.pegadinhas.map(t => `<li>${esc(t)}</li>`).join("")}</ul></div>` : ""}
        <button class="btn ghost small" id="bLida" aria-pressed="${lida}">${lida ? "Lido" : "Marcar como lido"}</button>
      </article>
      <section class="perguntas"><h2>Perguntas ${artigo ? "deste artigo" : "deste tópico"} <span class="mini">${plural(nq, "questão", "questões")}</span></h2><div id="runner"></div></section>
      <nav class="u-nav">
        ${ant ? `<a class="btn ghost" href="#/u/${id}/${ant.id}">${ico("voltar", 18)}<span class="so-pc">${esc(ant.rotulo)}</span><span class="so-cel">Anterior</span></a>`
          : `<a class="btn ghost" href="#/m/${id}">${ico("voltar", 18)}Matéria</a>`}
        <button class="btn u-concluir" data-concluir="${destino}"><span>Concluir e avançar<small>${prox ? "Próximo: " + esc(prox.rotulo) : `Depois: as ${c.questoes.length} questões da matéria`}</small></span>${ico("seta", 18)}</button>
      </nav>`;
  }

  function telaQuiz(r) {
    const todasMat = r.id === "todas";
    const titulo = todasMat ? "Revisão de todos os erros" : MATERIA[r.id].titulo;
    const versao = r.tipo === "versao" ? acharVersao(r.id, r.vid) : null;
    const sub = versao ? `${versao.titulo}: 15 questões diferentes das da matéria. Com 14 ou mais certas na primeira tentativa, a matéria fica dominada`
      : r.tipo === "quiz" ? "As 15 questões da matéria, em ordem sorteada" : "Questões em que sua última resposta foi errada";
    return `<nav class="trilha"><a href="#/">Início</a>${todasMat ? "" : `<span>›</span><a href="#/m/${r.id}">${esc(MATERIA[r.id].titulo)}</a>`}</nav>
      <header class="u-head"><p class="u-pos">${sub}</p><h1>${esc(titulo)}</h1></header>
      <div id="runner"></div>`;
  }

  // ---------- sequência de questões ----------
  let sessao = null;

  function iniciarRunner(modo, itens, ctx) {
    sessao = { modo, ctx, itens: itens.map(it => ({ mid: it.mid, qid: it.qid, ordem: embaralhar(indices(acharQuestao(it.mid, it.qid))) })), pos: 0, ok: 0, bad: 0, respondida: false, erradas: [] };
    desenhar();
  }

  function placar() {
    const n = sessao.itens.length;
    const feito = Math.min(sessao.pos + (sessao.respondida ? 1 : 0), n);
    return `<div class="placar" id="placar"><span>${feito} de ${n}</span><span class="ok">${plural(sessao.ok, "certa", "certas")}</span>
      <span class="bad">${plural(sessao.bad, "errada", "erradas")}</span><span class="barra" aria-hidden="true"><i style="width:${n ? (feito / n) * 100 : 0}%"></i></span></div>`;
  }

  function desenhar() {
    const el = $("#runner");
    if (!el || !sessao) return;
    const n = sessao.itens.length;
    if (!n) {
      el.innerHTML = `<div class="bloco"><p class="vazio">${sessao.modo === "erros" ? "Nenhum erro para revisar: sua última resposta em cada questão está certa." : "Não há questões aqui."}</p></div>`;
      return;
    }
    if (sessao.pos >= n) {
      el.innerHTML = fim();
      const b = $("#bRefazer");
      if (b) b.addEventListener("click", () => iniciarRunner("erros", sessao.erradas, sessao.ctx));
      return;
    }
    const it = sessao.itens[sessao.pos];
    const q = acharQuestao(it.mid, it.qid);
    const u = acharUnidade(it.mid, q.unidade);
    const origem = sessao.ctx.id === "todas" ? esc(MATERIA[it.mid].titulo) + " · " : "";
    el.innerHTML = `${placar()}
      <article class="q-card">
        <div class="q-meta"><span class="q-num">Questão ${sessao.pos + 1} <span>de ${n}</span></span><span>${origem}${esc(u.rotulo)} · ${DIF[q.dificuldade] || ""}</span></div>
        <div class="q-enun">${q.enunciado}</div>
        <ol class="alts">${it.ordem.map((o, i) =>
          `<li><button class="alt" data-o="${o}" data-i="${i}"><span class="lt">${LETRAS[i]}</span><span>${q.alternativas[o]}</span></button></li>`).join("")}</ol>
        <div id="fb" aria-live="polite"></div>
        <div class="q-acoes"><span class="dica">Teclas A a E respondem · Enter avança</span><span id="prox"></span></div>
        ${sessao.modo !== "unidade" ? `<details class="rever"><summary>Rever a explicação: ${esc(u.rotulo)} · ${esc(u.titulo)}</summary><div class="expl">${u.explicacao}</div></details>` : ""}
      </article>`;
    el.querySelectorAll(".alt").forEach(b => b.addEventListener("click", () => responder(Number(b.dataset.o))));
  }

  function responder(o) {
    if (!sessao || sessao.respondida) return;
    const it = sessao.itens[sessao.pos];
    const q = acharQuestao(it.mid, it.qid);
    const certa = o === q.correta;
    sessao.respondida = true;
    if (certa) sessao.ok++;
    else { sessao.bad++; sessao.erradas.push({ mid: it.mid, qid: it.qid }); }
    const agora = new Date().toISOString();
    const reg = { e: o, c: certa, t: agora };
    const k = it.mid + "/" + it.qid;
    const ant = E.resp[k];
    E.resp[k] = ant ? { p: ant.p, u: reg, n: (ant.n || 1) + 1 } : { p: reg, u: reg, n: 1 };
    if (sessao.modo === "unidade") E.lidas[it.mid + "/" + q.unidade] = E.lidas[it.mid + "/" + q.unidade] || agora;
    salvar();
    somSuave(certa ? "ok" : "toque");

    document.querySelectorAll("#runner .alt").forEach(b => {
      const x = Number(b.dataset.o);
      b.disabled = true;
      b.classList.add(x === q.correta ? "certa" : x === o ? "errada" : "apagada");
    });
    const letra = LETRAS[it.ordem.indexOf(q.correta)];
    $("#fb").innerHTML = `<div class="fb ${certa ? "ok" : "bad"}"><p class="fb-v">${certa ? "Certo" : "Errado"}</p>
      ${certa ? "" : `<p>A correta é a <b>${letra}</b>: ${q.alternativas[q.correta]}</p>`}<p>${q.comentario}</p></div>`;
    const ultima = sessao.pos === sessao.itens.length - 1;
    $("#prox").innerHTML = `<button class="btn" id="bProx">${ultima ? "Ver resultado" : "Próxima"}</button>`;
    $("#bProx").addEventListener("click", avancar);
    $("#bProx").focus({ preventScroll: true });
    $("#placar").outerHTML = placar();
    const bl = $("#bLida");
    if (bl && sessao.modo === "unidade") { bl.setAttribute("aria-pressed", "true"); bl.textContent = "Lido"; }
    renderSide(rota());
  }

  function avancar() {
    if (!sessao || !sessao.respondida) return;
    sessao.pos++;
    sessao.respondida = false;
    desenhar();
    const r = $("#runner");
    if (r && r.getBoundingClientRect().top < 0) r.scrollIntoView({ block: "start" });
  }

  function fim() {
    const n = sessao.itens.length;
    const p = sessao.ok / n;
    const msg = p >= 0.95 ? "No ritmo da meta de 95% de acerto."
      : p >= 0.8 ? "Perto da meta de 95%. Releia a explicação de cada erro."
      : "Abaixo da meta. Volte à explicação do que errou antes de refazer.";
    const vistas = new Set();
    const rever = [];
    for (const it of sessao.erradas) {
      const q = acharQuestao(it.mid, it.qid);
      const chave = it.mid + "/" + q.unidade;
      if (vistas.has(chave)) continue;
      vistas.add(chave);
      rever.push({ mid: it.mid, u: acharUnidade(it.mid, q.unidade) });
    }
    let botoes;
    if (sessao.modo === "unidade") {
      const { id, uid } = sessao.ctx;
      const us = CONTEUDO[id].unidades;
      const prox = us[us.findIndex(u => u.id === uid) + 1];
      botoes = (prox ? `<a class="btn" href="#/u/${id}/${prox.id}">Próximo: ${esc(prox.rotulo)}</a>` : `<a class="btn" href="#/q/${id}">Fazer as 15 questões da matéria</a>`) +
        `<a class="btn ghost" href="#/m/${id}">Voltar à matéria</a>`;
    } else {
      botoes = (sessao.erradas.length ? `<button class="btn" id="bRefazer">Refazer as ${sessao.erradas.length} erradas agora</button>` : "") +
        (sessao.ctx.id !== "todas" ? `<a class="btn ghost" href="#/m/${sessao.ctx.id}">Voltar à matéria</a>` : "") +
        `<a class="btn ghost" href="#/">Início</a>`;
    }
    return `<div class="bloco fim"><p class="fim-n">${sessao.ok}<small> de ${n}</small></p>
      <p><b>${Math.round(p * 100)}% de acerto.</b> ${msg}</p>
      ${rever.length ? `<h3 class="sub">Para rever antes de seguir</h3><ul class="rever-lista">${rever.map(x =>
        `<li><a href="#/u/${x.mid}/${x.u.id}"><b>${esc(x.u.rotulo)}</b> · ${esc(x.u.titulo)}</a>${sessao.ctx.id === "todas" ? ` <span class="mini">${esc(MATERIA[x.mid].titulo)}</span>` : ""}</li>`).join("")}</ul>` : ""}
      <div class="acoes">${botoes}</div></div>`;
  }

  // ---------- simulados ----------
  const pad = n => String(n).padStart(2, "0");
  const fmtNum = x => (Math.round(x * 10) / 10).toLocaleString("pt-BR");
  const fmtPts = (ac, n) => fmtNum((ac * 100) / n);
  // No TJSP toda questão vale o mesmo: a conta é em acertos (0 a 70), e a nota do edital é acertos ÷ 7 (0 a 10).
  const PTS = Object.fromEntries(CATS.map(c => [c.id, c.pts]));
  const pontos = t => t.porCat ? Object.entries(t.porCat).reduce((a, [c, x]) => a + x.ac * (PTS[c] || 0), 0) : (t.ac * PONTOS_TOTAL) / t.n;
  // Situação em cada bloco do edital; sem o detalhe por disciplina (tentativa antiga), não dá para julgar.
  const porBloco = t => BLOCOS_EDITAL.map(b => {
    const x = b.cats.reduce((a, c) => { const y = (t.porCat || {})[c]; if (y) { a.ac += y.ac; a.n += y.n; } return a; }, { ac: 0, n: 0 });
    return { ...b, ...x, min: Math.ceil(x.n / 2), caiu: b.elimina && x.ac < x.n / 2 };
  });
  const habilitado = t => t.ac >= t.n / 2 && !porBloco(t).some(b => b.caiu);
  const fmtTempo = ms => {
    const s = Math.floor(ms / 1000);
    return `${Math.floor(s / 3600)}:${pad(Math.floor(s / 60) % 60)}:${pad(s % 60)}`;
  };
  const chaveQ = q => q.mid + "/" + q.qid;

  function proximoSimulado() {
    const emCurso = SIMULADOS.find(s => E.sims[s.id] && E.sims[s.id].atual);
    if (emCurso) return { s: emCurso, atual: E.sims[emCurso.id].atual };
    const s = SIMULADOS.find(x => !ultimaTentativa(x.id));
    return s ? { s, atual: null } : null;
  }

  function corrigir(s, resp) {
    const porCat = {};
    let ac = 0;
    for (const q of s.questoes) {
      const c = porCat[q.cat] || (porCat[q.cat] = { ac: 0, n: 0 });
      c.n++;
      if (resp[chaveQ(q)] === q.correta) { c.ac++; ac++; }
    }
    return { ac, porCat };
  }

  function telaSimulados() {
    const itens = SIMULADOS.map(s => ({ s, t: ultimaTentativa(s.id), atual: E.sims[s.id] && E.sims[s.id].atual }));
    const feitos = itens.filter(x => x.t);
    const media = feitos.length ? feitos.reduce((a, x) => a + pontos(x.t), 0) / feitos.length : null;
    const prox = proximoSimulado();
    return `<nav class="trilha"><a href="#/">Início</a><span>›</span><span>Simulados</span></nav>
      <header class="topo"><div><p class="sobre">70 questões na ordem do edital: 16 de Português, 30 de Direito e 24 de Conhecimentos Gerais</p><h1>Simulados da prova geral</h1></div>
        ${feitos.length ? `<p class="prazo"><b>${feitos.length}</b> de ${N_SIMULADOS} feitos · média de <b>${fmtNum(media)}</b> de ${PONTOS_TOTAL} acertos</p>` : ""}</header>
      ${SIMULADOS.length < N_SIMULADOS ? `<p class="aviso">${SIMULADOS.length} de ${N_SIMULADOS} simulados prontos. Os outros aparecem aqui assim que ficarem prontos.</p>` : ""}
      <section class="bloco sim-regras"><h2>Como funciona</h2><ul>
        <li>Toda questão vale o mesmo, e a nota vai de 0 a 10. O edital elimina quem acerta menos de <b>8 das 16 de Português</b>, menos de <b>15 das 30 de Direito</b> ou menos de <b>35 das 70 no total</b>. Conhecimentos Gerais só classifica.</li>
        <li>Durante o simulado não aparece se você acertou. A correção e o gabarito comentado vêm na entrega. Questão em branco conta como erro.</li>
        <li>Faça um por semana e use a semana seguinte para estudar o que errou. Nenhuma questão se repete entre os simulados nem com as 15 questões de cada matéria.</li>
        <li>Tempo de referência: ${TEMPO_TEXTO} para as 70 questões. Na prova são 5 horas para a objetiva e a redação juntas: a 1h30 que sobra é da redação. O relógio só marca, não encerra a prova, e pausa quando você sai da tela. As respostas ficam salvas para continuar depois.</li>
      </ul></section>
      ${feitos.length ? `<section class="bloco sim-graf"><h2>Evolução</h2>
        <div class="sim-evol" role="img" aria-label="${esc(feitos.map(x => `Simulado ${pad(x.s.n)}: ${fmtNum(pontos(x.t))} acertos`).join("; "))}">${feitos.map(x =>
          `<i class="${pontos(x.t) >= PONTOS_MIN ? "" : "baixo"}" style="height:${pontos(x.t) / PONTOS_TOTAL * 100}%" data-tip="Simulado ${pad(x.s.n)}: ${fmtNum(pontos(x.t))} acertos"></i>`).join("")}<span class="corte" aria-hidden="true"></span></div>
        <p class="mini">A linha tracejada marca os ${PONTOS_MIN} acertos do mínimo geral.</p></section>` : ""}
      <ol class="sims">${itens.map(({ s, t, atual }) => {
        const eProx = prox && prox.s.id === s.id;
        let estado, cls = "";
        if (atual) { estado = `Em andamento · ${Object.keys(atual.resp).length} de ${s.questoes.length} respondidas`; cls = " andamento"; }
        else if (t) { estado = `<b>${plural(t.ac, "acerto", "acertos")}</b> · nota ${fmtNum(t.ac * 10 / t.n)}`; cls = habilitado(t) ? " feito" : " feito baixo"; }
        else estado = eProx ? "Próximo a fazer" : "Não feito";
        return `<li><a class="sim${cls}${eProx ? " prox" : ""}" href="#/s/${s.id}"><span class="sim-n">Simulado ${pad(s.n)}</span>
          <span class="sim-e">${estado}</span></a></li>`;
      }).join("")}</ol>`;
  }

  function contagemPorDisciplina(s, rotulo) {
    return `<ul class="res-cat">${ORDEM_PROVA.map(c => `<li><span class="rc-t">${NOME_CAT[c]}</span><span class="rc-v"><b>${s.questoes.filter(q => q.cat === c).length}</b> ${rotulo}</span></li>`).join("")}</ul>`;
  }

  function telaInicioSimulado(s) {
    return `<nav class="trilha"><a href="#/">Início</a><span>›</span><a href="#/s">Simulados</a></nav>
      <header class="u-head"><p class="u-pos">Simulado da prova geral · ${s.questoes.length} questões</p><h1>Simulado ${pad(s.n)}</h1></header>
      <div class="bloco sim-inicio">
        ${contagemPorDisciplina(s, "questões")}
        <p>Separe um tempo sem interrupção e papel para as contas. Nada é corrigido até a entrega, e questão em branco conta como erro. Dá para parar e continuar depois.</p>
        <div class="acoes"><button class="btn" data-sim="iniciar">Começar o simulado</button><a class="btn ghost" href="#/s">Voltar</a></div>
      </div>`;
  }

  // ---- modo prova ----
  let prova = null;
  let relogio = null;

  function acumular() {
    const st = prova && E.sims[prova.id];
    if (!st || !st.atual) return;
    const agora = Date.now();
    // Só conta com a tela visível; um salto grande entre dois toques é o computador dormindo.
    if (!document.hidden) st.atual.gasto += Math.min(agora - prova.tick, 60000);
    prova.tick = agora;
  }

  function mostrarRelogio() {
    const el = $("#relogio");
    const st = prova && E.sims[prova.id];
    if (!el || !st || !st.atual) return;
    const g = st.atual.gasto;
    el.classList.toggle("passou", g > TEMPO_PROVA);
    el.innerHTML = `<span class="mini">${g > TEMPO_PROVA ? "Passou das " + TEMPO_TEXTO : "Tempo de prova"}</span><b>${fmtTempo(g)}</b><span class="mini">referência ${fmtTempo(TEMPO_PROVA)}</span>`;
  }

  function pararRelogio() {
    if (relogio) { clearInterval(relogio); relogio = null; }
    if (prova) { acumular(); salvar(); prova = null; }
  }

  document.addEventListener("visibilitychange", () => {
    if (!prova) return;
    if (document.hidden) { acumular(); salvar(); } else prova.tick = Date.now();
  });

  function telaProva(s) {
    return `<nav class="trilha"><a href="#/">Início</a><span>›</span><a href="#/${s.bloco ? "b" : "s"}">${s.bloco ? "Provões" : "Simulados"}</a></nav>
      <header class="prova-head"><div><p class="u-pos">${s.bloco ? "Provão da matéria" : "Simulado da prova geral"} · ${s.questoes.length} questões</p><h1>${s.bloco ? esc(s.titulo) : "Simulado " + pad(s.n)}</h1></div>
        <div class="relogio" id="relogio"></div></header>
      <div id="prova"></div>`;
  }

  function entregaHtml(s, a) {
    const faltam = s.questoes.length - Object.keys(a.resp).length;
    if (!prova.confirmar) {
      return `<button class="btn ghost" data-sim="entregar">Entregar simulado</button>
        <span class="mini">${faltam ? `${plural(faltam, "questão", "questões")} em branco` : "Todas respondidas"}</span>`;
    }
    return `<div class="bloco confirma"><p><b>${faltam ? `Ainda ${faltam === 1 ? "há 1 questão" : `há ${faltam} questões`} em branco, que ${faltam === 1 ? "conta" : "contam"} como erro.` : "Todas as questões estão respondidas."}</b>
      Depois de entregar, as respostas desta tentativa não mudam mais.</p>
      <div class="acoes"><button class="btn" data-sim="confirmar">Confirmar entrega</button><button class="btn ghost" data-sim="cancelar">Continuar respondendo</button></div></div>`;
  }

  function desenharProva() {
    const el = $("#prova");
    if (!el || !prova) return;
    const s = SIM[prova.id];
    const a = E.sims[prova.id].atual;
    const n = s.questoes.length;
    const q = s.questoes[a.pos];
    const marcada = a.resp[chaveQ(q)];
    const nResp = Object.keys(a.resp).length;
    const mapa = ORDEM_PROVA.map(cat => {
      const idx = s.questoes.map((x, i) => (x.cat === cat ? i : -1)).filter(i => i >= 0);
      if (!idx.length) return "";
      return `<div class="mapa-g"><span class="mapa-t">${CATS.find(c => c.id === cat).curto}</span><div class="mapa-b">${idx.map(i => {
        const feita = a.resp[chaveQ(s.questoes[i])] != null;
        return `<button data-sim="ir" data-i="${i}" class="${i === a.pos ? "on" : ""}${feita ? " feita" : ""}" aria-label="Questão ${i + 1}${feita ? ", respondida" : ""}"${i === a.pos ? ' aria-current="true"' : ""}>${i + 1}</button>`;
      }).join("")}</div></div>`;
    }).join("");
    // No celular o mapa fica escondido e abre como folha por cima da questão (botão Mapa).
    el.classList.toggle("mapa-aberto", !!prova.mapa);
    el.innerHTML = `
      <nav class="mapa" aria-label="Questões do simulado">
        <div class="mapa-cab"><h2>Mapa do simulado</h2><button class="btn-mapa" data-sim="fechar-mapa" aria-label="Fechar o mapa">${ico("fechar", 18)}</button></div>
        ${mapa}
        <div class="mapa-pe"><button class="btn ghost" data-sim="entregar">Entregar simulado · ${n - nResp ? plural(n - nResp, "em branco", "em branco") : "todas respondidas"}</button></div>
      </nav>
      <div class="placar"><span>${nResp} de ${n} respondidas</span><span class="barra" aria-hidden="true"><i style="width:${(nResp / n) * 100}%"></i></span></div>
      <article class="q-card">
        <div class="q-meta"><span class="q-num">Questão ${a.pos + 1} <span>de ${n}</span></span><span>${NOME_CAT[q.cat]}</span>
          <button class="btn-mapa so-cel" data-sim="mapa">${ico("mapa", 17)}Mapa</button></div>
        <div class="q-enun">${q.enunciado}</div>
        <ol class="alts">${a.ordem[chaveQ(q)].map((o, i) =>
          `<li><button class="alt${marcada === o ? " marcada" : ""}" data-sim="marcar" data-o="${o}" data-i="${i}" aria-pressed="${marcada === o}"><span class="lt">${LETRAS[i]}</span><span>${q.alternativas[o]}</span></button></li>`).join("")}</ol>
        <div class="q-acoes"><span class="dica">Teclas A a E marcam · setas mudam de questão · clicar de novo desmarca</span>
          <span class="prova-nav"><button class="btn ghost" data-sim="ant"${a.pos === 0 ? " disabled" : ""}>← Anterior</button>
          ${a.pos < n - 1 ? `<button class="btn" data-sim="prox">Próxima →</button>` : `<button class="btn" data-sim="entregar">Entregar</button>`}</span></div>
      </article>
      <div class="entrega" id="entrega">${entregaHtml(s, a)}</div>`;
  }

  function irPara(i) {
    const a = E.sims[prova.id].atual;
    if (i < 0 || i >= SIM[prova.id].questoes.length || i === a.pos) return;
    a.pos = i;
    salvar();
    desenharProva();
    const el = $("#prova");
    if (el && el.getBoundingClientRect().top < 0) el.scrollIntoView({ block: "start" });
  }

  function comecarSimulado(id) {
    const s = SIM[id];
    const st = E.sims[id] || (E.sims[id] = { atual: null, tentativas: [] });
    st.atual = { inicio: new Date().toISOString(), gasto: 0, pos: 0, resp: {},
      ordem: Object.fromEntries(s.questoes.map(q => [chaveQ(q), embaralhar(indices(q))])) };
    salvar();
    render();
    window.scrollTo(0, 0);
  }

  function entregarSimulado() {
    acumular();
    const id = prova.id;
    const s = SIM[id];
    const st = E.sims[id];
    const a = st.atual;
    const { ac, porCat } = corrigir(s, a.resp);
    st.tentativas.push({ inicio: a.inicio, fim: new Date().toISOString(), gasto: a.gasto, resp: a.resp, ordem: a.ordem, ac, n: s.questoes.length, porCat });
    st.atual = null;
    prova = null;
    salvar();
    filtroGab = "erradas";
    render();
    window.scrollTo(0, 0);
  }

  function abrirSimulado(id) {
    const s = SIM[id];
    const st = E.sims[id];
    const main = $("#main");
    if (st && st.atual) {
      prova = { id, tick: Date.now(), confirmar: false };
      main.innerHTML = telaProva(s);
      desenharProva();
      mostrarRelogio();
      let toques = 0;
      relogio = setInterval(() => {
        acumular();
        mostrarRelogio();
        if (++toques % 20 === 0) salvar();
      }, 1000);
    } else if (ultimaTentativa(id)) main.innerHTML = telaResultado(s);
    else main.innerHTML = telaInicioSimulado(s);
  }

  function teclaProva(e) {
    const t = e.target;
    if (t && (t.tagName === "INPUT" || t.tagName === "TEXTAREA")) return;
    const a = E.sims[prova.id] && E.sims[prova.id].atual;
    if (!a) return;
    const letra = LETRAS.indexOf(e.key.toUpperCase());
    const i = letra >= 0 ? letra : ["1", "2", "3", "4", "5"].indexOf(e.key);
    if (i >= 0) {
      const b = document.querySelector(`#prova .alt[data-i="${i}"]`);
      if (b) { e.preventDefault(); b.click(); }
    } else if (e.key === "ArrowRight") { e.preventDefault(); irPara(a.pos + 1); }
    else if (e.key === "ArrowLeft") { e.preventDefault(); irPara(a.pos - 1); }
  }

  // ---- resultado ----
  let filtroGab = "erradas";

  function gabaritoHtml(s, t) {
    const itens = s.questoes.map((q, i) => ({ q, i, o: t.resp[chaveQ(q)] }));
    const erradas = itens.filter(x => x.o !== x.q.correta);
    const vis = filtroGab === "todas" ? itens : erradas;
    const botao = (f, rot) => `<button data-sim="gab" data-f="${f}" class="${filtroGab === f ? "on" : ""}" aria-pressed="${filtroGab === f}">${rot}</button>`;
    return `<section class="gabarito" id="gabarito"><div class="gab-head"><h2>Gabarito comentado</h2>
      <div class="filtros" role="group" aria-label="Filtrar o gabarito">${botao("erradas", `Erradas e em branco (${erradas.length})`)}${botao("todas", `Todas (${itens.length})`)}</div></div>
      ${vis.length ? vis.map(({ q, i, o }) => {
        const ordem = (t.ordem && t.ordem[chaveQ(q)]) || indices(q);
        const certa = o === q.correta;
        return `<article class="q-card gab-q">
          <div class="q-meta"><span class="q-num">Questão ${i + 1}</span><span>${NOME_CAT[q.cat]} · <a href="#/m/${q.mid}">${esc(MATERIA[q.mid].titulo)}</a> · ${DIF[q.dificuldade]}</span></div>
          <div class="q-enun">${q.enunciado}</div>
          <ol class="alts">${ordem.map((x, j) => `<li><div class="alt ${x === q.correta ? "certa" : x === o ? "errada" : "apagada"}"><span class="lt">${LETRAS[j]}</span><span>${q.alternativas[x]}${x === o ? '<b class="sua">sua resposta</b>' : ""}</span></div></li>`).join("")}</ol>
          <div class="fb ${certa ? "ok" : "bad"}"><p class="fb-v">${certa ? "Certo" : o == null ? "Em branco" : "Errado"}</p><p>${q.comentario}</p></div>
        </article>`;
      }).join("") : `<p class="vazio">Nenhum erro neste simulado.</p>`}
    </section>`;
  }

  function telaResultado(s) {
    const st = E.sims[s.id];
    const t = ultimaTentativa(s.id);
    const pts = pontos(t);
    const ant = st.tentativas.length > 1 ? st.tentativas[st.tentativas.length - 2] : null;
    const faltou = Math.ceil(PONTOS_MIN - pts);
    const blocos = porBloco(t);
    const caiu = blocos.filter(b => b.caiu);
    const materiasErradas = [...new Set(s.questoes.filter(q => t.resp[chaveQ(q)] !== q.correta).map(q => q.mid))];
    const prox = SIMULADOS.find(x => x.n > s.n && !ultimaTentativa(x.id)) || (proximoSimulado() || {}).s;
    const cats = ORDEM_PROVA.filter(c => t.porCat[c]).map(c => {
      const x = t.porCat[c];
      const p = x.ac / x.n;
      return `<li><span class="rc-t">${NOME_CAT[c]}</span><span class="rc-v"><b>${x.ac}</b> de ${x.n}</span>
        <span class="rank-bar rc-bar" role="img" aria-label="${Math.round(p * 100)}% de acerto"><i style="width:${p * 100}%"></i></span></li>`;
    }).join("");
    const quando = new Date(t.fim).toLocaleString("pt-BR", { day: "2-digit", month: "2-digit", hour: "2-digit", minute: "2-digit" });
    return `<nav class="trilha"><a href="#/">Início</a><span>›</span><a href="#/s">Simulados</a></nav>
      <header class="u-head"><p class="u-pos">Resultado · entregue em ${quando} · ${fmtTempo(t.gasto)} de prova</p><h1>Simulado ${pad(s.n)}</h1></header>
      <section class="duas res">
        <div class="bloco fim"><p class="fim-n">${fmtNum(t.ac * 10 / t.n)}<small> de 10</small></p>
          <p><b>${t.ac} de ${t.n} acertos.</b> ${caiu.length ? `Eliminado pelo edital: ${caiu.map(x => `${x.ac} de ${x.n} em ${x.nome} (mínimo ${x.min})`).join(" e ")}.` : faltou > 0 ? `Abaixo do mínimo geral de ${PONTOS_MIN} acertos: ${faltou === 1 ? "faltou 1" : "faltaram " + faltou}.` : "Habilitado: passou da metade em Português, em Direito e no total. Só os mais bem colocados têm a redação corrigida, então quanto mais acima, melhor."}</p>
          ${ant ? `<p class="mini">Tentativa anterior: ${plural(ant.ac, "acerto", "acertos")}. Refazer ajuda a fixar, mas a nota sobe também por lembrar das questões.</p>` : ""}
          <div class="acoes">${prox && prox.id !== s.id ? `<a class="btn" href="#/s/${prox.id}">Ir para o Simulado ${pad(prox.n)}</a>` : ""}
            <button class="btn ghost" data-sim="refazer">Refazer este simulado</button><a class="btn ghost" href="#/s">Todos os simulados</a></div></div>
        <div class="bloco"><h2>Por bloco do edital</h2><ul class="res-cat">${blocos.map(x => `<li><span class="rc-t">${x.nome}</span><span class="rc-v"><b>${x.ac}</b> de ${x.n}${x.elimina ? ` · mínimo ${x.min}` : " · só classifica"}</span></li>`).join("")}</ul><h3 class="sub">Por disciplina</h3><ul class="res-cat">${cats}</ul>
          ${materiasErradas.length ? `<h3 class="sub">Matérias para rever</h3><ul class="rank-art">${materiasErradas.map(mid =>
            `<li><a href="#/m/${mid}"><b>${esc(MATERIA[mid].titulo)}</b><span>rever</span></a></li>`).join("")}</ul>` : ""}</div>
      </section>
      ${gabaritoHtml(s, t)}`;
  }

  function acaoSimulado(b) {
    const acao = b.dataset.sim;
    const r = rota();
    if (acao === "iniciar" || acao === "refazer") { comecarSimulado(r.id); return; }
    if (acao === "gab") {
      filtroGab = b.dataset.f;
      $("#gabarito").outerHTML = gabaritoHtml(SIM[r.id], ultimaTentativa(r.id));
      return;
    }
    if (!prova) return;
    const s = SIM[prova.id];
    const a = E.sims[prova.id].atual;
    if (acao === "marcar") {
      const k = chaveQ(s.questoes[a.pos]);
      const o = Number(b.dataset.o);
      if (a.resp[k] === o) delete a.resp[k]; else a.resp[k] = o;
      somSuave("toque");
      acumular();
      salvar();
      desenharProva();
    } else if (acao === "mapa" || acao === "fechar-mapa") {
      prova.mapa = acao === "mapa";
      desenharProva();
    } else if (acao === "ir") { prova.mapa = false; if (Number(b.dataset.i) === a.pos) desenharProva(); else irPara(Number(b.dataset.i)); }
    else if (acao === "ant") irPara(a.pos - 1);
    else if (acao === "prox") irPara(a.pos + 1);
    else if (acao === "entregar" || acao === "cancelar") {
      if (prova.mapa) { prova.mapa = false; desenharProva(); }
      prova.confirmar = acao === "entregar";
      $("#entrega").innerHTML = entregaHtml(s, a);
      if (prova.confirmar) $("#entrega").scrollIntoView({ block: "nearest" });
    } else if (acao === "confirmar") entregarSimulado();
  }

  // ---------- lateral (PC), cabeçalho e abas (celular) ----------
  let zerarArmado = null;

  // Aba acesa no celular conforme a tela aberta.
  function abaDe(r) {
    if (r.tipo === "painel") return "inicio";
    if (r.tipo === "simulados" || r.tipo === "simulado") return "simulado";
    if (r.tipo === "erros" && r.id === "todas") return "erros";
    if (r.tipo === "config") return "";
    return "estudar";
  }

  function renderSide(r) {
    const L = todas();
    const nErros = Object.keys(CONTEUDO).length ? errosAtuais("todas").length : 0;
    const dias = diasProva();
    const catAtiva = r.cat || (r.id && MATERIA[r.id] ? MATERIA[r.id].categoria : null);
    $("#celTopo").innerHTML = `<a class="ct-logo" href="#/" aria-label="Início">TJ</a>
      <div class="ct-nome"><b>Estudos TJSP</b><span>Escrevente Técnico Judiciário</span></div>
      ${dias === null ? "" : `<div class="ct-dias"><b>${dias}</b><span>${dias === 1 ? "dia" : "dias"}</span></div>`}
      <a class="ct-cfg" href="#/config" aria-label="Configurações: aparência, sons, backup e conexão com o PC">${ico("ajustes")}</a>`;
    const aba = abaDe(r);
    const item = (id, href, nome, extra) => `<a class="aba${aba === id ? " on" : ""}" href="${href}"${aba === id ? ' aria-current="page"' : ""}>
      <span class="aba-ic">${ico(id, 21)}${extra || ""}</span>${nome}</a>`;
    $("#abas").innerHTML = item("inicio", "#/", "Início") + item("estudar", "#/estudar", "Estudar") + item("simulado", "#/s", "Simulados") +
      item("erros", "#/e/todas", "Erros", nErros ? `<span class="aba-n">${nErros > 99 ? "99+" : nErros}</span>` : "");
    $("#side").innerHTML = `
      <a class="marca" href="#/"><span class="marca-t">Estudos TJSP</span><span class="marca-s">Escrevente Técnico Judiciário</span></a>
      <p class="side-prazo">${dias === null ? PROVA_TEXTO : `<b>${dias}</b> ${dias === 1 ? "dia" : "dias"} para a prova`}</p>
      <nav class="nav" aria-label="Seções">
        <a href="#/" class="${r.tipo === "painel" ? "on" : ""}">Início</a>
        <a href="#/s" class="${r.tipo === "simulados" || r.tipo === "simulado" ? "on" : ""}" title="Simulados feitos">Simulados<span>${SIMULADOS.filter(s => ultimaTentativa(s.id)).length}/${N_SIMULADOS}</span></a>
        ${REDACAO ? `<a href="#/red" class="${r.tipo === "redacao" || r.tipo === "tema" ? "on" : ""}" title="Temas com redação escrita">Redação<span>${REDACAO.temas.filter(t => redEscrita(t.id)).length}/${REDACAO.temas.length}</span></a>` : ""}
        ${CATS.map(c => {
          const l = L.filter(s => MATERIA[s.id].categoria === c.id);
          return `<a href="#/c/${c.id}" class="${catAtiva === c.id ? "on" : ""}" title="Matérias dominadas">${c.curto}<span>${l.filter(s => s.st === "dom").length}/${l.length}</span></a>`;
        }).join("")}
        ${(() => {
          const prova = BLOCOS.filter(b => !b.revisao), rev = BLOCOS.filter(b => b.revisao);
          const feitos = l => l.filter(b => ultimaTentativa(b.id)).length;
          const naLista = l => r.tipo === "bloco" && SIM[r.id] && l.some(b => b.id === r.id);
          let html = "";
          if (prova.length) html += `<a href="#/b" class="${r.tipo === "blocos" || naLista(prova) ? "on" : ""}" title="Provões por matéria, para praticar agora">Provões<span>${feitos(prova)}/${prova.length}</span></a>`;
          if (rev.length) html += `<a href="#/r" class="${r.tipo === "revisao" || naLista(rev) ? "on" : ""}" title="Metades guardadas para a semana de revisão">Revisão<span>${feitos(rev)}/${rev.length}</span></a>`;
          return html;
        })()}
        ${TREINO.length ? (() => {
          const total = TREINO.reduce((n, t) => n + t.questoes.length, 0);
          const feitas = TREINO.reduce((n, t) => n + Math.min(treEstado(t.id).pos, treFila(t.id).length), 0);
          return `<a href="#/t" class="${r.tipo === "treinos" || r.tipo === "treino" ? "on" : ""}" title="Praticar matemática: fórmula, dica e resolução em cada questão">Treino de matemática<span>${feitas}/${total}</span></a>`;
        })() : ""}
        ${TRILHA ? `<a href="#/g" class="${r.tipo === "trilha" ? "on" : ""}" title="Videoaulas em sequência">${esc(TRILHA.titulo)}<span>${TRILHA.aulas.filter(a => E.videos[a.id]).length}/${TRILHA.aulas.length}</span></a>` : ""}
        <a href="#/e/todas" class="${r.tipo === "erros" && r.id === "todas" ? "on" : ""}">Revisar erros<span>${nErros}</span></a>
      </nav>
      <nav class="nav nav-cfg" aria-label="Ajustes"><a href="#/config" class="${r.tipo === "config" ? "on" : ""}">Configurações</a></nav>
      ${estadoSync === "offline" ? `<p class="mini">Sem conexão com o PC agora. O progresso sobe quando a conexão voltar.</p>` : ""}`;
  }

  function exportar() {
    if (APK) { Apk.compartilhar(JSON.stringify(E, null, 1)); return; }
    const nome = "progresso-estudos-tjsp-" + new Date().toISOString().slice(0, 10) + ".json";
    const blob = new Blob([JSON.stringify(E, null, 1)], { type: "application/json" });
    if (IPHONE && navigator.canShare) {
      // Dentro do ícone da Tela de Início o iPhone não baixa arquivo direito: abre a folha de compartilhar (Salvar em Arquivos).
      const arq = new File([blob], nome, { type: "application/json" });
      if (navigator.canShare({ files: [arq] })) {
        navigator.share({ files: [arq] }).catch(e => { if (e.name !== "AbortError") alert("Não consegui abrir o compartilhamento: " + e.message); });
        return;
      }
    }
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = nome;
    document.body.appendChild(a);
    a.click();
    setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 500);
  }

  function importar(ev) {
    const f = ev.target.files && ev.target.files[0];
    if (!f) return;
    f.text().then(txt => {
      let v;
      try { v = JSON.parse(txt); } catch (e) { alert("Esse arquivo não é um backup do Estudos TJSP."); return; }
      if (!v || v.v !== 1 || typeof v.resp !== "object") { alert("Esse arquivo não é um backup do Estudos TJSP."); return; }
      if (!confirm("Substituir o progresso atual pelo do arquivo?")) return;
      E = normalizar(v);
      salvar(true);
      render();
    });
  }

  function zerar() {
    const redesenhar = () => { if (rota().tipo === "config") $("#main").innerHTML = telaConfig(); };
    if (!zerarArmado) {
      zerarArmado = setTimeout(() => { zerarArmado = null; redesenhar(); }, 4000);
      redesenhar();
      return;
    }
    clearTimeout(zerarArmado);
    zerarArmado = null;
    prova = null;
    E = normalizar({});
    salvar(true);
    render();
  }

  // ---------- montagem ----------
  // ---- provões por matéria ----
  function melhorTentativa(id) {
    const st = E.sims[id];
    if (!st || !st.tentativas.length) return null;
    return st.tentativas.reduce((a, b) => (b.ac >= a.ac ? b : a));
  }

  function cartaoBloco(b) {
    const t = ultimaTentativa(b.id), atual = E.sims[b.id] && E.sims[b.id].atual;
    const melhor = melhorTentativa(b.id);
    let estado, cls = "";
    if (atual) { estado = `Em andamento · ${Object.keys(atual.resp).length} de ${b.questoes.length} respondidas`; cls = " andamento"; }
    else if (t) { estado = `<b>${Math.round((melhor.ac / melhor.n) * 100)}%</b> na melhor tentativa · última: ${t.ac} de ${t.n}`; cls = melhor.ac * 2 >= melhor.n ? " feito" : " feito baixo"; }
    else estado = "Não feito";
    return `<li><a class="sim${cls}" href="#/b/${b.id}"><span class="sim-n">${esc(b.titulo)}</span>
      <span class="sim-d">${b.questoes.length} questões · ${NOME_CAT[b.cat]}</span><span class="sim-e">${estado}</span></a></li>`;
  }

  function telaBlocos(revisao) {
    const lista = BLOCOS.filter(b => !!b.revisao === !!revisao);
    const feitos = lista.filter(b => ultimaTentativa(b.id));
    const sobre = revisao
      ? "As metades guardadas para a última semana antes da prova. Nenhuma destas questões aparece nos provões da aba Provões: servem para medir o que ficou, sem contaminação."
      : "Um provão por matéria, com questões novas, mais difíceis que as do quiz e no estilo da banca. Faça logo depois de estudar a matéria.";
    return `<nav class="trilha"><a href="#/">Início</a><span>›</span><span>${revisao ? "Revisão" : "Provões"}</span></nav>
      <header class="topo"><div><p class="sobre">${sobre}</p><h1>${revisao ? "Provões da revisão" : "Provões por matéria"}</h1></div>
        ${feitos.length ? `<p class="prazo"><b>${feitos.length}</b> de ${lista.length} feitos</p>` : ""}</header>
      ${lista.length ? `<ol class="sims">${lista.map(cartaoBloco).join("")}</ol>` : `<p class="vazio">Nenhum provão pronto ainda.</p>`}`;
  }

  function telaInicioBloco(s) {
    const volta = s.revisao ? "#/r" : "#/b";
    return `<nav class="trilha"><a href="#/">Início</a><span>›</span><a href="${volta}">${s.revisao ? "Revisão" : "Provões"}</a></nav>
      <header class="u-head"><p class="u-pos">${NOME_CAT[s.cat]} · ${s.questoes.length} questões</p><h1>${esc(s.titulo)}</h1></header>
      <div class="bloco sim-inicio">
        <p>${esc(s.sobre || "Questões novas, no estilo de prova, com pegadinhas. Nada é corrigido até a entrega, e questão em branco conta como erro. Dá para parar e continuar depois.")}</p>
        <div class="acoes"><button class="btn" data-sim="iniciar">Começar o provão</button><a class="btn ghost" href="${volta}">Voltar</a></div>
      </div>`;
  }

  function telaResultadoBloco(s) {
    const st = E.sims[s.id];
    const t = ultimaTentativa(s.id);
    const ant = st.tentativas.length > 1 ? st.tentativas[st.tentativas.length - 2] : null;
    const pct = Math.round((t.ac / t.n) * 100);
    const porMateria = {};
    s.questoes.forEach(q => {
      const m = porMateria[q.mid] || (porMateria[q.mid] = { ac: 0, n: 0 });
      m.n++;
      if (t.resp[chaveQ(q)] === q.correta) m.ac++;
    });
    const quando = new Date(t.fim).toLocaleString("pt-BR", { day: "2-digit", month: "2-digit", hour: "2-digit", minute: "2-digit" });
    const volta = s.revisao ? "#/r" : "#/b";
    return `<nav class="trilha"><a href="#/">Início</a><span>›</span><a href="${volta}">${s.revisao ? "Revisão" : "Provões"}</a></nav>
      <header class="u-head"><p class="u-pos">Resultado · entregue em ${quando} · ${fmtTempo(t.gasto)}</p><h1>${esc(s.titulo)}</h1></header>
      <section class="duas res">
        <div class="bloco fim"><p class="fim-n">${pct}<small>%</small></p>
          <p><b>${t.ac} de ${t.n} acertos.</b> ${pct >= 70 ? "Nível de prova: a matéria está firme." : pct >= 50 ? "Passa, mas ainda escorrega nas pegadinhas." : "Abaixo da metade: vale reler a matéria antes de refazer."}</p>
          ${ant ? `<p class="mini">Tentativa anterior: ${ant.ac} de ${ant.n}.</p>` : ""}
          <div class="acoes"><button class="btn ghost" data-sim="refazer">Refazer o provão</button><a class="btn ghost" href="${volta}">${s.revisao ? "Todos os da revisão" : "Todos os provões"}</a></div></div>
        <div class="bloco"><h2>Por matéria</h2><ul class="res-cat">${Object.entries(porMateria).map(([mid, m]) => {
          const p = m.ac / m.n;
          return `<li><span class="rc-t">${MATERIA[mid] ? esc(MATERIA[mid].titulo) : mid}</span><span class="rc-v"><b>${m.ac}</b> de ${m.n}</span>
            <span class="rank-bar rc-bar" role="img" aria-label="${Math.round(p * 100)}% de acerto"><i style="width:${p * 100}%"></i></span></li>`;
        }).join("")}</ul></div>
      </section>
      ${gabaritoHtml(s, t)}`;
  }

  function abrirBloco(id) {
    const s = SIM[id];
    const st = E.sims[id];
    const main = $("#main");
    if (st && st.atual) {
      prova = { id, tick: Date.now(), confirmar: false };
      main.innerHTML = telaProva(s);
      desenharProva();
      mostrarRelogio();
      let toques = 0;
      relogio = setInterval(() => {
        acumular();
        mostrarRelogio();
        if (++toques % 20 === 0) salvar();
      }, 1000);
    } else if (ultimaTentativa(id)) main.innerHTML = telaResultadoBloco(s);
    else main.innerHTML = telaInicioBloco(s);
  }

  // ---------- treino de matemática ----------
  // Matemática não se estuda lendo: a fórmula e a dica ficam à vista o tempo todo e a
  // resolução passo a passo abre assim que ele responde. Errar aqui é de graça.
  let tre = null;

  const treEstado = mid => {
    const st = E.treino[mid] || {};
    return { pos: st.pos || 0, ac: st.ac || 0, err: st.err || [], fila: st.fila || null, modo: st.modo || "todas" };
  };
  const treFila = mid => treEstado(mid).fila || TRE[mid].questoes.map((q, i) => i);

  function treGravar(mid, st) {
    E.treino[mid] = { pos: st.pos, ac: st.ac, err: st.err, fila: st.fila, modo: st.modo };
    salvar();
  }

  // Playlist inteira na ordem da professora; cada aula aponta para as matérias do app onde se pratica.
  function telaTrilha() {
    const T = TRILHA, vistas = T.aulas.filter(a => E.videos[a.id]);
    const hm = s => `${Math.floor(s / 3600)}h${String(Math.round((s % 3600) / 60)).padStart(2, "0")}`;
    const total = T.aulas.reduce((s, a) => s + a.segundos, 0);
    const falta = T.aulas.filter(a => !E.videos[a.id]).reduce((s, a) => s + a.segundos, 0);
    const prox = T.aulas.find(a => !E.videos[a.id]);
    const cartao = a => {
      const vista = !!E.videos[a.id];
      const url = "https://www.youtube.com/watch?v=" + encodeURIComponent(a.id) + "&list=" + encodeURIComponent(T.playlist);
      const pratica = a.materias.filter(m => MATERIA[m]).map(m => `<a href="#/m/${m}">${esc(MATERIA[m].titulo)}</a>`).join(" · ");
      return `<div class="v-card${vista ? " vista" : ""}">
        <a class="v-thumb" href="${url}" target="_blank" rel="noopener"><img src="https://i.ytimg.com/vi/${encodeURIComponent(a.id)}/mqdefault.jpg" alt="" loading="lazy"><span class="v-dur">${esc(a.duracao)}</span></a>
        <div class="v-info"><span class="v-tipo">Aula ${pad(a.n)}${prox === a ? " · a próxima" : ""}</span>
          <a class="v-tit" href="${url}" target="_blank" rel="noopener">${esc(a.tema)}</a>
          <span class="mini">${pratica ? "Depois, praticar: " + pratica : "Apresentação do curso, sem matéria para praticar"}</span>
          <button class="btn ghost small" data-assistir="${esc(a.id)}" aria-pressed="${vista}">${vista ? "Assistida" : "Marcar como assistida"}</button></div></div>`;
    };
    return `<nav class="trilha"><a href="#/">Início</a><span>›</span><span>${esc(T.titulo)}</span></nav>
      <header class="topo"><div>
        <p class="sobre">Playlist de ${esc(T.professora)} (${esc(T.canal)}), na ordem das aulas. Depois de cada aula, faça as questões da matéria indicada. Português vale 10 dos 100 pontos em Cubatão: duas aulas por semana fecham a playlist antes da prova.</p>
        <h1>${esc(T.titulo)}</h1></div>
        <p class="prazo"><b>${vistas.length}</b> de ${T.aulas.length} assistidas · ${vistas.length < T.aulas.length ? `faltam ${hm(falta)} de ${hm(total)}` : "playlist concluída"}</p></header>
      <section class="bloco videos"><div class="v-grade">${T.aulas.map(cartao).join("")}</div>
        <p class="mini">Os vídeos abrem no YouTube, em outra aba. A aula marcada aqui fica marcada também na matéria.</p></section>`;
  }

  function telaTreinos() {
    const cartao = t => {
      const st = treEstado(t.id), n = treFila(t.id).length;
      const pct = st.pos ? Math.round((st.ac / st.pos) * 100) : 0;
      let estado, cls = "";
      if (st.pos >= n && n) { estado = `Terminado · <b>${pct}%</b> de acerto`; cls = pct >= 70 ? " feito" : " feito baixo"; }
      else if (st.pos) { estado = `${st.pos} de ${n} feitas · ${pct}% de acerto`; cls = " andamento"; }
      else estado = "Não começado";
      const rot = st.modo === "erros" ? " · refazendo os erros" : "";
      return `<li><a class="sim${cls}" href="#/t/${t.id}"><span class="sim-n">${esc(t.titulo)}</span>
        <span class="sim-d">${t.questoes.length} questões · fórmula e dica em cada uma${rot}</span>
        <span class="sim-e">${estado}</span></a></li>`;
    };
    const total = TREINO.reduce((s, t) => s + t.questoes.length, 0);
    const feitas = TREINO.reduce((s, t) => s + Math.min(treEstado(t.id).pos, treFila(t.id).length), 0);
    const ac = TREINO.reduce((s, t) => s + treEstado(t.id).ac, 0);
    return `<nav class="trilha"><a href="#/">Início</a><span>›</span><span>Treino</span></nav>
      <header class="topo"><div>
        <p class="sobre">Matemática é prática, não teoria. Aqui cada questão vem com a fórmula e uma dica curta à vista; a resolução passo a passo abre depois que você responde. Sem cronômetro e sem nota: o objetivo é a conta entrar no dedo.</p>
        <h1>Treino de matemática</h1></div>
        ${feitas ? `<p class="prazo"><b>${feitas}</b> de ${total} feitas · ${Math.round((ac / feitas) * 100)}% de acerto</p>`
                 : `<p class="prazo"><b>${total}</b> questões</p>`}</header>
      <ol class="sims">${TREINO.map(cartao).join("")}</ol>`;
  }

  function telaTreino(mid) {
    const t = TRE[mid], st = treEstado(mid), fila = treFila(mid), n = fila.length;
    const trilha = `<nav class="trilha"><a href="#/">Início</a><span>›</span><a href="#/t">Treino</a><span>›</span><span>${esc(t.titulo)}</span></nav>`;
    const resp = tre && tre.resp;

    if (st.pos >= n && !resp) {
      const pct = n ? Math.round((st.ac / n) * 100) : 0;
      const err = st.err.length;
      return `${trilha}
        <header class="u-head"><div><p class="sobre">${esc(t.titulo)}</p><h1>Rodada terminada</h1></div></header>
        <div class="bloco">
          <p class="res-nota"><b>${st.ac}</b> de ${n} · ${pct}%</p>
          <p>${err ? `Você errou <b>${err}</b>. Refazer só essas é o treino que rende mais.` : "Sem nenhum erro nesta rodada."}</p>
          <div class="acoes">
            ${err ? `<button class="btn" data-tre="erros">Refazer as ${err} erradas</button>` : ""}
            <button class="btn ghost" data-tre="reiniciar">Começar as ${t.questoes.length} de novo</button>
            <a class="btn ghost" href="#/t">Outras matérias</a>
          </div>
        </div>`;
    }

    const idx = resp ? resp.idx : fila[st.pos];
    const q = t.questoes[idx];
    const numero = resp ? st.pos : st.pos + 1;
    const feito = numero - (resp ? 0 : 1);
    return `${trilha}
      <header class="u-head"><div><p class="sobre">Treino${st.modo === "erros" ? " · refazendo os erros" : ""}</p>
        <h1>${esc(t.titulo)}</h1></div>
        <a class="btn ghost" href="#/t">Sair</a></header>
      <div class="placar"><span>${numero} de ${n}</span><span class="ok">${plural(st.ac, "certa", "certas")}</span>
        <span class="bad">${plural(feito - st.ac < 0 ? 0 : feito - st.ac, "errada", "erradas")}</span>
        <span class="barra" aria-hidden="true"><i style="width:${(feito / n) * 100}%"></i></span></div>
      <article class="q-card">
        <div class="tre-ajuda">
          <p class="tre-formula"><span>fórmula</span>${esc(q.formula)}</p>
          <p class="tre-dica"><span>dica</span>${esc(q.dica)}</p>
        </div>
        <div class="q-enun">${esc(q.enunciado)}</div>
        <ol class="alts">${q.alternativas.map((a, i) => {
          const cls = !resp ? "" : i === q.correta ? " certa" : i === resp.marcada ? " errada" : " apagada";
          return `<li><button class="alt${cls}" data-tre="alt" data-i="${i}"${resp ? " disabled" : ""}><span class="lt">${LETRAS[i]}</span><span>${esc(a)}</span></button></li>`;
        }).join("")}</ol>
        ${resp ? `<div class="fb ${resp.certa ? "ok" : "bad"}">
            <p class="fb-v">${resp.certa ? "Certo" : "Errado"}</p>
            ${resp.certa ? "" : `<p>A correta é a <b>${LETRAS[q.correta]}</b>: ${esc(q.alternativas[q.correta])}</p>`}
            <ol class="tre-passos">${q.passos.map(p => `<li>${esc(p)}</li>`).join("")}</ol>
          </div>
          <div class="q-acoes"><span class="dica">Enter avança</span>
            <button class="btn" data-tre="prox">${st.pos >= n ? "Ver o resultado" : "Próxima"}</button></div>`
        : `<div class="q-acoes"><span class="dica">Teclas A a E respondem</span></div>`}
      </article>`;
  }

  function treResponder(i) {
    if (!tre || tre.resp) return;
    const mid = tre.mid, t = TRE[mid], st = treEstado(mid), fila = treFila(mid);
    if (st.pos >= fila.length) return;
    const idx = fila[st.pos];
    const q = t.questoes[idx];
    const certa = i === q.correta;
    st.pos += 1;
    if (certa) st.ac += 1;
    else if (!st.err.includes(idx)) st.err.push(idx);
    treGravar(mid, st);
    tre.resp = { idx, marcada: i, certa };
    somSuave(certa ? "ok" : "toque");
    render();
  }

  function treAcao(b) {
    const acao = b.dataset.tre;
    if (!tre) return;
    const mid = tre.mid;
    if (acao === "alt") { treResponder(Number(b.dataset.i)); return; }
    if (acao === "prox") { tre.resp = null; render(); return; }
    if (acao === "erros") {
      const st = treEstado(mid);
      E.treino[mid] = { pos: 0, ac: 0, err: [], fila: st.err.slice(), modo: "erros" };
    } else if (acao === "reiniciar") {
      E.treino[mid] = { pos: 0, ac: 0, err: [], fila: null, modo: "todas" };
    } else return;
    salvar();
    tre.resp = null;
    render();
  }

  function teclaTreino(e) {
    const t = e.target;
    if (t && (t.tagName === "INPUT" || t.tagName === "TEXTAREA" || t.tagName === "SUMMARY")) return;
    if (tre.resp) {
      if (e.key === "Enter" || e.key === "ArrowRight") {
        const b = document.querySelector('[data-tre="prox"]');
        if (b) { e.preventDefault(); b.click(); }
      }
      return;
    }
    const letra = LETRAS.indexOf(e.key.toUpperCase());
    const i = letra >= 0 ? letra : ["1", "2", "3", "4", "5"].indexOf(e.key);
    if (i >= 0) {
      const b = document.querySelector(`.alt[data-i="${i}"]`);
      if (b) { e.preventDefault(); b.click(); }
    }
  }

  // ---------- redação ----------
  // A folha da VUNESP tem 30 linhas; à mão cabem cerca de 72 letras por linha. É só uma estimativa
  // para o candidato não estourar o espaço nem ficar abaixo das 20 linhas que já custam ponto.
  const LETRAS_LINHA = 72;
  const ROMANOS = ["I", "II", "III", "IV", "V"];
  let cronRed = null;

  const redEscrita = id => !!(E.red[id] && (E.red[id].txt || "").trim());

  function medirRedacao(txt) {
    const pars = txt.split(/\n+/).map(x => x.trim()).filter(Boolean);
    const linhas = pars.reduce((n, x) => n + Math.max(1, Math.ceil(x.length / LETRAS_LINHA)), 0);
    const palavras = (txt.match(/[\p{L}\d]+(?:[-'][\p{L}\d]+)*/gu) || []).length;
    // Parágrafo de um período só: no máximo um ponto final, e ele no fim.
    const curtos = pars.filter(x => (x.match(/[.!?…](?=\s|$)/g) || []).length < 2).length;
    return { pars: pars.length, linhas, palavras, curtos };
  }

  function acharPalavras(txt, lista) {
    // Sem (?<!…): o Safari de iPhone anterior ao iOS 16.4 não entende e derrubaria a tela da redação.
    const re = new RegExp(`(^|[^\\p{L}\\d])(${lista})(?![\\p{L}\\d])`, "giu");
    return [...new Set([...txt.matchAll(re)].map(x => x[2].toLowerCase()))];
  }

  function avisosRedacao(txt, m) {
    const a = [];
    if (!txt.trim()) return a;
    if (m.linhas > 30) a.push(["crit", `Cerca de ${m.linhas} linhas: a folha da prova tem 30. Corte para caber.`]);
    else if (m.linhas <= 7) a.push(["crit", "Com 7 linhas ou menos, a redação recebe nota zero."]);
    else if (m.linhas <= 15) a.push(["warn", "Até 15 linhas: perde 1 ponto em Língua e 1 em Coesão. Mire em 25 a 30 linhas."]);
    else if (m.linhas <= 20) a.push(["warn", "Até 20 linhas: não alcança a nota máxima em Língua e Coesão. Mire em 25 a 30 linhas."]);
    if (m.linhas > 7 && m.pars === 1) a.push(["warn", "Texto em um bloco só: divida em parágrafos (introdução, desenvolvimento e conclusão)."]);
    else if (m.linhas > 7 && m.pars < 4) a.push(["warn", `${m.pars} parágrafos: o esperado são 4 (introdução, dois de desenvolvimento e conclusão).`]);
    if (m.curtos && m.pars > 1) a.push(["warn", `${m.curtos === 1 ? "Um parágrafo tem" : m.curtos + " parágrafos têm"} uma frase só: desenvolva com explicação e exemplo.`]);
    const p1 = acharPalavras(txt, "eu|meu|minha|meus|minhas|comigo|acho|creio");
    if (p1.length) a.push(["warn", `Primeira pessoa do singular (${p1.join(", ")}): pode ser penalizada. Prefira a forma impessoal.`]);
    const p2 = acharPalavras(txt, "você|vocês|tu|teu|tua|teus|tuas");
    if (p2.length) a.push(["warn", `Segunda pessoa (${p2.join(", ")}): pode ser penalizada. Fale da sociedade, não com o leitor.`]);
    const ref = acharPalavras(txt, "texto\\s+(?:i{1,3}|iv|[1-4])|coletânea|textos?\\s+de\\s+apoio|proposta\\s+de\\s+redação|frase\\s+temática");
    if (ref.length) a.push(["warn", `Referência à prova (${ref.join(", ")}): o texto tem de ser entendido sem a coletânea ao lado.`]);
    const oral = acharPalavras(txt, "vc|vcs|pq|tb|tbm|né|a gente|tipo assim|galera");
    if (oral.length) a.push(["warn", `Marca de fala ou abreviação (${oral.join(", ")}): use o registro formal.`]);
    return a;
  }

  // Cada item marcado na autoavaliação vale 2 pontos (5 itens por critério, 0 a 10; a nota vai de 0 a 40). As regras de
  // tamanho do edital entram por cima: até 7 linhas zera; até 15 tira 1 ponto de Língua e de Coesão;
  // até 20 impede a nota máxima nesses dois critérios.
  function notaRedacao(id, m) {
    const chk = new Set((E.red[id] && E.red[id].chk) || []);
    const crit = REDACAO.criterios.map(c => {
      let n = c.itens.filter((_, i) => chk.has(c.id + ":" + i)).length * 2;
      if (c.id === "lingua" || c.id === "coesao") {
        if (m.linhas <= 15) n = Math.max(0, n - 1);
        else if (m.linhas <= 20) n = Math.min(n, 9);
      }
      return { id: c.id, n };
    });
    const zero = m.linhas <= 7;
    return { crit, total: zero ? 0 : crit.reduce((s, c) => s + c.n, 0), zero, marcados: chk.size };
  }

  function estadoTema(id) {
    const r = E.red[id];
    if (!redEscrita(id)) return { txt: "Não começada", cls: "" };
    const m = medirRedacao(r.txt), n = notaRedacao(id, m);
    if (n.marcados) return { txt: `<b>${n.total} de 40</b> na autoavaliação · ~${m.linhas} linhas`, cls: n.total >= 24 ? " feito" : " feito baixo" };
    return { txt: `Rascunho · ~${m.linhas} linhas, sem autoavaliação`, cls: " andamento" };
  }

  // Aulas de redação na ordem de estudo. A marca de assistida é a mesma das matérias.
  function redVideosHtml() {
    const vs = REDACAO.videos || [];
    if (!vs.length) return "";
    const vistas = vs.filter(v => E.videos[v.id]).length, prox = vs.find(v => !E.videos[v.id]);
    return `<section class="bloco videos"><h2>Videoaulas: como escrever</h2>
      <p class="mini">Veja uma aula, na ordem, e escreva um tema logo depois. ${vistas} de ${vs.length} assistidas.</p>
      <div class="v-grade">${vs.map((v, i) => {
        const vista = !!E.videos[v.id], url = "https://www.youtube.com/watch?v=" + encodeURIComponent(v.id);
        return `<div class="v-card${vista ? " vista" : ""}">
        <a class="v-thumb" href="${url}" target="_blank" rel="noopener"><img src="https://i.ytimg.com/vi/${encodeURIComponent(v.id)}/mqdefault.jpg" alt="" loading="lazy"><span class="v-dur">${esc(v.duracao)}</span></a>
        <div class="v-info"><span class="v-tipo">Aula ${i + 1}${prox === v ? " · a próxima" : ""}</span>
          <a class="v-tit" href="${url}" target="_blank" rel="noopener">${esc(v.passo)}</a>
          <span class="mini">${esc(v.titulo)} · ${esc(v.canal)}</span>
          <button class="btn ghost small" data-assistir="${esc(v.id)}" aria-pressed="${vista}">${vista ? "Assistida" : "Marcar como assistida"}</button></div></div>`;
      }).join("")}</div><p class="mini">Os vídeos abrem no YouTube, em outra aba.</p></section>`;
  }

  function telaRedacao() {
    const escritas = REDACAO.temas.filter(t => redEscrita(t.id)).length;
    return `<nav class="trilha"><a href="#/">Início</a><span>›</span><span>Redação</span></nav>
      <header class="topo"><div><p class="sobre">Dissertação argumentativa de até 30 linhas, nota de 0 a 40 (aprova com 24). Leia o guia uma vez e escreva um tema por semana, à mão se puder, com 1h30 no relógio.</p><h1>Redação</h1></div>
        <p class="prazo"><b>${escritas}</b> de ${REDACAO.temas.length} temas escritos</p></header>
      <section class="bloco red-guia"><h2>Guia da redação VUNESP</h2>
        ${REDACAO.guia.map(g => `<details class="red-sec"><summary>${esc(g.titulo)}</summary><div class="expl">${g.html}</div></details>`).join("")}
      </section>
      ${redVideosHtml()}
      <h2 class="red-h2">Temas para treinar</h2>
      <ol class="sims">${REDACAO.temas.map(t => {
        const e = estadoTema(t.id);
        return `<li><a class="sim${e.cls}" href="#/red/${t.id}"><span class="sim-n">${esc(t.frase)}</span>
          <span class="sim-d">${esc(t.prova || "Tema de treino no estilo VUNESP")}</span><span class="sim-e">${e.txt}</span></a></li>`;
      }).join("")}</ol>`;
  }

  function telaTema(id) {
    const t = RED[id], r = E.red[id] || {};
    const chk = new Set(r.chk || []);
    return `<nav class="trilha"><a href="#/">Início</a><span>›</span><a href="#/red">Redação</a><span>›</span><span>Tema</span></nav>
      <header class="topo"><div><p class="sobre">${esc(t.prova || "Tema de treino no estilo VUNESP")}</p><h1 class="red-frase">${esc(t.frase)}</h1></div></header>
      <section class="bloco red-prop"><h2>Textos de apoio</h2>
        ${t.textos.map((x, i) => `<p class="red-apoio"><b>Texto ${ROMANOS[i]}</b> ${esc(x)}</p>`).join("")}
        <p class="red-pede">Com base nos textos de apoio e em seus conhecimentos, redija um texto dissertativo-argumentativo, em norma-padrão da língua portuguesa, sobre o tema: <b>${esc(t.frase)}</b></p>
        <details class="red-sec"><summary>Ideias para argumentar (abra depois de tentar sozinho)</summary><div class="expl">${t.ideias}</div></details>
      </section>
      <section class="bloco red-editor"><h2>Seu texto</h2>
        <div class="red-barra"><span id="red-info" class="mini"></span>
          <span class="red-cron"><span id="red-relogio">00:00</span><button class="btn small ghost" id="red-cron">Iniciar cronômetro</button></span></div>
        <textarea id="red-txt" rows="20" spellcheck="false" lang="pt-BR" placeholder="Escreva aqui. Pule uma linha entre os parágrafos. Na prova não há corretor: aqui também não.">${esc(r.txt || "")}</textarea>
        <p class="mini">Fica salvo sozinho, também no celular. As linhas são estimadas (cerca de ${LETRAS_LINHA} letras por linha escrita à mão): confira no papel.</p>
        <ul id="red-avisos" class="red-avisos"></ul>
      </section>
      <section class="bloco red-auto"><h2>Autoavaliação</h2>
        <p class="mini">Com o texto pronto, releia como se fosse o examinador e marque só o que estiver cumprido. Cada item vale 2 pontos; cada critério, de 0 a 10.</p>
        <div class="red-crits">${REDACAO.criterios.map(c => `<fieldset class="red-crit"><legend>${esc(c.nome)} <span><b id="nc-${c.id}">0</b>/10</span></legend>
          ${c.itens.map((it, i) => `<label><input type="checkbox" data-chk="${c.id}:${i}"${chk.has(c.id + ":" + i) ? " checked" : ""}> ${esc(it)}</label>`).join("")}</fieldset>`).join("")}</div>
        <p class="red-nota" id="red-nota"></p>
      </section>`;
  }

  function pararCronRed() {
    if (cronRed) { clearInterval(cronRed.timer); cronRed = null; }
  }

  function ligarTema(id) {
    const caixa = $("#red-txt");
    let espera = null;
    const atualizar = () => {
      const txt = caixa.value, m = medirRedacao(txt), n = notaRedacao(id, m);
      $("#red-info").innerHTML = `<b>~${m.linhas}</b> de 30 linhas · ${plural(m.palavras, "palavra", "palavras")} · ${plural(m.pars, "parágrafo", "parágrafos")}`;
      $("#red-avisos").innerHTML = avisosRedacao(txt, m).map(([tipo, msg]) => `<li class="${tipo}">${esc(msg)}</li>`).join("");
      n.crit.forEach(c => { $("#nc-" + c.id).textContent = c.n; });
      $("#red-nota").innerHTML = !n.marcados ? "Marque os itens acima para ver a nota estimada."
        : n.zero ? "Nota estimada: <b>0 de 40</b>. Com 7 linhas ou menos a redação é zerada."
        : `Nota estimada: <b>${n.total} de 40</b> ${n.total >= 24 ? "· passa do mínimo de 24" : "· abaixo do mínimo de 24"}`;
      $("#red-nota").className = "red-nota" + (n.marcados && !n.zero ? (n.total >= 24 ? " ok" : " baixo") : "");
    };
    caixa.addEventListener("input", () => {
      atualizar();
      clearTimeout(espera);
      espera = setTimeout(() => {
        E.red[id] = { ...(E.red[id] || {}), txt: caixa.value, em: new Date().toISOString() };
        salvar();
        renderSide(rota());
      }, 800);
    });
    document.querySelectorAll("[data-chk]").forEach(b => b.addEventListener("change", () => {
      const marcados = [...document.querySelectorAll("[data-chk]:checked")].map(x => x.dataset.chk);
      E.red[id] = { ...(E.red[id] || {}), txt: caixa.value, chk: marcados, em: new Date().toISOString() };
      salvar();
      atualizar();
    }));
    $("#red-cron").addEventListener("click", () => {
      const botao = $("#red-cron");
      if (cronRed && cronRed.timer) {
        cronRed.gasto += Date.now() - cronRed.desde;
        clearInterval(cronRed.timer);
        cronRed.timer = null;
        botao.textContent = "Continuar";
        return;
      }
      cronRed = { gasto: cronRed ? cronRed.gasto : 0, desde: Date.now(), timer: null };
      const mostrar = () => {
        const s = Math.floor((cronRed.gasto + Date.now() - cronRed.desde) / 1000);
        $("#red-relogio").textContent = `${pad(Math.floor(s / 60))}:${pad(s % 60)}`;
        $("#red-relogio").className = s >= 90 * 60 ? "estourou" : "";
      };
      cronRed.timer = setInterval(mostrar, 1000);
      mostrar();
      botao.textContent = "Pausar";
    });
    atualizar();
  }

  function render() {
    pararRelogio();
    pararCronRed();
    const r = rota();
    // Celular: o cabeçalho compacto só nas telas principais; as abas somem onde a tela tem barra própria embaixo.
    const emProva = (r.tipo === "simulado" || r.tipo === "bloco") && E.sims[r.id] && E.sims[r.id].atual;
    document.body.classList.toggle("com-topo", ["painel", "estudar", "categoria", "simulados", "blocos", "revisao", "treinos", "trilha", "redacao"].includes(r.tipo) || (r.tipo === "erros" && r.id === "todas"));
    document.body.classList.toggle("sem-abas", r.tipo === "unidade" || !!emProva);
    renderSide(r);
    const main = $("#main");
    sessao = null;
    if (r.tipo !== "treino") tre = null;
    if (r.tipo === "categoria") main.innerHTML = telaCategoria(r.cat);
    else if (r.tipo === "estudar") main.innerHTML = telaEstudar(r.cat);
    else if (r.tipo === "config") main.innerHTML = telaConfig();
    else if (r.tipo === "materia") main.innerHTML = telaMateria(r.id);
    else if (r.tipo === "unidade") {
      main.innerHTML = telaUnidade(r.id, r.uid);
      iniciarRunner("unidade", questoesDaUnidade(CONTEUDO[r.id], r.uid).map(q => ({ mid: r.id, qid: q.id })), { id: r.id, uid: r.uid });
      $("#bLida").addEventListener("click", () => {
        const k = r.id + "/" + r.uid;
        if (E.lidas[k]) delete E.lidas[k]; else E.lidas[k] = new Date().toISOString();
        salvar();
        somSuave("toque");
        $("#bLida").setAttribute("aria-pressed", String(!!E.lidas[k]));
        $("#bLida").textContent = E.lidas[k] ? "Lido" : "Marcar como lido";
        renderSide(r);
      });
    } else if (r.tipo === "quiz") {
      main.innerHTML = telaQuiz(r);
      iniciarRunner("quiz", embaralhar(CONTEUDO[r.id].questoes).map(q => ({ mid: r.id, qid: q.id })), { id: r.id });
    } else if (r.tipo === "versao") {
      main.innerHTML = telaQuiz(r);
      iniciarRunner("versao", embaralhar(acharVersao(r.id, r.vid).questoes).map(q => ({ mid: r.id, qid: q.id })), { id: r.id, vid: r.vid });
    } else if (r.tipo === "erros") {
      main.innerHTML = telaQuiz(r);
      iniciarRunner("erros", errosAtuais(r.id), { id: r.id });
    } else if (r.tipo === "simulados") main.innerHTML = telaSimulados();
    else if (r.tipo === "simulado") abrirSimulado(r.id);
    else if (r.tipo === "blocos") main.innerHTML = telaBlocos(false);
    else if (r.tipo === "revisao") main.innerHTML = telaBlocos(true);
    else if (r.tipo === "bloco") abrirBloco(r.id);
    else if (r.tipo === "treinos") main.innerHTML = telaTreinos();
    else if (r.tipo === "trilha") main.innerHTML = telaTrilha();
    else if (r.tipo === "treino") { if (!tre || tre.mid !== r.id) tre = { mid: r.id, resp: null }; main.innerHTML = telaTreino(r.id); }
    else if (r.tipo === "redacao") main.innerHTML = telaRedacao();
    else if (r.tipo === "tema") { main.innerHTML = telaTema(r.id); ligarTema(r.id); }
    else main.innerHTML = telaPainel();
  }

  $("#main").addEventListener("click", e => {
    const bs = e.target.closest("[data-sim]");
    if (bs) { acaoSimulado(bs); return; }
    const bt = e.target.closest("[data-tre]");
    if (bt) { treAcao(bt); return; }
    const bv = e.target.closest("[data-assistir]");
    if (bv) {
      const k = bv.dataset.assistir;
      if (E.videos[k]) delete E.videos[k]; else E.videos[k] = new Date().toISOString();
      salvar();
      somSuave("toque");
      render();
      return;
    }
    // Estudar: troca a disciplina sem mudar de endereço.
    const bd = e.target.closest("[data-disc]");
    if (bd) { catEstudar = bd.dataset.disc; somSuave("toque"); $("#main").innerHTML = telaEstudar(); return; }
    // Matéria: dominar à mão (75% ou mais) ou desfazer.
    const bdom = e.target.closest("[data-dom]");
    if (bdom) {
      const id = rota().id;
      const s = stats(id);
      if (bdom.dataset.dom === "marcar" && !s.libera) return;
      E.dom[id] = { on: bdom.dataset.dom === "marcar", em: new Date().toISOString() };
      salvar();
      somSuave(bdom.dataset.dom === "marcar" ? "ok" : "toque");
      render();
      return;
    }
    // Tópico: ir até as perguntas e concluir (marca como lido e abre o próximo).
    if (e.target.closest("[data-pular]")) { const p = $(".perguntas"); if (p) p.scrollIntoView({ block: "start", behavior: "smooth" }); return; }
    const bc = e.target.closest("[data-concluir]");
    if (bc) {
      const r = rota();
      const k = r.id + "/" + r.uid;
      if (!E.lidas[k]) { E.lidas[k] = new Date().toISOString(); salvar(); }
      somSuave("ok");
      location.hash = bc.dataset.concluir;
      return;
    }
    // Configurações.
    // data-tema fica no <html> (tema aplicado); o botão usa outro nome para o closest não subir até lá.
    const bTema = e.target.closest("[data-op-tema]");
    if (bTema) { aplicarTema(bTema.dataset.opTema); somSuave("toque"); $("#main").innerHTML = telaConfig(); return; }
    if (e.target.closest("[data-pc]")) { Apk.conectar(); return; }
    const bcfg = e.target.closest("[data-cfg]");
    if (bcfg) {
      const a = bcfg.dataset.cfg;
      if (a === "sons") { sonsLigados = !sonsLigados; gravarPref(CHAVE_SONS, sonsLigados ? "1" : "0"); somSuave("toque"); }
      else if (a === "ouvir") somSuave("ok", true);
      else if (a === "senha") mostrarSenha = !mostrarSenha;
      else if (a === "exportar") { exportar(); return; }
      else if (a === "zerar") { zerar(); return; }
      $("#main").innerHTML = telaConfig();
      return;
    }
    const f = e.target.closest("[data-filtro]");
    if (!f) return;
    filtroStatus = f.classList.contains("tile") && filtroStatus === f.dataset.filtro ? "todas" : f.dataset.filtro;
    const r = rota();
    $("#main").innerHTML = r.tipo === "categoria" ? telaCategoria(r.cat) : telaPainel();
    if (f.dataset.rolar) { const alvo = $("#materias"); if (alvo) alvo.scrollIntoView({ block: "start" }); }
  });

  // Restaurar backup (o campo de arquivo fica na tela de Configurações).
  $("#main").addEventListener("change", e => { if (e.target.id === "bImport") importar(e); });

  document.addEventListener("keydown", e => {
    if (prova && !e.ctrlKey && !e.metaKey && !e.altKey) { teclaProva(e); return; }
    if (tre && !e.ctrlKey && !e.metaKey && !e.altKey) { teclaTreino(e); return; }
    if (!sessao || !$("#runner") || e.ctrlKey || e.metaKey || e.altKey) return;
    const t = e.target;
    if (t && (t.tagName === "INPUT" || t.tagName === "TEXTAREA" || t.tagName === "SUMMARY")) return;
    const letra = LETRAS.indexOf(e.key.toUpperCase());
    const i = letra >= 0 ? letra : ["1", "2", "3", "4", "5"].indexOf(e.key);
    if (!sessao.respondida && i >= 0) {
      const b = document.querySelector(`#runner .alt[data-i="${i}"]`);
      if (b) { e.preventDefault(); b.click(); }
    } else if (sessao.respondida && (e.key === "Enter" || e.key === "ArrowRight")) {
      e.preventDefault();
      avancar();
    }
  });

  document.addEventListener("mousemove", e => {
    const tip = $("#tip");
    const alvo = e.target.closest && e.target.closest("[data-tip]");
    if (!alvo) { tip.hidden = true; return; }
    tip.textContent = alvo.dataset.tip;
    tip.hidden = false;
    tip.style.left = Math.min(e.clientX + 12, window.innerWidth - tip.offsetWidth - 8) + "px";
    tip.style.top = e.clientY + 16 + "px";
  });

  window.addEventListener("hashchange", () => {
    render();
    window.scrollTo(0, 0);
    $("#main").focus({ preventScroll: true });
  });

  if (APK) {
    // Chamados pelo Java: conectou ao PC, e o app saiu/voltou para a tela.
    window.__apkConectou = () => { mudarSync("ok"); puxarProgresso(); };
    window.__apkPausa = () => { if (pendenteLocal) { clearTimeout(timerEnvio); enviarProgresso(); } };
    window.__apkVolta = () => puxarProgresso();
  }
  if (REMOTO) {
    document.addEventListener("visibilitychange", () => {
      if (!document.hidden) { puxarProgresso(); return; }
      // Ao sair da tela, manda já o que estiver esperando, sem aguardar o intervalo.
      if (pendenteLocal) { clearTimeout(timerEnvio); enviarProgresso(); }
    });
    window.addEventListener("online", puxarProgresso);
    // Aba esquecida aberta: confere a cada minuto se outro aparelho gravou.
    setInterval(() => { if (!document.hidden) puxarProgresso(); }, 60000);
  }

  render();
  if (REMOTO) puxarProgresso();
  // No próprio PC, pergunta ao servidor o IP da rede: é o endereço que se digita no APK do celular.
  if (REMOTO && !APK && ["localhost", "127.0.0.1"].includes(location.hostname)) {
    fetch("api/endereco").then(r => r.json()).then(j => {
      enderecoCelular = (j.enderecos || [])[0] || null;
      senhaCelular = j.senha || null;
      if (enderecoCelular && rota().tipo === "config") $("#main").innerHTML = telaConfig();
    }).catch(() => { /* servidor antigo, sem a rota: só não mostra o endereço */ });
  }
})();
