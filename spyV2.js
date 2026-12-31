(() => {
  const idExistente = document.getElementById("web-remote-spy");
  if (idExistente) idExistente.remove();

  // Guarda as funções nativas de Storage antes de aplicar os hooks
  const getItemNativo = Storage.prototype.getItem;
  const setItemNativo = Storage.prototype.setItem;
  const removeItemNativo = Storage.prototype.removeItem;
  const SPY_STORAGE_KEY = "__spy_historico_logs";

  // Janela com tamanho fixo (320px x 340px)
  const painel = document.createElement("div");
  painel.id = "web-remote-spy";
  Object.assign(painel.style, {
    position: "fixed",
    top: "60px",
    right: "16px",
    width: "320px",
    height: "340px",
    backgroundColor: "#11111b",
    color: "#cdd6f4",
    fontFamily: "monospace",
    borderRadius: "10px",
    boxShadow: "0 10px 30px rgba(0,0,0,0.85)",
    border: "1px solid #45475a",
    zIndex: "2147483646",
    display: "flex",
    flexDirection: "column",
    overflow: "hidden",
    userSelect: "none",
    webkitUserSelect: "none"
  });

  // Cabeçalho Arrastável
  const header = document.createElement("div");
  Object.assign(header.style, {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    padding: "10px 12px",
    backgroundColor: "#181825",
    borderBottom: "1px solid #313244",
    cursor: "grab",
    touchAction: "none",
    flexShrink: "0"
  });

  const titulo = document.createElement("span");
  titulo.innerText = "🕵️ Remote & Memory Spy";
  Object.assign(titulo.style, { fontWeight: "bold", fontSize: "12px", color: "#f9e2af", pointerEvents: "none" });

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

  // Barra de Filtros Fixa no Topo
  const barraFiltros = document.createElement("div");
  Object.assign(barraFiltros.style, {
    display: "flex",
    gap: "4px",
    padding: "6px 10px",
    backgroundColor: "#181825",
    borderBottom: "1px solid #313244",
    flexShrink: "0"
  });

  let filtroAtual = "TODOS";
  const botoesFiltro = {};

  ["TODOS", "REDE", "MEMORIA"].forEach(tipo => {
    const b = document.createElement("button");
    b.innerText = tipo === "TODOS" ? "Todos" : (tipo === "REDE" ? "🌐 Rede" : "💾 Memória");
    Object.assign(b.style, {
      flex: "1", padding: "4px", fontSize: "10px", fontWeight: "bold", border: "none",
      borderRadius: "4px", cursor: "pointer",
      backgroundColor: tipo === "TODOS" ? "#89b4fa" : "#2a2b3c",
      color: tipo === "TODOS" ? "#11111b" : "#cdd6f4"
    });
    b.onclick = () => {
      filtroAtual = tipo;
      Object.keys(botoesFiltro).forEach(k => {
        botoesFiltro[k].style.backgroundColor = (k === tipo) ? "#89b4fa" : "#2a2b3c";
        botoesFiltro[k].style.color = (k === tipo) ? "#11111b" : "#cdd6f4";
      });
      document.querySelectorAll(".spy-log-card").forEach(card => {
        card.style.display = (tipo === "TODOS" || card.dataset.categoria === tipo) ? "flex" : "none";
      });
    };
    botoesFiltro[tipo] = b;
    barraFiltros.appendChild(b);
  });

  // Área Central com Scroll Interno Fixo
  const listaLogs = document.createElement("div");
  Object.assign(listaLogs.style, {
    flex: "1",
    overflowY: "auto",
    padding: "10px",
    display: "flex",
    flexDirection: "column",
    gap: "8px",
    userSelect: "text",
    webkitUserSelect: "text"
  });

  const avisoVazio = document.createElement("div");
  avisoVazio.innerText = "Escutando requisições e gravações na memória...";
  Object.assign(avisoVazio.style, { fontSize: "11px", color: "#6c7086", textAlign: "center", padding: "10px" });
  listaLogs.appendChild(avisoVazio);

  painel.append(header, barraFiltros, listaLogs);
  document.documentElement.appendChild(painel);
  function carregarHistorico() {
    try {
      const dados = getItemNativo.call(window.sessionStorage, SPY_STORAGE_KEY);
      return dados ? JSON.parse(dados) : [];
    } catch {
      return [];
    }
  }

  function salvarNoHistorico(item) {
    try {
      const lista = carregarHistorico();
      lista.unshift(item);
      if (lista.length > 50) lista.length = 50;
      setItemNativo.call(window.sessionStorage, SPY_STORAGE_KEY, JSON.stringify(lista));
    } catch {}
  }

  function renderizarCard(item) {
    if (avisoVazio.parentNode) avisoVazio.remove();

    const card = document.createElement("div");
    card.className = "spy-log-card";
    card.dataset.categoria = item.categoria;
    Object.assign(card.style, {
      backgroundColor: "#181825",
      border: "1px solid #313244",
      borderRadius: "6px",
      padding: "8px",
      fontSize: "11px",
      display: (filtroAtual === "TODOS" || filtroAtual === item.categoria) ? "flex" : "none",
      flexDirection: "column",
      gap: "4px",
      flexShrink: "0"
    });

    const corTag = item.categoria === "REDE" ? "#a6e3a1" : "#cba6f7";

    card.innerHTML = `
      <div style="display:flex;justify-content:space-between;color:${corTag};font-weight:bold;">
        <span>${item.tag}</span>
        <span style="color:#6c7086;font-size:10px;">${item.hora}</span>
      </div>
      <div style="color:#89b4fa;word-break:break-all;"><b>Alvo/Chave:</b> ${item.alvo}</div>
      <div style="color:#fab387;word-break:break-all;font-size:10px;"><b>Origem:</b> ${item.origem}</div>
      <pre style="margin:4px 0 0 0;background:#11111b;padding:6px;border-radius:4px;overflow-x:auto;color:#cdd6f4;font-size:10px;max-height:75px;">${item.valor}</pre>
    `;

    const btnCopiar = document.createElement("button");
    btnCopiar.innerText = "📋 Copiar Código";
    Object.assign(btnCopiar.style, {
      marginTop: "4px", backgroundColor: "#313244", color: "#cdd6f4", border: "none",
      borderRadius: "4px", padding: "5px", fontSize: "10px", cursor: "pointer", fontWeight: "bold"
    });

    btnCopiar.onclick = () => {
      navigator.clipboard.writeText(item.codigoCopia);
      btnCopiar.innerText = "✅ Copiado!";
      setTimeout(() => btnCopiar.innerText = "📋 Copiar Código", 1500);
    };

    card.appendChild(btnCopiar);
    return card;
  }

  const historicoSalvo = carregarHistorico();
  if (historicoSalvo.length > 0) {
    historicoSalvo.forEach(item => listaLogs.appendChild(renderizarCard(item)));
  }

  function obterOrigemChamada() {
    const stack = new Error().stack || "";
    const linhas = stack.split("\n").slice(2);
    const linhaAlvo = linhas.find(l => !l.includes("__hub.js") && !l.includes("__proxy-boot.js"));
    return linhaAlvo ? linhaAlvo.trim().replace(/^at\s+/, "") : "Script inline / anônimo";
  }

  function registrarEvento(categoria, tag, alvo, valor, origem, codigoCopia) {
    const alvoStr = String(alvo || "");

    if (
      alvoStr.includes("/__") ||
      alvoStr.startsWith("__proxy_") ||
      alvoStr.startsWith("__spy_") ||
      alvoStr.startsWith("_ui_prefs") ||
      alvoStr.includes("jsdelivr.net") ||
      alvoStr.includes("githubusercontent.com")
    ) {
      return;
    }

    const valorFormatado = typeof valor === "object" ? JSON.stringify(valor, null, 2) : String(valor || "(vazio)");
    const novoItem = {
      categoria,
      tag,
      alvo: alvoStr,
      valor: valorFormatado,
      origem,
      codigoCopia,
      hora: new Date().toLocaleTimeString()
    };

    salvarNoHistorico(novoItem);
    listaLogs.prepend(renderizarCard(novoItem));
  }
  if (!window.__spyRedeAtivo) {
    window.__spyRedeAtivo = true;

    const fetchOriginal = window.fetch;
    window.fetch = async function(...args) {
      const origem = obterOrigemChamada();
      const recurso = args[0];
      const opcoes = args[1] || {};
      const url = typeof recurso === "string" ? recurso : (recurso?.url || "");
      const metodo = (opcoes.method || (typeof recurso === "object" ? recurso.method : "GET") || "GET").toUpperCase();
      const body = opcoes.body || null;

      if (metodo !== "GET" || url.includes("/api") || url.includes("/users/")) {
        const snippet = `fetch(${JSON.stringify(url)}, {\n  method: "${metodo}",\n  headers: { "Content-Type": "application/json" },\n  body: ${JSON.stringify(body)}\n});`;
        registrarEvento("REDE", `[FETCH] ${metodo}`, url, body, origem, snippet);
      }
      return fetchOriginal.apply(this, args);
    };

    const openOrig = XMLHttpRequest.prototype.open;
    const sendOrig = XMLHttpRequest.prototype.send;

    XMLHttpRequest.prototype.open = function(metodo, url, ...resto) {
      this.__spyMetodo = (metodo || "GET").toUpperCase();
      this.__spyUrl = url;
      this.__spyOrigem = obterOrigemChamada();
      return openOrig.apply(this, [metodo, url, ...resto]);
    };

    XMLHttpRequest.prototype.send = function(body) {
      const metodo = this.__spyMetodo || "GET";
      const url = String(this.__spyUrl || "");
      if (metodo !== "GET" || url.includes("/api") || url.includes("/users/")) {
        const snippet = `fetch(${JSON.stringify(url)}, {\n  method: "${metodo}",\n  headers: { "Content-Type": "application/json" },\n  body: ${JSON.stringify(body)}\n});`;
        registrarEvento("REDE", `[XHR] ${metodo}`, url, body, this.__spyOrigem, snippet);
      }
      return sendOrig.apply(this, [body]);
    };
  }
  if (!window.__spyMemoriaAtivo) {
    window.__spyMemoriaAtivo = true;

    Storage.prototype.setItem = function(chave, valor) {
      const origem = obterOrigemChamada();
      const tipoStorage = (this === window.localStorage) ? "localStorage" : "sessionStorage";
      const snippet = `${tipoStorage}.setItem(${JSON.stringify(chave)}, ${JSON.stringify(valor)});`;
      registrarEvento("MEMORIA", `[${tipoStorage}] setItem`, chave, valor, origem, snippet);
      return setItemNativo.apply(this, [chave, valor]);
    };

    const cookieDesc = Object.getOwnPropertyDescriptor(Document.prototype, "cookie") ||
                       Object.getOwnPropertyDescriptor(HTMLDocument.prototype, "cookie");
    if (cookieDesc && cookieDesc.configurable) {
      Object.defineProperty(document, "cookie", {
        get: function() { return cookieDesc.get.call(this); },
        set: function(val) {
          const origem = obterOrigemChamada();
          const nomeCookie = String(val).split("=")[0];
          const snippet = `document.cookie = ${JSON.stringify(val)};`;
          registrarEvento("MEMORIA", "[COOKIE] write", nomeCookie, val, origem, snippet);
          return cookieDesc.set.call(this, val);
        }
      });
    }
  }

  btnLimpar.onclick = () => {
    removeItemNativo.call(window.sessionStorage, SPY_STORAGE_KEY);
    listaLogs.innerHTML = "";
    listaLogs.appendChild(avisoVazio);
  };

  let minimizado = false;
  btnMin.onpointerdown = (e) => e.stopPropagation();
  btnMin.onclick = () => {
    minimizado = !minimizado;
    painel.style.height = minimizado ? "auto" : "340px";
    listaLogs.style.display = minimizado ? "none" : "flex";
    barraFiltros.style.display = minimizado ? "none" : "flex";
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
  });

  header.addEventListener("pointermove", (e) => {
    if (!arrastando) return;
    painel.style.left = `${Math.max(0, Math.min(e.clientX - offsetX, window.innerWidth - painel.offsetWidth))}px`;
    painel.style.top = `${Math.max(0, Math.min(e.clientY - offsetY, window.innerHeight - painel.offsetHeight))}px`;
  });

  const parar = (e) => {
    if (!arrastando) return;
    arrastando = false;
    if (header.hasPointerCapture(e.pointerId)) header.releasePointerCapture(e.pointerId);
  };
  header.addEventListener("pointerup", parar);
  header.addEventListener("pointercancel", parar);
})();

