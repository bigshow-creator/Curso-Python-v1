# PyAprende

Plataforma interactiva para aprender Python de cero a profesional. Python se ejecuta **en el navegador** (Pyodide, en un Web Worker); el servidor FastAPI solo sirve la app y el temario.

## Estructura

```
pyaprende/
├── main.py                  # FastAPI: sirve la app y /api/curriculum, /api/health
├── requirements.txt
├── Procfile                 # comando de arranque (Railway)
├── railway.json             # healthcheck + reinicio automático
├── .python-version
├── tools/
│   ├── verify_lessons.py    # comprueba que cada solución pase sus pruebas
│   └── dump_curriculum.js
└── static/
    ├── index.html  manifest.webmanifest
    ├── css/app.css
    ├── js/app.js            # motor: rutas, editor, consola, evaluador, progreso
    ├── js/worker.js         # carga Pyodide y ejecuta el código del alumno
    ├── py/harness.py        # ejecución segura + unittest + errores en español
    ├── img/                 # íconos
    └── curriculum/
        ├── roadmap.json     # títulos de los 8 módulos
        ├── module_01.js     # Módulo 1 (5 lecciones)
        └── module_02.js     # Módulo 2 (5 lecciones)
```

## Probar en local (opcional)

```bash
python -m venv .venv && source .venv/bin/activate
pip install -r requirements.txt
uvicorn main:app --reload
```
Abre http://localhost:8000. Para validar el temario: `python tools/verify_lessons.py`.

## Subir a GitHub

**Desde un computador**
```bash
cd pyaprende
git init
git add .
git commit -m "PyAprende: primera versión"
git branch -M main
git remote add origin https://github.com/TU_USUARIO/pyaprende.git
git push -u origin main
```
(Crea antes el repositorio vacío en github.com → New repository.)

**Solo con iPhone:** crea el repositorio en github.com desde Safari; luego, en el repositorio, *Add file → Create new file*, escribe la ruta completa en el nombre (por ejemplo `static/css/app.css`; las barras crean las carpetas) y pega el contenido. Repite con cada archivo. Alternativa: usa github.dev o un Codespace desde el navegador.

## Desplegar en Railway

1. En railway.com: **New Project → Deploy from GitHub repo** y elige `pyaprende`.
2. Railway detecta Python y usa `requirements.txt`; el arranque sale de `railway.json` / `Procfile`.
3. Entra en el servicio → **Settings → Networking → Generate Domain**.
4. Abre la URL. El healthcheck es `/api/health`.
5. En el iPhone: Safari → Compartir → **Añadir a pantalla de inicio**. Se abre como app.

No necesita variables de entorno (Railway define `PORT` solo).

## Añadir los Módulos 3 al 8 (sin tocar la app)

1. Copia el archivo como `static/curriculum/module_03.js` (… `module_08.js`).
2. Sube el cambio a GitHub; Railway redespliega.

El servidor descubre los archivos `module_XX.js` y la app los carga y valida solos. Si un módulo tiene un campo faltante, la pantalla de inicio lo indica. Antes de subir, ejecuta `python tools/verify_lessons.py`.

### Formato de un módulo

```js
(() => {
  const { raw: r, code, c } = PY;   // r`...` conserva \n; code() bloque; c() código en línea
  registerModule({
    id: "m3", number: 3, title: "...", subtitle: "...",
    lessons: [{
      id: "m3-l1", title: "...", minutes: 10, goal: "...",
      theory: `<p>HTML...</p>${code(r`print("hola")`)}`,   // clases: callout analogy|tip|warn, table
      example: { note: "...", code: r`print("editable")` },
      challenge: {
        prompt: `<p>Enunciado</p>`, requirements: ["..."],
        starter: "# código inicial\n",
        hints: ["pista 1", "pista 2", "pista 3"],
        inputs: [],                 // opcional: entradas para la variable `output`
        tests: r`class Pruebas(unittest.TestCase): ...`,
        solution: r`...`,
      },
    }],
  });
})();
```

### Escribir pruebas

Son `unittest` normales. Disponibles: `student` (variables y funciones del alumno), `output` (lo que imprimió), `source`, `run_with(*entradas)` (re-ejecuta con esas entradas y devuelve lo impreso), `lines(texto)`, `uses("For","While","If")`, `count_nodes("If")`, `count_calls("input")`, `ast`. La primera línea del docstring es el texto que ve el alumno; el mensaje del `assert` es la pista de error.

Aviso: dentro de plantillas JS, `${` inicia una sustitución. Para escribir `f"${x}"` en Python usa `${D}{x}` con `const D = "$"`.
