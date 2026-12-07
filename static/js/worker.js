/* Web Worker: carga Pyodide y ejecuta el código del alumno fuera del hilo principal,
   así la interfaz nunca se congela (y se puede abortar un bucle infinito). */
const PYODIDE_VERSION = "0.26.4";
const BASE = "https://cdn.jsdelivr.net/pyodide/v" + PYODIDE_VERSION + "/full/";
const post = (m) => self.postMessage(m);
let pyodide = null;

const boot = (async () => {
  try {
    post({ type: "status", state: "loading", stage: "Descargando el motor de Python (solo la primera vez)…" });
    importScripts(BASE + "pyodide.js");
    pyodide = await loadPyodide({ indexURL: BASE });
    post({ type: "status", state: "loading", stage: "Preparando el evaluador…" });
    const src = await (await fetch(new URL("../py/harness.py", self.location.href))).text();
    pyodide.runPython(src);
    post({ type: "status", state: "ready" });
  } catch (err) {
    post({ type: "status", state: "error", detail: String((err && err.message) || err) });
    throw err;
  }
})();
boot.catch(() => {});

self.onmessage = async (e) => {
  const { id, type, code, tests, inputs } = e.data;
  try {
    await boot;
    pyodide.globals.set("_code", code);
    pyodide.globals.set("_inputs", JSON.stringify(inputs || []));
    let json;
    if (type === "run") {
      json = pyodide.runPython("run_program(_code, _inputs)");
    } else {
      pyodide.globals.set("_tests", tests);
      json = pyodide.runPython("run_tests(_code, _tests, _inputs)");
    }
    post({ type: "result", id, data: JSON.parse(json) });
  } catch (err) {
    post({ type: "result", id, data: { fatal: String((err && err.message) || err) } });
  }
};
