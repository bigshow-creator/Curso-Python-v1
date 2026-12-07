// Carga los módulos de static/curriculum y los imprime como JSON (lo usa verify_lessons.py).
const fs = require("fs");
const path = require("path");
const vm = require("vm");

const dir = path.join(__dirname, "..", "static", "curriculum");
const modules = [];
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const sandbox = {
  PY: { raw: String.raw, esc, code: (s) => `<pre>${esc(s)}</pre>`, c: (s) => `<code>${esc(s)}</code>` },
  registerModule: (m) => modules.push(m),
  console,
};
vm.createContext(sandbox);
for (const f of fs.readdirSync(dir).filter((n) => /^module_\d+\.js$/.test(n)).sort()) {
  vm.runInContext(fs.readFileSync(path.join(dir, f), "utf8"), sandbox, { filename: f });
}
process.stdout.write(JSON.stringify(modules));
