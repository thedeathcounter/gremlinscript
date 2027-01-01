(() => {
  if (document.currentScript?.dataset.proxyHub !== "1") return;

  const idExistente = document.getElementById("custom-mobile-console");
  if (idExistente) idExistente.remove();

  // ===== Painel =====
  const painel = document.createElement("div");
  painel.id = "custom-mobile-console";
  Object.assign(painel.style, {
    position: "fixed", bottom: "65px", right: "16px",
    width: "340px", height: "340px",
    backgroundColor: "#11111b", color: "#cdd6f4", fontFamily: "monospace",
    borderRadius: "10px", boxShadow: "0 10px 30px rgba(0,0,0,0.85)",
    border: "1px solid #45475a", zIndex: "2147483647",
    display: "flex", flexDirection: "column", overflow: "hidden",
    userSelect: "none", webkitUserSelect: "none"
  });

  const header = document.createElement("div");
  Object.assign(header.style, {
    display: "flex", justifyContent: "space-between", alignItems: "center",
    padding: "8px 12px", backgroundColor: "#181825", borderBottom: "1px solid #313244",
    cursor: "grab", touchAction: "none", flexShrink: "0"
  });

  const titulo = document.createElement("span");
  titulo.innerText = ">_ Console JS v4";
  Object.assign(titulo.style, { fontWeight: "bold", fontSize: "12px", color: "#a6e3a1", pointerEvents: "none" });

  const botoesTopo = document.createElement("div");
  Object.assign(botoesTopo.style, { display: "flex", gap: "6px" });

  const estiloBtn = {
    background: "#2a2b3c", border: "none", color: "#cdd6f4", borderRadius: "4px",
    padding: "2px 7px", cursor: "pointer", fontWeight: "bold", fontSize: "12px"
  };

  const btnLimpar = document.createElement("button");
  btnLimpar.innerText = "🗑️";
  Object.assign(btnLimpar.style, estiloBtn);

  const btnMin = document.createElement("button");
  btnMin.innerText = "−";
  Object.assign(btnMin.style, estiloBtn);

  const btnFechar = document.createElement("button");
  btnFechar.innerText = "×";
  Object.assign(btnFechar.style, estiloBtn);

  botoesTopo.append(btnLimpar, btnMin, btnFechar);
  header.append(titulo, botoesTopo);

  const areaLogs = document.createElement("div");
  Object.assign(areaLogs.style, {
    flex: "1", overflowY: "auto", padding: "8px",
    display: "flex", flexDirection: "column", gap: "6px",
    userSelect: "text", webkitUserSelect: "text", fontSize: "11px"
  });

  // ===== Formatação =====
  const MAX_LOGS = 200;

  function formatarDado(item) {
    if (item === undefined) return "undefined";
    if (item === null) return "null";
    if (typeof item === "string") return item;
    if (typeof item === "function") return `ƒ ${item.name || "(anon)"}(${item.length})`;
    if (typeof item === "symbol") return item.toString();
    if (typeof item === "bigint") return item.toString() + "n";
    if (item instanceof Error) return `${item.name}: ${item.message}`;
    if (typeof Promise !== "undefined" && item instanceof Promise) return "Promise { <pending> }";
    if (typeof Element !== "undefined" && item instanceof Element) {
      return `<${item.tagName.toLowerCase()}${item.id ? '#' + item.id : ''}>`;
    }
    try {
      const vistos = new WeakSet();
      let str = JSON.stringify(item, (k, v) => {
        if (typeof v === "object" && v !== null) {
          if (vistos.has(v)) return "[Circular]";
          vistos.add(v);
        }
        return v;
      }, 2);
      if (str && str.length > 5000) str = str.slice(0, 5000) + "\n... (truncado)";
      return str;
    } catch { return String(item); }
  }

  function adicionarLinhaLog(tipo, args) {
    const cores = {
      log:    { texto: "#cdd6f4", bg: "#181825", borda: "#313244" },
      info:   { texto: "#89b4fa", bg: "#181825", borda: "#89b4fa44" },
      warn:   { texto: "#f9e2af", bg: "#f9e2af15", borda: "#f9e2af55" },
      error:  { texto: "#f38ba8", bg: "#f38ba815", borda: "#f38ba855" },
      result: { texto: "#a6e3a1", bg: "#a6e3a115", borda: "#a6e3a155" }
    };
    const estilo = cores[tipo] || cores.log;

    const linha = document.createElement("pre");
    Object.assign(linha.style, {
      margin: "0", padding: "6px 8px", borderRadius: "5px",
      backgroundColor: estilo.bg, color: estilo.texto,
      borderLeft: `3px solid ${estilo.borda}`,
      whiteSpace: "pre-wrap", wordBreak: "break-word", fontFamily: "monospace"
    });
    linha.innerText = Array.from(args).map(formatarDado).join(" ");
    areaLogs.appendChild(linha);
    while (areaLogs.children.length > MAX_LOGS) {
      areaLogs.removeChild(areaLogs.firstChild);
    }
    areaLogs.scrollTop = areaLogs.scrollHeight;
  }

  // ===== Hook do console (com cleanup entre reaberturas) =====
  window.__consoleV4 = window.__consoleV4 || {
    originals: null, errorHandler: null, rejectionHandler: null, logHook: null
  };
  const hookState = window.__consoleV4;
  if (!hookState.originals) {
    hookState.originals = {};
    ["log", "info", "warn", "error"].forEach(m => { hookState.originals[m] = console[m]; });
  }
  hookState.logHook = adicionarLinhaLog;

  ["log", "info", "warn", "error"].forEach(m => {
    console[m] = function(...args) {
      if (hookState.logHook) hookState.logHook(m, args);
      return hookState.originals[m].apply(console, args);
    };
  });

  if (hookState.errorHandler) window.removeEventListener("error", hookState.errorHandler);
  if (hookState.rejectionHandler) window.removeEventListener("unhandledrejection", hookState.rejectionHandler);
  hookState.errorHandler = (e) => adicionarLinhaLog("error", [`[Error] ${e.message}`]);
  hookState.rejectionHandler = (e) => adicionarLinhaLog("error", ["[Promise]", e.reason]);
  window.addEventListener("error", hookState.errorHandler);
  window.addEventListener("unhandledrejection", hookState.rejectionHandler);

  // ===== Barra de input =====
  const barraInput = document.createElement("div");
  Object.assign(barraInput.style, {
    display: "flex", gap: "6px", padding: "8px",
    backgroundColor: "#181825", borderTop: "1px solid #313244", flexShrink: "0",
    alignItems: "flex-end"
  });

  const inputCmd = document.createElement("textarea");
  inputCmd.rows = 1;
  inputCmd.placeholder = "JS (Enter executa, Shift+Enter nova linha). Ex: await CodinAPI.users.getProgress()";
  Object.assign(inputCmd.style, {
    flex: "1", padding: "7px 8px", borderRadius: "6px", border: "1px solid #45475a",
    backgroundColor: "#11111b", color: "#fff", fontSize: "11px", fontFamily: "monospace",
    resize: "none", outline: "none", maxHeight: "100px", minHeight: "32px", lineHeight: "1.4"
  });

  const btnRun = document.createElement("button");
  btnRun.innerText = "▶";
  Object.assign(btnRun.style, {
    backgroundColor: "#a6e3a1", color: "#11111b", border: "none", borderRadius: "6px",
    padding: "0 12px", fontWeight: "bold", fontSize: "13px", cursor: "pointer", height: "32px"
  });

  const btnCopiarTudo = document.createElement("button");
  btnCopiarTudo.innerText = "📋";
  Object.assign(btnCopiarTudo.style, {
    backgroundColor: "#313244", color: "#cdd6f4", border: "none", borderRadius: "6px",
    padding: "0 9px", fontSize: "12px", cursor: "pointer", height: "32px"
  });

  // ===== Avaliação via AsyncFunction =====
  const AsyncFunction = (async function(){}).constructor;

  async function avaliar(codigo) {
    let fnExpr = null;
    try {
      fnExpr = new AsyncFunction("return (" + codigo + "\n)");
    } catch (e) {
      if (!(e instanceof SyntaxError)) throw e;
    }
    if (fnExpr) return await fnExpr();
    const fnStmt = new AsyncFunction(codigo);
    return await fnStmt();
  }

  // ===== Histórico =====
  const historico = [];
  const MAX_HISTORICO = 100;
  let histIdx = -1;
  let draft = "";

  function adicionarHistorico(cmd) {
    if (historico[historico.length - 1] !== cmd) {
      historico.push(cmd);
      if (historico.length > MAX_HISTORICO) historico.shift();
    }
    histIdx = -1;
    draft = "";
  }

  function navegarHistorico(dir) {
    if (!historico.length) return;
    if (dir < 0) {
      if (histIdx === -1) { draft = inputCmd.value; histIdx = historico.length - 1; }
      else if (histIdx > 0) histIdx--;
      else return;
    } else {
      if (histIdx === -1) return;
      if (histIdx < historico.length - 1) histIdx++;
      else histIdx = -1;
    }
    inputCmd.value = histIdx === -1 ? draft : historico[histIdx];
    inputCmd.focus();
    setTimeout(autoResize, 0);
  }

  // ===== Execução =====
  async function executarComando() {
    const codigo = inputCmd.value.trim();
    if (!codigo) return;
    adicionarLinhaLog("info", [`> ${codigo}`]);
    adicionarHistorico(codigo);
    inputCmd.value = "";
    autoResize();

    try {
      const resultado = await avaliar(codigo);
      window.$_ = resultado;
      adicionarLinhaLog("result", ["<-", resultado]);
    } catch (err) {
      if (err instanceof EvalError || /unsafe-eval/i.test(err?.message || "")) {
        adicionarLinhaLog("error", [
          "CSP bloqueou eval().",
          "Use via proxy GREMLIN (serverv3.js) ou em contexto sem CSP restritiva."
        ]);
      } else {
        adicionarLinhaLog("error", [err]);
      }
    }
  }

  // ===== Auto-resize =====
  function autoResize() {
    inputCmd.style.height = "auto";
    inputCmd.style.height = Math.min(100, Math.max(32, inputCmd.scrollHeight)) + "px";
  }

  // ===== Eventos =====
  btnRun.onclick = executarComando;
  inputCmd.addEventListener("keydown", (e) => {
    if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); executarComando(); }
    else if (e.key === "ArrowUp" && !e.shiftKey) { e.preventDefault(); navegarHistorico(-1); }
    else if (e.key === "ArrowDown" && !e.shiftKey) { e.preventDefault(); navegarHistorico(1); }
  });
  inputCmd.addEventListener("input", () => {
    if (histIdx !== -1) histIdx = -1;
    autoResize();
  });

  btnCopiarTudo.onclick = () => {
    navigator.clipboard.writeText(areaLogs.innerText);
    btnCopiarTudo.innerText = "✅";
    setTimeout(() => btnCopiarTudo.innerText = "📋", 1200);
  };

  barraInput.append(inputCmd, btnRun, btnCopiarTudo);
  painel.append(header, areaLogs, barraInput);
  document.documentElement.appendChild(painel);

  // ===== Botões =====
  btnLimpar.onclick = () => { areaLogs.innerHTML = ""; };
  let minimizado = false;
  btnMin.onpointerdown = (e) => e.stopPropagation();
  btnMin.onclick = () => {
    minimizado = !minimizado;
    painel.style.height = minimizado ? "auto" : "340px";
    areaLogs.style.display = minimizado ? "none" : "flex";
    barraInput.style.display = minimizado ? "none" : "flex";
    btnMin.innerText = minimizado ? "+" : "−";
  };
  btnFechar.onpointerdown = (e) => e.stopPropagation();
  btnFechar.onclick = () => painel.remove();

  // ===== Drag =====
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
    painel.style.bottom = "auto";
  });
  header.addEventListener("pointermove", (e) => {
    if (!arrastando) return;
    painel.style.left = `${Math.max(0, Math.min(e.clientX - offsetX, window.innerWidth - painel.offsetWidth))}px`;
    painel.style.top = `${Math.max(0, Math.min(e.clientY - offsetY, window.innerHeight - painel.offsetHeight))}px`;
  });
  const parar = (e) => {
    arrastando = false;
    if (header.hasPointerCapture(e.pointerId)) header.releasePointerCapture(e.pointerId);
  };
  header.addEventListener("pointerup", parar);
  header.addEventListener("pointercancel", parar);

  // ===== Boot =====
  adicionarLinhaLog("result", ["Console JS v4 pronto! $_ = último resultado. ↑/↓ navega histórico."]);

  const globais = ["CodinAPI","CodinItens","CodinEquipamento","LojaNatal","CodinCandy",
    "CodinHalloween","CodinEvolucao","CodinOfertasNatal","CodinRegrasEquipamento"]
    .filter(k => typeof window[k] !== "undefined");
  if (globais.length) adicionarLinhaLog("info", [`Globais: ${globais.join(", ")}`]);
})();
