// Page logic: reads the symptoms, asks the missing questions, shows the 6-part analysis.
(function () {
  "use strict";
  const { STR, OTC_TEXT, WARN_TEXT, BLOCK_TEXT } = window.SA_I18N;
  const DATA = window.SA_DATA;
  const engine = window.SA_ENGINE.createEngine(DATA, window.SA_KNOWLEDGE);
  const $ = sel => document.querySelector(sel);
  const out = $("#output");

  const state = { text: "", lang: "en", form: {}, exclude: [], stage: "idle", result: null };

  // ---------- helpers ----------
  const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const t = (key, vars) => {
    let s = (STR[state.lang] && STR[state.lang][key]) || STR.en[key] || key;
    for (const [k, v] of Object.entries(vars || {})) s = s.replace("{" + k + "}", v);
    return s;
  };
  const label = c => (c.label && (c.label[state.lang] || c.label.en)) || c.id;
  const conceptLabel = id => label(engine.conceptById[id]);

  function applyStaticText() {
    document.documentElement.lang = state.lang === "ur" ? "ur" : "en";
    document.querySelectorAll("[data-t]").forEach(el => { const v = t(el.dataset.t); if (v) el.textContent = v; });
    const dir = state.lang === "ur" ? "rtl" : "ltr";
    $(".ask").dir = dir;
    $(".hero-copy").dir = dir;
    $("#symptoms").placeholder = t("placeholder");
  }
  function openWorkspace(focusInput) {
    const card = $("#analyzer");
    if (card.hidden) card.hidden = false;
    if (focusInput) $("#symptoms").focus();
  }
  function resolveLang(text) {
    const pick = $("#lang").value;
    const detected = pick === "auto" ? engine.detectLanguage(text) : pick;
    return detected === "ur" ? "en" : detected;
  }

  // ---------- main actions ----------
  function startAnalysis() {
    openWorkspace(false);
    const text = $("#symptoms").value.trim();
    if (!text) { $("#symptoms").focus(); return; }
    state.text = text;
    state.lang = resolveLang(text);
    state.form = {};
    state.exclude = [];
    state.result = engine.analyze(text, {}, {});
    state.stage = "analysis";
    applyStaticText();
    render();
    out.scrollIntoView({ behavior: "smooth", block: "start" });
  }
  function rerun() {
    state.result = engine.analyze(state.text, state.form, { exclude: state.exclude });
    render();
  }

  // ---------- rendering ----------
  function render() {
    const r = state.result;
    if (!r) { out.innerHTML = ""; return; }
    const dir = state.lang === "ur" ? "rtl" : "ltr";
    let html = "";
    if (r.emergencies.length) html += renderEmergency(r);
    html += renderUnderstood(r);
    if (!r.found.length) {
      html += `<section class="card" dir="${dir}"><p class="notice warn">${esc(t("nothingFound"))}</p></section>`;
    } else if (r.found.every(c => c.id === "selfharm")) {
      // nothing medical to rank; the emergency message above is the answer
    } else {
      html += renderAnalysis(r);
    }
    out.innerHTML = html;
    out.querySelectorAll("section, div.card").forEach(el => { if (!el.dir) el.dir = dir; });
    bindOutput();
  }

  function renderEmergency(r) {
    return `<section class="card emergency" role="alert">
      <h2>&#9888; ${esc(t("emTitle"))}</h2>
      <p class="call">${esc(t("emCall"))}</p>
      <ul>${r.emergencies.map(k => `<li>${esc(t("em_" + k))}</li>`).join("")}</ul>
    </section>`;
  }

  function renderUnderstood(r) {
    if (!r.found.length && !r.negated.length) return "";
    const chips = r.found.map(c => `<button class="chip found" type="button" data-remove="${c.id}" title="${esc(c.phrase)}">${esc(label(c))} <span class="x">&times;</span></button>`).join(" ");
    const neg = r.negated.map(c => `<span class="chip neg" title="${esc(c.phrase)}">${esc(label(c))}</span>`).join(" ");
    return `<section class="card">
      <h2>${esc(t("understood"))}</h2>
      <div class="examples">${chips} ${neg}</div>
      <p class="small">${esc(t("removeHint"))}</p>
    </section>`;
  }

  // ----- analysis -----
  function factsLine(f) {
    const parts = [];
    if (f.age !== undefined) parts.push(`${f.age} ${t("yearsShort")}`);
    if (f.sex) parts.push(t(f.sex));
    if (f.weightKg) parts.push(`${f.weightKg} ${t("kg")}`);
    if (f.pregnant) parts.push(t("pregnantOpt"));
    if (f.breastfeeding) parts.push(t("breastfeedingOpt"));
    if (f.durationDays !== undefined) parts.push(`${t("qDuration")} ${f.durationDays < 1 ? t("hours") : Math.round(f.durationDays) + " d"}`);
    if (f.severity) parts.push(t(f.severity));
    if (f.worsening === "yes") parts.push(t("worse"));
    if (f.tempC !== undefined) parts.push(`${f.tempC} °C (${Math.round((f.tempC * 9 / 5 + 32) * 10) / 10} °F)`);
    if (f.conditions) parts.push(`${t("qConditions")}: ${f.conditions}`);
    if (f.medicines) parts.push(`${t("qMedicines")}: ${f.medicines}`);
    if (f.allergies) parts.push(`${t("qAllergies")}: ${f.allergies}`);
    return parts.map(esc).join(" · ");
  }

  function renderAnalysis(r) {
    const f = r.facts, cands = r.candidates;
    let h = "";
    if (state.lang !== "en" && t("detailsInEnglish")) h += `<p class="notice info">${esc(t("detailsInEnglish"))}</p>`;

    // 1. Summary
    h += `<section class="card"><h2>${esc(t("s1"))}</h2>
      <p>${esc(t("summaryLead"))} <strong>${r.found.filter(c => c.id !== "selfharm").map(c => esc(label(c))).join(", ")}</strong>${r.negated.length ? ` <span class="small">(${esc(t("notSymptom"))}: ${r.negated.map(c => esc(label(c))).join(", ")})</span>` : ""}.</p>
      ${factsLine(f) ? `<p class="small">${esc(t("summaryFacts"))} ${factsLine(f)}</p>` : ""}
      ${r.certainty !== "ok" && r.certainty !== "none" ? `<p class="notice warn">${esc(t("cert_" + r.certainty))}</p>` : ""}
    </section>`;

    // 2. Possible conditions
    h += `<section class="card"><h2>${esc(t("s2"))}</h2>`;
    if (!cands.length) h += `<p class="notice warn">${esc(t("cert_poorfit"))}</p>`;
    for (const c of cands) {
      const d = c.disease;
      h += `<div class="cand">
        <div class="cand-head"><strong>${esc(d.name)}</strong>
          <span class="badges"><span class="badge ${c.likelihood}">${esc(t("likelihood"))}: ${esc(t(c.likelihood))}</span><span class="badge u-${esc(d.urgency)}">${esc(t("urgency_" + d.urgency))}</span></span></div>
        <div class="meter" title="${esc(t("likelihood"))}"><span style="width:${Math.max(4, Math.round(c.probability * 100))}%"></span></div>
        <dl>
          <dt>${esc(t("fits"))}</dt><dd>${c.matched.map(id => esc(conceptLabel(id))).join(", ")}</dd>
          ${c.notExplained.length ? `<dt>${esc(t("notFit"))}</dt><dd>${c.notExplained.map(id => esc(conceptLabel(id))).join(", ")}</dd>` : ""}
          ${c.notMentioned.length ? `<dt>${esc(t("notMentioned"))}</dt><dd>${c.notMentioned.map(esc).join("; ")}</dd>` : ""}
        </dl>
      </div>`;
    }
    h += `<p class="small">${esc(t("possibleNote"))}</p>`;
    if (r.notCovered.length) h += `<p class="notice info">${esc(t("notCoveredTitle"))} ${r.notCovered.map(k => esc(t("nc_" + k))).join("; ")}.</p>`;
    h += `</section>`;

    // 3. How to diagnose
    if (cands.length) {
      h += `<section class="card"><h2>${esc(t("s3"))}</h2>`;
      for (const c of cands) {
        h += `<div class="cand">
          <div class="cand-head"><strong>${esc(c.disease.name)}</strong><span class="badge u-${esc(c.disease.urgency)}">${esc(t("urgency_" + c.disease.urgency))}</span></div>
          <p style="margin:8px 0 4px"><strong>${esc(t("howChecked"))}:</strong> ${esc(c.disease.howChecked)}</p>
          <p class="small" style="margin:0"><strong>${esc(t("doctorMayAsk"))}:</strong> ${esc(c.disease.doctorMayAsk)}</p>
        </div>`;
      }
      h += `</section>`;
    }

    // 4. Treatment guidance & Prescription
    h += `<section class="card"><h2>${esc(t("s4"))}</h2>`;
    h += `<h3>${esc(t("homeCare"))}</h3><ul>${cands.slice(0, 3).map(c => `<li><strong>${esc(t("forThisCondition", { name: c.disease.name }))}</strong> ${esc(c.disease.care)}</li>`).join("")}</ul>`;
    h += renderOtc(r.otc);
    h += `<h3>${esc(t("rxTitle"))} <span class="badge rx">${esc(t("rxTag"))}</span></h3><ul>${cands.map(c => `<li><strong>${esc(c.disease.name)}:</strong> ${esc(r.treatmentTypes[c.disease.id])}</li>`).join("")}</ul>
      <p class="small">${esc(t("rxNote"))}</p>
      <details class="known" style="margin-top:14px">
        <summary><strong>${esc(t("rxPadTitle"))}</strong></summary>
        <p class="small" style="margin:6px 0 10px">${esc(t("rxPadNote"))}</p>
        <div class="qgrid">
          <label><span>${esc(t("rxMed"))}</span><input type="text" placeholder=""></label>
          <label><span>${esc(t("rxStrength"))}</span><input type="text" placeholder=""></label>
          <label><span>${esc(t("rxForm"))}</span><input type="text" placeholder=""></label>
          <label><span>${esc(t("rxDose"))}</span><input type="text" placeholder=""></label>
          <label><span>${esc(t("rxTimes"))}</span><input type="text" placeholder=""></label>
          <label><span>${esc(t("rxTiming"))}</span><input type="text" placeholder=""></label>
          <label><span>${esc(t("rxDays"))}</span><input type="text" placeholder=""></label>
          <label><span>${esc(t("rxInstr"))}</span><input type="text" placeholder=""></label>
          <label><span>${esc(t("rxDoc"))}</span><input type="text" placeholder=""></label>
          <label><span>${esc(t("rxPmdc"))}</span><input type="text" placeholder=""></label>
        </div>
      </details>
    </section>`;

    // 5. Doctor suggestion
    const dv = r.doctor;
    const lvlClass = { now: "now", "24h": "h24", days: "days", selfcare: "selfcare" }[dv.level];
    h += `<section class="card"><h2>${esc(t("s5"))}</h2>
      <div class="level ${lvlClass}">${esc(t("level_" + dv.level))}</div>
      <p>${esc(t("levelExplain_" + dv.level))}</p>
      <p><strong>${esc(t("seeSpecialist"))}:</strong> ${esc(dv.specialist)}${dv.others.length ? ` &nbsp;·&nbsp; <span class="small">${esc(t("alsoConsider"))}: ${dv.others.map(esc).join(", ")}</span>` : ""}</p>
      ${dv.groups.includes("child") ? `<p class="notice info">${esc(t("childNote"))}</p>` : ""}
      ${dv.groups.includes("pregnant") || dv.groups.includes("breastfeeding") ? `<p class="notice info">${esc(t("pregnancyNote"))}</p>` : ""}
      ${renderFinder(dv)}
    </section>`;

    // 6. Warning signs
    h += `<section class="card"><h2>${esc(t("s6"))}</h2><p>${esc(t("generalWarnings"))}</p>
      <ul>${cands.slice(0, 3).map(c => `<li><strong>${esc(t("forThisCondition", { name: c.disease.name }))}</strong> ${esc(c.disease.warning)}</li>`).join("")}</ul>
      <div class="row no-print"><button class="ghost" type="button" id="printBtn">${esc(t("print"))}</button></div>
    </section>`;
    return h;
  }

  function renderOtc(o) {
    let h = `<h3>${esc(t("otcTitle"))}</h3>`;
    if (o.askFirst) h += `<p class="notice warn">${esc(t("otcAskFirst", { groups: o.groups.map(g => t("group_" + g)).join(", ") }))}</p>`;
    else if (o.ageUnknown && o.items.some(i => !i.safeForAll)) h += `<p class="notice info">${esc(t("otcAgeUnknown"))}</p>`;
    if (o.items.length) {
      h += `<p class="small">${esc(t("otcLabel"))}</p><ul class="otc">${o.items.map(it => {
        const txt = OTC_TEXT[it.name] || {};
        const warns = (it.warn || []).map(w => `<li>${esc(WARN_TEXT[w] || w)}</li>`).join("");
        return `<li>${esc(txt[state.lang] || txt.en || it.name)}${warns ? `<ul class="warns">${warns}</ul>` : ""}</li>`;
      }).join("")}</ul>`;
    } else if (!o.askFirst) h += `<p>${esc(t("otcNone"))}</p>`;
    for (const b of o.blocked) h += `<p class="notice danger">${esc(BLOCK_TEXT[b] || b)}</p>`;
    h += `<p class="notice danger">${esc(t("otcNever"))}</p>`;
    return h;
  }

  function renderFinder(dv) {
    if (dv.level === "now") return "";
    const specs = [...new Set([dv.specialist, ...dv.others, "General Physician"])].filter(s => (DATA.specialties[s] || 0) > 0);
    const saved = localStorage.getItem("sa_city") || "";
    return `<div class="finder no-print">
      <strong>${esc(t("findDoctor"))}</strong>
      <div class="row">
        <label>${esc(t("city"))} <select id="fCity"><option value="">${esc(t("allCities"))}</option>${DATA.cities.map(c => `<option ${c === saved ? "selected" : ""}>${esc(c)}</option>`).join("")}</select></label>
        <label>${esc(t("specialty"))} <select id="fSpec">${specs.map(s => `<option>${esc(s)}</option>`).join("")}</select></label>
        <button class="primary" type="button" id="fGo">${esc(t("search"))}</button>
      </div>
      <div id="fResults"></div>
    </div>`;
  }
  function showDoctors() {
    const city = $("#fCity").value, spec = $("#fSpec").value;
    localStorage.setItem("sa_city", city);
    const res = engine.findDoctors(spec, city, 8);
    const box = $("#fResults");
    if (!res.total) { box.innerHTML = `<p class="small">${esc(t("noDoctors"))}</p>`; return; }
    box.innerHTML = `<p class="small">${esc(t("showing", { n: res.list.length, total: res.total }))} · ${esc(t("doctorListNote"))}</p>
      <ul class="doclist">${res.list.map(d => `<li><strong>${esc(d.n)}</strong> · ${esc(d.s.join(", "))}<br><span class="small">${esc([d.h, d.a, d.r, d.c].filter(Boolean).join(", "))}</span></li>`).join("")}</ul>`;
  }

  // ---------- events ----------
  function bindOutput() {
    out.querySelectorAll("[data-remove]").forEach(b => b.addEventListener("click", () => { state.exclude.push(b.dataset.remove); rerun(); }));
    const go = $("#fGo");
    if (go) { go.addEventListener("click", showDoctors); if ($("#fCity").value) showDoctors(); }
    const pr = $("#printBtn");
    if (pr) pr.addEventListener("click", () => window.print());
  }

  // Flat-vector medical illustration matching Design tempelate.png
  function renderHeroArt() {
    const svg = $("#heroSvg");
    if (!svg) return;
    svg.innerHTML = `
      <!-- Floating plus & hearts -->
      <path d="M52 24h16v18h18v16H68v18H52V58H34V42h18V24z" fill="#4b89bc"/>
      <path d="M476 28c-6-9-20-7-22 4-2-11-16-13-22-4-7 10-1 25 22 36 23-11 29-26 22-36z" fill="#c7d8e8"/>
      <path d="M500 32c-5-7-16-5-18 3-2-8-13-10-18-3-5 8 0 19 18 28 18-9 23-20 18-28z" fill="#d9e5f0" opacity="0.85"/>
      <path d="M396 32c-3-4-9-3-10 2-1-5-7-6-10-2-3 4 0 10 10 15 10-5 13-11 10-15z" fill="#cbdbe9"/>

      <!-- Syringe accent (bottom-left of hero illustration) -->
      <g transform="translate(36 458) rotate(-62)">
        <rect x="0" y="10" width="84" height="22" rx="4" fill="#d8e3ee"/>
        <rect x="6" y="10" width="26" height="22" rx="3" fill="#4b89bc"/>
        <rect x="84" y="16" width="22" height="10" rx="2" fill="#9fb6cc"/>
        <rect x="106" y="19" width="26" height="4" fill="#6f879e"/>
        <rect x="-18" y="17" width="18" height="8" rx="2" fill="#b4c7da"/>
        <rect x="-24" y="8" width="6" height="26" rx="3" fill="#93acc4"/>
      </g>

      <!-- Medicine cabinet -->
      <g transform="translate(188 74)">
        <rect x="0" y="0" width="334" height="426" rx="6" fill="#6f879d"/>
        <rect x="18" y="18" width="286" height="408" fill="#a8c3da"/>
        <path d="M18 110 L210 18 L272 18 L18 172 Z" fill="#ffffff" opacity="0.18"/>
        <path d="M18 220 L304 42 L304 92 L18 270 Z" fill="#ffffff" opacity="0.14"/>
        <!-- Shelves -->
        <rect x="18" y="138" width="286" height="8" fill="#6f879d"/>
        <rect x="18" y="252" width="286" height="8" fill="#6f879d"/>
        <rect x="18" y="366" width="286" height="8" fill="#6f879d"/>
        <!-- Shelf 1 bottles -->
        <g transform="translate(34 86)">
          <rect x="0" y="14" width="28" height="38" rx="5" fill="#d99152"/><rect x="5" y="4" width="18" height="10" rx="2" fill="#e9c89d"/><rect x="4" y="22" width="20" height="20" rx="2" fill="#ffffff"/>
          <rect x="38" y="8" width="32" height="44" rx="5" fill="#6ea7d1"/><rect x="44" y="0" width="20" height="8" rx="2" fill="#d8e7f4"/><rect x="43" y="18" width="22" height="22" rx="2" fill="#ffffff"/>
          <rect x="148" y="10" width="30" height="42" rx="5" fill="#f0d98c"/><rect x="153" y="2" width="20" height="8" rx="2" fill="#d99152"/><rect x="153" y="20" width="20" height="20" rx="2" fill="#ffffff"/>
          <rect x="188" y="12" width="28" height="40" rx="5" fill="#82b4d9"/><rect x="193" y="3" width="18" height="9" rx="2" fill="#e8eff6"/><rect x="192" y="20" width="20" height="20" rx="2" fill="#ffffff"/>
          <rect x="226" y="6" width="32" height="46" rx="5" fill="#d9a05b"/><rect x="232" y="-2" width="20" height="8" rx="2" fill="#f3dfb8"/><rect x="231" y="16" width="22" height="24" rx="2" fill="#ffffff"/>
        </g>
        <!-- Shelf 2 bottles -->
        <g transform="translate(184 200)">
          <rect x="0" y="10" width="30" height="42" rx="5" fill="#77add6"/><rect x="5" y="1" width="20" height="9" rx="2" fill="#e8eff6"/><rect x="5" y="20" width="20" height="20" rx="2" fill="#ffffff"/>
          <rect x="38" y="14" width="28" height="38" rx="5" fill="#e8c374"/><rect x="43" y="5" width="18" height="9" rx="2" fill="#ffffff"/><rect x="42" y="22" width="20" height="18" rx="2" fill="#ffffff"/>
          <rect x="74" y="6" width="32" height="46" rx="5" fill="#86b99c"/><rect x="80" y="-2" width="20" height="8" rx="2" fill="#d8ebdf"/><rect x="79" y="18" width="22" height="22" rx="2" fill="#ffffff"/>
        </g>
        <!-- Shelf 3 bottles -->
        <g transform="translate(194 314)">
          <rect x="0" y="8" width="30" height="44" rx="5" fill="#df8857"/><rect x="5" y="0" width="20" height="8" rx="2" fill="#f5d9bf"/><rect x="5" y="18" width="20" height="20" rx="2" fill="#ffffff"/>
          <rect x="38" y="12" width="30" height="40" rx="5" fill="#79af8f"/><rect x="43" y="4" width="20" height="8" rx="2" fill="#e8eff6"/><rect x="43" y="22" width="20" height="18" rx="2" fill="#ffffff"/>
        </g>
      </g>

      <!-- Doctor with mask, stethoscope, clipboard and bottle -->
      <g transform="translate(150 160)">
        <!-- Coat & body -->
        <path d="M126 146 C92 146 66 172 58 214 L42 340 L256 340 L246 210 C240 170 214 146 178 146 Z" fill="#ffffff"/>
        <path d="M124 146 L154 218 L182 146 Z" fill="#d7e4f1"/>
        <path d="M148 156 L160 156 L164 202 L154 218 L144 202 Z" fill="#2c445c"/>
        <!-- Stethoscope -->
        <path d="M114 146 C100 185 112 228 148 232 C184 236 206 196 190 146" stroke="#3c4c5c" stroke-width="6" stroke-linecap="round" fill="none"/>
        <circle cx="110" cy="222" r="11" fill="#8fa5ba" stroke="#3c4c5c" stroke-width="3"/>
        <circle cx="196" cy="212" r="6" fill="#8fa5ba"/>
        <!-- Head, hair, mask -->
        <rect x="136" y="124" width="34" height="32" rx="10" fill="#f6c7ab"/>
        <circle cx="154" cy="92" r="46" fill="#f6c7ab"/>
        <path d="M106 86 C104 42 138 22 174 28 C206 34 216 68 202 96 C192 76 176 62 152 62 C132 62 120 74 106 86 Z" fill="#111318"/>
        <circle cx="198" cy="94" r="10" fill="#f6c7ab"/>
        <circle cx="136" cy="84" r="4" fill="#111318"/>
        <circle cx="164" cy="84" r="4" fill="#111318"/>
        <path d="M116 96 C116 96 138 92 162 94 C180 96 190 100 190 100 C186 124 166 134 146 134 C126 134 116 118 116 96 Z" fill="#ffffff" stroke="#d5e2ef" stroke-width="2"/>
        <path d="M124 106 h52 M126 116 h46" stroke="#d5e2ef" stroke-width="2" stroke-linecap="round"/>

        <!-- Clipboard in left hand -->
        <g transform="translate(-44 176) rotate(-10)">
          <rect x="0" y="14" width="114" height="148" rx="8" fill="#8c6747"/>
          <rect x="28" y="4" width="58" height="20" rx="5" fill="#c7ced6"/>
          <rect x="10" y="28" width="94" height="122" rx="4" fill="#a07754"/>
        </g>
        <!-- Hands & medicine bottle -->
        <rect x="52" y="128" width="44" height="58" rx="10" fill="#d9873d"/>
        <rect x="58" y="116" width="32" height="14" rx="4" fill="#e6c69c"/>
        <rect x="59" y="140" width="30" height="32" rx="3" fill="#ffffff"/>
        <circle cx="52" cy="158" r="18" fill="#f6c7ab"/>
        <circle cx="62" cy="242" r="20" fill="#f6c7ab"/>
        <!-- Pocket -->
        <path d="M188 286 h44 v28 c0 12-10 20-22 20s-22-8-22-20z" fill="#dbe3ee"/>
      </g>
    `;
  }

  $("#beginBtn").addEventListener("click", () => {
    openWorkspace(true);
    $("#analyzer").scrollIntoView({ behavior: "smooth", block: "start" });
  });
  $("#backTopBtn").addEventListener("click", () => window.scrollTo({ top: 0, behavior: "smooth" }));

  $("#analyzeBtn").addEventListener("click", startAnalysis);
  $("#symptoms").addEventListener("keydown", e => { if (e.key === "Enter" && (e.ctrlKey || e.metaKey)) startAnalysis(); });
  $("#clearBtn").addEventListener("click", () => { $("#symptoms").value = ""; state.result = null; state.stage = "idle"; render(); $("#symptoms").focus(); });
  document.querySelectorAll(".ex").forEach(b => b.addEventListener("click", () => { $("#symptoms").value = b.textContent; startAnalysis(); }));
  $("#lang").addEventListener("change", () => {
    state.lang = resolveLang($("#symptoms").value || "");
    applyStaticText();
    render();
  });

  renderHeroArt();
  applyStaticText();
})();
