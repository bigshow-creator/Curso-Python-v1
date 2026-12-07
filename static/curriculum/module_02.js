/* Módulo 2 · Lógica y control de flujo */
(() => {
  const { raw: r, code, c } = PY;

  registerModule({
    id: "m2",
    number: 2,
    title: "Lógica y control de flujo",
    subtitle: "Operadores, if/elif/else, for y while",
    lessons: [
      /* ───────────────────────── 2.1 ───────────────────────── */
      {
        id: "m2-l1",
        title: "Operadores y comparaciones",
        minutes: 9,
        goal: "Hacerle preguntas de sí o no a Python y combinar las respuestas.",
        theory: `
<p>Un programa que solo calcula es una calculadora. Para que <b>decida</b>, primero necesita formular preguntas cuya respuesta sea ${c("True")} (verdadero) o ${c("False")} (falso). Eso hacen los operadores de comparación.</p>
<table>
  <tr><th>Operador</th><th>Pregunta</th><th>Ejemplo</th></tr>
  <tr><td>${c("==")}</td><td>¿Es igual?</td><td>${c("3 == 3")} → True</td></tr>
  <tr><td>${c("!=")}</td><td>¿Es distinto?</td><td>${c("3 != 4")} → True</td></tr>
  <tr><td>${c("<")} ${c(">")}</td><td>¿Menor? ¿Mayor?</td><td>${c("5 > 9")} → False</td></tr>
  <tr><td>${c("<=")} ${c(">=")}</td><td>¿Menor o igual? ¿Mayor o igual?</td><td>${c("7 >= 7")} → True</td></tr>
</table>
<div class="callout warn"><b>El error número uno</b><p>${c("=")} guarda un valor (${c("x = 5")}); ${c("==")} compara (${c("x == 5")}). Confundirlos es el tropiezo más común al empezar.</p></div>

<h2>Combinar preguntas: and, or, not</h2>
<div class="callout analogy"><b>Analogía</b><p>El portero de una discoteca: «puedes entrar si eres mayor de edad <b>y</b> tienes entrada». Con ${c("and")} deben cumplirse las dos condiciones; con ${c("or")} basta con una; ${c("not")} invierte la respuesta.</p></div>
<table>
  <tr><th>Expresión</th><th>Es True cuando…</th></tr>
  <tr><td>${c("a and b")}</td><td>a y b son True</td></tr>
  <tr><td>${c("a or b")}</td><td>al menos una es True</td></tr>
  <tr><td>${c("not a")}</td><td>a es False</td></tr>
</table>
${code(r`edad = 20
tiene_entrada = True
print(edad >= 18 and tiene_entrada)   # True
print(not tiene_entrada)              # False`)}
<div class="callout tip"><b>Atajo</b><p>Python permite encadenar comparaciones como en matemáticas: ${c("0 < x < 10")} equivale a ${c("x > 0 and x < 10")}.</p></div>`,
        example: {
          note: "Cambia edad, x y tiene_entrada y adivina el resultado antes de ejecutar.",
          code: r`edad = 20
tiene_entrada = True
print(edad >= 18)
print(edad >= 18 and tiene_entrada)
print(not tiene_entrada)

x = 7
print(0 < x < 10)
print(x % 2 == 0)
`,
        },
        challenge: {
          prompt: `<p>El programa lee un número entero <code>n</code>. Imprime <code>True</code> si <code>n</code> es <b>par y mayor que 10</b>; en cualquier otro caso, imprime <code>False</code>.</p>`,
          requirements: ["Combina las dos condiciones con and.", "Imprime directamente el resultado booleano."],
          starter: `n = int(input("Número: "))

# Imprime True si n es par Y mayor que 10; si no, False
`,
          hints: [
            "Son dos preguntas: «¿es par?» y «¿es mayor que 10?». Cada una produce True o False.",
            "Par significa <code>n % 2 == 0</code>. Mayor que 10 es <code>n &gt; 10</code>. Únelas con <code>and</code>.",
            "Una sola línea basta: <code>print(n % 2 == 0 and n &gt; 10)</code>",
          ],
          tests: r`
def res(x):
    ls = lines(run_with(x))
    return ls[-1] if ls else ""

class Pruebas(unittest.TestCase):
    def test_1_verdadero(self):
        """12 y 100 → True"""
        self.assertEqual((res("12"), res("100")), ("True", "True"), "12 y 100 son pares y mayores que 10: debe imprimir True.")

    def test_2_impar(self):
        """13 (impar) → False"""
        self.assertEqual(res("13"), "False", "13 es impar: debe imprimir False.")

    def test_3_pequeno(self):
        """8 (par pero pequeño) → False"""
        self.assertEqual(res("8"), "False", "8 no es mayor que 10: debe imprimir False.")

    def test_4_limite(self):
        """10 (justo en el límite) → False"""
        self.assertEqual(res("10"), "False", "10 es par pero NO es mayor que 10: debe imprimir False.")

    def test_5_and(self):
        """Usas and para combinar condiciones"""
        self.assertTrue(uses("BoolOp"), "Combina las dos condiciones con and.")
`,
          solution: r`n = int(input("Número: "))
print(n % 2 == 0 and n > 10)
`,
        },
      },

      /* ───────────────────────── 2.2 ───────────────────────── */
      {
        id: "m2-l2",
        title: "Decisiones: if, elif y else",
        minutes: 10,
        goal: "Hacer que el programa tome caminos distintos según una condición.",
        theory: `
<p>Con ${c("if")} le dices a Python: «<b>si</b> esto es verdad, haz aquello». Es una bifurcación en el camino: el programa solo toma uno.</p>
${code(r`temperatura = 28
if temperatura >= 30:
    print("Hace calor: lleva agua")
elif temperatura >= 20:
    print("Clima agradable")
else:
    print("Abrígate")
print("Fin del programa")`)}
<div class="callout analogy"><b>Analogía</b><p>Un semáforo: <i>si</i> está en verde, avanzas; <i>si no, y si</i> está en amarillo, reduces; <i>en cualquier otro caso</i>, frenas. Solo se cumple un caso a la vez.</p></div>

<h2>Las tres piezas</h2>
<ul>
  <li>${c("if")}: la primera condición que se evalúa.</li>
  <li>${c("elif")} («si no, y si…»): condiciones adicionales. Puedes poner todas las que necesites.</li>
  <li>${c("else")}: el caso final, cuando nada de lo anterior se cumplió (no lleva condición).</li>
</ul>

<h2>La sangría manda</h2>
<p>Después de los dos puntos ${c(":")}, el código que <b>pertenece</b> al if va con 4 espacios de sangría. La línea ${c('print("Fin del programa")')} no tiene sangría: se ejecuta siempre, pase lo que pase.</p>
<div class="callout warn"><b>El orden importa</b><p>Python revisa las condiciones de arriba hacia abajo y se queda con <b>la primera que sea verdadera</b>. Si pones ${c("temperatura >= 20")} antes de ${c("temperatura >= 30")}, el calor nunca se detectará. Ordena de lo más específico a lo más general.</p></div>
<div class="callout tip"><b>Consejo</b><p>¿Error «expected an indented block»? Faltan los espacios tras los dos puntos. ¿«invalid syntax»? Probablemente olvidaste los ${c(":")} al final del if.</p></div>`,
        example: {
          note: "Prueba temperaturas de 35, 25 y 10. Luego intercambia el orden de los dos primeros casos y observa qué se rompe.",
          code: r`temperatura = 28
if temperatura >= 30:
    print("Hace calor: lleva agua")
elif temperatura >= 20:
    print("Clima agradable")
else:
    print("Abrígate")
print("Fin del programa")
`,
        },
        challenge: {
          prompt: `<p>Lee una nota entre 0 y 100 (puede tener decimales) e imprime su categoría:</p>
<table><tr><th>Nota</th><th>Imprime</th></tr>
<tr><td>90 o más</td><td><code>Sobresaliente</code></td></tr>
<tr><td>70 o más</td><td><code>Notable</code></td></tr>
<tr><td>50 o más</td><td><code>Aprobado</code></td></tr>
<tr><td>menos de 50</td><td><code>Reprobado</code></td></tr></table>`,
          requirements: ["Usa if, elif y else.", "Convierte la nota con float().", "Imprime solo la categoría."],
          starter: `nota = float(input("Nota (0-100): "))

# Imprime la categoría según la nota
`,
          hints: [
            "Empieza por la condición más exigente: <code>if nota &gt;= 90:</code> e imprime «Sobresaliente».",
            "Encadena el resto con <code>elif nota &gt;= 70:</code> y <code>elif nota &gt;= 50:</code>. Como se revisan en orden, no hace falta comprobar el límite superior.",
            "Cierra con <code>else:</code> para «Reprobado». Recuerda los dos puntos y los 4 espacios de sangría en cada rama.",
          ],
          tests: r`
def cat(x):
    ls = lines(run_with(x))
    return ls[-1] if ls else ""

class Pruebas(unittest.TestCase):
    def test_1_sobresaliente(self):
        """95 y 90 → Sobresaliente"""
        self.assertEqual((cat("95"), cat("90")), ("Sobresaliente", "Sobresaliente"), "95 y 90 deben dar Sobresaliente (90 ya cuenta).")

    def test_2_notable(self):
        """89.9 y 70 → Notable"""
        self.assertEqual((cat("89.9"), cat("70")), ("Notable", "Notable"), "89.9 y 70 deben dar Notable.")

    def test_3_aprobado(self):
        """69 y 50 → Aprobado"""
        self.assertEqual((cat("69"), cat("50")), ("Aprobado", "Aprobado"), "69 y 50 deben dar Aprobado.")

    def test_4_reprobado(self):
        """49.9 y 0 → Reprobado"""
        self.assertEqual((cat("49.9"), cat("0")), ("Reprobado", "Reprobado"), "49.9 y 0 deben dar Reprobado.")

    def test_5_estructura(self):
        """Usas if / elif / else"""
        self.assertGreaterEqual(count_nodes("If"), 3, "Necesitas un if y al menos dos elif.")
`,
          solution: r`nota = float(input("Nota (0-100): "))

if nota >= 90:
    print("Sobresaliente")
elif nota >= 70:
    print("Notable")
elif nota >= 50:
    print("Aprobado")
else:
    print("Reprobado")
`,
        },
      },

      /* ───────────────────────── 2.3 ───────────────────────── */
      {
        id: "m2-l3",
        title: "Bucles for y range()",
        minutes: 10,
        goal: "Repetir instrucciones sin copiar y pegar código.",
        theory: `
<p>Imagina que debes imprimir los números del 1 al 1000. ¿Mil líneas de ${c("print")}? Nadie programa así. Un <b>bucle</b> repite un bloque de código tantas veces como haga falta.</p>
<div class="callout analogy"><b>Analogía</b><p>Dar vueltas a una pista de atletismo: le dices cuántas vueltas y en cada una haces lo mismo. El contador de vueltas es la <b>variable del bucle</b>.</p></div>
${code(r`for i in range(1, 6):
    print("Vuelta", i)`)}
<p>${c("for")} toma uno a uno los valores que produce ${c("range()")} y los guarda en ${c("i")}; el bloque con sangría se ejecuta una vez por valor.</p>

<h2>range(): de dónde a dónde</h2>
<table>
  <tr><th>Llamada</th><th>Valores</th></tr>
  <tr><td>${c("range(5)")}</td><td>0, 1, 2, 3, 4</td></tr>
  <tr><td>${c("range(1, 6)")}</td><td>1, 2, 3, 4, 5</td></tr>
  <tr><td>${c("range(0, 10, 2)")}</td><td>0, 2, 4, 6, 8 (de 2 en 2)</td></tr>
  <tr><td>${c("range(5, 0, -1)")}</td><td>5, 4, 3, 2, 1</td></tr>
</table>
<div class="callout warn"><b>El final no entra</b><p>${c("range(1, 6)")} llega hasta 5, no incluye el 6. Para que el número final sí entre, súmale uno.</p></div>

<h2>Acumuladores</h2>
<p>Un patrón muy común: una variable que va juntando resultados.</p>
${code(r`total = 0
for n in range(1, 101):
    total += n        # igual que total = total + n
print("Suma 1..100 =", total)`)}
<p>${c("for")} también recorre textos letra a letra: ${c("for letra in \"Python\":")}.</p>
<div class="callout tip"><b>Consejo</b><p>Dentro de ${c("print()")}, ${c('end=" "')} evita el salto de línea y deja los resultados en la misma fila.</p></div>`,
        example: {
          note: "Cambia los límites de range() y el paso. ¿Puedes contar de 10 en 10?",
          code: r`for i in range(1, 6):
    print("Vuelta", i)

total = 0
for n in range(1, 101):
    total += n
print("Suma 1..100 =", total)

for letra in "Python":
    print(letra, end=" ")
print()
`,
        },
        challenge: {
          prompt: `<p>Lee un número entero <code>n</code> e imprime su <b>tabla de multiplicar</b> del 1 al 10, una operación por línea. Para <code>n = 7</code>:</p>
${code(r`7 x 1 = 7
7 x 2 = 14
...
7 x 10 = 70`)}
<p>(La salida real tiene las 10 líneas completas.)</p>`,
          requirements: ["Usa un bucle for con range().", "Formato exacto: n x i = resultado (con espacios)."],
          starter: `n = int(input("Número: "))

# Imprime la tabla de multiplicar de n (del 1 al 10)
`,
          hints: [
            "Necesitas repetir 10 veces. ¿Qué valores debe tomar <code>i</code>? Del 1 al 10, o sea <code>range(1, 11)</code>.",
            "Dentro del bucle, con sangría, imprime una línea con <code>n</code>, <code>i</code> y su producto <code>n * i</code>.",
            "<code>for i in range(1, 11):</code> y debajo <code>print(f\"{n} x {i} = {n * i}\")</code>",
          ],
          tests: r`
def tabla(n):
    return [f"{n} x {i} = {n * i}" for i in range(1, 11)]

class Pruebas(unittest.TestCase):
    def test_1_siete(self):
        """La tabla del 7 es correcta"""
        self.assertEqual(lines(run_with("7")), tabla(7), "La tabla del 7 debe tener 10 líneas con formato: 7 x 1 = 7")

    def test_2_tres(self):
        """La tabla del 3 es correcta"""
        self.assertEqual(lines(run_with("3")), tabla(3), "La tabla del 3 debe tener 10 líneas con formato: 3 x 1 = 3")

    def test_3_cero(self):
        """Funciona con 0 y con números negativos"""
        self.assertEqual((lines(run_with("0")), lines(run_with("-2"))), (tabla(0), tabla(-2)), "Prueba también con 0 y con -2.")

    def test_4_for(self):
        """Usas un bucle for"""
        self.assertTrue(uses("For"), "Resuélvelo con un bucle for.")
`,
          solution: r`n = int(input("Número: "))

for i in range(1, 11):
    print(f"{n} x {i} = {n * i}")
`,
        },
      },

      /* ───────────────────────── 2.4 ───────────────────────── */
      {
        id: "m2-l4",
        title: "Bucle while: repetir mientras…",
        minutes: 10,
        goal: "Repetir hasta que se cumpla una condición, sin saber cuántas vueltas habrá.",
        theory: `
<p>${c("for")} es ideal cuando sabes cuántas veces repetir. Pero ¿y si no lo sabes? «Pide una contraseña hasta que sea correcta» puede tardar uno o cien intentos. Para eso existe ${c("while")} («mientras»).</p>
<div class="callout analogy"><b>Analogía</b><p>Llenar un vaso: <i>mientras</i> no esté lleno, sigue echando agua. No cuentas las gotas: miras si ya llegó al borde antes de cada vertido.</p></div>
${code(r`cuenta = 3
while cuenta > 0:
    print("Cuenta atrás:", cuenta)
    cuenta -= 1
print("¡Despegue!")`)}
<p>Antes de cada vuelta Python revisa la condición. Si es verdadera, ejecuta el bloque y vuelve a revisar; si es falsa, sale del bucle.</p>
<div class="callout warn"><b>Bucle infinito</b><p>Si dentro del bloque nada cambia la condición (olvidaste ${c("cuenta -= 1")}), el bucle no termina nunca. En esta app, pulsa <i>Detener</i>; el programa se corta solo a los 10 segundos.</p></div>

<h2>break y el patrón centinela</h2>
<p>${c("break")} sale del bucle de inmediato. Es la base del patrón <b>centinela</b>: repetir hasta recibir una señal especial.</p>
${code(r`suma = 0
while True:
    n = int(input("Número (0 para terminar): "))
    if n == 0:
        break
    suma += n
print("Suma:", suma)`)}
<p>${c("while True")} significa «repite para siempre»; el ${c("break")} es la única salida. También existe ${c("continue")}, que salta directo a la siguiente vuelta.</p>
<div class="callout tip"><b>¿for o while?</b><p>Si sabes de antemano cuántas vueltas: ${c("for")}. Si depende de algo que ocurre mientras corre el programa: ${c("while")}.</p></div>`,
        example: {
          note: "Ejecuta, ve sumando números y escribe 0 para terminar.",
          code: r`cuenta = 3
while cuenta > 0:
    print("Cuenta atrás:", cuenta)
    cuenta -= 1
print("¡Despegue!")

suma = 0
while True:
    n = int(input("Número (0 para terminar): "))
    if n == 0:
        break
    suma += n
print("Suma:", suma)
`,
        },
        challenge: {
          prompt: `<p>Lee números enteros hasta que se escriba <code>0</code> (el cero <b>no</b> cuenta). Al terminar imprime dos líneas. Para la entrada <code>5, 3, 2, 0</code>:</p>
${code(r`Cantidad: 3
Suma: 10`)}`,
          requirements: ["Usa un bucle while.", "El 0 termina el programa y no se suma ni se cuenta.", "Si el primer número es 0: Cantidad: 0 y Suma: 0."],
          starter: `cantidad = 0
suma = 0

# Repite: pide un número; si es 0, termina; si no, cuéntalo y súmalo

# Al final imprime Cantidad y Suma
`,
          hints: [
            "Usa <code>while True:</code> y pide el número dentro del bucle con <code>int(input(...))</code>.",
            "Si el número es cero, sal con <code>break</code>. Si no, haz <code>cantidad += 1</code> y <code>suma += n</code>.",
            "Después del bucle (sin sangría): <code>print(f\"Cantidad: {cantidad}\")</code> y <code>print(f\"Suma: {suma}\")</code>.",
          ],
          tests: r`
class Pruebas(unittest.TestCase):
    def test_1_basico(self):
        """5, 3, 2, 0 → Cantidad: 3, Suma: 10"""
        self.assertEqual(lines(run_with("5", "3", "2", "0")), ["Cantidad: 3", "Suma: 10"], "Con 5, 3, 2 y 0 debe imprimir: Cantidad: 3 / Suma: 10")

    def test_2_vacio(self):
        """Solo 0 → Cantidad: 0, Suma: 0"""
        self.assertEqual(lines(run_with("0")), ["Cantidad: 0", "Suma: 0"], "Si el primer número es 0 debe imprimir: Cantidad: 0 / Suma: 0")

    def test_3_negativos(self):
        """-4, 10, 0 → Cantidad: 2, Suma: 6"""
        self.assertEqual(lines(run_with("-4", "10", "0")), ["Cantidad: 2", "Suma: 6"], "Los negativos también cuentan: -4 y 10 dan Cantidad: 2 / Suma: 6")

    def test_4_while(self):
        """Usas un bucle while"""
        self.assertTrue(uses("While"), "Resuélvelo con un bucle while.")
`,
          solution: r`cantidad = 0
suma = 0

while True:
    n = int(input("Número (0 para terminar): "))
    if n == 0:
        break
    cantidad += 1
    suma += n

print(f"Cantidad: {cantidad}")
print(f"Suma: {suma}")
`,
        },
      },

      /* ───────────────────────── 2.5 ───────────────────────── */
      {
        id: "m2-l5",
        title: "Proyecto: adivina el número",
        minutes: 14,
        goal: "Combinar input, condiciones y bucles en un mini juego.",
        theory: `
<p>Los programas reales mezclan todo lo que aprendiste: un bucle que repite, condiciones que deciden y datos que cambian. El truco para no perderse es <b>pensar antes de teclear</b>.</p>
<div class="callout analogy"><b>Analogía</b><p>Un juego de «frío o caliente»: alguien esconde un objeto, tú propones lugares y recibes pistas hasta acertar. Cada intento es una vuelta del bucle; cada pista, una condición.</p></div>

<h2>Plan en lenguaje humano (pseudocódigo)</h2>
<p>Antes de escribir código, anota los pasos con tus palabras:</p>
<ol>
  <li>Repite para siempre:</li>
  <li>&nbsp;&nbsp;pide un número y cuenta el intento,</li>
  <li>&nbsp;&nbsp;si es menor que el secreto, di «Más alto»,</li>
  <li>&nbsp;&nbsp;si es mayor, di «Más bajo»,</li>
  <li>&nbsp;&nbsp;si no (acertó), felicita y termina.</li>
</ol>
<p>Cada línea se traduce casi directo a Python. Es mucho más fácil que improvisar.</p>

<h2>Un ejemplo parecido: contraseña con 3 intentos</h2>
${code(r`clave = "python"
intentos = 3
while intentos > 0:
    prueba = input("Contraseña: ")
    if prueba == clave:
        print("Acceso concedido")
        break
    intentos -= 1
    print("Incorrecta. Intentos restantes:", intentos)
else:
    print("Cuenta bloqueada")`)}
<p>El ${c("else")} de un ${c("while")} se ejecuta solo si el bucle terminó <b>sin</b> ${c("break")}. Aquí significa «se acabaron los intentos».</p>
<div class="callout tip"><b>Para tu juego real</b><p>En un juego de verdad el secreto sería aleatorio: ${c("import random")} y ${c("secreto = random.randint(1, 100)")}. Aquí lo fijamos en 7 para que las pruebas automáticas sean predecibles.</p></div>`,
        example: {
          note: "Prueba con la contraseña correcta y luego equivócate tres veces para ver el else del while.",
          code: r`clave = "python"
intentos = 3
while intentos > 0:
    prueba = input("Contraseña: ")
    if prueba == clave:
        print("Acceso concedido")
        break
    intentos -= 1
    print("Incorrecta. Intentos restantes:", intentos)
else:
    print("Cuenta bloqueada")
`,
        },
        challenge: {
          prompt: `<p>El número secreto es <code>7</code>. Pide números al jugador una y otra vez:</p>
<ul>
<li>Si es menor que el secreto: <code>Más alto</code></li>
<li>Si es mayor: <code>Más bajo</code></li>
<li>Si acierta: <code>¡Correcto! Intentos: N</code> (N = total de intentos) y el juego termina.</li>
</ul>
<p>Ejemplo con las jugadas 3, 9, 7:</p>
${code(r`Más alto
Más bajo
¡Correcto! Intentos: 3`)}`,
          requirements: ["Usa while y if/elif/else.", "Cuenta los intentos, incluido el acierto.", "El jugador escribe números enteros."],
          starter: `secreto = 7
intentos = 0

# Repite: pide un número, cuenta el intento y compáralo con secreto
`,
          hints: [
            "Usa <code>while True:</code>. Dentro: pide el número con <code>int(input(...))</code> y suma 1 a <code>intentos</code>.",
            "Compara con <code>if n &lt; secreto:</code> (Más alto), <code>elif n &gt; secreto:</code> (Más bajo) y <code>else:</code> (acertó).",
            "En el <code>else</code> imprime <code>f\"¡Correcto! Intentos: {intentos}\"</code> y termina con <code>break</code>.",
          ],
          tests: r`
class Pruebas(unittest.TestCase):
    def test_1_ejemplo(self):
        """Jugadas 3, 9, 7"""
        self.assertEqual(lines(run_with("3", "9", "7")), ["Más alto", "Más bajo", "¡Correcto! Intentos: 3"], "Con 3, 9 y 7 debe imprimir: Más alto / Más bajo / ¡Correcto! Intentos: 3")

    def test_2_primer_intento(self):
        """Acierta a la primera"""
        self.assertEqual(lines(run_with("7")), ["¡Correcto! Intentos: 1"], "Si aciertas a la primera: ¡Correcto! Intentos: 1")

    def test_3_subiendo(self):
        """Va subiendo del 1 al 7"""
        esperado = ["Más alto"] * 6 + ["¡Correcto! Intentos: 7"]
        self.assertEqual(lines(run_with("1", "2", "3", "4", "5", "6", "7")), esperado, "Con 1..7 debe decir Más alto seis veces y acertar al séptimo intento.")

    def test_4_bajando(self):
        """Va bajando desde el 10"""
        self.assertEqual(lines(run_with("10", "8", "7")), ["Más bajo", "Más bajo", "¡Correcto! Intentos: 3"], "Con 10, 8 y 7 debe decir Más bajo dos veces y acertar al tercer intento.")

    def test_5_estructura(self):
        """Usas while e if"""
        self.assertTrue(uses("While") and uses("If"), "Necesitas un bucle while y condiciones if.")
`,
          solution: r`secreto = 7
intentos = 0

while True:
    n = int(input("Tu número: "))
    intentos += 1
    if n < secreto:
        print("Más alto")
    elif n > secreto:
        print("Más bajo")
    else:
        print(f"¡Correcto! Intentos: {intentos}")
        break
`,
        },
      },
    ],
  });
})();
