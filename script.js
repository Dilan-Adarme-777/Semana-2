const WorkshopApp = (() => {
  const key = "workshops:e-learning:v1";
  const $ = (id) => document.getElementById(id);
  const els = {
    form: $("item-form"),
    title: $("form-title"),
    name: $("item-name"),
    desc: $("item-description"),
    type: $("item-type"),
    priority: $("item-priority"),
    list: $("item-list"),
    empty: $("empty-state"),
    statTotal: $("stat-total"),
    statActive: $("stat-active"),
    statInactive: $("stat-inactive"),
    filterStatus: $("filter-status"),
    filterType: $("filter-type"),
    filterProgress: $("filter-progress"),
    filterPriority: $("filter-priority"),
    search: $("search-input"),
    cancel: $("cancel-btn"),
    submit: $("submit-btn"),
    clearInactive: $("clear-inactive"),
    statsDetails: $("stats-details"),
    role: $("role-select"),
  };
  let editing = null;
  let items = [];
  const FIXED_CATEGORY = "e-learning";
  const uid = () => `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;
  const loadItems = () => {
    try {
      const raw = localStorage.getItem(key);
      const arr = JSON.parse(raw ?? "[]");
      return Array.isArray(arr) ? arr : [];
    } catch {
      return [];
    }
  };
  const saveItems = (arr) => {
    localStorage.setItem(key, JSON.stringify(arr));
  };
  const getInitialState = () => loadItems();
  const createItem = (data) => {
    const item = {
      id: uid(),
      ...data,
      category: FIXED_CATEGORY,
      active: true,
      progress: "pendiente",
      submitted: false,
      submitLink: "",
      createdAt: new Date().toLocaleDateString(),
    };
    items = [...items, item];
    saveItems(items);
    return item;
  };
  const updateItem = (id, updates) => {
    items = items.map((x) => (x.id === id ? { ...x, ...updates } : x));
    saveItems(items);
  };
  const deleteItem = (id) => {
    items = items.filter((x) => x.id !== id);
    saveItems(items);
  };
  const toggleItemActive = (id) => {
    items = items.map((x) => (x.id === id ? { ...x, active: !x.active } : x));
    saveItems(items);
  };
  const filterByStatus = (arr, status) =>
    status === "all" ? arr : arr.filter((x) => (status === "active" ? x.active : !x.active));
  const filterByType = (arr, type) =>
    type === "all" ? arr : arr.filter((x) => x.type === type);
  const filterByProgress = (arr, progress) =>
    progress === "all" ? arr : arr.filter((x) => x.progress === progress);
  const filterByPriority = (arr, priority) =>
    priority === "all" ? arr : arr.filter((x) => x.priority === priority);
  const searchItems = (arr, query) => {
    const q = query.toLowerCase();
    return arr.filter((x) => x.title.toLowerCase().includes(q) || (x.description ?? "").toLowerCase().includes(q));
  };
  const applyFilters = (arr, filters) =>
    searchItems(
      filterByPriority(
        filterByProgress(
          filterByType(
            filterByStatus(arr, filters.status),
            filters.type
          ),
          filters.progress
        ),
        filters.priority
      ),
      filters.q
    );
  const getStats = (arr) =>
    arr.reduce(
      (acc, x) => {
        acc.total += 1;
        x.active ? (acc.active += 1) : (acc.inactive += 1);
        acc.byPriority[x.priority] = (acc.byPriority[x.priority] ?? 0) + 1;
        return acc;
      },
      { total: 0, active: 0, inactive: 0, byPriority: {} }
    );
  const getItemsByCategory = (arr) =>
    arr.reduce((acc, x) => ({ ...acc, [x.category]: (acc[x.category] ?? 0) + 1 }), {});
  const labels = {
    priority: (v) => ({ high: "Alta", medium: "Media", low: "Baja" }[v] ?? v),
    category: () => "E‑Learning",
    type: (t) => ({ actividad: "Actividad", taller: "Taller", workshop: "Workshop" }[t] ?? t),
    progress: (p) => ({ "pendiente": "Pendiente", "en-curso": "En curso", "completado": "Completado" }[p] ?? p),
  };
  const renderItem = (x) => {
    const isStudent = els.role && els.role.value === "estudiante";
    const actions = isStudent
      ? `<button class="btn-edit" data-action="advance">Avanzar</button>
         <button class="btn-delete" data-action="submit">Entregar</button>`
      : `<button class="btn-edit" data-action="edit">Editar</button>
         <button class="btn-delete" data-action="delete">Eliminar</button>`;
    return `
      <div class="item ${x.active ? "" : "completed"}" data-id="${x.id}">
        <input type="checkbox" class="task-checkbox" ${x.active ? "" : "checked"} data-action="toggle">
        <div class="task-content">
          <h3>${x.title}</h3>
          <p>${x.description || "Sin descripción"}</p>
          <div class="task-meta">
            <span class="task-badge badge-type">${labels.type(x.type)}</span>
            <span class="task-badge badge-progress progress-${x.progress}">${labels.progress(x.progress)}</span>
            <span class="task-badge badge-priority ${x.priority}">${labels.priority(x.priority)}</span>
            <span class="task-date">Fecha: ${x.createdAt}${x.submitted ? " • Entregado" : ""}</span>
          </div>
        </div>
        <div class="task-actions">
          ${actions}
        </div>
      </div>`;
  };
  const renderItems = (arr) => arr.map(renderItem).join("");
  const renderStats = (s) => {
    els.statTotal.textContent = s.total;
    els.statActive.textContent = s.active;
    els.statInactive.textContent = s.inactive;
    const blocks = Object.entries(s.byPriority).map(
      ([k, v]) => `<div class="stat-card"><div class="stat-label">Relevancia: ${labels.priority(k)}</div><div class="stat-value">${v}</div></div>`
    );
    els.statsDetails.innerHTML = blocks.join("");
  };
  const getDomFilters = () => ({
    status: els.filterStatus.value,
    type: els.filterType.value,
    progress: els.filterProgress.value,
    priority: els.filterPriority.value,
    q: els.search.value,
  });
  const draw = () => {
    const filtered = applyFilters(items, getDomFilters());
    els.list.innerHTML = renderItems(filtered);
    els.empty.style.display = items.length ? "none" : "block";
    renderStats(getStats(items));
  };
  const resetForm = () => {
    els.form.reset();
    editing = null;
    els.submit.textContent = "Crear";
    els.cancel.style.display = "none";
    els.title.textContent = "Nuevo Taller/Workshop";
  };
  const setForm = (x) => {
    els.name.value = x.title;
    els.desc.value = x.description ?? "";
    if (els.type) els.type.value = x.type;
    els.priority.value = x.priority;
    editing = x.id;
    els.submit.textContent = "Actualizar";
    els.cancel.style.display = "inline-block";
    els.title.textContent = "Editar Taller/Workshop";
  };
  const submit = (e) => {
    e.preventDefault();
    const base = {
      title: els.name.value.trim(),
      description: els.desc.value.trim(),
      type: els.type ? els.type.value : "taller",
      priority: els.priority.value,
    };
    if (!base.title) return;
    if (editing) {
      updateItem(editing, base);
    } else {
      createItem(base);
    }
    resetForm();
    draw();
  };
  const onListClick = (e) => {
    const target = e.target;
    const container = target.closest(".item");
    if (!container) return;
    const id = container.getAttribute("data-id");
    const action = target.getAttribute("data-action");
    if (!id || !action) return;
    const item = items.find((x) => x.id === id);
    if (!item) return;
    if (action === "toggle") {
      toggleItemActive(id);
      draw();
    } else if (action === "edit") {
      setForm(item);
    } else if (action === "delete") {
      deleteItem(id);
      if (editing === id) resetForm();
      draw();
    } else if (action === "advance") {
      const order = ["pendiente", "en-curso", "completado"];
      const next = order[(order.indexOf(item.progress) + 1) % order.length];
      updateItem(id, { progress: next });
      draw();
    } else if (action === "submit") {
      const link = window.prompt("Enlace de entrega (opcional):", item.submitLink ?? "");
      updateItem(id, { submitted: !item.submitted || !!link, submitLink: link || item.submitLink || "" });
      draw();
    }
  };
  const bind = () => {
    els.form.addEventListener("submit", submit);
    els.cancel.addEventListener("click", resetForm);
    els.list.addEventListener("click", onListClick);
    ["change", "input"].forEach((ev) => {
      els.filterStatus.addEventListener(ev, draw);
      if (els.filterType) els.filterType.addEventListener(ev, draw);
      if (els.filterProgress) els.filterProgress.addEventListener(ev, draw);
      els.filterPriority.addEventListener(ev, draw);
      els.search.addEventListener(ev, draw);
    });
    if (els.role) els.role.addEventListener("change", draw);
    els.clearInactive.addEventListener("click", () => {
      items = filterByStatus(items, "active");
      saveItems(items);
      if (editing && !items.find((x) => x.id === editing)) resetForm();
      draw();
    });
  };
  const init = () => {
    items = getInitialState();
    bind();
    draw();
  };
  return {
    init,
    loadItems,
    saveItems,
    getInitialState,
    createItem,
    updateItem,
    deleteItem,
    toggleItemActive,
    filterByStatus,
    filterByType,
    filterByProgress,
    filterByPriority,
    searchItems,
    applyFilters,
    getStats,
    getItemsByCategory,
    renderItems,
    renderStats,
    renderItem,
  };
})();
window.addEventListener("DOMContentLoaded", () => WorkshopApp.init());
