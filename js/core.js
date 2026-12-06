(() => {
  "use strict";
  const KEYS = {
    transactions: "cp_transactions",
    products: "cp_products",
    settings: "cp_settings",
    version: "cp_schema_version",
    notifications: "cp_notifications",
    stockStates: "cp_stock_states"
  };
  const DEFAULTS = {
    salonName: "O meu salão",
    currency: "AOA",
    categories: {
      income: ["Serviços", "Venda de produtos", "Outras entradas"],
      expense: ["Produtos e materiais", "Renda", "Salários", "Água e energia", "Transporte", "Outras despesas"]
    }
  };

  function read(key, fallback) {
    try {
      const raw = localStorage.getItem(key);
      if (raw === null) return fallback;
      const parsed = JSON.parse(raw);
      return parsed ?? fallback;
    } catch (error) {
      console.error("CONTROLE+ — dados locais inválidos:", key, error);
      return fallback;
    }
  }
  function write(key, value) {
    try {
      localStorage.setItem(key, JSON.stringify(value));
      return true;
    } catch (error) {
      console.error("CONTROLE+ — não foi possível guardar os dados:", error);
      alert("Não foi possível guardar os dados neste dispositivo. Verifique o espaço disponível no navegador.");
      return false;
    }
  }
  function id() {
    return (crypto && crypto.randomUUID) ? crypto.randomUUID() :
      "cp-" + Date.now().toString(36) + "-" + Math.random().toString(36).slice(2, 10);
  }
  const Store = {
    transactions: () => read(KEYS.transactions, []),
    products: () => read(KEYS.products, []),
    settings: () => ({ ...DEFAULTS, ...read(KEYS.settings, {}), categories: {
      income: [...(read(KEYS.settings, DEFAULTS).categories?.income || DEFAULTS.categories.income)],
      expense: [...(read(KEYS.settings, DEFAULTS).categories?.expense || DEFAULTS.categories.expense)]
    }}),
    saveTransactions: list => write(KEYS.transactions, list),
    saveProducts: list => write(KEYS.products, list),
    saveSettings: value => write(KEYS.settings, value),
    notifications: () => read(KEYS.notifications, []),
    saveNotifications: list => write(KEYS.notifications, list),
    markNotificationRead(notificationId) {
      return this.saveNotifications(this.notifications().map(item => item.id === notificationId ? { ...item, read: true, readAt: new Date().toISOString() } : item));
    },
    markAllNotificationsRead() {
      return this.saveNotifications(this.notifications().map(item => item.read ? item : { ...item, read: true, readAt: new Date().toISOString() }));
    },
    syncStockAlerts() {
      const states = read(KEYS.stockStates, {});
      const notifications = this.notifications();
      let changed = false;
      for (const product of this.products()) {
        const quantity = Math.max(0, Number(product.quantity) || 0);
        const minimum = Math.max(0, Number(product.minimumStock) || 0);
        const status = quantity === 0 ? "out" : (quantity <= minimum ? "low" : "ok");
        const previous = states[product.id] || "ok";
        if (status !== previous) {
          states[product.id] = status;
          changed = true;
          if (status === "low" || status === "out") {
            notifications.unshift({
              id: id(), productId: product.id, productName: product.name,
              type: status, quantity, minimumStock: minimum,
              title: status === "out" ? "Stock esgotado" : "Stock baixo",
              message: status === "out" ? `${product.name} está sem unidades disponíveis.` : `${product.name} atingiu o limite mínimo de stock.`,
              createdAt: new Date().toISOString(), read: false
            });
          }
        }
      }
      const existingIds = new Set(this.products().map(product => product.id));
      Object.keys(states).forEach(productId => { if (!existingIds.has(productId)) { delete states[productId]; changed = true; } });
      if (changed) {
        write(KEYS.stockStates, states);
        this.saveNotifications(notifications.slice(0, 200));
      }
      return notifications;
    },
    addTransaction(data) {
      const list = this.transactions();
      list.unshift({ id: id(), ...data, createdAt: new Date().toISOString() });
      return this.saveTransactions(list);
    },
    updateTransaction(recordId, data) {
      const list = this.transactions().map(item => item.id === recordId ? { ...item, ...data, updatedAt: new Date().toISOString() } : item);
      return this.saveTransactions(list);
    },
    deleteTransaction(recordId) {
      return this.saveTransactions(this.transactions().filter(item => item.id !== recordId));
    },
    addProduct(data) {
      const list = this.products();
      list.unshift({ id: id(), ...data, createdAt: new Date().toISOString() });
      const saved = this.saveProducts(list);
      if (saved) this.syncStockAlerts();
      return saved;
    },
    updateProduct(recordId, data) {
      const list = this.products().map(item => item.id === recordId ? { ...item, ...data, updatedAt: new Date().toISOString() } : item);
      const saved = this.saveProducts(list);
      if (saved) this.syncStockAlerts();
      return saved;
    },
    deleteProduct(recordId) {
      const saved = this.saveProducts(this.products().filter(item => item.id !== recordId));
      if (saved) this.syncStockAlerts();
      return saved;
    }
  };

  const Utils = {
    money(value) {
      return new Intl.NumberFormat("pt-AO", { maximumFractionDigits: 0 }).format(Number(value) || 0) + " Kz";
    },
    date(value) {
      if (!value) return "—";
      const [y, m, d] = value.split("-").map(Number);
      return new Intl.DateTimeFormat("pt-AO", { day: "2-digit", month: "short", year: "numeric" }).format(new Date(y, m - 1, d));
    },
    today() {
      const now = new Date();
      return `${now.getFullYear()}-${String(now.getMonth()+1).padStart(2,"0")}-${String(now.getDate()).padStart(2,"0")}`;
    },
    escape(value) {
      return String(value ?? "").replace(/[&<>"']/g, char => ({ "&":"&amp;", "<":"&lt;", ">":"&gt;", '"':"&quot;", "'":"&#39;" }[char]));
    },
    totals(transactions) {
      const income = transactions.filter(x => x.type === "income").reduce((sum, x) => sum + Number(x.amount || 0), 0);
      const expense = transactions.filter(x => x.type === "expense").reduce((sum, x) => sum + Number(x.amount || 0), 0);
      return { income, expense, balance: income - expense, net: income - expense };
    },
    monthTransactions(transactions, monthValue) {
      return transactions.filter(x => (x.date || "").slice(0, 7) === monthValue);
    },
    empty(text) {
      return `<div class="compact-empty"><i data-lucide="info"></i><span>${text}</span></div>`;
    }
  };

  const Backup = {
    export() {
      const payload = {
        app: "CONTROLE+",
        schemaVersion: 1,
        exportedAt: new Date().toISOString(),
        transactions: Store.transactions(),
        products: Store.products(),
        settings: Store.settings()
      };
      const blob = new Blob([JSON.stringify(payload, null, 2)], { type: "application/json" });
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = `controle-plus-backup-${Utils.today()}.json`;
      document.body.appendChild(link);
      link.click();
      link.remove();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
    },
    validate(data) {
      if (!data || data.app !== "CONTROLE+" || data.schemaVersion !== 1 ||
          !Array.isArray(data.transactions) || !Array.isArray(data.products) ||
          !data.settings || typeof data.settings !== "object") {
        throw new Error("O ficheiro não corresponde a um backup válido do CONTROLE+.");
      }
      const transactionIds = new Set();
      for (const item of data.transactions) {
        if (!item || typeof item.id !== "string" || transactionIds.has(item.id) ||
            !["income","expense"].includes(item.type) || !Number.isSafeInteger(Number(item.amount)) ||
            Number(item.amount) <= 0 || typeof item.description !== "string" ||
            typeof item.category !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(item.date)) {
          throw new Error("O backup contém movimentos inválidos ou duplicados.");
        }
        transactionIds.add(item.id);
      }
      const productIds = new Set();
      for (const item of data.products) {
        if (!item || typeof item.id !== "string" || productIds.has(item.id) ||
            typeof item.name !== "string" || !Number.isSafeInteger(Number(item.quantity)) ||
            Number(item.quantity) < 0 || !Number.isSafeInteger(Number(item.minimumStock)) ||
            Number(item.minimumStock) < 0) {
          throw new Error("O backup contém produtos inválidos ou duplicados.");
        }
        productIds.add(item.id);
      }
      if (typeof data.settings.salonName !== "string" || !data.settings.categories ||
          !Array.isArray(data.settings.categories.income) || !Array.isArray(data.settings.categories.expense)) {
        throw new Error("As definições incluídas no backup são inválidas.");
      }
      return true;
    },
    async import(file) {
      const text = await file.text();
      const data = JSON.parse(text);
      this.validate(data);
      if (!confirm("A importação irá substituir os dados actuais deste dispositivo. Recomenda-se exportar primeiro um backup. Continuar?")) return false;
      const previous = {
        transactions: Store.transactions(),
        products: Store.products(),
        settings: Store.settings()
      };
      const savedTransactions = write(KEYS.transactions, data.transactions);
      const savedProducts = savedTransactions && write(KEYS.products, data.products);
      const savedSettings = savedProducts && write(KEYS.settings, data.settings);
      if (!savedTransactions || !savedProducts || !savedSettings) {
        // Repor os dados anteriores se qualquer etapa da importação falhar.
        write(KEYS.transactions, previous.transactions);
        write(KEYS.products, previous.products);
        write(KEYS.settings, previous.settings);
        throw new Error("A importação falhou. Os dados anteriores foram repostos.");
      }
      return true;
    }
  };

  if (!localStorage.getItem(KEYS.version)) localStorage.setItem(KEYS.version, "1");
  window.CPStore = Store;
  window.CPUtils = Utils;
  window.CPDefaults = DEFAULTS;
  window.CPBackup = Backup;
})();
