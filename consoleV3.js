(() => {
  const idExistente = document.getElementById("custom-mobile-console");
  if (idExistente) idExistente.remove();

  const painel = document.createElement("div");
  painel.id = "custom-mobile-console";
  Object.assign(painel.style, {
    position: "fixed", bottom: "65px", right: "16px",
    width: "330px", height: "320px",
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

  const areaLogs = document.createElement("div");
  Object.assign(areaLogs.style, {
    flex: "1", overflowY: "auto", padding: "8px",
    display: "flex", flexDirection: "column", gap: "6px",
    userSelect: "text", webkitUserSelect: "text", fontSize: "11px"
  });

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
    } catch { return String(item); }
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
    linha.innerText = Array.from(args).map(formatarDado).join(" ");
    areaLogs.appendChild(linha);
    areaLogs.scrollTop = areaLogs.scrollHeight;
  }

  if (!window.__consoleHooked) {
    window.__consoleHooked = true;
    ["log", "info", "warn", "error"].forEach(metodo => {
      const original = console[metodo];
      console[metodo] = function(...args) {
        adicionarLinhaLog(metodo, args);
        return original.apply(console, args);
      };
    });
    window.addEventListener("error", (e) => adicionarLinhaLog("error", [`[Error] ${e.message}`]));
    window.addEventListener("unhandledrejection", (e) => adicionarLinhaLog("error", ["[Promise]", e.reason]));
  }
  const barraInput = document.createElement("div");
  Object.assign(barraInput.style, {
    display: "flex", gap: "6px", padding: "8px",
    backgroundColor: "#181825", borderTop: "1px solid #313244", flexShrink: "0"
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
  Object.assign(btnCopiarTudo.style, {
    backgroundColor: "#313244", color: "#cdd6f4", border: "none", borderRadius: "6px",
    padding: "0 9px", fontSize: "12px", cursor: "pointer"
  });

  async function executarComando() {
    const codigo = inputCmd.value.trim();
    if (!codigo) return;
    adicionarLinhaLog("info", [`> ${codigo}`]);
    inputCmd.value = "";

    const idExec = "__cmd_" + Date.now() + "_" + Math.floor(Math.random() * 1000);
    window[idExec] = (erro, res) => {
      delete window[idExec];
      if (erro) adicionarLinhaLog("error", [erro]);
      else adicionarLinhaLog("result", ["<-", res]);
    };

    const s = document.createElement("script");
    s.textContent = `
      (async () => {
        try {
          let r;
          try {
            r = await (async () => { return (${codigo}); })();
          } catch (e) {
            if (e instanceof SyntaxError) {
              r = await (async () => { ${codigo} })();
            } else {
              throw e;
            }
          }
          window["${idExec}"](null, r);
        } catch (err) {
          window["${idExec}"](err, null);
        }
      })();
    `;
    document.documentElement.appendChild(s);
    s.remove();
  }

  btnRun.onclick = executarComando;
  inputCmd.addEventListener("keydown", (e) => {
    if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); executarComando(); }
  });
  btnCopiarTudo.onclick = () => {
    navigator.clipboard.writeText(areaLogs.innerText);
    btnCopiarTudo.innerText = "✅";
    setTimeout(() => btnCopiarTudo.innerText = "📋", 1200);
  };

  barraInput.append(inputCmd, btnRun, btnCopiarTudo);
  painel.append(header, areaLogs, barraInput);
  document.documentElement.appendChild(painel);

  btnLimpar.onclick = () => { areaLogs.innerHTML = ""; };
  let minimizado = false;
  btnMin.onpointerdown = (e) => e.stopPropagation();
  btnMin.onclick = () => {
    minimizado = !minimizado;
    painel.style.height = minimizado ? "auto" : "320px";
    areaLogs.style.display = minimizado ? "none" : "flex";
    barraInput.style.display = minimizado ? "none" : "flex";
    btnMin.innerText = minimizado ? "+" : "−";
  };
  btnFechar.onpointerdown = (e) => e.stopPropagation();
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

  adicionarLinhaLog("result", ["Console pronto!"]);
})();

