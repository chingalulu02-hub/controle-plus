(() => {
  const { money, today, totals, date, escape } = window.CPUtils;
  window.DashboardView = {
    render() {
      const transactions = window.CPStore.transactions();
      const products = window.CPStore.products();
      const month = today().slice(0, 7);
      const monthRecords = transactions.filter(x => (x.date || "").slice(0, 7) === month);
      const sums = totals(monthRecords);
      const allSums = totals(transactions);
      const lowStock = products.filter(p => Number(p.quantity) <= Number(p.minimumStock)).length;
      const recent = transactions.slice(0, 5);
      const settings = window.CPStore.settings();
      return `
        <div class="page-heading">
          <div><div class="eyebrow">VISÃO GERAL</div><h1>Bom dia. 👋</h1><p>Tenha uma visão clara do dinheiro e da actividade do seu salão.</p></div>
          <div class="salon-chip"><i data-lucide="store"></i><span>${escape(settings.salonName)}</span></div>
        </div>
        <div class="quick-actions" aria-label="Acções rápidas">
          <button class="primary-button" data-action="new-income"><i data-lucide="plus"></i> Registar entrada</button>
          <button class="secondary-button" data-action="new-expense"><i data-lucide="minus"></i> Registar saída</button>
          <button class="secondary-button" data-action="new-product"><i data-lucide="package-plus"></i> Adicionar produto</button>
        </div>
        <section class="metrics-grid" aria-label="Resumo financeiro">
          <article class="metric-card"><div class="metric-top"><span>Saldo disponível</span><span class="metric-icon"><i data-lucide="wallet"></i></span></div><div class="metric-value">${money(allSums.balance)}</div><div class="metric-foot">Saldo acumulado</div></article>
          <article class="metric-card"><div class="metric-top"><span>Entradas</span><span class="metric-icon"><i data-lucide="trending-up"></i></span></div><div class="metric-value">${money(sums.income)}</div><div class="metric-foot">Este mês</div></article>
          <article class="metric-card"><div class="metric-top"><span>Saídas</span><span class="metric-icon"><i data-lucide="trending-down"></i></span></div><div class="metric-value">${money(sums.expense)}</div><div class="metric-foot">Este mês</div></article>
          <article class="metric-card"><div class="metric-top"><span>Resultado líquido</span><span class="metric-icon"><i data-lucide="activity"></i></span></div><div class="metric-value">${money(sums.net)}</div><div class="metric-foot">Este mês</div></article>
        </section>
        <section class="dashboard-lower">
          <article class="panel">
            <div class="panel-header"><div><h2>Movimento financeiro</h2><div class="panel-subtitle">Resumo deste mês</div></div></div>
            ${monthRecords.length ? `<div class="summary-bars">
              <div class="summary-bar-row"><span>Entradas</span><div class="summary-track"><i style="width:${sums.income+sums.expense ? Math.max(2, sums.income/(sums.income+sums.expense)*100) : 0}%"></i></div><strong>${money(sums.income)}</strong></div>
              <div class="summary-bar-row expense"><span>Saídas</span><div class="summary-track"><i style="width:${sums.income+sums.expense ? Math.max(2, sums.expense/(sums.income+sums.expense)*100) : 0}%"></i></div><strong>${money(sums.expense)}</strong></div>
            </div>` : UtilsEmpty("O resumo gráfico aparece quando registar entradas ou saídas.")}
          </article>
          <article class="panel">
            <div class="panel-header"><div><h2>Stock</h2><div class="panel-subtitle">Resumo dos produtos</div></div><i data-lucide="package" style="color:var(--text-muted)"></i></div>
            ${products.length ? `<div class="stock-summary"><div class="stock-line"><span>Produtos</span><strong>${products.length}</strong></div><div class="stock-line"><span>Stock baixo</span><strong>${lowStock}</strong></div></div>` : UtilsEmpty("Adicione produtos para acompanhar o stock.")}
          </article>
        </section>
        <section class="panel activity-panel">
          <div class="panel-header"><div><h2>Últimos movimentos</h2><div class="panel-subtitle">Entradas e saídas recentes</div></div><a href="#financas" data-route="financas" class="panel-subtitle">Ver finanças</a></div>
          ${recent.length ? `<div class="data-list">${recent.map(x => `<div class="data-row"><span class="type-dot ${x.type}"></span><div class="data-main"><strong>${escape(x.description)}</strong><small>${date(x.date)} · ${escape(x.category)}</small></div><strong class="${x.type === "income" ? "amount-positive" : "amount-negative"}">${x.type === "income" ? "+" : "−"} ${money(x.amount)}</strong></div>`).join("")}</div>` : UtilsEmpty("Os seus movimentos recentes aparecerão aqui depois do primeiro registo.")}
        </section>`;
    }
  };
  function UtilsEmpty(text) { return `<div class="compact-empty"><i data-lucide="info"></i><span>${text}</span></div>`; }
})();
