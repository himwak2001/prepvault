const SUPABASE_URL = window.ENV_SUPABASE_URL || "YOUR_SUPABASE_URL",
  SUPABASE_ANON = window.ENV_SUPABASE_ANON || "YOUR_SUPABASE_ANON_KEY";
const sb = supabase.createClient(SUPABASE_URL, SUPABASE_ANON);
marked.setOptions({ breaks: true, gfm: true });

// ── HELPERS ───────────────────────────────────────────────
const $ = (id) => document.getElementById(id),
  $$ = (s, r = document) => r.querySelectorAll(s);
const show = (id) => $(id).classList.remove("hidden"),
  hide = (id) => $(id).classList.add("hidden");
const ic = (p, sw = 2, sz, cls) =>
  `<svg${cls ? ` class="${cls}"` : ""}${sz ? ` width="${sz}" height="${sz}"` : ""} viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="${sw}">${p}</svg>`;
const spin = (n) =>
  `<span class="spinner" style="width:${n}px;height:${n}px;border-width:2px"></span>`;
const TR = (x = "") =>
  `<polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14H6L5 6"/>${x}<path d="M9 6V4h6v2"/>`;
const P = {
  plus: '<path d="M12 5v14M5 12h14"/>',
  check: '<polyline points="20 6 9 17 4 12"/>',
  edit: '<path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/>',
  copy: '<rect x="9" y="9" width="13" height="13" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/>',
  lock: '<rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/>',
  sun: '<circle cx="12" cy="12" r="5"/><path d="M12 1v2M12 21v2M4.22 4.22l1.42 1.42M18.36 18.36l1.42 1.42M1 12h2M21 12h2M4.22 19.78l1.42-1.42M18.36 5.64l1.42-1.42"/>',
  ext: '<path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/><polyline points="15 3 21 3 21 9"/><line x1="10" y1="14" x2="21" y2="3"/>',
  cpu: '<rect x="4" y="4" width="16" height="16" rx="2"/><rect x="9" y="9" width="6" height="6"/><path d="M9 1v3M15 1v3M9 20v3M15 20v3M20 9h3M20 14h3M1 9h3M1 14h3"/>',
  spark:
    '<path d="M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8z"/>',
  people:
    '<path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/>',
  move: '<path d="M5 9l4-4 4 4"/><path d="M9 5v14"/><path d="M19 15l-4 4-4-4"/><path d="M15 19V5"/>',
  sd: '<rect x="2" y="3" width="8" height="6" rx="1.5"/><rect x="14" y="3" width="8" height="6" rx="1.5"/><rect x="8" y="15" width="8" height="6" rx="1.5"/><path d="M6 9v3h12V9M12 12v3"/>',
  doc: '<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/>',
};
const esc = (s) =>
  String(s)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
const escAttr = (s) => String(s).replace(/"/g, "&quot;").replace(/'/g, "&#39;");
const ls = (k, v) =>
  v === undefined ? localStorage.getItem(k) : localStorage.setItem(k, v);
const toggleSet = (s, v, add) =>
  s[(add === undefined ? !s.has(v) : add) ? "add" : "delete"](v);
const plural = (n, w) => `${n} ${w}${n !== 1 ? "s" : ""}`;
const displayName = (fn, em) =>
  (fn || "").trim() || (em ? em.split("@")[0] : "User");
const toast = (msg, type = "ok", dur = 3200) => {
  const el = document.createElement("div");
  el.className = `toast ${type}`;
  el.textContent = msg;
  $("toast-root").appendChild(el);
  setTimeout(() => el.remove(), dur);
};
const showConfirm = (title, body) =>
  new Promise((res) => {
    const done = (v) => {
      hide("confirm-modal");
      res(v);
    };
    $("confirm-title").textContent = title;
    $("confirm-body").textContent = body;
    show("confirm-modal");
    $("confirm-yes").onclick = () => done(true);
    $("confirm-no").onclick = () => done(false);
  });
const fetchTopicData = (id) =>
  Promise.all([
    sb.from("sections").select("*").eq("topic_id", id).order("sort_order"),
    sb
      .from("questions")
      .select("*")
      .eq("topic_id", id)
      .order("sort_order")
      .order("created_at"),
  ]);
const clearAuthFields = () =>
  ["auth-email", "auth-password", "auth-name", "auth-confirm"].forEach(
    (i) => ($(i).value = ""),
  );

// ── STATE ─────────────────────────────────────────────────
const state = {
  user: null,
  mode: "dashboard",
  topics: [],
  topicsLoaded: false,
  sections: [],
  questions: [],
  currentTopicId: null,
  editingQId: null,
  editingTopicId: null,
  editingTopicKind: "qa",
  editingSectionId: null,
  movingQId: null,
  activeConceptId: null,
  activeTopicObj: null,
  theme: ls("pv-theme") || "auto",
  expandedSections: new Set(),
  progress: (() => {
    try {
      return JSON.parse(ls("pv-progress") || "{}");
    } catch {
      return {};
    }
  })(),
  statusFilter: "all",
  zenMode: false,
  focusedCardId: null,
};
const isSDTopic = (t) => t?.kind === "sd";
const ownerId = (tid) =>
  (state.topics.find((t) => t.id === tid) || {}).user_id || state.user.id;
const modeTopics = () =>
  state.topics.filter((t) =>
    state.mode === "sd" ? isSDTopic(t) : !isSDTopic(t),
  );

function setAppMode(mode) {
  state.mode = mode;
  if ($("content")) $("content").onclick = null;
  const inNotes = mode === "qa" || mode === "sd",
    isSD = mode === "sd";
  $("sidebar-search")?.classList.toggle("hidden", !inNotes);
  $("sidebar-topics")?.classList.toggle("hidden", !inNotes);
  $("sidebar-spacer")?.classList.toggle("hidden", inNotes);
  $("sidebar-nav")?.classList.toggle("in-qa", inNotes);
  if ($("search-input"))
    $("search-input").placeholder = isSD
      ? "Search concepts…"
      : "Search questions…";
  if ($("sidebar-topics-label"))
    $("sidebar-topics-label").textContent = isSD
      ? "System Design Modules"
      : "Notebooks & Topics";
  if ($("new-topic-label"))
    $("new-topic-label").textContent = isSD ? "New Module" : "New Topic";
  $$(".nav-item").forEach((el) =>
    el.classList.toggle("active", el.dataset.nav === mode),
  );
  if (!inNotes && $("search-input")) $("search-input").value = "";
  renderTopicsList();
}

// ── MERMAID & THEME ───────────────────────────────────────
const getEffectiveTheme = () =>
  state.theme === "auto"
    ? matchMedia("(prefers-color-scheme:dark)").matches
      ? "dark"
      : "light"
    : state.theme;
let lastMermaidTheme = null;
const mmCache = new Map();
function initMermaid() {
  const t = getEffectiveTheme();
  if (lastMermaidTheme === t) return;
  lastMermaidTheme = t;
  const mm = {
    dark: [
      "#162638",
      "#F5F5F5",
      "#479EF5",
      "#333333",
      "#292929",
      "#242424",
      "#3D3D3D",
    ],
    sepia: [
      "#E9F1F9",
      "#2B2520",
      "#0F5A9C",
      "#EFE7D9",
      "#FAF6EE",
      "#F2ECE1",
      "#C8BBA6",
    ],
    light: [
      "#EBF3FC",
      "#242424",
      "#0F6CBD",
      "#FAFAFA",
      "#FFFFFF",
      "#F5F5F5",
      "#D1D1D1",
    ],
  }[t];
  mermaid.initialize({
    startOnLoad: false,
    theme: "base",
    securityLevel: "loose",
    themeVariables: {
      primaryColor: mm[0],
      primaryTextColor: mm[1],
      primaryBorderColor: mm[2],
      lineColor: mm[2],
      secondaryColor: mm[3],
      tertiaryColor: mm[4],
      textColor: mm[1],
      mainBkg: mm[0],
      nodeBorder: mm[2],
      clusterBkg: mm[5],
      clusterBorder: mm[6],
      edgeLabelBackground: mm[4],
      actorTextColor: mm[1],
      signalColor: mm[2],
      signalTextColor: mm[1],
      fontSize: "14px",
      fontFamily: "Segoe UI,system-ui,sans-serif",
    },
  });
}
const parseRgb = (s) => {
  const m = String(s || "").match(
    /rgba?\(\s*([\d.]+)\s*,\s*([\d.]+)\s*,\s*([\d.]+)(?:\s*,\s*([\d.]+))?\s*\)/i,
  );
  return !m || m[4] === "0" ? null : [+m[1], +m[2], +m[3]];
};
const rgbLum = ([r, g, b]) =>
  [r, g, b].reduce((s, v, i) => {
    v /= 255;
    return (
      s +
      (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4) *
        [0.2126, 0.7152, 0.0722][i]
    );
  }, 0);
const rgbContrast = (a, b) => {
  const l1 = rgbLum(a),
    l2 = rgbLum(b);
  return (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
};
function fixMermaidContrast(wrap) {
  const darkInk = [17, 24, 39],
    lightInk = [248, 250, 252],
    wrapBg = parseRgb(getComputedStyle(wrap).backgroundColor);
  wrap.querySelectorAll(".node,.cluster").forEach((node) => {
    const shape = node.querySelector(
      ":scope > rect,:scope > polygon,:scope > circle,:scope > ellipse,:scope > path.basic,:scope > g > rect,:scope > g > polygon,:scope > g > path",
    );
    if (!shape) return;
    const cs = getComputedStyle(shape),
      bg = parseRgb(cs.fill);
    if (!bg) return;
    const best =
      rgbContrast(bg, darkInk) >= rgbContrast(bg, lightInk)
        ? "#111827"
        : "#F8FAFC";
    node
      .querySelectorAll(
        ".nodeLabel,.cluster-label,foreignObject div,foreignObject span,foreignObject p",
      )
      .forEach((el) => {
        const cur = parseRgb(getComputedStyle(el).color);
        if (!cur || rgbContrast(bg, cur) < 4.5)
          el.style.setProperty("color", best, "important");
      });
    node.querySelectorAll("text,tspan").forEach((el) => {
      const cur = parseRgb(getComputedStyle(el).fill);
      if (!cur || rgbContrast(bg, cur) < 4.5)
        el.style.setProperty("fill", best, "important");
    });
    if (wrapBg && rgbLum(wrapBg) < 0.2) {
      const st = parseRgb(cs.stroke);
      if (st && rgbContrast(wrapBg, st) < 2.2)
        shape.style.setProperty("stroke", "rgba(255,255,255,.35)", "important");
    }
  });
}
function rerenderMermaidDiagrams() {
  $$('.q-answer-inner[data-rendered="1"]').forEach((el) => {
    if ((el.dataset.md || "").includes("```mermaid"))
      renderMdWithMermaid(el, el.dataset.md);
  });
  const art = $("sd-article"),
    cur =
      state.activeConceptId &&
      state.questions.find((x) => x.id === state.activeConceptId);
  if (art && cur && (cur.answer || "").includes("```mermaid"))
    renderMdWithMermaid(art, cur.answer);
  if (
    !$("editor-modal").classList.contains("hidden") &&
    ($("answer-editor").value || "").includes("```mermaid")
  )
    updatePreview();
}
const THEME_META = {
  auto: {
    label: "Auto (System)",
    icon: ic(
      '<circle cx="12" cy="12" r="9"/><path d="M12 3v18a9 9 0 0 0 0-18z" fill="currentColor"/>',
    ),
  },
  light: { label: "Light", icon: ic(P.sun) },
  sepia: {
    label: "Warm Paper",
    icon: ic(
      '<path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/>',
    ),
  },
  dark: {
    label: "Dark",
    icon: ic('<path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/>'),
  },
};
function applyTheme() {
  const t = state.theme,
    el = document.documentElement,
    btn = $("theme-toggle");
  if (t === "auto") el.removeAttribute("data-theme");
  else el.setAttribute("data-theme", t);
  if (btn && THEME_META[t]) {
    btn.innerHTML = THEME_META[t].icon;
    btn.title = `Theme: ${THEME_META[t].label} (press T to switch)`;
  }
  rerenderMermaidDiagrams();
}
function toggleTheme() {
  const ts = ["auto", "light", "sepia", "dark"];
  state.theme = ts[(ts.indexOf(state.theme) + 1) % 4];
  ls("pv-theme", state.theme);
  applyTheme();
  toast(`Theme: ${THEME_META[state.theme].label}`, "ok", 1600);
}
applyTheme();
matchMedia("(prefers-color-scheme:dark)").addEventListener("change", () => {
  if (state.theme === "auto") applyTheme();
});

// ── ZEN MODE & MASTERY PROGRESS ───────────────────────────
function toggleZenMode(force) {
  state.zenMode = typeof force === "boolean" ? force : !state.zenMode;
  document.body.classList.toggle("zen-mode", state.zenMode);
  const b = $("zen-toggle");
  if (b) {
    b.classList.toggle("active", state.zenMode);
    b.title = state.zenMode ? "Exit Focus Mode (F or Esc)" : "Focus Mode (F)";
  }
}
$("zen-toggle").onclick = () => toggleZenMode();
const saveProgress = () => {
  try {
    ls("pv-progress", JSON.stringify(state.progress));
  } catch {}
};
const getQStatus = (id) => state.progress[id] || "unseen";
const statusMarkup = (s) =>
  s === "mastered"
    ? ic(P.check, 2.5) + '<span class="q-status-label">Mastered</span>'
    : s === "review"
      ? ic(
          '<circle cx="12" cy="12" r="9"/><polyline points="12 7 12 12 15 14"/>',
          2.2,
        ) + '<span class="q-status-label">Review</span>'
      : ic('<circle cx="12" cy="12" r="9"/>') +
        '<span class="q-status-label">Unseen</span>';
const sdStatusLabel = (s) =>
  s === "mastered" ? "Revised" : s === "review" ? "In Progress" : "To Read";
function cycleQStatus(id, btn) {
  const o = ["unseen", "review", "mastered"],
    n = o[(o.indexOf(getQStatus(id)) + 1) % 3];
  if (n === "unseen") delete state.progress[id];
  else state.progress[id] = n;
  saveProgress();
  if (btn) {
    btn.dataset.status = n;
    btn.innerHTML = statusMarkup(n);
  }
  updateProgressUI();
  applyStatusFilter();
}
function updateProgressUI() {
  const done = (c) => getQStatus(c.dataset.id) === "mastered",
    pct = (a, b) => (b ? Math.round((a / b) * 100) : 0);
  $$(".section-block").forEach((b) => {
    const qs = [...b.querySelectorAll(".q-card")],
      f = b.querySelector(".section-progress-fill");
    if (f) f.style.width = `${pct(qs.filter(done).length, qs.length)}%`;
  });
  const cards = [...$$(".q-card")],
    m = cards.filter(done).length,
    p = pct(m, cards.length);
  if ($("progress-summary-text"))
    $("progress-summary-text").textContent =
      `${m}/${cards.length} mastered (${p}%)`;
  if ($("progress-summary-fill"))
    $("progress-summary-fill").style.width = `${p}%`;
}
function applyStatusFilter() {
  const f = state.statusFilter;
  $$(".filter-pill").forEach((p) =>
    p.classList.toggle("active", p.dataset.filter === f),
  );
  $$(".q-card").forEach((c) =>
    c.classList.toggle(
      "filtered-out",
      f !== "all" && getQStatus(c.dataset.id) !== f,
    ),
  );
}

// ── MARKDOWN & HIGHLIGHTING ───────────────────────────────
async function renderMdWithMermaid(el, md) {
  const theme = getEffectiveTheme(),
    frag = document.createDocumentFragment();
  if ((md || "").includes("```mermaid")) initMermaid();
  for (const part of (md || "").split(/(```mermaid[\s\S]*?```)/g)) {
    const mm = part.match(/^```mermaid\n?([\s\S]*?)```$/);
    if (mm) {
      const w = document.createElement("div"),
        src = mm[1].trim(),
        key = `${theme}:${src}`;
      w.className = "mermaid-wrapper";
      w.title = "Click to zoom diagram";
      try {
        let svg = mmCache.get(key);
        if (!svg) {
          svg = (
            await mermaid.render(
              "mm" + Math.random().toString(36).slice(2),
              src,
            )
          ).svg;
          if (mmCache.size > 80) mmCache.clear();
          mmCache.set(key, svg);
        }
        w.innerHTML = svg;
      } catch (e) {
        w.innerHTML = `<pre style="color:var(--red);font-size:.8rem;padding:8px">Diagram error: ${esc(e.message)}</pre>`;
      }
      frag.appendChild(w);
    } else if (part.trim()) {
      const d = document.createElement("div");
      d.innerHTML = DOMPurify.sanitize(marked.parse(part));
      d.querySelectorAll("pre").forEach(enhanceCodeBlock);
      frag.appendChild(d);
    }
  }
  el.replaceChildren(frag);
  el.querySelectorAll(".mermaid-wrapper").forEach(fixMermaidContrast);
}
const renderQuestionMd = (md) =>
  md ? DOMPurify.sanitize(marked.parse(md)) : "";
function enhanceCodeBlock(pre) {
  const code = pre.querySelector("code");
  if (!code) return;
  const lang = (
    Array.from(code.classList).find((c) => c.startsWith("language-")) ||
    "language-code"
  ).replace("language-", "");
  if (window.hljs) {
    try {
      hljs.highlightElement(code);
    } catch {}
  }
  const w = document.createElement("div"),
    h = document.createElement("div"),
    copy = `${ic(P.copy)}Copy`;
  w.className = "code-block-wrapper";
  h.className = "code-block-header";
  h.innerHTML = `<span class="code-lang-label">${esc(lang)}</span><button class="copy-btn">${copy}</button>`;
  const b = h.querySelector(".copy-btn");
  b.addEventListener("click", () =>
    navigator.clipboard.writeText(code.textContent).then(() => {
      b.innerHTML = ic(P.check) + "Copied!";
      b.style.color = "#54B054";
      setTimeout(() => {
        b.innerHTML = copy;
        b.style.color = "";
      }, 2000);
    }),
  );
  code.style.fontFamily =
    "'Cascadia Code','Cascadia Mono','Fira Code','SF Mono',Consolas,monospace";
  pre.parentNode.insertBefore(w, pre);
  w.append(h, pre);
}

// ── BOOT & AUTH ───────────────────────────────────────────
async function boot() {
  const {
    data: { session },
  } = await sb.auth.getSession();
  if (!session) return showAuthScreen("login");
  state.user = session.user;
  showApp();
}
let authMode = "login";
function showAuthScreen(mode = "login") {
  authMode = mode;
  show("auth-screen");
  hide("app");
  history.replaceState(null, "", location.pathname);
  updateAuthUI();
}
function updateAuthUI() {
  const L = authMode === "login",
    btn = $("auth-submit");
  $("auth-heading").textContent = L ? "Sign in" : "Create account";
  $("auth-sub").textContent = L
    ? "to continue to your PrepVault workspace."
    : "Set up your personal interview & DSA workspace.";
  btn.disabled = false;
  btn.innerHTML = L ? "Sign in" : "Create account";
  $("name-field").style.display = $("confirm-field").style.display = L
    ? "none"
    : "";
  $("auth-switch").innerHTML = L
    ? `No account? <a href="#" id="auth-toggle">Create one!</a>`
    : `Already have an account? <a href="#" id="auth-toggle">Sign in</a>`;
  $("auth-toggle").onclick = (e) => {
    e.preventDefault();
    authMode = L ? "signup" : "login";
    updateAuthUI();
  };
}
function setAuthLoading(on) {
  if (!on) return updateAuthUI();
  const b = $("auth-submit");
  b.disabled = true;
  b.innerHTML = `${spin(16)} ${authMode === "login" ? "Signing in…" : "Creating…"}`;
}
["auth-email", "auth-password", "auth-confirm"].forEach((id) =>
  $(id).addEventListener("keydown", (e) => {
    if (e.key === "Enter") $("auth-submit").click();
  }),
);
$("auth-submit").onclick = async () => {
  const email = $("auth-email").value.trim(),
    pwd = $("auth-password").value,
    name = $("auth-name").value.trim(),
    conf = $("auth-confirm").value;
  if (!email || !pwd) return toast("Email and password required", "err");
  if (pwd.length < 6)
    return toast("Password must be at least 6 characters", "err");
  setAuthLoading(true);
  const fail = (m, t = "err", d) => {
    toast(m, t, d);
    setAuthLoading(false);
  };
  if (authMode === "signup") {
    if (pwd !== conf) return fail("Passwords do not match");
    const { data: su, error: se } = await sb.auth.signUp({
      email,
      password: pwd,
      options: { data: { full_name: name } },
    });
    if (se) {
      if (!se.message.toLowerCase().includes("already"))
        return fail(se.message);
      toast("Account exists. Signing you in…", "warn");
      const { data, error } = await sb.auth.signInWithPassword({
        email,
        password: pwd,
      });
      if (error) return fail(error.message);
      state.user = data.user;
      return showApp();
    }
    if (su?.session) {
      state.user = su.session.user;
      return showApp();
    }
    toast("Account created! Check your email, then sign in.", "ok", 8000);
    authMode = "login";
    return setAuthLoading(false);
  }
  const { data, error } = await sb.auth.signInWithPassword({
    email,
    password: pwd,
  });
  if (error) {
    const m = error.message.toLowerCase();
    return m.includes("invalid login") || m.includes("invalid credentials")
      ? fail("Wrong email or password.")
      : m.includes("email not confirmed")
        ? fail("Please confirm your email first.", "warn", 6000)
        : m.includes("rate limit") || m.includes("too many")
          ? fail("Too many attempts. Wait a few minutes.", "warn", 6000)
          : fail(error.message);
  }
  state.user = data.user;
  showApp();
};

// ── APP INIT, TOPICS & CONTENT ────────────────────────────
const syncOwnProfile = () => {
  if (state.user?.email)
    sb.from("profiles")
      .upsert(
        {
          id: state.user.id,
          email: state.user.email.toLowerCase(),
          full_name: state.user.user_metadata?.full_name || null,
        },
        { onConflict: "id" },
      )
      .then(
        () => {},
        () => {},
      );
};
function showApp() {
  hide("auth-screen");
  show("app");
  const u = state.user;
  $("user-email").textContent = u.email || "";
  $("user-avatar").textContent = (u.user_metadata?.full_name ||
    u.email ||
    "U")[0].toUpperCase();
  syncOwnProfile();
  applyTheme();
  state.topicsLoaded = false;
  dsaLoaded = false;
  pubCache = null;
  showDashboard();
  loadTopics();
}
async function loadTopics() {
  const [own, sh] = await Promise.all([
    sb
      .from("topics")
      .select("*,questions(count)")
      .eq("user_id", state.user.id)
      .order("created_at"),
    sb
      .from("topic_shares")
      .select("permission,owner_email,topic:topics(*,questions(count))")
      .eq("shared_with_email", (state.user.email || "").toLowerCase()),
  ]);
  if (own.error) return toast("Failed to load topics", "err");
  const shRows = (sh.data || []).filter(
    (r) => r.topic && r.topic.user_id !== state.user.id,
  );
  const oIds = [...new Set(shRows.map((r) => r.topic.user_id).filter(Boolean))];
  const { data: profs } = oIds.length
    ? await sb.from("profiles").select("id,full_name").in("id", oIds)
    : { data: [] };
  const ownerMap = new Map((profs || []).map((p) => [p.id, p.full_name]));
  state.topics = [
    ...(own.data || []),
    ...shRows.map((r) => ({
      ...r.topic,
      _shared: true,
      _perm: r.permission,
      _owner: displayName(ownerMap.get(r.topic.user_id), r.owner_email),
    })),
  ];
  state.topicsLoaded = true;
  renderTopicsList();
  if (state.mode === "dashboard") updateDashTopicStats();
}
function renderTopicsList(filter = "") {
  const el = $("topics-list");
  if (!state.topicsLoaded && !state.topics.length) {
    el.innerHTML = `<div style="padding:12px;font-size:.8rem;color:var(--text-3)">Loading…</div>`;
    return;
  }
  const base = modeTopics(),
    list = filter
      ? base.filter((t) => t.name.toLowerCase().includes(filter.toLowerCase()))
      : base;
  if (!list.length) {
    el.innerHTML = `<div style="padding:12px;font-size:.82rem;color:var(--text-3)">${filter ? "No matches." : state.mode === "sd" ? "No modules yet." : "No topics yet."}</div>`;
    return;
  }
  const item = (t) =>
    `<div class="topic-item${t.id === state.currentTopicId ? " active" : ""}" data-id="${t.id}"${t._shared ? ` title="Shared by ${escAttr(t._owner || "someone")} · ${t._perm === "edit" ? "can edit" : "view only"}"` : ""}><span class="ti-name">${esc(t.name)}</span>${t._shared ? ic(P.people, 2.2, 11, "ti-lock") : t.is_public ? ic(P.lock, 2.2, 11, "ti-lock") : ""}<span class="ti-badge">${t.questions?.[0]?.count ?? 0}</span></div>`;
  const shr = list.filter((t) => t._shared);
  el.innerHTML =
    list
      .filter((t) => !t._shared)
      .map(item)
      .join("") +
    (shr.length
      ? `<div class="ti-group">Shared with me</div>` + shr.map(item).join("")
      : "");
}
const saveExpandedState = () =>
  $$(".section-block").forEach((b) =>
    toggleSet(
      state.expandedSections,
      b.dataset.sectionId,
      !b.classList.contains("collapsed"),
    ),
  );

function formatUpdated(iso) {
  if (!iso) return { label: "Recently", full: "" };
  const d = new Date(iso);
  if (isNaN(d)) return { label: "Recently", full: "" };
  const diffDays = Math.floor((Date.now() - d.getTime()) / 864e5);
  const full = d.toLocaleString(undefined, {
    dateStyle: "medium",
    timeStyle: "short",
  });
  const label =
    diffDays <= 0
      ? "Today"
      : diffDays === 1
        ? "Yesterday"
        : diffDays < 7
          ? `${diffDays}d ago`
          : d.toLocaleDateString(undefined, {
              month: "short",
              day: "numeric",
              year: "numeric",
            });
  return { label, full };
}
const touchTopicUpdated = (tid, delta = 0) => {
  if (!tid) return;
  const now = new Date().toISOString(),
    loc = state.topics.find((t) => t.id === tid);
  if (loc) {
    loc.updated_at = now;
    if (delta && loc.questions?.[0])
      loc.questions[0].count = Math.max(
        0,
        (loc.questions[0].count || 0) + delta,
      );
    if (delta) renderTopicsList();
  }
  pubCache = null;
  sb.from("topics")
    .update({ updated_at: now })
    .eq("id", tid)
    .eq("user_id", state.user.id)
    .then(
      () => {},
      () => {},
    );
};
const topicMetaBadge = (topic) => {
  const upd = formatUpdated(topic.updated_at || topic.created_at);
  return topic._shared
    ? `<span class="badge badge-blue">${ic(P.people, 2.2, 11)} Shared by ${esc(topic._owner || "someone")} · ${topic._perm === "edit" ? "Can edit" : "View only"}</span>`
    : topic.is_public
      ? `<span class="badge badge-green">${ic('<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>', 2.2, 11)} Public${topic._author ? ` · by ${esc(topic._author)}` : ""}</span><span class="badge badge-neutral" title="${escAttr(upd.full)}">Updated ${esc(upd.label)}</span>`
      : `<span class="badge badge-yellow">${ic(P.lock, 2.2, 11)} Private</span>`;
};

async function openTopicView(topic, isPublicPreview = false, selectCid = null) {
  if (!topic) return;
  const isSd = isSDTopic(topic);
  setAppMode(isSd ? "sd" : "qa");
  if (topic.id !== state.currentTopicId) {
    state.expandedSections.clear();
    state.statusFilter = "all";
    state.focusedCardId = null;
    state.activeConceptId = selectCid;
  } else if (selectCid) state.activeConceptId = selectCid;
  state.currentTopicId = topic.id;
  state.activeTopicObj = topic;
  renderTopicsList();
  $("header-title").textContent = topic.name;
  const ha = $("header-actions");
  ha.innerHTML = "";
  const mk = (cls, html, fn, title) => {
    const b = document.createElement("button");
    b.className = cls;
    if (title) b.title = title;
    b.innerHTML = html;
    b.onclick = fn;
    ha.appendChild(b);
  };
  const canEdit =
    !isPublicPreview && (!topic._shared || topic._perm === "edit");
  if (isPublicPreview) {
    mk(
      "btn btn-ghost btn-sm",
      ic('<polyline points="15 18 9 12 15 6"/>', 2, 14) + " Back to Home",
      showDashboard,
    );
  } else {
    if (canEdit) {
      mk(
        "btn btn-primary btn-sm",
        ic(P.plus, 2.2, 14) + (isSd ? " Add Concept" : " Add Question"),
        () => openEditor(null, topic.id),
      );
      mk(
        "btn btn-ghost btn-sm",
        ic(
          '<rect x="2" y="3" width="20" height="4" rx="1"/><rect x="2" y="10" width="20" height="4" rx="1"/><rect x="2" y="17" width="20" height="4" rx="1"/>',
          2,
          14,
        ) + " Add Section",
        () => openSectionModal(null, topic.id),
      );
    }
    if (!topic._shared) {
      mk("btn btn-ghost btn-sm", ic(P.people, 2, 14) + " Share access", () =>
        openPeopleModal(topic),
      );
      mk(
        "btn-icon",
        ic(
          '<circle cx="12" cy="12" r="1"/><circle cx="19" cy="12" r="1"/><circle cx="5" cy="12" r="1"/>',
        ),
        () => openTopicModal(topic),
        isSd ? "Module options" : "Topic options",
      );
    }
  }
  $("content").innerHTML =
    `<div class="loading-center"><div class="spinner"></div></div>`;
  const [{ data: s }, { data: q, error }] = await fetchTopicData(topic.id);
  if (error) return toast("Failed to load content", "err");
  state.sections = s || [];
  state.questions = q || [];
  if (isSd)
    renderSystemDesignContent(state.questions, state.sections, topic, !canEdit);
  else renderTopicContent(state.questions, state.sections, topic, !canEdit);
}
const loadTopic = (id, selectCid = null) =>
  openTopicView(
    state.topics.find((t) => t.id === id),
    false,
    selectCid,
  );
const openPublicTopic = (topic) => openTopicView(topic, true, null);

async function toggleQCard(card) {
  const opening = !card.classList.contains("open");
  if (opening)
    $$(".q-card.open").forEach((c) => c !== card && c.classList.remove("open"));
  card.classList.toggle("open", opening);
  if (!opening) return;
  const i = card.querySelector(".q-answer-inner");
  if (i && !i.dataset.rendered) {
    i.dataset.rendered = "1";
    await renderMdWithMermaid(i, i.dataset.md);
  }
  setTimeout(() => {
    if (
      card.classList.contains("open") &&
      card.getBoundingClientRect().top < 115
    )
      card.scrollIntoView({ behavior: "smooth", block: "start" });
  }, 240);
}

function renderTopicContent(questions, sections, topic, ro) {
  const content = $("content"),
    pubBadge = topicMetaBadge(topic);
  const grouped = { __none__: [] };
  sections.forEach((s) => (grouped[s.id] = []));
  questions.forEach((q) =>
    grouped[
      q.section_id && grouped[q.section_id] !== undefined
        ? q.section_id
        : "__none__"
    ].push(q),
  );
  const block = (sid, cls, name, count, actions, body) =>
    `<div class="section-block${cls}${state.expandedSections.has(sid) ? "" : " collapsed"}" data-section-id="${sid}"><div class="section-header" onclick="toggleSection(this.parentElement)">${ic('<polyline points="6 9 12 15 18 9"/>', 2.2, 15, "section-toggle-icon")}<span class="section-dot"></span>${name}<span class="section-count">${count} Q</span>${actions}<div class="section-progress-bar"><div class="section-progress-fill"></div></div></div><div class="section-questions q-list">${body}</div></div>`;
  let html = sections
    .map((s) => {
      const qs = grouped[s.id],
        acts = ro
          ? ""
          : `<div class="section-actions" onclick="event.stopPropagation()"><button class="section-btn" title="Rename section" onclick="openSectionModal('${s.id}','${topic.id}')">${ic(P.edit)}</button><button class="section-btn" title="Delete section" onclick="deleteSection('${s.id}')">${ic(TR())}</button></div>`;
      return block(
        s.id,
        "",
        `<span class="section-name">${esc(s.name)}</span>`,
        qs.length,
        acts,
        qs.length
          ? qs.map((q, i) => renderQCard(q, i + 1, ro, s.id)).join("")
          : `<div class="section-empty">No questions in this section yet.</div>`,
      );
    })
    .join("");
  const un = grouped.__none__;
  if (un.length || !sections.length) {
    html += block(
      "__none__",
      " unsectioned",
      `<span class="section-name" style="color:var(--text-2);font-weight:500">${sections.length ? "Unsectioned" : "Questions"}</span>`,
      un.length,
      "",
      un.length
        ? un.map((q, i) => renderQCard(q, i + 1, ro, null)).join("")
        : `<div class="section-empty">All questions are assigned to sections.</div>`,
    );
  }
  if (!questions.length && !sections.length) {
    content.innerHTML = `<div class="topic-meta">${pubBadge}</div><div class="empty-state">${ic('<path d="M9 11l3 3L22 4"/><path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11"/>', 1.4, 48)}<h2>No questions yet</h2><p>${ro ? "This topic has no questions." : 'Click "Add Question" to get started, or "Add Section" to organise by category.'}</p>${ro ? "" : `<button class="btn btn-primary" onclick="openEditor(null,'${topic.id}')">${ic(P.plus, 2.2, 14)} Add first question</button>`}</div>`;
    return;
  }
  const studyBar = questions.length
    ? `<div class="study-bar"><div class="filter-pills">${["all", "unseen", "review", "mastered"].map((f) => `<button class="filter-pill${state.statusFilter === f ? " active" : ""}" data-filter="${f}">${f[0].toUpperCase() + f.slice(1)}</button>`).join("")}</div><div class="study-progress-summary"><span id="progress-summary-text">0/${questions.length} mastered</span><div class="mini-progress-track"><div class="mini-progress-fill" id="progress-summary-fill"></div></div></div></div>`
    : "";
  content.innerHTML = `<div class="topic-meta">${pubBadge}<span class="badge badge-blue">${plural(questions.length, "question")}</span>${sections.length ? `<span class="badge badge-neutral">${plural(sections.length, "section")}</span>` : ""}${topic.description ? `<span style="font-size:.82rem;color:var(--text-3)">${esc(topic.description)}</span>` : ""}</div>${studyBar}<div class="sections-container">${html}</div>`;
  content.onclick = async (e) => {
    const fp = e.target.closest(".filter-pill");
    if (fp) {
      state.statusFilter = fp.dataset.filter;
      return applyStatusFilter();
    }
    const act = e.target.closest(".q-ask,.q-edit,.q-delete,.q-move,.q-status");
    if (act) {
      e.stopPropagation();
      const id = act.dataset.id || act.closest(".q-card")?.dataset.id;
      if (act.classList.contains("q-status")) return cycleQStatus(id, act);
      if (ro) return;
      if (act.classList.contains("q-ask")) return openAskAI("q", id);
      if (act.classList.contains("q-edit")) return openEditor(id, topic.id);
      if (act.classList.contains("q-delete")) return deleteQuestion(id);
      if (act.classList.contains("q-move"))
        return openMoveModal(id, act.dataset.section);
    }
    const hdr = e.target.closest(".q-header");
    if (hdr && !e.target.closest("a")) {
      const card = hdr.closest(".q-card");
      setFocusedCard(card, false);
      await toggleQCard(card);
    }
  };
  updateProgressUI();
  applyStatusFilter();
}

async function renderSystemDesignContent(concepts, sections, topic, ro) {
  const content = $("content"),
    pubBadge = topicMetaBadge(topic);
  content.onclick = null;
  if (!concepts.length && !sections.length) {
    content.innerHTML = `<div class="topic-meta">${pubBadge}</div><div class="empty-state">${ic(P.sd, 1.4, 48)}<h2>No concepts yet</h2><p>${ro ? "This module has no concepts yet." : 'Click "Add Concept" to write your first System Design note, or "Add Section" to group topics.'}</p>${ro ? "" : `<button class="btn btn-primary" onclick="openEditor(null,'${topic.id}')">${ic(P.plus, 2.2, 14)} Add first concept</button>`}</div>`;
    return;
  }
  const secMap = new Map(sections.map((s) => [s.id, s.name]));
  const ordered = [
    ...sections.flatMap((s) => concepts.filter((c) => c.section_id === s.id)),
    ...concepts.filter((c) => !c.section_id || !secMap.has(c.section_id)),
  ];
  if (!ordered.some((c) => c.id === state.activeConceptId))
    state.activeConceptId = ordered[0]?.id || null;

  const renderNavList = () => {
    const f = state.statusFilter,
      visible = ordered.filter((c) => f === "all" || getQStatus(c.id) === f);
    const doneCnt = ordered.filter(
        (c) => getQStatus(c.id) === "mastered",
      ).length,
      pct = ordered.length ? Math.round((doneCnt / ordered.length) * 100) : 0;
    const grp = (lbl, items) =>
      items.length
        ? `<div class="sd-sec-lbl"><span>${esc(lbl)}</span><span>${items.length}</span></div>` +
          items
            .map(
              (c) =>
                `<div class="sd-item${c.id === state.activeConceptId ? " active" : ""}" data-cid="${c.id}"><span class="sd-dot" data-s="${getQStatus(c.id)}"></span><span class="truncate">${esc(c.question)}</span></div>`,
            )
            .join("")
        : "";
    const html =
      sections
        .map((s) =>
          grp(
            s.name,
            visible.filter((c) => c.section_id === s.id),
          ),
        )
        .join("") +
      grp(
        sections.length ? "General" : "Concepts",
        visible.filter((c) => !c.section_id || !secMap.has(c.section_id)),
      );
    if ($("sd-nav-list"))
      $("sd-nav-list").innerHTML =
        html ||
        '<div style="padding:12px;font-size:.8rem;color:var(--text-3)">No concepts match filter.</div>';
    if ($("sd-rev-txt"))
      $("sd-rev-txt").textContent =
        `${doneCnt}/${ordered.length} revised (${pct}%)`;
    if ($("sd-rev-fill")) $("sd-rev-fill").style.width = `${pct}%`;
    $$(".filter-pill", content).forEach((p) =>
      p.classList.toggle("active", p.dataset.filter === f),
    );
  };

  content.innerHTML = `<div class="topic-meta">${pubBadge}<span class="badge badge-blue">${plural(concepts.length, "concept")}</span>${sections.length ? `<span class="badge badge-neutral">${plural(sections.length, "section")}</span>` : ""}${topic.description ? `<span style="font-size:.82rem;color:var(--text-3)">${esc(topic.description)}</span>` : ""}</div><div class="sd-shell"><aside class="sd-nav"><div class="sd-nav-head"><div class="filter-pills">${[
    ["all", "All"],
    ["unseen", "To Read"],
    ["review", "In Progress"],
    ["mastered", "Revised"],
  ]
    .map(
      ([k, l]) =>
        `<button type="button" class="filter-pill" data-filter="${k}">${l}</button>`,
    )
    .join(
      "",
    )}</div><div class="study-progress-summary"><span id="sd-rev-txt"></span><div class="mini-progress-track"><div class="mini-progress-fill" id="sd-rev-fill"></div></div></div></div><div id="sd-nav-list"></div></aside><section class="sd-reader" id="sd-reader"></section></div>`;
  renderNavList();

  const renderConcept = async (cid) => {
    state.activeConceptId = cid;
    $$(".sd-item", content).forEach((el) =>
      el.classList.toggle("active", el.dataset.cid === cid),
    );
    const reader = $("sd-reader"),
      c = ordered.find((x) => x.id === cid);
    if (!c) {
      reader.innerHTML = `<div class="empty-state" style="padding:40px 20px"><h3>No concept selected</h3><p>Pick a concept from the left index or add a new one.</p></div>`;
      return;
    }
    const idx = ordered.indexOf(c),
      prev = ordered[idx - 1],
      next = ordered[idx + 1],
      st = getQStatus(c.id),
      secName = secMap.get(c.section_id) || "";
    const acts = ro
      ? ""
      : `<button type="button" class="btn-icon sd-ask" title="Ask AI">${ic(P.spark)}</button><button type="button" class="btn-icon sd-move" title="Move to section">${ic(P.move)}</button><button type="button" class="btn-icon sd-edit" title="Edit">${ic(P.edit)}</button><button type="button" class="btn-icon sd-del" title="Delete">${ic(TR('<path d="M10 11v6M14 11v6"/>'))}</button>`;
    reader.innerHTML = `<div class="sd-reader-head"><div><div class="flex items-center gap-1" style="margin-bottom:6px;flex-wrap:wrap">${secName ? `<span class="badge badge-neutral">${esc(secName)}</span>` : ""}<button type="button" class="q-status" id="sd-status-btn" data-status="${st}" title="Click to cycle revision status">${ic(st === "mastered" ? P.check : '<circle cx="12" cy="12" r="9"/>', 2.2)}<span>${sdStatusLabel(st)}</span></button></div><h2 class="sd-reader-title">${esc(c.question)}</h2></div><div class="flex items-center gap-1">${acts}</div></div><div id="sd-toc" class="sd-toc hidden"></div><div id="sd-article" class="md-body"></div><div class="sd-pager">${prev ? `<button type="button" class="btn btn-ghost btn-sm" data-jump="${prev.id}">← ${esc(prev.question)}</button>` : "<span></span>"}${next ? `<button type="button" class="btn btn-ghost btn-sm" data-jump="${next.id}">${esc(next.question)} →</button>` : ""}</div>`;
    const art = $("sd-article");
    if ((c.answer || "").trim()) {
      await renderMdWithMermaid(art, c.answer);
      const hs = [...art.querySelectorAll("h1,h2,h3")];
      if (hs.length >= 2) {
        const toc = $("sd-toc");
        toc.innerHTML =
          `<span class="sd-toc-lbl">Contents</span>` +
          hs
            .map((h, i) => {
              h.id = `sd-h-${i}`;
              return `<a href="#sd-h-${i}" data-hid="sd-h-${i}">${esc(h.textContent)}</a>`;
            })
            .join("");
        toc.classList.remove("hidden");
      }
    } else
      art.innerHTML = `<p style="color:var(--text-3)">No notes written yet.${ro ? "" : " Click Edit to start writing."}</p>`;
  };

  content.onclick = async (e) => {
    const fp = e.target.closest(".filter-pill");
    if (fp) {
      state.statusFilter = fp.dataset.filter;
      return renderNavList();
    }
    const item = e.target.closest(".sd-item");
    if (item) return renderConcept(item.dataset.cid);
    const jmp = e.target.closest("[data-jump]");
    if (jmp) {
      await renderConcept(jmp.dataset.jump);
      window.scrollTo({ top: 0, behavior: "smooth" });
      return;
    }
    const tocLnk = e.target.closest("#sd-toc a");
    if (tocLnk) {
      e.preventDefault();
      $(tocLnk.dataset.hid)?.scrollIntoView({
        behavior: "smooth",
        block: "start",
      });
      return;
    }
    const cId = state.activeConceptId;
    if (!cId) return;
    if (e.target.closest("#sd-status-btn")) {
      const o = ["unseen", "review", "mastered"],
        n = o[(o.indexOf(getQStatus(cId)) + 1) % 3];
      if (n === "unseen") delete state.progress[cId];
      else state.progress[cId] = n;
      saveProgress();
      const sbBtn = $("sd-status-btn");
      if (sbBtn) {
        sbBtn.dataset.status = n;
        sbBtn.innerHTML = `${ic(n === "mastered" ? P.check : '<circle cx="12" cy="12" r="9"/>', 2.2)}<span>${sdStatusLabel(n)}</span>`;
      }
      renderNavList();
      return;
    }
    if (ro) return;
    if (e.target.closest(".sd-ask")) return openAskAI("q", cId);
    if (e.target.closest(".sd-edit")) return openEditor(cId, topic.id);
    if (e.target.closest(".sd-del")) return deleteQuestion(cId);
    if (e.target.closest(".sd-move"))
      return openMoveModal(
        cId,
        ordered.find((x) => x.id === cId)?.section_id || "",
      );
  };
  await renderConcept(state.activeConceptId);
}

function renderQCard(q, num, ro, sid) {
  const status = getQStatus(q.id),
    actions = ro
      ? ""
      : `<div class="q-actions"><button class="btn-icon q-ask" data-id="${q.id}" title="Ask AI about this answer">${ic(P.spark)}</button><button class="btn-icon q-move" data-id="${q.id}" data-section="${sid || ""}" title="Move to section">${ic(P.move)}</button><button class="btn-icon q-edit" data-id="${q.id}" title="Edit">${ic(P.edit)}</button><button class="btn-icon q-delete" data-id="${q.id}" title="Delete">${ic(TR('<path d="M10 11v6M14 11v6"/>'))}</button></div>`;
  return `<div class="q-card" data-id="${q.id}"><div class="q-header"><div class="q-num">${num}</div><div class="q-text">${renderQuestionMd(q.question)}</div><div class="q-controls"><button class="q-status" data-status="${status}" title="Click to cycle study status (M)">${statusMarkup(status)}</button>${actions}${ic('<polyline points="9 18 15 12 9 6"/>', 2.2, 16, "q-chevron")}</div></div><div class="q-answer-wrap"><div class="q-answer"><div class="q-answer-inner md-body" data-md="${escAttr(q.answer || "")}"><div class="spinner" style="width:18px;height:18px"></div></div></div></div></div>`;
}
const toggleSection = (b) => {
  b.classList.toggle("collapsed");
  toggleSet(
    state.expandedSections,
    b.dataset.sectionId,
    !b.classList.contains("collapsed"),
  );
};

// ── KEYBOARD STUDY FLOW ───────────────────────────────────
function setFocusedCard(card, kb = false) {
  $$(".q-card.kb-focus").forEach((c) => c.classList.remove("kb-focus"));
  if (card && kb) card.classList.add("kb-focus");
  state.focusedCardId = card ? card.dataset.id : null;
}
const getVisibleCards = () => [
  ...$$(".section-block:not(.collapsed) .q-card:not(.filtered-out)"),
];
const anyModalOpen = () =>
  [...$$(".modal-backdrop")].some((m) => !m.classList.contains("hidden"));
function closeAllModals() {
  $$(".modal-backdrop").forEach((m) => m.classList.add("hidden"));
  $("editor-modal").classList.remove("fullscreen");
  state.editingQId = null;
  stopPracTimer();
}
$("shortcuts-btn").onclick = () => show("shortcuts-modal");
$("shortcuts-close").onclick = () => hide("shortcuts-modal");
document.addEventListener("keydown", async (e) => {
  const tag = (e.target.tagName || "").toLowerCase(),
    typing =
      ["input", "textarea", "select"].includes(tag) ||
      e.target.isContentEditable,
    k = e.key,
    K = k.toLowerCase();
  if (
    !$("editor-modal").classList.contains("hidden") &&
    (e.ctrlKey || e.metaKey) &&
    K === "s"
  ) {
    e.preventDefault();
    $("editor-save").click();
    return;
  }
  if (k === "Escape") {
    if (anyModalOpen()) closeAllModals();
    else if (typing) e.target.blur();
    else if (state.focusedCardId) setFocusedCard(null);
    else if (state.zenMode) toggleZenMode(false);
    return;
  }
  if (typing || anyModalOpen() || e.metaKey || e.ctrlKey || e.altKey) return;
  if (k === "/") {
    if (state.mode === "dsa") {
      e.preventDefault();
      $("dsa-search")?.focus();
      $("dsa-search")?.select();
      return;
    }
    if (state.mode !== "qa" && state.mode !== "sd") return;
    e.preventDefault();
    if (state.zenMode) toggleZenMode(false);
    openSidebar();
    $("search-input").focus();
    $("search-input").select();
    return;
  }
  if (k === "?") {
    e.preventDefault();
    show("shortcuts-modal");
    return;
  }
  if (K === "f") {
    e.preventDefault();
    toggleZenMode();
    return;
  }
  if (K === "t") {
    e.preventDefault();
    toggleTheme();
    return;
  }
  if (K === "j" || K === "k") {
    let cards = getVisibleCards();
    if (!cards.length) {
      const fb = document.querySelector(".section-block");
      if (fb) {
        toggleSection(fb);
        cards = getVisibleCards();
      }
    }
    if (!cards.length) return;
    e.preventDefault();
    const idx = cards.findIndex((c) => c.dataset.id === state.focusedCardId),
      dir = K === "j" ? 1 : -1;
    const t =
      cards[
        idx === -1
          ? dir > 0
            ? 0
            : cards.length - 1
          : (idx + dir + cards.length) % cards.length
      ];
    setFocusedCard(t, true);
    t.scrollIntoView({ behavior: "smooth", block: "center" });
    return;
  }
  const card =
    state.focusedCardId &&
    document.querySelector(`.q-card[data-id="${state.focusedCardId}"]`);
  if (
    (k === " " || k === "Enter") &&
    state.focusedCardId &&
    card &&
    !card.classList.contains("filtered-out")
  ) {
    e.preventDefault();
    await toggleQCard(card);
    return;
  }
  if (K === "m" && state.focusedCardId && card) {
    const b = card.querySelector(".q-status");
    if (b) {
      e.preventDefault();
      cycleQStatus(card.dataset.id, b);
    }
  }
});

// ── SECTION, MOVE, EDITOR & TOPIC MODALS ──────────────────
function openSectionModal(sid, tid) {
  state.editingSectionId = sid;
  state.editingTopicId = tid;
  const s = sid ? state.sections.find((x) => x.id === sid) : null;
  $("section-modal-title").textContent = s ? "Rename Section" : "New Section";
  $("section-name-input").value = s?.name || "";
  show("section-modal");
  setTimeout(() => $("section-name-input").focus(), 50);
}
$("section-cancel").onclick = () => hide("section-modal");
$("section-save").onclick = async () => {
  const name = $("section-name-input").value.trim();
  if (!name) return toast("Section name required", "err");
  const btn = $("section-save"),
    edit = state.editingSectionId;
  btn.disabled = true;
  const { error } = await (edit
    ? sb.from("sections").update({ name }).eq("id", edit)
    : sb
        .from("sections")
        .insert({
          name,
          topic_id: state.editingTopicId,
          user_id: ownerId(state.editingTopicId),
          sort_order: state.sections.length,
        }));
  btn.disabled = false;
  if (error) return toast(error.message, "err");
  toast(edit ? "Section renamed" : "Section created");
  touchTopicUpdated(state.editingTopicId);
  hide("section-modal");
  saveExpandedState();
  await loadTopic(state.currentTopicId);
};
async function deleteSection(id) {
  if (
    !(await showConfirm(
      "Delete section?",
      "Questions in this section will become unsectioned. They will not be deleted.",
    ))
  )
    return;
  await sb.from("questions").update({ section_id: null }).eq("section_id", id);
  const { error } = await sb.from("sections").delete().eq("id", id);
  if (error) return toast("Delete failed", "err");
  toast("Section deleted");
  touchTopicUpdated(state.currentTopicId);
  saveExpandedState();
  await loadTopic(state.currentTopicId);
}
function openMoveModal(qId, cur) {
  state.movingQId = qId;
  const item = (id, lbl) => {
    const c = id === cur || (id === "" && !cur);
    return `<div class="move-section-item${c ? " current" : ""}" data-section-id="${id}">${lbl}${c ? ' <span style="font-size:.72rem;color:var(--text-3)">(current)</span>' : ""}</div>`;
  };
  $("move-section-list").innerHTML =
    item("", "<span>— None (Unsectioned) —</span>") +
    state.sections.map((s) => item(s.id, esc(s.name))).join("");
  show("move-modal");
}
$("move-cancel").onclick = () => hide("move-modal");
$("move-section-list").addEventListener("click", (e) => {
  const item = e.target.closest(".move-section-item:not(.current)");
  if (item && state.movingQId)
    doMoveQuestion(state.movingQId, item.dataset.sectionId || null);
});
async function doMoveQuestion(qId, sid) {
  const { error } = await sb
    .from("questions")
    .update({ section_id: sid || null })
    .eq("id", qId);
  if (error) return toast("Move failed", "err");
  hide("move-modal");
  toast(isSDTopic(state.activeTopicObj) ? "Concept moved" : "Question moved");
  saveExpandedState();
  await loadTopic(state.currentTopicId);
}

let previewTimer = null;
function setEditorView(m) {
  $("editor-body").dataset.view = m;
  $$(".ev-tab").forEach((t) =>
    t.classList.toggle("active", t.dataset.view === m),
  );
  if (m !== "write") updatePreview();
}
$$(".ev-tab").forEach((t) =>
  t.addEventListener("click", () => setEditorView(t.dataset.view)),
);
const expandBtn = $("editor-expand");
expandBtn.addEventListener("click", () => {
  const fs = $("editor-modal").classList.toggle("fullscreen");
  expandBtn.classList.toggle("active", fs);
  expandBtn.title = fs ? "Exit fullscreen" : "Toggle fullscreen";
});
function updateQuestionTitlePreview() {
  const v = $("q-title-input").value,
    on = !!v.trim() && /[`*_~[\]#]/.test(v);
  if (on) $("q-title-preview").innerHTML = renderQuestionMd(v);
  $("q-title-preview-wrap").classList.toggle("hidden", !on);
}
$("q-title-input").addEventListener("input", updateQuestionTitlePreview);
function updateEditorStats() {
  const v = $("answer-editor").value,
    t = v.trim(),
    w = t ? t.split(/\s+/).length : 0;
  $("editor-word-count").textContent = plural(w, "word");
  $("editor-char-count").textContent = plural(v.length, "char");
}
function openEditor(qId, tid) {
  state.editingQId = qId;
  state.editingTopicId = tid;
  const ti = $("q-title-input"),
    ta = $("answer-editor"),
    sel = $("q-section-select");
  const topic = state.topics.find((t) => t.id === tid) || state.activeTopicObj,
    isSd = isSDTopic(topic);
  const q = qId ? state.questions.find((x) => x.id === qId) : null;
  $("editor-modal").classList.toggle("is-sd", isSd);
  $("editor-mode-label").textContent = qId
    ? isSd
      ? "Edit Concept"
      : "Edit Question"
    : isSd
      ? "New Concept"
      : "New Question";
  ti.placeholder = isSd
    ? "Concept title (e.g. Consistent Hashing, Design URL Shortener)…"
    : "Write your interview question here (Markdown supported)…";
  $("editor-save").textContent = isSd ? "Save Concept" : "Save Question";
  sel.innerHTML =
    `<option value="">Unsectioned</option>` +
    state.sections
      .map((s) => `<option value="${s.id}">${esc(s.name)}</option>`)
      .join("");
  ti.value = q?.question || "";
  ta.value = q?.answer || "";
  sel.value = q?.section_id || "";
  show("editor-modal");
  setEditorView(window.innerWidth <= 768 ? "write" : "split");
  updateQuestionTitlePreview();
  updateEditorStats();
  updatePreview();
  setTimeout(() => ti.focus(), 50);
}
async function updatePreview() {
  const el = $("editor-preview"),
    md = $("answer-editor").value;
  if (md.trim()) return renderMdWithMermaid(el, md);
  el.innerHTML = `<div class="editor-preview-empty">${ic(P.doc, 1.5, 28)}<span>Live Markdown &amp; Mermaid preview will appear here as you type.</span></div>`;
}
const ae = $("answer-editor");
ae.addEventListener("input", () => {
  updateEditorStats();
  clearTimeout(previewTimer);
  previewTimer = setTimeout(updatePreview, 400);
});
ae.addEventListener("keydown", (e) => {
  if (e.key === "Tab") {
    e.preventDefault();
    ae.setRangeText("  ", ae.selectionStart, ae.selectionEnd, "end");
    updateEditorStats();
    return;
  }
  if (
    (e.ctrlKey || e.metaKey) &&
    !e.shiftKey &&
    !e.altKey &&
    (e.key === "b" || e.key === "i" || e.key === "B" || e.key === "I")
  ) {
    e.preventDefault();
    insertMarkdown(ae, e.key.toLowerCase() === "b" ? "bold" : "italic");
    updatePreview();
  }
});
function closeEditor() {
  const m = $("editor-modal");
  m.classList.add("hidden");
  m.classList.remove("fullscreen");
  expandBtn.classList.remove("active");
  state.editingQId = null;
}
$("editor-close").onclick = $("editor-cancel").onclick = closeEditor;
$("editor-save").onclick = async () => {
  const question = $("q-title-input").value.trim(),
    answer = $("answer-editor").value.trim();
  const section_id = $("q-section-select").value || null,
    isSd = $("editor-modal").classList.contains("is-sd");
  if (!question)
    return toast(
      isSd ? "Please enter a concept title" : "Please enter a question",
      "err",
    );
  const btn = $("editor-save"),
    topicId = state.editingTopicId,
    qId = state.editingQId;
  btn.disabled = true;
  btn.innerHTML = `${spin(14)} Saving…`;
  const { data: savedRow, error } = await (qId
    ? sb
        .from("questions")
        .update({
          question,
          answer,
          section_id,
          updated_at: new Date().toISOString(),
        })
        .eq("id", qId)
        .eq("topic_id", topicId)
        .select("id")
        .single()
    : sb
        .from("questions")
        .insert({
          question,
          answer,
          section_id,
          topic_id: topicId,
          user_id: ownerId(topicId),
          sort_order: state.questions.length,
        })
        .select("id")
        .single());
  btn.disabled = false;
  btn.textContent = isSd ? "Save Concept" : "Save Question";
  if (error) return toast("Save failed: " + error.message, "err");
  if (savedRow?.id) state.activeConceptId = savedRow.id;
  toast(
    qId
      ? isSd
        ? "Concept updated"
        : "Question updated"
      : isSd
        ? "Concept added"
        : "Question added",
  );
  touchTopicUpdated(topicId, qId ? 0 : 1);
  closeEditor();
  saveExpandedState();
  await loadTopic(topicId);
};
$$(".tb-btn").forEach((b) =>
  b.addEventListener("click", () => {
    insertMarkdown(ae, b.dataset.action);
    updateEditorStats();
    updatePreview();
  }),
);
function insertMarkdown(ta, action) {
  const s = ta.selectionStart,
    e = ta.selectionEnd,
    sel = ta.value.substring(s, e),
    map = {
      bold: ["**", "**", "bold text"],
      italic: ["_", "_", "italic text"],
      code: ["`", "`", "code"],
      h2: ["## ", "", "Heading"],
      h3: ["### ", "", "Heading"],
      quote: ["> ", "", "Key takeaway"],
      ul: ["- ", "", "item"],
      ol: ["1. ", "", "item"],
      link: ["[", "](url)", "link text"],
      table: [
        "| Column 1 | Column 2 |\n|----------|----------|\n| Cell 1   | Cell 2   |",
        "",
        "",
      ],
      codeblock: ["```java\n", "\n```", "// your code here"],
      mermaid: [
        "```mermaid\ngraph TD\n  A[Start] --> B{Decision}\n  B -- Yes --> C[Do it]\n  B -- No  --> D[Skip]\n```",
        "",
        "",
      ],
      "sd-concept": [
        "## Overview\nExplain what this concept is and the problem it solves.\n\n## How It Works\n- Step 1\n- Step 2\n\n## Architecture\n```mermaid\ngraph LR\n  Client --> LB[Load Balancer] --> Service --> Store[(Database)]\n```\n\n## Trade-offs & Bottlenecks\n| Aspect | Pros | Cons |\n|---|---|---|\n| Consistency / Latency | | |\n\n## Real-World Examples\n- Example 1\n",
        "",
        "",
      ],
      "sd-hld": [
        "## 1. Requirements\n**Functional:**\n- \n\n**Non-Functional:**\n- Availability, Latency, Scale\n\n## 2. Capacity Estimation\n- QPS / Storage / Bandwidth\n\n## 3. API & Data Model\n- `POST /api/...`\n\n## 4. High-Level Architecture\n```mermaid\ngraph LR\n  User --> Gateway[API Gateway] --> App[Service] --> Cache[(Redis)]\n  App --> DB[(Primary DB)]\n```\n\n## 5. Deep Dives & Scaling\n- Partitioning, caching, failure handling\n",
        "",
        "",
      ],
    };
  const [before, after, ph] = map[action] || ["", "", ""];
  ta.setRangeText(before + (sel || ph) + after, s, e, "select");
  ta.focus();
}
async function deleteQuestion(id) {
  const isSd = isSDTopic(state.activeTopicObj);
  if (
    !(await showConfirm(
      isSd ? "Delete concept?" : "Delete question?",
      "This cannot be undone.",
    ))
  )
    return;
  const { error } = await sb.from("questions").delete().eq("id", id);
  if (error) return toast("Delete failed", "err");
  delete state.progress[id];
  saveProgress();
  toast(isSd ? "Concept deleted" : "Question deleted");
  touchTopicUpdated(state.currentTopicId, -1);
  saveExpandedState();
  await loadTopic(state.currentTopicId);
}

$("new-topic-btn").onclick = () =>
  openTopicModal(null, state.mode === "sd" ? "sd" : "qa");
function openTopicModal(topic = null, kind = null) {
  const k = topic
      ? topic.kind || "qa"
      : kind || (state.mode === "sd" ? "sd" : "qa"),
    isSd = k === "sd";
  state.editingTopicId = topic?.id || null;
  state.editingTopicKind = k;
  $("topic-modal-title").textContent = topic
    ? isSd
      ? "Edit Module"
      : "Edit Topic"
    : isSd
      ? "New System Design Module"
      : "New Topic";
  $("topic-name").placeholder = isSd
    ? "e.g. Distributed Systems, Caching, HLD Case Studies…"
    : "e.g. React, System Design, SQL…";
  $("topic-name").value = topic?.name || "";
  $("topic-desc").value = topic?.description || "";
  $("topic-public").checked = topic?.is_public || false;
  $("topic-form-err").classList.add("hidden");
  $("topic-form-err").textContent = "";
  $("topic-save").textContent = topic
    ? "Save Changes"
    : isSd
      ? "Create Module"
      : "Create Topic";
  $("topic-delete-btn")?.remove();
  if (topic) {
    const d = document.createElement("button");
    d.id = "topic-delete-btn";
    d.className = "btn btn-danger btn-sm";
    d.type = "button";
    d.textContent = isSd ? "Delete Module" : "Delete Topic";
    d.onclick = () => deleteTopic(topic.id);
    $("topic-form").querySelector(".topic-form-actions").prepend(d);
  }
  show("topic-modal");
  setTimeout(() => $("topic-name").focus(), 50);
}
$("topic-cancel").onclick = () => hide("topic-modal");
async function saveTopicModal() {
  const name = $("topic-name").value.trim(),
    description = $("topic-desc").value.trim(),
    is_public = $("topic-public").checked,
    errEl = $("topic-form-err");
  errEl.classList.add("hidden");
  if (!name) return toast("Name required", "err");
  if (!state.user?.id) return toast("Please sign in again", "err");
  const btn = $("topic-save");
  if (btn.disabled) return;
  const origTxt = btn.textContent,
    id = state.editingTopicId,
    k = state.editingTopicKind;
  const payload =
    k === "sd"
      ? { name, description, is_public, kind: "sd" }
      : { name, description, is_public };
  btn.disabled = true;
  btn.innerHTML = spin(13);
  const { data: created, error } = await (id
    ? sb.from("topics").update(payload).eq("id", id).select("*").single()
    : sb
        .from("topics")
        .insert({ ...payload, user_id: state.user.id })
        .select("*")
        .single());
  btn.disabled = false;
  btn.textContent = origTxt;
  if (error) {
    const msg = /kind/i.test(error.message)
      ? "Missing 'kind' column in Supabase. Run: alter table public.topics add column if not exists kind text not null default 'qa';"
      : error.message;
    errEl.textContent = msg;
    errEl.classList.remove("hidden");
    return toast(msg, "err", 6000);
  }
  toast(
    id
      ? k === "sd"
        ? "Module updated"
        : "Topic updated"
      : k === "sd"
        ? "Module created"
        : "Topic created",
  );
  hide("topic-modal");
  pubCache = null;
  const targetId = id || created?.id;
  if (created) {
    const existing = state.topics.find((t) => t.id === created.id);
    if (existing) Object.assign(existing, created);
    else state.topics.push({ ...created, questions: [{ count: 0 }] });
    state.topicsLoaded = true;
    renderTopicsList();
  }
  if (targetId) await loadTopic(targetId);
}
$("topic-save").onclick = saveTopicModal;
$("topic-name").addEventListener("keydown", (e) => {
  if (e.key === "Enter") {
    e.preventDefault();
    saveTopicModal();
  }
});
async function deleteTopic(id) {
  const topic = state.topics.find((t) => t.id === id),
    isSd = isSDTopic(topic) || state.editingTopicKind === "sd";
  const lbl = isSd ? "module" : "topic",
    tName = topic?.name || "";
  if (
    !(await showConfirm(
      `Delete ${lbl}?`,
      `All ${isSd ? "concepts" : "questions"} and sections${tName ? ` in "${tName}"` : ""} will be deleted. This cannot be undone.`,
    ))
  )
    return;
  const delBtn = $("topic-delete-btn"),
    saveBtn = $("topic-save");
  if (delBtn) {
    delBtn.disabled = true;
    delBtn.innerHTML = `${spin(12)} Deleting…`;
  }
  if (saveBtn) saveBtn.disabled = true;
  const uid = state.user.id;
  await Promise.all([
    sb.from("questions").delete().eq("topic_id", id).eq("user_id", uid),
    sb.from("sections").delete().eq("topic_id", id).eq("user_id", uid),
  ]);
  const { error } = await sb
    .from("topics")
    .delete()
    .eq("id", id)
    .eq("user_id", uid);
  if (delBtn) {
    delBtn.disabled = false;
    delBtn.textContent = isSd ? "Delete Module" : "Delete Topic";
  }
  if (saveBtn) saveBtn.disabled = false;
  if (error) return toast(`Failed to delete ${lbl}: ${error.message}`, "err");
  state.topics = state.topics.filter((t) => t.id !== id);
  state.currentTopicId = null;
  state.activeTopicObj = null;
  pubCache = null;
  hide("topic-modal");
  showWelcome(isSd ? "sd" : "qa");
  toast(`${isSd ? "Module" : "Topic"}${tName ? ` "${tName}"` : ""} deleted`);
}
function showWelcome(mode = "qa") {
  const isSd = mode === "sd";
  setAppMode(isSd ? "sd" : "qa");
  state.currentTopicId = null;
  state.activeTopicObj = null;
  renderTopicsList();
  $("header-title").textContent = isSd ? "System Design" : "Interview Q&A";
  $("header-actions").innerHTML = "";
  const list = modeTopics(),
    tc = list.length,
    tq = list.reduce((a, t) => a + (t.questions?.[0]?.count ?? 0), 0);
  $("content").innerHTML =
    `<div class="empty-state" style="gap:16px"><div class="dash-icon" style="width:56px;height:56px">${ic(isSd ? P.sd : P.doc, 1.8, 26)}</div><div><h2>${isSd ? "System Design Knowledge Base" : "Your Interview Q&amp;A Hub"}</h2><p style="margin-top:8px">${tc ? `You have <strong>${tc}</strong> ${isSd ? "module" : "topic"}${tc > 1 ? "s" : ""} and <strong>${tq}</strong> ${isSd ? "concept" : "question"}${tq !== 1 ? "s" : ""}. Pick one from the left pane or create a new one.` : isSd ? "No System Design modules yet. Create your first module to start documenting concepts." : "No topics yet. Create your first topic to start."}</p></div><button class="btn btn-primary" onclick="openTopicModal(null,'${isSd ? "sd" : "qa"}')">${ic(P.plus, 2.2, 14)} ${tc ? (isSd ? "New Module" : "New Topic") : isSd ? "Create first module" : "Create first topic"}</button></div>`;
}

// ── SEARCH, SIDEBAR & NAV ─────────────────────────────────
let searchTimer = null;
$("search-input").addEventListener("input", (e) => {
  clearTimeout(searchTimer);
  const q = e.target.value.trim();
  if (!q) return renderTopicsList();
  searchTimer = setTimeout(() => doSearch(q), 250);
});
async function doSearch(q) {
  const el = $("topics-list"),
    tids = modeTopics().map((t) => t.id);
  const none = `<div style="padding:12px;font-size:.82rem;color:var(--text-3)">No results for "${esc(q)}"</div>`;
  if (!tids.length) return (el.innerHTML = none);
  const { data } = await sb
    .from("questions")
    .select("id,question,topic_id,topics(name)")
    .in("topic_id", tids)
    .ilike("question", `%${q}%`)
    .limit(30);
  if (!data?.length) return (el.innerHTML = none);
  el.innerHTML = data
    .map(
      (r) =>
        `<div class="search-result-q" data-qid="${r.id}" data-tid="${r.topic_id}"><div class="srq-topic">${esc(r.topics?.name || "")}</div><div class="srq-text">${DOMPurify.sanitize(marked.parseInline(r.question || ""))}</div></div>`,
    )
    .join("");
}
$("topics-list").addEventListener("click", async (e) => {
  const ti = e.target.closest(".topic-item");
  if (ti) {
    closeSidebar();
    return loadTopic(ti.dataset.id);
  }
  const sq = e.target.closest(".search-result-q");
  if (!sq) return;
  const { qid, tid } = sq.dataset;
  $("search-input").value = "";
  renderTopicsList();
  closeSidebar();
  await loadTopic(tid, qid);
  const card = document.querySelector(`.q-card[data-id="${qid}"]`);
  if (!card) return;
  const sec = card.closest(".section-block");
  if (sec?.classList.contains("collapsed")) toggleSection(sec);
  setFocusedCard(card, false);
  if (!card.classList.contains("open")) await toggleQCard(card);
  setTimeout(
    () => card.scrollIntoView({ behavior: "smooth", block: "center" }),
    80,
  );
});

const openSidebar = () =>
  ["sidebar", "sidebar-overlay"].forEach((i) => $(i).classList.add("open"));
const closeSidebar = () =>
  ["sidebar", "sidebar-overlay"].forEach((i) => $(i).classList.remove("open"));
$("open-sidebar").onclick = openSidebar;
$("close-sidebar").onclick = $("sidebar-overlay").onclick = closeSidebar;
$("nav-dashboard").onclick = () => {
  closeSidebar();
  showDashboard();
};
$("nav-qa").onclick = () => {
  closeSidebar();
  showWelcome("qa");
};
$("nav-sd").onclick = () => {
  closeSidebar();
  showWelcome("sd");
};
$("nav-dsa").onclick = () => {
  closeSidebar();
  showDSA();
};
$("signout-btn").onclick = async () => {
  await sb.auth.signOut();
  state.user = null;
  state.topics = [];
  state.topicsLoaded = false;
  state.currentTopicId = null;
  dsa = [];
  dsaLoaded = false;
  pubCache = null;
  clearAuthFields();
  showAuthScreen("login");
};
$("theme-toggle").onclick = toggleTheme;
sb.auth.onAuthStateChange((ev, session) => {
  if (ev === "SIGNED_IN" && session && !state.user) {
    state.user = session.user;
    showApp();
  }
  if (ev === "SIGNED_OUT") {
    state.user = null;
    clearAuthFields();
    showAuthScreen("login");
  }
});

// ── DASHBOARD & PRACTICE DSA STUDIO ───────────────────────
let dsa = [],
  dsaLoaded = false,
  dsaEditId = null,
  pubCache = null;
const DSA_GAP = { 1: 1, 2: 3, 3: 7, 4: 14, 5: 30 };
const COMMON_ALGOS = [
  "Two Pointers",
  "Sliding Window",
  "Binary Search",
  "DFS",
  "BFS",
  "Topological Sort",
  "Dijkstra",
  "Union Find",
  "Dynamic Programming",
  "Memoization",
  "Monotonic Stack",
  "Monotonic Queue",
  "Prefix Sum",
  "Kadane's Algorithm",
  "Backtracking",
  "Greedy",
  "Trie",
  "Heap / Priority Queue",
  "Divide & Conquer",
  "Bit Manipulation",
  "Fast & Slow Pointers",
  "Hash Map / Set",
  "Quickselect",
  "Segment Tree",
  "Sweep Line",
];
const dsaState = {
  status: "all",
  topic: "all",
  algo: "all",
  diff: "all",
  conf: "all",
  search: "",
  sort: ls("pv-dsa-sort") || "next_review",
  view: ls("pv-dsa-view") || "list",
  blind: ls("pv-dsa-blind") === "1",
  showAnalytics: ls("pv-dsa-analytics") === "1",
  collapsedGroups: new Set(),
  expandedNotes: new Set(),
};
const ymd = (d) =>
    new Date(d.getTime() - d.getTimezoneOffset() * 6e4)
      .toISOString()
      .slice(0, 10),
  today = () => ymd(new Date());
const plusDays = (n) => {
  const d = new Date();
  d.setDate(d.getDate() + n);
  return ymd(d);
};
const dr = { Easy: 1, Medium: 2, Hard: 3 },
  DSA_SORT = {
    recent: (a, b) =>
      (b.last_practiced || "0000").localeCompare(a.last_practiced || "0000") ||
      (b.created_at || "").localeCompare(a.created_at || ""),
    conf_asc: (a, b) =>
      (a.confidence || 0) - (b.confidence || 0) ||
      (a.next_review || "9999").localeCompare(b.next_review || "9999"),
    conf_desc: (a, b) =>
      (b.confidence || 0) - (a.confidence || 0) ||
      (a.next_review || "9999").localeCompare(b.next_review || "9999"),
    att_desc: (a, b) => (b.attempts || 0) - (a.attempts || 0),
    att_asc: (a, b) => (a.attempts || 0) - (b.attempts || 0),
    diff_asc: (a, b) => (dr[a.difficulty] || 9) - (dr[b.difficulty] || 9),
    diff_desc: (a, b) => (dr[b.difficulty] || 0) - (dr[a.difficulty] || 0),
    name: (a, b) => (a.name || "").localeCompare(b.name || ""),
    newest: (a, b) => (b.created_at || "").localeCompare(a.created_at || ""),
    next_review: (a, b) =>
      (a.next_review || "9999").localeCompare(b.next_review || "9999") ||
      (a.created_at || "").localeCompare(b.created_at || ""),
  };
const sortDsa = () => dsa.sort(DSA_SORT[dsaState.sort] || DSA_SORT.next_review);
async function loadDsa() {
  const { data, error } = await sb
    .from("dsa_questions")
    .select("*")
    .eq("user_id", state.user.id);
  if (error) return error.message;
  dsa = data || [];
  dsaLoaded = true;
  sortDsa();
  return null;
}
const mkInsightBars = (obj, asc, limit, key) =>
  Object.entries(obj)
    .map(([k, a]) => [k, a.reduce((x, y) => x + y, 0) / a.length, a.length])
    .sort((a, b) =>
      asc ? a[1] - b[1] || b[2] - a[2] : b[2] - a[2] || a[1] - b[1],
    )
    .slice(0, limit)
    .map(
      ([k, avg, n]) =>
        `<div class="ins-row${key ? " clickable" : ""}"${key ? ` data-akey="${key}" data-aval="${escAttr(k)}" title="Click to filter by ${escAttr(k)}"` : ""}><span class="ins-lbl" title="${escAttr(k)}">${esc(k)}</span><div class="ins-bar"><div style="width:${(avg / 5) * 100}%;background:var(${avg < 2.5 ? "--red" : avg < 3.5 ? "--yellow" : "--green"})"></div></div><span class="ins-val">${avg.toFixed(1)} · ${n}</span></div>`,
    )
    .join("");

function updateDashTopicStats() {
  const qaList = state.topics.filter((t) => !isSDTopic(t)),
    sdList = state.topics.filter(isSDTopic);
  const cntQ = (arr) =>
    arr.reduce((a, t) => a + (t.questions?.[0]?.count ?? 0), 0);
  if ($("dash-qa-stat"))
    $("dash-qa-stat").textContent = state.topicsLoaded
      ? `${plural(qaList.length, "topic")} · ${plural(cntQ(qaList), "question")}`
      : "Loading…";
  if ($("dash-sd-stat"))
    $("dash-sd-stat").textContent = state.topicsLoaded
      ? `${plural(sdList.length, "module")} · ${plural(cntQ(sdList), "concept")}`
      : "Loading…";
}
function showDashboard() {
  setAppMode("dashboard");
  state.currentTopicId = null;
  state.activeTopicObj = null;
  $("header-title").textContent = "Home";
  $("header-actions").innerHTML = "";
  const h = new Date().getHours(),
    greet =
      h < 12 ? "Good morning" : h < 17 ? "Good afternoon" : "Good evening";
  const uName =
    state.user?.user_metadata?.full_name ||
    (state.user?.email || "").split("@")[0] ||
    "there";
  const card = (icon, title, desc, statId, fn) =>
    `<button class="dash-card" onclick="${fn}"><div class="dash-icon">${icon}</div><h3>${title}</h3><p>${desc}</p><span class="badge badge-blue" id="${statId}">Loading…</span></button>`;
  $("content").innerHTML =
    `<div class="dash-hero"><div><div class="dash-hero-title">${greet}, ${esc(uName)}</div><div class="dash-hero-sub">Your Microsoft-inspired PrepVault workspace for interview Q&amp;A, system design, and DSA.</div></div><div class="dash-hero-actions"><button class="btn btn-ghost btn-sm" onclick="openTopicModal(null,'qa')">${ic(P.plus, 2.2, 14)} New Topic</button><button class="btn btn-ghost btn-sm" onclick="openTopicModal(null,'sd')">${ic(P.plus, 2.2, 14)} New Module</button><button class="btn btn-primary btn-sm" onclick="showDSA().then(()=>openDsaModal())">${ic(P.plus, 2.2, 14)} New DSA Problem</button></div></div><div class="dash-grid">${card(ic(P.doc, 1.9, 22), "Interview Q&amp;A", "Store and revise interview questions and Markdown/Mermaid answers organised by topic and section.", "dash-qa-stat", "showWelcome('qa')")}${card(ic(P.sd, 1.9, 22), "System Design", "Document topic-wise architecture guides, trade-offs, HLD case studies, and interactive Mermaid diagrams.", "dash-sd-stat", "showWelcome('sd')")}${card(ic('<polyline points="16 18 22 12 16 6"/><polyline points="8 6 2 12 8 18"/>', 1.9, 22), "Practice DSA", "Track coding problems by topic, algorithm, confidence levels, blind study mode, and spaced repetition.", "dash-dsa-stat", "showDSA()")}</div><div id="dash-public-topics"><div class="loading-center" style="padding:36px"><div class="spinner"></div></div></div>`;
  updateDashTopicStats();
  const syncDsaStat = (err) => {
    const el = $("dash-dsa-stat");
    if (el)
      el.textContent = err
        ? "Setup needed"
        : `${plural(dsa.length, "problem")} · ${dsa.filter((q) => q.next_review && q.next_review <= today()).length} due`;
  };
  if (dsaLoaded) syncDsaStat(null);
  loadDsa().then(syncDsaStat);
  renderPublicTopics();
}

async function showDSA() {
  setAppMode("dsa");
  state.currentTopicId = null;
  $("header-title").textContent = "Practice DSA";
  const ha = $("header-actions");
  ha.innerHTML = "";
  const mk = (cls, html, fn, title) => {
    const b = document.createElement("button");
    b.className = cls;
    if (title) b.title = title;
    b.innerHTML = html;
    b.onclick = fn;
    ha.appendChild(b);
  };
  mk(
    "btn btn-ghost btn-sm",
    ic(
      '<rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="8.5" cy="8.5" r="1.5" fill="currentColor"/><circle cx="15.5" cy="15.5" r="1.5" fill="currentColor"/><circle cx="15.5" cy="8.5" r="1.5" fill="currentColor"/><circle cx="8.5" cy="15.5" r="1.5" fill="currentColor"/>',
      1.9,
      14,
    ) + " Random Pick",
    openRandomPractice,
    "Pick a random problem from current filter",
  );
  mk(
    "btn btn-ghost btn-sm",
    ic(
      '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="17 8 12 3 7 8"/><line x1="12" y1="3" x2="12" y2="15"/>',
      2,
      14,
    ) + " Import",
    openDsaImport,
    "Import JSON or CSV",
  );
  mk(
    "btn btn-ghost btn-sm",
    ic(
      '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/>',
      2,
      14,
    ) + " Export",
    exportDsaCsv,
    "Export problems to CSV",
  );
  mk("btn btn-primary btn-sm", ic(P.plus, 2.2, 14) + " Add Problem", () =>
    openDsaModal(),
  );
  $("content").innerHTML =
    `<div id="dsa-root">${dsaLoaded ? "" : '<div class="loading-center"><div class="spinner"></div></div>'}</div>`;
  if (dsaLoaded) buildDsaShell();
  const err = await loadDsa();
  if (!$("dsa-root") || state.mode !== "dsa") return;
  if (err && !dsaLoaded)
    $("dsa-root").innerHTML =
      `<div class="empty-state"><h2>Couldn't load DSA problems</h2><p>${esc(err)}<br>Make sure the <b>dsa_questions</b> table exists in Supabase.</p></div>`;
  else if (!$("dsa-results")) buildDsaShell();
  else renderDsa();
}

function getFilteredDsa() {
  const t = today(),
    qStr = dsaState.search.trim().toLowerCase();
  const isDue = (q) => q.next_review && q.next_review <= t,
    isOver = (q) => q.next_review && q.next_review < t;
  return dsa.filter(
    (q) =>
      !(
        (dsaState.status === "due" && !isDue(q)) ||
        (dsaState.status === "over" && !isOver(q)) ||
        (dsaState.status === "weak" && !(q.confidence <= 2)) ||
        (dsaState.status === "mastered" && !(q.confidence >= 4)) ||
        (dsaState.status === "today" && q.last_practiced !== t) ||
        (dsaState.topic === "__none__" && q.topic) ||
        (dsaState.topic !== "all" &&
          dsaState.topic !== "__none__" &&
          (q.topic || "") !== dsaState.topic) ||
        (dsaState.algo === "__none__" && q.algorithm) ||
        (dsaState.algo !== "all" &&
          dsaState.algo !== "__none__" &&
          (q.algorithm || "") !== dsaState.algo) ||
        (dsaState.diff !== "all" && q.difficulty !== dsaState.diff) ||
        (dsaState.conf !== "all" && String(q.confidence) !== dsaState.conf) ||
        (qStr &&
          !`${q.name || ""}\n${q.topic || ""}\n${q.algorithm || ""}\n${q.notes || ""}\n${q.difficulty || ""}`
            .toLowerCase()
            .includes(qStr))
      ),
  );
}

function buildDsaShell() {
  const root = $("dsa-root");
  if (!root) return;
  if (!dsa.length) {
    root.innerHTML = `<div class="empty-state">${ic('<polyline points="16 18 22 12 16 6"/><polyline points="8 6 2 12 8 18"/>', 1.3, 48)}<h2>No DSA problems yet</h2><p>Add problems with topic, algorithm, difficulty, and spaced-repetition dates to track your progress.</p><div class="flex gap-2"><button class="btn btn-primary" onclick="openDsaModal()">${ic(P.plus, 2.2, 14)} Add first problem</button><button class="btn btn-ghost" onclick="openDsaImport()">Import CSV / JSON</button></div></div>`;
    return;
  }
  root.innerHTML = `<div id="dsa-kpis" class="dsa-kpis"></div><div class="dsa-cmdbar"><div class="dsa-cmd-top"><div class="dsa-search-wrap"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.35-4.35"/></svg><input class="input" id="dsa-search" type="text" placeholder="Search problem, topic, algorithm, notes… ( / )" autocomplete="off"><button type="button" class="dsa-search-clear hidden" id="dsa-search-clear" title="Clear search">×</button></div><div class="dsa-view-seg" role="group" aria-label="View mode"><button type="button" class="dsa-view-btn" data-v="list">List</button><button type="button" class="dsa-view-btn" data-v="topic">By Topic</button><button type="button" class="dsa-view-btn" data-v="algorithm">By Algorithm</button></div><button type="button" class="btn btn-ghost btn-sm" id="dsa-blind-btn" title="Hide Topic, Algorithm &amp; Notes so you can test yourself">👁 Blind Mode</button><button type="button" class="btn btn-ghost btn-sm" id="dsa-analytics-btn" title="Toggle Topic &amp; Algorithm Breakdown">📊 Breakdown</button></div><div class="dsa-cmd-filters"><select class="dsa-select" id="dsa-f-topic" title="Filter by Topic"></select><select class="dsa-select" id="dsa-f-algo" title="Filter by Algorithm"></select><select class="dsa-select" id="dsa-f-diff" title="Filter by Difficulty"><option value="all">All Difficulties</option><option>Easy</option><option>Medium</option><option>Hard</option></select><select class="dsa-select" id="dsa-f-conf" title="Filter by Confidence"><option value="all">All Confidence</option><option value="1">1 – Couldn't solve</option><option value="2">2 – Needed hints</option><option value="3">3 – Okay</option><option value="4">4 – Comfortable</option><option value="5">5 – Mastered</option></select><select class="dsa-select" id="dsa-sort" title="Sort problems"><option value="next_review">Sort: Next Review</option><option value="recent">Sort: Recently Practised</option><option value="conf_asc">Sort: Confidence (Low → High)</option><option value="conf_desc">Sort: Confidence (High → Low)</option><option value="att_desc">Sort: Most Attempts</option><option value="att_asc">Sort: Least Attempts</option><option value="diff_asc">Sort: Difficulty (Easy → Hard)</option><option value="diff_desc">Sort: Difficulty (Hard → Easy)</option><option value="name">Sort: Name (A → Z)</option><option value="newest">Sort: Newest Added</option></select><button type="button" class="btn btn-subtle btn-sm hidden" id="dsa-reset-filters">Clear filters</button></div><div class="filter-pills" id="dsa-status-pills"></div></div><div id="dsa-topic-chips" class="dsa-topic-chips"></div><div id="dsa-analytics" class="dsa-analytics-panel hidden"></div><div id="dsa-results-meta" class="dsa-results-meta"></div><div id="dsa-results"></div>`;
  const sInp = $("dsa-search"),
    sClr = $("dsa-search-clear");
  sInp.value = dsaState.search;
  sClr.classList.toggle("hidden", !dsaState.search);
  sInp.oninput = (e) => {
    dsaState.search = e.target.value;
    sClr.classList.toggle("hidden", !dsaState.search);
    renderDsa();
  };
  sClr.onclick = () => {
    dsaState.search = "";
    sInp.value = "";
    sClr.classList.add("hidden");
    renderDsa();
    sInp.focus();
  };
  [
    ["dsa-f-topic", "topic"],
    ["dsa-f-algo", "algo"],
    ["dsa-f-diff", "diff"],
    ["dsa-f-conf", "conf"],
  ].forEach(
    ([id, k]) =>
      ($(id).onchange = (e) => {
        dsaState[k] = e.target.value;
        renderDsa();
      }),
  );
  $("dsa-sort").onchange = (e) => {
    dsaState.sort = e.target.value;
    ls("pv-dsa-sort", dsaState.sort);
    sortDsa();
    renderDsa();
  };
  $("dsa-reset-filters").onclick = () => {
    Object.assign(dsaState, {
      status: "all",
      topic: "all",
      algo: "all",
      diff: "all",
      conf: "all",
      search: "",
    });
    sInp.value = "";
    sClr.classList.add("hidden");
    renderDsa();
  };
  $$(".dsa-view-btn", root).forEach(
    (b) =>
      (b.onclick = () => {
        dsaState.view = b.dataset.v;
        ls("pv-dsa-view", dsaState.view);
        renderDsa();
      }),
  );
  $("dsa-blind-btn").onclick = () => {
    dsaState.blind = !dsaState.blind;
    ls("pv-dsa-blind", dsaState.blind ? "1" : "0");
    toast(
      dsaState.blind ? "Blind Mode on: spoilers hidden" : "Blind Mode off",
      "ok",
      1800,
    );
    renderDsa();
  };
  $("dsa-analytics-btn").onclick = () => {
    dsaState.showAnalytics = !dsaState.showAnalytics;
    ls("pv-dsa-analytics", dsaState.showAnalytics ? "1" : "0");
    renderDsa();
  };
  $("dsa-kpis").onclick = (e) => {
    const k = e.target.closest(".dsa-kpi[data-kpi]");
    if (k) {
      dsaState.status = k.dataset.kpi;
      renderDsa();
    }
  };
  $("dsa-status-pills").onclick = (e) => {
    const b = e.target.closest(".dsa-pill[data-f]");
    if (b) {
      dsaState.status = b.dataset.f;
      renderDsa();
    }
  };
  $("dsa-topic-chips").onclick = (e) => {
    const c = e.target.closest(".dsa-tchip[data-tc]");
    if (c) {
      dsaState.topic = c.dataset.tc;
      renderDsa();
    }
  };
  $("dsa-analytics").onclick = (e) => {
    const r = e.target.closest(".ins-row.clickable");
    if (!r) return;
    const { akey, aval } = r.dataset;
    if (akey === "topic")
      dsaState.topic = aval === "Untagged" ? "__none__" : aval;
    else dsaState.algo = aval;
    renderDsa();
  };
  $("dsa-results").addEventListener("click", dsaAction);
  renderDsa();
}

function renderDsa() {
  const root = $("dsa-root");
  if (!root) return;
  if (!dsa.length || !$("dsa-results")) return buildDsaShell();
  const t = today(),
    isDue = (q) => q.next_review && q.next_review <= t,
    isOver = (q) => q.next_review && q.next_review < t;
  const nDue = dsa.filter(isDue).length,
    nOver = dsa.filter(isOver).length,
    weak = dsa.filter((q) => q.confidence <= 2).length;
  const mastered = dsa.filter((q) => q.confidence >= 4).length,
    practToday = dsa.filter((q) => q.last_practiced === t).length;
  const avgConf = (
      dsa.reduce((s, q) => s + (q.confidence || 0), 0) / dsa.length
    ).toFixed(1),
    mPct = Math.round((mastered / dsa.length) * 100);
  $("dsa-kpis").innerHTML = [
    [
      "all",
      `Total Problems <span>${mPct}%</span>`,
      dsa.length,
      `<span>${mastered} mastered</span><div class="dsa-kpi-bar"><div style="width:${mPct}%"></div></div>`,
      "",
    ],
    [
      "due",
      `Due for Review ${nOver ? `<span style="color:var(--red)">${nOver} overdue</span>` : ""}`,
      nDue,
      nDue ? "Ready to practise" : "All caught up",
      nDue ? "color:var(--yellow)" : "",
    ],
    [
      "weak",
      "Needs Work (1–2)",
      weak,
      "Low confidence problems",
      weak ? "color:var(--red)" : "",
    ],
    [
      "today",
      "Avg Confidence",
      `${avgConf}<span style="font-size:.9rem;font-weight:500;color:var(--text-3)"> / 5</span>`,
      `${practToday} practised today`,
      "",
    ],
  ]
    .map(
      ([k, lbl, val, sub, st]) =>
        `<div class="dsa-kpi clickable${dsaState.status === k ? " active-kpi" : ""}" data-kpi="${k}"><div class="dsa-kpi-label">${lbl}</div><div class="dsa-kpi-val" style="${st}">${val}</div><div class="dsa-kpi-sub">${sub}</div></div>`,
    )
    .join("");

  const tCounts = new Map(),
    aCounts = new Map();
  let noTopic = 0,
    noAlgo = 0;
  dsa.forEach((q) => {
    if (q.topic) tCounts.set(q.topic, (tCounts.get(q.topic) || 0) + 1);
    else noTopic++;
    if (q.algorithm)
      aCounts.set(q.algorithm, (aCounts.get(q.algorithm) || 0) + 1);
    else noAlgo++;
  });
  const tOpts = [...tCounts.entries()].sort((a, b) => a[0].localeCompare(b[0])),
    aOpts = [...aCounts.entries()].sort((a, b) => a[0].localeCompare(b[0]));
  const syncSel = (id, key, allLbl, opts, noneLbl, noneN, map) => {
    const el = $(id);
    el.innerHTML =
      `<option value="all">${allLbl} (${opts.length})</option>` +
      opts
        .map(
          ([k, n]) => `<option value="${escAttr(k)}">${esc(k)} (${n})</option>`,
        )
        .join("") +
      (noneN ? `<option value="__none__">${noneLbl} (${noneN})</option>` : "");
    if (
      dsaState[key] !== "all" &&
      dsaState[key] !== "__none__" &&
      !map.has(dsaState[key])
    )
      dsaState[key] = "all";
    el.value = dsaState[key];
    el.classList.toggle("filtered", dsaState[key] !== "all");
  };
  syncSel(
    "dsa-f-topic",
    "topic",
    "All Topics",
    tOpts,
    "Untagged",
    noTopic,
    tCounts,
  );
  syncSel(
    "dsa-f-algo",
    "algo",
    "All Algorithms",
    aOpts,
    "Unspecified",
    noAlgo,
    aCounts,
  );
  $("dsa-f-diff").value = dsaState.diff;
  $("dsa-f-diff").classList.toggle("filtered", dsaState.diff !== "all");
  $("dsa-f-conf").value = dsaState.conf;
  $("dsa-f-conf").classList.toggle("filtered", dsaState.conf !== "all");
  $("dsa-sort").value = dsaState.sort;

  $("dsa-status-pills").innerHTML = [
    ["all", `All (${dsa.length})`],
    ["due", `Due (${nDue})`],
    ["over", `Overdue (${nOver})`],
    ["weak", `Weak (${weak})`],
    ["mastered", `Mastered (${mastered})`],
    ["today", `Practised Today (${practToday})`],
  ]
    .map(
      ([k, l]) =>
        `<button type="button" class="dsa-pill${dsaState.status === k ? " active" : ""}" data-f="${k}">${l}</button>`,
    )
    .join("");
  $$(".dsa-view-btn", root).forEach((b) =>
    b.classList.toggle("active", b.dataset.v === dsaState.view),
  );
  [
    ["dsa-blind-btn", dsaState.blind],
    ["dsa-analytics-btn", dsaState.showAnalytics],
  ].forEach(([id, on]) => {
    $(id).classList.toggle("btn-primary", on);
    $(id).classList.toggle("btn-ghost", !on);
  });
  $("dsa-reset-filters").classList.toggle(
    "hidden",
    !(
      dsaState.status !== "all" ||
      dsaState.topic !== "all" ||
      dsaState.algo !== "all" ||
      dsaState.diff !== "all" ||
      dsaState.conf !== "all" ||
      !!dsaState.search.trim()
    ),
  );

  const chipsEl = $("dsa-topic-chips");
  chipsEl.innerHTML = tOpts.length
    ? `<span style="font-size:.72rem;font-weight:600;color:var(--text-3);margin-right:2px">Topics:</span><button type="button" class="dsa-tchip${dsaState.topic === "all" ? " active" : ""}" data-tc="all">All <span>${dsa.length}</span></button>` +
      tOpts
        .map(
          ([k, n]) =>
            `<button type="button" class="dsa-tchip${dsaState.topic === k ? " active" : ""}" data-tc="${escAttr(k)}">${esc(k)} <span>${n}</span></button>`,
        )
        .join("")
    : "";

  const anEl = $("dsa-analytics");
  anEl.classList.toggle("hidden", !dsaState.showAnalytics);
  if (dsaState.showAnalytics) {
    const byT = {},
      byA = {};
    dsa.forEach((q) => {
      (byT[q.topic || "Untagged"] = byT[q.topic || "Untagged"] || []).push(
        q.confidence,
      );
      if (q.algorithm)
        (byA[q.algorithm] = byA[q.algorithm] || []).push(q.confidence);
    });
    anEl.innerHTML = `<div><h4>Topic Mastery (click to filter)</h4>${mkInsightBars(byT, false, 8, "topic") || '<div style="font-size:.8rem;color:var(--text-3)">None tagged yet.</div>'}</div><div><h4>Algorithm Mastery (click to filter)</h4>${mkInsightBars(byA, false, 8, "algo") || '<div style="font-size:.8rem;color:var(--text-3)">None tagged yet.</div>'}</div>`;
  }

  const list = getFilteredDsa();
  $("dsa-results-meta").innerHTML =
    `<span>Showing <strong>${list.length}</strong> of <strong>${dsa.length}</strong> ${plural(dsa.length, "problem").replace(/^\d+\s+/, "")}</span>` +
    (dsaState.blind
      ? `<span class="badge badge-copilot">Blind Mode Active · Hover or click blurred tags to reveal</span>`
      : "");
  const rowHtml = (q) => {
    const n = q.next_review
      ? Math.round((new Date(q.next_review) - new Date(t)) / 864e5)
      : null;
    const lbl =
      n === null
        ? "No date"
        : n < 0
          ? `Overdue ${-n}d`
          : n === 0
            ? "Today"
            : n === 1
              ? "Tomorrow"
              : `In ${n}d`;
    const rowCls =
      n !== null && n < 0
        ? " is-over"
        : n === 0
          ? " is-due"
          : q.confidence >= 4
            ? " is-mastered"
            : "";
    const hasLink = /^https?:\/\//i.test(q.link || ""),
      sp = dsaState.blind ? " dsa-spoiler" : "";
    const nameEl = hasLink
      ? `<a href="${escAttr(q.link)}" target="_blank" rel="noopener noreferrer">${esc(q.name)}</a>`
      : esc(q.name);
    return `<div class="dsa-row${rowCls}" data-id="${q.id}"><div class="dsa-main"><div class="dsa-name-line"><div class="dsa-name">${nameEl}</div>${hasLink ? `<a class="dsa-ext" href="${escAttr(q.link)}" target="_blank" rel="noopener noreferrer" title="Open problem link">${ic(P.ext, 2, 13)}</a>` : ""}</div><div class="dsa-meta">${q.topic ? `<span class="badge badge-blue${sp}" data-reveal>${esc(q.topic)}</span>` : ""}${q.algorithm ? `<span class="badge badge-teal${sp}" data-reveal title="Algorithm">${ic(P.cpu, 2, 11)} ${esc(q.algorithm)}</span>` : ""}<span class="badge dsa-diff-${esc(q.difficulty)}">${esc(q.difficulty)}</span><span class="dsa-attempts">${plural(q.attempts, "attempt")}${q.last_practiced ? ` · last ${q.last_practiced}` : ""}</span></div>${q.notes ? `<div class="dsa-notes${sp}${dsaState.expandedNotes.has(q.id) ? " expanded" : ""}" data-act="toggle-notes" title="Click to expand/collapse notes">${esc(q.notes)}</div>` : ""}</div><div class="dsa-right"><div class="dsa-conf" title="Click to rate confidence (1-5)">${[1, 2, 3, 4, 5].map((i) => `<button type="button" class="dsa-dot${i <= q.confidence ? " on" : ""}" data-c="${i}" title="Confidence ${i}/5"></button>`).join("")}</div><div class="dsa-next-wrap"><div class="dsa-next${n === 0 ? " today" : n < 0 && n !== null ? " over" : ""}" title="Next review: ${q.next_review || "unset"}">${lbl}</div><div class="dsa-quick-resched"><button type="button" class="dsa-qbtn" data-act="snooze1" title="Reschedule +1 day">+1d</button><button type="button" class="dsa-qbtn" data-act="due-today" title="Schedule for today">Today</button></div></div><div class="dsa-actions"><button type="button" class="btn-icon" data-act="practice" title="Focus Practice Mode">${ic('<polygon points="5 3 19 12 5 21 5 3"/>', 2, 15)}</button><button type="button" class="btn-icon" data-act="ask" title="Ask AI">${ic(P.spark)}</button><button type="button" class="btn-icon" data-act="done" title="Mark practised (reschedules by confidence)">${ic(P.check, 2.4)}</button><button type="button" class="btn-icon" data-act="edit" title="Edit">${ic(P.edit)}</button><button type="button" class="btn-icon" data-act="del" title="Delete">${ic(TR('<path d="M10 11v6M14 11v6"/>'))}</button></div></div></div>`;
  };
  const resEl = $("dsa-results");
  if (!list.length) {
    resEl.innerHTML = `<div class="empty-state" style="padding:44px 20px"><h3>No matching problems</h3><p>Try adjusting your search or filter criteria.</p><button class="btn btn-ghost btn-sm" onclick="$('dsa-reset-filters').click()">Clear all filters</button></div>`;
    return;
  }
  if (dsaState.view === "list") {
    resEl.innerHTML = `<div class="dsa-list">${list.map(rowHtml).join("")}</div>`;
    return;
  }
  const keyFn =
      dsaState.view === "topic"
        ? (q) => q.topic || "Untagged"
        : (q) => q.algorithm || "Unspecified Algorithm",
    groups = new Map();
  list.forEach((q) => {
    const k = keyFn(q);
    if (!groups.has(k)) groups.set(k, []);
    groups.get(k).push(q);
  });
  resEl.innerHTML = [...groups.keys()]
    .sort((a, b) => a.localeCompare(b))
    .map((k) => {
      const items = groups.get(k),
        gid = `${dsaState.view}:${k}`,
        avg = (
          items.reduce((s, x) => s + x.confidence, 0) / items.length
        ).toFixed(1),
        dueInG = items.filter(isDue).length;
      return `<div class="dsa-group${dsaState.collapsedGroups.has(gid) ? " collapsed" : ""}" data-gid="${escAttr(gid)}"><div class="dsa-group-head" data-act="toggle-group">${ic('<polyline points="6 9 12 15 18 9"/>', 2.2, 15, "section-toggle-icon")}<span class="dsa-group-title">${esc(k)}</span>${dueInG ? `<span class="badge badge-yellow">${dueInG} due</span>` : ""}<span class="badge badge-neutral">Avg ${avg}/5</span><span class="section-count">${items.length}</span></div><div class="dsa-group-body">${items.map(rowHtml).join("")}</div></div>`;
    })
    .join("");
}

async function dsaUpdate(id, patch, msg) {
  const { error } = await sb
    .from("dsa_questions")
    .update(patch)
    .eq("id", id)
    .eq("user_id", state.user.id);
  if (error) return toast("Update failed: " + error.message, "err");
  Object.assign(
    dsa.find((x) => x.id === id),
    patch,
  );
  sortDsa();
  renderDsa();
  if (msg) toast(msg);
}
async function dsaAction(e) {
  const gh = e.target.closest('[data-act="toggle-group"]');
  if (gh) {
    const g = gh.closest(".dsa-group");
    g.classList.toggle("collapsed");
    toggleSet(
      dsaState.collapsedGroups,
      g.dataset.gid,
      g.classList.contains("collapsed"),
    );
    return;
  }
  const rev = e.target.closest("[data-reveal]");
  if (rev && dsaState.blind) return rev.classList.toggle("revealed");
  const b = e.target.closest("[data-act],.dsa-dot");
  if (!b) return;
  const id = b.closest(".dsa-row")?.dataset.id,
    q = dsa.find((x) => x.id === id);
  if (!q) return;
  const act = b.dataset.act;
  if (act === "toggle-notes") {
    if (
      dsaState.blind &&
      b.classList.contains("dsa-spoiler") &&
      !b.classList.contains("revealed")
    )
      return b.classList.add("revealed");
    toggleSet(dsaState.expandedNotes, id);
    return b.classList.toggle("expanded");
  }
  if (b.classList.contains("dsa-dot"))
    return dsaUpdate(id, { confidence: +b.dataset.c });
  if (act === "practice") return openPracticeModal(q);
  if (act === "edit") return openDsaModal(q);
  if (act === "ask") return openAskAI("d", id);
  if (act === "snooze1") {
    const next = plusDays(1);
    return dsaUpdate(id, { next_review: next }, `Rescheduled to ${next}`);
  }
  if (act === "due-today")
    return dsaUpdate(id, { next_review: today() }, "Scheduled for today");
  if (act === "done") {
    const next = plusDays(DSA_GAP[q.confidence]);
    logPractice(id);
    return dsaUpdate(
      id,
      { attempts: q.attempts + 1, last_practiced: today(), next_review: next },
      `Practised! Next: ${next}`,
    );
  }
  if (!(await showConfirm("Delete problem?", "This cannot be undone."))) return;
  const { error } = await sb
    .from("dsa_questions")
    .delete()
    .eq("id", id)
    .eq("user_id", state.user.id);
  if (error) return toast("Delete failed", "err");
  dsa = dsa.filter((x) => x.id !== id);
  toast("Problem deleted");
  renderDsa();
}

function openDsaModal(q = null) {
  dsaEditId = q?.id || null;
  $("dsa-modal-title").textContent = q ? "Edit Problem" : "Add Problem";
  $("dsa-save").textContent = q ? "Save Changes" : "Add Problem";
  $("dsa-name").value = q?.name || "";
  $("dsa-link").value = q?.link || "";
  $("dsa-topic").value = q?.topic || "";
  $("dsa-algo").value = q?.algorithm || "";
  $("dsa-diff").value = q?.difficulty || "Medium";
  $("dsa-conf").value = q?.confidence || 3;
  $("dsa-notes").value = q?.notes || "";
  const n = $("dsa-next");
  n.value = q ? q.next_review || "" : plusDays(DSA_GAP[3]);
  if (q) n.dataset.t = 1;
  else delete n.dataset.t;
  $("dsa-topics").innerHTML = [
    ...new Set(dsa.map((x) => x.topic).filter(Boolean)),
  ]
    .sort()
    .map((t) => `<option value="${escAttr(t)}">`)
    .join("");
  $("dsa-algos").innerHTML = [
    ...new Set([
      ...dsa.map((x) => x.algorithm).filter(Boolean),
      ...COMMON_ALGOS,
    ]),
  ]
    .sort()
    .map((a) => `<option value="${escAttr(a)}">`)
    .join("");
  show("dsa-modal");
  setTimeout(() => $("dsa-name").focus(), 50);
}
$("dsa-next").oninput = () => ($("dsa-next").dataset.t = 1);
$("dsa-conf").onchange = () => {
  if (!$("dsa-next").dataset.t)
    $("dsa-next").value = plusDays(DSA_GAP[$("dsa-conf").value]);
};
$("dsa-cancel").onclick = () => hide("dsa-modal");
$("dsa-save").onclick = async () => {
  const name = $("dsa-name").value.trim(),
    link = $("dsa-link").value.trim();
  if (!name) return toast("Problem name required", "err");
  if (link && !/^https?:\/\//i.test(link))
    return toast("Link must start with http:// or https://", "err");
  const row = {
    name,
    link: link || null,
    topic: $("dsa-topic").value.trim() || null,
    algorithm: $("dsa-algo").value.trim() || null,
    difficulty: $("dsa-diff").value,
    confidence: +$("dsa-conf").value,
    next_review: $("dsa-next").value || null,
    notes: $("dsa-notes").value.trim() || null,
  };
  const btn = $("dsa-save"),
    id = dsaEditId;
  btn.disabled = true;
  const { data, error } = await (id
    ? sb
        .from("dsa_questions")
        .update(row)
        .eq("id", id)
        .eq("user_id", state.user.id)
        .select()
        .single()
    : sb
        .from("dsa_questions")
        .insert({
          ...row,
          user_id: state.user.id,
          attempts: 1,
          last_practiced: today(),
        })
        .select()
        .single());
  btn.disabled = false;
  if (error) return toast(error.message, "err");
  if (id)
    Object.assign(
      dsa.find((x) => x.id === id),
      data,
    );
  else {
    dsa.push(data);
    logPractice(data.id);
  }
  toast(id ? "Problem updated" : "Problem added");
  hide("dsa-modal");
  sortDsa();
  renderDsa();
};

// ── RANDOM / FOCUS PRACTICE SESSION ───────────────────────
let pracProblem = null,
  pracSec = 0,
  pracInterval = null,
  pracRev = { t: false, a: false, n: false };
const fmtClock = (s) =>
  `${String(Math.floor(s / 60)).padStart(2, "0")}:${String(s % 60).padStart(2, "0")}`;
function stopPracTimer() {
  if (pracInterval) {
    clearInterval(pracInterval);
    pracInterval = null;
  }
  if ($("prac-timer-toggle")) $("prac-timer-toggle").textContent = "Start";
}
function openRandomPractice() {
  const pool = getFilteredDsa();
  if (!pool.length)
    return toast("No problems match your current filter", "warn");
  const cands =
    pool.length > 1 && pracProblem
      ? pool.filter((x) => x.id !== pracProblem.id)
      : pool;
  openPracticeModal(cands[Math.floor(Math.random() * cands.length)]);
}
function openPracticeModal(q) {
  pracProblem = q;
  pracSec = 0;
  stopPracTimer();
  pracRev = { t: false, a: false, n: false };
  $("prac-clock").textContent = "00:00";
  $("prac-name").textContent = q.name;
  $("prac-diff").className = `badge dsa-diff-${esc(q.difficulty)}`;
  $("prac-diff").textContent = q.difficulty;
  $("prac-meta").textContent =
    `${plural(q.attempts, "attempt")} · Last practised: ${q.last_practiced || "Never"} · Next review: ${q.next_review || "Unset"}`;
  const lnk = $("prac-link");
  if (/^https?:\/\//i.test(q.link || "")) {
    lnk.href = q.link;
    lnk.classList.remove("hidden");
  } else lnk.classList.add("hidden");
  $("prac-conf").value = q.confidence || 3;
  $("prac-notes").value = q.notes || "";
  $("prac-hints-box").classList.add("hidden");
  $("prac-hints-box").innerHTML = "";
  [
    ["prac-rev-topic", q.topic, "Topic"],
    ["prac-rev-algo", q.algorithm, "Algorithm"],
    ["prac-rev-notes", q.notes, "Saved Notes"],
  ].forEach(([id, v, l]) => {
    $(id).textContent = v ? `Reveal ${l}` : `No ${l}`;
    $(id).disabled = !v;
  });
  show("dsa-practice-modal");
}
function updatePracHints() {
  const p = [];
  if (pracRev.t && pracProblem?.topic)
    p.push(
      `<div><strong>Topic:</strong> <span class="badge badge-blue">${esc(pracProblem.topic)}</span></div>`,
    );
  if (pracRev.a && pracProblem?.algorithm)
    p.push(
      `<div><strong>Algorithm:</strong> <span class="badge badge-teal">${esc(pracProblem.algorithm)}</span></div>`,
    );
  if (pracRev.n && pracProblem?.notes)
    p.push(
      `<div><strong>Saved Notes:</strong><div style="white-space:pre-wrap;margin-top:4px;color:var(--text-2)">${esc(pracProblem.notes)}</div></div>`,
    );
  const box = $("prac-hints-box");
  box.innerHTML = p.join('<div style="height:6px"></div>');
  box.classList.toggle("hidden", !p.length);
}
[
  ["prac-rev-topic", "t"],
  ["prac-rev-algo", "a"],
  ["prac-rev-notes", "n"],
].forEach(
  ([id, k]) =>
    ($(id).onclick = () => {
      pracRev[k] = !pracRev[k];
      updatePracHints();
    }),
);
$("prac-timer-toggle").onclick = () => {
  if (pracInterval) stopPracTimer();
  else {
    pracInterval = setInterval(() => {
      pracSec++;
      $("prac-clock").textContent = fmtClock(pracSec);
    }, 1000);
    $("prac-timer-toggle").textContent = "Pause";
  }
};
$("prac-timer-reset").onclick = () => {
  stopPracTimer();
  pracSec = 0;
  $("prac-clock").textContent = "00:00";
};
$("prac-ask-ai").onclick = () => {
  if (pracProblem) openAskAI("d", pracProblem.id);
};
$("prac-next-rand").onclick = openRandomPractice;
$("prac-close").onclick = () => {
  stopPracTimer();
  hide("dsa-practice-modal");
};
$("prac-done").onclick = async () => {
  if (!pracProblem) return;
  const conf = +$("prac-conf").value,
    notes = $("prac-notes").value.trim() || null,
    next = plusDays(DSA_GAP[conf]),
    btn = $("prac-done");
  btn.disabled = true;
  await dsaUpdate(
    pracProblem.id,
    {
      confidence: conf,
      notes,
      attempts: pracProblem.attempts + 1,
      last_practiced: today(),
      next_review: next,
    },
    `Saved! Next review: ${next}`,
  );
  logPractice(pracProblem.id);
  btn.disabled = false;
  stopPracTimer();
  hide("dsa-practice-modal");
};

// ── DSA EXPORT, IMPORT & PUBLIC TOPICS ────────────────────
function exportDsaCsv() {
  if (!dsa.length) return toast("No problems to export", "warn");
  const cols = [
    "name",
    "topic",
    "algorithm",
    "difficulty",
    "confidence",
    "attempts",
    "last_practiced",
    "next_review",
    "link",
    "notes",
  ];
  const q = (v) => `"${String(v ?? "").replace(/"/g, '""')}"`,
    a = document.createElement("a");
  a.href = URL.createObjectURL(
    new Blob(
      [
        [
          cols.join(","),
          ...dsa.map((r) => cols.map((c) => q(r[c])).join(",")),
        ].join("\n"),
      ],
      { type: "text/csv;charset=utf-8" },
    ),
  );
  a.download = `prepvault-dsa-${today()}.csv`;
  a.click();
  URL.revokeObjectURL(a.href);
  toast(`Exported ${dsa.length} problems`);
}
function parseCsvRows(text) {
  const rows = [];
  let cur = [],
    val = "",
    inQ = false;
  for (let i = 0; i < text.length; i++) {
    const ch = text[i],
      nx = text[i + 1];
    if (inQ) {
      if (ch === '"' && nx === '"') {
        val += '"';
        i++;
      } else if (ch === '"') inQ = false;
      else val += ch;
    } else if (ch === '"') inQ = true;
    else if (ch === ",") {
      cur.push(val);
      val = "";
    } else if (ch === "\n" || ch === "\r") {
      if (ch === "\r" && nx === "\n") i++;
      cur.push(val);
      rows.push(cur);
      cur = [];
      val = "";
    } else val += ch;
  }
  if (val || cur.length) {
    cur.push(val);
    rows.push(cur);
  }
  return rows.filter((r) => r.some((c) => c.trim()));
}
function parseImportData(raw) {
  raw = (raw || "").trim();
  if (!raw) return [];
  let items = [];
  if (raw.startsWith("[") || raw.startsWith("{")) {
    try {
      const p = JSON.parse(raw);
      items = Array.isArray(p) ? p : [p];
    } catch {
      return [];
    }
  } else {
    const rows = parseCsvRows(raw);
    if (rows.length < 2) return [];
    const hdr = rows[0].map((h) => h.trim().toLowerCase());
    items = rows.slice(1).map((r) => {
      const o = {};
      hdr.forEach((h, i) => (o[h] = r[i] ?? ""));
      return o;
    });
  }
  return items
    .map((x) => {
      const conf = Math.min(5, Math.max(1, parseInt(x.confidence, 10) || 3)),
        lnk = String(x.link || x.url || "").trim();
      const nr = String(x.next_review || "").trim(),
        lp = String(x.last_practiced || "").trim();
      return {
        name: String(x.name || x.problem || x.title || "").trim(),
        link: /^https?:\/\//i.test(lnk) ? lnk : null,
        topic: String(x.topic || x.category || "").trim() || null,
        algorithm: String(x.algorithm || x.pattern || "").trim() || null,
        difficulty:
          ["Easy", "Medium", "Hard"].find(
            (d) =>
              d.toLowerCase() ===
              String(x.difficulty || "")
                .trim()
                .toLowerCase(),
          ) || "Medium",
        confidence: conf,
        next_review: /^\d{4}-\d{2}-\d{2}$/.test(nr)
          ? nr
          : plusDays(DSA_GAP[conf]),
        notes: String(x.notes || "").trim() || null,
        attempts: Math.max(1, parseInt(x.attempts, 10) || 1),
        last_practiced: /^\d{4}-\d{2}-\d{2}$/.test(lp) ? lp : today(),
        user_id: state.user.id,
      };
    })
    .filter((x) => x.name);
}
let parsedImport = [];
function openDsaImport() {
  $("imp-text").value = "";
  $("imp-file").value = "";
  parsedImport = [];
  $("imp-preview").textContent = "0 problems detected";
  show("dsa-import-modal");
}
$("imp-file").onchange = async (e) => {
  const f = e.target.files[0];
  if (f) {
    $("imp-text").value = await f.text();
    $("imp-text").oninput();
  }
};
$("imp-text").oninput = () => {
  parsedImport = parseImportData($("imp-text").value);
  $("imp-preview").textContent =
    `${plural(parsedImport.length, "valid problem")} detected`;
};
$("imp-close").onclick = $("imp-cancel").onclick = () =>
  hide("dsa-import-modal");
$("imp-submit").onclick = async () => {
  if (!parsedImport.length) return toast("Nothing valid to import", "err");
  const btn = $("imp-submit");
  btn.disabled = true;
  btn.innerHTML = `${spin(14)} Importing…`;
  const { data, error } = await sb
    .from("dsa_questions")
    .insert(parsedImport)
    .select();
  btn.disabled = false;
  btn.textContent = "Import Problems";
  if (error) return toast("Import failed: " + error.message, "err");
  dsa.push(...(data || []));
  sortDsa();
  hide("dsa-import-modal");
  renderDsa();
  toast(`Imported ${(data || []).length} problems`);
};
const logPractice = (pid) =>
  sb
    .from("dsa_logs")
    .insert({ user_id: state.user.id, problem_id: pid, practiced_on: today() })
    .then(
      () => {},
      () => {},
    );

async function renderPublicTopics() {
  const el = $("dash-public-topics");
  if (!el) return;
  const paint = (topics) => {
    if (!$("dash-public-topics")) return;
    let pubKind = "all",
      pubQ = "";
    const renderGrid = () => {
      const s = pubQ.trim().toLowerCase(),
        grid = $("pub-grid");
      if (!grid) return;
      const list = topics.filter(
        (t) =>
          (pubKind === "qa"
            ? !isSDTopic(t)
            : pubKind === "sd"
              ? isSDTopic(t)
              : true) &&
          (!s ||
            `${t.name || ""}\n${t.description || ""}\n${t._author || ""}`
              .toLowerCase()
              .includes(s)),
      );
      if (!list.length) {
        grid.innerHTML = `<div style="grid-column:1/-1;padding:28px;text-align:center;font-size:.85rem;color:var(--text-3);background:var(--surface);border:1px solid var(--border);border-radius:var(--radius-xl)">${topics.length ? "No public topics match your filter." : "No public topics yet. Mark any topic or module as Public to share it here."}</div>`;
        return;
      }
      grid.innerHTML = list
        .map((t) => {
          const cnt = t.questions?.[0]?.count ?? 0,
            isSd = isSDTopic(t),
            upd = formatUpdated(t.updated_at || t.created_at);
          const ownTag =
            t.user_id === state.user?.id
              ? ' <span class="badge badge-blue" style="padding:1px 6px;font-size:.66rem">You</span>'
              : "";
          return `<div class="pub-card" data-pid="${t.id}"><div class="pub-card-top"><div class="pub-card-title">${esc(t.name)}</div><div class="flex items-center gap-1" style="flex-shrink:0"><span class="badge ${isSd ? "badge-copilot" : "badge-teal"}">${isSd ? "System Design" : "Q&amp;A"}</span><span class="badge badge-neutral">${cnt} ${isSd ? "C" : "Q"}</span></div></div>${t.description ? `<div class="pub-card-desc">${esc(t.description)}</div>` : ""}<div class="pub-card-foot"><div class="pub-author"><span class="pub-avatar">${esc((t._author || "P")[0].toUpperCase())}</span><span class="truncate" title="${escAttr(t._author)}">${esc(t._author)}</span>${ownTag}</div><span class="pub-updated" title="Last updated: ${escAttr(upd.full)}">Updated ${esc(upd.label)}</span></div></div>`;
        })
        .join("");
    };
    el.innerHTML = `<div class="pub-section"><div class="pub-head"><div class="pub-title-wrap"><h3>Public Topics</h3><span class="badge badge-green">${topics.length}</span></div>${
      topics.length
        ? `<div class="flex items-center gap-2" style="flex-wrap:wrap"><div class="filter-pills" id="pub-kind-pills">${[
            ["all", "All"],
            ["qa", "Q&amp;A"],
            ["sd", "System Design"],
          ]
            .map(
              ([k, l]) =>
                `<button type="button" class="filter-pill${k === "all" ? " active" : ""}" data-pk="${k}">${l}</button>`,
            )
            .join(
              "",
            )}</div><input class="input pub-search" id="pub-search" type="search" placeholder="Filter public topics or authors…"></div>`
        : ""
    }</div><div id="pub-grid" class="pub-grid"></div></div>`;
    renderGrid();
    $("pub-grid")?.addEventListener("click", (e) => {
      const card = e.target.closest(".pub-card");
      if (!card) return;
      const t = topics.find((x) => x.id === card.dataset.pid);
      if (!t) return;
      if (state.topics.some((x) => x.id === t.id)) loadTopic(t.id);
      else openPublicTopic(t);
    });
    $("pub-kind-pills")?.addEventListener("click", (e) => {
      const b = e.target.closest("[data-pk]");
      if (!b) return;
      pubKind = b.dataset.pk;
      $$("[data-pk]", $("pub-kind-pills")).forEach((x) =>
        x.classList.toggle("active", x === b),
      );
      renderGrid();
    });
    $("pub-search")?.addEventListener("input", (e) => {
      pubQ = e.target.value;
      renderGrid();
    });
  };
  if (pubCache) paint(pubCache);
  const { data: pubData, error } = await sb
    .from("topics")
    .select("*,questions(count)")
    .eq("is_public", true)
    .order("updated_at", { ascending: false });
  if (error) {
    if (!pubCache && $("dash-public-topics"))
      el.innerHTML = `<div class="pub-section"><div class="pub-head"><div class="pub-title-wrap"><h3>Public Topics</h3></div></div><p style="font-size:.84rem;color:var(--text-3)">Could not load public topics right now.</p></div>`;
    return;
  }
  const rows = pubData || [],
    oIds = [...new Set(rows.map((t) => t.user_id).filter(Boolean))];
  const { data: profs } = oIds.length
    ? await sb.from("profiles").select("id,full_name").in("id", oIds)
    : { data: [] };
  const nameMap = new Map(
      (profs || []).map((p) => [p.id, (p.full_name || "").trim()]),
    ),
    selfName = (state.user?.user_metadata?.full_name || "").trim();
  const next = rows.map((t) => ({
    ...t,
    _author:
      nameMap.get(t.user_id) ||
      (t.user_id === state.user?.id ? selfName || "You" : "PrepVault Member"),
  }));
  pubCache = next;
  paint(next);
}

// ── ASK AI, LIGHTBOX & SHARE ACCESS ───────────────────────
let aiCtx = "",
  aiMsgs = [];
function openAskAI(kind, id) {
  const isQ = kind === "q",
    isSd = isQ && isSDTopic(state.activeTopicObj),
    q = (isQ ? state.questions : dsa).find((x) => x.id === id);
  if (!q) return;
  aiMsgs = [];
  aiCtx = isSd
    ? `System Design concept: ${q.question}\n\nNotes (Markdown):\n${q.answer || "(no notes saved yet)"}`
    : isQ
      ? `Interview question: ${q.question}\n\nSaved answer (Markdown):\n${q.answer || "(no answer saved yet)"}`
      : `DSA problem: ${q.name}\nLink: ${q.link || "n/a"}\nTopic: ${q.topic || "n/a"}\nAlgorithm: ${q.algorithm || "n/a"}\nDifficulty: ${q.difficulty}\nLearner's notes: ${q.notes || "none"}`;
  $("ai-title").textContent = isQ ? q.question : q.name;
  $("ai-chips").innerHTML = (
    isSd
      ? [
          "Trade-offs & bottlenecks?",
          "How does this scale 10x?",
          "Failure modes & SPOFs?",
          "Interview follow-ups?",
        ]
      : isQ
        ? [
            "Explain this simply",
            "Give a real-world example",
            "What follow-up questions might be asked?",
            "Common mistakes?",
          ]
        : [
            "Give me a hint",
            "Explain the approach",
            "Time & space complexity?",
            "Which algorithm/pattern is best?",
          ]
  )
    .map((c) => `<button class="ai-chip">${esc(c)}</button>`)
    .join("");
  $("ai-log").innerHTML =
    `<div class="ai-hint">Ask anything about this ${isSd ? "concept" : isQ ? "answer" : "problem"}.</div>`;
  show("ai-modal");
  setTimeout(() => $("ai-input").focus(), 50);
}
document.addEventListener("click", (e) => {
  const w = e.target.closest(".mermaid-wrapper");
  if (!w || !w.querySelector("svg") || e.target.closest("#mm-lightbox")) return;
  $("mm-lb-body").innerHTML = w.innerHTML;
  show("mm-lightbox");
});
$("mm-lb-close").onclick = () => hide("mm-lightbox");
$("mm-lightbox").onclick = (e) => {
  if (e.target === $("mm-lightbox")) hide("mm-lightbox");
};
async function sendAI(text) {
  text = text.trim();
  if (!text || $("ai-send").disabled) return;
  const log = $("ai-log"),
    inp = $("ai-input"),
    btn = $("ai-send");
  if (!aiMsgs.length) log.innerHTML = "";
  const add = (cls, html) => {
    const d = document.createElement("div");
    d.className = "ai-msg " + cls;
    d.innerHTML = html;
    log.appendChild(d);
    log.scrollTop = log.scrollHeight;
    return d;
  };
  add("user", esc(text));
  aiMsgs.push({ role: "user", content: text });
  inp.value = "";
  btn.disabled = inp.disabled = true;
  const wait = add("bot", `${spin(14)} Thinking…`);
  const { data, error } = await sb.functions.invoke("ask-ai", {
    body: { messages: aiMsgs, context: aiCtx },
  });
  btn.disabled = inp.disabled = false;
  inp.focus();
  if (error || !data?.reply) {
    let m = data?.error || "AI is unavailable right now.";
    if (error?.context?.json) {
      try {
        m = (await error.context.json()).error || m;
      } catch {}
    }
    wait.className = "ai-msg err";
    wait.textContent = m;
    aiMsgs.pop();
    return;
  }
  aiMsgs.push({ role: "assistant", content: data.reply });
  wait.className = "ai-msg bot md-body";
  wait.innerHTML = DOMPurify.sanitize(marked.parse(data.reply));
  wait.querySelectorAll("pre").forEach(enhanceCodeBlock);
  log.scrollTop = log.scrollHeight;
}
$("ai-send").onclick = () => sendAI($("ai-input").value);
$("ai-input").addEventListener("keydown", (e) => {
  if (e.key === "Enter" && !e.shiftKey) {
    e.preventDefault();
    sendAI($("ai-input").value);
  }
});
$("ai-chips").onclick = (e) => {
  const b = e.target.closest(".ai-chip");
  if (b) sendAI(b.textContent);
};
$("ai-close").onclick = () => hide("ai-modal");

let peopleTopic = null,
  registeredUsers = [],
  shareNameMap = new Map();
async function openPeopleModal(topic) {
  peopleTopic = topic;
  $("people-topic").textContent = `Topic: ${topic.name}`;
  const sel = $("people-email"),
    btn = $("people-add");
  sel.innerHTML = '<option value="">Loading signed-up users…</option>';
  sel.disabled = true;
  btn.disabled = true;
  show("people-modal");
  const [usersRes, shares] = await Promise.all([
    sb
      .from("profiles")
      .select("id,email,full_name")
      .order("full_name", { nullsFirst: false }),
    fetchShares(),
  ]);
  if (usersRes.error) {
    sel.innerHTML = '<option value="">User directory not set up</option>';
    $("people-list").insertAdjacentHTML(
      "afterbegin",
      `<div class="ppl-empty" style="color:var(--red)">Run the profiles SQL in Supabase to load signed-up users (${esc(usersRes.error.message)}).</div>`,
    );
    return;
  }
  shareNameMap = new Map(
    (usersRes.data || []).map((u) => [
      (u.email || "").toLowerCase(),
      u.full_name,
    ]),
  );
  registeredUsers = (usersRes.data || [])
    .filter(
      (u) =>
        u.id !== state.user.id &&
        (u.email || "").toLowerCase() !==
          (state.user.email || "").toLowerCase(),
    )
    .sort((a, b) =>
      displayName(a.full_name, a.email).localeCompare(
        displayName(b.full_name, b.email),
      ),
    );
  renderShares(shares);
  populatePeopleDropdown(shares || []);
}
function populatePeopleDropdown(shares = []) {
  const sel = $("people-email"),
    btn = $("people-add"),
    sharedSet = new Set(
      (shares || []).map((s) => (s.shared_with_email || "").toLowerCase()),
    );
  const avail = registeredUsers.filter(
    (u) => !sharedSet.has((u.email || "").toLowerCase()),
  );
  if (!registeredUsers.length || !avail.length) {
    sel.innerHTML = `<option value="">${!registeredUsers.length ? "No other signed-up users yet" : "Already shared with all signed-up users"}</option>`;
    sel.disabled = true;
    btn.disabled = true;
    return;
  }
  sel.innerHTML =
    '<option value="">Select a signed-up user…</option>' +
    avail
      .map(
        (u) =>
          `<option value="${escAttr(u.id)}">${esc(displayName(u.full_name, u.email))}</option>`,
      )
      .join("");
  sel.disabled = false;
  btn.disabled = false;
}
async function fetchShares() {
  const { data, error } = await sb
    .from("topic_shares")
    .select("id,shared_with_email,permission")
    .eq("topic_id", peopleTopic.id)
    .order("created_at");
  if (error) {
    $("people-list").innerHTML =
      `<div class="ppl-empty">Sharing isn't set up yet: ${esc(error.message)}</div>`;
    return null;
  }
  return data;
}
function renderShares(data) {
  if (!data) return;
  $("people-list").innerHTML = data.length
    ? data
        .map((r) => {
          const em = (r.shared_with_email || "").toLowerCase(),
            nm = displayName(shareNameMap.get(em), em);
          return `<div class="ppl-row" data-id="${r.id}"><span class="ppl-avatar">${esc(nm[0].toUpperCase())}</span><span class="ppl-mail" title="${escAttr(nm)}">${esc(nm)}</span><select class="input ppl-perm">${["view", "edit"].map((p) => `<option value="${p}"${p === r.permission ? " selected" : ""}>Can ${p}</option>`).join("")}</select><button class="btn-icon" title="Remove access">${ic('<line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>')}</button></div>`;
        })
        .join("")
    : `<div class="ppl-empty">Not shared with anyone yet.</div>`;
}
async function refreshShares() {
  const data = await fetchShares();
  renderShares(data);
  return data;
}
$("people-list").addEventListener("change", async (e) => {
  const r = e.target.closest(".ppl-row");
  if (!r || !e.target.matches(".ppl-perm")) return;
  const { error } = await sb
    .from("topic_shares")
    .update({ permission: e.target.value })
    .eq("id", r.dataset.id);
  toast(error ? "Update failed" : "Permission updated", error ? "err" : "ok");
});
$("people-list").addEventListener("click", async (e) => {
  const b = e.target.closest(".btn-icon"),
    r = b && b.closest(".ppl-row");
  if (!r) return;
  const { error } = await sb
    .from("topic_shares")
    .delete()
    .eq("id", r.dataset.id);
  if (error) return toast("Failed to remove", "err");
  toast("Access removed");
  populatePeopleDropdown(await refreshShares());
});
$("people-add").onclick = async () => {
  const u = registeredUsers.find((x) => x.id === $("people-email").value),
    email = (u?.email || "").trim().toLowerCase();
  if (!email) return toast("Select a signed-up user", "err");
  if (email === (state.user.email || "").toLowerCase())
    return toast("That's your own email", "err");
  const nm = displayName(u.full_name, email),
    btn = $("people-add");
  btn.disabled = true;
  const { error } = await sb
    .from("topic_shares")
    .insert({
      topic_id: peopleTopic.id,
      owner_id: state.user.id,
      owner_email: state.user.email,
      shared_with_email: email,
      permission: $("people-perm").value,
    });
  btn.disabled = false;
  if (error)
    return toast(
      error.code === "23505" ? "Already shared with this user" : error.message,
      "err",
    );
  toast("Shared with " + nm);
  populatePeopleDropdown(await refreshShares());
};
$("people-close").onclick = $("people-x").onclick = () => hide("people-modal");

const logo = document.querySelector(".logo");
logo.title = "Home";
logo.onclick = () => {
  closeSidebar();
  showDashboard();
};
boot();
