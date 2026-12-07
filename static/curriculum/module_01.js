/* Módulo 1 · Fundamentos desde cero */
(() => {
  const { raw: r, code, c } = PY;
  const D = "$"; // en las plantillas, ${D}{x} produce el texto ${x} de Python

  registerModule({
    id: "m1",
    number: 1,
    title: "Fundamentos desde cero",
    subtitle: "Variables, tipos de datos, print e input",
    lessons: [
      /* ───────────────────────── 1.1 ───────────────────────── */
      {
        id: "m1-l1",
        title: "Tu primer programa: print()",
        minutes: 6,
        goal: "Dar una instrucción a Python y ver su respuesta en pantalla.",
        theory: `
<p>Programar es escribir instrucciones para un ayudante muy obediente pero extremadamente literal. Si le dices «sirve un vaso de agua», lo hace tal cual: ni más ni menos. Python lee tu programa <b>de arriba hacia abajo, una línea a la vez</b>, y ejecuta cada instrucción en ese orden.</p>
<div class="callout analogy"><b>Analogía</b><p>Un programa es una receta de cocina. Cada línea es un paso. Si cambias el orden de los pasos, cambia el plato.</p></div>

<h2>La función print()</h2>
<p>La instrucción más básica es ${c("print()")}: muestra algo en la pantalla (la «consola»). Lo que quieres mostrar va entre paréntesis.</p>
${code(r`print("¡Hola!")
print(2 + 3)`)}
<p>El primer ${c("print")} muestra un <b>texto</b>; el segundo muestra el <b>resultado de una suma</b>: 5. Los textos siempre van entre comillas (dobles ${c('"')} o simples ${c("'")}), y deben cerrarse con la misma comilla con la que se abrieron.</p>

<h2>Comentarios</h2>
<p>Todo lo que va después de ${c("#")} es un <b>comentario</b>: una nota para humanos que Python ignora.</p>
${code(r`# Esto es una nota para mí
print("Esto sí se ejecuta")`)}

<div class="callout warn"><b>Ojo con los detalles</b><p>Python distingue mayúsculas de minúsculas: ${c("Print")} no existe, solo ${c("print")}. Y si olvidas una comilla o un paréntesis verás un <i>SyntaxError</i>. No pasa nada: los errores son pistas, léelos con calma.</p></div>

<h2>Lo esencial</h2>
<ul>
  <li>${c("print()")} muestra información en pantalla.</li>
  <li>El texto va entre comillas; los números, no.</li>
  <li>Cada ${c("print()")} escribe en una línea nueva.</li>
  <li>${c("#")} inicia un comentario.</li>
</ul>`,
        example: {
          note: "Cambia los textos, añade más líneas con print() y prueba también print(10 * 4).",
          code: r`# Esto es un comentario: Python lo ignora
print("¡Hola, mundo!")
print("Python lee de arriba hacia abajo")
print(2 + 3)
`,
        },
        challenge: {
          prompt: `<p>Escribe un programa que imprima <b>exactamente dos líneas</b>:</p>
${code(r`¡Hola, mundo!
Estoy aprendiendo Python`)}`,
          requirements: ["Usa dos veces print(), una por línea.", "Respeta mayúsculas, tildes y signos (¡ y !)."],
          starter: "# Escribe tu código debajo de este comentario\n",
          hints: [
            "Necesitas dos llamadas a <code>print()</code>: una por cada línea de salida.",
            "El texto va entre comillas dentro del paréntesis: <code>print(\"...\")</code>. Copia el mensaje tal cual, con ¡ y !.",
            "La primera línea es <code>print(\"¡Hola, mundo!\")</code>. Te falta escribir la segunda de la misma forma.",
          ],
          tests: r`
class Pruebas(unittest.TestCase):
    def test_1_dos_lineas(self):
        """Imprime exactamente dos líneas"""
        n = len(lines(output))
        self.assertEqual(n, 2, "Debes imprimir 2 líneas y imprimiste %d." % n)

    def test_2_primera(self):
        """La primera línea es «¡Hola, mundo!»"""
        ls = lines(output)
        self.assertTrue(len(ls) > 0 and ls[0] == "¡Hola, mundo!", "La primera línea debe ser exactamente: ¡Hola, mundo!")

    def test_3_segunda(self):
        """La segunda línea es «Estoy aprendiendo Python»"""
        ls = lines(output)
        self.assertTrue(len(ls) > 1 and ls[1] == "Estoy aprendiendo Python", "La segunda línea debe ser exactamente: Estoy aprendiendo Python")

    def test_4_usa_print(self):
        """Usas print() una vez por línea"""
        self.assertGreaterEqual(count_calls("print"), 2, "Escribe un print() para cada línea.")
`,
          solution: r`print("¡Hola, mundo!")
print("Estoy aprendiendo Python")
`,
        },
      },

      /* ───────────────────────── 1.2 ───────────────────────── */
      {
        id: "m1-l2",
        title: "Variables: cajas con etiqueta",
        minutes: 8,
        goal: "Guardar datos con nombre para usarlos y cambiarlos después.",
        theory: `
<p>Imagina un almacén lleno de cajas. Cada caja tiene una <b>etiqueta</b> (su nombre) y guarda algo dentro (su valor). Eso es una <b>variable</b>: un nombre que apunta a un dato guardado en la memoria.</p>
<div class="vars"><span class="var"><b>nombre</b><i>"Lucía"</i></span><span class="var"><b>edad</b><i>25</i></span><span class="var"><b>altura</b><i>1.68</i></span></div>
${code(r`nombre = "Lucía"
edad = 25
altura = 1.68`)}
<div class="callout analogy"><b>Analogía</b><p>El signo ${c("=")} no significa «es igual a» como en matemáticas. Significa <b>«guarda en»</b>: el valor de la derecha se guarda en la caja de la izquierda.</p></div>

<h2>Usar y cambiar variables</h2>
<p>Una vez creada, escribes su nombre para usarla. Y puedes meter otro valor cuando quieras: la caja guarda solo el último.</p>
${code(r`edad = 25
print(edad)        # 25
edad = edad + 1    # toma lo que hay, suma 1 y lo guarda otra vez
print(edad)        # 26`)}

<h2>Reglas para nombrar variables</h2>
<ul>
  <li>Pueden tener letras, números y guion bajo ${c("_")}.</li>
  <li>No pueden empezar con un número ni llevar espacios.</li>
  <li>Distinguen mayúsculas: ${c("edad")} y ${c("Edad")} son cajas distintas.</li>
  <li>Por convención se escriben en minúsculas con guiones bajos: ${c("precio_total")}.</li>
  <li>Elige nombres que expliquen su contenido: ${c("precio")} es mejor que ${c("p")}.</li>
</ul>
<div class="callout tip"><b>Consejo</b><p>Puedes imprimir varias cosas a la vez separándolas con comas: ${c('print("Edad:", edad)')}.</p></div>`,
        example: {
          note: "Cambia los valores y vuelve a ejecutar. ¿Qué pasa si imprimes una variable antes de crearla?",
          code: r`nombre = "Lucía"
edad = 25
print(nombre)
print(edad)

edad = edad + 1      # la caja ahora guarda otro valor
print("Ahora tienes", edad)
`,
        },
        challenge: {
          prompt: `<p>Una tienda vende café. Ya existen las variables <code>producto</code>, <code>precio</code> y <code>cantidad</code>. Crea la variable <code>total</code> (el precio multiplicado por la cantidad) e imprímela.</p>`,
          requirements: ["Calcula total con una multiplicación entre variables (no escribas el número a mano).", "Imprime solo el total con print()."],
          starter: `producto = "Café"
precio = 2.5
cantidad = 4

# 1) Crea la variable total
# 2) Imprime el total
`,
          hints: [
            "Una variable nueva se crea con <code>nombre = valor</code>.",
            "El valor de <code>total</code> se calcula multiplicando dos variables que ya existen, con el operador <code>*</code>.",
            "Te faltan dos líneas: <code>total = precio * cantidad</code> y después <code>print(total)</code>.",
          ],
          tests: r`
class Pruebas(unittest.TestCase):
    def test_1_total_existe(self):
        """Existe la variable total con el valor correcto"""
        self.assertTrue(hasattr(student, "total"), "Crea la variable total.")
        self.assertEqual(student.total, 10.0, "total debe valer 10.0 y vale %r." % student.total)

    def test_2_imprime(self):
        """Imprimes el total"""
        self.assertEqual(lines(output), ["10.0"], "La salida debe ser solo 10.0 y fue %r." % lines(output))

    def test_3_calculado(self):
        """total se calcula multiplicando variables"""
        tree = ast.parse(source)
        ok = False
        for n in ast.walk(tree):
            if isinstance(n, ast.Assign) and any(getattr(t, "id", "") == "total" for t in n.targets):
                ok = isinstance(n.value, ast.BinOp) and isinstance(n.value.op, ast.Mult)
        self.assertTrue(ok, "Calcula total con precio * cantidad, no escribas 10.0 a mano.")

    def test_4_datos_intactos(self):
        """No cambiaste producto, precio ni cantidad"""
        self.assertEqual((getattr(student, "producto", None), getattr(student, "precio", None), getattr(student, "cantidad", None)), ("Café", 2.5, 4), "Deja producto, precio y cantidad como estaban.")
`,
          solution: r`producto = "Café"
precio = 2.5
cantidad = 4

total = precio * cantidad
print(total)
`,
        },
      },

      /* ───────────────────────── 1.3 ───────────────────────── */
      {
        id: "m1-l3",
        title: "Tipos de datos y conversión",
        minutes: 10,
        goal: "Distinguir números, texto y verdadero/falso, y convertir entre ellos.",
        theory: `
<p>No todo lo que guardas es del mismo tipo. Python necesita saber qué hay en cada caja para saber qué puede hacer con ello.</p>
<div class="callout analogy"><b>Analogía</b><p>En la cocina hay recipientes distintos: frascos para líquidos, cajas para sólidos, bolsas para verduras. Puedes sumar harina con harina, pero «sumar» harina con agua da una masa, no un número. En Python, cada tipo se comporta a su manera.</p></div>

<table>
  <tr><th>Tipo</th><th>Qué guarda</th><th>Ejemplo</th></tr>
  <tr><td>${c("int")}</td><td>Números enteros</td><td>${c("42")}</td></tr>
  <tr><td>${c("float")}</td><td>Números con decimales</td><td>${c("3.14")}</td></tr>
  <tr><td>${c("str")}</td><td>Texto</td><td>${c('"hola"')}</td></tr>
  <tr><td>${c("bool")}</td><td>Verdadero o falso</td><td>${c("True")} / ${c("False")}</td></tr>
</table>
<p>Con ${c("type()")} puedes preguntarle a Python de qué tipo es algo: ${c("type(42)")} devuelve ${c("int")}.</p>

<h2>El mismo + hace cosas distintas</h2>
${code(r`print(5 + 3)        # 8      (suma de números)
print("5" + "3")    # 53     (pega textos)`)}
<p>Para pasar de un tipo a otro se usan las funciones de conversión: ${c("int()")}, ${c("float()")}, ${c("str()")}.</p>
${code(r`n = int("7")        # de texto a entero  -> 7
txt = str(12)       # de entero a texto  -> "12"
x = float("2.5")    # de texto a decimal -> 2.5`)}

<h2>Operadores aritméticos</h2>
<table>
  <tr><th>Operador</th><th>Hace</th><th>Ejemplo</th></tr>
  <tr><td>${c("+  -  *")}</td><td>Suma, resta, multiplicación</td><td>${c("4 * 3")} → 12</td></tr>
  <tr><td>${c("/")}</td><td>División (siempre decimal)</td><td>${c("10 / 4")} → 2.5</td></tr>
  <tr><td>${c("//")}</td><td>División entera</td><td>${c("10 // 4")} → 2</td></tr>
  <tr><td>${c("%")}</td><td>Residuo</td><td>${c("10 % 4")} → 2</td></tr>
  <tr><td>${c("**")}</td><td>Potencia</td><td>${c("2 ** 5")} → 32</td></tr>
</table>
<div class="callout warn"><b>Error clásico</b><p>${c('"Tengo " + 25')} falla con un <i>TypeError</i> porque no se puede pegar texto con número. Solución: ${c('"Tengo " + str(25)')}.</p></div>
<div class="callout tip"><b>Truco</b><p>Un número es par si su residuo al dividir entre 2 es cero: ${c("n % 2 == 0")}.</p></div>`,
        example: {
          note: "Cambia los valores de a y b. Observa la diferencia entre pegar textos y sumar números.",
          code: r`a = "7"
b = "5"
print(a + b)             # texto pegado: 75
print(int(a) + int(b))   # números sumados: 12
print(type(a), type(int(a)))
print(10 / 4, 10 // 4, 10 % 4, 2 ** 5)
`,
        },
        challenge: {
          prompt: `<p>Los datos <code>a</code> y <code>b</code> llegaron como texto. Conviértelos a números y completa el programa.</p>`,
          requirements: [
            "<code>suma</code>: la suma de a y b como números enteros.",
            "<code>es_par</code>: <code>True</code> si suma es par, <code>False</code> si no.",
            "<code>texto</code>: el mensaje <code>7 + 5 = 12</code> armado con a, b y suma.",
            "Imprime texto.",
          ],
          starter: `a = "7"
b = "5"

# 1) Convierte a y b a enteros y guarda la suma en suma
# 2) Guarda en es_par si suma es par (True o False)
# 3) Arma en texto el mensaje "7 + 5 = 12" usando a, b y suma
#    (recuerda: str() convierte un número en texto)
# 4) Imprime texto
`,
          hints: [
            "Para sumar números necesitas convertir cada texto: <code>int(a)</code> e <code>int(b)</code>.",
            "Un número es par cuando <code>suma % 2 == 0</code>; esa comparación ya devuelve True o False.",
            "Para el mensaje, pega con +: <code>a + \" + \" + b + \" = \" + str(suma)</code>. Luego <code>print(texto)</code>.",
          ],
          tests: r`
class Pruebas(unittest.TestCase):
    def test_1_suma(self):
        """suma es el entero 12"""
        self.assertTrue(hasattr(student, "suma"), "Crea la variable suma.")
        self.assertEqual(student.suma, 12, "suma debe ser 12 y es %r." % (student.suma,))
        self.assertIs(type(student.suma), int, "suma debe ser un entero (int), no texto.")

    def test_2_es_par(self):
        """es_par es True"""
        self.assertTrue(hasattr(student, "es_par"), "Crea la variable es_par.")
        self.assertIs(student.es_par, True, "es_par debe valer True (12 es par) y vale %r." % (student.es_par,))

    def test_3_texto(self):
        """texto es «7 + 5 = 12»"""
        self.assertEqual(getattr(student, "texto", None), "7 + 5 = 12", "texto debe ser exactamente: 7 + 5 = 12")

    def test_4_imprime(self):
        """Imprimes el mensaje"""
        self.assertEqual(lines(output), ["7 + 5 = 12"], "Debes imprimir solo: 7 + 5 = 12")

    def test_5_convierte(self):
        """Conviertes con int()"""
        self.assertGreaterEqual(count_calls("int"), 2, "Usa int() para convertir a y b.")
`,
          solution: r`a = "7"
b = "5"

suma = int(a) + int(b)
es_par = suma % 2 == 0
texto = a + " + " + b + " = " + str(suma)
print(texto)
`,
        },
      },

      /* ───────────────────────── 1.4 ───────────────────────── */
      {
        id: "m1-l4",
        title: "Hablar con el usuario: input() y f-strings",
        minutes: 10,
        goal: "Pedir datos al usuario y construir mensajes con ellos.",
        theory: `
<p>Hasta ahora tus programas no escuchan. Con ${c("input()")} Python <b>se detiene, muestra una pregunta y espera</b> a que la persona escriba y pulse Enter. Lo que escribe se guarda en una variable.</p>
${code(r`nombre = input("¿Cómo te llamas? ")
print("Mucho gusto,", nombre)`)}
<div class="callout analogy"><b>Analogía</b><p>${c("input()")} es la ventanilla de un banco: haces una pregunta, esperas y te entregan un papelito con la respuesta. Ese papelito <b>siempre es texto</b>, aunque la persona haya escrito un número.</p></div>

<h2>input() siempre devuelve texto</h2>
<p>Si necesitas un número, conviértelo en el momento:</p>
${code(r`edad = int(input("¿Cuántos años tienes? "))
print(edad + 1)`)}
<p>Si la persona escribe algo que no es un número, ${c("int()")} fallará con un <i>ValueError</i>. Más adelante aprenderás a manejar eso.</p>

<h2>f-strings: plantillas con huecos</h2>
<p>Una <b>f-string</b> es un texto con una ${c("f")} delante. Dentro puedes poner variables o cálculos entre llaves ${c("{ }")} y Python los rellena.</p>
${code(r`nombre = "Ana"
edad = 30
print(f"Hola, {nombre}. El año que viene tendrás {edad + 1} años.")`)}
<div class="callout tip"><b>Consejo</b><p>Las f-strings son más limpias que pegar con ${c("+")} y no necesitas ${c("str()")}: Python convierte los números por ti.</p></div>
<div class="callout warn"><b>En esta app</b><p>Cuando tu programa pida un dato, aparecerá un campo de texto debajo de la consola. Escribe y toca <i>Enviar</i>.</p></div>`,
        example: {
          note: "Ejecútalo y responde en el campo que aparece bajo la consola.",
          code: r`nombre = input("¿Cómo te llamas? ")
edad = int(input("¿Cuántos años tienes? "))
print(f"Hola, {nombre}. El año que viene tendrás {edad + 1} años.")
`,
        },
        challenge: {
          prompt: `<p>Pide el <b>nombre</b> y el <b>año de nacimiento</b> con <code>input()</code>. Luego imprime cuántos años tendrá la persona en 2030, con este formato exacto:</p>
${code(r`Hola, Ana. En 2030 tendrás 30 años.`)}
<p>(Para Ana, nacida en 2000.)</p>`,
          requirements: ["Usa input() dos veces: primero el nombre, después el año.", "Convierte el año con int().", "Imprime una sola línea con el formato indicado."],
          starter: `# Pide el nombre y el año de nacimiento con input()
# Luego imprime: Hola, <nombre>. En 2030 tendrás <edad> años.
`,
          hints: [
            "Guarda cada respuesta en una variable: <code>nombre = input(...)</code> y <code>anio = int(input(...))</code>.",
            "La edad en 2030 es <code>2030 - anio</code>.",
            "Usa una f-string: <code>print(f\"Hola, {nombre}. En 2030 tendrás {2030 - anio} años.\")</code>",
          ],
          tests: r`
def ultima(*entradas):
    ls = lines(run_with(*entradas))
    return ls[-1] if ls else ""

class Pruebas(unittest.TestCase):
    def test_1_ana(self):
        """Funciona con Ana, 2000"""
        self.assertEqual(ultima("Ana", "2000"), "Hola, Ana. En 2030 tendrás 30 años.", "Con Ana y 2000 debe imprimir: Hola, Ana. En 2030 tendrás 30 años.")

    def test_2_otro(self):
        """Funciona con otros datos (Luis, 1995)"""
        self.assertEqual(ultima("Luis", "1995"), "Hola, Luis. En 2030 tendrás 35 años.", "Con Luis y 1995 debe imprimir: Hola, Luis. En 2030 tendrás 35 años.")

    def test_3_inputs(self):
        """Pides dos datos con input()"""
        self.assertGreaterEqual(count_calls("input"), 2, "Usa input() para el nombre y para el año.")

    def test_4_int(self):
        """Conviertes el año con int()"""
        self.assertGreaterEqual(count_calls("int"), 1, "Convierte el año a número con int().")
`,
          solution: r`nombre = input("¿Cómo te llamas? ")
anio = int(input("¿En qué año naciste? "))
print(f"Hola, {nombre}. En 2030 tendrás {2030 - anio} años.")
`,
        },
      },

      /* ───────────────────────── 1.5 ───────────────────────── */
      {
        id: "m1-l5",
        title: "Proyecto: calculadora de propina",
        minutes: 12,
        goal: "Unir variables, conversión, input y f-strings en un programa útil.",
        theory: `
<p>Los programas pequeños casi siempre siguen el mismo patrón de tres pasos: <b>entrada → proceso → salida</b>.</p>
<div class="callout analogy"><b>Analogía</b><p>Como una receta: <b>ingredientes</b> (lo que pides con ${c("input()")}), <b>preparación</b> (los cálculos) y <b>plato servido</b> (lo que muestras con ${c("print()")}).</p></div>

<h2>Dar formato a los decimales</h2>
<p>Los cálculos con dinero producen decimales largos. Dentro de una f-string, ${c(":.2f")} muestra exactamente 2 decimales:</p>
${code(r`precio = 12.5
print(f"Total: ${D}{precio * 1.16:.2f}")   # Total: $14.50`)}
<p>Fíjate en que el símbolo ${c("$")} es solo un carácter más del texto.</p>

<h2>Cómo atacar un problema</h2>
<ul>
  <li><b>Entradas:</b> ¿qué datos necesito y de qué tipo son?</li>
  <li><b>Proceso:</b> ¿qué fórmulas conectan las entradas con el resultado?</li>
  <li><b>Salida:</b> ¿cómo debe verse lo que muestro?</li>
</ul>
<p>Escribe esos tres puntos como comentarios y luego ve rellenando el código línea a línea. Prueba con números sencillos que puedas verificar a mano.</p>
<div class="callout tip"><b>Consejo</b><p>Ejecuta tu programa con frecuencia, después de cada línea nueva. Es mucho más fácil encontrar un error cuando solo cambió una cosa.</p></div>`,
        example: {
          note: "Un convertidor de temperatura con el mismo patrón entrada → proceso → salida.",
          code: r`celsius = float(input("Temperatura en °C: "))
fahrenheit = celsius * 9 / 5 + 32
print(f"{celsius}°C equivalen a {fahrenheit:.1f}°F")
`,
        },
        challenge: {
          prompt: `<p>Escribe una calculadora de propina. Pide, en este orden:</p>
<ol><li>El valor de la <b>cuenta</b> (con decimales).</li><li>El <b>porcentaje de propina</b> (por ejemplo 10).</li><li>La cantidad de <b>personas</b> (entero).</li></ol>
<p>Y muestra estas tres líneas, siempre con 2 decimales. Para cuenta 100, propina 10 y 4 personas:</p>
${code(r`Propina: $10.00
Total: $110.00
Cada persona paga: $27.50`)}`,
          requirements: ["Usa float() para la cuenta y el porcentaje, int() para las personas.", "Propina = cuenta × porcentaje ÷ 100.", "Formatea con :.2f y escribe el símbolo $ delante."],
          starter: `# Entradas: cuenta, porcentaje de propina y personas

# Proceso: propina, total y lo que paga cada persona

# Salida: tres líneas con dos decimales
`,
          hints: [
            "Lee los tres datos: <code>cuenta = float(input(...))</code>, <code>porcentaje = float(input(...))</code> y <code>personas = int(input(...))</code>.",
            "<code>propina = cuenta * porcentaje / 100</code>, <code>total = cuenta + propina</code> y <code>por_persona = total / personas</code>.",
            "Imprime con f-strings, por ejemplo: <code>print(f\"Propina: ${propina:.2f}\")</code>. Haz lo mismo para las otras dos líneas.",
          ],
          tests: r`
def salida(*entradas):
    return lines(run_with(*entradas))[-3:]

class Pruebas(unittest.TestCase):
    def test_1_ejemplo(self):
        """Cuenta 100, propina 10 %, 4 personas"""
        self.assertEqual(salida("100", "10", "4"), ["Propina: $10.00", "Total: $110.00", "Cada persona paga: $27.50"], "Con 100, 10 y 4 la salida debe ser: Propina: $10.00 / Total: $110.00 / Cada persona paga: $27.50")

    def test_2_decimales(self):
        """Cuenta 86.40, propina 15 %, 3 personas"""
        self.assertEqual(salida("86.40", "15", "3"), ["Propina: $12.96", "Total: $99.36", "Cada persona paga: $33.12"], "Con 86.40, 15 y 3 revisa los decimales y el formato.")

    def test_3_sin_propina(self):
        """Propina 0 %, 2 personas"""
        self.assertEqual(salida("50", "0", "2"), ["Propina: $0.00", "Total: $50.00", "Cada persona paga: $25.00"], "Con 50, 0 y 2 debe mostrar 0.00 de propina.")

    def test_4_inputs(self):
        """Pides tres datos con input()"""
        self.assertGreaterEqual(count_calls("input"), 3, "Necesitas tres llamadas a input().")
`,
          solution: r`cuenta = float(input("Cuenta: "))
porcentaje = float(input("Porcentaje de propina: "))
personas = int(input("Personas: "))

propina = cuenta * porcentaje / 100
total = cuenta + propina
por_persona = total / personas

print(f"Propina: ${D}{propina:.2f}")
print(f"Total: ${D}{total:.2f}")
print(f"Cada persona paga: ${D}{por_persona:.2f}")
`,
        },
      },
    ],
  });
})();
