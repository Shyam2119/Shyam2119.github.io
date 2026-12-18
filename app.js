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
  if (P.resume) { for (const id of ["cvBtn", "ctCv"]) $("#" + id).href = P.resume; $("#cvWrap").hidden = $("#ctCv").hidden = false; }
  const ctGh = $("#ctGh");
  (P.profiles || []).slice().reverse().forEach(pr => { const l = document.createElement("a"); l.className = "btn"; l.href = pr.url; l.target = "_blank"; l.rel = "noopener"; l.textContent = pr.label; ctGh.after(l); });
  const wp = P.workPrefs;
  if (wp) $("#where").textContent = `Based in ${P.location}. Open to remote roles anywhere, and to on-site or hybrid roles in ${wp.cities.slice(0, -1).join(", ")}, ${wp.cities.at(-1)} or elsewhere in India.`;
  // rotating example questions in the hero ask bar
  const ph = $("#askPh"), ex = ["Ask anything about my work", "Does he know LangGraph?", "Which projects are live?", "How accurate is the chatbot?", "Is he open to Bengaluru?"];
  if (ph && !reduced) { let k = 0; setInterval(() => { k = (k + 1) % ex.length; ph.textContent = ex[k]; }, 3200); }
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
function routeHash() { const id = location.hash.slice(1); if (P.projects.some(p => p.id === id)) openProject(id, true); else if (id === "resume") openResume(); }

/* ---------- GitHub: live list with snapshot fallback ---------- */
let repos = [], lang = "all", showAll = false;
const ago = iso => {
  const d = (Date.now() - new Date(iso)) / 864e5, rtf = new Intl.RelativeTimeFormat("en", { numeric: "auto" });
  if (d < 1) return "today"; if (d < 30) return rtf.format(-Math.round(d), "day");
  if (d < 365) return rtf.format(-Math.round(d / 30), "month"); return rtf.format(-Math.round(d / 365), "year");
};
const normRepo = r => ({ name: r.name, description: r.description || "", language: r.language || "", homepage: r.homepage || "",
  pushed: r.pushed_at || r.pushed, url: r.html_url || `${ghUrl}/${r.name}`, pinned: (r.topics || []).includes("portfolio"), stars: r.stargazers_count || 0 });

async function github() {
  const snap = () => P.reposSnapshot.map(normRepo);
  const cached = store.get("gh-cache");
  let source = "snapshot";
  if (cached && cached.v === 2 && Date.now() - cached.t < 36e5) { repos = cached.repos; source = "live"; }
  else {
    try {
      const ctl = new AbortController(); setTimeout(() => ctl.abort(), 6000);
      const res = await fetch(`https://api.github.com/users/${P.github}/repos?per_page=100&sort=pushed`, { signal: ctl.signal, headers: { Accept: "application/vnd.github+json" } });
      if (!res.ok) throw new Error(res.status);
      const data = await res.json();
      repos = data.filter(r => !r.fork && ![P.github, P.github + ".github.io"].map(x => x.toLowerCase()).includes(r.name.toLowerCase())).map(normRepo);
      store.set("gh-cache", { v: 2, t: Date.now(), repos });
      source = "live";
    } catch { repos = snap(); }
  }
  if (!repos.length) repos = snap();
  repos = repos.filter(r => !(P.hideRepos || []).includes(r.name));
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
        <span>Updated ${esc(ago(r.pushed))}</span>${r.homepage ? `<a href="${esc(r.homepage)}" target="_blank" rel="noopener">Live site</a>${/onrender\.com|streamlit\.app/.test(r.homepage) ? `<span title="Free hosting sleeps when idle">may take a minute to wake</span>` : ""}` : ""}</footer>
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

/* ---------- Ask: an assistant that answers only from this site's content ----------
   Runs fully in the browser. It understands intents (contact, experience, a project's
   demo or results, a tool, comparisons...), fixes typos, follows up on "it", and
   says plainly when something isn't on the site. */
const GLOSSARY = {
  "rag": ["RAG (retrieval-augmented generation)", "an AI answers from documents it first searches, instead of from memory alone, so answers can cite sources"],
  "mcp": ["MCP (Model Context Protocol)", "a standard way to expose tools and data to AI agents so any compatible agent can use them"],
  "langgraph": ["LangGraph", "a framework for building AI agents as step-by-step graphs with explicit state"],
  "langchain": ["LangChain", "a Python framework for building LLM applications such as retrieval pipelines and agents"],
  "qlora": ["QLoRA", "a low-memory way to fine-tune a large language model by training small adapter layers on a 4-bit model"],
  "bm25": ["BM25", "a classic keyword ranking method; strong at exact terms like names and amounts"],
  "rrf": ["Reciprocal Rank Fusion", "a simple way to merge ranked lists from different search methods"],
  "ocr": ["OCR", "reading text out of scanned images or PDFs"],
  "graphrag": ["GraphRAG", "retrieval that combines a knowledge graph of entities and relations with vector search"],
  "jwt": ["JWT", "signed tokens used to keep users logged in securely"],
  "websocket": ["WebSockets", "a live two-way connection used for instant messaging"],
  "f1": ["F1 score", "a single accuracy measure that balances precision and recall"],
  "fine-tuning": ["Fine-tuning", "further training a pre-trained model on task-specific data"],
  "faiss": ["FAISS", "a fast library for searching vectors (embeddings)"],
  "embedding": ["Embeddings", "numbers that represent the meaning of text so similar texts sit close together"],
  "llm": ["LLM", "a large language model such as Gemini or GPT"],
  "data annotation": ["Data annotation", "labelling data (text, images, documents) to train and evaluate AI models"]
};
const TECH_ALIAS = { js: "javascript", ts: "typescript", py: "python", reactjs: "react", "react.js": "react", nextjs: "next.js", "next js": "next.js",
  nodejs: "node.js", "node js": "node.js", postgres: "postgresql", sklearn: "scikit-learn", "scikit learn": "scikit-learn", tf: "tensorflow",
  huggingface: "hugging face", "socket io": "socket.io", socketio: "socket.io", mongo: "mongodb", gemini: "gemini api", "fine tuning": "fine-tuning",
  finetuning: "fine-tuning", "fine tune": "fine-tuning", finetune: "fine-tuning", "fine tuned": "fine-tuning", llms: "llm", "large language model": "llm",
  "large language models": "llm", "computer vision": "opencv", cv2: "opencv", "machine learning": "ml", "gen ai": "generative ai", genai: "generative ai",
  "deep learning": "tensorflow", nlp: "nlp", "natural language processing": "nlp", "github actions": "github actions", ci: "github actions", sql: "sql" };
/* Popular tools that are NOT on the site, so the assistant can say so honestly. */
const OTHER_TECH = ["aws", "azure", "gcp", "google cloud", "kubernetes", "k8s", "terraform", "go", "golang", "rust", "c++", "c#", "swift", "kotlin", "flutter",
  "angular", "vue", "svelte", "spark", "hadoop", "kafka", "tableau", "power bi", "excel", "php", "laravel", "ruby", "rails", "spring", "spring boot",
  "redis", "graphql", "pytorch", "keras", "jenkins", "snowflake", "airflow", "selenium", "unity", "blockchain", "solidity", "android", "ios"];
const STOP = new Set("a an the is are was were be been of to in on for and or with what which who whom how does do did has have had he his him shyam shyams s about tell me i you your can could any there this that it its from by at as please pls show give list some much many".split(" "));

const COMMON = new Set("there here they them their this that these those what when where which while who whom why how hello hey thanks thank okay ok sure yes no not also just like good great best better well very really much more most some any every each other another same about above after again against all am an and as at be because been before being below between both but by can could did do does doing down during few for from further had has have having he her his him i if in into is it its itself let me my myself no nor of off on once only or our out over own same she should so than that the then too under until up very was we were what with would you your interesting fun fact something anything someone know knows knew want wants need needs make made build built work works worked working use used using tell give show see look find get got go going come take time year years month months day new old first last next big small long short high low right left open close start end part kind type way thing things people person site page website portfolio".split(" "));
const norm = s => " " + String(s).toLowerCase().replace(/[’']/g, "").replace(/[^a-z0-9+#.\s/-]/g, " ").replace(/\s+/g, " ").trim() + " ";
const words = s => norm(s).trim().split(" ").filter(Boolean);
const has = (t, list) => list.some(w => t.includes(w.startsWith(" ") || w.endsWith(" ") ? w : " " + w));
const hasWord = (t, w) => new RegExp(`(^|[^a-z0-9])${w.replace(/[.+#*?()[\]\\/]/g, m => "\\" + m)}([^a-z0-9]|$)`).test(t);
function dl(a, b) { // Damerau-Levenshtein (optimal string alignment)
  const d = Array.from({ length: a.length + 1 }, (_, i) => [i, ...Array(b.length).fill(0)]);
  for (let j = 1; j <= b.length; j++) d[0][j] = j;
  for (let i = 1; i <= a.length; i++) for (let j = 1; j <= b.length; j++) {
    d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) d[i][j] = Math.min(d[i][j], d[i - 2][j - 2] + 1);
  }
  return d[a.length][b.length];
}

let KB = [], DF = new Map(), AVG = 1, VOCAB = new Set(), TECH = [], ORGS = [], last = { project: null };
const visibleRepos = () => repos.filter(r => !(P.hideRepos || []).includes(r.name));
function buildKB() {
  KB = [
    ...P.projects.map(p => ({ title: p.title, href: "#" + p.id, p,
      text: [p.title, p.kicker, p.summary, ...p.points, p.stack.join(" "), p.next || "", (p.metrics || []).map(m => m.label).join(" ")].join(" ") })),
    ...P.experience.map(x => ({ title: x.role, href: "#experience", x, text: `${x.role} ${x.org} ${x.text}` })),
    ...P.certifications.map(c => ({ title: c.name, href: "#experience", c, text: `${c.name} ${c.by} certification` })),
    ...(P.faq || []).map(f => ({ title: "FAQ", href: "#contact", f, text: f.match.join(" ") + " " + f.answer }))
  ];
  KB.forEach(d => { d.toks = words(d.text).filter(w => !STOP.has(w)); d.tf = new Map(); d.toks.forEach(t => d.tf.set(t, (d.tf.get(t) || 0) + 1)); new Set(d.toks).forEach(t => DF.set(t, (DF.get(t) || 0) + 1)); });
  AVG = KB.reduce((a, d) => a + d.toks.length, 0) / KB.length;
  TECH = [...new Set([...P.skills.flatMap(s => s.items), ...P.projects.flatMap(p => p.stack)].map(t => t.toLowerCase()))];
  ORGS = [
    ...P.experience.map(x => ({ names: x.org.split(" · ").map(o => o.toLowerCase().replace(/ (it )?solutions?| foundation| pvt.*| ltd.*/g, "").trim()), x })),
    ...P.certifications.map(c => ({ names: c.by.toLowerCase().split(/ · | & | \(|\)/).map(s => s.trim()).filter(s => s.length > 2), c }))
  ];
  const GENERIC = new Set(["great", "open", "career", "data", "digital"]);
  ORGS.forEach(o => o.names = [...new Set(o.names.flatMap(n => { const f = n.split(" ")[0]; return f.length > 3 && f !== n && !GENERIC.has(f) ? [n, f] : [n]; }))]);
  const extra = "hi hello hey thanks thank bye who are you email contact phone resume cv linkedin github location relocate remote hybrid onsite city cities based college university degree cgpa graduate graduated education experience internship internships intern company companies worked job role certification certificate certifications course skills skill stack languages language speak telugu english hindi salary notice join project projects best strongest flagship live demo deployed link accuracy accurate results metrics measured evaluate evaluation improve weakness weaknesses limitation strengths hire why compare versus difference explain how built tech technologies tools open source repositories repos count number summary introduce yourself profile fresher experienced years".split(" ");
  [...KB.flatMap(d => d.toks), ...extra, ...COMMON, ...STOP, ...TECH.flatMap(words), ...Object.keys(GLOSSARY).flatMap(words), ...Object.keys(TECH_ALIAS).flatMap(words), ...OTHER_TECH.flatMap(words),
   ...P.projects.flatMap(p => (p.aliases || []).flatMap(words)), ...ORGS.flatMap(o => o.names.flatMap(words))].forEach(w => w.length > 1 && VOCAB.add(w));
}
function aliasPhrases(t) {
  for (const [k, v] of Object.entries(TECH_ALIAS)) if (k.includes(" ") && t.includes(" " + k + " ")) t = t.split(" " + k + " ").join(" " + v + " ");
  return t.replace(/ fine ?tun(e|ed|ing)? /g, " fine-tuning ").replace(/ front ?end /g, " frontend ").replace(/ back ?end /g, " backend ").replace(/ full ?stack /g, " full-stack ");
}
function spellfix(q) {
  return words(aliasPhrases(norm(q))).map(w => {
    if (w.length < 4 || VOCAB.has(w) || COMMON.has(w) || STOP.has(w) || /\d/.test(w)) return w;
    let best = w, bd = w.length <= 5 ? 1 : 2;
    for (const v of VOCAB) if (Math.abs(v.length - w.length) <= bd && v[0] === w[0]) { const d = dl(w, v); if (d < bd || (d === bd && best === w)) { bd = d; best = v; } }
    return best;
  }).join(" ");
}
function bm25(q) {
  const qs = words(q).filter(w => !STOP.has(w)), N = KB.length;
  return KB.map(d => {
    let s = 0;
    for (const t of qs) {
      let f = d.tf.get(t) || 0;
      if (!f && t.length > 4) for (const [k, v] of d.tf) if (k.length > 4 && (k.startsWith(t) || t.startsWith(k))) f += v * .6;
      if (!f) continue;
      const df = DF.get(t) || 1, idf = Math.log(1 + (N - df + .5) / (df + .5));
      s += idf * (f * 2.2) / (f + 1.2 * (.25 + .75 * d.toks.length / AVG));
    }
    return { d, s };
  }).filter(x => x.s > 0).sort((a, b) => b.s - a.s);
}

/* ---- entity finders ---- */
function findProjects(t) {
  const hits = [];
  for (const p of P.projects) {
    const names = [p.title.toLowerCase(), p.id.replace(/-/g, " "), ...(p.aliases || [])];
    const at = names.map(n => t.indexOf(norm(n).trim())).filter(i => i >= 0);
    if (at.length) hits.push({ p, at: Math.min(...at) });
  }
  return hits.sort((a, b) => a.at - b.at).map(h => h.p);
}
function findTech(t) {
  let s = t;
  for (const [k, v] of Object.entries(TECH_ALIAS)) if (hasWord(s, k)) s = s.replace(new RegExp(`(^|[^a-z0-9.])${k.replace(/[.+#]/g, m => "\\" + m)}(?=[^a-z0-9]|$)`, "g"), `$1${v}`);
  const known = TECH.filter(x => x.length > 1 && hasWord(s, x)), extraKnown = ["ml", "nlp", "llm", "generative ai", "opencv", "sql", "fine-tuning"].filter(x => hasWord(s, x) && !known.includes(x));
  const unknown = OTHER_TECH.filter(x => hasWord(s, x) && !(x === "go" && /\bgo (to|through|over)\b/.test(s)));
  return { known: [...new Set([...known, ...extraKnown])].filter((x, i, a) => !a.some(y => y !== x && y.includes(x) && y.length > x.length)), unknown };
}
const IMPLIES = { react: ["next.js"], javascript: ["react", "next.js", "node.js", "express", "socket.io"], python: ["flask", "fastapi", "django", "scikit-learn", "langgraph", "langchain"], sql: ["postgresql", "mysql", "sqlite"], typescript: ["next.js"] };
function techEvidence(tech) {
  const tl = tech.toLowerCase(), imp = IMPLIES[tl] || [], m = x => (tl === "fine-tuning" && /fine-?tun|finetun|qlora/i.test(x)) || imp.some(i => x.toLowerCase().includes(i)) || x.toLowerCase().includes(tl === "ml" ? "machine learning" : tl) || (tl === "ml" && /scikit|tensorflow|classifier|fine-tun/i.test(x));
  return {
    projects: P.projects.filter(p => m(p.stack.join(" ") + " " + p.points.join(" ") + " " + p.summary) || p.tags.includes(tl === "rag" ? "rag" : tl === "ml" ? "ml" : "~")),
    intro: P.intro.toLowerCase().includes(tl),
    roles: P.experience.filter(x => m(x.role + " " + x.text)),
    certs: P.certifications.filter(c => m(c.name)),
    skill: P.skills.some(s => s.items.some(i => i.toLowerCase() === tl))
  };
}
const pretty = t => { for (const s of P.skills) for (const i of s.items) if (i.toLowerCase() === t) return i;
  for (const p of P.projects) for (const i of p.stack) if (i.toLowerCase() === t) return i;
  return ({ ml: "machine learning", nlp: "NLP", llm: "LLMs", "generative ai": "generative AI", opencv: "OpenCV", sql: "SQL", "fine-tuning": "Fine-tuning" })[t] || t; };
const plink = p => `<a href="#${esc(p.id)}">${esc(p.title)}</a>`;
const ext = (href, text) => `<a href="${esc(href)}" target="_blank" rel="noopener">${esc(text)}</a>`;
const list = items => `<ul>${items.map(i => `<li>${i}</li>`).join("")}</ul>`;
const S = { contact: { title: "Contact", href: "#contact" }, exp: { title: "Experience", href: "#experience" }, skills: { title: "Skills", href: "#skills" }, work: { title: "Selected work", href: "#work" }, gh: { title: "GitHub", href: "#github" } };
const projSrc = ps => ps.map(p => ({ title: p.title, href: "#" + p.id }));
const wakeNote = url => /onrender\.com|streamlit\.app/.test(url || "") ? " (free hosting, may take a minute to wake)" : "";

/* ---- answers ---- */
const A = {
  greet: () => ({ html: `<p>Hi! I can answer questions about Shyam’s projects, skills, experience and how to reach him. Pick one below or type your own.</p>`, follow: ["Tell me about Shyam", "What is his best project?", "Is he open to relocation?"] }),
  thanks: () => ({ html: `<p>You’re welcome. If you’d like to talk to Shyam directly, email <a href="mailto:${esc(P.email)}">${esc(P.email)}</a>.</p>`, src: [S.contact] }),
  self: () => ({ html: `<p>I’m a small assistant built into this site. I answer only from what’s on these pages (projects, experience, skills, certifications) and link to where each answer comes from. I don’t make things up: if it isn’t here, I’ll say so.</p>`, follow: ["Tell me about Shyam", "What can I ask?"] }),
  help: () => ({ html: `<p>Try questions like these:</p>${list(["Tell me about Shyam", "Does he know React / LangGraph / Docker?", "Which projects have live demos?", "How accurate is the support chatbot?", "Compare the chatbot and the document assistant", "Is he a fresher?", "Where can he work?", "Download his resume"].map(esc))}` }),
  about: () => {
    const flag = P.projects[0], exp = P.experience[0];
    return { html: `<p>${esc(P.name)} is an ${esc(P.role)} from ${esc(P.location.split(",")[0])}. ${esc(P.intro)}</p>
      <p>His flagship project is ${plink(flag)}: ${esc(flag.summary.split(". ")[0])}. Most recently he worked as ${esc(exp.role)} at ${esc(exp.org.split(" · ")[0])} (${esc(exp.when)}). ${esc(P.availability)}, ${esc(P.workPrefs?.modes || "")}.</p>`,
      src: [...projSrc([flag]), S.exp], follow: ["What is he strongest at?", "Which projects have live demos?", "How do I contact him?"] };
  },
  contact: () => ({ html: `<p>Email ${ext("mailto:" + P.email, P.email)}, or message him on ${ext(P.linkedin, "LinkedIn")}. ${P.resume ? `His ${ext(P.resume, "resume")} has his phone number too.` : ""}</p>`, src: [S.contact] }),
  resume: () => P.resume ? ({ html: `<p>Here’s his <a href="#resume">resume</a>. It opens right on this page, with buttons to download it or share a link.</p>`, src: [S.contact] }) : ({ html: `<p>No resume is posted yet. Email ${ext("mailto:" + P.email, P.email)} to ask for one.</p>` }),
  linkedin: () => ({ html: `<p>His LinkedIn: ${ext(P.linkedin, P.linkedin.replace(/^https?:\/\/(www\.)?/, ""))}</p>`, src: [S.contact] }),
  github: () => ({ html: `<p>His GitHub is ${ext(`https://github.com/${P.github}`, "github.com/" + P.github)}, with ${visibleRepos().length} public repositories listed on this page.</p>`, src: [S.gh] }),
  location: () => {
    const cs = P.workPrefs?.cities || [], asked = cs.find(c => curQ.includes(c.toLowerCase().split(" ")[0])) || (/bangalore|bengaluru/.test(curQ) && "Bengaluru") || (/vizag|visakhapatnam/.test(curQ) && "Visakhapatnam") || (/delhi|gurgaon|gurugram|ncr/.test(curQ) && "Delhi NCR");
    const lead = asked ? `Yes, ${esc(asked)} works for him. ` : /relocat|move/.test(curQ) ? "Yes, he’s willing to relocate. " : "";
    return { html: `<p>${lead}He’s based in ${esc(P.location)}. He’s open to remote roles anywhere, and to on-site or hybrid roles across India, including ${esc(cs.slice(0, -1).join(", "))} and ${esc(cs.at(-1) || "")}.</p>`, src: [S.contact], follow: ["Can he work remotely?", "How do I contact him?"] };
  },
  remote: () => ({ html: `<p>Yes. He’s open to fully remote roles, including with companies outside India, as well as on-site or hybrid roles in any major Indian city.</p>`, src: [S.contact], follow: ["Is he available to join soon?", "How do I contact him?"] }),
  education: () => { const e = P.education; return { html: `<p>${esc(e.degree)} from ${esc(e.school)}, ${esc(e.when)}, with a ${esc(e.grade)}.</p>`, src: [S.exp] }; },
  experience: () => ({ html: `<p>${P.experience.length} roles, most recent first:</p>${list(P.experience.map(x => `<b>${esc(x.role)}</b>, ${esc(x.org.split(" · ")[0])} (${esc(x.when)}): ${esc(x.text)}`))}`, src: [S.exp], follow: ["Is he a fresher?", "What did he do at Atlas Capture?"] }),
  role: x => ({ html: `<p><b>${esc(x.role)}</b> at ${esc(x.org)} (${esc(x.when)}). ${esc(x.text)}</p>`, src: [S.exp] }),
  certs: () => ({ html: `<p>${P.certifications.length} certifications and courses. A few of them:</p>${list(P.certifications.slice(0, 6).map(c => `${esc(c.name)}, ${esc(c.by)} (${esc(c.year)})`))}`, src: [S.exp], follow: ["Is he Salesforce certified?", "Any Google certification?"] }),
  certBy: cs => ({ html: `<p>Yes:</p>${list(cs.map(c => `${esc(c.name)}, ${esc(c.by)} (${esc(c.year)})`))}`, src: [S.exp] }),
  spoken: () => ({ html: `<p>He speaks ${esc((P.spokenLanguages || []).join(" and "))}.${/hindi|tamil|kannada|malayalam|marathi|bengali|french|german|japanese/.test(curQ) ? " Other languages aren’t listed on the site." : ""}</p>`, src: [S.skills] }),
  skills: () => ({ html: list(P.skills.map(s => `<b>${esc(s.group)}:</b> ${esc(s.items.join(", "))}`)), src: [S.skills], follow: ["Does he know Docker?", "Machine learning projects"] }),
  site: () => ({ html: `<p>This is Shyam’s portfolio: a static site (HTML, CSS and JavaScript, no framework) hosted free on GitHub Pages. The source is at ${ext(`https://github.com/${P.github}/${P.github}.github.io`, `github.com/${P.github}/${P.github}.github.io`)}, and its content lives in one file, data.js.</p>` }),
  fun: () => ({ html: `<p>One thing that stands out: he reads and writes Telugu natively, and his flagship project answers questions about scanned Telugu and English government documents, citing the exact page for every fact. His eligibility agent scored 100% on 100 test cases because its verdicts come from rules in code, not from the model’s guess.</p>`, src: projSrc([P.projects[0]]) }),
  side: which => {
    const SETS = { backend: ["flask", "fastapi", "django", "node.js", "express", "postgresql", "mysql", "sqlite", "prisma", "socket.io", "jwt", "flask-socketio", "django rest"], frontend: ["react", "next.js", "typescript", "tailwind", "chart.js", "javascript"] };
    const set = SETS[which], ps = P.projects.filter(p => p.stack.some(s => set.some(k => s.toLowerCase().includes(k))));
    const tools = [...new Set(P.projects.flatMap(p => p.stack).concat(P.skills.flatMap(s => s.items)).filter(s => set.some(k => s.toLowerCase().includes(k))))];
    return { html: `<p>Yes. ${which === "backend" ? "Backend" : "Frontend"} tools on the site: ${esc(tools.join(", "))}. Projects that show it:</p>${list(ps.map(p => `${plink(p)}: ${esc(p.stack.filter(s => set.some(k => s.toLowerCase().includes(k))).join(", "))}`))}`, src: projSrc(ps.slice(0, 3)) };
  },
  faq: f => ({ html: `<p>${esc(f.answer)}</p>`, src: [S.contact] }),
  hire: () => {
    const measured = P.projects.filter(p => p.metrics?.length), live = P.projects.filter(p => p.live);
    return { html: `<p>Here’s what the work on this site shows:</p>${list([
      `He measures his work: ${measured.map(p => `${plink(p)} reports ${esc(p.metrics[0].label.toLowerCase())} of ${esc(p.metrics[0].value)}%`).join("; ")}.`,
      `He ships: ${live.map(plink).join(", ")} have live demos, and ${visibleRepos().filter(r => r.homepage).length} of his GitHub projects are deployed.`,
      `He covers the whole stack, from retrieval and agents (LangGraph, MCP) to React and Next.js front ends and Docker/CI.`,
      `He reads Telugu natively and has annotated AI training data professionally, which suits multilingual and data-quality work.`,
      `He’s candid about limits: every project lists what he’d change next.`])}<p>The judgement is yours, of course.</p>`,
      src: [...projSrc(measured), S.exp], follow: ["What would he improve?", "How do I contact him?"] };
  },
  weakness: () => ({ html: `<p>The site doesn’t include a personal self-assessment, but each project names its own gaps:</p>${list(P.projects.filter(p => p.next).slice(0, 4).map(p => `${plink(p)}: ${esc(p.next)}`))}`, src: projSrc(P.projects.filter(p => p.next).slice(0, 4)) }),
  best: () => { const p = P.projects[0]; last.project = p;
    return { html: `<p>His flagship is ${plink(p)}. ${esc(p.summary)}</p>${p.metrics?.length ? `<p>Measured: ${p.metrics.map(m => `${esc(m.label)} ${esc(m.value)}%`).join(", ")}.</p>` : ""}`, src: projSrc([p]), follow: ["How does it work?", "What would he change next?", "Other projects?"] }; },
  projects: ps => ({ html: `<p>${ps.length === P.projects.length ? `${ps.length} featured projects` : `${ps.length} matching ${ps.length === 1 ? "project" : "projects"}`}:</p>${list(ps.map(p => `${plink(p)}: ${esc(p.summary.split(". ")[0].replace(/\.+$/, ""))}.`))}`, src: projSrc(ps.slice(0, 4)) }),
  live: () => {
    const f = P.projects.filter(p => p.live), r = visibleRepos().filter(x => x.homepage && !f.some(p => p.live === x.homepage));
    return { html: `<p>Featured projects with live demos:</p>${list(f.map(p => `${ext(p.live, p.title)}${wakeNote(p.live)}`))}${r.length ? `<p>More live apps on GitHub:</p>${list(r.map(x => `${ext(x.homepage, x.name.replace(/[_-]/g, " "))}${wakeNote(x.homepage)}`))}` : ""}`, src: [S.work, S.gh] };
  },
  counts: t => {
    const rows = [];
    if (/project/.test(t)) rows.push(`${P.projects.length} featured projects on this page`);
    if (/repo|github/.test(t) || /project/.test(t)) rows.push(`${visibleRepos().length} public repositories on GitHub`);
    if (/certif|course/.test(t)) rows.push(`${P.certifications.length} certifications and courses`);
    if (/intern|role|job|compan/.test(t)) rows.push(`${P.experience.length} roles (${P.experience.filter(x => /intern/i.test(x.role)).length} of them internships)`);
    if (/live|deploy/.test(t)) rows.push(`${visibleRepos().filter(r => r.homepage).length} deployed apps`);
    return rows.length ? { html: list(rows.map(esc)), src: [S.work, S.gh] } : null;
  },
  glossary: (key, t) => {
    const [name, def] = GLOSSARY[key], ev = techEvidence(key === "fine-tuning" ? "fine-tun" : key === "websocket" ? "websocket" : key);
    const where = ev.projects.length ? ` He used it in ${ev.projects.map(plink).join(", ")}.` : ev.roles.length ? ` He worked with it as ${esc(ev.roles[0].role)} at ${esc(ev.roles[0].org.split(" · ")[0])}.` : "";
    return { html: `<p><b>${esc(name)}</b>: ${esc(def)}.${where}</p>`, src: ev.projects.length ? projSrc(ev.projects) : [S.skills] };
  },
  tech: (known, unknown) => {
    const parts = [], src = [];
    for (const t of known) {
      const ev = techEvidence(t), name = esc(pretty(t));
      const bits = [];
      if (ev.projects.length) bits.push(`used in ${ev.projects.map(plink).join(", ")}`);
      if (ev.roles.length) bits.push(`during his role${ev.roles.length > 1 ? "s" : ""} at ${ev.roles.map(r => esc(r.org.split(" · ")[0])).join(" and ")}`);
      if (ev.certs.length) bits.push(`certified via ${ev.certs.map(c => esc(c.name)).join(", ")}`);
      parts.push(bits.length ? `<b>${name}</b>: yes, ${bits.join("; ")}.` : ev.intro ? `<b>${name}</b>: yes, it’s one of the core tools he names in his intro and skills.` : ev.skill ? `<b>${name}</b>: it’s in his skills list, though no featured project centres on it.` : `<b>${name}</b>: not mentioned on the site.`);
      src.push(...projSrc(ev.projects.slice(0, 2)));
    }
    for (const u of unknown) parts.push(`<b>${esc(u.toUpperCase().length <= 4 ? u.toUpperCase() : u[0].toUpperCase() + u.slice(1))}</b>: not mentioned on the site. Ask him by email if it matters for the role.`);
    if (known.length === 1 && !unknown.length) { const ps = techEvidence(known[0]).projects; if (ps.length) last.project = ps[0]; }
    return { html: parts.length > 1 ? list(parts) : `<p>${parts[0]}</p>`, src: [...src, S.skills].slice(0, 4) };
  },
  project: (p, t) => {
    last.project = p;
    const intro = has(t, ["tell me about", "what is", "explain", "describe"]) ? `<p>${esc(p.summary)}</p>` : "";
    if (has(t, ["live", "demo", "deployed", "try it", "link", "url", "hosted", "running"]))
      return { html: intro + (p.live ? `<p>Yes: ${ext(p.live, `open ${p.title}`)}${wakeNote(p.live)}. Source code: ${ext(p.code, "GitHub")}.</p>` : `<p>${esc(p.title)} has no public demo right now. The code and setup steps are on ${ext(p.code, "GitHub")}.</p>`), src: projSrc([p]), follow: ["How does it work?", "Tech stack?"] };
    if (has(t, ["accura", "metric", "measur", "score", " f1", "result", "evaluat", "how well", "how good", "performance", "numbers", "tested", "test "]))
      return { html: p.metrics?.length ? `${list(p.metrics.map(m => `${esc(m.label)}: <b>${esc(m.value)}%</b>${m.base != null ? ` (baseline ${esc(m.base)}%)` : ""}`))}${p.metricsNote ? `<p>${esc(p.metricsNote)}.</p>` : ""}` : `<p>${esc(p.title)} has no published measurements yet. ${esc(p.next || "")}</p>`, src: projSrc([p]), follow: ["What would he change next?", "Is it live?"] };
    if (has(t, ["change", "next", "improve", "weak", "limit", "wrong", "fix", "missing", "future", "lacks"]))
      return { html: `<p>${esc(p.next || "No next steps are listed for this project.")}</p>`, src: projSrc([p]) };
    if (has(t, ["stack", "tech", "built with", "technolog", "tools", "language", "framework", "use "]))
      return { html: `<p>${esc(p.title)} is built with ${esc(p.stack.join(", "))}.</p>`, src: projSrc([p]), follow: ["How does it work?", "Is it live?"] };
    if (has(t, ["code", "source", "repo", "github"]))
      return { html: `<p>Source code: ${ext(p.code, p.code.replace("https://", ""))}.</p>`, src: projSrc([p]) };
    return { html: `<p>${esc(p.summary)}</p>${list(p.points.map(esc))}`, src: projSrc([p]), follow: ["How was it measured?", "Is it live?", "What would he change next?"] };
  },
  compare: (a, b) => {
    const row = p => `<b>${plink(p)}</b>: ${esc(p.summary.split(". ")[0])}. Built with ${esc(p.stack.slice(0, 5).join(", "))}.${p.metrics?.length ? ` ${esc(p.metrics[0].label)} ${esc(p.metrics[0].value)}%.` : ""}${p.live ? " Live demo available." : ""}`;
    return { html: list([row(a), row(b)]), src: projSrc([a, b]) };
  }
};

let curQ = "";
function route(raw) {
  const t = norm(spellfix(raw)); curQ = t;
  const only = re => re.test(t.trim());
  if (!t.trim()) return null;
  if (only(/^(hi+|hello+|hey+|hii+|namaste|namaskaram|yo|good (morning|afternoon|evening)|hola)( there| shyam)?$/)) return A.greet();
  if (only(/^((thanks?|thank you|thx|ty|ok(ay)?|cool|great|nice|awesome|bye|goodbye|see you|got it|perfect)( so much| a lot)?\s*)+$/)) return A.thanks();
  if (has(t, ["this site", "this website", "this portfolio", "built this", "made this"])) return A.site();
  if (has(t, ["interesting", "fun fact", "surprise me", "something cool"])) return A.fun();
  if (has(t, ["who are you", "are you ai", "are you a bot", "are you chatgpt", "are you real", "how do you work", "what are you"])) return A.self();
  if (has(t, ["what can i ask", "help", "what can you do", "options"]) && t.length < 30) return A.help();

  const ps = findProjects(t);
  if (ps.length >= 2 || (ps.length === 1 && has(t, ["compare", "versus", " vs ", "difference", "better"]) && last.project && last.project !== ps[0]))
    return A.compare(ps[0], ps[1] || last.project);

  for (const f of P.faq || []) if (has(t, f.match.map(m => norm(m).trim()))) {
    if (/experience/.test(f.match.join()) && ps.length) break;
    return A.faq(f);
  }
  if (has(t, ["resume", "cv", "biodata", "curriculum"]) && !has(t, ["screener"])) return A.resume();
  if (has(t, ["phone", "mobile number"])) return A.faq(P.faq.find(f => f.match.includes("phone")));
  if (has(t, ["why should", "why hire", "why would", "strength", "strongest skill", "best skill", "good at", "stand out", "unique", "good fit", "fit for", "what makes him"]) && !/ (backend|frontend|server side|ui) /.test(t)) return A.hire();
  if (has(t, ["email", "contact", "reach", "get in touch", "connect with", "message him"])) return A.contact();
  if (hasWord(t, "github") && !ps.length) return A.github();
  if (hasWord(t, "linkedin")) return A.linkedin();
  { const pr = (P.profiles || []).find(x => t.includes(x.label.toLowerCase())); if (pr) return { html: `<p>His ${esc(pr.label)} profile: ${ext(pr.url, pr.url.replace(/^https?:\/\/(www\.)?/, ""))}${pr.note ? `. ${esc(pr.note)}` : ""}.</p>`, src: [S.contact] }; }
  if (has(t, ["leetcode", "kaggle", "hugging face", "huggingface", "codechef", "codeforces", "medium", "blog", "twitter"])) return { html: `<p>That profile isn’t linked on this site. His public profiles are ${[ext("https://github.com/" + P.github, "GitHub"), ext(P.linkedin, "LinkedIn"), ...(P.profiles || []).map(x => ext(x.url, x.label))].join(", ")}.</p>`, src: [S.contact] };
  if (has(t, ["remote", "work from home", "wfh"])) return A.remote();
  if (has(t, ["relocat", "where is he", "based", "location", "city", "cities", "from where", "where does he live", "where is shyam", "hometown", "where can he work", "which locations", "open to"])) return A.location();
  if (has(t, ["educat", "degree", "college", "university", "cgpa", "gpa", "graduat", "btech", "b.tech", "study", "studied", "marks", "school"])) return A.education();
  if (has(t, ["speak", "spoken", "mother tongue", "native language"]) || (has(t, ["language"]) && has(t, ["telugu", "hindi", "english", "tamil", "kannada"]))) return A.spoken();

  for (const o of ORGS) if (o.names.some(n => n.length > 2 && t.includes(n))) {
    if (o.x) return A.role(o.x);
    if (findTech(t).known.length && !has(t, ["certif", "course"])) break;
    const cs = P.certifications.filter(c => o.names.some(n => c.by.toLowerCase().includes(n)));
    if (cs.length) return A.certBy(cs);
  }
  if (has(t, ["certif", "certificate", "courses", "credential"])) return A.certs();
  if (has(t, ["how many", "number of", "count", "total"])) { const c = A.counts(t); if (c) return c; }
  { const ft = findTech(t); if (has(t, ["experience", "internship", "intern ", "worked", "work history", "companies", "company", "jobs", "employment", "career"]) && !ps.length && !ft.known.length && !ft.unknown.length) return A.experience(); }
  if (/ (backend|server side|apis?) /.test(t) && !ps.length) return A.side("backend");
  if (/ (frontend|ui|user interface|react developer) /.test(t) && !ps.length) return A.side("frontend");
  if (has(t, ["tell me about him", "tell me about shyam", "about shyam", "about him", "who is", "yourself", "introduce", "summary", "profile", "what does he do", "background", "overview", "elevator"]) && !ps.length) return A.about();
  if (has(t, ["weakness", "weak point", "improve", "limitation", "what would he change"]) && !ps.length) return A.weakness();

  const gk = Object.keys(GLOSSARY).find(k => hasWord(t, k) || (k === "websocket" && /websockets?/.test(t)) || (k === "fine-tuning" && /fine.?tun/.test(t)) || (k === "embedding" && /embeddings?/.test(t)));
  if (gk && has(t, ["what is", "what are", "whats", "explain", "meaning", "define", "means"]) && !ps.length) return A.glossary(gk, t);

  if (has(t, ["live", "demo", "deployed", "running", "try"]) && !ps.length && !(/ it |this|that/.test(t) && last.project)) return A.live();
  let p = ps[0] || (/( it | its |this project|that project|this one|that one|^ how does it| the project )/.test(t) && last.project) || null;
  if (p) return A.project(p, t);
  if (has(t, ["best", "strongest", "flagship", "favourite", "favorite project", "proud", "top project", "main project"])) return A.best();

  const tech = findTech(t);
  if (tech.known.length || tech.unknown.length) {
    if (has(t, ["project"]) && tech.known.length) {
      const set = P.projects.filter(p => tech.known.some(k => techEvidence(k).projects.includes(p)));
      if (set.length) return A.projects(set);
    }
    return A.tech(tech.known, tech.unknown);
  }
  const cat = [["rag", /\brag\b|retrieval/], ["agents", /agent/], ["web", /web|full.?stack|front.?end|back.?end|react|next/], ["ml", /\bml\b|machine learning|\bai\b|nlp|classif/]].find(([, re]) => re.test(t));
  if (has(t, ["project", "work", "portfolio", "built", "build", "made", "apps"])) return A.projects(cat ? P.projects.filter(p => p.tags.includes(cat[0])) : P.projects);
  if (has(t, ["skill", "stack", "tech", "tools", "languages", "know", "technologies", "programming", "framework", "librar"])) return A.skills();
  if (has(t, ["open source", "github", "repo"])) return A.github();

  const hits = bm25(t);
  if (hits.length && hits[0].s >= 2.2) {
    const d = hits[0].d;
    if (d.p) return A.project(d.p, t);
    if (d.x) return A.role(d.x);
    if (d.c) return A.certBy([d.c]);
    if (d.f) return A.faq(d.f);
  }
  return null;
}
function answer(q) {
  const parts = q.split(/\?+|\s+(?:and also|also|plus)\s+/i).map(s => s.trim()).filter(s => s.length > 2);
  const outs = (parts.length > 1 ? parts.slice(0, 3) : [q]).map(route).filter(Boolean);
  if (!outs.length) return {
    html: `<p>That isn’t covered on this site, and I don’t want to guess. You can ask Shyam directly: <a href="mailto:${esc(P.email)}?subject=${encodeURIComponent("Question from your portfolio")}&body=${encodeURIComponent(q)}">email this question to him</a>.</p>`,
    src: [], follow: ["What can I ask?", "Tell me about Shyam", "Which projects have live demos?"] };
  return { html: outs.map(o => o.html).join(""), src: [...new Map(outs.flatMap(o => o.src || []).map(s => [s.href + s.title, s])).values()].slice(0, 5), follow: outs.at(-1).follow };
}
/* ---- optional AI answers through the Worker (see /worker) ---- */
const aiHist = [];
const SAFE_HOSTS = new Set([location.host, ...(JSON.stringify(P).match(/https?:\/\/[^\s"'\\)]+/g) || []).map(u => { try { return new URL(u).host; } catch { return ""; } })].filter(Boolean));
function md(text) {
  const okUrl = u => { try { return SAFE_HOSTS.has(new URL(u.replace(/&amp;/g, "&")).host); } catch { return false; } };
  const inline = s => esc(s.replace(/<(https?:\/\/[^>\s]+)>/g, "$1"))
    .replace(/\*\*(.+?)\*\*/g, "<b>$1</b>")
    .replace(/\[([^\]]+)\]\((https?:\/\/[^)\s]+|mailto:[^)\s]+)\)/g, (m, t, u) => {
      const ok = u.startsWith("mailto:") ? u.slice(7).split("?")[0] === P.email : (() => { try { return SAFE_HOSTS.has(new URL(u.replace(/&amp;/g, "&")).host); } catch { return false; } })();
      return ok ? `<a href="${u}" target="_blank" rel="noopener">${t}</a>` : t;
    })
    .replace(/(^|\s)(https?:\/\/[^\s<]+[^\s<.,;:!?)])/g, (m, pre, u) => okUrl(u) ? `${pre}<a href="${u}" target="_blank" rel="noopener">${u.replace(/^https?:\/\//, "")}</a>` : m);
  const out = []; let ul = [];
  const flush = () => { if (ul.length) { out.push(`<ul>${ul.map(i => `<li>${i}</li>`).join("")}</ul>`); ul = []; } };
  for (const line of String(text).split(/\n+/)) {
    const m = line.match(/^\s*(?:[-*•]|\d+[.)])\s+(.*)/);
    if (m) ul.push(inline(m[1])); else if (line.trim()) { flush(); out.push(`<p>${inline(line.trim())}</p>`); }
  }
  flush(); return out.join("");
}
async function aiAnswer(q) {
  const url = P.ai?.endpoint; if (!url) return null;
  const ctl = new AbortController(), tm = setTimeout(() => ctl.abort(), 15000);
  try {
    const r = await fetch(url, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ q, history: aiHist.slice(-4) }), signal: ctl.signal });
    if (!r.ok) return null;
    const d = await r.json(); return d.answer || null;
  } catch { return null; } finally { clearTimeout(tm); }
}
function ask() {
  const d = $("#ask"), q = $("#askQ"), body = $("#askBody");
  const sugg = ["Tell me about Shyam", "What is his best project?", "Does he know LangGraph?", "Which projects have live demos?", "Is he a fresher?", "Download his resume"];
  const chips = arr => `<div class="sugg">${arr.map(s => `<button class="chip" type="button" data-q="${esc(s)}">${esc(s)}</button>`).join("")}</div>`;
  const idle = () => (body.innerHTML = chips(sugg));
  const render = (html, a, note) => {
    body.innerHTML = `<div class="ans">${html}</div>${a.src?.length ? `<div class="src">Sources ${a.src.map(s => `<a href="${esc(s.href)}">${esc(s.title)}</a>`).join("")}</div>` : ""}${note ? `<p class="ainote">${note}</p>` : ""}${a.follow?.length ? chips(a.follow) : ""}`;
  };
  let seq = 0;
  const run = async (text, useAI) => {
    if (!text.trim()) return idle();
    const a = answer(text), my = ++seq;
    if (!useAI || !P.ai?.endpoint) return render(a.html, a);
    body.innerHTML = `<div class="ans thinking" aria-label="Thinking"><span></span><span></span><span></span></div>`;
    const ai = await aiAnswer(text);
    if (my !== seq) return;
    if (!ai) return render(a.html, a);
    aiHist.push({ role: "user", content: text }, { role: "assistant", content: ai });
    render(md(ai), a, "AI answer written from this site’s content. Check the linked sections for details.");
  };
  const open = text => { if (!d.open) { d.showModal(); q.value = text || ""; text ? run(text) : idle(); q.focus(); } };
  $("#askOpen").addEventListener("click", () => open());
  $$("[data-ask]").forEach(b => b.addEventListener("click", () => open(b.dataset.ask || "")));
  addEventListener("keydown", e => {
    if ((e.key === "k" && (e.ctrlKey || e.metaKey)) || (e.key === "/" && !/input|textarea/i.test(document.activeElement.tagName))) { e.preventDefault(); open(); }
  });
  $("#askForm").addEventListener("submit", e => { e.preventDefault(); run(q.value, true); });
  body.addEventListener("click", e => {
    const s = e.target.closest("[data-q]"); if (s) { q.value = s.dataset.q; run(s.dataset.q); q.focus(); return; }
    const a = e.target.closest("a[href^='#']"); if (!a) return;
    e.preventDefault(); d.close();
    const id = a.getAttribute("href").slice(1);
    if (P.projects.some(p => p.id === id)) openProject(id);
    else if (id === "resume") openResume();
    else document.getElementById(id)?.scrollIntoView({ behavior: reduced ? "auto" : "smooth" });
  });
  window.__ask = answer; // for testing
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
  const nav = $("#nav"), mb = $("#menuBtn"), mn = $("#mainNav");
  const setMenu = on => { mn.classList.toggle("open", on); mb.setAttribute("aria-expanded", on); mb.textContent = on ? "Close" : "Menu"; };
  mb.addEventListener("click", () => setMenu(!mn.classList.contains("open")));
  mn.addEventListener("click", e => { if (e.target.closest("a")) setMenu(false); });
  addEventListener("keydown", e => { if (e.key === "Escape" && mn.classList.contains("open")) { setMenu(false); mb.focus(); } });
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

/* ---------- Resume viewer: the PDF opens on this page (pdf.js loads only when needed) ---------- */
let openResume = () => {};
function resume() {
  if (!P.resume) return;
  const d = $("#cv"), stage = $("#cvStage"), pages = $("#cvPages"), p1 = $("#cvP1"), peek = $("#cvPeek"), btn = $("#cvBtn"), msg = $("#cvMsg"), zb = $("#cvZoom");
  const abs = u => new URL(u, location.href).href, VENDOR = "assets/vendor/pdfjs/";
  const shareUrl = location.origin + location.pathname + "#resume";
  const fine = matchMedia("(hover: hover) and (pointer: fine)");
  $("#cvDl").href = $("#cvOpen").href = P.resume;
  $("#cvDl").download = P.resume.split("/").pop();
  const canShare = () => !fine.matches && !!navigator.share;
  $("#cvShareTx").textContent = canShare() ? "Share" : "Copy link";
  $("#cvTitle").textContent = `${P.name}, resume`;

  let docP = null, bytes = 0, built = false, peekDone = false, peeking = false;
  const load = () => docP ||= (async () => {
    const lib = await import(abs(VENDOR + "pdf.min.mjs"));
    lib.GlobalWorkerOptions.workerSrc = abs(VENDOR + "pdf.worker.min.mjs");
    const res = await fetch(abs(P.resume)); if (!res.ok) throw new Error(res.status);
    const data = await res.arrayBuffer(); bytes = data.byteLength;
    return lib.getDocument({ data, standardFontDataUrl: abs(VENDOR + "fonts/"), isEvalSupported: false }).promise;
  })().catch(e => { docP = null; throw e; });
  // draw a page into a canvas that is cssW CSS pixels wide (sharp on high-DPI screens, capped for memory)
  const paint = async (page, canvas, cssW) => {
    const v1 = page.getViewport({ scale: 1 });
    const px = Math.min(cssW * Math.min(devicePixelRatio || 1, 2.5), 3000);
    const v = page.getViewport({ scale: px / v1.width });
    canvas.width = Math.round(v.width); canvas.height = Math.round(v.height);
    await page.render({ canvasContext: canvas.getContext("2d"), viewport: v }).promise;
    return v1;
  };
  const pct = (a, b) => (a / b * 100).toFixed(3) + "%";
  const when = s => { const m = /D:(\d{4})(\d{2})(\d{2})/.exec(s || ""); return m ? new Date(+m[1], m[2] - 1, +m[3]).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" }) : ""; };

  const build = async () => {
    if (built) return; built = true;
    try {
      const doc = await load();
      const info = (await doc.getMetadata().catch(() => null))?.info || {};
      const kb = Math.max(1, Math.round(bytes / 1024)), up = when(info.ModDate || info.CreationDate);
      $("#cvMeta").textContent = `${doc.numPages} ${doc.numPages > 1 ? "pages" : "page"}, ${kb} KB PDF${up ? `, updated ${up}` : ""}`;
      for (let i = 1; i <= doc.numPages; i++) {
        const page = await doc.getPage(i);
        const el = i === 1 ? p1 : pages.appendChild(Object.assign(document.createElement("div"), { className: "paper" }));
        const c = document.createElement("canvas"); c.setAttribute("aria-hidden", "true");
        const v1 = await paint(page, c, Math.min(1640, Math.max(stage.clientWidth - 32, 320) * 2));
        el.style.aspectRatio = `${v1.width} / ${v1.height}`;
        el.replaceChildren(c); el.classList.add("ready");
        for (const a of await page.getAnnotations()) {          // keep the PDF's own links clickable
          if (a.subtype !== "Link" || !/^(https?:|mailto:)/i.test(a.url || "")) continue;
          const [x1, y1, x2, y2] = v1.convertToViewportRectangle(a.rect);
          const l = Object.assign(document.createElement("a"), { className: "lk", href: a.url });
          if (!/^mailto:/i.test(a.url)) { l.target = "_blank"; l.rel = "noopener"; }
          l.setAttribute("aria-label", a.url.replace(/^mailto:/i, "Email ").replace(/^https?:\/\/(www\.)?/i, "").replace(/\/$/, ""));
          Object.assign(l.style, { left: pct(Math.min(x1, x2), v1.width), top: pct(Math.min(y1, y2), v1.height), width: pct(Math.abs(x2 - x1), v1.width), height: pct(Math.abs(y2 - y1), v1.height) });
          el.append(l);
        }
        const t = await page.getTextContent();                 // the text, for screen readers and find-in-page tools
        el.append(Object.assign(document.createElement("div"), { className: "sr", textContent: t.items.map(x => x.str + (x.hasEOL ? "\n" : "")).join("") }));
      }
    } catch {
      built = false;
      p1.classList.add("ready");
      p1.innerHTML = `<div class="cverr"><p>The preview didn’t load. The PDF still works.</p><a class="dk go" href="${esc(P.resume)}" target="_blank" rel="noopener">Open the PDF</a></div>`;
    }
  };

  // Hovering the hero button lifts a small copy of the first page
  const showPeek = async () => {
    peeking = true;
    try {
      if (!peekDone) { const doc = await load(); await paint(await doc.getPage(1), $("canvas", peek), 132); peekDone = true; }
      if (peeking && !d.open) peek.classList.add("show");
    } catch {}
  };
  const hidePeek = () => { peeking = false; peek.classList.remove("show"); };
  btn.addEventListener("pointerenter", () => fine.matches && showPeek());
  btn.addEventListener("pointerleave", hidePeek);
  btn.addEventListener("focus", () => btn.matches(":focus-visible") && showPeek());
  btn.addEventListener("blur", hidePeek);
  btn.addEventListener("pointerdown", () => load().catch(() => {}));

  const setZoom = (on, e) => {
    const r0 = p1.getBoundingClientRect(), sr = stage.getBoundingClientRect();
    const fx = e ? (e.clientX - r0.left) / r0.width : .5, fy = e ? (e.clientY - r0.top) / r0.height : (sr.top + sr.height / 2 - r0.top) / r0.height;
    stage.classList.toggle("zoomed", on);
    zb.setAttribute("aria-pressed", on);
    $("#cvZoomTx").textContent = on ? "Zoom out" : "Zoom in";
    $("#cvZoomIc").setAttribute("d", on ? "m16 16 4 4M8.5 11h5" : "m16 16 4 4M8.5 11h5M11 8.5v5");
    const r1 = p1.getBoundingClientRect();   // keep the point under the cursor (or the centre) where it was
    stage.scrollLeft += r1.left + fx * r1.width - (e ? e.clientX : sr.left + sr.width / 2);
    stage.scrollTop += r1.top + fy * r1.height - (e ? e.clientY : sr.top + sr.height / 2);
  };

  const open = from => {
    if (d.open) return;
    const src = peek.classList.contains("show") ? peek : from;
    const r0 = src?.getBoundingClientRect();
    hidePeek();
    $$("dialog[open]").forEach(x => x.close());
    d.classList.remove("closing");
    d.showModal();
    stage.classList.remove("zoomed"); stage.scrollTo(0, 0);
    try { if (location.hash !== "#resume") history.replaceState(null, "", "#resume"); } catch {}
    if (r0 && r0.width && !reduced) {   // the page grows out of whatever was clicked
      const r1 = p1.getBoundingClientRect(), k = r0.width / r1.width;
      p1.animate([{ transform: `translate(${r0.left - r1.left}px,${r0.top - r1.top}px) scale(${k})${src === peek ? " rotate(-2deg)" : ""}`, opacity: src === peek ? 1 : 0 }, { transform: "none", opacity: 1 }],
        { duration: 560, easing: "cubic-bezier(.2,.8,.2,1)" });
    }
    build();
  };
  const close = () => {
    if (!d.open) return;
    if (reduced) return d.close();
    d.classList.add("closing"); setTimeout(() => d.close(), 160);
  };
  openResume = open;
  d.addEventListener("cancel", e => { e.preventDefault(); close(); });
  d.addEventListener("close", () => {
    d.classList.remove("closing");
    if (location.hash === "#resume") try { history.replaceState(null, "", location.pathname + location.search); } catch {}
  });
  $("[data-cvclose]", d).addEventListener("click", close);
  stage.addEventListener("click", e => {
    if (e.target.closest("a")) return;
    if (e.target.closest(".paper.ready canvas")) setZoom(!stage.classList.contains("zoomed"), e);
    else if (!e.target.closest(".paper")) close();
  });
  zb.addEventListener("click", () => setZoom(!stage.classList.contains("zoomed")));

  let tm;
  const say = t => { msg.textContent = t; msg.classList.add("on"); clearTimeout(tm); tm = setTimeout(() => msg.classList.remove("on"), 2200); };
  $("#cvShare").addEventListener("click", async () => {
    if (canShare()) {
      try { await navigator.share({ title: `${P.name}, resume`, text: `${P.name}, ${P.role}`, url: shareUrl }); return; }
      catch (e) { if (e.name === "AbortError") return; }
    }
    try { await navigator.clipboard.writeText(shareUrl); say("Link copied. It opens this resume."); }
    catch { say(shareUrl); }
  });
  $("#cvDl").addEventListener("click", () => say("Downloading the PDF"));

  btn.addEventListener("click", e => { if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return; e.preventDefault(); open(btn); });
  document.addEventListener("click", e => {
    const a = e.target.closest("[data-cv], a[href='#resume']"); if (!a || a === btn || e.metaKey || e.ctrlKey) return;
    e.preventDefault(); open(a);
  });
}

identity(); projects(); about(); buildKB(); ask(); chrome(); resume(); github(); routeHash();
}
