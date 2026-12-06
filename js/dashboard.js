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
      const lowStock = products.filter(p => Number(p.quantity) > 0 && Number(p.quantity) <= Number(p.minimumStock)).length;
      const outStock = products.filter(p => Number(p.quantity) === 0).length;
      const recent = transactions.slice(0, 5);
      const settings = window.CPStore.settings();
      const salonName = settings.salonName || "O meu salão";
      ["salon-name-mobile", "salon-name-desktop"].forEach(id => {
        const node = document.getElementById(id);
        if (node) node.textContent = salonName;
      });
      return `
        <div class="page-heading dashboard-heading">
          <div><div class="eyebrow">VISÃO GERAL</div><h1>Bom dia. 👋</h1><p>O essencial do seu negócio, num só lugar.</p></div>
        </div>
        <section class="balance-card" aria-label="Saldo disponível">
          <div class="balance-label"><i data-lucide="wallet"></i><span>Saldo disponível</span></div>
          <div class="balance-value">${money(allSums.balance)}</div>
          <div class="balance-foot">Saldo acumulado do salão</div>
        </section>
        <section class="financial-pair" aria-label="Indicadores financeiros">
          <article class="financial-mini income-mini"><div><i data-lucide="trending-up"></i><span>Entradas</span></div><strong>${money(sums.income)}</strong><small>Este mês</small></article>
          <article class="financial-mini expense-mini"><div><i data-lucide="trending-down"></i><span>Saídas</span></div><strong>${money(sums.expense)}</strong><small>Este mês</small></article>
        </section>
        <section class="panel dashboard-stock-panel">
          <div class="panel-header"><div><h2>Stock</h2><div class="panel-subtitle">Estado do inventário</div></div><a href="#stock" data-route="stock" class="text-action">Ver stock <i data-lucide="arrow-up-right"></i></a></div>
          ${products.length ? `<div class="stock-dashboard-grid"><div><strong>${products.length}</strong><span>Produtos</span></div><div class="${lowStock ? "stock-attention" : ""}"><strong>${lowStock}</strong><span>Stock baixo</span></div>${outStock ? `<div class="stock-critical"><strong>${outStock}</strong><span>Esgotados</span></div>` : ""}</div>` : `<div class="compact-empty"><i data-lucide="package-plus"></i><span>Ainda não existem produtos. <button class="inline-action" data-action="new-product">Adicionar o primeiro produto</button></span></div>`}
        </section>
        <section class="panel activity-panel">
          <div class="panel-header"><div><h2>Movimentos recentes</h2><div class="panel-subtitle">Últimos registos financeiros</div></div><a href="#financas" data-route="financas" class="text-action">Ver histórico <i data-lucide="arrow-up-right"></i></a></div>
          ${recent.length ? `<div class="data-list">${recent.map(x => `<div class="data-row"><span class="type-dot ${x.type}"></span><div class="data-main"><strong>${escape(x.description)}</strong><small>${date(x.date)} · ${escape(x.category)}</small></div><strong class="${x.type === "income" ? "amount-positive" : "amount-negative"}">${x.type === "income" ? "+" : "−"} ${money(x.amount)}</strong></div>`).join("")}</div>` : `<div class="compact-empty"><i data-lucide="receipt-text"></i><span>Faça o primeiro registo para acompanhar as entradas e saídas do salão.</span></div>`}
        </section>`;
    }
  };
})();
