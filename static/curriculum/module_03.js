/* Módulo 3 · Estructuras de datos */
(() => {
  const { raw: r, code, c } = PY;

  registerModule({
    id: "m3",
    number: 3,
    title: "Estructuras de datos",
    subtitle: "Listas, tuplas, diccionarios, sets y comprensiones",
    lessons: [
      /* ───────────────────────── 3.1 ───────────────────────── */
      {
        id: "m3-l1",
        title: "Listas: colecciones ordenadas",
        minutes: 10,
        goal: "Guardar varios datos juntos, consultarlos y modificarlos.",
        theory: `
<p>Hasta ahora cada variable guardaba un solo dato. Pero ¿cómo guardas las notas de 30 alumnos? ¿30 variables? Para eso existe la <b>lista</b>: una variable que contiene muchos valores en orden.</p>
${code(r`frutas = ["manzana", "pera", "uva"]
notas = [7.5, 9, 6.8]
mezcla = [1, "dos", 3.0, True]`)}
<div class="callout analogy"><b>Analogía</b><p>Una lista es un tren. Cada vagón guarda un valor y tiene un número de asiento, pero la numeración <b>empieza en 0</b>: el primer vagón es el 0, el segundo el 1, y así. El último se puede pedir con ${c("-1")}.</p></div>

<h2>Consultar elementos</h2>
${code(r`frutas = ["manzana", "pera", "uva"]
print(frutas[0])     # manzana  (primero)
print(frutas[2])     # uva
print(frutas[-1])    # uva      (último)
print(frutas[0:2])   # ['manzana', 'pera']  (del 0 al 2, sin incluir el 2)
print(len(frutas))   # 3        (cuántos elementos hay)
print("pera" in frutas)   # True`)}

<h2>Modificar una lista</h2>
<table>
  <tr><th>Método</th><th>Hace</th></tr>
  <tr><td>${c("lista.append(x)")}</td><td>Añade x al final</td></tr>
  <tr><td>${c("lista.insert(i, x)")}</td><td>Inserta x en la posición i</td></tr>
  <tr><td>${c("lista.remove(x)")}</td><td>Quita la primera aparición de x</td></tr>
  <tr><td>${c("lista.pop()")}</td><td>Quita y devuelve el último</td></tr>
  <tr><td>${c("lista.sort()")}</td><td>Ordena la lista</td></tr>
</table>
<p>Las listas son <b>mutables</b>: puedes cambiarlas en su sitio, incluso un solo elemento: ${c('frutas[1] = "kiwi"')}.</p>
<div class="callout warn"><b>Error clásico</b><p>Pedir una posición que no existe (${c("frutas[10]")} con 3 elementos) lanza un <i>IndexError</i>. El último índice válido es siempre ${c("len(lista) - 1")}.</p></div>
<div class="callout tip"><b>Consejo</b><p>${c("for fruta in frutas:")} recorre la lista elemento a elemento, igual que recorrías un ${c("range()")}.</p></div>`,
        example: {
          note: "Añade, quita y reordena elementos. Prueba a pedir frutas[10] para ver el IndexError.",
          code: r`frutas = ["manzana", "pera", "uva"]
frutas.append("mango")
frutas.insert(0, "fresa")
print(frutas)
frutas.remove("pera")
print(frutas, "tiene", len(frutas), "elementos")
frutas.sort()
print(frutas)
for fruta in frutas:
    print("Me gusta la", fruta)
`,
        },
        challenge: {
          prompt: `<p>Parte de la lista <code>frutas</code> y déjala exactamente como <code>['manzana', 'uva', 'mango']</code>:</p>
<ol><li>Añade <code>"mango"</code> al final.</li><li>Elimina <code>"pera"</code>.</li><li>Guarda el último elemento en la variable <code>ultimo</code>.</li><li>Imprime la lista.</li></ol>`,
          requirements: ["Usa los métodos append() y remove() (no vuelvas a escribir la lista a mano).", "Obtén ultimo con un índice, no escribiendo el texto."],
          starter: `frutas = ["manzana", "pera", "uva"]

# 1) Añade "mango" al final
# 2) Elimina "pera"
# 3) Guarda el último elemento en ultimo
# 4) Imprime la lista
`,
          hints: [
            "Los métodos se escriben con un punto: <code>frutas.append(...)</code> y <code>frutas.remove(...)</code>.",
            "El último elemento se pide con el índice <code>-1</code>: <code>ultimo = frutas[-1]</code>.",
            "Orden: <code>frutas.append(\"mango\")</code>, <code>frutas.remove(\"pera\")</code>, <code>ultimo = frutas[-1]</code> y <code>print(frutas)</code>.",
          ],
          tests: r`
def metodos():
    return {n.func.attr for n in ast.walk(ast.parse(source)) if isinstance(n, ast.Call) and isinstance(n.func, ast.Attribute)}

class Pruebas(unittest.TestCase):
    def test_1_lista(self):
        """frutas queda como ['manzana', 'uva', 'mango']"""
        self.assertEqual(student.frutas, ["manzana", "uva", "mango"], "frutas vale %r y debe valer ['manzana', 'uva', 'mango']." % (student.frutas,))

    def test_2_ultimo(self):
        """ultimo es «mango»"""
        self.assertEqual(getattr(student, "ultimo", None), "mango", "Guarda en ultimo el último elemento de la lista.")

    def test_3_imprime(self):
        """Imprimes la lista"""
        self.assertEqual(lines(output), ["['manzana', 'uva', 'mango']"], "Debes imprimir la lista con print(frutas).")

    def test_4_metodos(self):
        """Usas append() y remove()"""
        self.assertTrue({"append", "remove"} <= metodos(), "Usa frutas.append(...) y frutas.remove(...).")

    def test_5_indice(self):
        """Obtienes ultimo con un índice"""
        self.assertTrue(uses("Subscript"), "Usa un índice como frutas[-1] para obtener ultimo.")
`,
          solution: r`frutas = ["manzana", "pera", "uva"]

frutas.append("mango")
frutas.remove("pera")
ultimo = frutas[-1]
print(frutas)
`,
        },
      },

      /* ───────────────────────── 3.2 ───────────────────────── */
      {
        id: "m3-l2",
        title: "Tuplas y desempaquetado",
        minutes: 8,
        goal: "Agrupar datos que no deben cambiar y repartirlos en variables.",
        theory: `
<p>Una <b>tupla</b> se parece a una lista, pero es <b>inmutable</b>: una vez creada no se puede cambiar. Se escribe con paréntesis.</p>
${code(r`punto = (3, 7)
colores = ("rojo", "verde", "azul")
print(punto[0])      # 3
punto[0] = 9         # TypeError: no se puede modificar`)}
<div class="callout analogy"><b>Analogía</b><p>Una lista es una pizarra: borras y reescribes. Una tupla es una ficha grabada en piedra: sirve para datos que deben quedarse fijos, como unas coordenadas (latitud, longitud) o una fecha (día, mes, año).</p></div>

<h2>Desempaquetado</h2>
<p>Puedes repartir los valores de una tupla (o lista) en varias variables de un golpe:</p>
${code(r`punto = (3, 7)
x, y = punto
print(x, y)          # 3 7`)}
<p>Y de aquí sale un truco muy elegante de Python: <b>intercambiar dos variables</b> sin variable auxiliar.</p>
${code(r`a = 1
b = 2
a, b = b, a
print(a, b)          # 2 1`)}

<h2>Leer varios números de una línea</h2>
<p>${c('"3 7".split()')} corta el texto en trozos y devuelve ${c("['3', '7']")}. Con ${c("map(int, ...)")} conviertes cada trozo a número:</p>
${code(r`a, b = map(int, input("Dos números: ").split())
print(a + b)`)}
<div class="callout tip"><b>Consejo</b><p>Una función que devuelve varios valores en realidad devuelve una tupla. Lo verás en el módulo de funciones.</p></div>`,
        example: {
          note: "Escribe dos números separados por un espacio. Cambia el programa para que también muestre su producto.",
          code: r`a, b = map(int, input("Dos números: ").split())
print("Antes:", a, b)
a, b = b, a
print("Después:", a, b)
`,
        },
        challenge: {
          prompt: `<p>Lee <b>dos enteros en una sola línea</b> separados por un espacio. Imprime:</p>
<ol><li>Primero los números <b>intercambiados</b> (en una línea, separados por espacio).</li><li>Después su suma.</li></ol>
<p>Para la entrada <code>3 7</code>:</p>
${code(r`7 3
10`)}`,
          requirements: ["Lee con split() y map(int, ...).", "Intercambia con a, b = b, a (sin variable auxiliar)."],
          starter: `# Lee dos enteros en una línea

# Intercámbialos

# Imprime los intercambiados y luego la suma
`,
          hints: [
            "Para leer: <code>a, b = map(int, input().split())</code>.",
            "Para intercambiar en una línea: <code>a, b = b, a</code>.",
            "Después imprime <code>print(a, b)</code> y <code>print(a + b)</code>. La suma no cambia con el intercambio.",
          ],
          tests: r`
class Pruebas(unittest.TestCase):
    def test_1_ejemplo(self):
        """3 7 → «7 3» y 10"""
        self.assertEqual(lines(run_with("3 7")), ["7 3", "10"], "Con 3 7 debe imprimir: 7 3 y luego 10.")

    def test_2_negativos(self):
        """-1 5 → «5 -1» y 4"""
        self.assertEqual(lines(run_with("-1 5")), ["5 -1", "4"], "Con -1 5 debe imprimir: 5 -1 y luego 4.")

    def test_3_iguales(self):
        """9 9 → «9 9» y 18"""
        self.assertEqual(lines(run_with("9 9")), ["9 9", "18"], "Con 9 9 debe imprimir: 9 9 y luego 18.")

    def test_4_swap(self):
        """Intercambias con a, b = b, a"""
        swap = any(isinstance(n, ast.Assign) and isinstance(n.value, ast.Tuple) for n in ast.walk(ast.parse(source)))
        self.assertTrue(swap, "Intercambia con una asignación de tuplas: a, b = b, a.")
`,
          solution: r`a, b = map(int, input("Dos números: ").split())

a, b = b, a

print(a, b)
print(a + b)
`,
        },
      },

      /* ───────────────────────── 3.3 ───────────────────────── */
      {
        id: "m3-l3",
        title: "Diccionarios: clave y valor",
        minutes: 12,
        goal: "Asociar nombres con datos y contar cosas con rapidez.",
        theory: `
<p>En una lista buscas por posición (el elemento 3). Pero a veces quieres buscar por <b>nombre</b>: el teléfono de «Ana», el precio de «café». Eso es un <b>diccionario</b>: pares de <b>clave → valor</b>.</p>
${code(r`precios = {"café": 2.5, "té": 1.8, "pan": 0.9}
print(precios["té"])        # 1.8
precios["agua"] = 1.0       # añadir un par nuevo
precios["pan"] = 1.1        # cambiar un valor
del precios["café"]         # borrar un par`)}
<div class="callout analogy"><b>Analogía</b><p>Un diccionario de papel: buscas la <b>palabra</b> (la clave) y encuentras su <b>definición</b> (el valor). No importa en qué página esté: vas directo.</p></div>

<h2>Consultar con seguridad</h2>
<p>Pedir una clave que no existe lanza <i>KeyError</i>. Con ${c(".get()")} puedes dar un valor por defecto:</p>
${code(r`print(precios.get("sushi", 0))   # 0, no falla
print("pan" in precios)         # True (busca en las claves)`)}

<h2>Recorrer un diccionario</h2>
${code(r`for producto, precio in precios.items():
    print(producto, "cuesta", precio)`)}
<p>${c(".keys()")} da las claves, ${c(".values()")} los valores y ${c(".items()")} los pares. Para recorrerlo en orden alfabético usa ${c("sorted(precios)")}.</p>

<h2>El patrón contador</h2>
<p>Uno de los usos más útiles: contar cuántas veces aparece cada cosa.</p>
${code(r`conteo = {}
for letra in "banana":
    conteo[letra] = conteo.get(letra, 0) + 1
print(conteo)   # {'b': 1, 'a': 3, 'n': 2}`)}
<p>Para cada letra: «lo que ya había (o 0 si es nueva) más uno».</p>
<div class="callout warn"><b>Ojo</b><p>Las claves deben ser inmutables (textos, números, tuplas) y únicas: si repites una clave, la última pisa a la anterior.</p></div>`,
        example: {
          note: "Cambia la palabra y mira cómo cuenta. Luego añade un precio nuevo al diccionario.",
          code: r`precios = {"café": 2.5, "té": 1.8}
precios["pan"] = 0.9
for producto, precio in precios.items():
    print(producto, "cuesta", precio)

conteo = {}
for letra in "banana":
    conteo[letra] = conteo.get(letra, 0) + 1
print(conteo)
`,
        },
        challenge: {
          prompt: `<p>Lee una línea de texto y cuenta cuántas veces aparece cada palabra, <b>sin distinguir mayúsculas</b>. Imprime una línea por palabra, en <b>orden alfabético</b>, con el formato <code>palabra: veces</code>.</p>
<p>Para <code>hola mundo hola</code>:</p>
${code(r`hola: 2
mundo: 1`)}`,
          requirements: ["Usa un diccionario como contador.", "Pasa el texto a minúsculas con .lower() y sepáralo con .split().", "Recorre las claves con sorted()."],
          starter: `texto = input("Texto: ")

# Cuenta las palabras en un diccionario

# Imprime "palabra: veces" en orden alfabético
`,
          hints: [
            "Empieza con <code>conteo = {}</code> y recorre <code>texto.lower().split()</code> con un <code>for</code>.",
            "Dentro del bucle: <code>conteo[palabra] = conteo.get(palabra, 0) + 1</code>.",
            "Para imprimir en orden: <code>for palabra in sorted(conteo):</code> y <code>print(f\"{palabra}: {conteo[palabra]}\")</code>.",
          ],
          tests: r`
class Pruebas(unittest.TestCase):
    def test_1_basico(self):
        """«hola mundo hola» → hola: 2, mundo: 1"""
        self.assertEqual(lines(run_with("hola mundo hola")), ["hola: 2", "mundo: 1"], "Con 'hola mundo hola' debe imprimir: hola: 2 y mundo: 1.")

    def test_2_mayusculas(self):
        """No distingue mayúsculas"""
        self.assertEqual(lines(run_with("Python python PYTHON es")), ["es: 1", "python: 3"], "Python, python y PYTHON son la misma palabra.")

    def test_3_orden(self):
        """Las palabras salen en orden alfabético"""
        self.assertEqual(lines(run_with("zorro abeja mono abeja")), ["abeja: 2", "mono: 1", "zorro: 1"], "Ordena con sorted().")

    def test_4_vacio(self):
        """Un texto vacío no imprime nada"""
        self.assertEqual(lines(run_with("")), [], "Con texto vacío no debe imprimir nada.")

    def test_5_dict(self):
        """Usas un diccionario"""
        self.assertTrue(uses("Dict") or count_calls("dict") > 0, "Usa un diccionario como contador.")
`,
          solution: r`texto = input("Texto: ")

conteo = {}
for palabra in texto.lower().split():
    conteo[palabra] = conteo.get(palabra, 0) + 1

for palabra in sorted(conteo):
    print(f"{palabra}: {conteo[palabra]}")
`,
        },
      },

      /* ───────────────────────── 3.4 ───────────────────────── */
      {
        id: "m3-l4",
        title: "Sets: conjuntos sin repetidos",
        minutes: 9,
        goal: "Eliminar duplicados y comparar grupos con operaciones de conjuntos.",
        theory: `
<p>Un <b>set</b> (conjunto) es una colección <b>sin elementos repetidos</b> y sin orden fijo. Se crea con llaves o con ${c("set()")}.</p>
${code(r`colores = {"rojo", "verde", "rojo", "azul"}
print(colores)                 # los repetidos desaparecen
numeros = set([1, 2, 2, 3, 3, 3])
print(numeros)                 # {1, 2, 3}
vacio = set()                  # ojo: {} es un diccionario vacío`)}
<div class="callout analogy"><b>Analogía</b><p>Una bolsa de canicas donde solo importa <b>qué colores hay</b>, no cuántas ni en qué orden. Meter otra canica roja no cambia nada si ya había una.</p></div>

<h2>Operaciones de conjuntos</h2>
<p>Dados ${c("a = {1, 2, 3}")} y ${c("b = {2, 3, 4}")}:</p>
<table>
  <tr><th>Operación</th><th>Resultado</th><th>Significa</th></tr>
  <tr><td>${c("a & b")}</td><td>{2, 3}</td><td>En ambos (intersección)</td></tr>
  <tr><td>${c("a | b")}</td><td>{1, 2, 3, 4}</td><td>En alguno (unión)</td></tr>
  <tr><td>${c("a - b")}</td><td>{1}</td><td>Solo en a (diferencia)</td></tr>
</table>
<p>También: ${c("s.add(x)")} añade, ${c("s.remove(x)")} quita y ${c("x in s")} comprueba pertenencia (muy rápido).</p>

<h2>Dos trucos útiles</h2>
<ul>
  <li><b>Quitar repetidos de una lista:</b> ${c("sorted(set(lista))")}.</li>
  <li><b>Imprimir elementos separados por espacio:</b> ${c("print(*lista)")}. El asterisco «reparte» la lista como si escribieras cada elemento por separado.</li>
</ul>
<div class="callout warn"><b>Sin orden</b><p>Los sets no tienen posiciones: ${c("s[0]")} falla. Para mostrarlos en orden, pásalos por ${c("sorted()")}, que devuelve una lista.</p></div>`,
        example: {
          note: "Escribe dos listas de números separados por espacios y observa las tres operaciones.",
          code: r`a = set(map(int, input("Primera lista: ").split()))
b = set(map(int, input("Segunda lista: ").split()))
print("En ambas:", sorted(a & b))
print("En alguna:", sorted(a | b))
print("Solo en la primera:", sorted(a - b))
`,
        },
        challenge: {
          prompt: `<p>Lee <b>dos líneas</b> de enteros separados por espacios (llamémoslas A y B). Imprime tres líneas, con los números en orden ascendente y separados por un espacio:</p>
${code(r`Comunes: 2 3
Solo en A: 1
Todos: 1 2 3 4`)}
<p>(Ejemplo para A = <code>1 2 3</code> y B = <code>2 3 4</code>.) Si no hay números, la línea queda solo con el título, por ejemplo <code>Comunes:</code>.</p>`,
          requirements: ["Convierte cada línea en un set de enteros.", "Usa los operadores &, - y |.", "Imprime con print(\"Comunes:\", *comunes) sobre listas ordenadas."],
          starter: `a = set(map(int, input("Lista A: ").split()))
b = set(map(int, input("Lista B: ").split()))

# Calcula comunes, solo en A y todos (ordenados)

# Imprime las tres líneas
`,
          hints: [
            "Intersección: <code>a &amp; b</code>; solo en A: <code>a - b</code>; unión: <code>a | b</code>. Envuelve cada uno en <code>sorted(...)</code>.",
            "Guarda los resultados: <code>comunes = sorted(a &amp; b)</code>, <code>solo_a = sorted(a - b)</code>, <code>todos = sorted(a | b)</code>.",
            "Imprime con el asterisco: <code>print(\"Comunes:\", *comunes)</code>, y lo mismo para las otras dos líneas.",
          ],
          tests: r`
class Pruebas(unittest.TestCase):
    def test_1_ejemplo(self):
        """A = 1 2 3 y B = 2 3 4"""
        self.assertEqual(lines(run_with("1 2 3", "2 3 4")), ["Comunes: 2 3", "Solo en A: 1", "Todos: 1 2 3 4"], "Con A = 1 2 3 y B = 2 3 4 revisa las tres líneas.")

    def test_2_repetidos(self):
        """Los repetidos se eliminan"""
        self.assertEqual(lines(run_with("5 5 6", "7")), ["Comunes:", "Solo en A: 5 6", "Todos: 5 6 7"], "Con A = 5 5 6 y B = 7 no debe haber números repetidos.")

    def test_3_orden(self):
        """Los números salen ordenados"""
        self.assertEqual(lines(run_with("10 2 33 4", "4 10 1")), ["Comunes: 4 10", "Solo en A: 2 33", "Todos: 1 2 4 10 33"], "Ordena como números (4 antes que 10), no como texto.")

    def test_4_vacias(self):
        """Funciona con líneas vacías"""
        self.assertEqual(lines(run_with("", "")), ["Comunes:", "Solo en A:", "Todos:"], "Con dos líneas vacías imprime solo los títulos.")

    def test_5_sets(self):
        """Usas set()"""
        self.assertGreaterEqual(count_calls("set"), 2, "Convierte cada línea en un set.")
`,
          solution: r`a = set(map(int, input("Lista A: ").split()))
b = set(map(int, input("Lista B: ").split()))

comunes = sorted(a & b)
solo_a = sorted(a - b)
todos = sorted(a | b)

print("Comunes:", *comunes)
print("Solo en A:", *solo_a)
print("Todos:", *todos)
`,
        },
      },

      /* ───────────────────────── 3.5 ───────────────────────── */
      {
        id: "m3-l5",
        title: "Comprensión de listas y proyecto de estadísticas",
        minutes: 14,
        goal: "Crear listas nuevas en una sola línea y combinar todas las estructuras.",
        theory: `
<p>Mira este patrón tan común: crear una lista nueva a partir de otra.</p>
${code(r`numeros = [1, 2, 3, 4, 5]
cuadrados = []
for n in numeros:
    cuadrados.append(n ** 2)`)}
<p>Python permite hacerlo en una sola línea con una <b>comprensión de listas</b>:</p>
${code(r`cuadrados = [n ** 2 for n in numeros]
print(cuadrados)     # [1, 4, 9, 16, 25]`)}
<div class="callout analogy"><b>Analogía</b><p>Una línea de montaje: entran piezas (${c("for n in numeros")}), cada una pasa por una máquina (${c("n ** 2")}) y salen piezas nuevas en una caja. Se lee casi como una frase: «${c("n ** 2")} para cada ${c("n")} en ${c("numeros")}».</p></div>

<h2>Con filtro</h2>
<p>Añadiendo un ${c("if")} al final, solo pasan los elementos que cumplen la condición:</p>
${code(r`pares = [n for n in numeros if n % 2 == 0]               # [2, 4]
cuadrados_impares = [n ** 2 for n in numeros if n % 2 != 0]  # [1, 9, 25]`)}

<h2>Funciones útiles sobre listas</h2>
<ul>
  <li>${c("sum(lista)")}, ${c("max(lista)")}, ${c("min(lista)")}, ${c("len(lista)")}.</li>
  <li>${c("list(map(int, texto.split()))")} convierte una línea de números en una lista de enteros.</li>
</ul>
<p>Existen también comprensiones de sets y de diccionarios: ${c("{n % 3 for n in numeros}")} y ${c("{n: n ** 2 for n in numeros}")}.</p>
<div class="callout tip"><b>¿Cuándo usarla?</b><p>Cuando la transformación cabe en una línea y se entiende de un vistazo. Si necesitas varias instrucciones o la línea se vuelve críptica, usa un ${c("for")} normal: la claridad gana a la brevedad.</p></div>`,
        example: {
          note: "Cambia la condición del filtro y la fórmula. ¿Puedes sacar solo los múltiplos de 3?",
          code: r`numeros = [1, 2, 3, 4, 5, 6]
cuadrados = [n ** 2 for n in numeros]
pares = [n for n in numeros if n % 2 == 0]
print(cuadrados)
print(pares)
print("Suma:", sum(numeros), "Máximo:", max(numeros))
`,
        },
        challenge: {
          prompt: `<p><b>Proyecto:</b> lee una línea de enteros separados por espacios e imprime cuatro líneas de estadísticas. Para <code>1 2 3 4 5</code>:</p>
${code(r`Pares: [2, 4]
Cuadrados de impares: [1, 9, 25]
Máximo: 5
Promedio: 3.00`)}`,
          requirements: ["Convierte la línea en una lista de enteros.", "Usa comprensiones de listas para los pares y para los cuadrados de los impares.", "El promedio lleva 2 decimales."],
          starter: `numeros = list(map(int, input("Números: ").split()))

# Pares (comprensión de listas)

# Cuadrados de los impares (comprensión de listas)

# Imprime Pares, Cuadrados de impares, Máximo y Promedio
`,
          hints: [
            "Los pares: <code>pares = [n for n in numeros if n % 2 == 0]</code>.",
            "Los cuadrados de impares: <code>[n ** 2 for n in numeros if n % 2 != 0]</code>. El promedio es <code>sum(numeros) / len(numeros)</code>.",
            "Imprime con f-strings: <code>print(f\"Pares: {pares}\")</code>, <code>print(f\"Máximo: {max(numeros)}\")</code> y <code>print(f\"Promedio: {sum(numeros) / len(numeros):.2f}\")</code>.",
          ],
          tests: r`
class Pruebas(unittest.TestCase):
    def test_1_ejemplo(self):
        """1 2 3 4 5"""
        self.assertEqual(lines(run_with("1 2 3 4 5")), ["Pares: [2, 4]", "Cuadrados de impares: [1, 9, 25]", "Máximo: 5", "Promedio: 3.00"], "Con 1 2 3 4 5 revisa las cuatro líneas.")

    def test_2_decimales(self):
        """10 7 → promedio con 2 decimales"""
        self.assertEqual(lines(run_with("10 7")), ["Pares: [10]", "Cuadrados de impares: [49]", "Máximo: 10", "Promedio: 8.50"], "Con 10 7 el promedio es 8.50.")

    def test_3_sin_impares(self):
        """2 4 → lista vacía de impares"""
        self.assertEqual(lines(run_with("2 4")), ["Pares: [2, 4]", "Cuadrados de impares: []", "Máximo: 4", "Promedio: 3.00"], "Sin impares la lista sale vacía: [].")

    def test_4_negativos(self):
        """-3 -8 → máximo negativo"""
        self.assertEqual(lines(run_with("-3 -8")), ["Pares: [-8]", "Cuadrados de impares: [9]", "Máximo: -3", "Promedio: -5.50"], "Con -3 -8 el máximo es -3.")

    def test_5_comprension(self):
        """Usas comprensiones de listas"""
        self.assertGreaterEqual(count_nodes("ListComp"), 2, "Usa una comprensión de listas para los pares y otra para los cuadrados.")
`,
          solution: r`numeros = list(map(int, input("Números: ").split()))

pares = [n for n in numeros if n % 2 == 0]
cuadrados = [n ** 2 for n in numeros if n % 2 != 0]

print(f"Pares: {pares}")
print(f"Cuadrados de impares: {cuadrados}")
print(f"Máximo: {max(numeros)}")
print(f"Promedio: {sum(numeros) / len(numeros):.2f}")
`,
        },
      },
    ],
  });
})();
