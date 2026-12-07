"""Motor de ejecución y evaluación de PyAprende.

Corre dentro de Pyodide (en un Web Worker) y también en CPython normal,
lo que permite verificar las lecciones con tools/verify_lessons.py.

API pública (devuelven JSON como texto):
    run_program(code, inputs_json)            -> botón "Ejecutar"
    run_tests(code, tests, inputs_json)       -> botón "Evaluar solución"

Dentro de las pruebas (unittest) están disponibles:
    student        espacio de nombres con las variables/funciones del alumno
    output         texto impreso por el programa (con inputs_json como entradas)
    source         código fuente del alumno
    run_with(*xs)  ejecuta de nuevo el programa con esas entradas -> texto impreso
    lines(texto)   lista de líneas sin espacios sobrantes ni líneas vacías
    uses(*tipos)   True si el código contiene nodos AST como "For", "While", "If"
    count_nodes(t) cuántos nodos AST de ese tipo hay
    count_calls(n) cuántas llamadas a la función n(...) hay
    ast, unittest
"""
import ast
import builtins
import contextlib
import io
import json
import linecache
import types
import unittest

FILENAME = "<tu_codigo>"
MAX_OUTPUT = 200_000

unittest.TestCase.longMessage = False


class NeedInput(BaseException):
    """Se lanza cuando el programa pide input() y no hay más datos (modo interactivo)."""

    def __init__(self, prompt=""):
        super().__init__(prompt)
        self.prompt = prompt


class OutputLimit(Exception):
    pass


class _LimitedIO(io.StringIO):
    def write(self, s):
        if self.tell() + len(s) > MAX_OUTPUT:
            raise OutputLimit("Tu programa imprimió demasiado texto (¿bucle infinito con print?).")
        return super().write(s)


_HINTS = {
    "NameError": "Usaste un nombre que Python no conoce. Revisa que esté escrito igual (mayúsculas incluidas) y que lo hayas creado antes de usarlo.",
    "SyntaxError": "Python no entiende cómo está escrita esa línea. Revisa paréntesis, comillas y los dos puntos (:) al final de if, elif, else, for y while.",
    "IndentationError": "La sangría (los espacios al inicio de la línea) no es correcta. El código dentro de if, for o while va con 4 espacios.",
    "TabError": "Mezclaste tabuladores y espacios. Usa solo espacios (4 por nivel).",
    "TypeError": "Mezclaste tipos incompatibles (por ejemplo, texto con número). Convierte con int(), float() o str().",
    "ValueError": "El valor no tiene el formato esperado, por ejemplo int('hola'). Revisa lo que escribes en input().",
    "ZeroDivisionError": "No se puede dividir entre cero.",
    "IndexError": "Pediste una posición que no existe en la lista o el texto.",
    "KeyError": "Pediste una clave que no existe en el diccionario.",
    "AttributeError": "Ese objeto no tiene el método o atributo que usaste. Revisa el nombre.",
    "EOFError": "Tu programa pidió más datos con input() de los que se esperaban.",
    "OutputLimit": "Revisa que tu bucle termine: la condición del while debe cambiar en algún momento.",
}


def _format_error(exc, code):
    """Devuelve (texto del error, pista en español)."""
    if isinstance(exc, SyntaxError):
        text = "".join(traceback_format_only(exc)).rstrip()
    else:
        import traceback

        frames = [f for f in traceback.extract_tb(exc.__traceback__) if f.filename == FILENAME]
        text = ""
        if frames:
            text = "Traceback (most recent call last):\n" + "".join(traceback.format_list(frames))
        text += "".join(traceback_format_only(exc)).rstrip()
    return text, _HINTS.get(type(exc).__name__)


def traceback_format_only(exc):
    import traceback

    return traceback.format_exception_only(type(exc), exc)


def _execute(code, inputs, echo, interactive):
    """Ejecuta `code`. Devuelve (resultado, namespace)."""
    out = _LimitedIO()
    state = {"i": 0}

    def fake_input(prompt=""):
        prompt = "" if prompt is None else str(prompt)
        if echo:
            out.write(prompt)
        i = state["i"]
        if i < len(inputs):
            state["i"] = i + 1
            value = str(inputs[i])
            if echo:
                out.write(value + "\n")
            return value
        if interactive:
            raise NeedInput(prompt)
        raise EOFError("Tu programa pidió más datos con input() de los que se esperaban.")

    ns = {"__name__": "__main__"}
    res = {"stdout": "", "error": None, "hint": None, "need_input": False, "prompt": ""}
    linecache.cache[FILENAME] = (len(code), None, code.splitlines(True), FILENAME)
    real_input = builtins.input
    builtins.input = fake_input
    try:
        with contextlib.redirect_stdout(out), contextlib.redirect_stderr(out):
            try:
                exec(compile(code, FILENAME, "exec"), ns)
            except NeedInput as ni:
                res["need_input"] = True
                res["prompt"] = ni.prompt
            except SystemExit:
                pass
            except Exception as exc:  # noqa: BLE001
                res["eof"] = isinstance(exc, EOFError)
                res["error"], res["hint"] = _format_error(exc, code)
    finally:
        builtins.input = real_input
    res["stdout"] = out.getvalue()
    return res, ns


def run_program(code, inputs_json="[]"):
    inputs = json.loads(inputs_json)
    res, _ = _execute(code, inputs, echo=True, interactive=True)
    return json.dumps(res)


class _Result(unittest.TestResult):
    def __init__(self):
        super().__init__()
        self.rows = []

    @staticmethod
    def _desc(test):
        return test.shortDescription() or test._testMethodName

    def addSuccess(self, test):
        super().addSuccess(test)
        self.rows.append({"desc": self._desc(test), "ok": True, "msg": ""})

    def addFailure(self, test, err):
        super().addFailure(test, err)
        self.rows.append({"desc": self._desc(test), "ok": False, "msg": str(err[1])[:500]})

    def addError(self, test, err):
        super().addError(test, err)
        self.rows.append(
            {"desc": self._desc(test), "ok": False, "msg": ("%s: %s" % (err[0].__name__, err[1]))[:500]}
        )


def run_tests(code, tests_code, inputs_json="[]"):
    inputs = json.loads(inputs_json)
    res, ns = _execute(code, inputs, echo=False, interactive=False)
    payload = {"stdout": res["stdout"], "hint": res["hint"], "results": [], "passed": 0, "total": 0}

    # Sin entradas de ejemplo, un input() agota los datos: es normal, las pruebas usan run_with().
    if res["error"] and not res.get("eof"):
        payload["results"] = [
            {"desc": "Tu programa se ejecuta sin errores", "ok": False, "msg": res["error"]}
        ]
        payload["total"] = 1
        return json.dumps(payload)

    def run_with(*entradas):
        r, _ = _execute(code, [str(x) for x in entradas], echo=False, interactive=False)
        if r["error"]:
            raise AssertionError("Con las entradas %r tu programa falló:\n%s" % (entradas, r["error"]))
        return r["stdout"]

    def lines(text):
        return [ln.strip() for ln in text.strip().splitlines() if ln.strip()]

    def uses(*kinds):
        return any(type(n).__name__ in kinds for n in ast.walk(ast.parse(code)))

    def count_nodes(kind):
        return sum(1 for n in ast.walk(ast.parse(code)) if type(n).__name__ == kind)

    def count_calls(name):
        return sum(
            1
            for n in ast.walk(ast.parse(code))
            if isinstance(n, ast.Call) and getattr(n.func, "id", None) == name
        )

    g = {
        "__name__": "tests",
        "unittest": unittest,
        "ast": ast,
        "student": types.SimpleNamespace(**{k: v for k, v in ns.items() if not k.startswith("__")}),
        "output": res["stdout"],
        "source": code,
        "run_with": run_with,
        "lines": lines,
        "uses": uses,
        "count_nodes": count_nodes,
        "count_calls": count_calls,
    }
    try:
        exec(compile(tests_code, "<pruebas>", "exec"), g)
        suite = unittest.TestSuite()
        loader = unittest.TestLoader()
        for value in list(g.values()):
            if (
                isinstance(value, type)
                and issubclass(value, unittest.TestCase)
                and value is not unittest.TestCase
                and value.__module__ == "tests"
            ):
                suite.addTests(loader.loadTestsFromTestCase(value))
        result = _Result()
        suite.run(result)
    except Exception as exc:  # noqa: BLE001
        payload["results"] = [
            {"desc": "Las pruebas de esta lección", "ok": False, "msg": "Error interno de las pruebas: %s: %s" % (type(exc).__name__, exc)}
        ]
        payload["total"] = 1
        return json.dumps(payload)

    payload["results"] = result.rows
    payload["total"] = len(result.rows)
    payload["passed"] = sum(1 for r in result.rows if r["ok"])
    return json.dumps(payload)
