/* PyAprende · motor de la aplicación.
   No contiene lecciones: el temario se descubre desde /api/curriculum
   y cada módulo se registra con window.registerModule({...}). */
(() => {
  "use strict";

  /* ───────── Utilidades ───────── */
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const debounce = (fn, ms) => { let t; return (...a) => { clearTimeout(t); t = setTimeout(() => fn(...a), ms); }; };

  const ICONS = {
    play: '<path d="M8 5.5v13l11-6.5z" fill="currentColor"/>',
    stop: '<rect x="6.5" y="6.5" width="11" height="11" rx="2" fill="currentColor"/>',
    check: '<path d="M5 12.5l4.5 4.5L19 7.5"/>',
    x: '<path d="M6 6l12 12M18 6L6 18"/>',
    bulb: '<path d="M9 18h6M10 21h4M12 3a6 6 0 0 0-3.5 10.9c.6.5 1 1.2 1 2V16h5v-.1c0-.8.4-1.5 1-2A6 6 0 0 0 12 3z"/>',
    reset: '<path d="M4 12a8 8 0 1 0 2.6-5.9M4 4v5h5"/>',
    sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>',
    moon: '<path d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5z"/>',
    chevron: '<path d="M9 6l6 6-6 6"/>',
    back: '<path d="M15 6l-6 6 6 6"/>',
    arrow: '<path d="M5 12h14M13 6l6 6-6 6"/>',
    clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
    term: '<path d="M5 7l6 5-6 5M13 18h6"/>',
    key: '<circle cx="8" cy="15" r="4"/><path d="M11 12l9-9M16 7l3 3"/>',
  };
  const icon = (n) => `<svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICONS[n]}</svg>`;

  /* Ayudas para escribir lecciones (ver README). */
  window.PY = {
    raw: String.raw,
    esc,
    code: (s) => `<pre class="codeblock"><code>${esc(String(s).replace(/^\n+|\n+$/g, ""))}</code></pre>`,
    c: (s) => `<code>${esc(s)}</code>`,
  };

  /* ───────── Almacenamiento (localStorage con respaldo) ───────── */
  const Store = {
    KEY: "pyaprende.v1",
    data: { done: {}, drafts: {}, hints: {}, sol: {}, tries: {}, theme: null },
    load() {
      try { Object.assign(this.data, JSON.parse(localStorage.getItem(this.KEY) || "{}")); } catch (e) { /* sin acceso */ }
    },
    save() { try { localStorage.setItem(this.KEY, JSON.stringify(this.data)); } catch (e) { /* sin acceso */ } },
    isDone(id) { return !!this.data.done[id]; },
    markDone(id) { if (!this.data.done[id]) { this.data.done[id] = { at: Date.now() }; this.save(); } },
    reset() { this.data = { done: {}, drafts: {}, hints: {}, sol: {}, tries: {}, theme: this.data.theme }; this.save(); },
  };

  /* ───────── Temario ───────── */
  const Curriculum = { modules: [], roadmap: [], lessons: [], problems: [] };
  window.registerModule = (m) => Curriculum.modules.push(m);

  function validateModule(m) {
    const p = [];
    const tag = `Módulo ${m && m.number}`;
    if (!m || !Number.isInteger(m.number) || !m.id || !m.title || !Array.isArray(m.lessons) || !m.lessons.length) return [`${tag}: faltan id, number, title o lessons`];
    m.lessons.forEach((l, i) => {
      const w = `${tag}, lección ${i + 1}`;
      if (!l.id || !l.title) p.push(`${w}: falta id o title`);
      if (typeof l.theory !== "string") p.push(`${w}: falta theory`);
      if (!l.example || typeof l.example.code !== "string") p.push(`${w}: falta example.code`);
      const c = l.challenge || {};
      ["prompt", "starter", "tests", "solution"].forEach((k) => { if (typeof c[k] !== "string") p.push(`${w}: falta challenge.${k}`); });
      if (!Array.isArray(c.hints) || !c.hints.length) p.push(`${w}: falta challenge.hints`);
    });
    return p;
  }

  function loadScript(url) {
    return new Promise((res, rej) => {
      const s = document.createElement("script");
      s.src = url; s.onload = res; s.onerror = () => rej(new Error("No se pudo cargar " + url));
      document.head.appendChild(s);
    });
  }

  async function loadCurriculum() {
    const r = await fetch("/api/curriculum", { cache: "no-cache" });
    if (!r.ok) throw new Error("API " + r.status);
    const info = await r.json();
    Curriculum.roadmap = info.roadmap || [];
    Curriculum.modules = [];
    Curriculum.problems = [];
    for (const f of info.modules) {
      try { await loadScript(f.url); } catch (e) { Curriculum.problems.push(e.message); }
    }
    const valid = [];
    const seen = new Set();
    Curriculum.modules.sort((a, b) => a.number - b.number).forEach((m) => {
      const probs = validateModule(m);
      m.lessons && m.lessons.forEach((l) => { if (seen.has(l.id)) probs.push(`id repetido: ${l.id}`); seen.add(l.id); });
      if (probs.length) Curriculum.problems.push(...probs); else valid.push(m);
    });
    Curriculum.modules = valid;
    Curriculum.lessons = valid.flatMap((m) => m.lessons.map((l, i) => ({ module: m, lesson: l, index: i })));
  }
  const findLesson = (id) => { const i = Curriculum.lessons.findIndex((x) => x.lesson.id === id); return i < 0 ? null : { ...Curriculum.lessons[i], pos: i, prev: Curriculum.lessons[i - 1], next: Curriculum.lessons[i + 1] }; };
  const nextPending = () => Curriculum.lessons.find((x) => !Store.isDone(x.lesson.id)) || null;

  /* ───────── Resaltado de sintaxis Python ───────── */
  const KW = new Set("False None True and as assert async await break class continue def del elif else except finally for from global if import in is lambda nonlocal not or pass raise return try while with yield".split(" "));
  const BI = new Set("print input int float str bool len range list dict set tuple type sum min max abs round sorted enumerate zip map filter open isinstance super reversed any all".split(" "));
  const TOKEN = /("""[\s\S]*?(?:"""|$)|'''[\s\S]*?(?:'''|$))|((?:[rRfFbBuU]{1,2})?"(?:\\.|[^"\\\n])*(?:"|$)|(?:[rRfFbBuU]{1,2})?'(?:\\.|[^'\\\n])*(?:'|$))|(#[^\n]*)|(\b\d+(?:\.\d+)?(?:[eE][+-]?\d+)?\b)|(@[A-Za-z_]\w*)|([A-Za-z_]\w*)|([^\sA-Za-z_0-9"'#@]+)|(\s+|[\s\S])/g;
  function highlight(src) {
    let out = "", prevKw = "", m;
    TOKEN.lastIndex = 0;
    while ((m = TOKEN.exec(src))) {
      const t = m[0];
      let cls = "";
      if (m[1] || m[2]) cls = "tk-str";
      else if (m[3]) cls = "tk-com";
      else if (m[4]) cls = "tk-num";
      else if (m[5]) cls = "tk-dec";
      else if (m[6]) {
        if (KW.has(t)) cls = "tk-kw";
        else if (prevKw === "def" || prevKw === "class") cls = "tk-fn";
        else if (BI.has(t)) cls = "tk-bi";
        else if (src[TOKEN.lastIndex] === "(") cls = "tk-fn";
        prevKw = KW.has(t) ? t : "";
      } else if (m[7]) cls = "tk-op";
      if (!m[8] && !m[6]) prevKw = "";
      out += cls ? `<span class="${cls}">${esc(t)}</span>` : esc(t);
    }
    return out;
  }

  /* ───────── Editor de código ───────── */
  const LH = 24, PAD = 12;
  const QUICK = [
    { l: "Tab", t: "    " }, { l: "⇤", dedent: true }, { l: "( )", t: "()", back: 1 }, { l: "[ ]", t: "[]", back: 1 }, { l: "{ }", t: "{}", back: 1 },
    { l: '" "', t: '""', back: 1 }, { l: "' '", t: "''", back: 1 }, { l: ":", t: ":" }, { l: "=", t: " = " }, { l: "==", t: " == " }, { l: "!=", t: " != " },
    { l: "#", t: "# " }, { l: "_", t: "_" }, { l: ".", t: "." }, { l: ",", t: ", " }, { l: "+", t: " + " }, { l: "-", t: " - " }, { l: "*", t: " * " },
    { l: "/", t: " / " }, { l: "%", t: " % " }, { l: "<", t: " < " }, { l: ">", t: " > " },
  ];

  class Editor {
    constructor(host, { value = "", minLines = 5, onChange = () => {}, onRun = null, label = "Editor de código" } = {}) {
      this.onChange = onChange; this.onRun = onRun; this.minLines = minLines;
      host.innerHTML = `
        <div class="editor">
          <pre class="ed-gutter" aria-hidden="true"></pre>
          <div class="ed-main">
            <pre class="ed-hl" aria-hidden="true"><code></code></pre>
            <textarea class="ed-ta" aria-label="${esc(label)}" spellcheck="false" autocapitalize="off" autocorrect="off" autocomplete="off" wrap="off" enterkeyhint="enter"></textarea>
          </div>
        </div>
        <div class="quickbar" role="toolbar" aria-label="Símbolos rápidos"></div>`;
      this.gutter = $(".ed-gutter", host); this.main = $(".ed-main", host);
      this.hl = $(".ed-hl", host); this.code = $("code", this.hl); this.ta = $(".ed-ta", host);
      this.ta.value = value;

      this.ta.addEventListener("input", () => { this.render(); this.onChange(this.ta.value); });
      this.ta.addEventListener("scroll", () => { this.hl.scrollLeft = this.ta.scrollLeft; });
      this.ta.addEventListener("keydown", (e) => {
        if (e.key === "Tab") { e.preventDefault(); e.shiftKey ? this.dedent() : this.insert("    "); }
        else if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) { e.preventDefault(); this.onRun && this.onRun(); }
        else if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); this.newline(); }
      });

      const bar = $(".quickbar", host);
      QUICK.forEach((k) => {
        const b = document.createElement("button");
        b.type = "button"; b.textContent = k.l;
        b.setAttribute("aria-label", k.dedent ? "Quitar sangría" : k.l === "Tab" ? "Sangría" : "Insertar " + k.l);
        b.addEventListener("mousedown", (e) => e.preventDefault());
        b.addEventListener("click", () => {
          if (k.dedent) this.dedent(); else {
            this.insert(k.t);
            if (k.back) { const p = this.ta.selectionStart - k.back; this.ta.setSelectionRange(p, p); }
          }
        });
        bar.appendChild(b);
      });
      this.render();
    }
    render() {
      const v = this.ta.value, n = v.split("\n").length;
      this.code.innerHTML = highlight(v) + "\n";
      this.gutter.textContent = Array.from({ length: n }, (_, i) => i + 1).join("\n");
      this.main.style.height = Math.max(this.minLines, n) * LH + PAD * 2 + "px";
      this.hl.scrollLeft = this.ta.scrollLeft;
    }
    insert(text) {
      this.ta.focus();
      if (!document.execCommand("insertText", false, text)) {
        const { selectionStart: s, selectionEnd: e } = this.ta;
        this.ta.setRangeText(text, s, e, "end");
        this.ta.dispatchEvent(new Event("input"));
      }
    }
    newline() {
      const v = this.ta.value, s = this.ta.selectionStart;
      const line = v.slice(v.lastIndexOf("\n", s - 1) + 1, s);
      const indent = line.match(/^ */)[0];
      this.insert("\n" + indent + (/:\s*$/.test(line) ? "    " : ""));
    }
    dedent() {
      const v = this.ta.value, s = this.ta.selectionStart;
      const ls = v.lastIndexOf("\n", s - 1) + 1;
      const m = v.slice(ls).match(/^ {1,4}/);
      if (!m) return;
      this.ta.setSelectionRange(ls, ls + m[0].length);
      if (!document.execCommand("delete")) { this.ta.setRangeText("", ls, ls + m[0].length, "end"); this.ta.dispatchEvent(new Event("input")); }
      const p = Math.max(ls, s - m[0].length);
      this.ta.setSelectionRange(p, p);
    }
    getValue() { return this.ta.value; }
    setValue(v) { this.ta.value = v; this.render(); this.onChange(v); }
  }

  /* ───────── Motor Python (Web Worker) ───────── */
  class PyRunner {
    constructor() { this.listeners = new Set(); this.pending = new Map(); this.seq = 0; this.status = { state: "loading" }; this.spawn(); }
    subscribe(fn) { this.listeners.add(fn); fn(this.status); return () => this.listeners.delete(fn); }
    setStatus(s) { this.status = s; this.listeners.forEach((f) => f(s)); }
    spawn() {
      this.setStatus({ state: "loading", stage: "Iniciando Python…" });
      this.ready = new Promise((res, rej) => { this._res = res; this._rej = rej; });
      this.ready.catch(() => {});
      try { this.worker = new Worker("/static/js/worker.js"); } catch (e) { this.setStatus({ state: "error", detail: e.message }); this._rej(e); return; }
      this.worker.onmessage = (e) => {
        const m = e.data;
        if (m.type === "status") {
          if (m.state === "ready") { this.setStatus({ state: "ready" }); this._res(); }
          else if (m.state === "error") { this.setStatus({ state: "error", detail: m.detail }); this._rej(new Error(m.detail)); }
          else this.setStatus({ state: "loading", stage: m.stage });
        } else if (m.type === "result") {
          const p = this.pending.get(m.id);
          if (p) { clearTimeout(p.timer); this.pending.delete(m.id); p.resolve(m.data); }
        }
      };
      this.worker.onerror = (e) => { this.setStatus({ state: "error", detail: e.message || "Error del worker" }); this._rej(new Error("worker")); };
    }
    restart() {
      for (const [, p] of this.pending) { clearTimeout(p.timer); p.resolve({ aborted: true }); }
      this.pending.clear();
      if (this.worker) this.worker.terminate();
      this.spawn();
    }
    async call(type, payload, ms) {
      try { await this.ready; } catch (e) { return { fatal: "No se pudo cargar el motor de Python. Revisa tu conexión y toca «Reintentar» arriba." }; }
      return new Promise((resolve) => {
        const id = ++this.seq;
        const timer = setTimeout(() => { this.pending.delete(id); this.restart(); resolve({ timeout: true }); }, ms);
        this.pending.set(id, { resolve, timer });
        this.worker.postMessage({ id, type, ...payload });
      });
    }
    run(code, inputs) { return this.call("run", { code, inputs }, 10000); }
    test(code, tests, inputs) { return this.call("test", { code, tests, inputs }, 15000); }
  }

  /* ───────── Consola ───────── */
  class ConsoleView {
    constructor(host, runner, title = "Consola") {
      this.runner = runner; this.busy = false; this.resolveInput = null;
      host.innerHTML = `
        <div class="console" data-kind="idle">
          <div class="con-bar"><span class="con-title">${icon("term")}${esc(title)}</span><span class="con-state" aria-live="polite">Listo</span><button class="btn-ghost" type="button" data-act="clear">Limpiar</button></div>
          <div class="con-body" role="log"><div class="con-empty">La salida de tu programa aparece aquí.</div></div>
          <form class="con-input" hidden><div class="row"><input type="text" enterkeyhint="send" autocapitalize="off" autocorrect="off" spellcheck="false" placeholder="Escribe tu respuesta" aria-label="Respuesta para input()"><button class="btn primary sm" type="submit">Enviar</button></div></form>
        </div>`;
      this.root = $(".console", host); this.body = $(".con-body", host); this.stateEl = $(".con-state", host);
      this.form = $(".con-input", host); this.input = $("input", host);
      $('[data-act="clear"]', host).onclick = () => { this.cancelInput(); this.clear(); };
      this.form.addEventListener("submit", (e) => {
        e.preventDefault();
        const v = this.input.value; this.input.value = ""; this.form.hidden = true;
        const r = this.resolveInput; this.resolveInput = null; r && r(v);
      });
      this.unsub = runner.subscribe((s) => { if (!this.busy) this.idleState(s); });
    }
    idleState(s = this.runner.status) {
      if (s.state === "loading") this.setState("Cargando Python…", "busy");
      else if (s.state === "error") this.setState("Motor sin conexión", "err");
      else this.setState("Listo", "idle");
    }
    setState(text, kind = "idle") { this.stateEl.textContent = text; this.root.dataset.kind = kind; }
    clear() { this.body.innerHTML = '<div class="con-empty">La salida de tu programa aparece aquí.</div>'; if (!this.busy) this.idleState(); }
    begin(text = "Ejecutando…") { this.busy = true; this.setState(text, "busy"); }
    end(text, kind) { this.busy = false; this.setState(text, kind); }
    render(res) {
      let h = "";
      if (res.fatal) h = `<div class="con-err"><pre>${esc(res.fatal)}</pre></div>`;
      else if (res.timeout) h = '<div class="con-err"><pre>Tiempo agotado: el programa tardó más de 10 segundos.</pre><p class="hint">Probablemente hay un bucle infinito. Revisa que la condición del while llegue a ser falsa.</p></div>';
      else {
        if (res.stdout) h += `<pre>${esc(res.stdout)}</pre>`;
        if (res.error) h += `<div class="con-err"><pre>${esc(res.error)}</pre>${res.hint ? `<p class="hint">${esc(res.hint)}</p>` : ""}</div>`;
        if (!res.stdout && !res.error && !res.need_input) h = '<div class="con-empty">El programa terminó sin imprimir nada. Usa print() para mostrar resultados.</div>';
      }
      this.body.innerHTML = h;
      this.body.scrollTop = this.body.scrollHeight;
    }
    askInput() {
      this.setState("Esperando tu respuesta", "busy");
      this.form.hidden = false;
      this.input.focus();
      return new Promise((res) => { this.resolveInput = res; });
    }
    cancelInput() { if (this.resolveInput) { const r = this.resolveInput; this.resolveInput = null; this.form.hidden = true; r(null); } }
  }

  /* Conecta editor + consola + botón Ejecutar/Detener. */
  function bindRun({ editor, con, btn, runner }) {
    let running = false, token = 0;
    const label = (on) => { btn.innerHTML = on ? `${icon("stop")}<span>Detener</span>` : `${icon("play")}<span>Ejecutar</span>`; btn.classList.toggle("danger", on); btn.classList.toggle("primary", !on); };
    async function go() {
      if (running) { token++; con.cancelInput(); runner.restart(); running = false; con.end("Detenido", "idle"); label(false); return; }
      running = true; const my = ++token; label(true); con.clear(); con.begin();
      const code = editor.getValue(), inputs = [];
      try {
        for (;;) {
          const res = await runner.run(code, inputs);
          if (my !== token || res.aborted) return;
          con.render(res);
          if (res.need_input) {
            const v = await con.askInput();
            if (my !== token || v === null) return;
            inputs.push(v); con.begin(); continue;
          }
          con.end(res.fatal || res.timeout ? "Error" : res.error ? "Terminó con error" : "Terminado", res.fatal || res.timeout || res.error ? "err" : "ok");
          return;
        }
      } finally { if (my === token) { running = false; label(false); } }
    }
    btn.addEventListener("click", go);
    label(false);
    return go;
  }

  /* ───────── Tema ───────── */
  function applyTheme(t) {
    const root = document.documentElement;
    if (t) root.dataset.theme = t; else delete root.dataset.theme;
    const dark = t ? t === "dark" : matchMedia("(prefers-color-scheme: dark)").matches;
    $("#theme").innerHTML = icon(dark ? "sun" : "moon");
    const bg = getComputedStyle(root).getPropertyValue("--bg").trim();
    const meta = $('meta[name="theme-color"]'); if (meta && bg) meta.content = bg;
  }
  const isDark = () => (Store.data.theme ? Store.data.theme === "dark" : matchMedia("(prefers-color-scheme: dark)").matches);

  function toast(msg) {
    const t = $("#toast"); t.textContent = msg; t.hidden = false;
    clearTimeout(toast.t); toast.t = setTimeout(() => { t.hidden = true; }, 2600);
  }

  /* ───────── Vistas ───────── */
  const view = $("#view");
  let runner = null, cleanup = [];

  function setHeader(inLesson) {
    const back = $("#back");
    back.hidden = !inLesson;
    back.innerHTML = icon("back");
  }

  function renderHome() {
    setHeader(false);
    document.title = "PyAprende · Python de cero a profesional";
    const total = Curriculum.lessons.length;
    const done = Curriculum.lessons.filter((x) => Store.isDone(x.lesson.id)).length;
    const pct = total ? Math.round((done / total) * 100) : 0;
    const next = nextPending();
    const C = 2 * Math.PI * 27;
    const ctaText = !total ? "" : done === 0 ? "Empezar la primera lección" : next ? "Continuar: " + esc(next.lesson.title) : "Repasar el temario";
    const ctaHref = next ? next.lesson.id : total ? Curriculum.lessons[0].lesson.id : "";

    const byNum = new Map(Curriculum.modules.map((m) => [m.number, m]));
    const nums = [...new Set([...Curriculum.roadmap.map((r) => r.number), ...byNum.keys()])].sort((a, b) => a - b);
    let openOne = false;
    const modules = nums.map((n) => {
      const m = byNum.get(n);
      if (!m) {
        const r = Curriculum.roadmap.find((x) => x.number === n);
        return `<div class="module soon"><div class="row"><span class="mnum">${n}</span><div><h3>${esc(r.title)}</h3><div class="sub">${esc(r.subtitle || "")}</div></div><span class="badge">Próximamente</span></div></div>`;
      }
      const dn = m.lessons.filter((l) => Store.isDone(l.id)).length;
      const hasNext = next && next.module.id === m.id;
      const open = hasNext || (!next && !openOne && n === nums[0]);
      if (open) openOne = true;
      const rows = m.lessons.map((l) => {
        const cls = Store.isDone(l.id) ? "done" : next && next.lesson.id === l.id ? "next" : "";
        return `<li><a class="${cls}" href="#/lesson/${l.id}"><span class="node">${icon("check")}</span><span class="lt">${esc(l.title)}</span><span class="lm">${l.minutes ? l.minutes + " min" : ""}</span></a></li>`;
      }).join("");
      return `<details class="module" ${open ? "open" : ""}><summary><span class="mnum">${n}</span><div><h3>${esc(m.title)}</h3><div class="sub">${esc(m.subtitle || "")}</div></div><span class="count">${dn}/${m.lessons.length}${icon("chevron")}</span></summary><ol class="trace">${rows}</ol></details>`;
    }).join("");

    const problems = Curriculum.problems.length ? `<div class="warnbox"><b>Hay módulos con problemas y no se cargaron:</b><ul>${Curriculum.problems.map((p) => `<li>${esc(p)}</li>`).join("")}</ul></div>` : "";

    view.innerHTML = `
      <section class="hero">
        <h1>Aprende Python escribiendo código real</h1>
        <p class="lede">Teoría breve, ejemplos que puedes editar y retos con pruebas automáticas. Todo se ejecuta en tu teléfono.</p>
        ${total ? `<div class="trace-card">
          <div class="ring"><svg viewBox="0 0 64 64"><circle class="bg" cx="32" cy="32" r="27"/><circle class="fg" cx="32" cy="32" r="27" stroke-dasharray="${C}" stroke-dashoffset="${C * (1 - pct / 100)}"/></svg><b>${pct}%</b></div>
          <div><div class="t1">${done} de ${total} lecciones</div><div class="t2">${done === total ? "Completaste todo lo disponible" : "Tu progreso se guarda en este dispositivo"}</div></div>
          <a class="btn" href="#/lesson/${ctaHref}">${ctaText}${icon("arrow")}</a></div>` : ""}
        ${problems}
      </section>
      <h2 class="sec-title">Temario</h2>
      ${modules || '<p class="boot">Aún no hay módulos en static/curriculum/.</p>'}
      <p class="foot">Python corre en tu navegador con Pyodide.<br><button type="button" id="wipe">Borrar mi progreso</button></p>`;
    const wipe = $("#wipe");
    if (wipe) wipe.onclick = () => { if (confirm("¿Borrar todo tu progreso y tus borradores de código?")) { Store.reset(); renderHome(); toast("Progreso borrado"); } };
    $$(".codeblock code").forEach(() => {});
  }

  function renderLesson(id) {
    const entry = findLesson(id);
    if (!entry) { location.hash = "#/"; return; }
    const { module: m, lesson: l, index, prev, next } = entry;
    const ch = l.challenge;
    setHeader(true);
    document.title = l.title + " · PyAprende";
    const done = Store.isDone(l.id);

    view.innerHTML = `
      <section class="lh">
        <div class="where">Módulo ${m.number} · Lección ${index + 1} de ${m.lessons.length}</div>
        <h1>${esc(l.title)}</h1>
        ${l.goal ? `<p class="goal">${esc(l.goal)}</p>` : ""}
        <div class="chips">${l.minutes ? `<span class="chip">${icon("clock")}${l.minutes} min</span>` : ""}<span class="chip ok" id="donechip" ${done ? "" : "hidden"}>${icon("check")}Completada</span></div>
      </section>
      <div class="seg" role="tablist"><button role="tab" id="tab-t" aria-selected="true">Teoría</button><button role="tab" id="tab-p" aria-selected="false">Reto</button></div>

      <div id="panel-t">
        <article class="prose">${l.theory}</article>
        <div class="card">
          <h2>Pruébalo tú</h2>
          <p class="note">${esc((l.example && l.example.note) || "Cambia el código y pulsa Ejecutar para ver qué pasa.")}</p>
          <div id="ex-ed"></div>
          <div class="actions"><button class="btn primary run" id="ex-run" type="button"></button></div>
          <div id="ex-con"></div>
        </div>
        <button class="btn primary block" id="to-p" type="button">Ir al reto${icon("arrow")}</button>
      </div>

      <div id="panel-p" hidden>
        <div class="card">
          <h2>Tu reto</h2>
          <div class="prose">${ch.prompt}</div>
          ${ch.requirements && ch.requirements.length ? `<ul class="reqs">${ch.requirements.map((r) => `<li>${r}</li>`).join("")}</ul>` : ""}
        </div>
        <div id="ch-ed"></div>
        <div class="actions">
          <button class="btn run" id="ch-run" type="button"></button>
          <button class="btn primary" id="ch-eval" type="button">${icon("check")}<span>Evaluar solución</span></button>
        </div>
        <div id="ch-con"></div>
        <div id="results" style="margin-top:16px"></div>
        <div class="card" style="margin-top:16px">
          <h2>¿Atascado?</h2>
          <p class="note">Las pistas van de menos a más. Intenta primero por tu cuenta.</p>
          <div id="hints"></div>
          <div id="solbox"></div>
          <div class="actions"><button class="btn sm" id="hint-btn" type="button">${icon("bulb")}<span></span></button><button class="btn sm" id="reset-btn" type="button">${icon("reset")}<span>Restablecer código</span></button></div>
        </div>
        <div class="nav2">
          ${prev ? `<a class="btn" href="#/lesson/${prev.lesson.id}">${icon("back")}Anterior</a>` : ""}
          ${next ? `<a class="btn" href="#/lesson/${next.lesson.id}">Siguiente${icon("arrow")}</a>` : ""}
        </div>
      </div>`;

    // Resaltar bloques de código de la teoría
    $$(".codeblock code", view).forEach((c) => { c.innerHTML = highlight(c.textContent); });

    // Pestañas
    const tabs = { t: $("#tab-t"), p: $("#tab-p") }, panels = { t: $("#panel-t"), p: $("#panel-p") };
    const show = (k) => { for (const x of ["t", "p"]) { tabs[x].setAttribute("aria-selected", x === k); panels[x].hidden = x !== k; } window.scrollTo({ top: 0 }); };
    tabs.t.onclick = () => show("t"); tabs.p.onclick = () => show("p"); $("#to-p").onclick = () => show("p");

    // Ejemplo editable
    const exEditor = new Editor($("#ex-ed"), { value: l.example.code, minLines: 4, label: "Ejemplo editable" });
    const exCon = new ConsoleView($("#ex-con"), runner);
    const exGo = bindRun({ editor: exEditor, con: exCon, btn: $("#ex-run"), runner });
    exEditor.onRun = exGo;

    // Reto
    const draft = Store.data.drafts[l.id];
    const chEditor = new Editor($("#ch-ed"), {
      value: typeof draft === "string" ? draft : ch.starter, minLines: 8, label: "Editor del reto",
      onChange: debounce((v) => { Store.data.drafts[l.id] = v; Store.save(); }, 400),
    });
    const chCon = new ConsoleView($("#ch-con"), runner);
    const chGo = bindRun({ editor: chEditor, con: chCon, btn: $("#ch-run"), runner });
    chEditor.onRun = chGo;
    cleanup.push(() => { exCon.cancelInput(); chCon.cancelInput(); exCon.unsub(); chCon.unsub(); });

    // Evaluación
    const evalBtn = $("#ch-eval"), resHost = $("#results");
    let evaluating = false;
    evalBtn.onclick = async () => {
      if (evaluating) return;
      evaluating = true; evalBtn.disabled = true;
      evalBtn.innerHTML = '<span class="spin"></span><span>Evaluando…</span>';
      resHost.innerHTML = "";
      Store.data.tries[l.id] = (Store.data.tries[l.id] || 0) + 1; Store.save();
      const res = await runner.test(chEditor.getValue(), ch.tests, ch.inputs || []);
      evaluating = false; evalBtn.disabled = false;
      evalBtn.innerHTML = `${icon("check")}<span>Evaluar solución</span>`;
      if (res.aborted) return;
      if (res.fatal || res.timeout) {
        resHost.innerHTML = `<div class="con-err" style="background:var(--bad-soft);color:var(--bad);border-radius:12px;padding:12px">${esc(res.fatal || "Tu programa tardó demasiado (¿bucle infinito?). Revisa la condición de tus bucles.")}</div>`;
        return;
      }
      const pct = res.total ? Math.round((res.passed / res.total) * 100) : 0;
      const all = res.total > 0 && res.passed === res.total;
      resHost.innerHTML = `
        <div class="card" style="margin:0">
          <div class="res-head"><span>${res.passed} de ${res.total} pruebas</span><div class="bar"><i style="width:${pct}%"></i></div></div>
          <ul class="tests">${res.results.map((r) => `<li class="${r.ok ? "ok" : "bad"}"><span class="nd">${icon(r.ok ? "check" : "x")}</span><div><div class="tt">${esc(r.desc)}</div>${r.ok ? "" : `<div class="tm">${esc(r.msg)}</div>`}</div></li>`).join("")}</ul>
          ${!all && res.hint ? `<p class="note" style="margin:10px 0 0">${esc(res.hint)}</p>` : ""}
        </div>
        ${all ? `<div class="success"><h3>¡Reto superado!</h3><p>${next ? "Pasa a la siguiente lección cuando quieras." : "Terminaste todo el contenido disponible por ahora."}</p>
          <a class="btn primary" href="${next ? "#/lesson/" + next.lesson.id : "#/"}">${next ? "Siguiente lección" : "Volver al temario"}${icon("arrow")}</a></div>` : ""}`;
      if (all) { Store.markDone(l.id); $("#donechip").hidden = false; }
      resHost.scrollIntoView({ behavior: "smooth", block: "nearest" });
    };

    // Pistas y solución
    const hintsHost = $("#hints"), solHost = $("#solbox"), hintBtn = $("#hint-btn");
    const drawHints = () => {
      const n = Math.min(Store.data.hints[l.id] || 0, ch.hints.length);
      hintsHost.innerHTML = ch.hints.slice(0, n).map((h, i) => `<div class="hintbox"><b>Pista ${i + 1}:</b> ${h}</div>`).join("");
      if (n < ch.hints.length) hintBtn.querySelector("span").textContent = `Mostrar pista ${n + 1} de ${ch.hints.length}`;
      else hintBtn.querySelector("span").textContent = Store.data.sol[l.id] ? "Solución visible" : "Ver la solución";
      hintBtn.disabled = n >= ch.hints.length && !!Store.data.sol[l.id];
      solHost.innerHTML = Store.data.sol[l.id] ? `<p class="note">Solución de referencia:</p>${window.PY.code(ch.solution)}<button class="btn sm" id="use-sol" type="button">Copiar al editor</button>` : "";
      const use = $("#use-sol"); if (use) use.onclick = () => { chEditor.setValue(ch.solution); toast("Solución copiada al editor"); };
      $$(".codeblock code", solHost).forEach((c) => { c.innerHTML = highlight(c.textContent); });
    };
    hintBtn.onclick = () => {
      const n = Store.data.hints[l.id] || 0;
      if (n < ch.hints.length) Store.data.hints[l.id] = n + 1;
      else if (confirm("¿Ver la solución? Funciona mejor si primero la intentas tú.")) Store.data.sol[l.id] = true;
      Store.save(); drawHints();
    };
    drawHints();
    $("#reset-btn").onclick = () => {
      if (chEditor.getValue() === ch.starter || confirm("¿Volver al código inicial? Se perderán tus cambios.")) { chEditor.setValue(ch.starter); delete Store.data.drafts[l.id]; Store.save(); }
    };
  }

  /* ───────── Router ───────── */
  function route() {
    cleanup.forEach((f) => f()); cleanup = [];
    const m = location.hash.match(/^#\/lesson\/([\w-]+)/);
    if (m) renderLesson(m[1]); else renderHome();
    window.scrollTo({ top: 0 });
  }

  /* ───────── Arranque ───────── */
  async function boot() {
    Store.load();
    applyTheme(Store.data.theme);
    matchMedia("(prefers-color-scheme: dark)").addEventListener("change", () => { if (!Store.data.theme) applyTheme(null); });
    $("#theme").onclick = () => { Store.data.theme = isDark() ? "light" : "dark"; Store.save(); applyTheme(Store.data.theme); };

    runner = new PyRunner();
    const pill = $("#pill");
    runner.subscribe((s) => {
      pill.dataset.state = s.state;
      $(".txt", pill).textContent = s.state === "ready" ? "Python listo" : s.state === "error" ? "Reintentar" : "Cargando Python…";
      pill.title = s.stage || s.detail || "";
    });
    pill.onclick = () => { if (runner.status.state === "error") runner.restart(); };

    try { await loadCurriculum(); }
    catch (e) {
      view.innerHTML = `<div class="card"><h2>No se pudo cargar el temario</h2><p class="note">${esc(e.message)}. Comprueba tu conexión.</p><button class="btn primary" id="retry" type="button">Reintentar</button></div>`;
      $("#retry").onclick = () => location.reload();
      return;
    }
    window.addEventListener("hashchange", route);
    route();
  }
  boot();
})();
