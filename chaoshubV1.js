(() => {
  // Trava discreta: só roda dentro do seu Web Proxy
  if (document.currentScript?.dataset.proxyHub !== "1") return;

  const idExistente = document.getElementById("chaos-hub");
  if (idExistente) idExistente.remove();

  // ==========================================
  // LISTA DE MISSÕES (Edite ou adicione IDs aqui, ou pela própria GUI)
  // ==========================================
  const MISSOES_PADRAO = [
    "logica_m1_pratica",
    "logica_m2_pratica",
    "logica_m3_pratica"
  ];

  const STATE_KEY = "__chaos_hub_state_v1";

  function carregarEstado() {
    try {
      const salvo = sessionStorage.getItem(STATE_KEY);
      if (salvo) return JSON.parse(salvo);
    } catch {}
    return {
      ativo: false,
      delaySeg: 60,        // Padrão: 60 segundos (1 minuto) entre start e complete
      simultaneas: 1,      // Quantas missões rodar ao mesmo tempo
      minimizado: false,
      posX: null,
      posY: null,
      missoes: [...MISSOES_PADRAO]
    };
  }

  let estado = carregarEstado();

  function salvarEstado() {
    try {
      sessionStorage.setItem(STATE_KEY, JSON.stringify(estado));
    } catch {}
  }
  const painel = document.createElement("div");
  painel.id = "chaos-hub";
  Object.assign(painel.style, {
    position: "fixed",
    top: estado.posY ? `${estado.posY}px` : "20px",
    left: estado.posX ? `${estado.posX}px` : "auto",
    right: estado.posX ? "auto" : "16px",
    width: "300px",
    backgroundColor: "#1e1e2e",
    color: "#cdd6f4",
    fontFamily: "Segoe UI, Roboto, sans-serif",
    borderRadius: "10px",
    boxShadow: "0 10px 30px rgba(0,0,0,0.75)",
    border: "1px solid #313244",
    zIndex: "2147483647",
    overflow: "hidden",
    userSelect: "none",
    webkitUserSelect: "none"
  });

  // Cabeçalho Arrastável
  const header = document.createElement("div");
  Object.assign(header.style, {
    display: "flex", justifyContent: "space-between", alignItems: "center",
    padding: "10px 12px", backgroundColor: "#181825", borderBottom: "1px solid #313244",
    cursor: "grab", touchAction: "none"
  });

  const titulo = document.createElement("span");
  titulo.innerText = "⚡ Chaos Hub";
  Object.assign(titulo.style, { fontWeight: "bold", fontSize: "13px", color: "#89b4fa", pointerEvents: "none" });

  const botoesTopo = document.createElement("div");
  Object.assign(botoesTopo.style, { display: "flex", gap: "8px" });

  const estiloBtnTopo = {
    background: "#2a2b3c", border: "none", color: "#cdd6f4", borderRadius: "5px",
    width: "24px", height: "24px", fontWeight: "bold", cursor: "pointer", fontSize: "14px"
  };

  const btnMin = document.createElement("button");
  btnMin.innerText = estado.minimizado ? "+" : "−";
  Object.assign(btnMin.style, estiloBtnTopo);

  const btnFechar = document.createElement("button");
  btnFechar.innerText = "×";
  Object.assign(btnFechar.style, estiloBtnTopo);

  botoesTopo.append(btnMin, btnFechar);
  header.append(titulo, botoesTopo);

  // Corpo Principal
  const corpo = document.createElement("div");
  Object.assign(corpo.style, {
    padding: "12px",
    display: estado.minimizado ? "none" : "flex",
    flexDirection: "column",
    gap: "10px"
  });

  // Linha de Configurações (Delay + Simultâneas)
  const gridConfig = document.createElement("div");
  Object.assign(gridConfig.style, { display: "grid", gridTemplateColumns: "1fr 1fr", gap: "8px" });

  function criarCampoNumero(labelTxt, valorInicial, minVal, maxVal, onChange) {
    const box = document.createElement("div");
    const lbl = document.createElement("div");
    lbl.innerText = labelTxt;
    Object.assign(lbl.style, { fontSize: "11px", color: "#a6adc8", marginBottom: "4px", fontWeight: "bold" });

    const inp = document.createElement("input");
    inp.type = "number";
    inp.value = valorInicial;
    inp.min = minVal;
    inp.max = maxVal;
    Object.assign(inp.style, {
      width: "100%", padding: "6px 8px", borderRadius: "6px", border: "1px solid #45475a",
      backgroundColor: "#181825", color: "#fff", fontSize: "12px", boxSizing: "border-box", outline: "none"
    });
    inp.onchange = () => {
      const num = Math.max(minVal, Math.min(maxVal, Number(inp.value) || minVal));
      inp.value = num;
      onChange(num);
      salvarEstado();
    };
    box.append(lbl, inp);
    return box;
  }

  const campoDelay = criarCampoNumero("Delay Final (seg):", estado.delaySeg, 1, 600, (v) => { estado.delaySeg = v; });
  const campoSimult = criarCampoNumero("Simultâneas:", estado.simultaneas, 1, 10, (v) => { estado.simultaneas = v; });
  gridConfig.append(campoDelay, campoSimult);

  // Área para editar/visualizar IDs das missões
  const lblMissoes = document.createElement("div");
  lblMissoes.innerText = "IDs das Missões (1 por linha):";
  Object.assign(lblMissoes.style, { fontSize: "11px", color: "#a6adc8", fontWeight: "bold" });

  const txtMissoes = document.createElement("textarea");
  txtMissoes.rows = 3;
  txtMissoes.value = estado.missoes.join("\n");
  Object.assign(txtMissoes.style, {
    width: "100%", padding: "6px 8px", borderRadius: "6px", border: "1px solid #45475a",
    backgroundColor: "#181825", color: "#cdd6f4", fontSize: "11px", fontFamily: "monospace",
    boxSizing: "border-box", resize: "vertical", outline: "none"
  });
  txtMissoes.onchange = () => {
    estado.missoes = txtMissoes.value.split("\n").map(s => s.trim()).filter(Boolean);
    salvarEstado();
  };

  // Botão Toggle Principal (Ligar / Desligar Auto-Missões)
  const btnToggleAuto = document.createElement("button");
  Object.assign(btnToggleAuto.style, {
    padding: "10px", border: "none", borderRadius: "6px", fontWeight: "bold",
    fontSize: "13px", cursor: "pointer", transition: "0.2s"
  });

  function atualizarVisualBotaoAuto() {
    if (estado.ativo) {
      btnToggleAuto.innerText = "⏹️ Parar Auto-Missões (ATIVO)";
      btnToggleAuto.style.backgroundColor = "#f38ba8";
      btnToggleAuto.style.color = "#11111b";
    } else {
      btnToggleAuto.innerText = "▶️ Iniciar Auto-Missões";
      btnToggleAuto.style.backgroundColor = "#a6e3a1";
      btnToggleAuto.style.color = "#11111b";
    }
  }
  atualizarVisualBotaoAuto();

  // Botões Rápidos Extras
  const gridExtras = document.createElement("div");
  Object.assign(gridExtras.style, { display: "grid", gridTemplateColumns: "1fr 1fr", gap: "6px" });

  function criarBotaoExtra(texto, corBg, acao) {
    const b = document.createElement("button");
    b.innerText = texto;
    Object.assign(b.style, {
      padding: "7px 6px", backgroundColor: corBg, color: "#11111b", border: "none",
      borderRadius: "6px", fontWeight: "bold", fontSize: "11px", cursor: "pointer"
    });
    b.onclick = acao;
    return b;
  }

  // Caixa de Status / Log em tempo real
  const logBox = document.createElement("div");
  Object.assign(logBox.style, {
    backgroundColor: "#11111b", color: "#a6adc8", fontFamily: "monospace", fontSize: "11px",
    padding: "8px", borderRadius: "6px", border: "1px solid #313244", maxHeight: "85px",
    overflowY: "auto", wordBreak: "break-word", lineHeight: "1.35"
  });
  logBox.innerText = "Pronto. Aguardando comando...";

  function log(msg, cor = "#cdd6f4") {
    logBox.style.color = cor;
    logBox.innerText = `[${new Date().toLocaleTimeString()}] ${msg}`;
  }
  let cicloRodando = false;

  // Espera cancelável (para interromper na hora se você clicar em Parar)
  function esperarSegundos(segundos) {
    return new Promise((resolve) => {
      let restante = segundos;
      const timer = setInterval(() => {
        if (!estado.ativo) {
          clearInterval(timer);
          resolve(false);
          return;
        }
        restante--;
        if (restante > 0) {
          log(`Aguardando delay: ${restante}s restantes...`, "#f9e2af");
        } else {
          clearInterval(timer);
          resolve(true);
        }
      }, 1000);
    });
  }

  // Consulta o progresso do usuário para saber quais IDs já foram concluídos
  async function obterMissoesConcluidas() {
    try {
      const prog = await window.CodinAPI.users.getProgress();
      // Converte a resposta inteira em string para detectar IDs já marcados como concluídos/feitos
      return prog || {};
    } catch (e) {
      log("Aviso: Não foi possível ler progresso, tentando todas...", "#fab387");
      return {};
    }
  }

  function missaoJaConcluida(progressoObj, missionId) {
    if (!progressoObj) return false;
    // Verifica formatos comuns de retorno da API (array de IDs, objeto por chave, ou string)
    if (Array.isArray(progressoObj.completed_missions)) {
      return progressoObj.completed_missions.includes(missionId);
    }
    if (Array.isArray(progressoObj.missions)) {
      const item = progressoObj.missions.find(m => (m.id || m.mission_id) === missionId);
      return !!(item && (item.completed || item.status === "completed" || item.done));
    }
    if (progressoObj.missions && typeof progressoObj.missions === "object") {
      const m = progressoObj.missions[missionId];
      return !!(m && (m === true || m.completed || m.done));
    }
    return false;
  }

  async function executarCicloMissoes() {
    if (cicloRodando) return;
    if (!window.CodinAPI || !window.CodinAPI.users) {
      log("Erro: CodinAPI não carregada nesta página.", "#f38ba8");
      estado.ativo = false;
      salvarEstado();
      atualizarVisualBotaoAuto();
      return;
    }

    cicloRodando = true;
    log("Verificando progresso atual...", "#89b4fa");

    const progresso = await obterMissoesConcluidas();
    const pendentes = estado.missoes.filter(id => !missaoJaConcluida(progresso, id));

    if (pendentes.length === 0) {
      log("✅ Todas as missões da lista já estão concluídas!", "#a6e3a1");
      estado.ativo = false;
      salvarEstado();
      atualizarVisualBotaoAuto();
      cicloRodando = false;
      return;
    }

    log(`${pendentes.length} missões pendentes encontradas.`, "#89b4fa");

    // Processa em lotes conforme a quantidade simultânea configurada
    for (let i = 0; i < pendentes.length; i += estado.simultaneas) {
      if (!estado.ativo) break;

      const lote = pendentes.slice(i, i + estado.simultaneas);
      log(`Iniciando lote (${lote.join(", ")})...`, "#89b4fa");

      // 1. Dispara startMission para todas do lote simultaneamente
      const sessoesIniciadas = [];
      for (const id of lote) {
        if (!estado.ativo) break;
        try {
          const resStart = await window.CodinAPI.users.startMission(id);
          const token = resStart?.start_token || resStart?.token;
          if (token) {
            sessoesIniciadas.push({ id, token });
          } else {
            log(`Aviso: Sem token para ${id} (já feita?).`, "#fab387");
          }
        } catch (err) {
          log(`Erro ao iniciar ${id}: ${err.detalhePt || err.message}`, "#f38ba8");
        }
      }

      if (sessoesIniciadas.length === 0) continue;

      // 2. Aguarda o delay configurado (ex: 60 segundos)
      const concluiuEspera = await esperarSegundos(estado.delaySeg);
      if (!concluiuEspera || !estado.ativo) break;

      // 3. Conclui todas do lote simultaneamente usando os tokens obtidos
      for (const item of sessoesIniciadas) {
        try {
          await window.CodinAPI.users.completeMission(item.id, item.token);
          log(`✅ Concluída: ${item.id}`, "#a6e3a1");
        } catch (err) {
          log(`❌ Falha ao concluir ${item.id}: ${err.detalhePt || err.message}`, "#f38ba8");
        }
      }
    }

    if (estado.ativo) {
      log("🎉 Ciclo de missões finalizado!", "#a6e3a1");
      estado.ativo = false;
      salvarEstado();
      atualizarVisualBotaoAuto();
    } else {
      log("⏹️ Automação pausada pelo usuário.", "#fab387");
    }

    cicloRodando = false;
  }
  btnToggleAuto.onclick = () => {
    estado.ativo = !estado.ativo;
    salvarEstado();
    atualizarVisualBotaoAuto();
    if (estado.ativo) {
      executarCicloMissoes();
    }
  };

  const btnVida = criarBotaoExtra("❤️ Restaurar Vida", "#f38ba8", async () => {
    try {
      log("Restaurando vida...", "#89b4fa");
      await window.CodinAPI.users.restoreLife();
      log("✅ Vida restaurada!", "#a6e3a1");
    } catch (e) {
      log(`Erro: ${e.detalhePt || e.message}`, "#f38ba8");
    }
  });

  const btnPerseveranca = criarBotaoExtra("🔥 Perseverança", "#fab387", async () => {
    try {
      log("Resgatando perseverança...", "#89b4fa");
      await window.CodinAPI.users.claimPerseveranca();
      log("✅ Perseverança resgatada!", "#a6e3a1");
    } catch (e) {
      log(`Erro: ${e.detalhePt || e.message}`, "#f38ba8");
    }
  });

  const btnUrgentes = criarBotaoExtra("🚨 Missões Urgentes", "#f9e2af", async () => {
    try {
      log("Buscando urgentes...", "#89b4fa");
      const lista = await window.CodinAPI.users.urgentMissions.get();
      const items = Array.isArray(lista) ? lista : (lista?.missions || []);
      if (items.length === 0) {
        log("Nenhuma missão urgente disponível.", "#a6adc8");
        return;
      }
      for (const m of items) {
        await window.CodinAPI.users.urgentMissions.claim(m.id);
      }
      log(`✅ ${items.length} urgente(s) resgatada(s)!`, "#a6e3a1");
    } catch (e) {
      log(`Erro: ${e.detalhePt || e.message}`, "#f38ba8");
    }
  });

  const btnAnuncio = criarBotaoExtra("📺 Simular Anúncio", "#cba6f7", async () => {
    try {
      log("Iniciando anúncio...", "#89b4fa");
      const ini = await window.CodinAPI.users.watchAdStart();
      const token = ini?.start_token || ini?.token;
      log("Aguardando 15s do anúncio...", "#f9e2af");
      await new Promise(r => setTimeout(r, 15000));
      await window.CodinAPI.users.watchAdComplete(token);
      log("✅ Recompensa de anúncio resgatada!", "#a6e3a1");
    } catch (e) {
      log(`Erro: ${e.detalhePt || e.message}`, "#f38ba8");
    }
  });

  gridExtras.append(btnVida, btnPerseveranca, btnUrgentes, btnAnuncio);
  corpo.append(gridConfig, lblMissoes, txtMissoes, btnToggleAuto, gridExtras, logBox);
  painel.append(header, corpo);
  document.documentElement.appendChild(painel);

  // Minimizar e Fechar
  btnMin.onpointerdown = (e) => e.stopPropagation();
  btnMin.onclick = () => {
    estado.minimizado = !estado.minimizado;
    corpo.style.display = estado.minimizado ? "none" : "flex";
    btnMin.innerText = estado.minimizado ? "+" : "−";
    salvarEstado();
  };

  btnFechar.onpointerdown = (e) => e.stopPropagation();
  btnFechar.onclick = () => {
    estado.ativo = false;
    salvarEstado();
    painel.remove();
  };

  // Arraste Livre (PC e Celular) salvando posição na memória
  let arrastando = false, offsetX = 0, offsetY = 0;
  header.addEventListener("pointerdown", (e) => {
    if (e.target.tagName === "BUTTON") return;
    arrastando = true;
    header.style.cursor = "grabbing";
    header.setPointerCapture(e.pointerId);
    const rect = painel.getBoundingClientRect();
    offsetX = e.clientX - rect.left;
    offsetY = e.clientY - rect.top;
    painel.style.left = `${rect.left}px`;
    painel.style.top = `${rect.top}px`;
    painel.style.right = "auto";
  });

  header.addEventListener("pointermove", (e) => {
    if (!arrastando) return;
    const novoX = Math.max(0, Math.min(e.clientX - offsetX, window.innerWidth - painel.offsetWidth));
    const novoY = Math.max(0, Math.min(e.clientY - offsetY, window.innerHeight - painel.offsetHeight));
    painel.style.left = `${novoX}px`;
    painel.style.top = `${novoY}px`;
    estado.posX = novoX;
    estado.posY = novoY;
  });

  const pararArrasto = (e) => {
    if (!arrastando) return;
    arrastando = false;
    header.style.cursor = "grab";
    if (header.hasPointerCapture(e.pointerId)) header.releasePointerCapture(e.pointerId);
    salvarEstado();
  };

  header.addEventListener("pointerup", pararArrasto);
  header.addEventListener("pointercancel", pararArrasto);

  // Se o estado já estava ATIVO antes de trocar/recarregar a página, retoma sozinho!
  if (estado.ativo) {
    setTimeout(executarCicloMissoes, 1500);
  }
})();

