(() => {
  "use strict";
  const S = window.CPStore, U = window.CPUtils;
  const esc = U.escape;
  const categoryOptions = type => S.settings().categories[type].map(c => `<option value="${esc(c)}">${esc(c)}</option>`).join("");
  const tableEmpty = message => `<tr><td colspan="5" class="table-empty">${message}</td></tr>`;

  function openModal(title, body, onSubmit) {
    const old = document.getElementById("cp-modal");
    if (old) old.remove();
    const overlay = document.createElement("div");
    overlay.id = "cp-modal";
    overlay.className = "modal-backdrop-custom";
    overlay.innerHTML = `<section class="modal-card" role="dialog" aria-modal="true" aria-labelledby="cp-modal-title">
      <div class="modal-heading"><h2 id="cp-modal-title">${title}</h2><button type="button" class="icon-button" data-close-modal aria-label="Fechar"><i data-lucide="x"></i></button></div>
      <form id="cp-modal-form">${body}<div class="modal-actions"><button type="button" class="secondary-button" data-close-modal>Cancelar</button><button type="submit" class="primary-button">Guardar</button></div></form>
    </section>`;
    document.body.appendChild(overlay);
    if (window.lucide) window.lucide.createIcons();
    overlay.addEventListener("click", e => { if (e.target === overlay || e.target.closest("[data-close-modal]")) overlay.remove(); });
    overlay.querySelector("form").addEventListener("submit", e => {
      e.preventDefault();
      const data = Object.fromEntries(new FormData(e.currentTarget).entries());
      if (onSubmit(data) !== false) {
        overlay.remove();
        window.AppRouter.refresh();
      }
    });
  }

  function transactionForm(type, record = null) {
    const title = record ? "Editar movimento" : (type === "income" ? "Registar entrada" : "Registar saída");
    const categories = S.settings().categories[type];
    const categoryList = [...new Set([...(record?.category ? [record.category] : []), ...categories])];
    openModal(title, `
      <div class="form-grid">
        <label class="field full">Descrição<input name="description" required maxlength="90" value="${esc(record?.description || "")}" placeholder="Ex.: Serviço de tranças"></label>
        <label class="field">Valor (Kz)<input name="amount" type="number" min="1" step="1" required value="${record?.amount ?? ""}" placeholder="0"></label>
        <label class="field">Data<input name="date" type="date" required value="${esc(record?.date || U.today())}"></label>
        <label class="field full">Categoria<select name="category" required>${categoryList.map(c => `<option value="${esc(c)}">${esc(c)}</option>`).join("")}</select></label>
        <label class="field full">Notas (opcional)<textarea name="notes" rows="2" maxlength="300">${esc(record?.notes || "")}</textarea></label>
      </div>`, data => {
        const amount = Math.round(Number(data.amount));
        if (!Number.isSafeInteger(amount) || amount <= 0) { alert("Introduza um valor válido, maior que zero."); return false; }
        const payload = { type, amount, description: data.description.trim(), category: data.category, date: data.date, notes: data.notes.trim() };
        return record ? S.updateTransaction(record.id, payload) : S.addTransaction(payload);
      });
    if (record) {
      const select = document.querySelector("#cp-modal select[name=category]");
      if (select) select.value = record.category;
    }
  }

  function financeView() {
    const records = S.transactions();
    const query = (document.getElementById("finance-search")?.value || "").toLowerCase();
    const type = document.getElementById("finance-type")?.value || "all";
    const month = document.getElementById("finance-month")?.value || "";
    const filtered = records.filter(x =>
      (type === "all" || x.type === type) &&
      (!month || (x.date || "").startsWith(month)) &&
      (!query || `${x.description} ${x.category} ${x.notes || ""}`.toLowerCase().includes(query))
    );
    const sums = U.totals(records);
    return `<div class="page-heading"><div><div class="eyebrow">GESTÃO FINANCEIRA</div><h1>Finanças</h1><p>Registe e acompanhe todas as entradas e saídas do salão.</p></div></div>
      <div class="quick-actions"><button class="primary-button" data-action="new-income"><i data-lucide="plus"></i> Nova entrada</button><button class="secondary-button" data-action="new-expense"><i data-lucide="minus"></i> Nova saída</button></div>
      <div class="metrics-grid metrics-grid-three">
        <article class="metric-card"><div class="metric-top"><span>Saldo acumulado</span><span class="metric-icon"><i data-lucide="wallet"></i></span></div><div class="metric-value">${U.money(sums.balance)}</div></article>
        <article class="metric-card"><div class="metric-top"><span>Total de entradas</span><span class="metric-icon"><i data-lucide="trending-up"></i></span></div><div class="metric-value">${U.money(sums.income)}</div></article>
        <article class="metric-card"><div class="metric-top"><span>Total de saídas</span><span class="metric-icon"><i data-lucide="trending-down"></i></span></div><div class="metric-value">${U.money(sums.expense)}</div></article>
      </div>
      <section class="panel">
        <div class="panel-header"><div><h2>Histórico financeiro</h2><div class="panel-subtitle">${filtered.length} movimento(s)</div></div></div>
        <div class="filters-row"><input id="finance-search" class="control-input" placeholder="Pesquisar descrição ou categoria..." value="${esc(query)}"><select id="finance-type" class="control-input"><option value="all">Todas as operações</option><option value="income" ${type==="income"?"selected":""}>Entradas</option><option value="expense" ${type==="expense"?"selected":""}>Saídas</option></select><input id="finance-month" class="control-input" type="month" value="${esc(month)}"></div>
        <div class="table-wrap"><table class="data-table"><thead><tr><th>Movimento</th><th>Categoria</th><th>Data</th><th>Valor</th><th>Acções</th></tr></thead><tbody>
        ${filtered.length ? filtered.map(x => `<tr><td><div class="table-title">${esc(x.description)}</div><div class="table-subtitle">${x.type==="income"?"Entrada":"Saída"}</div></td><td>${esc(x.category)}</td><td>${U.date(x.date)}</td><td class="${x.type==="income"?"amount-positive":"amount-negative"}">${x.type==="income"?"+":"−"} ${U.money(x.amount)}</td><td><div class="row-actions"><button class="tiny-icon" data-edit-transaction="${x.id}" aria-label="Editar"><i data-lucide="pencil"></i></button><button class="tiny-icon danger" data-delete-transaction="${x.id}" aria-label="Eliminar"><i data-lucide="trash-2"></i></button></div></td></tr>`).join("") : tableEmpty("Não existem movimentos para apresentar.") }
        </tbody></table></div>
      </section>`;
  }

  function productForm(record = null) {
    openModal(record ? "Editar produto" : "Adicionar produto", `
      <div class="form-grid">
        <label class="field full">Nome do produto<input name="name" required maxlength="90" value="${esc(record?.name || "")}" placeholder="Ex.: Champô"></label>
        <label class="field">Categoria<input name="category" maxlength="60" value="${esc(record?.category || "")}" placeholder="Cuidados capilares"></label>
        <label class="field">Quantidade actual<input name="quantity" type="number" min="0" step="1" required value="${record?.quantity ?? 0}"></label>
        <label class="field">Stock mínimo<input name="minimumStock" type="number" min="0" step="1" required value="${record?.minimumStock ?? 3}"></label>
        <label class="field">Custo de compra (Kz)<input name="purchaseCost" type="number" min="0" step="1" value="${record?.purchaseCost ?? 0}"></label>
        <label class="field">Preço de venda (Kz)<input name="salePrice" type="number" min="0" step="1" value="${record?.salePrice ?? 0}"></label>
        <label class="field full">Descrição (opcional)<textarea name="description" rows="2">${esc(record?.description || "")}</textarea></label>
      </div>`, data => {
        const quantity = Number(data.quantity), minimumStock = Number(data.minimumStock);
        if (![quantity, minimumStock].every(Number.isSafeInteger) || quantity < 0 || minimumStock < 0) { alert("As quantidades devem ser números inteiros iguais ou superiores a zero."); return false; }
        const payload = { name: data.name.trim(), category: data.category.trim(), quantity, minimumStock, purchaseCost: Math.max(0, Math.round(Number(data.purchaseCost)||0)), salePrice: Math.max(0, Math.round(Number(data.salePrice)||0)), description: data.description.trim() };
        return record ? S.updateProduct(record.id, payload) : S.addProduct(payload);
      });
  }

  function stockView() {
    S.syncStockAlerts();
    const products = S.products();
    const query = (document.getElementById("stock-search")?.value || "").toLowerCase();
    const status = document.getElementById("stock-status")?.value || "all";
    const filtered = products.filter(p => {
      const quantity = Number(p.quantity), low = quantity > 0 && quantity <= Number(p.minimumStock), out = quantity === 0;
      return (!query || `${p.name} ${p.category}`.toLowerCase().includes(query)) &&
        (status === "all" || (status === "low" ? low : status === "out" ? out : !low && !out));
    });
    const lowCount = products.filter(p => Number(p.quantity) > 0 && Number(p.quantity) <= Number(p.minimumStock)).length;
    const outCount = products.filter(p => Number(p.quantity) === 0).length;
    return `<div class="page-heading"><div><div class="eyebrow">INVENTÁRIO</div><h1>Stock</h1><p>Controle os produtos e evite rupturas de stock.</p></div></div>
      <div class="quick-actions"><button class="primary-button" data-action="new-product"><i data-lucide="plus"></i> Adicionar produto</button></div>
      <div class="metrics-grid metrics-grid-four"><article class="metric-card"><div class="metric-top"><span>Produtos registados</span><span class="metric-icon"><i data-lucide="package"></i></span></div><div class="metric-value">${products.length}</div></article><article class="metric-card"><div class="metric-top"><span>Stock baixo</span><span class="metric-icon"><i data-lucide="alert-triangle"></i></span></div><div class="metric-value">${lowCount}</div></article><article class="metric-card"><div class="metric-top"><span>Esgotados</span><span class="metric-icon"><i data-lucide="alert-octagon"></i></span></div><div class="metric-value">${outCount}</div></article><article class="metric-card"><div class="metric-top"><span>Unidades em stock</span><span class="metric-icon"><i data-lucide="boxes"></i></span></div><div class="metric-value">${products.reduce((n,p)=>n+Number(p.quantity),0)}</div></article></div>
      <section class="panel"><div class="panel-header"><div><h2>Produtos</h2><div class="panel-subtitle">${filtered.length} produto(s)</div></div></div>
      <div class="filters-row"><input id="stock-search" class="control-input" placeholder="Pesquisar produto..." value="${esc(query)}"><select id="stock-status" class="control-input"><option value="all">Todos os estados</option><option value="low" ${status==="low"?"selected":""}>Stock baixo</option><option value="out" ${status==="out"?"selected":""}>Esgotados</option><option value="ok" ${status==="ok"?"selected":""}>Stock suficiente</option></select></div>
      <div class="table-wrap"><table class="data-table"><thead><tr><th>Produto</th><th>Quantidade</th><th>Stock mínimo</th><th>Custo</th><th>Estado</th><th>Acções</th></tr></thead><tbody>
      ${filtered.length ? filtered.map(p => { const out=Number(p.quantity)===0, low=!out && Number(p.quantity)<=Number(p.minimumStock); return `<tr><td><div class="table-title">${esc(p.name)}</div><div class="table-subtitle">${esc(p.category||"Sem categoria")}</div></td><td>${p.quantity}</td><td>${p.minimumStock}</td><td>${U.money(p.purchaseCost)}</td><td><span class="status-pill ${out?"status-out":low?"status-low":"status-ok"}">${out?"Esgotado":low?"Stock baixo":"Disponível"}</span></td><td><div class="row-actions"><button class="tiny-icon" data-edit-product="${p.id}" aria-label="Editar"><i data-lucide="pencil"></i></button><button class="tiny-icon danger" data-delete-product="${p.id}" aria-label="Eliminar"><i data-lucide="trash-2"></i></button></div></td></tr>`; }).join("") : tableEmpty("Ainda não existem produtos registados.")}
      </tbody></table></div></section>`;
  }

  let reportCharts = [];
  function reportsView() {
    const transactions = S.transactions();
    const month = U.today().slice(0,7);
    const selected = document.getElementById("report-month")?.value || month;
    const records = transactions.filter(x => (x.date||"").startsWith(selected));
    const sums = U.totals(records);
    const expenseMap = records.filter(x=>x.type==="expense").reduce((acc,x)=>{acc[x.category]=(acc[x.category]||0)+Number(x.amount);return acc;},{});
    const incomeMap = records.filter(x=>x.type==="income").reduce((acc,x)=>{acc[x.category]=(acc[x.category]||0)+Number(x.amount);return acc;},{});
    const days = [...new Set(records.map(x=>x.date))].sort();
    const incomeByDay = days.map(day => records.filter(x=>x.date===day && x.type==="income").reduce((n,x)=>n+Number(x.amount),0));
    const expenseByDay = days.map(day => records.filter(x=>x.date===day && x.type==="expense").reduce((n,x)=>n+Number(x.amount),0));
    return `<div class="page-heading"><div><div class="eyebrow">ANÁLISE DO NEGÓCIO</div><h1>Relatórios</h1><p>Visualize o desempenho financeiro e o estado do stock.</p></div></div>
      <section class="panel report-filter"><label class="field">Período de análise<input id="report-month" class="control-input" type="month" value="${esc(selected)}"></label></section>
      <div class="metrics-grid metrics-grid-three">
        <article class="metric-card"><div class="metric-top"><span>Entradas</span><span class="metric-icon"><i data-lucide="trending-up"></i></span></div><div class="metric-value">${U.money(sums.income)}</div></article>
        <article class="metric-card"><div class="metric-top"><span>Saídas</span><span class="metric-icon"><i data-lucide="trending-down"></i></span></div><div class="metric-value">${U.money(sums.expense)}</div></article>
        <article class="metric-card"><div class="metric-top"><span>Resultado líquido</span><span class="metric-icon"><i data-lucide="activity"></i></span></div><div class="metric-value">${U.money(sums.net)}</div></article>
      </div>
      <div class="dashboard-lower report-charts">
        <section class="panel"><div class="panel-header"><div><h2>Entradas vs. saídas</h2><div class="panel-subtitle">Evolução diária no período seleccionado</div></div></div>
          ${records.length ? `<div class="chart-container"><canvas id="report-trend-chart" aria-label="Gráfico de entradas e saídas por dia"></canvas></div>` : U.empty("Registe movimentos financeiros neste mês para visualizar o gráfico.")}</section>
        <section class="panel"><div class="panel-header"><div><h2>Distribuição financeira</h2><div class="panel-subtitle">Comparação entre entradas e saídas</div></div></div>
          ${sums.income+sums.expense ? `<div class="chart-container chart-doughnut"><canvas id="report-mix-chart" aria-label="Gráfico de distribuição de entradas e saídas"></canvas></div>` : U.empty("O gráfico será apresentado quando existirem entradas ou saídas.")}</section>
      </div>
      <div class="dashboard-lower report-charts">
        <section class="panel"><div class="panel-header"><div><h2>Entradas por categoria</h2></div></div>
          ${Object.keys(incomeMap).length ? `<div class="chart-container chart-category"><canvas id="report-income-chart"></canvas></div>` : U.empty("Sem entradas neste período.")}</section>
        <section class="panel"><div class="panel-header"><div><h2>Saídas por categoria</h2></div></div>
          ${Object.keys(expenseMap).length ? `<div class="chart-container chart-category"><canvas id="report-expense-chart"></canvas></div>` : U.empty("Sem saídas neste período.")}</section>
      </div>
      <section class="panel activity-panel"><div class="panel-header"><div><h2>Resumo de stock</h2></div></div><div class="stock-summary">
        <div class="stock-line"><span>Produtos registados</span><strong>${S.products().length}</strong></div>
        <div class="stock-line"><span>Unidades disponíveis</span><strong>${S.products().reduce((n,p)=>n+Number(p.quantity),0)}</strong></div>
        <div class="stock-line"><span>Produtos com stock baixo</span><strong>${S.products().filter(p=>Number(p.quantity)<=Number(p.minimumStock)).length}</strong></div>
      </div></section>`;
  }

  function drawReportCharts() {
    reportCharts.forEach(chart => chart.destroy());
    reportCharts = [];
    if (!window.Chart || window.AppRouter.current() !== "relatorios") return;
    const transactions = S.transactions();
    const month = document.getElementById("report-month")?.value || U.today().slice(0,7);
    const records = transactions.filter(x => (x.date||"").startsWith(month));
    const days = [...new Set(records.map(x=>x.date))].sort();
    const labels = days.map(day => day.slice(8,10));
    const incomeDaily = days.map(day => records.filter(x=>x.date===day && x.type==="income").reduce((n,x)=>n+Number(x.amount),0));
    const expenseDaily = days.map(day => records.filter(x=>x.date===day && x.type==="expense").reduce((n,x)=>n+Number(x.amount),0));
    const incomeCats = records.filter(x=>x.type==="income").reduce((a,x)=>{a[x.category]=(a[x.category]||0)+Number(x.amount);return a;},{});
    const expenseCats = records.filter(x=>x.type==="expense").reduce((a,x)=>{a[x.category]=(a[x.category]||0)+Number(x.amount);return a;},{});
    const textColor = getComputedStyle(document.documentElement).getPropertyValue("--text-muted").trim() || "#64736E";
    const gridColor = getComputedStyle(document.documentElement).getPropertyValue("--border").trim() || "#E1EAE5";
    const moneyTick = value => U.money(value);
    const make = (id, config) => {
      const canvas = document.getElementById(id);
      if (canvas) reportCharts.push(new Chart(canvas, config));
    };
    if (days.length) make("report-trend-chart", {
      type:"line",
      data:{labels,datasets:[
        {label:"Entradas",data:incomeDaily,borderColor:"#36C98A",backgroundColor:"rgba(54,201,138,.12)",fill:true,tension:.35},
        {label:"Saídas",data:expenseDaily,borderColor:"#315B8A",backgroundColor:"rgba(49,91,138,.08)",fill:true,tension:.35}
      ]},
      options:{responsive:true,maintainAspectRatio:false,plugins:{legend:{labels:{color:textColor,usePointStyle:true,boxWidth:7,font:{family:"Inter",size:10}}},tooltip:{callbacks:{label:ctx=>`${ctx.dataset.label}: ${moneyTick(ctx.parsed.y)}`}}},scales:{x:{ticks:{color:textColor},grid:{display:false}},y:{beginAtZero:true,ticks:{color:textColor,callback:v=>moneyTick(v)},grid:{color:gridColor}}}}
    });
    const totalIncome = records.filter(x=>x.type==="income").reduce((n,x)=>n+Number(x.amount),0);
    const totalExpense = records.filter(x=>x.type==="expense").reduce((n,x)=>n+Number(x.amount),0);
    if (totalIncome+totalExpense) make("report-mix-chart", {
      type:"doughnut",data:{labels:["Entradas","Saídas"],datasets:[{data:[totalIncome,totalExpense],backgroundColor:["#36C98A","#315B8A"],borderWidth:0}]},
      options:{responsive:true,maintainAspectRatio:false,cutout:"68%",plugins:{legend:{position:"bottom",labels:{color:textColor,usePointStyle:true,boxWidth:7,font:{family:"Inter",size:10}}},tooltip:{callbacks:{label:ctx=>`${ctx.label}: ${moneyTick(ctx.parsed)}`}}}}
    });
    const categoryChart = (id, map, color) => {
      const entries = Object.entries(map).sort((a,b)=>b[1]-a[1]);
      if (!entries.length) return;
      make(id,{type:"bar",data:{labels:entries.map(x=>x[0]),datasets:[{data:entries.map(x=>x[1]),backgroundColor:color,borderRadius:6,maxBarThickness:28}]},options:{indexAxis:"y",responsive:true,maintainAspectRatio:false,plugins:{legend:{display:false},tooltip:{callbacks:{label:ctx=>moneyTick(ctx.parsed.x)}}},scales:{x:{beginAtZero:true,ticks:{color:textColor,callback:v=>moneyTick(v)},grid:{color:gridColor}},y:{ticks:{color:textColor},grid:{display:false}}}}});
    };
    categoryChart("report-income-chart",incomeCats,"#36C98A");
    categoryChart("report-expense-chart",expenseCats,"#315B8A");
  }

  function notificationsView() {
    const alerts = S.syncStockAlerts().sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    const unread = alerts.filter(item => !item.read).length;
    return `<div class="page-heading"><div><div class="eyebrow">CENTRO DE ALERTAS</div><h1>Notificações</h1><p>Alertas sobre o estado do stock do salão.</p></div></div>
      <section class="panel notification-panel"><div class="panel-header"><div><h2>Alertas de stock</h2><div class="panel-subtitle">${unread} por ler · ${alerts.length} no total</div></div>${unread ? `<button type="button" class="secondary-button" data-mark-all-read>Marcar tudo como lido</button>` : ""}</div>
      ${alerts.length ? `<div class="notification-list">${alerts.map(item => `<article class="notification-row ${item.read ? "is-read" : ""} ${item.type === "out" ? "is-critical" : ""}"><span class="notification-symbol"><i data-lucide="${item.type === "out" ? "alert-octagon" : "alert-triangle"}"></i></span><div class="notification-copy"><strong>${esc(item.title)}</strong><p>${esc(item.message)}</p><small>${U.date((item.createdAt || "").slice(0,10))} · Quantidade actual: ${Number(item.quantity)}</small><div class="notification-actions"><button type="button" class="text-action" data-open-alert-product="${esc(item.productId)}" data-alert-id="${esc(item.id)}">Ver produto</button>${item.read ? `<span class="read-label">Lida</span>` : `<button type="button" class="text-action" data-mark-read="${esc(item.id)}">Marcar como lida</button>`}</div></div></article>`).join("")}</div>` : U.empty("Ainda não existem alertas de stock. Os alertas serão gerados quando um produto atingir o limite mínimo ou ficar esgotado.")}</section>`;
  }

  function settingsView() {
    const settings = S.settings();
    return `<div class="page-heading"><div><div class="eyebrow">PREFERÊNCIAS</div><h1>Definições</h1><p>Configure os dados e a experiência do seu salão.</p></div></div>
      <section class="panel settings-panel"><form id="settings-form"><h2>Dados do salão</h2><label class="field">Nome do salão<input name="salonName" required maxlength="70" value="${esc(settings.salonName)}"></label>
      <div class="settings-divider"></div><h2>Notificações</h2><p class="panel-subtitle">Consulte alertas internos de stock baixo e produtos esgotados.</p><a href="#notificacoes" data-route="notificacoes" class="secondary-button settings-link"><i data-lucide="bell"></i> Abrir centro de notificações</a>
      <div class="settings-divider"></div><h2>Categorias</h2><p class="panel-subtitle">Separe cada categoria por vírgulas. Os movimentos já registados mantêm as categorias originais.</p>
      <label class="field">Categorias de entradas<textarea name="incomeCategories" rows="3">${esc(settings.categories.income.join(", "))}</textarea></label>
      <label class="field">Categorias de saídas<textarea name="expenseCategories" rows="3">${esc(settings.categories.expense.join(", "))}</textarea></label>
      <div class="modal-actions"><button class="primary-button" type="submit">Guardar definições</button></div></form>
      <div class="settings-divider"></div><h2>Dados e backups</h2><p class="panel-subtitle">Exporte uma cópia dos seus dados ou restaure um ficheiro JSON do CONTROLE+.</p>
      <div class="backup-actions"><button class="secondary-button" type="button" data-backup-export><i data-lucide="download"></i> Exportar backup JSON</button><label class="secondary-button file-button"><i data-lucide="upload"></i> Importar backup JSON<input id="backup-import" type="file" accept="application/json,.json" hidden></label></div>
      <div class="settings-divider"></div><h2>Aparência</h2><p class="panel-subtitle">Altere entre os modos claro e escuro através do ícone no cabeçalho.</p>
      <div class="settings-divider"></div><h2>Conta e segurança</h2><p class="panel-subtitle">Esta versão funciona sem contas de utilizador e guarda os dados neste dispositivo. Autenticação e gestão de sessões ainda não estão disponíveis.</p>
      </section>`;
  }

  window.CPModules = {
    finance: financeView, stock: stockView, reports: reportsView, settings: settingsView, notifications: notificationsView,
    drawCharts: drawReportCharts, transactionForm, productForm, refresh: () => window.AppRouter.refresh()
  };

  document.addEventListener("click", e => {
    const action = e.target.closest("[data-action]")?.dataset.action;
    if (action === "new-income") transactionForm("income");
    if (action === "new-expense") transactionForm("expense");
    if (action === "new-product") productForm();
    if (e.target.closest("[data-backup-export]")) window.CPBackup.export();
    const markRead = e.target.closest("[data-mark-read]")?.dataset.markRead;
    if (markRead) { S.markNotificationRead(markRead); window.AppRouter.refresh(); }
    if (e.target.closest("[data-mark-all-read]")) { S.markAllNotificationsRead(); window.AppRouter.refresh(); }
    const alertProduct = e.target.closest("[data-open-alert-product]")?.dataset.openAlertProduct;
    if (alertProduct) {
      const alertId = e.target.closest("[data-open-alert-product]")?.dataset.alertId;
      if (alertId) S.markNotificationRead(alertId);
      const product = S.products().find(item => item.id === alertProduct);
      window.AppRouter.renderRoute("stock");
      if (product) productForm(product);
    }
    const editTx = e.target.closest("[data-edit-transaction]")?.dataset.editTransaction;
    if (editTx) { const item=S.transactions().find(x=>x.id===editTx); if(item) transactionForm(item.type,item); }
    const delTx = e.target.closest("[data-delete-transaction]")?.dataset.deleteTransaction;
    if (delTx && confirm("Eliminar este movimento? Esta acção não pode ser desfeita.")) { S.deleteTransaction(delTx); window.AppRouter.refresh(); }
    const editP = e.target.closest("[data-edit-product]")?.dataset.editProduct;
    if (editP) { const item=S.products().find(x=>x.id===editP); if(item) productForm(item); }
    const delP = e.target.closest("[data-delete-product]")?.dataset.deleteProduct;
    if (delP && confirm("Eliminar este produto? Esta acção não pode ser desfeita.")) { S.deleteProduct(delP); window.AppRouter.refresh(); }
  });

  document.addEventListener("change", async e => {
    if (e.target.id !== "backup-import" || !e.target.files?.[0]) return;
    try {
      const ok = await window.CPBackup.import(e.target.files[0]);
      if (ok) { alert("Backup importado com sucesso."); window.AppRouter.renderRoute("inicio"); }
    } catch (error) { alert(error.message || "Não foi possível importar o backup."); }
    e.target.value = "";
  });

  document.addEventListener("input", e => {
    if (["finance-search","finance-month","stock-search"].includes(e.target.id)) window.AppRouter.refresh();
  });
  document.addEventListener("change", e => {
    if (["finance-type","finance-month","stock-status","report-month"].includes(e.target.id)) window.AppRouter.refresh();
  });
  document.addEventListener("submit", e => {
    if (e.target.id !== "settings-form") return;
    e.preventDefault();
    const data = Object.fromEntries(new FormData(e.target).entries());
    const current = S.settings();
    const parseCategories = value => [...new Set(value.split(",").map(x=>x.trim()).filter(Boolean))];
    const income = parseCategories(data.incomeCategories);
    const expense = parseCategories(data.expenseCategories);
    if (!income.length || !expense.length) { alert("Cada tipo de operação precisa de pelo menos uma categoria."); return; }
    current.salonName = data.salonName.trim();
    current.categories = { income, expense };
    if (S.saveSettings(current)) { alert("Definições guardadas."); window.AppRouter.refresh(); }
  });
})();
