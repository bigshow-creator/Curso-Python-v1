"""PyAprende · servidor FastAPI.

Sirve la app web (carpeta static/) y la API del temario.

Arquitectura del temario (plug-and-play):
  static/curriculum/module_XX.js   -> un archivo por módulo (se autodescubren)
  static/curriculum/roadmap.json   -> títulos de los 8 módulos (para "Próximamente")

Para añadir el Módulo 3 basta con copiar `module_03.js` a static/curriculum/.
No hay que tocar main.py ni el código de la app.
"""
from __future__ import annotations

import json
import re
from pathlib import Path

from fastapi import FastAPI, Request
from fastapi.middleware.gzip import GZipMiddleware
from fastapi.responses import FileResponse, JSONResponse
from fastapi.staticfiles import StaticFiles

BASE_DIR = Path(__file__).resolve().parent
STATIC_DIR = BASE_DIR / "static"
CURRICULUM_DIR = STATIC_DIR / "curriculum"
MODULE_RE = re.compile(r"^module_(\d{1,2})\.js$")

app = FastAPI(
    title="PyAprende",
    version="1.0.0",
    description="Plataforma interactiva para aprender Python de cero a profesional.",
    docs_url="/api/docs",
    redoc_url=None,
)
app.add_middleware(GZipMiddleware, minimum_size=800)


@app.middleware("http")
async def headers(request: Request, call_next):
    response = await call_next(request)
    response.headers.setdefault("X-Content-Type-Options", "nosniff")
    response.headers.setdefault("Referrer-Policy", "strict-origin-when-cross-origin")
    # Revalidar siempre (ETag): los cambios en el temario se ven al recargar.
    if request.url.path.startswith(("/static", "/api")) or request.url.path == "/":
        response.headers["Cache-Control"] = "no-cache"
    return response


def discover_modules() -> list[dict]:
    """Busca static/curriculum/module_XX.js y los devuelve ordenados."""
    modules = []
    if CURRICULUM_DIR.is_dir():
        for path in CURRICULUM_DIR.iterdir():
            match = MODULE_RE.match(path.name)
            if match:
                modules.append(
                    {
                        "number": int(match.group(1)),
                        "file": path.name,
                        "url": f"/static/curriculum/{path.name}?v={int(path.stat().st_mtime)}",
                    }
                )
    return sorted(modules, key=lambda m: m["number"])


def load_roadmap() -> list[dict]:
    path = CURRICULUM_DIR / "roadmap.json"
    try:
        return json.loads(path.read_text(encoding="utf-8"))
    except (OSError, ValueError):
        return []


@app.get("/api/health")
def health() -> dict:
    """Usado por Railway como healthcheck."""
    return {"status": "ok"}


@app.get("/api/curriculum")
def curriculum() -> JSONResponse:
    return JSONResponse({"modules": discover_modules(), "roadmap": load_roadmap()})


@app.get("/", include_in_schema=False)
def index() -> FileResponse:
    return FileResponse(STATIC_DIR / "index.html")


@app.get("/manifest.webmanifest", include_in_schema=False)
def manifest() -> FileResponse:
    return FileResponse(STATIC_DIR / "manifest.webmanifest", media_type="application/manifest+json")


@app.get("/apple-touch-icon.png", include_in_schema=False)
def apple_icon() -> FileResponse:
    return FileResponse(STATIC_DIR / "img" / "apple-touch-icon.png")


@app.get("/favicon.svg", include_in_schema=False)
def favicon() -> FileResponse:
    return FileResponse(STATIC_DIR / "img" / "icon.svg", media_type="image/svg+xml")


app.mount("/static", StaticFiles(directory=STATIC_DIR), name="static")
