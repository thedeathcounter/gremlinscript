(() => {
  if (document.currentScript?.dataset.proxyHub !== "1") return;

  const idExistente = document.getElementById("chaos-hub");
  if (idExistente) idExistente.remove();

  // Lista interna de IDs das missões (adicione novos IDs aqui conforme capturar)
  const MISSOES_INTERNAS = [
    "logica_m1_pratica",
    "logica_m2_pratica",
    "logica_m3_pratica"
  ];

  // IDs de Conquistas e Prêmios de Cursos mapeados
  const CONQUISTAS_IDS = [
    "conq_primeira", "conq_missoes_10", "conq_missoes_50", "conq_missoes_100",
    "conq_logica", "conq_html", "conq_css", "conq_js", "conq_py", "conq_cpp",
    "conq_ofensiva_3", "conq_ofensiva_7", "conq_ofensiva_30"
  ];

  const CURSOS_REWARD_IDS = [
    "logica", "html", "css", "js", "html_adv", "css_adv", "py", "cpp", "cppfn"
  ];

  const STATE_KEY = "_ui_prefs_9482";

  function carregarEstado() {
    try {
      const salvo = sessionStorage.getItem(STATE_KEY);
      if (salvo) return JSON.parse(salvo);
    } catch {}
    return {
      ativo: false,
      delaySeg: 60,
      simultaneas: 1,
      abaAtiva: "missoes",
      minimizado: false,
      posX: null,
      posY: null
    };
  }

  let estado = carregarEstado();
  function salvarEstado() {
    try { sessionStorage.setItem(STATE_KEY, JSON.stringify(estado)); } catch {}
  }

  // Janela com tamanho fixo (300px x 350px)
  const painel = document.createElement("div");
  painel.id = "chaos-hub";
  Object.assign(painel.style, {
    position: "fixed",
    top: estado.posY ? `${estado.posY}px` : "20px",
    left: estado.posX ? `${estado.posX}px` : "auto",
    right: estado.posX ? "auto" : "16px",
    width: "300px",
    height: estado.minimizado ? "auto" : "350px",
    backgroundColor: "#1e1e2e",
    color: "#cdd6f4",
    fontFamily: "Segoe UI, Roboto, sans-serif",
    borderRadius: "10px",
    boxShadow: "0 10px 30px rgba(0,0,0,0.8)",
    border: "1px solid #313244",
    zIndex: "2147483647",
    display: "flex",
    flexDirection: "column",
    overflow: "hidden",
    userSelect: "none",
    webkitUserSelect: "none"
  });
  const header = document.createElement("div");
  Object.assign(header.style, {
    display: "flex", justifyContent: "space-between", alignItems: "center",
    padding: "10px 12px", backgroundColor: "#181825", borderBottom: "1px solid #313244",
    cursor: "grab", touchAction: "none", flexShrink: "0"
  });

  const titulo = document.createElement("span");
  titulo.innerText = "Chaos Hub";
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

  // Menu de Navegação por Seções Internas
  const menuAbas = document.createElement("div");
  Object.assign(menuAbas.style, {
    display: estado.minimizado ? "none" : "flex",
    backgroundColor: "#181825",
    borderBottom: "1px solid #313244",
    padding: "6px",
    gap: "4px",
    flexShrink: "0"
  });

  const secoes = {};
  const botoesMenu = {};

  function criarAba(id, nome) {
    const btn = document.createElement("button");
    btn.innerText = nome;
    Object.assign(btn.style, {
      flex: "1", padding: "6px 4px", border: "none", borderRadius: "6px",
      fontSize: "11px", fontWeight: "bold", cursor: "pointer", transition: "0.15s"
    });

    const containerSecao = document.createElement("div");
    Object.assign(containerSecao.style, {
      display: "none", flexDirection: "column", gap: "8px"
    });

    btn.onclick = () => {
      estado.abaAtiva = id;
      salvarEstado();
      atualizarAbas();
    };

    botoesMenu[id] = btn;
    secoes[id] = containerSecao;
    menuAbas.appendChild(btn);
    return containerSecao;
  }

  function atualizarAbas() {
    Object.keys(secoes).forEach(id => {
      const ativa = estado.abaAtiva === id;
      secoes[id].style.display = ativa ? "flex" : "none";
      botoesMenu[id].style.backgroundColor = ativa ? "#89b4fa" : "#2a2b3c";
      botoesMenu[id].style.color = ativa ? "#11111b" : "#cdd6f4";
    });
  }

  const secMissoes = criarAba("missoes", "🎯 Missões");
  const secRecompensas = criarAba("recompensas", "🎁 Prêmios");
  const secConquistas = criarAba("conquistas", "🏆 Conquistas");

  // Área Central com Scroll Interno
  const areaScroll = document.createElement("div");
  Object.assign(areaScroll.style, {
    flex: "1",
    overflowY: "auto",
    padding: "12px",
    display: estado.minimizado ? "none" : "flex",
    flexDirection: "column",
    gap: "10px"
  });

  // Rodapé Fixo de Status / Log
  const logBox = document.createElement("div");
  Object.assign(logBox.style, {
    backgroundColor: "#11111b", color: "#a6adc8", fontFamily: "monospace", fontSize: "11px",
    padding: "8px 10px", borderTop: "1px solid #313244", height: "54px",
    overflowY: "auto", wordBreak: "break-word", flexShrink: "0",
    display: estado.minimizado ? "none" : "block"
  });
  logBox.innerText = "Pronto. Escolha uma seção acima.";

  function log(msg, cor = "#cdd6f4") {
    logBox.style.color = cor;
    logBox.innerText = `[${new Date().toLocaleTimeString()}] ${msg}`;
  }

  function criarBotaoAcao(texto, corBg, acao) {
    const b = document.createElement("button");
    b.innerText = texto;
    Object.assign(b.style, {
      padding: "9px 10px", backgroundColor: corBg, color: "#11111b", border: "none",
      borderRadius: "6px", fontWeight: "bold", fontSize: "12px", cursor: "pointer", textAlign: "left"
    });
    b.onclick = acao;
    return b;
  }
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

  const infoLista = document.createElement("div");
  const concluidasInicial = window.CodinAPI?.getUser?.()?.missions_completed?.length || 0;
  infoLista.innerText = `📋 ${MISSOES_INTERNAS.length} IDs na fila | ✅ ${concluidasInicial} feitas na conta`;
  Object.assign(infoLista.style, { fontSize: "11px", color: "#a6adc8", backgroundColor: "#181825", padding: "7px 8px", borderRadius: "6px" });

  const btnToggleAuto = document.createElement("button");
  Object.assign(btnToggleAuto.style, {
    padding: "10px", border: "none", borderRadius: "6px", fontWeight: "bold",
    fontSize: "12px", cursor: "pointer"
  });

  function atualizarVisualBotaoAuto() {
    btnToggleAuto.innerText = estado.ativo ? "⏹️ Parar Ciclo (ATIVO)" : "▶️ Iniciar Auto-Missões";
    btnToggleAuto.style.backgroundColor = estado.ativo ? "#f38ba8" : "#a6e3a1";
    btnToggleAuto.style.color = "#11111b";
  }
  atualizarVisualBotaoAuto();

  secMissoes.append(gridConfig, infoLista, btnToggleAuto);

  let cicloRodando = false;

  function esperarSegundos(segundos) {
    return new Promise((resolve) => {
      let restante = segundos;
      const timer = setInterval(() => {
        if (!estado.ativo) { clearInterval(timer); resolve(false); return; }
        restante--;
        if (restante > 0) log(`Aguardando delay: ${restante}s...`, "#f9e2af");
        else { clearInterval(timer); resolve(true); }
      }, 1000);
    });
  }

  function missaoJaConcluida(missionId) {
    const concluidas = window.CodinAPI?.getUser?.()?.missions_completed || [];
    return Array.isArray(concluidas) && concluidas.includes(missionId);
  }

  async function executarCicloMissoes() {
    if (cicloRodando) return;
    if (!window.CodinAPI?.users) {
      log("Erro: CodinAPI não encontrada.", "#f38ba8");
      estado.ativo = false; salvarEstado(); atualizarVisualBotaoAuto();
      return;
    }

    cicloRodando = true;
    const pendentes = MISSOES_INTERNAS.filter(id => !missaoJaConcluida(id));

    if (pendentes.length === 0) {
      log("✅ Todas as missões da lista já foram concluídas!", "#a6e3a1");
      estado.ativo = false; salvarEstado(); atualizarVisualBotaoAuto();
      cicloRodando = false;
      return;
    }

    for (let i = 0; i < pendentes.length; i += estado.simultaneas) {
      if (!estado.ativo) break;
      const lote = pendentes.slice(i, i + estado.simultaneas);
      log(`Iniciando: ${lote.join(", ")}`, "#89b4fa");

      const iniciadas = [];
      for (const id of lote) {
        if (!estado.ativo) break;
        try {
          const res = await window.CodinAPI.users.startMission(id);
          const token = res?.start_token || res?.token;
          if (token) iniciadas.push({ id, token });
        } catch (err) {
          log(`Erro em ${id}: ${err.detalhePt || err.message}`, "#f38ba8");
        }
      }

      if (iniciadas.length === 0) continue;
      if (!(await esperarSegundos(estado.delaySeg)) || !estado.ativo) break;

      for (const item of iniciadas) {
        try {
          await window.CodinAPI.users.completeMission(item.id, item.token);
          log(`✅ Concluída: ${item.id}`, "#a6e3a1");
        } catch (err) {
          log(`❌ Falha em ${item.id}: ${err.detalhePt || err.message}`, "#f38ba8");
        }
      }
    }

    if (estado.ativo) {
      log("🎉 Ciclo finalizado!", "#a6e3a1");
      estado.ativo = false; salvarEstado(); atualizarVisualBotaoAuto();
    } else {
      log("⏹️ Ciclo pausado.", "#fab387");
    }
    cicloRodando = false;
  }

  btnToggleAuto.onclick = () => {
    estado.ativo = !estado.ativo;
    salvarEstado();
    atualizarVisualBotaoAuto();
    if (estado.ativo) executarCicloMissoes();
  };
  // --- Conteúdo da Seção 2: Prêmios & Diárias ---
  secRecompensas.append(
    criarBotaoAcao("📅 Resgatar Diária (3 Lições)", "#a6e3a1", async () => {
      try { await window.CodinAPI.users.claimReward("diaria_3licoes"); log("✅ Diária resgatada (+50 Procyons)!", "#a6e3a1"); }
      catch (e) { log(`Aviso: ${e.detalhePt || e.message}`, "#fab387"); }
    }),
    criarBotaoAcao("📈 Resgatar Semanal (1000 XP)", "#89b4fa", async () => {
      try { await window.CodinAPI.users.claimReward("semanal_1000xp"); log("✅ Recompensa semanal resgatada!", "#a6e3a1"); }
      catch (e) { log(`Aviso: ${e.detalhePt || e.message}`, "#fab387"); }
    }),
    criarBotaoAcao("🔥 Resgatar Perseverança", "#fab387", async () => {
      try { await window.CodinAPI.users.claimPerseveranca(); log("✅ Perseverança resgatada!", "#a6e3a1"); }
      catch (e) { log(`Aviso: ${e.detalhePt || e.message}`, "#fab387"); }
    }),
    criarBotaoAcao("🚨 Resgatar Missões Urgentes", "#f9e2af", async () => {
      try {
        const res = await window.CodinAPI.users.urgentMissions.get();
        const lista = Array.isArray(res) ? res : (res?.missions || []);
        if (!lista.length) return log("Sem urgentes no momento.", "#a6adc8");
        for (const m of lista) await window.CodinAPI.users.urgentMissions.claim(m.id);
        log(`✅ ${lista.length} urgente(s) resgatada(s)!`, "#a6e3a1");
      } catch (e) { log(`Erro: ${e.detalhePt || e.message}`, "#f38ba8"); }
    }),
    criarBotaoAcao("📺 Simular Anúncio (15s)", "#cba6f7", async () => {
      try {
        const ini = await window.CodinAPI.users.watchAdStart();
        log("Aguardando 15s do anúncio...", "#f9e2af");
        await new Promise(r => setTimeout(r, 15000));
        await window.CodinAPI.users.watchAdComplete(ini?.start_token || ini?.token);
        log("✅ Prêmio de anúncio resgatado!", "#a6e3a1");
      } catch (e) { log(`Erro: ${e.detalhePt || e.message}`, "#f38ba8"); }
    }),
    criarBotaoAcao("❤️ Restaurar Vida", "#f38ba8", async () => {
      try { await window.CodinAPI.users.restoreLife(); log("✅ Vida restaurada!", "#a6e3a1"); }
      catch (e) { log(`Aviso: ${e.detalhePt || e.message}`, "#fab387"); }
    })
  );

  // --- Conteúdo da Seção 3: Conquistas & Prêmios de Cursos (Com Delay + Escolha Individual) ---
  let delayConquistaSeg = 2;
  let varrendoConquistas = false;

  const boxDelayConq = criarCampoNumero("Delay entre resgates (seg):", delayConquistaSeg, 1, 60, (v) => {
    delayConquistaSeg = v;
  });

  const btnTodasConq = criarBotaoAcao("🏆 Resgatar Conquistas (Com Delay)", "#f9e2af", async () => {
    if (varrendoConquistas) {
      varrendoConquistas = false;
      log("⏹️ Varredura de conquistas interrompida.", "#fab387");
      return;
    }

    const jaPegas = window.CodinAPI?.getUser?.()?.achievements || [];
    const faltam = CONQUISTAS_IDS.filter(id => !jaPegas.includes(id));
    if (!faltam.length) return log("Nenhuma conquista pendente na lista.", "#a6adc8");

    varrendoConquistas = true;
    btnTodasConq.innerText = "⏹️ Parar Resgate de Conquistas";
    btnTodasConq.style.backgroundColor = "#f38ba8";

    let ok = 0;
    for (let i = 0; i < faltam.length; i++) {
      if (!varrendoConquistas) break;
      const id = faltam[i];
      log(`Testando (${i + 1}/${faltam.length}): ${id}...`, "#89b4fa");
      try {
        await window.CodinAPI.users.claimAchievement(id);
        ok++;
        log(`✅ Conquista resgatada: ${id}!`, "#a6e3a1");
      } catch {}

      if (i < faltam.length - 1 && varrendoConquistas) {
        await new Promise(r => setTimeout(r, delayConquistaSeg * 1000));
      }
    }

    varrendoConquistas = false;
    btnTodasConq.innerText = "🏆 Resgatar Conquistas (Com Delay)";
    btnTodasConq.style.backgroundColor = "#f9e2af";
    log(`Fim da varredura: ${ok} conquista(s) resgatada(s).`, ok > 0 ? "#a6e3a1" : "#a6adc8");
  });

  const lblIndivConq = document.createElement("div");
  lblIndivConq.innerText = "Resgatar Conquista Individual:";
  Object.assign(lblIndivConq.style, { fontSize: "11px", color: "#a6adc8", fontWeight: "bold", marginTop: "4px" });

  const rowIndivConq = document.createElement("div");
  Object.assign(rowIndivConq.style, { display: "flex", gap: "6px" });

  const selectConq = document.createElement("select");
  Object.assign(selectConq.style, {
    flex: "1", padding: "6px", borderRadius: "6px", border: "1px solid #45475a",
    backgroundColor: "#181825", color: "#fff", fontSize: "11px", outline: "none"
  });
  CONQUISTAS_IDS.forEach(id => {
    const opt = document.createElement("option");
    opt.value = id;
    opt.innerText = id;
    selectConq.appendChild(opt);
  });

  const btnPegarConqIndiv = document.createElement("button");
  btnPegarConqIndiv.innerText = "Resgatar";
  Object.assign(btnPegarConqIndiv.style, {
    backgroundColor: "#a6e3a1", color: "#11111b", border: "none", borderRadius: "6px",
    padding: "0 10px", fontWeight: "bold", fontSize: "11px", cursor: "pointer"
  });
  btnPegarConqIndiv.onclick = async () => {
    const idEscolhido = selectConq.value;
    try {
      log(`Resgatando ${idEscolhido}...`, "#89b4fa");
      await window.CodinAPI.users.claimAchievement(idEscolhido);
      log(`✅ Conquista ${idEscolhido} resgatada!`, "#a6e3a1");
    } catch (e) {
      log(`Meta não atingida ou já pega: ${e.detalhePt || e.message}`, "#fab387");
    }
  };
  rowIndivConq.append(selectConq, btnPegarConqIndiv);

  const lblIndivCurso = document.createElement("div");
  lblIndivCurso.innerText = "Prêmio de Curso Concluído:";
  Object.assign(lblIndivCurso.style, { fontSize: "11px", color: "#a6adc8", fontWeight: "bold", marginTop: "4px" });

  const rowIndivCurso = document.createElement("div");
  Object.assign(rowIndivCurso.style, { display: "flex", gap: "6px" });

  const selectCurso = document.createElement("select");
  Object.assign(selectCurso.style, {
    flex: "1", padding: "6px", borderRadius: "6px", border: "1px solid #45475a",
    backgroundColor: "#181825", color: "#fff", fontSize: "11px", outline: "none"
  });
  CURSOS_REWARD_IDS.forEach(id => {
    const opt = document.createElement("option");
    opt.value = id;
    opt.innerText = `Curso: ${id.toUpperCase()}`;
    selectCurso.appendChild(opt);
  });

  const btnPegarCursoIndiv = document.createElement("button");
  btnPegarCursoIndiv.innerText = "Resgatar";
  Object.assign(btnPegarCursoIndiv.style, {
    backgroundColor: "#89b4fa", color: "#11111b", border: "none", borderRadius: "6px",
    padding: "0 10px", fontWeight: "bold", fontSize: "11px", cursor: "pointer"
  });
  btnPegarCursoIndiv.onclick = async () => {
    const cursoEscolhido = selectCurso.value;
    try {
      log(`Resgatando curso ${cursoEscolhido}...`, "#89b4fa");
      await window.CodinAPI.users.claimCourseReward(cursoEscolhido);
      log(`✅ Prêmio do curso ${cursoEscolhido} resgatado!`, "#a6e3a1");
    } catch (e) {
      log(`Curso incompleto ou já pego: ${e.detalhePt || e.message}`, "#fab387");
    }
  };
  rowIndivCurso.append(selectCurso, btnPegarCursoIndiv);

  secConquistas.append(
    boxDelayConq,
    btnTodasConq,
    lblIndivConq,
    rowIndivConq,
    lblIndivCurso,
    rowIndivCurso
  );

  areaScroll.append(secMissoes, secRecompensas, secConquistas);
  painel.append(header, menuAbas, areaScroll, logBox);
  document.documentElement.appendChild(painel);
  atualizarAbas();

  // Controles de Minimizar, Fechar e Arrastar
  btnMin.onpointerdown = (e) => e.stopPropagation();
  btnMin.onclick = () => {
    estado.minimizado = !estado.minimizado;
    painel.style.height = estado.minimizado ? "auto" : "350px";
    menuAbas.style.display = estado.minimizado ? "none" : "flex";
    areaScroll.style.display = estado.minimizado ? "none" : "flex";
    logBox.style.display = estado.minimizado ? "none" : "block";
    btnMin.innerText = estado.minimizado ? "+" : "−";
    salvarEstado();
  };

  btnFechar.onpointerdown = (e) => e.stopPropagation();
  btnFechar.onclick = () => { estado.ativo = false; varrendoConquistas = false; salvarEstado(); painel.remove(); };

  let arrastando = false, offsetX = 0, offsetY = 0;
  header.addEventListener("pointerdown", (e) => {
    if (e.target.tagName === "BUTTON") return;
    arrastando = true;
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
    const nx = Math.max(0, Math.min(e.clientX - offsetX, window.innerWidth - painel.offsetWidth));
    const ny = Math.max(0, Math.min(e.clientY - offsetY, window.innerHeight - painel.offsetHeight));
    painel.style.left = `${nx}px`;
    painel.style.top = `${ny}px`;
    estado.posX = nx; estado.posY = ny;
  });

  const parar = (e) => {
    if (!arrastando) return;
    arrastando = false;
    if (header.hasPointerCapture(e.pointerId)) header.releasePointerCapture(e.pointerId);
    salvarEstado();
  };
  header.addEventListener("pointerup", parar);
  header.addEventListener("pointercancel", parar);

  if (estado.ativo) setTimeout(executarCicloMissoes, 1500);
})();

