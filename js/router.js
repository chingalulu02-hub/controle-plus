(() => {
  const routes = {
    inicio: { title: "Início", render: () => window.DashboardView.render() },
    financas: { title: "Finanças", render: () => window.CPModules.finance() },
    stock: { title: "Stock", render: () => window.CPModules.stock() },
    relatorios: { title: "Relatórios", render: () => window.CPModules.reports() },
    definicoes: { title: "Definições", render: () => window.CPModules.settings() }
  };
  let current = "inicio";
  function renderRoute(routeName) {
    current = routes[routeName] ? routeName : "inicio";
    document.getElementById("page-crumb").textContent = routes[current].title;
    document.getElementById("page-content").innerHTML = routes[current].render();
    document.querySelectorAll("[data-route]").forEach(link => {
      const active = link.dataset.route === current;
      link.classList.toggle("active", active);
      if (active) link.setAttribute("aria-current", "page");
      else link.removeAttribute("aria-current");
    });
    if (window.lucide) window.lucide.createIcons();
    if (current === "relatorios" && window.CPModules) requestAnimationFrame(() => window.CPModules.drawCharts());
  }
  function refresh() {
    const active = document.activeElement;
    const activeId = active && active.id;
    const start = active && typeof active.selectionStart === "number" ? active.selectionStart : null;
    const end = active && typeof active.selectionEnd === "number" ? active.selectionEnd : null;
    renderRoute(current);
    if (activeId) {
      const replacement = document.getElementById(activeId);
      if (replacement) {
        replacement.focus();
        if (start !== null && typeof replacement.setSelectionRange === "function") {
          try { replacement.setSelectionRange(start, end); } catch (_) {}
        }
      }
    }
  }
  window.AppRouter = { renderRoute, refresh, current: () => current };
})();
