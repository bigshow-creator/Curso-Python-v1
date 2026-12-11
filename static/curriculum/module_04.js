/* Módulo 4 · Funciones y modularidad */
(() => {
  const { raw: r, code, c } = PY;

  /* Ayuda común a las pruebas de este módulo: obtener una función del alumno. */
  const FN = r`
def fn(nombre):
    f = getattr(student, nombre, None)
    assert callable(f), "Define la función %s con def %s(...)." % (nombre, nombre)
    return f

def defs():
    return {n.name: n for n in ast.walk(ast.parse(source)) if isinstance(n, ast.FunctionDef)}
`;

  registerModule({
    id: "m4",
    number: 4,
    title: "Funciones y modularidad",
    subtitle: "Parámetros, *args/**kwargs, alcance y lambda",
    lessons: [
      /* ───────────────────────── 4.1 ───────────────────────── */
      {
        id: "m4-l1",
        title: "Tu primera función: def y return",
        minutes: 10,
        goal: "Empaquetar instrucciones con un nombre para reutilizarlas.",
        theory: `
<p>Cuando repites el mismo bloque de código en varios sitios, tienes un problema: si hay que corregirlo, hay que corregirlo en todos. La solución es una <b>función</b>: un bloque de código con nombre que puedes llamar cuantas veces quieras.</p>
<div class="callout analogy"><b>Analogía</b><p>Una función es una máquina de café: metes ingredientes (<b>parámetros</b>), ella hace el proceso por dentro y te entrega un resultado (<b>valor de retorno</b>). No necesitas saber cómo funciona por dentro para usarla.</p></div>
${code(r`def saludar(nombre):
    return "Hola, " + nombre + "!"

mensaje = saludar("Ana")    # llamar a la función
print(mensaje)              # Hola, Ana!`)}
<ul>
  <li>${c("def")} define la función; sigue su nombre, los parámetros entre paréntesis y los dos puntos ${c(":")}.</li>
  <li>El cuerpo va con sangría de 4 espacios.</li>
  <li>${c("return")} entrega un valor y <b>termina</b> la función.</li>
</ul>

<h2>print no es lo mismo que return</h2>
<p>Este es el malentendido más común. ${c("print")} <b>muestra</b> algo en pantalla; ${c("return")} <b>devuelve</b> el valor para que el resto del programa lo use.</p>
${code(r`def doble_print(n):
    print(n * 2)       # solo muestra; la función devuelve None

def doble_return(n):
    return n * 2       # entrega el valor

x = doble_return(5) + 1   # 11: se puede seguir usando
y = doble_print(5) + 1    # TypeError: None + 1`)}
<div class="callout warn"><b>Definir no es ejecutar</b><p>Escribir ${c("def")} solo crea la función. Nada ocurre hasta que la llamas con paréntesis: ${c("saludar(\"Ana\")")}. Y debes definirla <b>antes</b> de llamarla.</p></div>
<div class="callout tip"><b>Consejo</b><p>Una función hace <b>una</b> cosa y su nombre es un verbo claro: ${c("calcular_total")}, ${c("es_par")}. Si te cuesta nombrarla, probablemente hace demasiado.</p></div>`,
        example: {
          note: "Llama a la función con otros nombres. Después cambia return por print y observa qué se rompe.",
          code: r`def saludar(nombre):
    return "Hola, " + nombre + "!"

def cuadrado(n):
    return n * n

print(saludar("Ana"))
print(saludar("Luis"))
print(cuadrado(7) + 1)
`,
        },
        challenge: {
          prompt: `<p>Completa tres funciones. Todas deben <b>devolver</b> el resultado con <code>return</code> (no imprimirlo):</p>
<ul>
<li><code>cuadrado(n)</code>: devuelve <code>n</code> multiplicado por sí mismo.</li>
<li><code>es_par(n)</code>: devuelve <code>True</code> si <code>n</code> es par, si no <code>False</code>.</li>
<li><code>saludar(nombre)</code>: devuelve el texto <code>Hola, Ana!</code> (para <code>"Ana"</code>).</li>
</ul>`,
          requirements: ["Sustituye cada pass por el cuerpo de la función.", "Usa return en las tres."],
          starter: `def cuadrado(n):
    pass


def es_par(n):
    pass


def saludar(nombre):
    pass
`,
          hints: [
            "<code>pass</code> es un marcador que no hace nada: bórralo y escribe una línea con <code>return</code> y el valor.",
            "<code>cuadrado</code>: <code>return n * n</code>. <code>es_par</code>: la comparación <code>n % 2 == 0</code> ya es True o False, devuélvela directamente.",
            "<code>saludar</code>: <code>return \"Hola, \" + nombre + \"!\"</code> (o con f-string: <code>f\"Hola, {nombre}!\"</code>).",
          ],
          tests: FN + r`
class Pruebas(unittest.TestCase):
    def test_1_cuadrado(self):
        """cuadrado(4) es 16 y cuadrado(-3) es 9"""
        f = fn("cuadrado")
        self.assertEqual((f(4), f(-3)), (16, 9), "cuadrado(4) debe devolver 16 y cuadrado(-3) debe devolver 9; devolvió %r y %r. ¿Usaste return?" % (f(4), f(-3)))

    def test_2_es_par(self):
        """es_par(10) es True y es_par(7) es False"""
        f = fn("es_par")
        self.assertEqual((f(10), f(7)), (True, False), "es_par(10) debe ser True y es_par(7) False; devolvió %r y %r." % (f(10), f(7)))

    def test_3_cero(self):
        """es_par(0) es True"""
        self.assertIs(fn("es_par")(0), True, "El cero es par.")

    def test_4_saludar(self):
        """saludar("Ana") devuelve «Hola, Ana!»"""
        self.assertEqual(fn("saludar")("Ana"), "Hola, Ana!", "saludar('Ana') debe devolver exactamente: Hola, Ana!")

    def test_5_return(self):
        """Las tres funciones usan return"""
        d = defs()
        ok = all(any(isinstance(x, ast.Return) and x.value is not None for x in ast.walk(d[n])) for n in ("cuadrado", "es_par", "saludar") if n in d)
        self.assertTrue(ok and len(d) >= 3, "Cada función debe terminar con return valor.")
`,
          solution: r`def cuadrado(n):
    return n * n


def es_par(n):
    return n % 2 == 0


def saludar(nombre):
    return "Hola, " + nombre + "!"
`,
        },
      },

      /* ───────────────────────── 4.2 ───────────────────────── */
      {
        id: "m4-l2",
        title: "Parámetros: valores por defecto y nombrados",
        minutes: 11,
        goal: "Hacer funciones flexibles que se adaptan a cómo las llamas.",
        theory: `
<p>Una función puede recibir varios parámetros, y algunos pueden ser <b>opcionales</b> si les das un valor por defecto.</p>
${code(r`def precio_final(precio, iva=0.16):
    return round(precio * (1 + iva), 2)

print(precio_final(100))        # 116.0   (usa el iva por defecto)
print(precio_final(100, 0.10))  # 110.0   (iva = 0.10)`)}
<div class="callout analogy"><b>Analogía</b><p>Pedir un café: el tamaño y el azúcar tienen valores «de la casa». Si no dices nada, te dan el estándar; si quieres otra cosa, lo especificas.</p></div>

<h2>Argumentos posicionales y nombrados</h2>
<p>Puedes pasar los argumentos por posición o por nombre. Por nombre no importa el orden y el código se lee mejor:</p>
${code(r`def descuento(precio, porcentaje=10, redondear=True):
    total = precio * (1 - porcentaje / 100)
    return round(total, 2) if redondear else total

print(descuento(80))                       # 72.0
print(descuento(80, porcentaje=25))        # 60.0
print(descuento(precio=80, redondear=False))`)}
<p>Regla: los parámetros con valor por defecto van <b>después</b> de los obligatorios.</p>

<h2>Devolver varios valores</h2>
<p>Puedes devolver varios valores separados por comas: Python los empaqueta en una <b>tupla</b>, y tú los desempaquetas al recibirlos.</p>
${code(r`def extremos(numeros):
    return min(numeros), max(numeros)

bajo, alto = extremos([4, 9, 1, 7])
print(bajo, alto)     # 1 9`)}
<div class="callout warn"><b>Trampa famosa</b><p>Nunca uses una lista o diccionario como valor por defecto (${c("def f(x, lista=[])")}): se crea una sola vez y se comparte entre llamadas. Usa ${c("None")} y créala dentro de la función.</p></div>
<div class="callout tip"><b>Documenta</b><p>Un texto entre triples comillas justo después del ${c("def")} es la <b>docstring</b>: explica qué hace la función y la muestra ${c("help(funcion)")}.</p></div>`,
        example: {
          note: "Llama a la función de las tres formas y compara. Añade un parámetro propina=0.",
          code: r`def descuento(precio, porcentaje=10, redondear=True):
    """Devuelve el precio con descuento."""
    total = precio * (1 - porcentaje / 100)
    return round(total, 2) if redondear else total

print(descuento(80))
print(descuento(80, porcentaje=25))
print(descuento(precio=80, redondear=False))

def extremos(numeros):
    return min(numeros), max(numeros)

bajo, alto = extremos([4, 9, 1, 7])
print(bajo, alto)
`,
        },
        challenge: {
          prompt: `<p>Escribe dos funciones:</p>
<ul>
<li><code>precio_final(precio, descuento=0, iva=0.16)</code>: aplica primero el descuento (fracción, <code>0.1</code> = 10 %) y luego el IVA. Devuelve el resultado <b>redondeado a 2 decimales</b>. Ej.: <code>precio_final(100, 0.1)</code> → <code>104.4</code>.</li>
<li><code>min_max(lista)</code>: devuelve una tupla <code>(mínimo, máximo)</code> de la lista.</li>
</ul>`,
          requirements: ["descuento e iva deben tener valor por defecto.", "Usa round(valor, 2).", "min_max devuelve los dos valores con un solo return."],
          starter: `def precio_final(precio, descuento=0, iva=0.16):
    pass


def min_max(lista):
    pass
`,
          hints: [
            "El precio con descuento es <code>precio * (1 - descuento)</code>; luego se multiplica por <code>(1 + iva)</code>.",
            "Redondea al devolver: <code>return round(..., 2)</code>. Para min_max usa las funciones <code>min()</code> y <code>max()</code>.",
            "<code>return round(precio * (1 - descuento) * (1 + iva), 2)</code> y <code>return min(lista), max(lista)</code>.",
          ],
          tests: FN + r`
class Pruebas(unittest.TestCase):
    def test_1_defecto(self):
        """precio_final(100) → 116.0"""
        self.assertEqual(fn("precio_final")(100), 116.0, "Con solo el precio, el IVA por defecto es 0.16: 100 → 116.0.")

    def test_2_descuento(self):
        """precio_final(100, 0.1) → 104.4"""
        self.assertEqual(fn("precio_final")(100, 0.1), 104.4, "100 con 10 %% de descuento y 16 %% de IVA es 104.4; devolvió %r." % (fn("precio_final")(100, 0.1),))

    def test_3_nombrados(self):
        """Funciona con argumentos nombrados"""
        f = fn("precio_final")
        self.assertEqual((f(precio=200, descuento=0.5, iva=0.1), f(100, iva=0)), (110.0, 100.0), "Revisa el uso de los argumentos nombrados descuento e iva.")

    def test_4_min_max(self):
        """min_max([3, 1, 9, 4]) → (1, 9)"""
        self.assertEqual(fn("min_max")([3, 1, 9, 4]), (1, 9), "min_max debe devolver la tupla (mínimo, máximo).")

    def test_5_un_elemento(self):
        """min_max([5]) → (5, 5)"""
        self.assertEqual(fn("min_max")([5]), (5, 5), "Con un solo elemento, mínimo y máximo coinciden.")

    def test_6_valores_por_defecto(self):
        """descuento e iva tienen valor por defecto"""
        a = defs()["precio_final"].args
        self.assertGreaterEqual(len(a.defaults), 2, "Deja descuento=0 e iva=0.16 como valores por defecto.")
`,
          solution: r`def precio_final(precio, descuento=0, iva=0.16):
    return round(precio * (1 - descuento) * (1 + iva), 2)


def min_max(lista):
    return min(lista), max(lista)
`,
        },
      },

      /* ───────────────────────── 4.3 ───────────────────────── */
      {
        id: "m4-l3",
        title: "*args y **kwargs: argumentos flexibles",
        minutes: 11,
        goal: "Crear funciones que aceptan una cantidad variable de argumentos.",
        theory: `
<p>¿Cómo funciona ${c("print(1, 2, 3)")} y también ${c("print('a')")}? Acepta cualquier cantidad de argumentos. Tú puedes hacer lo mismo con ${c("*args")} y ${c("**kwargs")}.</p>

<h2>*args: argumentos posicionales extra</h2>
<p>Un parámetro con un asterisco recoge todos los argumentos sueltos en una <b>tupla</b>:</p>
${code(r`def sumar(*numeros):
    total = 0
    for n in numeros:
        total += n
    return total

print(sumar(1, 2))           # 3
print(sumar(4, 5, 6, 7))     # 22
print(sumar())               # 0`)}
<div class="callout analogy"><b>Analogía</b><p>${c("*args")} es una bolsa de supermercado sin límite: no importa cuántos productos traigas, todos van dentro de la misma bolsa.</p></div>

<h2>**kwargs: argumentos nombrados extra</h2>
<p>Con dos asteriscos se recogen los argumentos nombrados en un <b>diccionario</b>:</p>
${code(r`def ficha(**datos):
    for clave, valor in datos.items():
        print(clave, "->", valor)

ficha(nombre="Ana", edad=30, ciudad="Quito")`)}

<h2>Cómo se combinan</h2>
<p>El orden es: parámetros normales, ${c("*args")}, parámetros con defecto y por último ${c("**kwargs")}.</p>
${code(r`def registrar(evento, *detalles, nivel="info", **extra):
    print(evento, detalles, nivel, extra)

registrar("login", "web", "móvil", nivel="alto", usuario="ana")`)}
<p>Los asteriscos también sirven al <b>llamar</b>: ${c("sumar(*[1, 2, 3])")} reparte una lista como argumentos sueltos, y ${c("ficha(**diccionario)")} reparte un diccionario como argumentos nombrados.</p>

<h2>Unir texto: join</h2>
<p>${c('", ".join(lista_de_textos)')} pega los textos de una lista usando el separador. Los elementos deben ser texto:</p>
${code(r`partes = ["a=1", "b=2"]
print(", ".join(partes))     # a=1, b=2`)}
<div class="callout tip"><b>Los nombres son convención</b><p>${c("args")} y ${c("kwargs")} son nombres tradicionales; lo que importa son los asteriscos. Mejor usa nombres con sentido: ${c("*numeros")}, ${c("**opciones")}.</p></div>`,
        example: {
          note: "Llama a sumar con distintas cantidades de números. Añade tus propios datos a ficha().",
          code: r`def sumar(*numeros):
    return sum(numeros)

def ficha(**datos):
    return ", ".join([f"{k}={v}" for k, v in datos.items()])

print(sumar(1, 2))
print(sumar(4, 5, 6, 7))
print(ficha(nombre="Ana", edad=30))
`,
        },
        challenge: {
          prompt: `<p>Escribe tres funciones:</p>
<ul>
<li><code>sumar(*numeros)</code>: devuelve la suma de todos los números recibidos (<code>0</code> si no recibe ninguno).</li>
<li><code>promedio(*numeros)</code>: devuelve el promedio; si no recibe números, devuelve <code>0</code>.</li>
<li><code>ficha(**datos)</code>: devuelve un texto con los pares <code>clave=valor</code> separados por <code>", "</code>. Ej.: <code>ficha(nombre="Ana", edad=30)</code> → <code>"nombre=Ana, edad=30"</code>.</li>
</ul>`,
          requirements: ["Usa *numeros en sumar y promedio, y **datos en ficha.", "Todas devuelven con return."],
          starter: `def sumar(*numeros):
    pass


def promedio(*numeros):
    pass


def ficha(**datos):
    pass
`,
          hints: [
            "Dentro de la función, <code>numeros</code> es una tupla: puedes usar <code>sum(numeros)</code> y <code>len(numeros)</code>.",
            "En <code>promedio</code>, si <code>numeros</code> está vacío (<code>if not numeros:</code>) devuelve 0 antes de dividir.",
            "En <code>ficha</code>: <code>\", \".join([f\"{k}={v}\" for k, v in datos.items()])</code>.",
          ],
          tests: FN + r`
class Pruebas(unittest.TestCase):
    def test_1_sumar(self):
        """sumar(1, 2, 3) es 6 y sumar() es 0"""
        f = fn("sumar")
        self.assertEqual((f(1, 2, 3), f(), f(10)), (6, 0, 10), "sumar(1, 2, 3) debe ser 6, sumar() debe ser 0 y sumar(10) debe ser 10.")

    def test_2_promedio(self):
        """promedio(2, 4) es 3.0"""
        self.assertEqual(fn("promedio")(2, 4), 3.0, "El promedio de 2 y 4 es 3.0.")

    def test_3_promedio_vacio(self):
        """promedio() es 0 (sin dividir entre cero)"""
        self.assertEqual(fn("promedio")(), 0, "Sin números, promedio() debe devolver 0.")

    def test_4_ficha(self):
        """ficha(nombre="Ana", edad=30) → «nombre=Ana, edad=30»"""
        self.assertEqual(fn("ficha")(nombre="Ana", edad=30), "nombre=Ana, edad=30", "Debe devolver: nombre=Ana, edad=30")

    def test_5_ficha_vacia(self):
        """ficha() devuelve texto vacío"""
        self.assertEqual(fn("ficha")(), "", "Sin datos, ficha() devuelve ''.")

    def test_6_firma(self):
        """Usas *numeros y **datos en la definición"""
        d = defs()
        ok = all(n in d for n in ("sumar", "promedio", "ficha")) and d["sumar"].args.vararg is not None and d["promedio"].args.vararg is not None and d["ficha"].args.kwarg is not None
        self.assertTrue(ok, "sumar y promedio llevan *numeros; ficha lleva **datos.")
`,
          solution: r`def sumar(*numeros):
    return sum(numeros)


def promedio(*numeros):
    if not numeros:
        return 0
    return sum(numeros) / len(numeros)


def ficha(**datos):
    return ", ".join([f"{k}={v}" for k, v in datos.items()])
`,
        },
      },

      /* ───────────────────────── 4.4 ───────────────────────── */
      {
        id: "m4-l4",
        title: "Alcance: variables locales, globales y closures",
        minutes: 12,
        goal: "Entender dónde vive cada variable y crear funciones con memoria.",
        theory: `
<p>Las variables no son visibles desde cualquier sitio: viven en un <b>alcance</b> (<i>scope</i>). Lo que creas dentro de una función es <b>local</b> y desaparece al terminar.</p>
${code(r`def contar():
    pasos = 10        # local: solo existe aquí dentro
    return pasos

contar()
print(pasos)          # NameError: pasos no existe fuera`)}
<div class="callout analogy"><b>Analogía</b><p>Cada función es una habitación con las paredes de cristal opaco hacia afuera pero transparentes hacia dentro: desde dentro ves el pasillo (variables globales), pero desde el pasillo no ves lo que hay en la habitación.</p></div>

<h2>Reglas de búsqueda (LEGB)</h2>
<p>Cuando usas un nombre, Python lo busca en este orden: <b>L</b>ocal, función contenedora (<b>E</b>nclosing), <b>G</b>lobal y <b>B</b>uilt-in (${c("print")}, ${c("len")}…). Se queda con el primero que encuentra.</p>
${code(r`tasa = 0.16               # global

def con_iva(precio):
    return precio * (1 + tasa)   # lee la global sin problema`)}
<div class="callout warn"><b>Leer sí, asignar no</b><p>Si dentro de una función <b>asignas</b> a un nombre, Python crea una variable local nueva. Por eso ${c("total += 1")} sobre una global falla con <i>UnboundLocalError</i>. Se podría forzar con ${c("global total")}, pero es mala práctica: dificulta seguir el programa.</p></div>

<h2>Closures: funciones con memoria</h2>
<p>Una función puede crear y devolver otra función. La interna recuerda las variables de la función que la creó:</p>
${code(r`def crear_multiplicador(factor):
    def multiplicar(x):
        return x * factor      # recuerda factor
    return multiplicar

doble = crear_multiplicador(2)
triple = crear_multiplicador(3)
print(doble(10), triple(10))   # 20 30`)}
<p>Para <b>modificar</b> una variable de la función contenedora usa ${c("nonlocal")}:</p>
${code(r`def crear_cuenta():
    total = 0
    def sumar(n):
        nonlocal total
        total += n
        return total
    return sumar

caja = crear_cuenta()
print(caja(5), caja(3))        # 5 8`)}
<p>Cada llamada a ${c("crear_cuenta()")} crea su propio ${c("total")}: las cajas son independientes.</p>`,
        example: {
          note: "Crea dos cuentas distintas y comprueba que no comparten el total.",
          code: r`def crear_cuenta():
    total = 0
    def sumar(n):
        nonlocal total
        total += n
        return total
    return sumar

caja_a = crear_cuenta()
caja_b = crear_cuenta()
print(caja_a(5), caja_a(3))
print(caja_b(100))
`,
        },
        challenge: {
          prompt: `<p>Escribe la función <code>crear_contador(inicio=0)</code>. Devuelve <b>otra función</b> que, cada vez que se llama, aumenta el contador en 1 y devuelve el nuevo valor.</p>
${code(r`c1 = crear_contador()
c1()   # 1
c1()   # 2
c2 = crear_contador(10)
c2()   # 11
c1()   # 3  (c1 y c2 son independientes)`)}`,
          requirements: ["Usa nonlocal en la función interna.", "No uses global."],
          starter: `def crear_contador(inicio=0):
    pass
`,
          hints: [
            "Dentro de <code>crear_contador</code>, guarda <code>cuenta = inicio</code> y define una función interna <code>siguiente()</code>.",
            "En <code>siguiente</code> escribe <code>nonlocal cuenta</code>, súmale 1 y devuélvela.",
            "Termina <code>crear_contador</code> con <code>return siguiente</code> (sin paréntesis: devuelves la función, no su resultado).",
          ],
          tests: FN + r`
class Pruebas(unittest.TestCase):
    def test_1_cuenta(self):
        """Un contador nuevo cuenta 1, 2, 3"""
        c = fn("crear_contador")()
        self.assertTrue(callable(c), "crear_contador debe devolver una función (return siguiente, sin paréntesis).")
        self.assertEqual([c(), c(), c()], [1, 2, 3], "Cada llamada debe devolver el siguiente número: 1, 2, 3.")

    def test_2_inicio(self):
        """crear_contador(10) empieza en 11"""
        c = fn("crear_contador")(10)
        self.assertEqual([c(), c()], [11, 12], "Con inicio=10 las llamadas devuelven 11 y 12.")

    def test_3_independientes(self):
        """Dos contadores son independientes"""
        f = fn("crear_contador")
        a, b = f(), f()
        a(); a()
        self.assertEqual((a(), b()), (3, 1), "Cada contador debe tener su propia cuenta.")

    def test_4_nonlocal(self):
        """Usas nonlocal y no global"""
        self.assertTrue(uses("Nonlocal") and not uses("Global"), "Usa nonlocal dentro de la función interna y evita global.")
`,
          solution: r`def crear_contador(inicio=0):
    cuenta = inicio

    def siguiente():
        nonlocal cuenta
        cuenta += 1
        return cuenta

    return siguiente
`,
        },
      },

      /* ───────────────────────── 4.5 ───────────────────────── */
      {
        id: "m4-l5",
        title: "Lambda, funciones de orden superior y módulos",
        minutes: 14,
        goal: "Pasar funciones como datos y organizar el código en módulos.",
        theory: `
<p>En Python las funciones son valores como cualquier otro: puedes guardarlas en variables y pasarlas como argumento a otras funciones.</p>
${code(r`def doble(x):
    return x * 2

def aplicar(funcion, valores):
    return [funcion(v) for v in valores]

print(aplicar(doble, [1, 2, 3]))    # [2, 4, 6]`)}

<h2>lambda: funciones de una línea</h2>
<p>Una <b>lambda</b> es una función pequeña sin nombre: ${c("lambda parametros: expresion")}. Devuelve el valor de la expresión sin necesitar ${c("return")}.</p>
${code(r`doble = lambda x: x * 2
print(doble(5))                                # 10
print(aplicar(lambda x: x ** 2, [1, 2, 3]))    # [1, 4, 9]`)}
<div class="callout analogy"><b>Analogía</b><p>Una lambda es una nota adhesiva con una instrucción corta: no merece un cuaderno entero (${c("def")}), solo la necesitas aquí y ahora.</p></div>

<h2>Dónde brillan: key, filter y map</h2>
${code(r`palabras = ["pera", "uva", "fresa"]
print(sorted(palabras, key=lambda p: len(p)))   # ['uva', 'pera', 'fresa']

numeros = [1, 2, 3, 4, 5, 6]
print(list(filter(lambda n: n % 2 == 0, numeros)))   # [2, 4, 6]
print(list(map(lambda n: n * 10, numeros)))          # [10, 20, ...]`)}
<ul>
  <li>${c("sorted(lista, key=f)")} ordena según el valor que devuelve ${c("f")} para cada elemento.</li>
  <li>${c("filter(f, lista)")} conserva los elementos para los que ${c("f")} da True.</li>
  <li>${c("map(f, lista)")} aplica ${c("f")} a cada elemento.</li>
</ul>
<p>Estas dos últimas devuelven un iterador: envuélvelas en ${c("list(...)")}.</p>

<h2>Modularidad: dividir el código en archivos</h2>
<p>Cuando un programa crece, las funciones se agrupan en <b>módulos</b> (archivos ${c(".py")}) que se importan:</p>
${code(r`import math
from random import randint

print(math.sqrt(81))      # 9.0
print(randint(1, 6))      # dado aleatorio`)}
<p>Si guardas tus funciones en ${c("utilidades.py")}, otro archivo las usa con ${c("from utilidades import sumar")}. Y este patrón evita que un módulo ejecute código al ser importado:</p>
${code(r`def main():
    print("Programa principal")

if __name__ == "__main__":
    main()`)}
<div class="callout tip"><b>Cuándo lambda</b><p>Para funciones triviales y de un solo uso. Si necesita nombre, documentación o varias líneas, usa ${c("def")}.</p></div>`,
        example: {
          note: "Cambia el criterio de ordenación (por ejemplo, la última letra) y el filtro.",
          code: r`palabras = ["pera", "uva", "fresa", "kiwi"]
print(sorted(palabras, key=lambda p: len(p)))

numeros = [1, 2, 3, 4, 5, 6]
print(list(filter(lambda n: n % 2 == 0, numeros)))
print(list(map(lambda n: n * 10, numeros)))

import math
print(math.sqrt(81), math.pi)
`,
        },
        challenge: {
          prompt: `<p>Escribe tres funciones usando <b>lambda</b>:</p>
<ul>
<li><code>ordenar_por_longitud(palabras)</code>: devuelve una lista nueva ordenada de la palabra más corta a la más larga.</li>
<li><code>solo_pares(numeros)</code>: devuelve una lista con los números pares, usando <code>filter</code>.</li>
<li><code>aplicar(funcion, valores)</code>: devuelve una lista con <code>funcion</code> aplicada a cada valor.</li>
</ul>`,
          requirements: ["Usa lambda en ordenar_por_longitud y en solo_pares.", "Devuelve listas (no iteradores).", "No modifiques la lista original: sorted() devuelve una nueva."],
          starter: `def ordenar_por_longitud(palabras):
    pass


def solo_pares(numeros):
    pass


def aplicar(funcion, valores):
    pass
`,
          hints: [
            "<code>sorted(palabras, key=...)</code> ordena según lo que devuelve <code>key</code>. Aquí la clave es la longitud: <code>lambda p: len(p)</code>.",
            "<code>filter(lambda n: n % 2 == 0, numeros)</code> devuelve un iterador: envuélvelo con <code>list(...)</code>. En <code>aplicar</code> usa una comprensión de listas.",
            "<code>return sorted(palabras, key=lambda p: len(p))</code>, <code>return list(filter(lambda n: n % 2 == 0, numeros))</code> y <code>return [funcion(v) for v in valores]</code>.",
          ],
          tests: FN + r`
class Pruebas(unittest.TestCase):
    def test_1_longitud(self):
        """ordenar_por_longitud ordena de corta a larga"""
        self.assertEqual(fn("ordenar_por_longitud")(["pera", "fresa", "uva", "kiwi"]), ["uva", "pera", "kiwi", "fresa"], "Debe devolver ['uva', 'pera', 'kiwi', 'fresa'] (a igual longitud, se respeta el orden original).")

    def test_2_original(self):
        """No modifica la lista original"""
        datos = ["bb", "a"]
        fn("ordenar_por_longitud")(datos)
        self.assertEqual(datos, ["bb", "a"], "Usa sorted(), que no modifica la lista original, en lugar de .sort().")

    def test_3_pares(self):
        """solo_pares([1, 2, 3, 4, 6]) → [2, 4, 6]"""
        r_ = fn("solo_pares")([1, 2, 3, 4, 6])
        self.assertEqual(r_, [2, 4, 6], "Debe devolver una lista con [2, 4, 6]; devolvió %r (¿olvidaste list()?)." % (r_,))

    def test_4_aplicar(self):
        """aplicar(lambda x: x * 2, [1, 2, 3]) → [2, 4, 6]"""
        f = fn("aplicar")
        self.assertEqual((f(lambda x: x * 2, [1, 2, 3]), f(str.upper, ["a", "b"])), ([2, 4, 6], ["A", "B"]), "aplicar debe llamar a funcion con cada valor y devolver la lista de resultados.")

    def test_5_lambda(self):
        """Usas lambda al menos dos veces"""
        self.assertGreaterEqual(count_nodes("Lambda"), 2, "Usa lambda en ordenar_por_longitud y en solo_pares.")
`,
          solution: r`def ordenar_por_longitud(palabras):
    return sorted(palabras, key=lambda p: len(p))


def solo_pares(numeros):
    return list(filter(lambda n: n % 2 == 0, numeros))


def aplicar(funcion, valores):
    return [funcion(v) for v in valores]
`,
        },
      },
    ],
  });
})();
