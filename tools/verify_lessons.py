#!/usr/bin/env python3
"""Verifica el temario antes de desplegar.

Para cada lección comprueba que:
  1. la SOLUCIÓN pasa todas las pruebas,
  2. el código INICIAL (starter) NO las pasa todas (si no, el reto sería trivial),
  3. la solución se ejecuta con el motor de ejecución (run_program).

Uso:  python tools/verify_lessons.py        (requiere node y python3)
"""
import json
import subprocess
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(ROOT / "static" / "py"))
import harness  # noqa: E402


def main() -> int:
    raw = subprocess.run(["node", str(ROOT / "tools" / "dump_curriculum.js")], capture_output=True, text=True, check=True).stdout
    modules = json.loads(raw)
    failures = 0
    for m in modules:
        for lesson in m["lessons"]:
            ch = lesson["challenge"]
            inputs = json.dumps(ch.get("inputs", []))
            sol = json.loads(harness.run_tests(ch["solution"], ch["tests"], inputs))
            ini = json.loads(harness.run_tests(ch["starter"], ch["tests"], inputs))
            ok_sol = sol["total"] > 0 and sol["passed"] == sol["total"]
            ok_ini = ini["passed"] < ini["total"]
            status = "OK " if ok_sol and ok_ini else "ERR"
            print(f"[{status}] {lesson['id']:8} solución {sol['passed']}/{sol['total']}  inicial {ini['passed']}/{ini['total']}  · {lesson['title']}")
            if not ok_sol:
                failures += 1
                for r in sol["results"]:
                    if not r["ok"]:
                        print("      ✗", r["desc"], "→", r["msg"])
            if not ok_ini:
                failures += 1
                print("      ✗ el código inicial ya pasa todas las pruebas")
    print("\nTodo correcto." if not failures else f"\n{failures} problema(s).")
    return 1 if failures else 0


if __name__ == "__main__":
    sys.exit(main())
