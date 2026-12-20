/* Optional first-party reporting for public teaching tools. */
(() => {
  "use strict";
  const preferenceKey = "kaizen:discovery-choice";
  const pendingKey = "kaizen:discovery-trial";
  const lifetime = 30 * 24 * 60 * 60 * 1000;
  let activeTool;

  function read(store, key) {
    try { return JSON.parse(window[store].getItem(key)); }
    catch (_) { return null; }
  }

  function write(store, key, value) {
    try {
      if (value === null) window[store].removeItem(key);
      else window[store].setItem(key, JSON.stringify(value));
      return true;
    } catch (_) { return false; }
  }

  function preference() {
    const value = read("localStorage", preferenceKey);
    if (value?.allowed && value.expiresAt <= Date.now()) {
      write("localStorage", preferenceKey, null);
      write("sessionStorage", pendingKey, null);
      return null;
    }
    return value;
  }

  async function rpc(name, payload, shouldSend = () => true) {
    try {
      const client = await window.KaizenAuth?.getClient?.();
      if (!client || !shouldSend()) return null;
      const { data, error } = await client.rpc(name, payload);
      return error ? null : data;
    } catch (_) {
      return null;
    }
  }

  function isGuest() {
    const auth = window.KaizenAuth?.state;
    return Boolean(auth?.ready && !auth.session?.user);
  }

  function onTool(tool) {
    return activeTool === tool && tool.frame.isConnected &&
      location.hash.split("?")[0] === `#/classroom/${tool.slug}`;
  }

  function recordVisit() {
    const tool = activeTool;
    const choice = preference();
    if (!tool || !onTool(tool) || !tool.loaded || !isGuest() || !choice?.allowed) return;
    if (tool.visit?.visitor === choice.id) return;
    const visit = { visitor: choice.id, id: crypto.randomUUID(), interacted: false };
    tool.visit = visit;
    const stillAllowed = () => preference()?.id === visit.visitor && isGuest();
    visit.recorded = rpc("record_free_tool_visit", {
      p_visitor: visit.visitor, p_visit: visit.id, p_tool: tool.slug
    }, () => stillAllowed() && onTool(tool));
  }

  function recordInteraction(action, tool) {
    if (!action.isTrusted || !onTool(tool) || !isGuest()) return;
    const control = action.target.closest?.("button, select, [role='button'], .token");
    if (!control) return;
    if (action.type === "change" && !control.matches("select")) return;
    if (action.type === "click") {
      const command = control.getAttribute("onclick") || "";
      const label = control.getAttribute("aria-label") || control.textContent.trim();
      const meaningful = /^(?:generate|show(?:Answer|Steps)|reveal|nextQuestion)/i.test(command)
        || /^(?:new|generate|show answer|show steps|answers|steps|reveal|next|reset|check|add|take away)(?:\b|$)/i.test(label)
        || control.matches(".token, #build, #build-b, #change, #change-b, #answer, [data-mode]");
      if (!meaningful) return;
    }
    recordVisit();
    const visit = tool.visit;
    if (!visit || visit.interacted || preference()?.id !== visit.visitor) return;
    visit.interacted = true;
    visit.recorded.then(recorded => {
      if (recorded !== true) return;
      rpc("record_free_tool_interaction", { p_visitor: visit.visitor, p_visit: visit.id },
        () => preference()?.id === visit.visitor && isGuest());
    });
  }

  function observeTool(slug, frame) {
    if (!frame) return;
    const tool = { slug, frame, loaded: false };
    activeTool = tool;
    const attach = () => {
      if (!onTool(tool)) return;
      try {
        const doc = frame.contentDocument;
        const url = new URL(doc.URL);
        const expected = new URL(frame.src);
        if (url.origin !== location.origin || url.pathname !== expected.pathname || doc.readyState !== "complete") return;
        if (doc.documentElement.classList.contains("kaizen-tool-access-pending") ||
            doc.documentElement.dataset.kaizenToolAccessChecked === "blocked" ||
            doc.querySelector(".kaizen-access-blocker")) return;
        if (tool.document === doc) return;
        tool.document = doc;
        tool.loaded = true;
        doc.addEventListener("click", event => recordInteraction(event, tool), true);
        doc.addEventListener("change", event => recordInteraction(event, tool), true);
        recordVisit();
      } catch (_) { /* Access and teaching controls are independent of measurement. */ }
    };
    frame.addEventListener("load", attach);
    attach();
  }

  function mountPreferences() {
    document.querySelectorAll("[data-discovery-preferences]").forEach(host => {
      const wasOpen = host.querySelector("details")?.open;
      const choice = preference();
      host.innerHTML = `<details class="discovery-preferences"${wasOpen ? " open" : ""}>
        <summary>Free tool analytics</summary><div>
        <p>Optional. Help us understand which free tools people use. If you allow this, Kaizen stores a random browser identifier for up to 30 days and records tool opens, use of tool controls and whether a new trial starts from this experience. Reports do not include names, emails, pupil answers or worksheet content. You can stop collection here at any time.</p>
        <p role="status">${choice?.allowed ? "Analytics allowed." : "Analytics off."}</p>
        ${choice?.allowed ? '<button class="button" type="button" data-discovery-choice="off">Turn off analytics</button>' :
          '<button class="button" type="button" data-discovery-choice="on">Allow analytics</button><button class="button" type="button" data-discovery-choice="off">Keep analytics off</button>'}
        </div></details>`;
      host.querySelectorAll("[data-discovery-choice]").forEach(button => {
        button.onclick = () => {
          const next = button.dataset.discoveryChoice === "on"
            ? { allowed: true, id: crypto.randomUUID(), expiresAt: Date.now() + lifetime }
            : { allowed: false };
          const saved = write("localStorage", preferenceKey, next);
          if (!next.allowed) write("sessionStorage", pendingKey, null);
          if (!saved) {
            host.querySelector("[role=status]").textContent = "This browser could not save the choice.";
            return;
          }
          mountPreferences();
          recordVisit();
          host.querySelector("[data-discovery-choice]")?.focus();
        };
      });
    });
  }

  document.addEventListener("click", event => {
    if (!event.target.closest?.("[data-discovery-trial]") || !isGuest()) return;
    const choice = preference();
    if (choice?.allowed) write("sessionStorage", pendingKey, { visitor: choice.id, expiresAt: Date.now() + 3600000 });
  }, true);

  function trialCreated() {
    const pending = read("sessionStorage", pendingKey);
    if (!pending || pending.expiresAt < Date.now() || preference()?.id !== pending.visitor) return;
    write("sessionStorage", pendingKey, null);
    rpc("record_free_tool_trial", { p_visitor: pending.visitor }, () => preference()?.id === pending.visitor);
  }

  async function mountReport(host) {
    if (!host) return;
    host.innerHTML = '<h2>Free tool discovery</h2><p role="status">Loading aggregate discovery counts…</p>';
    const data = await rpc("admin_free_tool_discovery", {});
    if (!host.isConnected) return;
    const status = host.querySelector("[role=status]");
    if (!data) {
      status.textContent = "Discovery reporting is unavailable. Check the free tool discovery migration.";
      return;
    }
    status.textContent = "Last 30 days. Counts cover opted-in visits. Returning browsers opened tools on more than one UTC date.";
    const list = document.createElement("ul");
    list.className = "discovery-report";
    for (const [label, value] of [
      ["Free tool opens", data.visits], ["Visits with a tool action", data.engaged],
      ["Browsers", data.browsers], ["Returning browsers", data.returning],
      ["New trials from the free tools invitation", data.trials]
    ]) {
      const item = document.createElement("li");
      item.textContent = `${label}: ${Number(value || 0).toLocaleString()}`;
      list.append(item);
    }
    host.append(list);
    if (!data.tools?.length) return;
    const table = document.createElement("table");
    table.className = "admin-table";
    table.innerHTML = "<thead><tr><th>Tool</th><th>Opens</th><th>Visits with a tool action</th></tr></thead><tbody></tbody>";
    for (const tool of data.tools) {
      const row = table.tBodies[0].insertRow();
      row.insertCell().textContent = tool.slug;
      row.insertCell().textContent = Number(tool.visits).toLocaleString();
      row.insertCell().textContent = Number(tool.engaged).toLocaleString();
    }
    const wrap = document.createElement("div");
    wrap.className = "admin-table-wrap";
    wrap.append(table);
    host.append(wrap);
  }

  window.addEventListener("kaizen-auth-change", recordVisit);
  window.addEventListener("storage", event => {
    if (event.key === preferenceKey) {
      mountPreferences();
      recordVisit();
    }
  });
  window.KaizenDiscovery = { observeTool, mountPreferences, trialCreated, mountReport };
})();
