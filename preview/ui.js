/* Scam Forecast preview: rendering. All text goes through esc(). */
(function () {
  const $ = id => document.getElementById(id);
  const esc = s => String(s == null ? "" : s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  const fmtDate = iso => { const [y, m, d] = iso.split("-").map(Number); return d + " " + MONTHS[m - 1] + " " + y; };
  const evDate = e => e.date_precision === "month" ? e.date_label : fmtDate(e.date);
  const byId = id => CORE.EVENTS.find(e => e.id === id);
  const link = l => '<a href="' + esc(l.url) + '" target="_blank" rel="noopener">' + esc(l.label) + "</a>";

  const STATUS = { confirmed: ["Confirmed", "st-confirmed"], claimed: ["Claimed, not confirmed", "st-claimed"], denied: ["Denied by company", "st-denied"] };
  const IMPACT = { exposed: ["Data exposed", "im-exposed"], none_reported: ["No data exposure reported", "im-none"], none: ["No data taken", "im-none"], unknown: ["Extent not yet known", "im-unknown"], not_known_taken: ["Exposed, not known to be taken", "im-unknown"] };
  const SEV = { 3: ["High", "sev-3", "Can lead to lost money or identity theft"], 2: ["Medium", "sev-2", "Can lead to stolen logins or card details"], 1: ["Low", "sev-1", "Mostly a nuisance"] };

  let selected = CORE.country().default_selected.slice();
  let showAllChips = false, showAllLatest = false, query = "";
  const CHIP_LIMIT = 12, LATEST_LIMIT = 8;

  function renderHeader() {
    const c = CORE.country();
    document.title = "Scam Forecast: " + c.name;
    $("country-name").textContent = c.name;
    $("pick-scope").textContent = "Recent breaches affecting " + c.people + ".";
    $("brand-search").placeholder = c.search_placeholder;
    $("msg-sender").placeholder = c.sender_placeholder;
    $("meta-line").textContent = "Updated " + fmtDate(CORE.UPDATED) + " · " + CORE.published().length + " incidents tracked in " + c.name;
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
      const on = selected.includes(e.id);
      return '<button type="button" class="chip" aria-pressed="' + on + '" data-id="' + esc(e.id) + '">' +
        '<span class="chip-dot t-' + CORE.tierOf(e) + '" aria-hidden="true"></span>' + esc(e.company) + "</button>";
    }).join("");
    const more = $("chips-more");
    if (query || list.length <= CHIP_LIMIT) more.hidden = true;
    else { more.hidden = false; more.textContent = showAllChips ? "Show fewer" : "Show all " + list.length + " companies"; }
  }

  function typeTags(types, cls) {
    return '<ul class="tags">' + types.map(t => '<li class="tag ' + (cls || "") + '">' + esc(CORE.TYPE_LABELS[t]) + "</li>").join("") + "</ul>";
  }

  function scamItem(i, open) {
    const p = i.pattern, s = SEV[p.severity];
    const basis = i.basis === "claimed" ? '<span class="basis">Based on unconfirmed claims</span>' : "";
    const fresh = i.isNew ? '<span class="fresh">Only from the combination</span>' : "";
    return '<details class="scam ' + s[1] + '"' + (open ? " open" : "") + '><summary>' +
      '<span class="scam-name">' + esc(p.name) + "</span>" +
      '<span class="scam-meta"><span class="sev ' + s[1] + '" title="' + esc(s[2]) + '">' + s[0] + " risk</span>" +
      '<span class="chan">' + esc(CORE.CHANNEL_LABELS[p.channel]) + "</span>" + basis + fresh + "</span></summary>" +
      '<div class="scam-body"><p>' + esc(p.description) + "</p>" +
      '<p class="label">Red flags</p><ul class="flags">' + p.red_flags.map(f => "<li>" + esc(f) + "</li>").join("") + "</ul>" +
      '<p class="label">What it tends to look like</p><p class="lure">' + esc(p.example_lure_summary) + "</p></div></details>";
  }

  function eventCard(e) {
    const st = STATUS[e.status], im = IMPACT[e.data_impact], f = CORE.forecastEvent(e);
    let h = '<article class="card" aria-labelledby="h-' + esc(e.id) + '">';
    h += '<header class="card-head"><div><h3 id="h-' + esc(e.id) + '">' + esc(e.company) + "</h3>" +
      '<p class="when">Reported ' + esc(evDate(e)) + (e.via_vendor ? " · via " + esc(e.via_vendor) : "") + (e.affected_count_text ? " · " + esc(e.affected_count_text) : "") + "</p></div>" +
      '<button type="button" class="remove" data-remove="' + esc(e.id) + '" aria-label="Remove ' + esc(e.company) + '">Remove</button></header>';
    const tier = CORE.tierOf(e), tierLabel = tier === "none" ? im[0] : (e.data_impact === "unknown" ? "Extent not yet known" : CORE.TIERS[tier].label);
    h += '<p class="badges"><span class="badge ' + st[1] + '">' + st[0] + '</span><span class="badge t-' + tier + '">' + tierLabel + "</span></p>";
    h += '<p class="summary">' + esc(e.summary) + "</p>";

    h += '<section class="block affected"><h4>Am I affected?</h4>';
    if (e.data_impact === "none" || e.data_impact === "none_reported") {
      h += "<p>" + (e.data_impact === "none" ? "The company says no personal data was taken, so there is nothing to check." : "No personal data exposure has been reported so far, so there is nothing to check yet.") + "</p>";
    } else {
      h += '<dl class="aff"><div><dt>Who was affected</dt><dd>' + esc(e.who_affected || (e.status === "claimed" ? "Not confirmed. The company has not said anyone's data was taken." : "The company has not said which customers were affected.")) + "</dd></div>" +
        "<div><dt>How you will know</dt><dd>" + (e.notification ? esc(e.notification) : "Look for a notice from the company itself, by email, letter or in its app.") +
        (e.notice_link ? " Official notice: " + link(e.notice_link) + "." : " We have not yet linked its official notice, so go to its website directly.") + "</dd></div></dl>";
      if (e.hibp_breach_id) h += '<p>You can check whether your email address was in this breach at <a href="https://haveibeenpwned.com/" target="_blank" rel="noopener">Have I Been Pwned</a>.</p>';
      h += '<p class="assume">' + (e.status === "claimed" || e.data_impact === "unknown"
        ? "This tool cannot check your personal details. Until the company says more, stay alert for the scams below."
        : "This tool cannot check your personal details. If you fit the description above and have not heard from the company, assume your details were included.") + "</p>";
    }
    h += "</section>";

    h += '<section class="block"><h4>What was taken</h4>';
    if (e.data_types.length) h += typeTags(e.data_types);
    else if (e.data_impact === "exposed") h += '<p class="quiet">The company has not listed the specific details.</p>';
    else if (e.data_impact === "unknown") h += '<p class="quiet">Not yet stated by the company.</p>';
    else h += '<p class="quiet">' + (e.data_impact === "none" ? "The company says no personal data was taken." : "No data exposure has been reported.") + "</p>";
    for (const g of e.extra_groups || []) h += '<p class="label">' + esc(g.label) + "</p>" + typeTags(g.types);
    if (e.data_notes) h += '<p class="note">' + esc(e.data_notes) + "</p>";
    if (e.not_exposed && e.not_exposed.length) h += "<h4>What wasn't</h4>" + typeTags(e.not_exposed, "tag-ok");
    h += "</section>";

    const hasClaims = e.attacker_claims || (e.claimed_data_types && e.claimed_data_types.length);
    if (!hasClaims && e.notes) h += '<section class="block"><h4>Latest</h4><p>' + esc(e.notes) + "</p></section>";
    if (hasClaims) {
      h += '<section class="block claims"><h4>Claimed, not confirmed</h4>';
      if (e.attacker_claims) h += "<p>" + esc(e.attacker_claims) + "</p>";
      if (e.claimed_data_types && e.claimed_data_types.length) h += typeTags(e.claimed_data_types, "tag-claim");
      if (e.notes) h += '<p class="note">' + esc(e.notes) + "</p>";
      h += "</section>";
    }
    if (e.observed_scams) h += '<section class="block seen"><h4>Already being seen</h4><p>' + esc(e.observed_scams) + "</p></section>";

    if (e.quotes && e.quotes.length) {
      const qs = e.quote_source || e.notice_link;
      h += '<section class="block words"><h4>In the company\u2019s words</h4>' + e.quotes.map(q => "<blockquote>" + esc(q) + "</blockquote>").join("") +
        '<p class="note">' + (qs ? link(qs) + ", " : "") + "read " + fmtDate(qs && qs.verified_at || e.updated_at) + ".</p></section>";
    }
    if (e.service_impact) {
      h += '<section class="block"><h4>What\u2019s working and what isn\u2019t</h4><ul class="svc">' + e.service_impact.items.map(i =>
        '<li class="' + (i[1] ? "up" : "down") + '"><span class="svc-state">' + (i[1] ? "Working" : "Not working") + "</span><span>" + esc(i[0]) + "</span></li>").join("") + "</ul>" +
        (e.service_impact.note ? '<p class="note">' + esc(e.service_impact.note) + "</p>" : "") +
        '<p class="note">According to the company, as of ' + fmtDate(e.service_impact.as_of) + ". This changes quickly, so check its page.</p></section>";
    }
    if (e.contact_rule) {
      h += '<section class="block"><h4>How the company says it will contact you</h4><p>' + esc(e.contact_rule.text) + "</p>" +
        (e.contact_rule.quote ? "<blockquote>" + esc(e.contact_rule.quote) + "</blockquote>" : "") + "</section>";
    }
    h += '<section class="block forecast"><h4>Scams to expect</h4>';
    if (f.note) h += '<p class="note">' + esc(f.note) + "</p>";
    h += f.items.slice(0, 3).map((i, n) => scamItem(i, n === 0)).join("");
    h += "</section>";

    h += '<p class="src">Source: ' + e.sources.map(link).join(", ");
    if (e.hibp_breach_id) h += ' · This breach is listed by <a href="https://haveibeenpwned.com/" target="_blank" rel="noopener">Have I Been Pwned</a>, where you can check your email address. Account count and breach date are from Have I Been Pwned.';
    h += "</p></article>";
    return h;
  }

  function renderCombined(evs) {
    const el = $("combined");
    if (evs.length < 2) { el.hidden = true; el.innerHTML = ""; return; }
    const c = CORE.combinedExposure(evs);
    if (!c.types.length && !c.claimed.length) { el.hidden = true; el.innerHTML = ""; return; }
    const tag = (x, cls) => '<li class="tag ' + (cls || "") + '">' + esc(CORE.TYPE_LABELS[x.type]) + (x.companies.length > 1 ? ' <span class="x">\u00d7' + x.companies.length + "</span>" : "") + "</li>";
    let h = '<h3 id="combined-h">Your combined exposure</h3>' +
      '<p class="cond">If you were included in all ' + c.contributing.length + " of these breaches (" + esc(c.contributing.join(", ")) + "), this is what is now out there about you between them. This tool cannot check whether you were.</p>";
    if (c.types.length) h += '<ul class="tags">' + c.types.map(x => tag(x)).join("") + "</ul>";
    if (c.claimed.length) h += '<p class="label">Claimed by attackers, not confirmed</p><ul class="tags">' + c.claimed.map(x => tag(x, "tag-claim")).join("") + "</ul>";
    if (c.newItems.length) {
      h += '<p class="label">Scams the combination makes possible</p><p class="note">No single company leaked enough for ' + (c.newItems.length === 1 ? "this" : "these") + ". Together they did.</p>" +
        c.newItems.slice(0, 3).map((i, n) => scamItem(i, n === 0)).join("");
    } else {
      h += '<p class="note">Combining these does not unlock a scam beyond the ones listed for each company below. The overlap still makes messages more convincing, because scammers can quote more of your details.</p>';
    }
    if (c.without.length) h += '<p class="note">Not counted, because no specific data has been confirmed: ' + esc(c.without.join(", ")) + ".</p>";
    el.innerHTML = h; el.hidden = false;
  }

  function renderResults() {
    const evs = selected.map(byId).filter(Boolean);
    $("results-empty").hidden = evs.length > 0;
    renderCombined(evs);
    $("results").innerHTML = evs.map(eventCard).join("");
    const stepsEl = $("steps-section");
    if (!evs.length) { stepsEl.hidden = true; return; }
    stepsEl.hidden = false;
    const multi = evs.length > 1;
    $("steps-sub").textContent = multi ? "Combined for the " + evs.length + " companies you picked. Each step appears once." : "Based on what was taken from " + evs[0].company + ".";
    const PR = { 1: "Do first", 2: "This week", 3: "Good practice" };
    $("steps").innerHTML = CORE.stepsFor(evs).map(s => {
      const why = multi && s.why.size ? '<span class="why">' + esc(Array.from(s.why).join(", ")) + "</span>" : "";
      const pre = s.precaution ? '<span class="basis">Precaution, based on unconfirmed claims</span>' : "";
      return '<li class="step p' + s.step.priority + '"><span class="prio">' + PR[s.step.priority] + "</span><div><p>" + esc(s.step.text) +
        (s.step.link ? " " + link(s.step.link) : "") + "</p>" + (why || pre ? '<p class="step-meta">' + why + pre + "</p>" : "") + "</div></li>";
    }).join("");
  }

  const customSel = new Set();
  function stepLi(s, multi) {
    const PR = { 1: "Do first", 2: "This week", 3: "Good practice" };
    return '<li class="step p' + s.step.priority + '"><span class="prio">' + PR[s.step.priority] + "</span><div><p>" + esc(s.step.text) + (s.step.link ? " " + link(s.step.link) : "") + "</p></div></li>";
  }
  function renderCustom() {
    $("custom-types").innerHTML = CORE.CUSTOM_GROUPS.map(g => '<p class="label">' + esc(g[0]) + '</p><div class="chips">' + g[1].map(t =>
      '<button type="button" class="chip" data-ctype="' + t + '" aria-pressed="' + customSel.has(t) + '">' + esc(CORE.TYPE_LABELS[t]) + "</button>").join("") + "</div>").join("");
    const r = CORE.customForecast(Array.from(customSel)), out = $("custom-out");
    if (!r) { out.innerHTML = ""; return; }
    out.innerHTML = '<article class="card"><header class="card-head"><div><h3>From your notice</h3><p class="date">' + customSel.size + (customSel.size === 1 ? " item" : " items") + " ticked</p></div></header>" +
      '<section class="block forecast"><h4>Scams to expect</h4>' + (r.forecast.note ? '<p class="note">' + esc(r.forecast.note) + "</p>" : "") +
      r.forecast.items.slice(0, 4).map((i, n) => scamItem(i, n === 0)).join("") + "</section>" +
      '<section class="block"><h4>Do this today</h4><ol class="steps-inline">' + r.steps.map(s => stepLi(s)).join("") + "</ol></section>" +
      '<p class="src">Nothing you tick leaves this page. This works for any breach, in any country; the steps and reporting links are ' + esc(CORE.country().adjective) + '.</p></article>';
  }

  function renderLatest() {
    const all = CORE.published();
    const list = showAllLatest ? all : all.slice(0, LATEST_LIMIT);
    $("latest").innerHTML = list.map(e => {
      const tr = CORE.tierOf(e), im = ["t-" + tr, tr === "none" ? IMPACT[e.data_impact][0] : (e.data_impact === "unknown" ? "Extent not yet known" : CORE.TIERS[tr].label)];
      return '<li><button type="button" class="latest-row" data-id="' + esc(e.id) + '"><span class="l-date">' + esc(e.date_precision === "month" ? e.date_label.replace(" 2026", "") : fmtDate(e.date).replace(" 2026", "")) + "</span>" +
        '<span class="l-name">' + esc(e.company) + '</span><span class="badge small ' + im[0] + '">' + im[1] + "</span></button></li>";
    }).join("");
    $("latest-more").textContent = showAllLatest ? "Show fewer" : "Show all " + all.length;
  }

  function renderCheck(r) {
    const out = $("check-out");
    if (r.error) { out.innerHTML = '<p class="check-error" role="alert">' + esc(r.error) + "</p>"; return; }
    let h = '<div class="verdict ' + (r.signal_count ? "has-signals" : "no-signals") + '"><p class="verdict-line">' + esc(r.verdict) + "</p>";
    if (r.risk_signals.length) h += '<ul class="signals">' + r.risk_signals.map(s => "<li>" + esc(s.label) + "</li>").join("") + "</ul>";
    h += "</div>";
    if (r.matched_patterns.length) h += '<p class="label">Looks like</p>' + r.matched_patterns.map(p => scamItem({ pattern: p, basis: "" }, false)).join("");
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

  document.addEventListener("click", ev => {
    const t = ev.target.closest("button");
    if (!t) return;
    if (t.dataset.remove) return toggle(t.dataset.remove);
    if (t.dataset.id) {
      const jump = t.dataset.jump || t.classList.contains("latest-row");
      toggle(t.dataset.id, !!jump);
      if (jump) { const el = document.getElementById("h-" + t.dataset.id); if (el) el.scrollIntoView({ behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth", block: "start" }); }
      return;
    }
    if (t.dataset.ctype) { customSel.has(t.dataset.ctype) ? customSel.delete(t.dataset.ctype) : customSel.add(t.dataset.ctype); return renderCustom(); }
    if (t.id === "custom-clear") { customSel.clear(); return renderCustom(); }
    if (t.id === "chips-more") { showAllChips = !showAllChips; renderChips(); }
    if (t.id === "latest-more") { showAllLatest = !showAllLatest; renderLatest(); }
    if (t.id === "check-example") { $("msg-text").value = "Woolworths: your Everyday Rewards points expire today. Redeem now at http://everyday-rewards-points.co/claim"; $("msg-sender").value = ""; $("msg-count").textContent = $("msg-text").value.length + " / " + CORE.MAX_MESSAGE; $("msg-text").focus(); }
    if (t.id === "check-clear") { $("msg-text").value = ""; $("msg-sender").value = ""; $("msg-count").textContent = "0 / " + CORE.MAX_MESSAGE; $("check-out").innerHTML = ""; }
  });
  $("brand-search").addEventListener("input", ev => { query = ev.target.value; renderChips(); });
  $("search-form").addEventListener("submit", ev => { ev.preventDefault(); const m = CORE.matchCompany(query); if (m.kind === "match") toggle(m.events[0].id, true); else if (m.kind === "vendor") m.events.forEach(e => toggle(e.id, true)); });
  $("check-form").addEventListener("submit", ev => { ev.preventDefault(); renderCheck(CORE.checkMessage($("msg-text").value, $("msg-sender").value)); });
  $("msg-text").addEventListener("input", ev => { $("msg-count").textContent = ev.target.value.length + " / " + CORE.MAX_MESSAGE; });

  $("report-links").innerHTML = CORE.country().playbook.report_channels.map(l => "<li>" + link(l) + "</li>").join("");
  renderHeader(); renderChips(); renderResults(); renderLatest(); renderCustom();
})();
