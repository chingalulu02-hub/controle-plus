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
