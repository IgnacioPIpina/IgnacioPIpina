/* ==========================================================================
   GRUPO MS HOLDING — DASHBOARD (lógica de renderização e drill-down)
   ==========================================================================
   Este arquivo NÃO deve conter números do grupo — todos os dados ficam em
   data.js (GROUP_DATA). Aqui só existe lógica de navegação e desenho dos
   gráficos/cards a partir desses dados.
   ========================================================================== */

(function () {
  "use strict";

  const COLORS = {
    bg: "#15161b",
    grid: "#2a2c35",
    text: "#eef0f4",
    textDim: "#9aa0ad",
    red: "#e31e24",
    green: "#2e9d5c",
    amber: "#d9a02b",
    neutral: "#3b3f4c",
    blue: "#3b82c4",
  };

  Chart.defaults.color = COLORS.textDim;
  Chart.defaults.borderColor = COLORS.grid;
  Chart.defaults.font.family = "Segoe UI, system-ui, sans-serif";

  // ------------------------------------------------------------------ utils
  function brl(v, compact) {
    if (v === null || v === undefined || isNaN(v)) return "—";
    if (compact) {
      const abs = Math.abs(v);
      const sign = v < 0 ? "-" : "";
      if (abs >= 1e6) return sign + "R$ " + (abs / 1e6).toLocaleString("pt-BR", { maximumFractionDigits: 1, minimumFractionDigits: 1 }) + " mi";
      if (abs >= 1e3) return sign + "R$ " + (abs / 1e3).toLocaleString("pt-BR", { maximumFractionDigits: 0 }) + " mil";
      return sign + "R$ " + abs.toLocaleString("pt-BR", { maximumFractionDigits: 0 });
    }
    return v.toLocaleString("pt-BR", { style: "currency", currency: "BRL", maximumFractionDigits: 0 });
  }
  function brlFull(v) {
    if (v === null || v === undefined || isNaN(v)) return "—";
    return v.toLocaleString("pt-BR", { style: "currency", currency: "BRL", minimumFractionDigits: 2 });
  }
  function pct(v, decimals) {
    if (v === null || v === undefined || isNaN(v)) return "—";
    decimals = decimals === undefined ? 1 : decimals;
    return v.toLocaleString("pt-BR", { minimumFractionDigits: decimals, maximumFractionDigits: decimals }) + "%";
  }
  function el(html) {
    const t = document.createElement("template");
    t.innerHTML = html.trim();
    return t.content.firstElementChild;
  }
  function deltaTag(curr, prev, higherIsBetter) {
    if (curr === null || prev === null || curr === undefined || prev === undefined || prev === 0) {
      return '<span class="delta flat">sem comparação</span>';
    }
    const diff = ((curr - prev) / Math.abs(prev)) * 100;
    const good = higherIsBetter === false ? diff < 0 : diff > 0;
    const cls = Math.abs(diff) < 0.05 ? "flat" : good ? "up" : "down";
    const arrow = diff > 0 ? "▲" : diff < 0 ? "▼" : "→";
    return `<span class="delta ${cls}">${arrow} ${Math.abs(diff).toFixed(1)}% vs. período anterior</span>`;
  }

  // ----------------------------------------------------------- chart store
  const chartInstances = {};
  function makeChart(canvasId, config) {
    if (chartInstances[canvasId]) chartInstances[canvasId].destroy();
    const ctx = document.getElementById(canvasId);
    if (!ctx) return null;
    const chart = new Chart(ctx, config);
    chartInstances[canvasId] = chart;
    return chart;
  }

  // ------------------------------------------------------- DRE normalizer
  // Converte os dados heterogêneos de cada empresa em um formato canônico
  // {ano, receitaBruta, receitaLiquida, lucroBruto, ebit, ebitLabel,
  //  lucroLiquido, ebitda, da, margemBruta, margemEbitda, margemLiquida}
  function normalizeYear(companyId, h) {
    let receitaBruta, receitaLiquida, lucroBruto, ebit, ebitLabel, lucroLiquido, ebitda, da;

    if (companyId === "trelicamp") {
      receitaBruta = h.receitaBruta_MM * 1e6;
      receitaLiquida = h.receitaLiquida_MM * 1e6;
      lucroBruto = h.lucroBruto_MM * 1e6;
      ebit = h.ebit_MM * 1e6;
      ebitLabel = "EBIT (Lucro Operacional)";
      lucroLiquido = null; // histórico não traz lucro líquido ano a ano
      ebitda = h.ebitda_MM * 1e6;
      da = h.da_MM * 1e6;
    } else if (companyId === "acosCampinas") {
      receitaBruta = h.receitaBruta;
      receitaLiquida = h.receitaLiquida;
      lucroBruto = h.lucroBruto;
      ebit = h.lucroOperacional;
      ebitLabel = "Lucro Operacional";
      lucroLiquido = h.lucroLiquido;
      ebitda = h.ebitda;
      da = h.da;
    } else if (companyId === "trelitubos") {
      receitaBruta = h.receitaBruta;
      receitaLiquida = h.receitaLiquida;
      lucroBruto = h.lucroBruto;
      ebit = h.ebit;
      ebitLabel = "EBIT";
      lucroLiquido = h.lucroLiquido;
      ebitda = h.ebitda;
      da = h.da;
    } else if (companyId === "treliacos") {
      receitaBruta = h.receitaBruta;
      receitaLiquida = h.receitaLiquida;
      lucroBruto = h.lucroBruto;
      ebit = h.ebit;
      ebitLabel = "EBIT";
      lucroLiquido = h.lucroLiquido;
      ebitda = h.ebitda;
      da = h.da;
    }

    const margemBruta = h.margemBruta !== undefined ? h.margemBruta : (receitaLiquida ? (lucroBruto / receitaLiquida) * 100 : null);
    const margemEbitda = h.margemEbitda !== undefined ? h.margemEbitda : (receitaLiquida && ebitda !== undefined ? (ebitda / receitaLiquida) * 100 : null);
    const margemLiquida = h.margemLiquida !== undefined ? h.margemLiquida : (receitaLiquida && lucroLiquido !== null ? (lucroLiquido / receitaLiquida) * 100 : null);

    return {
      ano: h.ano,
      receitaBruta, receitaLiquida, lucroBruto, ebit, ebitLabel,
      lucroLiquido, ebitda, da,
      margemBruta, margemEbitda, margemLiquida,
      parcial: !!h.parcial,
      destaque: !!h.destaque,
    };
  }

  function latestYear(companyId) {
    const c = GROUP_DATA.companies[companyId];
    if (!c.historico || !c.historico.length) return null;
    if (companyId === "tgsMetais") return null; // pré-operacional, sem DRE padrão (ver renderização específica)
    const h = c.historico[c.historico.length - 1];
    return normalizeYear(companyId, h);
  }

  // ------------------------------------------------------------ navigation
  let navStack = [{ view: "overview", params: {}, crumb: "Grupo MS Holding" }];

  function go(view, params, crumb) {
    navStack.push({ view, params, crumb });
    render();
    window.scrollTo({ top: 0, behavior: "smooth" });
  }
  function goRoot() {
    navStack = [{ view: "overview", params: {}, crumb: "Grupo MS Holding" }];
    render();
    window.scrollTo({ top: 0, behavior: "smooth" });
  }
  function goToIndex(i) {
    navStack = navStack.slice(0, i + 1);
    render();
    window.scrollTo({ top: 0, behavior: "smooth" });
  }
  window.__msNav = { go, goRoot, goToIndex };

  function renderBreadcrumb() {
    const wrap = document.getElementById("breadcrumb");
    wrap.innerHTML = "";
    navStack.forEach((entry, i) => {
      if (i > 0) wrap.appendChild(el(`<span class="sep">›</span>`));
      const isLast = i === navStack.length - 1;
      const crumb = el(`<span class="crumb ${isLast ? "current" : ""}">${entry.crumb}</span>`);
      crumb.addEventListener("click", () => goToIndex(i));
      wrap.appendChild(crumb);
    });
  }

  // -------------------------------------------------------------- accordion
  function wireAccordions(root) {
    root.querySelectorAll(".accordion-header").forEach((h) => {
      h.addEventListener("click", () => {
        h.parentElement.classList.toggle("open");
      });
    });
  }

  // ============================================================ OVERVIEW
  function renderOverview() {
    const order = GROUP_DATA.overviewOrder;
    const latest = order.map((id) => ({ id, c: GROUP_DATA.companies[id], y: latestYear(id) }));

    const totalReceita = latest.reduce((s, x) => s + (x.y ? x.y.receitaBruta : 0), 0);
    const comDados = latest.filter((x) => x.y).length;
    const melhorMargem = latest.filter((x) => x.y && x.y.margemEbitda !== null).sort((a, b) => b.y.margemEbitda - a.y.margemEbitda)[0];
    const piorMargem = latest.filter((x) => x.y && x.y.margemEbitda !== null).sort((a, b) => a.y.margemEbitda - b.y.margemEbitda)[0];

    const app = document.getElementById("app");
    app.innerHTML = "";

    const view = el(`<section class="view active" id="view-overview"></section>`);
    view.appendChild(el(`
      <div class="view-header">
        <div>
          <h2>Visão Geral do Grupo</h2>
          <p class="subtitle">Clique em qualquer gráfico, card de empresa ou nó do organograma para abrir o detalhamento (drill-down). Dados consolidados a partir dos balanços, DREs e relatórios internos carregados até o momento.</p>
        </div>
      </div>
    `));

    const kpiGrid = el(`<div class="kpi-grid"></div>`);
    kpiGrid.appendChild(el(`
      <div class="kpi-card" style="--accent:${COLORS.red}">
        <div class="label">Receita Bruta — soma do último exercício de cada empresa</div>
        <div class="value">${brl(totalReceita, true)}</div>
      </div>`));
    kpiGrid.appendChild(el(`
      <div class="kpi-card" style="--accent:${COLORS.blue}">
        <div class="label">Empresas com dados carregados</div>
        <div class="value">${comDados} de ${order.length}</div>
      </div>`));
    if (melhorMargem) {
      kpiGrid.appendChild(el(`
        <div class="kpi-card" style="--accent:${COLORS.green}">
          <div class="label">Melhor margem EBITDA (último ano)</div>
          <div class="value">${pct(melhorMargem.y.margemEbitda)}</div>
          <div class="delta flat">${melhorMargem.c.nome.split(" ")[0]} · ${melhorMargem.y.ano}</div>
        </div>`));
    }
    if (piorMargem) {
      kpiGrid.appendChild(el(`
        <div class="kpi-card" style="--accent:${COLORS.amber}">
          <div class="label">Margem EBITDA mais baixa (último ano)</div>
          <div class="value">${pct(piorMargem.y.margemEbitda)}</div>
          <div class="delta flat">${piorMargem.c.nome.split(" ")[0]} · ${piorMargem.y.ano}</div>
        </div>`));
    }
    view.appendChild(kpiGrid);

    const grid2 = el(`<div class="grid-2"></div>`);
    const chartCard = el(`
      <div class="card">
        <h3>Receita Bruta por Empresa</h3>
        <p class="card-sub">Último exercício disponível de cada empresa. Clique em uma barra para detalhar.</p>
        <div class="chart-wrap"><canvas id="chart-overview-bar"></canvas></div>
        <div class="hint"><span class="dot"></span> Clique na barra para abrir o histórico da empresa</div>
      </div>`);
    const doughnutCard = el(`
      <div class="card">
        <h3>Participação na Receita do Grupo</h3>
        <p class="card-sub">Mesma base de dados, em percentual.</p>
        <div class="chart-wrap short"><canvas id="chart-overview-doughnut"></canvas></div>
        <div class="hint"><span class="dot"></span> Clique na fatia para abrir o histórico da empresa</div>
      </div>`);
    grid2.appendChild(chartCard);
    grid2.appendChild(doughnutCard);
    view.appendChild(grid2);

    // company quick-access cards
    const companyCardsWrap = el(`
      <div class="card">
        <h3>Empresas do Grupo</h3>
        <p class="card-sub">Acesso rápido — clique em uma empresa para ver o detalhamento completo.</p>
        <div class="company-grid" id="company-cards"></div>
      </div>`);
    view.appendChild(companyCardsWrap);

    // org chart
    const orgCard = el(`
      <div class="card">
        <h3>Estrutura Societária (simplificada)</h3>
        <p class="card-sub">Fonte: Diagnóstico Patrimonial (set/2025). Percentuais a confirmar via certidões/contratos sociais.</p>
        <div class="scroll-x">
          <div class="org-chart" id="org-chart"></div>
        </div>
      </div>`);
    view.appendChild(orgCard);

    // general notes accordion
    const notesCard = el(`
      <div class="card">
        <h3>Pontos de Atenção do Grupo</h3>
        <p class="card-sub">Observações consolidadas — financeiras, societárias e patrimoniais/sucessórias.</p>
        <div id="notes-geral"></div>
      </div>`);
    view.appendChild(notesCard);

    app.appendChild(view);

    // ---- fill company cards
    const cardsHost = document.getElementById("company-cards");
    latest.forEach(({ id, c, y }) => {
      const card = el(`
        <div class="company-card" style="--accent:${c.cor}">
          <span class="tag ${y && y.margemEbitda !== null && y.margemEbitda < 0 ? "gray" : ""}">${y ? y.ano : "sem dados"}</span>
          <h4>${c.nome.split(" ").slice(0, 2).join(" ")}</h4>
          <p>${c.descricao ? c.descricao.slice(0, 70) + "…" : ""}</p>
          <div class="mini-stats">
            <div>Receita Bruta<b>${y ? brl(y.receitaBruta, true) : "—"}</b></div>
            <div>Margem EBITDA<b>${y && y.margemEbitda !== null ? pct(y.margemEbitda) : "—"}</b></div>
          </div>
        </div>`);
      card.addEventListener("click", () => go("company", { id }, c.nome.split(" ").slice(0, 2).join(" ")));
      cardsHost.appendChild(card);
    });

    // ---- overview bar chart
    makeChart("chart-overview-bar", {
      type: "bar",
      data: {
        labels: latest.map((x) => x.c.nome.split(" ").slice(0, 2).join(" ")),
        datasets: [{
          label: "Receita Bruta (último exercício)",
          data: latest.map((x) => (x.y ? x.y.receitaBruta : 0)),
          backgroundColor: latest.map((x) => x.c.cor),
          borderRadius: 6,
        }],
      },
      options: {
        responsive: true, maintainAspectRatio: false,
        plugins: {
          legend: { display: false },
          tooltip: { callbacks: { label: (ctx) => brlFull(ctx.raw) + ` (${latest[ctx.dataIndex].y ? latest[ctx.dataIndex].y.ano : "—"})` } },
        },
        scales: {
          y: { ticks: { callback: (v) => brl(v, true) }, grid: { color: COLORS.grid } },
          x: { grid: { display: false } },
        },
        onClick: (evt, items) => {
          if (!items.length) return;
          const idx = items[0].index;
          const { id, c } = latest[idx];
          go("company", { id }, c.nome.split(" ").slice(0, 2).join(" "));
        },
        onHover: (evt, items) => { evt.native.target.style.cursor = items.length ? "pointer" : "default"; },
      },
    });

    // ---- overview doughnut
    makeChart("chart-overview-doughnut", {
      type: "doughnut",
      data: {
        labels: latest.map((x) => x.c.nome.split(" ").slice(0, 2).join(" ")),
        datasets: [{
          data: latest.map((x) => (x.y ? x.y.receitaBruta : 0)),
          backgroundColor: latest.map((x) => x.c.cor),
          borderColor: COLORS.bg,
          borderWidth: 2,
        }],
      },
      options: {
        responsive: true, maintainAspectRatio: false,
        plugins: {
          legend: { position: "bottom", labels: { boxWidth: 10, font: { size: 11 } } },
          tooltip: { callbacks: { label: (ctx) => `${ctx.label}: ${brlFull(ctx.raw)}` } },
        },
        onClick: (evt, items) => {
          if (!items.length) return;
          const idx = items[0].index;
          const { id, c } = latest[idx];
          go("company", { id }, c.nome.split(" ").slice(0, 2).join(" "));
        },
        onHover: (evt, items) => { evt.native.target.style.cursor = items.length ? "pointer" : "default"; },
      },
    });

    // ---- org chart (simplified, clickable where it maps to a known company)
    const orgHost = document.getElementById("org-chart");
    const ES = GROUP_DATA.estruturaSocietaria;
    orgHost.innerHTML = `
      <div class="org-level">
        ${ES.socios.map((s) => `<div class="org-node"><b>${s.nome.split(" ")[0]}</b><small>${s.nome.includes("(") ? s.nome.split("(")[1].replace(")", "") : "sócio"}</small></div>`).join("")}
      </div>
      <div class="org-connector"></div>
      <div class="org-level">
        <div class="org-node"><b>${ES.holding.nome.split(" ").slice(0, 2).join(" ")}</b><small>${ES.holding.participacoes.map((p) => p.socio + " " + p.pct + "%").join(" · ")}</small></div>
        <div class="org-node"><b>Wealth Partners Steel</b><small>Túlio 100%</small></div>
      </div>
      <div class="org-connector"></div>
      <div class="org-level" id="org-companies"></div>
    `;
    const orgCompanies = orgHost.querySelector("#org-companies");
    const orgItems = [
      { label: "Trelicamp", pct: "3,54% (via MS Holding)", id: "trelicamp" },
      { label: "Treliaços / Aços Campinas", pct: "99% Moyses / 1% Elias", id: "treliacos" },
      { label: "TGS Metais", pct: "via estrutura MS Holding / Wealth Partners", id: "tgsMetais" },
      { label: "Trelitubos", pct: "via estrutura MS Holding / Wealth Partners", id: "trelitubos" },
      { label: "Plant & Properties", pct: "via estrutura MS Holding / Wealth Partners", id: null },
      { label: "Mauricio Lattaro / Parque Orquídeas", pct: "50% / 0,5% Moyses — bloqueado judicialmente", id: null },
    ];
    orgItems.forEach((o) => {
      const node = el(`<div class="org-node ${o.id ? "clickable" : ""}"><b>${o.label}</b><small>${o.pct}</small></div>`);
      if (o.id) {
        const targetId = o.id;
        const c = GROUP_DATA.companies[targetId];
        node.addEventListener("click", () => go("company", { id: targetId }, c.nome.split(" ").slice(0, 2).join(" ")));
      }
      orgCompanies.appendChild(node);
    });

    // ---- general notes
    const notesHost = document.getElementById("notes-geral");
    GROUP_DATA.notasGerais.forEach((group, i) => {
      const item = el(`
        <div class="accordion-item ${i === 0 ? "open" : ""}">
          <div class="accordion-header"><span>${group.categoria}</span><span class="chev">›</span></div>
          <div class="accordion-body"><ul>${group.itens.map((t) => `<li>${t}</li>`).join("")}</ul></div>
        </div>`);
      notesHost.appendChild(item);
    });
    wireAccordions(notesHost);
  }

  // ============================================================ COMPANY
  function renderCompany(id) {
    const c = GROUP_DATA.companies[id];
    const app = document.getElementById("app");
    app.innerHTML = "";
    const view = el(`<section class="view active"></section>`);

    const isTgs = id === "tgsMetais";
    const years = (c.historico || []).map((h) => (isTgs ? h : normalizeYear(id, h)));
    const last = years[years.length - 1];
    const prev = years.length > 1 ? years[years.length - 2] : null;

    view.appendChild(el(`
      <div class="view-header">
        <div>
          <span class="tag">${c.fundada ? "Fundada em " + c.fundada : "Empresa do grupo"}</span>
          <h2>${c.nome}</h2>
          <p class="subtitle">${c.descricao || ""}</p>
        </div>
        <button class="btn" id="btn-back-overview">← Voltar ao grupo</button>
      </div>
    `));

    if (!isTgs) {
      const kpiGrid = el(`<div class="kpi-grid"></div>`);
      kpiGrid.appendChild(el(`
        <div class="kpi-card" style="--accent:${c.cor}">
          <div class="label">Receita Bruta (${last.ano})</div>
          <div class="value">${brl(last.receitaBruta, true)}</div>
          ${prev ? deltaTag(last.receitaBruta, prev.receitaBruta) : ""}
        </div>`));
      kpiGrid.appendChild(el(`
        <div class="kpi-card" style="--accent:${COLORS.blue}">
          <div class="label">${last.ebitLabel} (${last.ano})</div>
          <div class="value">${brl(last.ebit, true)}</div>
          ${prev ? deltaTag(last.ebit, prev.ebit) : ""}
        </div>`));
      kpiGrid.appendChild(el(`
        <div class="kpi-card" style="--accent:${last.margemEbitda !== null && last.margemEbitda < 0 ? COLORS.red : COLORS.green}">
          <div class="label">Margem EBITDA (${last.ano})</div>
          <div class="value">${pct(last.margemEbitda)}</div>
          ${prev ? deltaTag(last.margemEbitda, prev.margemEbitda) : ""}
        </div>`));
      kpiGrid.appendChild(el(`
        <div class="kpi-card" style="--accent:${last.margemLiquida !== null && last.margemLiquida < 0 ? COLORS.red : COLORS.green}">
          <div class="label">Margem Líquida (${last.ano})</div>
          <div class="value">${last.margemLiquida !== null ? pct(last.margemLiquida) : "n/d no histórico"}</div>
          ${prev && last.margemLiquida !== null ? deltaTag(last.margemLiquida, prev.margemLiquida) : ""}
        </div>`));
      view.appendChild(kpiGrid);

      if (last.destaque) {
        view.appendChild(el(`<div class="banner">⚠ <span><b>Atenção (${last.ano}):</b> ver nota detalhada abaixo sobre dependência de créditos fiscais para o resultado positivo.</span></div>`));
      }

      const histCard = el(`
        <div class="card">
          <h3>Evolução Receita Bruta × Margem EBITDA</h3>
          <p class="card-sub">Clique em uma barra/ano para abrir o detalhamento completo do DRE daquele exercício (drill-down).</p>
          <div class="chart-wrap tall"><canvas id="chart-company-history"></canvas></div>
          <div class="hint"><span class="dot"></span> Clique em um ano para ver o detalhamento do DRE</div>
        </div>`);
      view.appendChild(histCard);

      // company info card
      if (c.info) {
        const infoItems = Object.entries(c.info).map(([k, v]) => {
          const labelMap = {
            empregados: "Empregados diretos", capacidadeTonAno: "Capacidade (ton/ano)", clientesAtivos: "Clientes ativos",
            areaCobertaM2: "Área coberta (m²)", areaTotalM2: "Área total (m²)", terrenoM2: "Terreno (m²)",
            construcaoM2: "Construção (m²)", startUp: "Start-up", previsaoEmpregos2023: "Previsão de empregos",
          };
          const val = typeof v === "number" ? v.toLocaleString("pt-BR") : v;
          return `<div>${labelMap[k] || k}<b>${val}</b></div>`;
        }).join("");
        view.appendChild(el(`
          <div class="card">
            <h3>Sobre a operação</h3>
            <div class="mini-stats" style="display:grid;grid-template-columns:repeat(auto-fit,minmax(140px,1fr));gap:14px;">${infoItems}</div>
          </div>`));
      }

      if (id === "trelicamp") {
        const balCard = el(`
          <div class="card">
            <h3>Balanço Patrimonial 2025</h3>
            <p class="card-sub">Liquidez, endividamento e composição patrimonial — clique para abrir o detalhamento.</p>
            <button class="btn primary" id="btn-open-balance">Abrir Balanço Patrimonial 2025 →</button>
          </div>`);
        view.appendChild(balCard);
      }

      const notesCard = el(`
        <div class="card">
          <h3>Notas e observações</h3>
          <ul class="notes-list">${(c.notas || []).map((n) => `<li>${n}</li>`).join("")}</ul>
        </div>`);
      view.appendChild(notesCard);
    } else {
      // TGS Metais — pré-operacional
      const h = c.historico[c.historico.length - 1];
      const kpiGrid = el(`<div class="kpi-grid"></div>`);
      kpiGrid.appendChild(el(`<div class="kpi-card" style="--accent:${c.cor}"><div class="label">Status (${h.ano})</div><div class="value">Pré-operacional</div></div>`));
      kpiGrid.appendChild(el(`<div class="kpi-card" style="--accent:${COLORS.red}"><div class="label">Resultado Líquido (${h.ano})</div><div class="value">${brl(h.lucroLiquido, true)}</div></div>`));
      kpiGrid.appendChild(el(`<div class="kpi-card" style="--accent:${COLORS.amber}"><div class="label">Start-up da planta</div><div class="value" style="font-size:18px">${c.info.startUp}</div></div>`));
      view.appendChild(kpiGrid);
      view.appendChild(el(`<div class="banner">⚠ <span>Empresa em fase de implantação — sem receita operacional em ${h.ano}. Os valores abaixo são 100% despesas administrativas/societárias.</span></div>`));

      const card = el(`
        <div class="card">
          <h3>Composição das Despesas (${h.ano})</h3>
          <p class="card-sub">Clique para ver detalhamento por exercício.</p>
          <div class="chart-wrap tall"><canvas id="chart-tgs-despesas"></canvas></div>
        </div>`);
      view.appendChild(card);

      if (c.info) {
        const infoItems = Object.entries(c.info).map(([k, v]) => {
          const labelMap = { terrenoM2: "Terreno (m²)", construcaoM2: "Construção (m²)", capacidadeTonAno: "Capacidade (ton/ano)", startUp: "Start-up", previsaoEmpregos2023: "Previsão de empregos" };
          const val = typeof v === "number" ? v.toLocaleString("pt-BR") : v;
          return `<div>${labelMap[k] || k}<b>${val}</b></div>`;
        }).join("");
        view.appendChild(el(`<div class="card"><h3>Sobre o investimento</h3><div class="mini-stats" style="display:grid;grid-template-columns:repeat(auto-fit,minmax(140px,1fr));gap:14px;">${infoItems}</div></div>`));
      }

      view.appendChild(el(`<div class="card"><h3>Notas e observações</h3><ul class="notes-list">${(c.notas || []).map((n) => `<li>${n}</li>`).join("")}</ul></div>`));
    }

    app.appendChild(view);
    document.getElementById("btn-back-overview").addEventListener("click", goRoot);

    if (!isTgs) {
      makeChart("chart-company-history", {
        data: {
          labels: years.map((y) => String(y.ano) + (y.parcial ? " (parcial)" : "")),
          datasets: [
            {
              type: "bar",
              label: "Receita Bruta",
              data: years.map((y) => y.receitaBruta),
              backgroundColor: c.cor,
              borderRadius: 5,
              yAxisID: "y",
              order: 2,
            },
            {
              type: "line",
              label: "Margem EBITDA (%)",
              data: years.map((y) => y.margemEbitda),
              borderColor: COLORS.amber,
              backgroundColor: COLORS.amber,
              tension: 0.3,
              yAxisID: "y1",
              order: 1,
              pointRadius: 4,
              pointHoverRadius: 7,
            },
          ],
        },
        options: {
          responsive: true, maintainAspectRatio: false,
          plugins: {
            legend: { position: "top", labels: { boxWidth: 10, font: { size: 11 } } },
            tooltip: {
              callbacks: {
                label: (ctx) => ctx.dataset.yAxisID === "y1" ? `Margem EBITDA: ${pct(ctx.raw)}` : `Receita Bruta: ${brlFull(ctx.raw)}`,
              },
            },
          },
          scales: {
            y: { position: "left", ticks: { callback: (v) => brl(v, true) }, grid: { color: COLORS.grid } },
            y1: { position: "right", ticks: { callback: (v) => v + "%" }, grid: { display: false } },
            x: { grid: { display: false } },
          },
          onClick: (evt, items) => {
            if (!items.length) return;
            const idx = items[0].index;
            const y = years[idx];
            go("year", { company: id, ano: y.ano }, `DRE ${y.ano}`);
          },
          onHover: (evt, items) => { evt.native.target.style.cursor = items.length ? "pointer" : "default"; },
        },
      });

      if (id === "trelicamp") {
        document.getElementById("btn-open-balance").addEventListener("click", () => go("balance", { id: "trelicamp" }, "Balanço Patrimonial 2025"));
      }
    } else {
      const det = c.historico[c.historico.length - 1].despesasDetalhe;
      const labels = Object.keys(det);
      const data = Object.values(det);
      makeChart("chart-tgs-despesas", {
        type: "bar",
        data: {
          labels,
          datasets: [{ label: "Despesas (R$)", data, backgroundColor: COLORS.neutral, borderRadius: 5 }],
        },
        options: {
          indexAxis: "y",
          responsive: true, maintainAspectRatio: false,
          plugins: { legend: { display: false }, tooltip: { callbacks: { label: (ctx) => brlFull(ctx.raw) } } },
          scales: { x: { ticks: { callback: (v) => brl(v, true) }, grid: { color: COLORS.grid } }, y: { grid: { display: false } } },
        },
      });
    }
  }

  // =============================================================== YEAR (DRE detail / waterfall)
  function renderYear(companyId, ano) {
    const c = GROUP_DATA.companies[companyId];
    const h = c.historico.find((x) => x.ano === ano);
    const dre = normalizeYear(companyId, h);

    const app = document.getElementById("app");
    app.innerHTML = "";
    const view = el(`<section class="view active"></section>`);

    view.appendChild(el(`
      <div class="view-header">
        <div>
          <span class="tag ${dre.parcial ? "amber" : ""}">${dre.parcial ? "Período parcial" : "Exercício fechado"}</span>
          <h2>${c.nome.split(" ").slice(0, 2).join(" ")} — DRE ${ano}</h2>
          <p class="subtitle">Demonstração do Resultado detalhada, da Receita Bruta ao Lucro Líquido.</p>
        </div>
        <button class="btn" id="btn-back-company">← Voltar para ${c.nome.split(" ").slice(0, 2).join(" ")}</button>
      </div>
    `));

    const kpiGrid = el(`<div class="kpi-grid"></div>`);
    kpiGrid.appendChild(el(`<div class="kpi-card" style="--accent:${c.cor}"><div class="label">Receita Bruta</div><div class="value">${brl(dre.receitaBruta, true)}</div></div>`));
    kpiGrid.appendChild(el(`<div class="kpi-card" style="--accent:${COLORS.blue}"><div class="label">Margem Bruta</div><div class="value">${pct(dre.margemBruta)}</div></div>`));
    kpiGrid.appendChild(el(`<div class="kpi-card" style="--accent:${dre.margemEbitda < 0 ? COLORS.red : COLORS.green}"><div class="label">Margem EBITDA</div><div class="value">${pct(dre.margemEbitda)}</div></div>`));
    kpiGrid.appendChild(el(`<div class="kpi-card" style="--accent:${dre.margemLiquida !== null && dre.margemLiquida < 0 ? COLORS.red : COLORS.green}"><div class="label">Margem Líquida</div><div class="value">${dre.margemLiquida !== null ? pct(dre.margemLiquida) : "n/d"}</div></div>`));
    view.appendChild(kpiGrid);

    if (companyId === "trelitubos" && ano === 2025) {
      view.appendChild(el(`<div class="banner">⚠ <span><b>Dependência de crédito fiscal:</b> o EBIT operacional foi negativo (${brl(dre.ebit, true)}). O resultado líquido só foi positivo (${brl(dre.lucroLiquido, true)}) por causa do Crédito Presumido de ICMS de R$ 6,92 milhões.</span></div>`));
    }
    if (companyId === "treliacos" && ano === 2023) {
      view.appendChild(el(`<div class="banner">⚠ <span>Exercício de 2023 corresponde a um período parcial (empresa em ramp-up). Compare com cautela em relação a 2024 (ano cheio).</span></div>`));
    }

    const waterfallCard = el(`
      <div class="card">
        <h3>Cascata do Resultado (Receita Bruta → Lucro Líquido)</h3>
        <p class="card-sub">Barras cinzas = subtotais. Barras verdes/vermelhas = variações (deduções, custos, despesas e ajustes).</p>
        <div class="chart-wrap tall"><canvas id="chart-waterfall"></canvas></div>
        <div class="legend-row">
          <div class="legend-pill"><span class="sw" style="background:${COLORS.neutral}"></span>Subtotal</div>
          <div class="legend-pill"><span class="sw" style="background:${COLORS.green}"></span>Variação positiva</div>
          <div class="legend-pill"><span class="sw" style="background:${COLORS.red}"></span>Variação negativa</div>
        </div>
      </div>`);
    view.appendChild(waterfallCard);

    if (!dre.parcial) {
      // KPI comparativo entre anos (mini line dentro do mesmo company) opcional: tabela rápida
    }

    view.appendChild(el(`
      <div class="card">
        <h3>Notas deste exercício</h3>
        <ul class="notes-list">
          ${companyId === "trelitubos" && ano === 2025 ? `<li>Crédito Presumido de ICMS de ${brlFull(6921241.06)} foi essencial para o resultado positivo — sem ele, o prejuízo teria sido superior a R$ 2,7 milhões.</li>` : ""}
          ${dre.lucroLiquido === null ? `<li>O histórico desta empresa não trouxe o Lucro Líquido por ano (apenas até o EBIT/EBITDA) — para o resultado do exercício mais recente, ver o Balanço Patrimonial, quando disponível.</li>` : ""}
          ${dre.parcial ? `<li>Este exercício é um período parcial — números não são diretamente comparáveis a um ano cheio.</li>` : ""}
          <li>Valores extraídos diretamente do DRE/EBITDA fornecido pela contabilidade do grupo.</li>
        </ul>
      </div>`));

    app.appendChild(view);
    document.getElementById("btn-back-company").addEventListener("click", () => go("company", { id: companyId }, c.nome.split(" ").slice(0, 2).join(" ")));

    // build waterfall stages
    const stages = [];
    stages.push({ label: "Receita Bruta", type: "total", value: dre.receitaBruta });
    stages.push({ label: "Deduções", type: "delta", value: dre.receitaLiquida - dre.receitaBruta });
    stages.push({ label: "Receita Líquida", type: "total", value: dre.receitaLiquida });
    stages.push({ label: "CPV / Custos", type: "delta", value: dre.lucroBruto - dre.receitaLiquida });
    stages.push({ label: "Lucro Bruto", type: "total", value: dre.lucroBruto });
    stages.push({ label: "Despesas Operacionais", type: "delta", value: dre.ebit - dre.lucroBruto });
    stages.push({ label: dre.ebitLabel, type: "total", value: dre.ebit });
    if (dre.lucroLiquido !== null) {
      stages.push({ label: "Ajustes não operac. / financeiros / impostos", type: "delta", value: dre.lucroLiquido - dre.ebit });
      stages.push({ label: "Lucro Líquido", type: "total", value: dre.lucroLiquido, final: true });
    }

    let running = 0;
    const data = [];
    const colors = [];
    stages.forEach((s) => {
      if (s.type === "total") {
        data.push([0, s.value]);
        colors.push(s.final ? (s.value >= 0 ? COLORS.green : COLORS.red) : COLORS.neutral);
        running = s.value;
      } else {
        const from = running;
        const to = running + s.value;
        data.push([from, to]);
        colors.push(s.value >= 0 ? COLORS.green : COLORS.red);
        running = to;
      }
    });

    makeChart("chart-waterfall", {
      type: "bar",
      data: {
        labels: stages.map((s) => s.label),
        datasets: [{ data, backgroundColor: colors, borderRadius: 4 }],
      },
      options: {
        responsive: true, maintainAspectRatio: false,
        plugins: {
          legend: { display: false },
          tooltip: {
            callbacks: {
              title: (ctx) => stages[ctx[0].dataIndex].label,
              label: (ctx) => {
                const s = stages[ctx.dataIndex];
                return s.type === "total" ? `Total: ${brlFull(s.value)}` : `Variação: ${s.value >= 0 ? "+" : ""}${brlFull(s.value)}`;
              },
            },
          },
        },
        scales: {
          y: { ticks: { callback: (v) => brl(v, true) }, grid: { color: COLORS.grid } },
          x: { grid: { display: false }, ticks: { autoSkip: false, maxRotation: 38, minRotation: 28, font: { size: 10.5 } } },
        },
      },
    });
  }

  // =============================================================== BALANCE
  function renderBalance(companyId) {
    const c = GROUP_DATA.companies[companyId];
    const b = c.balanco;
    const app = document.getElementById("app");
    app.innerHTML = "";
    const view = el(`<section class="view active"></section>`);

    view.appendChild(el(`
      <div class="view-header">
        <div>
          <span class="tag">Exercício ${b.ano}</span>
          <h2>${c.nome.split(" ").slice(0, 2).join(" ")} — Balanço Patrimonial</h2>
          <p class="subtitle">Comparação entre saldo inicial e final do exercício. Clique nas barras de Ativo/Passivo Circulante para abrir a composição por conta.</p>
        </div>
        <button class="btn" id="btn-back-company">← Voltar para ${c.nome.split(" ").slice(0, 2).join(" ")}</button>
      </div>
    `));

    const ind = b.indicadores;
    const kpiGrid = el(`<div class="kpi-grid"></div>`);
    kpiGrid.appendChild(el(`<div class="kpi-card" style="--accent:${c.cor}"><div class="label">Ativo Total (final)</div><div class="value">${brl(b.saldoFinal.ativoTotal, true)}</div>${deltaTag(b.saldoFinal.ativoTotal, b.saldoInicial.ativoTotal)}</div>`));
    kpiGrid.appendChild(el(`<div class="kpi-card" style="--accent:${ind.liquidezCorrenteFinal < ind.liquidezCorrenteInicial ? COLORS.red : COLORS.green}"><div class="label">Liquidez Corrente</div><div class="value">${ind.liquidezCorrenteFinal.toFixed(2)}</div><div class="delta ${ind.liquidezCorrenteFinal < ind.liquidezCorrenteInicial ? "down" : "up"}">era ${ind.liquidezCorrenteInicial.toFixed(2)} no início do ano</div></div>`));
    kpiGrid.appendChild(el(`<div class="kpi-card" style="--accent:${ind.endividamentoGeralFinal > ind.endividamentoGeralInicial ? COLORS.red : COLORS.green}"><div class="label">Endividamento Geral</div><div class="value">${pct(ind.endividamentoGeralFinal)}</div><div class="delta ${ind.endividamentoGeralFinal > ind.endividamentoGeralInicial ? "down" : "up"}">era ${pct(ind.endividamentoGeralInicial)} no início do ano</div></div>`));
    kpiGrid.appendChild(el(`<div class="kpi-card" style="--accent:${COLORS.blue}"><div class="label">Patrimônio Líquido (final)</div><div class="value">${brl(b.saldoFinal.patrimonioLiquido, true)}</div>${deltaTag(b.saldoFinal.patrimonioLiquido, b.saldoInicial.patrimonioLiquido)}</div>`));
    view.appendChild(kpiGrid);

    const grid2 = el(`<div class="grid-2"></div>`);
    grid2.appendChild(el(`
      <div class="card">
        <h3>Estrutura Patrimonial — Início × Fim do Exercício</h3>
        <p class="card-sub">Clique em "Ativo Circulante" ou "Passivo Circulante" para abrir a composição por conta.</p>
        <div class="chart-wrap tall"><canvas id="chart-balance-bars"></canvas></div>
        <div class="hint"><span class="dot"></span> Clique para detalhar a composição das contas</div>
      </div>`));
    grid2.appendChild(el(`
      <div class="card">
        <h3>Indicadores de Liquidez e Endividamento</h3>
        <p class="card-sub">Início × Fim do exercício 2025.</p>
        <div class="chart-wrap tall"><canvas id="chart-balance-indicators"></canvas></div>
      </div>`));
    view.appendChild(grid2);

    view.appendChild(el(`<div class="card"><h3>Notas e observações</h3><ul class="notes-list">${(c.notas || []).map((n) => `<li>${n}</li>`).join("")}</ul></div>`));

    app.appendChild(view);
    document.getElementById("btn-back-company").addEventListener("click", () => go("company", { id: companyId }, c.nome.split(" ").slice(0, 2).join(" ")));

    const cats = [
      { key: "ativoCirculante", label: "Ativo Circulante", drill: "ativo" },
      { key: "ativoNaoCirculante", label: "Ativo Não Circulante", drill: null },
      { key: "passivoCirculante", label: "Passivo Circulante", drill: "passivo" },
      { key: "passivoNaoCirculante", label: "Passivo Não Circulante", drill: null },
      { key: "patrimonioLiquido", label: "Patrimônio Líquido", drill: null },
    ];

    makeChart("chart-balance-bars", {
      type: "bar",
      data: {
        labels: cats.map((x) => x.label),
        datasets: [
          { label: "Saldo Inicial", data: cats.map((x) => b.saldoInicial[x.key]), backgroundColor: "#5a5e6e", borderRadius: 5 },
          { label: "Saldo Final", data: cats.map((x) => b.saldoFinal[x.key]), backgroundColor: c.cor, borderRadius: 5 },
        ],
      },
      options: {
        responsive: true, maintainAspectRatio: false,
        plugins: {
          legend: { position: "top", labels: { boxWidth: 10, font: { size: 11 } } },
          tooltip: { callbacks: { label: (ctx) => `${ctx.dataset.label}: ${brlFull(ctx.raw)}` } },
        },
        scales: {
          y: { ticks: { callback: (v) => brl(v, true) }, grid: { color: COLORS.grid } },
          x: { grid: { display: false } },
        },
        onClick: (evt, items) => {
          if (!items.length) return;
          const idx = items[0].index;
          const cat = cats[idx];
          if (cat.drill) go("balance-breakdown", { id: companyId, side: cat.drill }, cat.label);
        },
        onHover: (evt, items) => {
          const idx = items[0] ? items[0].index : -1;
          evt.native.target.style.cursor = idx >= 0 && cats[idx].drill ? "pointer" : "default";
        },
      },
    });

    makeChart("chart-balance-indicators", {
      type: "bar",
      data: {
        labels: ["Liquidez Corrente", "Liquidez Seca (final)", "Liquidez Imediata (final)"],
        datasets: [
          { label: "Início do exercício", data: [ind.liquidezCorrenteInicial, null, null], backgroundColor: "#5a5e6e", borderRadius: 5 },
          { label: "Final do exercício", data: [ind.liquidezCorrenteFinal, ind.liquidezSecaFinal, ind.liquidezImediataFinal], backgroundColor: c.cor, borderRadius: 5 },
        ],
      },
      options: {
        indexAxis: "y",
        responsive: true, maintainAspectRatio: false,
        plugins: { legend: { position: "top", labels: { boxWidth: 10, font: { size: 11 } } } },
        scales: { x: { grid: { color: COLORS.grid } }, y: { grid: { display: false } } },
      },
    });
  }

  function renderBalanceBreakdown(companyId, side) {
    const c = GROUP_DATA.companies[companyId];
    const b = c.balanco;
    const app = document.getElementById("app");
    app.innerHTML = "";
    const view = el(`<section class="view active"></section>`);

    const isAtivo = side === "ativo";
    const fields = isAtivo
      ? [
          { key: "disponibilidades", label: "Disponibilidades" },
          { key: "clientes", label: "Clientes" },
          { key: "estoques", label: "Estoques" },
          { key: "outrosAtivoCirc", label: "Outros (adiantamentos, tributos a recuperar etc.)" },
        ]
      : [
          { key: "fornecedores", label: "Fornecedores" },
          { key: "obrigacoesTrabalhistas", label: "Obrigações Trabalhistas" },
          { key: "obrigacoesTributarias", label: "Obrigações Tributárias" },
          { key: "outrasObrigacoesCirc", label: "Outras Obrigações" },
        ];

    view.appendChild(el(`
      <div class="view-header">
        <div>
          <span class="tag">Exercício ${b.ano}</span>
          <h2>${c.nome.split(" ").slice(0, 2).join(" ")} — Composição: ${isAtivo ? "Ativo Circulante" : "Passivo Circulante"}</h2>
          <p class="subtitle">Detalhamento por conta — saldo final do exercício, com comparação ao saldo inicial.</p>
        </div>
        <button class="btn" id="btn-back-balance">← Voltar ao Balanço</button>
      </div>
    `));

    const grid2 = el(`<div class="grid-2"></div>`);
    grid2.appendChild(el(`
      <div class="card">
        <h3>Composição — Saldo Final</h3>
        <div class="chart-wrap"><canvas id="chart-breakdown-doughnut"></canvas></div>
      </div>`));

    const rows = fields.map((f) => {
      const ini = b.saldoInicial[f.key] || 0;
      const fim = b.saldoFinal[f.key] || 0;
      const variacao = ini !== 0 ? (((fim - ini) / ini) * 100).toFixed(1) + "%" : "—";
      return `<tr><td>${f.label}</td><td>${brlFull(ini)}</td><td>${brlFull(fim)}</td><td>${variacao}</td></tr>`;
    }).join("");
    grid2.appendChild(el(`
      <div class="card">
        <h3>Tabela comparativa</h3>
        <div class="scroll-x">
          <table style="width:100%; border-collapse:collapse; font-size:13px;">
            <thead><tr style="text-align:left; color:var(--text-dim); font-size:11.5px; text-transform:uppercase;">
              <th style="padding:6px 8px;">Conta</th><th style="padding:6px 8px;">Saldo Inicial</th><th style="padding:6px 8px;">Saldo Final</th><th style="padding:6px 8px;">Variação</th>
            </tr></thead>
            <tbody>${rows}</tbody>
          </table>
        </div>
      </div>`));
    view.appendChild(grid2);

    app.appendChild(view);
    document.getElementById("btn-back-balance").addEventListener("click", () => go("balance", { id: companyId }, "Balanço Patrimonial 2025"));

    makeChart("chart-breakdown-doughnut", {
      type: "doughnut",
      data: {
        labels: fields.map((f) => f.label),
        datasets: [{ data: fields.map((f) => b.saldoFinal[f.key] || 0), backgroundColor: [COLORS.red, COLORS.blue, COLORS.amber, COLORS.neutral], borderColor: COLORS.bg, borderWidth: 2 }],
      },
      options: {
        responsive: true, maintainAspectRatio: false,
        plugins: { legend: { position: "bottom", labels: { boxWidth: 10, font: { size: 11 } } }, tooltip: { callbacks: { label: (ctx) => `${ctx.label}: ${brlFull(ctx.raw)}` } } },
      },
    });
  }

  // =================================================================== MAIN
  function render() {
    renderBreadcrumb();
    const top = navStack[navStack.length - 1];
    if (top.view === "overview") renderOverview();
    else if (top.view === "company") renderCompany(top.params.id);
    else if (top.view === "year") renderYear(top.params.company, top.params.ano);
    else if (top.view === "balance") renderBalance(top.params.id);
    else if (top.view === "balance-breakdown") renderBalanceBreakdown(top.params.id, top.params.side);
  }

  document.addEventListener("DOMContentLoaded", () => {
    document.getElementById("footer-date").textContent = GROUP_DATA.meta.atualizadoEm;
    render();
  });
})();
