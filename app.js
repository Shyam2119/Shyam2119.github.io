/* Renders the portfolio from data.js. You normally never need to edit this file. */
{
const P = window.PORTFOLIO;
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = v => String(v ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
const store = {
  get(k) { try { return JSON.parse(localStorage.getItem(k)); } catch { return null; } },
  set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} }
};
const ghUrl = `https://github.com/${P.github}`;
const TAGS = { all: "All", rag: "RAG", agents: "Agents", web: "Full-stack", ml: "Applied ML" };
const LANG = { Python: "#3572A5", JavaScript: "#e9cf3c", TypeScript: "#3178c6", HTML: "#e34c26", CSS: "#563d7c", "Jupyter Notebook": "#DA5B0B", Java: "#b07219" };

/* ---------- Identity, hero, contact ---------- */
function identity() {
  const set = (id, prop, val) => { const el = document.getElementById(id); if (el && val) el[prop] = val; };
  set("navName", "textContent", P.name);
  set("heroName", "textContent", P.name);
  if (P.nameTelugu) set("heroTe", "textContent", P.nameTelugu); else $("#heroTe").hidden = true;
  set("heroIntro", "textContent", P.intro);
  set("heroOpen", "textContent", P.availability);
  set("photo", "src", P.photo);
  set("photo", "alt", `Portrait of ${P.name}`);
  for (const id of ["ghBtn", "ctGh"]) set(id, "href", ghUrl);
  for (const id of ["liBtn", "ctLi"]) set(id, "href", P.linkedin);
  set("mailLink", "href", `mailto:${P.email}`);
  set("mailLink", "textContent", P.email);
  set("footName", "textContent", `© ${new Date().getFullYear()} ${P.name}`);
  set("footLoc", "textContent", P.location);
  if (P.resume) { const cv = $("#cvBtn"); cv.href = P.resume; cv.hidden = false; }
  $("#statCerts").textContent = P.certifications.length;

  const h1 = $("#heroTitle");
  h1.textContent = P.headline;
  scramble(h1, P.headline);

  $("#focus").innerHTML = P.focus.map(f =>
    `<li><button type="button" data-filter="${esc(f.filter)}"><strong>${esc(f.label)}</strong><span>${esc(f.note)}</span></button></li>`).join("");
  $("#focus").addEventListener("click", e => {
    const b = e.target.closest("[data-filter]"); if (!b) return;
    setFilter(b.dataset.filter);
    $("#work").scrollIntoView({ behavior: reduced ? "auto" : "smooth" });
  });

  $("#copyMail").addEventListener("click", async () => {
    const msg = $("#copyMsg");
    try { await navigator.clipboard.writeText(P.email); msg.textContent = "Copied"; }
    catch { msg.textContent = "Select the address above to copy it"; }
    setTimeout(() => (msg.textContent = ""), 2500);
  });
}

/* One orchestrated moment: the headline resolves from noise on load. */
function scramble(el, text) {
  if (reduced) return;
  el.setAttribute("aria-label", text);
  const glyphs = "abcdefghijklmnopqrstuvwxyz<>/{}[]=+*";
  const start = performance.now(), dur = 1100;
  const tick = now => {
    const t = Math.min(1, (now - start) / dur);
    const done = Math.floor(t * text.length);
    let out = text.slice(0, done);
    for (let i = done; i < text.length; i++) out += text[i] === " " ? " " : glyphs[(Math.random() * glyphs.length) | 0];
    el.textContent = out;
    if (t < 1) requestAnimationFrame(tick); else { el.textContent = text; el.removeAttribute("aria-label"); }
  };
  requestAnimationFrame(tick);
}

/* ---------- Featured projects ---------- */
let filter = "all";
function projects() {
  const used = new Set(P.projects.flatMap(p => p.tags));
  $("#chips").innerHTML = Object.entries(TAGS).filter(([k]) => k === "all" || used.has(k))
    .map(([k, v]) => `<button class="chip" type="button" data-tag="${k}" aria-pressed="${k === filter}">${v}</button>`).join("");
  $("#chips").addEventListener("click", e => { const b = e.target.closest("[data-tag]"); if (b) setFilter(b.dataset.tag); });

  $("#projects").innerHTML = P.projects.map(p => {
    const metrics = (p.metrics || []).length
      ? `${p.metrics.map(m => `<div class="bar"><div><span>${esc(m.label)}</span><span class="mono">${esc(m.value)}%</span></div>
           <div class="track" role="img" aria-label="${esc(m.label)}: ${esc(m.value)} percent${m.base != null ? `, up from ${esc(m.base)} percent` : ""}">
           <div class="fill" data-w="${+m.value}"></div>${m.base != null ? `<span class="base" style="left:${+m.base}%"></span>` : ""}</div></div>`).join("")}
         ${p.metricsNote ? `<small>${esc(p.metricsNote)}</small>` : ""}`
      : p.images?.[0]
        ? `<img class="shot" src="${esc(p.images[0].src)}" alt="${esc(p.images[0].alt)}" loading="lazy">`
        : `<ul>${p.points.slice(0, 3).map(x => `<li>${esc(x)}</li>`).join("")}</ul>`;
    return `<article class="proj" id="p-${esc(p.id)}" data-tags="${esc(p.tags.join(" "))}">
      <div class="panel t-${esc(p.tone || "paper")}">
        <div><span class="k">${esc(p.kicker)}</span><h3>${esc(p.title)}</h3></div>
        <p class="stack">${esc(p.stack.join(", "))}</p>
      </div>
      <div class="body">
        <div><p>${esc(p.summary)}</p>${p.metrics?.length || p.images?.length ? `<ul>${p.points.slice(0, 2).map(x => `<li>${esc(x)}</li>`).join("")}</ul>` : ""}</div>
        <div class="acts">
          ${p.live ? `<a class="btn solid" href="${esc(p.live)}" target="_blank" rel="noopener">Open live demo</a>` : ""}
          <button class="btn" type="button" data-open="${esc(p.id)}">How it works</button>
          ${p.code ? `<a class="btn" href="${esc(p.code)}" target="_blank" rel="noopener">Source code</a>` : ""}
        </div>
      </div>
      <div class="side">${metrics}</div>
    </article>`;
  }).join("");

  $("#projects").addEventListener("click", e => { const b = e.target.closest("[data-open]"); if (b) openProject(b.dataset.open); });

  const io = "IntersectionObserver" in window ? new IntersectionObserver(es => es.forEach(en => {
    if (en.isIntersecting) { $$(".fill", en.target).forEach(f => (f.style.width = f.dataset.w + "%")); io.unobserve(en.target); }
  }), { threshold: .35 }) : null;
  $$(".proj").forEach(a => io ? io.observe(a) : $$(".fill", a).forEach(f => (f.style.width = f.dataset.w + "%")));
}
function setFilter(tag) {
  filter = TAGS[tag] ? tag : "all";
  $$("#chips .chip").forEach(c => c.setAttribute("aria-pressed", c.dataset.tag === filter));
  let shown = 0;
  $$(".proj").forEach(a => { const on = filter === "all" || a.dataset.tags.split(" ").includes(filter); a.hidden = !on; shown += on; });
  $("#noProj").hidden = shown > 0;
}

/* ---------- Project details dialog (also opens from #project-id links) ---------- */
function openProject(id, fromHash) {
  const p = P.projects.find(x => x.id === id); if (!p) return;
  $("#pKick").textContent = `${p.kicker}, ${p.year}`;
  $("#pBody").innerHTML = `
    <h2 id="pTitle">${esc(p.title)}</h2>
    ${p.images?.length ? `<div class="gal" tabindex="0" aria-label="Screenshots">${p.images.map(i => `<img src="${esc(i.src)}" alt="${esc(i.alt)}" loading="lazy">`).join("")}</div>
      ${p.images.length > 1 ? `<div class="acts"><button class="btn" type="button" data-gal="-1">Previous screenshot</button><button class="btn" type="button" data-gal="1">Next screenshot</button></div>` : ""}` : ""}
    <p class="lede" style="margin:0">${esc(p.summary)}</p>
    <div><h3>How it’s built</h3><ul>${p.points.map(x => `<li>${esc(x)}</li>`).join("")}</ul></div>
    ${p.metrics?.length ? `<div><h3>Measured</h3><ul>${p.metrics.map(m => `<li>${esc(m.label)}: <span class="mono">${esc(m.value)}%</span>${m.base != null ? ` (baseline ${esc(m.base)}%)` : ""}</li>`).join("")}</ul>${p.metricsNote ? `<p class="lede" style="font-size:14px;margin-top:8px">${esc(p.metricsNote)}</p>` : ""}</div>` : ""}
    ${p.next ? `<div class="nextbox"><h3>What I’d change next</h3><p>${esc(p.next)}</p></div>` : ""}
    <div class="tags">${p.stack.map(s => `<span>${esc(s)}</span>`).join("")}</div>
    <div class="acts">
      ${p.live ? `<a class="btn solid" href="${esc(p.live)}" target="_blank" rel="noopener">Open live demo</a>` : ""}
      ${p.code ? `<a class="btn" href="${esc(p.code)}" target="_blank" rel="noopener">Source code</a>` : ""}
    </div>`;
  const d = $("#proj");
  if (!d.open) d.showModal();
  d.scrollTop = 0;
  if (!fromHash) try { history.replaceState(null, "", "#" + id); } catch {}
}
function closeHash() { if (P.projects.some(p => "#" + p.id === location.hash)) try { history.replaceState(null, "", location.pathname + location.search); } catch {} }
function routeHash() { const id = location.hash.slice(1); if (P.projects.some(p => p.id === id)) openProject(id, true); }

/* ---------- GitHub: live list with snapshot fallback ---------- */
let repos = [], lang = "all", showAll = false;
const ago = iso => {
  const d = (Date.now() - new Date(iso)) / 864e5, rtf = new Intl.RelativeTimeFormat("en", { numeric: "auto" });
  if (d < 1) return "today"; if (d < 30) return rtf.format(-Math.round(d), "day");
  if (d < 365) return rtf.format(-Math.round(d / 30), "month"); return rtf.format(-Math.round(d / 365), "year");
};
const norm = r => ({ name: r.name, description: r.description || "", language: r.language || "", homepage: r.homepage || "",
  pushed: r.pushed_at || r.pushed, url: r.html_url || `${ghUrl}/${r.name}`, pinned: (r.topics || []).includes("portfolio"), stars: r.stargazers_count || 0 });

async function github() {
  const snap = () => P.reposSnapshot.map(norm);
  const cached = store.get("gh-cache");
  let source = "snapshot";
  if (cached && cached.v === 2 && Date.now() - cached.t < 36e5) { repos = cached.repos; source = "live"; }
  else {
    try {
      const ctl = new AbortController(); setTimeout(() => ctl.abort(), 6000);
      const res = await fetch(`https://api.github.com/users/${P.github}/repos?per_page=100&sort=pushed`, { signal: ctl.signal, headers: { Accept: "application/vnd.github+json" } });
      if (!res.ok) throw new Error(res.status);
      const data = await res.json();
      repos = data.filter(r => !r.fork && ![P.github, P.github + ".github.io"].map(x => x.toLowerCase()).includes(r.name.toLowerCase())).map(norm);
      store.set("gh-cache", { v: 2, t: Date.now(), repos });
      source = "live";
    } catch { repos = snap(); }
  }
  if (!repos.length) repos = snap();
  repos.sort((a, b) => (b.pinned - a.pinned) || (!!b.description - !!a.description) || new Date(b.pushed) - new Date(a.pushed));

  $("#statRepos").textContent = repos.length;
  $("#statLive").textContent = repos.filter(r => r.homepage).length;
  $("#latestSrc").textContent = source === "live" ? "live" : "saved list";
  $("#latest").innerHTML = [...repos].sort((a, b) => new Date(b.pushed) - new Date(a.pushed)).slice(0, 4).map(r =>
    `<li><a href="${esc(r.url)}" target="_blank" rel="noopener"><span><b>${esc(r.name.replace(/[_-]/g, " "))}</b><small>${esc(r.language || "Repository")}</small></span><span class="when">${esc(ago(r.pushed))}</span></a></li>`).join("");

  const langs = [...new Set(repos.map(r => r.language).filter(Boolean))];
  $("#langs").innerHTML = ["all", ...langs].map(l => `<button class="chip" type="button" data-lang="${esc(l)}" aria-pressed="${l === lang}">${l === "all" ? "All" : esc(l)}</button>`).join("");
  $("#ghNote").textContent = source === "live"
    ? `Live from GitHub. Add the topic “portfolio” to a repository to pin it first.`
    : `Showing a saved list because GitHub couldn’t be reached. It refreshes when the page can reach GitHub.`;
  drawRepos();
}
function drawRepos() {
  const q = $("#ghSearch").value.trim().toLowerCase();
  const list = repos.filter(r => (lang === "all" || r.language === lang) && (!q || (r.name + " " + r.description + " " + r.language).toLowerCase().includes(q)));
  const more = $("#ghMore"), cut = 9;
  more.hidden = showAll || q || list.length <= cut;
  more.textContent = `Show all ${list.length} repositories`;
  const view = showAll || q ? list : list.slice(0, cut);
  $("#repos").innerHTML = list.length ? view.map(r => `<article class="repo">
      <h3><a href="${esc(r.url)}" target="_blank" rel="noopener">${esc(r.name)}</a></h3>
      ${r.description ? `<p>${esc(r.description)}</p>` : `<p></p>`}
      <footer>${r.pinned ? `<span class="pin">Pinned</span>` : ""}${r.language ? `<span><i class="dot" style="background:${LANG[r.language] || "#999"}"></i>${esc(r.language)}</span>` : ""}
        <span>Updated ${esc(ago(r.pushed))}</span>${r.homepage ? `<a href="${esc(r.homepage)}" target="_blank" rel="noopener">Live site</a>` : ""}</footer>
    </article>`).join("") : `<p class="lede">No repositories match “${esc(q)}”. Try another word or choose All.</p>`;
}

/* ---------- Experience, education, certifications, skills ---------- */
function about() {
  $("#timeline").innerHTML = P.experience.map(x => `<li><h3>${esc(x.role)}</h3><div class="org">${esc(x.org)}</div><div class="when">${esc(x.when)}</div><p>${esc(x.text)}</p></li>`).join("");
  const e = P.education;
  $("#edu").innerHTML = `<h3>${esc(e.degree)}</h3><p>${esc(e.school)}</p><p>${esc(e.when)}, ${esc(e.grade)}</p>`;
  $("#certs").innerHTML = P.certifications.map(c => `<li><b>${esc(c.name)}</b><span class="y mono">${esc(c.year)}</span><span>${esc(c.by)}</span></li>`).join("");
  $("#skillGrid").innerHTML = P.skills.map(s => `<div class="skill"><h3>${esc(s.group)}</h3><ul>${s.items.map(i => `<li>${esc(i)}</li>`).join("")}</ul></div>`).join("");
}

/* ---------- Ask: a small retrieval assistant over this page's own content ---------- */
const STOP = new Set("a an the is are was were be of to in on for and or with what which who whom how does do did has have had he his him shyam s about tell me i you your can could any there this that it its from by at as".split(" "));
const tok = s => String(s).toLowerCase().replace(/[^a-z0-9+#.\s-]/g, " ").split(/\s+/).map(w => w.replace(/^[.-]+|[.-]+$/g, "")).filter(w => w && !STOP.has(w));
let KB = [], DF = new Map(), AVG = 1;
function buildKB() {
  KB = [
    ...P.projects.map(p => ({ title: p.title, href: "#" + p.id, kind: "project", p,
      text: [p.title, p.kicker, p.summary, ...p.points, p.stack.join(" "), p.next || "", (p.metrics || []).map(m => m.label).join(" "), p.tags.map(t => TAGS[t]).join(" ")].join(" ") })),
    ...P.experience.map(x => ({ title: x.role, href: "#experience", kind: "exp", text: `${x.role} ${x.org} ${x.when} ${x.text} internship intern experience work` })),
    { title: "Education", href: "#experience", kind: "edu", text: `${P.education.degree} ${P.education.school} ${P.education.when} ${P.education.grade} education degree college university btech cgpa graduate study` },
    { title: "Certifications", href: "#experience", kind: "certs", text: P.certifications.map(c => `${c.name} ${c.by}`).join(" ") + " certification certificate course" },
    ...P.skills.map(s => ({ title: s.group, href: "#skills", kind: "skills", text: `${s.group} ${s.items.join(" ")} skills stack tools technologies` })),
    { title: "Contact", href: "#contact", kind: "contact", text: `contact email hire reach message linkedin github ${P.email} ${P.availability} ${P.location}` }
  ];
  KB.forEach(d => { d.toks = tok(d.text); d.tf = new Map(); d.toks.forEach(t => d.tf.set(t, (d.tf.get(t) || 0) + 1)); new Set(d.toks).forEach(t => DF.set(t, (DF.get(t) || 0) + 1)); });
  AVG = KB.reduce((a, d) => a + d.toks.length, 0) / KB.length;
}
function bm25(q) {
  const qs = tok(q), N = KB.length;
  return KB.map(d => {
    let s = 0;
    for (const t of qs) {
      let f = d.tf.get(t) || 0;
      if (!f) for (const [k, v] of d.tf) if (t.length > 3 && (k.startsWith(t) || t.startsWith(k)) && k.length > 3) f += v * .6;
      if (!f) continue;
      const idf = Math.log(1 + (N - (DF.get(t) || 0) + .5) / ((DF.get(t) || 0) + .5));
      s += idf * (f * 2.2) / (f + 1.2 * (.25 + .75 * d.toks.length / AVG));
    }
    return { d, s };
  }).filter(x => x.s > 0).sort((a, b) => b.s - a.s);
}
const allTech = () => [...new Set([...P.skills.flatMap(s => s.items), ...P.projects.flatMap(p => p.stack)])];
function answer(q) {
  const ql = q.toLowerCase(), has = (...w) => w.some(x => ql.includes(x));
  const src = (...l) => l.filter(Boolean).slice(0, 4);
  const projLinks = ps => ps.map(p => ({ title: p.title, href: "#" + p.id }));

  if (has("email", "contact", "reach", "hire", "hiring", "available", "availability", "open to"))
    return { html: `<p>Email <a href="mailto:${esc(P.email)}">${esc(P.email)}</a>, or message him on LinkedIn. ${esc(P.availability)}.</p>`, src: src({ title: "Contact", href: "#contact" }) };
  if (has("where is he", "location", "based", "live in", "lives", "city", "relocat"))
    return { html: `<p>He is based in ${esc(P.location)}. ${esc(P.availability)}.</p>`, src: src({ title: "Contact", href: "#contact" }) };
  if (has("educat", "degree", "college", "university", "cgpa", "gpa", "study", "graduat", "b.tech", "btech"))
    return { html: `<p>${esc(P.education.degree)} at ${esc(P.education.school)}, ${esc(P.education.when)}, with a ${esc(P.education.grade)}.</p>`, src: src({ title: "Education", href: "#experience" }) };
  const vocab = t => DF.has(t) || [...DF.keys()].some(k => k.length > 3 && t.length > 3 && (k.startsWith(t) || t.startsWith(k)));
  const INTENT = new Set("strongest best accurate accuracy good well live demo link try change next improve weakness limitation numbers result results measured score".split(" "));
  const unknown = tok(q).filter(t => t.length > 2 && !vocab(t) && !INTENT.has(t));
  const projHit = bm25(q).find(h => h.d.kind === "project")?.d.p;
  const named = projHit && tok(projHit.title + " " + projHit.id.replace(/-/g, " ")).some(t => tok(q).includes(t)) ? projHit : null;
  if (named && has("accura", "metric", "measur", "score", "f1", "result", "number", "how well", "how good", "evaluat"))
    return { html: named.metrics?.length
        ? `<p><a href="#${esc(named.id)}">${esc(named.title)}</a>: ${named.metrics.map(m => `${esc(m.label)} ${esc(m.value)}%${m.base != null ? ` (up from ${esc(m.base)}%)` : ""}`).join("; ")}.</p>${named.metricsNote ? `<p>${esc(named.metricsNote)}.</p>` : ""}`
        : `<p><a href="#${esc(named.id)}">${esc(named.title)}</a> has no published measurements yet. ${esc(named.next || "")}</p>`, src: src(...projLinks([named])) };
  if (named && has("live", "demo", "try", "link", "deployed", "url"))
    return { html: named.live
        ? `<p>Yes, <a href="${esc(named.live)}" target="_blank" rel="noopener">${esc(named.title)} is live</a>. The source is on <a href="${esc(named.code)}" target="_blank" rel="noopener">GitHub</a>.</p>`
        : `<p>${esc(named.title)} has no public demo right now; the code and setup steps are on <a href="${esc(named.code)}" target="_blank" rel="noopener">GitHub</a>.</p>`, src: src(...projLinks([named])) };
  if (named && named.next && has("change", "next", "improve", "weak", "limit", "wrong", "fix"))
    return { html: `<p>For <a href="#${esc(named.id)}">${esc(named.title)}</a>: ${esc(named.next)}</p>`, src: src(...projLinks([named])) };
  if (!unknown.length && has("intern", "experience", "worked", "companies", "company"))
    return { html: `<p>${P.experience.length} roles:</p><p>${P.experience.map(x => `${esc(x.role)} at ${esc(x.org.split(" · ")[0])} (${esc(x.when)})`).join("; ")}.</p>`, src: src({ title: "Experience", href: "#experience" }) };
  if (has("certif", "course"))
    return { html: `<p>${P.certifications.length} certifications and courses, including ${P.certifications.slice(0, 5).map(c => esc(c.name) + " from " + esc(c.by)).join(", ")}.</p>`, src: src({ title: "Certifications", href: "#experience" }) };

  const tech = allTech().filter(t => { const tl = t.toLowerCase(); return tl.length > 1 && new RegExp(`(^|[^a-z0-9])${tl.replace(/[.+#]/g, m => "\\" + m)}([^a-z0-9]|$)`).test(ql); });
  if (tech.length) {
    const ps = P.projects.filter(p => tech.some(t => (p.stack.join(" ") + " " + p.points.join(" ")).toLowerCase().includes(t.toLowerCase())));
    return { html: ps.length
        ? `<p>Yes. ${esc(tech.join(", "))} shows up in ${ps.map(p => `<a href="#${esc(p.id)}">${esc(p.title)}</a>`).join(", ")}.</p><p>${esc(ps[0].summary)}</p>`
        : `<p>${esc(tech.join(", "))} is in his toolkit, listed under skills, though no featured project here centres on it.</p>`,
      src: src(...projLinks(ps), { title: "Skills", href: "#skills" }) };
  }
  if (has("skill", "stack", "tech", "tools", "languages", "know"))
    return { html: P.skills.map(s => `<p><b>${esc(s.group)}:</b> ${esc(s.items.join(", "))}.</p>`).join(""), src: src({ title: "Skills", href: "#skills" }) };
  if (has("project", "built", "build", "best", "work", "portfolio", "flagship", "proud"))
    return { html: `<p>The flagship is <a href="#${esc(P.projects[0].id)}">${esc(P.projects[0].title)}</a>: ${esc(P.projects[0].summary)}</p><p>Other featured work: ${P.projects.slice(1).map(p => `<a href="#${esc(p.id)}">${esc(p.title)}</a>`).join(", ")}.</p>`, src: src(...projLinks(P.projects.slice(0, 3))) };

  if (unknown.length) return { html: `<p>Nothing on this site mentions ${unknown.map(u => `“${esc(u)}”`).join(" or ")}. Ask about one of his projects, a tool from the skills list, or how to reach him, and I’ll point you to it.</p>`, src: src({ title: "Skills", href: "#skills" }, { title: "Contact", href: "#contact" }) };
  const hits = bm25(q);
  if (!hits.length || hits[0].s < 1.2)
    return { html: `<p>I couldn’t find that on this site. Try asking about a project, a tool like LangGraph or React, his education, or how to contact him.</p>`, src: [] };
  const top = hits[0].d, qs = tok(q);
  let body;
  if (top.p) {
    const best = [top.p.summary, ...top.p.points, top.p.next ? "Next step: " + top.p.next : ""].filter(Boolean)
      .map(s => ({ s, n: tok(s).filter(t => qs.some(q2 => t.startsWith(q2) || q2.startsWith(t))).length })).sort((a, b) => b.n - a.n);
    body = `<p>From <a href="${esc(top.href)}">${esc(top.title)}</a>: ${esc(best[0].s)}</p>${best[1]?.n ? `<p>${esc(best[1].s)}</p>` : ""}`;
  } else body = `<p>${esc(top.text.split(" skills stack")[0].split(" internship intern")[0])}</p>`;
  return { html: body, src: src(...hits.slice(0, 3).map(h => ({ title: h.d.title, href: h.d.href }))) };
}
function ask() {
  const d = $("#ask"), q = $("#askQ"), body = $("#askBody");
  const sugg = ["What is his strongest project?", "Has he used LangGraph?", "How accurate is the support chatbot?", "What did he study?", "How do I contact him?"];
  const idle = () => (body.innerHTML = `<div class="sugg">${sugg.map(s => `<button class="chip" type="button" data-q="${esc(s)}">${esc(s)}</button>`).join("")}</div>`);
  const run = text => {
    if (!text.trim()) return idle();
    const a = answer(text);
    body.innerHTML = `<div class="ans">${a.html}</div>${a.src.length ? `<div class="src">Sources ${a.src.map(s => `<a href="${esc(s.href)}">${esc(s.title)}</a>`).join("")}</div>` : ""}`;
  };
  const open = () => { if (!d.open) { d.showModal(); q.value = ""; idle(); q.focus(); } };
  $("#askOpen").addEventListener("click", open);
  $$("[data-ask]").forEach(b => b.addEventListener("click", open));
  addEventListener("keydown", e => {
    if ((e.key === "k" && (e.ctrlKey || e.metaKey)) || (e.key === "/" && !/input|textarea/i.test(document.activeElement.tagName))) { e.preventDefault(); open(); }
  });
  $("#askForm").addEventListener("submit", e => { e.preventDefault(); run(q.value); });
  let t; q.addEventListener("input", () => { clearTimeout(t); t = setTimeout(() => run(q.value), 220); });
  body.addEventListener("click", e => {
    const s = e.target.closest("[data-q]"); if (s) { q.value = s.dataset.q; run(s.dataset.q); return; }
    const a = e.target.closest("a[href^='#']"); if (!a) return;
    e.preventDefault(); d.close();
    const id = a.getAttribute("href").slice(1);
    if (P.projects.some(p => p.id === id)) openProject(id);
    else document.getElementById(id)?.scrollIntoView({ behavior: reduced ? "auto" : "smooth" });
  });
}

/* ---------- Dialog plumbing, nav state ---------- */
function chrome() {
  $$("dialog").forEach(d => {
    d.addEventListener("click", e => { if (e.target === d || e.target.closest("[data-close]")) d.close(); });
    d.addEventListener("close", () => { if (d.id === "proj") closeHash(); });
  });
  const slide = dir => { const g = $("#pBody .gal"); if (g) g.scrollBy({ left: dir * g.clientWidth, behavior: reduced ? "auto" : "smooth" }); };
  $("#pBody").addEventListener("keydown", e => { if (e.target.closest(".gal") && /Arrow(Left|Right)/.test(e.key)) { e.preventDefault(); slide(e.key === "ArrowRight" ? 1 : -1); } });
  $("#pBody").addEventListener("click", e => {
    const g = e.target.closest("[data-gal]"); if (g) return slide(+g.dataset.gal);
    const a = e.target.closest("a[href^='#']"); if (!a) return;
    const id = a.getAttribute("href").slice(1); if (P.projects.some(p => p.id === id)) { e.preventDefault(); openProject(id); }
  });
  const nav = $("#nav");
  addEventListener("scroll", () => nav.classList.toggle("scrolled", scrollY > 8), { passive: true });
  if ("IntersectionObserver" in window) {
    const links = $$(".nav nav a");
    const so = new IntersectionObserver(es => es.forEach(en => {
      if (en.isIntersecting) links.forEach(l => l.toggleAttribute("aria-current", l.getAttribute("href") === "#" + en.target.id));
    }), { rootMargin: "-45% 0px -50% 0px" });
    ["work", "github", "experience", "skills", "contact"].forEach(id => { const s = document.getElementById(id); if (s) so.observe(s); });
  }
  $("#ghSearch").addEventListener("input", drawRepos);
  $("#ghMore").addEventListener("click", () => { showAll = true; drawRepos(); });
  $("#langs").addEventListener("click", e => { const b = e.target.closest("[data-lang]"); if (!b) return; lang = b.dataset.lang; $$("#langs .chip").forEach(c => c.setAttribute("aria-pressed", c === b)); drawRepos(); });
  addEventListener("hashchange", routeHash);
  addEventListener("claude:export", e => e.detail?.setRows?.("#repos", repos.map(r => ({ Repository: r.name, Description: r.description, Language: r.language, Live: r.homepage, Link: r.url }))));
}

identity(); projects(); about(); buildKB(); ask(); chrome(); github(); routeHash();
}
