(() => {
  const idExistente = document.getElementById("custom-mobile-console");
  if (idExistente) idExistente.remove();

  // 1. Janela Principal
  const painel = document.createElement("div");
  painel.id = "custom-mobile-console";
  Object.assign(painel.style, {
    position: "fixed", bottom: "65px", right: "16px", width: "330px",
    backgroundColor: "#11111b", color: "#cdd6f4", fontFamily: "monospace",
    borderRadius: "10px", boxShadow: "0 10px 30px rgba(0,0,0,0.85)",
    border: "1px solid #45475a", zIndex: "2147483647", overflow: "hidden",
    userSelect: "none", webkitUserSelect: "none"
  });

  // Cabeçalho Arrastável
  const header = document.createElement("div");
  Object.assign(header.style, {
    display: "flex", justifyContent: "space-between", alignItems: "center",
    padding: "8px 12px", backgroundColor: "#181825", borderBottom: "1px solid #313244",
    cursor: "grab", touchAction: "none"
  });

  const titulo = document.createElement("span");
  titulo.innerText = ">_ Console JS";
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

  // Corpo (Logs + Input de Comando)
  const corpo = document.createElement("div");
  Object.assign(corpo.style, { display: "flex", flexDirection: "column" });

  const areaLogs = document.createElement("div");
  Object.assign(areaLogs.style, {
    padding: "8px", height: "210px", overflowY: "auto",
    display: "flex", flexDirection: "column", gap: "6px",
    userSelect: "text", webkitUserSelect: "text", fontSize: "11px"
  });

  // Formatador seguro de objetos/arrays para exibição legível
  function formatarDado(item) {
    if (item === undefined) return "undefined";
    if (item === null) return "null";
    if (typeof item === "string") return item;
    if (item instanceof Error) return `${item.name}: ${item.message}`;
    try {
      const vistos = new WeakSet();
      return JSON.stringify(item, (k, v) => {
        if (typeof v === "object" && v !== null) {
          if (vistos.has(v)) return "[Circular]";
          vistos.add(v);
        }
        return v;
      }, 2);
    } catch {
      return String(item);
    }
  }

  function adicionarLinhaLog(tipo, args) {
    const cores = {
      log: { texto: "#cdd6f4", bg: "#181825", borda: "#313244" },
      info: { texto: "#89b4fa", bg: "#181825", borda: "#89b4fa44" },
      warn: { texto: "#f9e2af", bg: "#f9e2af15", borda: "#f9e2af55" },
      error: { texto: "#f38ba8", bg: "#f38ba815", borda: "#f38ba855" },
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

    const textoFinal = Array.from(args).map(formatarDado).join(" ");
    linha.innerText = textoFinal;
    areaLogs.appendChild(linha);
    areaLogs.scrollTop = areaLogs.scrollHeight;
  }

  // Intercepta console.log, warn, error e info da página sem quebrar o original
  if (!window.__consoleHooked) {
    window.__consoleHooked = true;
    ["log", "info", "warn", "error"].forEach(metodo => {
      const original = console[metodo];
      console[metodo] = function(...args) {
        adicionarLinhaLog(metodo, args);
        return original.apply(console, args);
      };
    });

    // Captura erros não tratados e Promises rejeitadas
    window.addEventListener("error", (e) => {
      adicionarLinhaLog("error", [`[Uncaught Error] ${e.message} (${e.filename}:${e.lineno})`]);
    });
    window.addEventListener("unhandledrejection", (e) => {
      adicionarLinhaLog("error", ["[Unhandled Promise]", e.reason]);
    });
  }
  // Barra de Execução de Código
  const barraInput = document.createElement("div");
  Object.assign(barraInput.style, {
    display: "flex", gap: "6px", padding: "8px",
    backgroundColor: "#181825", borderTop: "1px solid #313244"
  });

  const inputCmd = document.createElement("textarea");
  inputCmd.rows = 1;
  inputCmd.placeholder = "Digite JS (ex: await CodinAPI.users.getProgress())";
  Object.assign(inputCmd.style, {
    flex: "1", padding: "7px 8px", borderRadius: "6px", border: "1px solid #45475a",
    backgroundColor: "#11111b", color: "#fff", fontSize: "11px", fontFamily: "monospace",
    resize: "none", outline: "none"
  });

  const btnRun = document.createElement("button");
  btnRun.innerText = "▶";
  Object.assign(btnRun.style, {
    backgroundColor: "#a6e3a1", color: "#11111b", border: "none", borderRadius: "6px",
    padding: "0 12px", fontWeight: "bold", fontSize: "13px", cursor: "pointer"
  });

  const btnCopiarTudo = document.createElement("button");
  btnCopiarTudo.innerText = "📋";
  btnCopiarTudo.title = "Copiar todos os logs";
  Object.assign(btnCopiarTudo.style, {
    backgroundColor: "#313244", color: "#cdd6f4", border: "none", borderRadius: "6px",
    padding: "0 9px", fontSize: "12px", cursor: "pointer"
  });

  async function executarComando() {
    const codigo = inputCmd.value.trim();
    if (!codigo) return;

    adicionarLinhaLog("info", [`> ${codigo}`]);
    inputCmd.value = "";

    try {
      // Envolve em função assíncrona para aceitar 'await' direto no console!
      // Tenta primeiro retornar o valor da expressão; se for bloco de código, executa normal
      let fn;
      try {
        fn = new Function(`return (async () => { return (${codigo}); })()`);
      } catch {
        fn = new Function(`return (async () => { ${codigo} })()`);
      }
      const resultado = await fn();
      adicionarLinhaLog("result", ["<-", resultado]);
    } catch (erro) {
      adicionarLinhaLog("error", [erro]);
    }
  }

  btnRun.onclick = executarComando;
  inputCmd.addEventListener("keydown", (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      executarComando();
    }
  });

  btnCopiarTudo.onclick = () => {
    navigator.clipboard.writeText(areaLogs.innerText);
    btnCopiarTudo.innerText = "✅";
    setTimeout(() => btnCopiarTudo.innerText = "📋", 1200);
  };

  barraInput.append(inputCmd, btnRun, btnCopiarTudo);
  corpo.append(areaLogs, barraInput);
  painel.append(header, corpo);
  document.documentElement.appendChild(painel);

  // Controles de Limpar, Minimizar, Fechar e Arrastar
  btnLimpar.onclick = () => { areaLogs.innerHTML = ""; };

  let minimizado = false;
  btnMin.onclick = () => {
    minimizado = !minimizado;
    corpo.style.display = minimizado ? "none" : "flex";
    btnMin.innerText = minimizado ? "+" : "−";
  };

  btnFechar.onclick = () => painel.remove();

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

  adicionarLinhaLog("result", ["Console pronto! Suporta 'await' direto."]);
})();

