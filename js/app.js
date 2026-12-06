(() => {
  const dateLabel = new Intl.DateTimeFormat("pt-AO", { weekday:"short", day:"numeric", month:"long", year:"numeric" }).format(new Date());
  document.getElementById("today-label").textContent = dateLabel;
  const savedTheme = localStorage.getItem("cp_theme") || "light";
  document.documentElement.dataset.theme = savedTheme;

  document.addEventListener("click", event => {
    const link = event.target.closest("[data-route]");
    if (!link) return;
    event.preventDefault();
    const route = link.dataset.route;
    history.replaceState(null, "", `#${route}`);
    window.AppRouter.renderRoute(route);
  });


  // Atalhos de navegação: definições, criação rápida e menu "Mais".
  const settingsShortcut = document.getElementById("settings-shortcut");
  settingsShortcut?.addEventListener("click", () => {
    history.replaceState(null, "", "#definicoes");
    window.AppRouter.renderRoute("definicoes");
  });

  function updateNotificationBadge() {
    const badge = document.getElementById("notification-count");
    if (!badge || !window.CPStore) return;
    const unread = window.CPStore.syncStockAlerts().filter(item => !item.read).length;
    badge.textContent = unread > 9 ? "9+" : String(unread);
    badge.hidden = unread === 0;
  }
  window.updateNotificationBadge = updateNotificationBadge;
  window.CPStore.syncStockAlerts();
  updateNotificationBadge();

  function closeQuickSheet() {
    document.getElementById("cp-quick-sheet")?.remove();
    document.getElementById("mobile-add-button")?.focus();
  }

  function openQuickSheet(kind) {
    document.getElementById("cp-quick-sheet")?.remove();
    const isCreate = kind === "create";
    const overlay = document.createElement("div");
    overlay.id = "cp-quick-sheet";
    overlay.className = "quick-sheet-backdrop";
    overlay.innerHTML = isCreate ? `
      <section class="quick-sheet" role="dialog" aria-modal="true" aria-labelledby="quick-sheet-title">
        <div class="quick-sheet-handle"></div>
        <div class="quick-sheet-heading"><h2 id="quick-sheet-title">Novo movimento</h2>
          <button type="button" class="icon-button" data-sheet-close aria-label="Fechar"><i data-lucide="x"></i></button></div>
        <button type="button" class="quick-sheet-action income" data-action="new-income"><span class="quick-sheet-icon"><i data-lucide="trending-up"></i></span><span><strong>Receita</strong><small>Dinheiro recebido pelo salão</small></span><i data-lucide="chevron-right"></i></button>
        <button type="button" class="quick-sheet-action expense" data-action="new-expense"><span class="quick-sheet-icon"><i data-lucide="trending-down"></i></span><span><strong>Despesa</strong><small>Dinheiro gasto pelo salão</small></span><i data-lucide="chevron-right"></i></button>
      </section>` : `
      <section class="quick-sheet" role="dialog" aria-modal="true" aria-labelledby="quick-sheet-title">
        <div class="quick-sheet-handle"></div>
        <div class="quick-sheet-heading"><h2 id="quick-sheet-title">Mais opções</h2>
          <button type="button" class="icon-button" data-sheet-close aria-label="Fechar"><i data-lucide="x"></i></button></div>
        <a class="quick-sheet-action" href="#financas" data-route="financas"><span class="quick-sheet-icon"><i data-lucide="wallet"></i></span><span><strong>Finanças</strong><small>Consultar movimentos financeiros</small></span><i data-lucide="chevron-right"></i></a>
        <a class="quick-sheet-action" href="#notificacoes" data-route="notificacoes"><span class="quick-sheet-icon"><i data-lucide="bell"></i></span><span><strong>Notificações</strong><small>Alertas e estado do stock</small></span><i data-lucide="chevron-right"></i></a>
        <a class="quick-sheet-action" href="#definicoes" data-route="definicoes"><span class="quick-sheet-icon"><i data-lucide="settings"></i></span><span><strong>Definições</strong><small>Dados do salão, categorias e backups</small></span><i data-lucide="chevron-right"></i></a>
      </section>`;
    document.body.appendChild(overlay);
    if (window.lucide) window.lucide.createIcons();
    overlay.addEventListener("click", event => {
      if (event.target === overlay || event.target.closest("[data-sheet-close]")) closeQuickSheet();
      if (event.target.closest("[data-action]")) closeQuickSheet();
      if (event.target.closest("[data-route]")) overlay.remove();
    });
    overlay.querySelector(".quick-sheet button, .quick-sheet a")?.focus();
  }

  document.getElementById("notifications-shortcut")?.addEventListener("click", () => {
    history.replaceState(null, "", "#notificacoes");
    window.AppRouter.renderRoute("notificacoes");
  });
  document.getElementById("mobile-add-button")?.addEventListener("click", () => openQuickSheet("create"));
  document.getElementById("mobile-more-button")?.addEventListener("click", () => openQuickSheet("more"));
  document.addEventListener("keydown", event => {
    if (event.key === "Escape") closeQuickSheet();
  });

  const themeButton = document.getElementById("theme-toggle");
  function updateThemeIcon() {
    themeButton.innerHTML = document.documentElement.dataset.theme === "dark" ? '<i data-lucide="sun"></i>' : '<i data-lucide="moon"></i>';
    if (window.lucide) window.lucide.createIcons();
  }
  updateThemeIcon();
  themeButton.addEventListener("click", () => {
    const root = document.documentElement;
    root.dataset.theme = root.dataset.theme === "light" ? "dark" : "light";
    localStorage.setItem("cp_theme", root.dataset.theme);
    updateThemeIcon();
  });

  function updateConnection() {
    const el = document.getElementById("connection-status");
    if (!el) return;
    const online = navigator.onLine;
    el.classList.toggle("offline", !online);
    el.innerHTML = online ? '<i data-lucide="wifi"></i><span>Online</span>' : '<i data-lucide="wifi-off"></i><span>Offline</span>';
    if (window.lucide) window.lucide.createIcons();
  }
  window.addEventListener("online", updateConnection);
  window.addEventListener("offline", updateConnection);
  updateConnection();

  if ("serviceWorker" in navigator && (location.protocol === "https:" || location.hostname === "localhost" || location.hostname === "127.0.0.1")) {
    window.addEventListener("load", () => navigator.serviceWorker.register("./service-worker.js").catch(err => console.warn("CONTROLE+ — Service Worker não registado:", err)));
  }

  window.AppRouter.renderRoute(location.hash.replace("#", "") || "inicio");
})();
