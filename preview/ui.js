/* Scam Forecast preview: rendering. All text goes through esc().
   Layout rule: show the answer, keep the evidence one tap away. */
(function () {
  const $ = id => document.getElementById(id);
  const esc = s => String(s == null ? "" : s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  const fmtDate = iso => { const [y, m, d] = iso.split("-").map(Number); return d + " " + MONTHS[m - 1] + " " + y; };
  const evDate = e => e.date_precision === "month" ? e.date_label : fmtDate(e.date);
  const byId = id => CORE.EVENTS.find(e => e.id === id);
  const link = l => '<a href="' + esc(l.url) + '" target="_blank" rel="noopener">' + esc(l.label) + "</a>";
  const HIBP = '<a href="https://haveibeenpwned.com/" target="_blank" rel="noopener">Have I Been Pwned</a>';

  const STATUS = { confirmed: ["Confirmed", "st-confirmed"], claimed: ["Claimed, not confirmed", "st-claimed"], denied: ["Denied by company", "st-denied"] };
  const IMPACT = { exposed: ["Data exposed", "im-exposed"], none_reported: ["No data exposure reported", "im-none"], none: ["No data taken", "im-none"], unknown: ["Extent not yet known", "im-unknown"], not_known_taken: ["Exposed, not known to be taken", "im-unknown"] };
  const SEV = { 3: ["High", "sev-3", "Can lead to lost money or identity theft"], 2: ["Medium", "sev-2", "Can lead to stolen logins or card details"], 1: ["Low", "sev-1", "Mostly a nuisance"] };
  const PR = { 1: "Do first", 2: "This week", 3: "Good practice" };

  let selected = CORE.country().default_selected.slice();
  let showAllChips = false, query = "";
  const CHIP_LIMIT = 6;
  const TIER_SHORT = { fin: "IDs, cards, bank", health: "Health", personal: "Personal", limited: "Not specified", none: "None reported" };
  const NOUN = { sms: "texts", call: "calls", email: "emails", mail: "letters", social: "social media messages", messaging_app: "WhatsApp messages" };
  const shortDate = e => (e.date_precision === "month" ? e.date_label : fmtDate(e.date)).replace(/ \d{4}$/, "");
  const joinList = a => a.length < 2 ? a.join("") : a.slice(0, -1).join(", ") + " and " + a[a.length - 1];
  const done = new Set();      // ticked steps, kept in memory only
  const customSel = new Set();

  function renderHeader() {
    const c = CORE.country();
    document.title = "Scam Forecast: " + c.name;
    $("country-name").textContent = c.name;
    $("pick-scope").textContent = "Recent breaches in " + (c.place || c.name) + ". Pick any.";
    $("brand-search").placeholder = c.search_placeholder;
    $("msg-sender").placeholder = c.sender_placeholder;
    $("meta-line").innerHTML = "<span>Issued " + fmtDate(CORE.UPDATED) + "</span><span>" + CORE.published().length + " incidents on record</span>";
    $("report-links").innerHTML = c.playbook.report_channels.map(link).join("");
  }

  function setMode(mode, focus) {
    document.querySelectorAll('[role="tab"]').forEach(t => {
      const on = t.dataset.mode === mode;
      t.setAttribute("aria-selected", on); t.tabIndex = on ? 0 : -1;
      if (on && focus) t.focus();
    });
    document.querySelectorAll('[role="tabpanel"]').forEach(p => { p.hidden = p.dataset.panel !== mode; });
  }

  function renderChips() {
    const list = CORE.searchEvents(query);
    const m = query ? CORE.matchCompany(query) : null;
    let hint = "";
    if (query && !list.length) hint = "No incident on record for “" + esc(query) + "” in this data. That does not mean no incident occurred.";
    else if (m && m.kind === "vendor") hint = list.length + " companies were affected through " + esc(m.events[0].via_vendor) + ".";
    else if (m && m.kind === "ambiguous") hint = "“" + esc(query) + "” matches more than one company. Pick the one you use.";
    $("search-hint").innerHTML = hint;
    const shown = (query || showAllChips) ? list : list.slice(0, CHIP_LIMIT);
    // keep selected chips visible even when collapsed
    const extra = (query || showAllChips) ? [] : selected.map(byId).filter(e => e && !shown.includes(e));
    $("chips").innerHTML = shown.concat(extra).map(e => {
      const on = selected.includes(e.id), tier = CORE.tierOf(e);
      return '<li><button type="button" class="pick" aria-pressed="' + on + '" data-id="' + esc(e.id) + '"><span class="box" aria-hidden="true">' + (on ? "\u2713" : "") +
        '</span><span class="dt">' + esc(shortDate(e)) + '</span><span class="nm">' + esc(e.company) + '</span><span class="lv t-' + tier + '">' + TIER_SHORT[tier] + "</span></button></li>";
    }).join("");
    const more = $("chips-more");
    if (query || list.length <= CHIP_LIMIT) more.hidden = true;
    else { more.hidden = false; more.textContent = showAllChips ? "Show fewer" : "All " + list.length + " incidents"; }
  }

  const typeTags = (types, cls) => '<ul class="tags">' + types.map(t => '<li class="tag ' + (cls || "") + '">' + esc(CORE.TYPE_LABELS[t]) + "</li>").join("") + "</ul>";
  const row = (label, body) => '<div class="row"><p class="row-label">' + label + "</p><div>" + body + "</div></div>";
  const more = (title, body, cls) => body ? '<details class="more ' + (cls || "") + '"><summary>' + title + '</summary><div class="more-body">' + body + "</div></details>" : "";

  const typeText = types => esc(types.map(t => CORE.TYPE_LABELS[t]).join(" \u00b7 "));
  const tr = (label, body) => '<tr><th scope="row">' + label + "</th><td>" + body + "</td></tr>";

  // Worst expected risk per channel, across the scams shown.
  function channelLevels(items) {
    const by = {};
    for (const i of items) by[i.pattern.channel] = Math.max(by[i.pattern.channel] || 0, i.pattern.severity);
    return Object.keys(by).sort((a, b) => by[b] - by[a]).map(c => [c, by[c]]);
  }
  const outlookRows = items => channelLevels(items).map(c => tr(esc(CORE.CHANNEL_LABELS[c[0]]),
    '<span class="scale s' + c[1] + '" aria-hidden="true"><i></i><i></i><i></i></span><span class="word">' + SEV[c[1]][0] + "</span>")).join("");

  // The warning band: the highest level, and the channels it comes through.
  function band(items) {
    const lv = channelLevels(items);
    if (!lv.length) return '<div class="band b0"><strong>No forecast</strong><span>Nothing to base one on yet</span></div>';
    const top = lv[0][1], chans = lv.filter(c => c[1] === top).map(c => NOUN[c[0]]);
    const claimed = items.filter(i => i.pattern.severity === top).every(i => i.basis === "claimed");
    return '<div class="band b' + top + '"><strong>' + SEV[top][0] + " risk</strong><span>Scam " + esc(joinList(chans)) + (claimed ? " possible" : " likely") + "</span></div>";
  }

  function scamItem(i, n) {
    const p = i.pattern, s = SEV[p.severity];
    const basis = i.basis === "claimed" ? " \u00b7 based on unconfirmed claims" : "";
    const fresh = i.isNew ? " \u00b7 only from the combination" : "";
    return '<details class="scam"><summary><span class="n">' + n + '</span><span class="t">' + esc(p.name) +
      "<small>" + esc(CORE.CHANNEL_LABELS[p.channel]) + basis + fresh + '</small></span><span class="lvtag ' + s[1] + '" title="' + esc(s[2]) + '">' + s[0] + "</span></summary>" +
      '<div class="body"><p>' + esc(p.description) + "</p>" +
      '<p class="label">Red flags</p><ul class="flags">' + p.red_flags.map(f => "<li>" + esc(f) + "</li>").join("") + "</ul>" +
      '<p class="label">What it tends to look like</p><p class="lure">' + esc(p.example_lure_summary) + "</p></div></details>";
  }
  // Highest level first; the forecast order breaks ties.
  const scamList = (items, n) => '<div class="scams">' + items.slice(0, n).map((i, k) => [i, k]).sort((a, b) => b[0].pattern.severity - a[0].pattern.severity || a[1] - b[1]).map(x => x[0]).map((i, k) => scamItem(i, k + 1)).join("") + "</div>";

  function affectedBody(e) {
    if (e.data_impact === "none") return "<p>The company says no personal data was taken, so there is nothing to check.</p>";
    if (e.data_impact === "none_reported") return "<p>No personal data exposure has been reported so far, so there is nothing to check yet.</p>";
    let h = '<dl class="aff"><div><dt>Who was affected</dt><dd>' + esc(e.who_affected || (e.status === "claimed" ? "Not confirmed. The company has not said anyone's data was taken." : "The company has not said which customers were affected.")) + "</dd></div>" +
      "<div><dt>How you will know</dt><dd>" + (e.notification ? esc(e.notification) : "Look for a notice from the company itself, by email, letter or in its app.") +
      (e.notice_link ? " Official notice: " + link(e.notice_link) + "." : " We have not yet linked its official notice, so go to its website directly.") + "</dd></div></dl>";
    if (e.hibp_breach_id) h += "<p>You can check whether your email address was in this breach at " + HIBP + ".</p>";
    return h + '<p class="assume">' + (e.status === "claimed" || e.data_impact === "unknown"
      ? "This tool cannot check your personal details. Until the company says more, stay alert for the scams above."
      : "This tool cannot check your personal details. If you fit the description above and have not heard from the company, assume your details were included.") + "</p>";
  }

  function companyBody(e, hasClaims) {
    let h = "";
    if (!hasClaims && e.notes) h += "<h5>Latest</h5><p>" + esc(e.notes) + "</p>";
    if (e.quotes && e.quotes.length) {
      const qs = e.quote_source || e.notice_link;
      h += e.quotes.map(q => "<blockquote>" + esc(q) + "</blockquote>").join("") +
        '<p class="note">' + (qs ? link(qs) + ", " : "") + "read " + fmtDate(qs && qs.verified_at || e.updated_at) + ".</p>";
    }
    if (e.contact_rule) h += "<h5>How it says it will contact you</h5><p>" + esc(e.contact_rule.text) + "</p>" + (e.contact_rule.quote ? "<blockquote>" + esc(e.contact_rule.quote) + "</blockquote>" : "");
    return h;
  }

  function serviceBody(e) {
    if (!e.service_impact) return "";
    return '<ul class="svc">' + e.service_impact.items.map(i =>
      '<li class="' + (i[1] ? "up" : "down") + '"><span class="svc-state">' + (i[1] ? "Working" : "Not working") + "</span><span>" + esc(i[0]) + "</span></li>").join("") + "</ul>" +
      (e.service_impact.note ? '<p class="note">' + esc(e.service_impact.note) + "</p>" : "") +
      '<p class="note">According to the company, as of ' + fmtDate(e.service_impact.as_of) + ". This changes quickly, so check its page.</p>";
  }

  function eventCard(e) {
    const st = STATUS[e.status], f = CORE.forecastEvent(e), shown = f.items.slice(0, 3);
    let h = '<article class="warn" aria-labelledby="h-' + esc(e.id) + '">' + band(shown);
    h += '<header class="co"><h3 id="h-' + esc(e.id) + '">' + esc(e.company) + "</h3>" +
      '<button type="button" class="remove" data-remove="' + esc(e.id) + '" aria-label="Remove ' + esc(e.company) + '">Remove</button></header>';
    h += '<p class="meta">Reported ' + esc(evDate(e)) + " \u00b7 " + st[0] + (e.via_vendor ? " \u00b7 via " + esc(e.via_vendor) : "") + (e.affected_count_text ? " \u00b7 " + esc(e.affected_count_text) : "") + "</p>";
    h += '<p class="lead">' + esc(e.summary) + "</p>";

    // Answer first: risk by channel, then what was taken.
    let taken;
    if (e.data_types.length) taken = typeText(e.data_types);
    else if (e.data_impact === "exposed") taken = "The company has not listed the specific details.";
    else if (e.data_impact === "unknown") taken = "Not yet stated by the company.";
    else taken = e.data_impact === "none" ? "The company says no personal data was taken." : "No data exposure has been reported.";
    const rows = outlookRows(shown);
    h += '<table class="facts">' + (rows ? "<caption>Outlook by channel</caption>" : "") + rows + tr("Taken", taken);
    for (const g of e.extra_groups || []) h += tr(esc(g.label), typeText(g.types));
    if (e.not_exposed && e.not_exposed.length) h += tr("Not taken", typeText(e.not_exposed));
    h += "</table>";

    const hasClaims = e.attacker_claims || (e.claimed_data_types && e.claimed_data_types.length);
    if (hasClaims) {
      h += '<section class="sec claims"><h4>Claimed, not confirmed</h4>';
      if (e.attacker_claims) h += "<p>" + esc(e.attacker_claims) + "</p>";
      if (e.claimed_data_types && e.claimed_data_types.length) h += '<p class="claimed-types">' + typeText(e.claimed_data_types) + "</p>";
      if (e.notes) h += '<p class="note">' + esc(e.notes) + "</p>";
      h += "</section>";
    }
    if (e.observed_scams) h += '<section class="sec seen"><h4>Already being seen</h4><p>' + esc(e.observed_scams) + "</p></section>";

    if (shown.length || f.note) {
      h += '<section class="sec"><h4>Scams to expect</h4>';
      if (f.note) h += '<p class="note">' + esc(f.note) + "</p>";
      h += scamList(shown, 3) + "</section>";
    }

    // Evidence, one tap away.
    let src = (e.data_notes ? "<p>" + esc(e.data_notes) + "</p>" : "") + "<p>" + e.sources.map(link).join(", ") + "</p>";
    if (e.hibp_breach_id) src += "<p>This breach is listed by " + HIBP + ", where you can check your email address. Account count and breach date are from Have I Been Pwned.</p>";
    h += '<div class="mores">' + more("Am I affected?", affectedBody(e)) + more("What the company says", companyBody(e, hasClaims), "words") +
      more("What\u2019s working and what isn\u2019t", serviceBody(e)) + more("Notes and sources", src) + "</div>";
    return h + "</article>";
  }

  function renderCombined(evs) {
    const el = $("combined");
    if (evs.length < 2) { el.hidden = true; el.innerHTML = ""; return; }
    const c = CORE.combinedExposure(evs);
    if (!c.types.length && !c.claimed.length) { el.hidden = true; el.innerHTML = ""; return; }
    const tag = (x, cls) => '<li class="tag ' + (cls || "") + '">' + esc(CORE.TYPE_LABELS[x.type]) + (x.companies.length > 1 ? ' <span class="x">×' + x.companies.length + "</span>" : "") + "</li>";
    let h = '<p class="cond">If you were included in all ' + c.contributing.length + " of these breaches (" + esc(c.contributing.join(", ")) + "), this is what is now out there about you between them. This tool cannot check whether you were.</p>";
    if (c.types.length) h += '<ul class="tags">' + c.types.map(x => tag(x)).join("") + "</ul>";
    if (c.claimed.length) h += '<p class="label">Claimed by attackers, not confirmed</p><ul class="tags">' + c.claimed.map(x => tag(x, "tag-claim")).join("") + "</ul>";
    if (c.newItems.length) {
      h += '<p class="label">Scams the combination makes possible</p><p class="note">No single company leaked enough for ' + (c.newItems.length === 1 ? "this" : "these") + ". Together they did.</p>" + scamList(c.newItems, 3);
    } else {
      h += '<p class="note">Combining these does not unlock a scam beyond the ones listed for each company. The overlap still makes messages more convincing, because scammers can quote more of your details.</p>';
    }
    if (c.without.length) h += '<p class="note">Not counted, because no specific data has been confirmed: ' + esc(c.without.join(", ")) + ".</p>";
    // Open by default only when the combination adds a scam of its own.
    el.innerHTML = '<details class="more"' + (c.newItems.length ? " open" : "") + "><summary>Combined exposure across " + c.contributing.length + ' companies</summary><div class="more-body">' + h + "</div></details>";
    el.hidden = false;
  }

  // Steps: "Do first" on show, the rest folded with a count. Numbering runs on through the folds.
  function todo(s, multi, n) {
    const id = esc(s.step.id);
    const why = multi && s.why && s.why.size ? "<span>" + esc(Array.from(s.why).join(", ")) + "</span>" : "";
    const pre = s.precaution ? "<span>Precaution, based on unconfirmed claims</span>" : "";
    return '<li class="todo"><label><span class="n">' + n + '</span><input type="checkbox" data-step="' + id + '"' + (done.has(s.step.id) ? " checked" : "") + "><span>" + esc(s.step.text) +
      (s.step.link ? " " + link(s.step.link) : "") + (why || pre ? '<span class="todo-meta">' + why + pre + "</span>" : "") + "</span></label></li>";
  }
  function stepsBlock(steps, multi) {
    const by = { 1: [], 2: [], 3: [] };
    steps.forEach(s => by[s.step.priority].push(s));
    let n = 0;
    const list = arr => '<ol class="todo-list">' + arr.map(s => todo(s, multi, ++n)).join("") + "</ol>";
    let h = "";
    if (by[1].length) h += list(by[1]);
    for (const p of [2, 3]) if (by[p].length) h += '<details class="more later"><summary>' + PR[p] + " \u00b7 " + by[p].length + ' more</summary><div class="more-body">' + list(by[p]) + "</div></details>";
    return h;
  }

  function renderResults() {
    const evs = selected.map(byId).filter(Boolean);
    $("results-section").hidden = !evs.length;
    $("steps-section").hidden = !evs.length;
    renderCombined(evs);
    $("results").innerHTML = evs.map(eventCard).join("");
    if (!evs.length) return;
    const multi = evs.length > 1;
    $("steps-sub").textContent = multi ? "Combined for your " + evs.length + " companies." : "Based on what was taken from " + evs[0].company + ".";
    $("steps").innerHTML = stepsBlock(CORE.stepsFor(evs), multi);
  }

  function renderCustom() {
    $("custom-types").innerHTML = (CORE.country().custom_groups || CORE.CUSTOM_GROUPS).map(g => '<p class="label">' + esc(g[0]) + '</p><div class="chips">' + g[1].map(t =>
      '<button type="button" class="chip" data-ctype="' + t + '" aria-pressed="' + customSel.has(t) + '">' + esc(CORE.TYPE_LABELS[t]) + "</button>").join("") + "</div>").join("");
    $("custom-clear").hidden = !customSel.size;
    const r = CORE.customForecast(Array.from(customSel)), out = $("custom-out");
    if (!r) { out.innerHTML = ""; return; }
    const shown = r.forecast.items.slice(0, 4);
    out.innerHTML = '<article class="warn">' + band(shown) + '<header class="co"><h3>Your forecast</h3></header><p class="meta">' + customSel.size + (customSel.size === 1 ? " item" : " items") + " ticked</p>" +
      '<table class="facts"><caption>Outlook by channel</caption>' + outlookRows(shown) + "</table>" +
      '<section class="sec"><h4>Scams to expect</h4>' + (r.forecast.note ? '<p class="note">' + esc(r.forecast.note) + "</p>" : "") + scamList(shown, 4) + "</section>" +
      '<section class="sec"><h4>Do this today</h4>' + stepsBlock(r.steps, false) + "</section>" +
      '<p class="src">Works for a breach in any country. The steps and reporting links are ' + esc(CORE.country().adjective) + ".</p></article>";
  }

  function renderCheck(r) {
    const out = $("check-out");
    if (r.error) { out.innerHTML = '<p class="check-error" role="alert">' + esc(r.error) + "</p>"; return; }
    let h = '<div class="verdict ' + (r.signal_count ? "has-signals" : "no-signals") + '"><p class="verdict-line">' + esc(r.verdict) + "</p>";
    if (r.risk_signals.length) h += '<ul class="signals">' + r.risk_signals.map(s => "<li>" + esc(s.label) + "</li>").join("") + "</ul>";
    h += "</div>";
    if (r.matched_patterns.length) h += '<p class="label">Looks like</p>' + scamList(r.matched_patterns.map(p => ({ pattern: p, basis: "" })), 9);
    if (r.related_events.length) h += '<p class="label">Related incidents</p><p class="rel">' + r.related_events.map(e =>
      '<button type="button" class="chip" data-id="' + esc(e.id) + '" data-jump="1">See what was taken from ' + esc(e.company) + "</button>").join("") + "</p>";
    h += '<p class="label">What to do</p><ul class="flags">' + r.advice.map(a => "<li>" + esc(a) + "</li>").join("") + "</ul>";
    out.innerHTML = h;
  }

  function toggle(id, forceOn) {
    const i = selected.indexOf(id);
    if (i >= 0 && !forceOn) selected.splice(i, 1);
    else if (i < 0) selected.unshift(id);
    renderChips(); renderResults();
  }
  const setCount = () => { $("msg-count").textContent = $("msg-text").value.length + " / " + CORE.MAX_MESSAGE; };

  document.addEventListener("click", ev => {
    const t = ev.target.closest("button");
    if (!t) return;
    if (t.dataset.cc) return switchCountry(t.dataset.cc);
    if (t.dataset.mode) return setMode(t.dataset.mode);
    if (t.dataset.remove) return toggle(t.dataset.remove);
    if (t.dataset.id) {
      const jump = !!t.dataset.jump;
      if (jump) setMode("company");
      toggle(t.dataset.id, jump);
      if (jump) { const el = document.getElementById("h-" + t.dataset.id); if (el) el.scrollIntoView({ behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth", block: "start" }); }
      return;
    }
    if (t.dataset.ctype) { customSel.has(t.dataset.ctype) ? customSel.delete(t.dataset.ctype) : customSel.add(t.dataset.ctype); return renderCustom(); }
    if (t.id === "custom-clear") { customSel.clear(); return renderCustom(); }
    if (t.id === "chips-more") { showAllChips = !showAllChips; renderChips(); }
    if (t.id === "check-example") { $("msg-text").value = CORE.country().example_message; $("msg-sender").value = ""; setCount(); $("msg-text").focus(); }
    if (t.id === "check-clear") { $("msg-text").value = ""; $("msg-sender").value = ""; setCount(); $("check-out").innerHTML = ""; }
  });
  // Arrow keys move between tabs, as the tab pattern expects.
  document.querySelector('[role="tablist"]').addEventListener("keydown", ev => {
    const tabs = Array.from(document.querySelectorAll('[role="tab"]')), i = tabs.indexOf(document.activeElement);
    const next = ev.key === "ArrowRight" ? i + 1 : ev.key === "ArrowLeft" ? i - 1 : ev.key === "Home" ? 0 : ev.key === "End" ? tabs.length - 1 : null;
    if (i < 0 || next === null) return;
    ev.preventDefault(); setMode(tabs[(next + tabs.length) % tabs.length].dataset.mode, true);
  });
  document.addEventListener("change", ev => {
    const id = ev.target.dataset && ev.target.dataset.step;
    if (!id) return;
    ev.target.checked ? done.add(id) : done.delete(id);
    // the same step can appear in more than one list
    document.querySelectorAll("input[data-step]").forEach(b => { if (b.dataset.step === id) b.checked = ev.target.checked; });
  });
  $("brand-search").addEventListener("input", ev => { query = ev.target.value; renderChips(); });
  $("search-form").addEventListener("submit", ev => { ev.preventDefault(); const m = CORE.matchCompany(query); if (m.kind === "match") toggle(m.events[0].id, true); else if (m.kind === "vendor") m.events.forEach(e => toggle(e.id, true)); });
  $("check-form").addEventListener("submit", ev => { ev.preventDefault(); renderCheck(CORE.checkMessage($("msg-text").value, $("msg-sender").value)); });
  $("msg-text").addEventListener("input", setCount);

  // Theme: follows the device until the button is used; kept for this visit only (nothing is stored).
  const themeBtn = $("theme-toggle"), sysDark = matchMedia("(prefers-color-scheme: dark)");
  const isDark = () => { const t = document.documentElement.dataset.theme; return t ? t === "dark" : sysDark.matches; };
  const paintTheme = () => { const to = isDark() ? "Light" : "Dark"; themeBtn.textContent = to; themeBtn.setAttribute("aria-label", "Switch to " + to.toLowerCase() + " mode"); };
  themeBtn.addEventListener("click", () => { document.documentElement.dataset.theme = isDark() ? "light" : "dark"; paintTheme(); });
  sysDark.addEventListener("change", paintTheme);
  paintTheme();

  // Country switch (PRD v2 §5): #us or #au in the address; the page's default comes from data-country on <html>.
  function switchCountry(code, fromHash) {
    if (!CORE.COUNTRIES[code]) return;
    CORE.setCountry(code);
    selected = CORE.country().default_selected.slice();
    query = ""; $("brand-search").value = ""; showAllChips = false;
    customSel.clear(); done.clear(); $("check-out").innerHTML = "";
    document.querySelectorAll("[data-cc]").forEach(b => b.setAttribute("aria-pressed", String(b.dataset.cc === code)));
    document.querySelectorAll("[data-country]").forEach(p => { p.hidden = p.dataset.country !== code; });
    if (!fromHash && location.hash.toLowerCase() !== "#" + code.toLowerCase()) history.replaceState(null, "", "#" + code.toLowerCase());
    renderHeader(); renderChips(); renderResults(); renderCustom();
  }
  const fromAddress = () => { const h = location.hash.slice(1).toUpperCase(); return CORE.COUNTRIES[h] ? h : null; };
  window.addEventListener("hashchange", () => { const h = fromAddress(); if (h && h !== CORE.country().code) switchCountry(h, true); });
  switchCountry(fromAddress() || document.documentElement.dataset.country || "AU", true);
})();
