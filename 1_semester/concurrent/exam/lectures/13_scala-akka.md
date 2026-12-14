# Лекция 13: Scala и Akka (Scala and Akka)

Слайды: session12.pdf

(На слайдах заголовок «Week 13: Scala and Akka», Stefan Kuhn.)

Пометка **[доп.]** означает короткое уточнение из общих знаний о Scala и Akka, которого нет на слайдах или которое там неточно.

Код примеров лекции лежит в `code/scalademo3/`: `Ball.scala`, `ImplConversion.scala`, `ParallelStream.scala`, `ExecutorTest.scala`, `ExecutorContextTest.scala`, `Future1.scala`, `Future2.scala`, `Future3.scala`, `Future4.scala`, `PromiseDemo.scala`, `Indeterministic.scala`, `AsyncDemo.scala` (и файл сборки `build.sbt`). Примеров для Akka streams в этой папке нет, код Akka ниже взят со слайдов.

---

## 1. Что такое Scala

- **Scala** — строго **статически типизированный** (statically typed) язык общего назначения, который поддерживает и **объектно-ориентированное** (object-oriented), и **функциональное** (functional) программирование.
  - EN: *Scala is "a strong statically typed general-purpose programming language which supports both object-oriented programming and functional programming".*
  - EN: *"Scala combines object-oriented and functional programming in one concise, high-level language."*
- Scala **построена на Java** и выполняется на **JVM** (Java Virtual Machine).
  - EN: *Built on Java. Executed on jvm.*
- Любую Java-программу можно превратить в Scala-программу, поменяв синтаксис. **Любой скомпилированный Java-класс — это и Scala-класс.**
  - EN: *Every Java program can become a scala program by changing syntax, every compiled Java class is a scala class.*

## 2. Чем Scala отличается от Java

- **Нет точек с запятой** (можно ставить, если хочется).
- Объявления переменных, параметров и функций выглядят иначе. **Конструкторы** тоже выглядят иначе.
- Синтаксис гибкий: например, точка при вызове метода **необязательна** (`list map f` вместо `list.map(f)`).
- **Всё — объект**, примитивных типов нет. Операторы вроде `+` — это **методы**.
  - EN: *Everything is an object (no primitives), operators like + are methods.*
- У Scala **своя библиотека времени выполнения** (runtime library), но Java-библиотеки тоже можно использовать.
- **Всё возвращает значение**, даже `if` и `for`.
  - EN: *Everything returns a value, including if and for.*
- Переменные объявляют через `var`, константы — через `val`.
- Удобные **диапазоны** (ranges) и генерация списков: `for (a <- 1 to 3; b <- 1 to 3)`, `(1 to 10).toList`.
- **Вывод типов** (type inference): типы часто не пишут, поэтому язык ощущается почти как динамически типизированный.
  - EN: *Types are inferred, giving it a feel of dynamic typing.*
- Продвинутые функциональные возможности: **каррирование** (currying), **ленивые вычисления** (lazy evaluation).
- **Функции — это объекты.**
- Методы `apply` выглядят как конструкторы: `List(1, 2, 3)` на самом деле вызывает `List.apply(1, 2, 3)`.
  - EN: *Functions are objects. Apply methods look like constructors.*

## 3. Трейты (traits) и примешивание (mixin)

- **Трейты** (traits) дают **множественное наследование** и **примешивание** (mixing), причём примешать трейт можно **прямо при создании объекта**.
  - EN: *Traits allow multiple inheritance and mixing (even at the point of instantiation).*

Пример `Ball.scala`:
```scala
class Ball {
  def properties(): List[String] = List()
  override def toString() = "It's a" +
    properties.mkString(" ", ", ", " ") +
    "ball"
}

trait Red extends Ball {
  override def properties() = super.properties ::: List("red")
}

trait Shiny extends Ball {
  override def properties() = super.properties ::: List("shiny")
}

object Balls {
  def main(args: Array[String]) {
    val myBall = new Ball with Shiny with Red
    println(myBall) // It's a shiny, red ball
  }
}
```
- `:::` склеивает два списка. Каждый трейт берёт список свойств «от родителя» через `super` и добавляет своё.
- Объект создаётся как `new Ball with Shiny with Red`: трейты примешаны в момент создания, отдельного класса `ShinyRedBall` нет.
- **[доп.]** `super` в трейте указывает не на `Ball` напрямую, а на предыдущий трейт в цепочке примешивания (линеаризация, linearization). Поэтому вызов идёт Red → Shiny → Ball, а свойства добавляются в обратном порядке: сначала `shiny`, потом `red`.

<svg class="bd" viewBox="0 0 620 195" width="620" role="img" aria-label="trait linearization call chain"><text x="10" y="18" class="tb">new Ball with Shiny with Red: вызов properties()</text><rect x="20" y="30" width="160" height="36" class="box"/><text x="100" y="53" class="t tc">Red.properties</text><rect x="230" y="30" width="160" height="36" class="box"/><text x="310" y="53" class="t tc">Shiny.properties</text><rect x="440" y="30" width="160" height="36" class="box"/><text x="520" y="53" class="t tc">Ball.properties</text><line x1="180" y1="48" x2="226" y2="48" class="arr"/><text x="205" y="42" class="ts tc">super</text><line x1="390" y1="48" x2="436" y2="48" class="arr"/><text x="415" y="42" class="ts tc">super</text><line x1="520" y1="66" x2="520" y2="106" class="arr"/><rect x="20" y="110" width="160" height="30" class="box3"/><text x="100" y="130" class="t tc">List(shiny, red)</text><rect x="230" y="110" width="160" height="30" class="box3"/><text x="310" y="130" class="t tc">List(shiny)</text><rect x="440" y="110" width="160" height="30" class="box3"/><text x="520" y="130" class="t tc">List()</text><line x1="440" y1="125" x2="394" y2="125" class="arr"/><text x="415" y="158" class="ts tc">+ shiny</text><line x1="230" y1="125" x2="184" y2="125" class="arr"/><text x="205" y="158" class="ts tc">+ red</text><text x="100" y="185" class="ts tc">It's a shiny, red ball</text></svg>

*Рис.: вызов properties() идёт по цепочке super от последнего примешанного трейта к Ball, а свойства добавляются на обратном пути. Источник: своя схема*

## 4. Неявные преобразования (implicit conversion) и команды ОС

- В Scala есть **неявные преобразования** (implicit conversion): компилятор сам превращает значение в объект другого типа, у которого есть нужный метод.
  - EN: *Scala has implicit conversion.*
- Благодаря этому можно выполнять **команды операционной системы** прямо из строки (нужен `import sys.process._`):
  - `"ls".!` — выполнить команду;
  - `val result = "ls -al".!!` — выполнить и сохранить вывод в переменную;
  - `"ls".run()` — запустить команду, причём **параллельно** с программой (пример `ImplConversion.scala`).
- Важно: это **не многопоточность** (multi-threading), а **несколько процессов** (multiple processes).
  - EN: *There is also "ls".run() which is even parallel. But notice this is not multi-threading, it uses multiple processes.*
- **[доп.]** У `String` нет метода `!`. Импорт `sys.process._` добавляет неявное преобразование строки в объект процесса, у которого такой метод есть.

## 5. Конкурентность в Scala и функциональный стиль

- В Scala можно использовать **все средства конкурентности Java**: функциональные возможности, параллельные потоки данных (parallel streams), библиотеки. Синтаксис будет Scala, но сами библиотеки используются без изменений, ведь любой Java-класс доступен в Scala.
  - EN: *All Java concurrency features can be used in Scala. This includes functional features, parallel streams etc. This also includes libraries (the Scala Syntax would be used, but the libraries can be used unchanged, since every Java class can be used in Scala).*
- Кроме того, у Scala есть **свои средства** для конкурентности (ExecutionContext, Future, Promise, Async — см. ниже).
  - EN: *Scala also offers specific options for concurrency.*

### Функциональное программирование и параллельность
- В функциональном языке функции могут быть **без побочных эффектов** (side effects). Поэтому они **идеальны для параллельной обработки**.
  - EN: *In a functional language, functions can have no side effects. That makes them ideal for parallel processing.*
```scala
val list = (1 to 10).toList
println((list).par.map(_ + 42))
```
- `.par` превращает список в **параллельную коллекцию** (parallel collection), и `map` применяет функцию `_ + 42` к элементам в нескольких потоках.
- Раз у функции нет побочных эффектов, применять её параллельно **всегда можно**. В языке с побочными эффектами это не так: две параллельные копии могли бы, например, менять одну и ту же переменную.
  - EN: *Since x can have no side effects, applying it in parallel is always possible, in a language with side effects this is not the case.*
- В `ParallelStream.scala` ещё есть готовая параллельная коллекция `ParVector(1,2,3,4,5)`, к ней `map` применяется так же.
- **[доп.]** Это **параллелизм данных** (data parallelism): одна и та же операция над многими элементами. `_ + 42` — короткая запись функции `x => x + 42`.

## 6. ExecutionContext

### ExecutorService из Java (`ExecutorTest.scala`)
```scala
import java.util.concurrent._
object ExecutorTest extends App{
  val executor = new ForkJoinPool
  executor.execute(new Runnable {
    override def run(): Unit = print("in thread")
  })
  Thread.sleep(5000)
}
```
- Это обычный Java `ForkJoinPool`, только в синтаксисе Scala. Задача `Runnable` выполняется в потоке пула.

### ExecutionContext из Scala (`ExecutorContextTest.scala`)
- В Scala есть **ExecutionContext** — это **трейт**, и он даёт немного больше гибкости.
  - EN: *Scala has an ExecutionContext, which is a trait and offers some more flexibility.*
```scala
object ExecutorContextTest extends App{
  val executor = ExecutionContext.global
  executor.execute(new Runnable {
    override def run(): Unit = print("in thread")
  })
  Thread.sleep(5000)
}
```
- Здесь используется **глобальный ExecutionContext** (`ExecutionContext.global`), за которым стоит **ForkJoinPool**.
  - EN: *Here, we use the global ExecutionContext, which is an ExecutionContext backed by a ForkJoinPool.*
- ExecutionContext **активно используется вместе с Future**.
  - EN: *ExecutionContext is heavily used with futures.*
- **[доп.]** ExecutionContext решает, **в каком потоке** выполнится код (тело Future, обратный вызов). В примерах его подключают строкой `import ExecutionContext.Implicits.global` как неявный параметр.
- **[доп.]** `Thread.sleep(5000)` в конце нужен, чтобы основной поток не закончил программу раньше, чем задача успеет напечатать «in thread»: потоки глобального пула не держат программу живой.

## 7. Futures

### Что такое Future
- Конкурентность в Scala **во многом опирается на Future и Promise**.
  - EN: *Concurrency in Scala relies on Futures and promises a lot.*
- Это **другие реализации**, чем в Java. Они лежат в пакете `scala.concurrent`, поэтому `import scala.concurrent._` гарантирует, что используется нужная реализация.
  - EN: *Note there are different implementations from those in Java. They are in the package scala.concurrent.*
- **Будущее вычисление** (future computation, иногда тоже путано называют future) — вычисление, которое **производит объект Future**.
- **Future** (объект) — это **результат, который будет доступен позже**.
  - EN: *A future computation is a computation producing a Future (object). A Future (object) is a result which will be available later.*

### Создание Future
```scala
def apply[T](b: =>T)(implicit e: ExecutionContext): Future[T]
```
- Метод `apply` лежит в **объекте-компаньоне** (companion object) `Future`. Он принимает **вычисление, возвращающее T**, и возвращает `Future[T]`.
  - EN: *The apply method is in the Future companion object and takes a method returning T as a parameter, it returns a Future of type T.*
- Благодаря синтаксическому сахару достаточно написать `Future { println("Here I am") }` — и код выполнится **параллельно**.
  - EN: *Due to syntactic sugar, calling something like Future { println("Here I am") } is enough for a parallel execution.*
- **[доп.]** `b: =>T` — параметр «по имени» (by-name): блок не вычисляется при вызове `apply`, а передаётся внутрь и выполняется потом в потоке из ExecutionContext.

Пример `Future1.scala`:
```scala
object Future1 extends App{
  Future{
    println("Here I am")
  }
  println("Here I was")
  Thread.sleep(1000)
}
```
- Основной поток не ждёт Future, поэтому **[доп.]** «Here I was» обычно печатается раньше, чем «Here I am».

### Получение результата: опрос (polling)
- Если Future возвращает не `Unit`, нам интересен **результат**.
- `isCompleted` — готов ли Future.
- `value` — результат: `None` (ещё нет) или `Some[...]`. Если `Some`, внутри либо **`Failure`** (ошибка), либо **`Success[T]`** (значение).
  - EN: *We can ask the Future if it is completed or not via the isCompleted method. value gives the result. The result is None or Some[T]. If it is Some, it can be a Failure or a Success[T].*
- **[доп.]** Точный тип `value` — `Option[Try[T]]`: `Try` это либо `Success(x)`, либо `Failure(exception)`.

<svg class="bd" viewBox="0 0 620 175" width="620" role="img" aria-label="Future value states"><rect x="10" y="60" width="150" height="40" class="box"/><text x="85" y="85" class="t tc">Future { код }</text><rect x="210" y="60" width="170" height="40" class="box2"/><text x="295" y="77" class="t tc">value: None</text><text x="295" y="93" class="ts tc">isCompleted = false</text><rect x="440" y="15" width="170" height="40" class="box3"/><text x="525" y="40" class="t tc">Some(Success(x))</text><rect x="440" y="105" width="170" height="40" class="hl"/><text x="525" y="130" class="t tc">Some(Failure(e))</text><line x1="160" y1="80" x2="206" y2="80" class="arr"/><line x1="380" y1="72" x2="436" y2="38" class="arr"/><line x1="380" y1="88" x2="436" y2="122" class="arr-r"/><text x="384" y="40" class="ts">значение</text><text x="384" y="140" class="ts">исключение</text><text x="525" y="168" class="ts tc">isCompleted = true</text></svg>

*Рис.: пока вычисление идёт, value равно None; после завершения в нём лежит Success со значением или Failure с исключением. Источник: своя схема*

Пример со слайда (`Future2`, чтение файла с опросом):
```scala
object Future2 extends App{
  val fileresult = Future{
    Source.fromFile("C:\\tmp\\all0.mol")
  }
  while(!fileresult.isCompleted){
    Thread.sleep(100)
  }
  fileresult.value match {
    case Some(Success(x)) => x.getLines() foreach println
  }
}
```
- В файле `Future2.scala` цикл не спит, а печатает `fileresult.value` (много строк `None`), а потом достаёт результат через `fileresult.value.get.get` (первый `get` из `Some`, второй из `Success`).

## 8. Обратные вызовы (callbacks)

- В примере выше был **опрос** (polling). Это нехорошо: поток крутится в цикле и тратит время. Нужно что-то получше — и ответ: **обратные вызовы** (callbacks).
  - EN: *In the previous slide, we did polling. This is not great, we would want something nice. Callbacks are the answer.*

Пример `Future3.scala` (строки со вставкой значений в строку переписаны через `+`):
```scala
object Future3 extends App{
  val fileresult = Future {
    Source.fromFile("C:\\tmpu\\all0.mol")
  }

  fileresult onComplete {
    case Success(value) => println("Success: " + value)
    case Failure(exception) => println("Exception: " + exception.getMessage)
  }

  Await.result(fileresult, 5 seconds)
}
```
- `onComplete` регистрирует функцию, которая будет вызвана, **когда Future завершится**. Сопоставление с образцом (pattern matching) разбирает два случая: `Success` и `Failure`.
- В файле путь `C:\tmpu\...` (с опечаткой `tmpu`), поэтому файл не найдётся и сработает ветка `Failure`.
- В файле вместо `Thread.sleep` основной поток ждёт через `Await.result(fileresult, 5 seconds)`. **[доп.]** `Await.result` блокирует поток до результата и, если Future завершился ошибкой, **выбрасывает это исключение в вызывающем потоке**.

### Свойства обратных вызовов
- Обратные вызовы (по крайней мере потенциально) выполняются **в новом потоке**. Значит, можно повесить **несколько** обратных вызовов, и они выполнятся **параллельно**.
  - EN: *Callbacks are (potentially at least) executed in a new thread. This means we can install several callbacks and they will execute in parallel.*
- Пример `Future4.scala`: на один и тот же Future повешены два `onComplete`. Каждый печатает имя своего потока (`Thread.currentThread().getName()`) и ищет в строках файла своё слово (`"M  END"` и `"PUBCHEM"`), причём фильтрованные строки печатаются через `.par.foreach`.
```scala
fileresult onComplete {
  case Success(value) => println("Success:"+Thread.currentThread().getName());find(value.getLines().toList,"M  END")
}
fileresult onComplete {
  case Success(value) => println("Success:"+Thread.currentThread().getName());find(value.getLines().toList,"PUBCHEM")
}
```
- Некоторые ошибки **не приводят к onComplete**, а проявляются в основном потоке.
  - EN: *Some errors will not lead to an onComplete, but will show up in the main thread.*
- **[доп.]** Порядок выполнения нескольких обратных вызовов не гарантирован.

## 9. Композиция Future (composing futures)

- Бывает нужно **составить** из Future новый Future-результат.
  - EN: *There are cases where you want to compose futures to deliver a new future result.*

### Вложенные обратные вызовы (так неудобно)
```scala
val rateQuote = Future {
  connection.getCurrentValue(USD)
}
rateQuote onSuccess { case quote =>
  val purchase = Future {
    if (isProfitable(quote)) connection.buy(amount, quote)
    else throw new Exception("not profitable")
  }
  purchase onSuccess {
    case _ => println("Purchased " + amount + " USD")
  }
}
```
- Получаем курс, и **внутри** обратного вызова создаём второй Future для покупки, а в нём ещё один обратный вызов. Вложенность растёт.

### map: Future + функция → новый Future
- То же можно написать красивее через **`map`**: он **соединяет Future и функцию в новый Future**.
  - EN: *This can be written in a nicer fashion using the map function which combines a future and a function into a future.*
```scala
val purchase = rateQuote map {
  quote => if (isProfitable(quote)) connection.buy(amount, quote)
           else throw new Exception("not profitable")
}
purchase onSuccess {
  case _ => println("Purchased " + amount + " USD")
}
```
- **[доп.]** Если `rateQuote` или функция внутри `map` завершились ошибкой, `purchase` тоже будет `Failure`, и `onSuccess` не сработает.

### flatMap и for-выражение: два Future → один
- Чтобы **соединить два Future в новый**, нужен **`flatMap`** или **for-выражение** (for comprehension).
  - EN: *To combine two futures into a new one needs a flatMap or a for comprehension.*
```scala
val usdQuote = Future { connection.getCurrentValue(USD) }
val chfQuote = Future { connection.getCurrentValue(CHF) }

val purchase = for {
  usd <- usdQuote
  chf <- chfQuote
  if isProfitable(usd, chf)
} yield connection.buy(amount, chf)

purchase onSuccess {
  case _ => println("Purchased " + amount + " CHF")
}
```
- Оба курса запрашиваются **одновременно** (два Future созданы до `for`). `purchase` будет готов, когда готовы оба курса и условие выполнено.
- **[доп.]** for-выражение компилятор переписывает в цепочку `flatMap`/`map`/`withFilter`. Если условие `if` ложно, `purchase` завершится ошибкой (`NoSuchElementException`). `onSuccess` в новых версиях Scala устарел, вместо него используют `foreach` или `onComplete`.

<svg class="bd" viewBox="0 0 620 150" width="620" role="img" aria-label="for comprehension combining two futures"><rect x="10" y="15" width="140" height="34" class="box"/><text x="80" y="37" class="t tc">usdQuote</text><rect x="10" y="95" width="140" height="34" class="box"/><text x="80" y="117" class="t tc">chfQuote</text><rect x="210" y="45" width="200" height="54" class="box2"/><text x="310" y="67" class="ts tc">for { usd &lt;- ...; chf &lt;- ... }</text><text x="310" y="87" class="ts tc">if isProfitable  yield buy</text><rect x="470" y="55" width="140" height="34" class="box3"/><text x="540" y="77" class="t tc">purchase</text><line x1="150" y1="32" x2="206" y2="62" class="arr"/><line x1="150" y1="112" x2="206" y2="84" class="arr"/><line x1="410" y1="72" x2="466" y2="72" class="arr"/><text x="310" y="140" class="ts tc">оба Future идут одновременно, purchase готов после обоих</text></svg>

*Рис.: for-выражение соединяет два независимых Future в новый Future purchase без блокировки и без вложенных обратных вызовов. Источник: своя схема*

## 10. Promise

- **Promise** — это **другая сторона Future**. Future только **читают**, а в Promise **записывают** результат, и он появляется в связанном с ним Future.
  - EN: *A promise is the other side of a Future.*
```scala
val p = Promise[T]()
val f = p.future

val producer = Future {
  val r = produceSomething()
  p.success(r)
  continueDoingSomethingUnrelated()
}
val consumer = Future {
  startDoingSomething()
  f.foreach { r =>
    doSomethingWithResult()
  }
}
```
- **Производитель** (producer) вычисляет `r` и **завершает Promise** через `p.success(r)`, а потом спокойно продолжает свою работу. **Потребитель** (consumer) через `f.foreach` получает `r`, как только он появится.
- В `PromiseDemo.scala` то же самое на числах: производитель пишет `6+5`, потребитель печатает `11`. Производитель после `p.success` ещё спит 5 с и печатает `17`, то есть результат отдан **раньше конца** его работы.
- **[доп.]** Promise можно завершить **только один раз**: `success(x)` или `failure(e)`. Повторный вызов `success` выбросит исключение, а `trySuccess`/`tryComplete` просто вернёт `false`.

<svg class="bd" viewBox="0 0 620 150" width="620" role="img" aria-label="promise and future producer consumer"><rect x="10" y="50" width="170" height="44" class="box"/><text x="95" y="68" class="tb tc">producer</text><text x="95" y="86" class="ts tc">p.success(r)</text><rect x="230" y="20" width="160" height="36" class="box2"/><text x="310" y="43" class="t tc">Promise p: запись</text><rect x="230" y="90" width="160" height="36" class="box2"/><text x="310" y="113" class="t tc">f = p.future: чтение</text><line x1="310" y1="56" x2="310" y2="86" class="arr"/><rect x="440" y="50" width="170" height="44" class="box3"/><text x="525" y="68" class="tb tc">consumer</text><text x="525" y="86" class="ts tc">f.foreach { r =&gt; ... }</text><line x1="180" y1="62" x2="226" y2="40" class="arr"/><line x1="390" y1="108" x2="436" y2="80" class="arr"/><text x="310" y="145" class="ts tc">producer после success продолжает свою работу</text></svg>

*Рис.: производитель записывает результат в Promise, а потребитель читает его из связанного Future. Источник: своя схема*

### Недетерминированная комбинация Future (`Indeterministic.scala`)
- С помощью Promise можно построить **недетерминированную комбинацию** Future: «кто первым закончит».
  - EN: *We could use a future to build a non-deterministic combination of Futures.*
```scala
object Indeterministic extends App{
  implicit class FutureOps[T](val self:Future[T]) {
    def or(that: Future[T]): Future[T] = {
      val p=Promise[T]
      self.onComplete{case x => p tryComplete(x)}
      that.onComplete{case x => p tryComplete(x)}
      p.future
    }
  }
  def future1: Future[Int] = Future.successful(40)
  def future2: Future[Int] = Future.successful(2)
  future1.or(future2).onComplete {case x => println(x)}
  Thread.sleep(1000)
}
```
- `implicit class` добавляет к любому `Future` новый метод `or` (снова неявное преобразование).
- Оба Future пытаются завершить один и тот же Promise через `tryComplete`. **Успевает первый**, второй вызов уже ничего не меняет. Поэтому результат — `Success(40)` или `Success(2)`, заранее неизвестно какой.
- `Future.successful(x)` — уже завершённый Future со значением `x`.

<svg class="bd" viewBox="0 0 620 155" width="620" role="img" aria-label="or combinator race with promise"><rect x="10" y="15" width="130" height="34" class="box"/><text x="75" y="37" class="t tc">future1</text><text x="75" y="66" class="ts tc">первым: записан</text><rect x="10" y="95" width="130" height="34" class="box"/><text x="75" y="117" class="t tc">future2</text><text x="75" y="146" class="ts tc">вторым: false</text><rect x="250" y="50" width="160" height="44" class="box2"/><text x="330" y="68" class="t tc">Promise p</text><text x="330" y="86" class="ts tc">tryComplete(x)</text><line x1="140" y1="32" x2="246" y2="62" class="arr"/><line x1="140" y1="112" x2="246" y2="84" class="arr-r"/><rect x="470" y="55" width="140" height="34" class="box3"/><text x="540" y="77" class="t tc">p.future</text><line x1="410" y1="72" x2="466" y2="72" class="arr"/></svg>

*Рис.: метод or — оба Future пытаются завершить один Promise, записывается результат того, кто успел первым. Источник: своя схема*

## 11. Библиотека Async (async/await)

- Библиотека **Async** — альтернатива прямой работе с Future. **Внутри она использует те же Future Scala.**
  - EN: *The Async library is an alternative to using Futures directly. Under the hood, it uses the Scala Futures.*
- Блок **`async`** выполняется **асинхронно** и может содержать **несколько ожиданий** (`await`) Future.
  - EN: *An async block is executed asynchronously and can contain several waits for Futures.*
```scala
val future1: Future[Int] = Future.successful(40)
val future2: Future[Int] = Future.successful(2)
val asyncComputation = async {
  await(future1) + await(future2)
}
//we can do something else here
```
- Код внутри `async` выглядит **последовательным**, но основной поток не блокируется и может делать что-то ещё.
- В `AsyncDemo.scala` внутри `async` печатается `result` (`42`), а снаружи — «do something». Для библиотеки в `build.sbt` подключён `scala-async`.
- **[доп.]** Сам блок `async` возвращает `Future` (здесь `Future[Int]`). `await` разрешён только внутри `async` и не блокирует поток, а приостанавливает этот блок.

## 12. Итоги по Scala (summary)

- Scala **построена на Java**.
- Её **синтаксис** даёт удобные способы делать вещи.
- В библиотеке есть **хорошие дополнения**.
- Для многопоточности можно элегантно использовать **Future и Promise**.
  - EN: *Scala is built on Java. Its syntax offers nice ways to do things. The library has good additions. For multi-threading, Futures and Promises can be used elegantly.*

## 13. Распределённые системы в Java/Scala (distributed systems)

- До сих пор говорили о **многопоточности**: лёгкие процессы на **одном компьютере** (возможно, на других ядрах или процессорах).
- **Распределённые системы** (distributed systems), работающие **на нескольких машинах**, устроены немного иначе.
  - EN: *So far, we discussed multithreading - lightweight processes on the same computer (potentially other cores/CPUs). Distributed systems (running on several machines) are slightly different.*
- Исторически были популярны **RMI** (Remote Method Invocation, удалённый вызов методов) и **CORBA** (Common Object Request Broker Architecture). Обе **вышли из моды**.
- **RPC** (Remote Procedure Call, удалённый вызов процедур) в Java возможен, но реализаций **много, и они несовместимы**.

Что используют сегодня:
- обычная **поддержка сети**: прочитать файл с http(s)-сервера, открыть TCP/IP-сокет;
- **веб-сервисы на SOAP**: несколько лет назад их сильно продвигали, но на практике они так и не стали очень успешными (Java-библиотека **JAX-WS**);
- **RESTful веб-сервисы**: сейчас довольно популярны (пакет **JAX-RS** в Java);
- **облачные сервисы** (cloud services): Oracle Java Cloud Service, AWS SDK for Java, Google Cloud с поддержкой Java и многие другие;
- **агентные фреймворки** (agent frameworks), где **Akka** — доминирующий игрок. Для Akka есть и облачный фреймворк.
  - EN: *Agent frameworks (Akka being the dominant player). There is also a cloud framework for Akka.*
- **[доп.]** «Агенты» в Akka называются **акторами** (actors): независимые объекты, которые общаются только сообщениями. На слайдах лекции акторы подробно не разбираются, разбираются **Akka streams**.

## 14. Akka streams: идея и основные понятия

- Akka предлагает средство **потоковой обработки** (stream processing):
  - **источником** потока может быть почти что угодно: файл, сеть, события интерфейса, видео...
  - обработку можно делать в **функциональном стиле**;
  - возможна **асинхронная** обработка;
  - всё задумано очень **реактивным** (reactive): Akka следует **Reactive Manifesto** (reactivemanifesto.org).
  - EN: *Sources of a stream can be almost anything (file, network, ui events, video...). Processing can be done in a functional way. Asynchronous processing is possible. Everything is supposed to be very reactive - Akka follows the Reactive Manifesto.*
- **[доп.]** Reactive Manifesto описывает системы, которые быстро отвечают (responsive), устойчивы к сбоям (resilient), масштабируются под нагрузку (elastic) и основаны на сообщениях (message driven).

Основные понятия:
- **Source** — **нет входа, один выход** (производит элементы).
- **Flow** — **один вход и один выход** (обрабатывает элементы).
- **Sink** — **один вход, нет выхода** (потребляет элементы).
- Вместе они образуют **RunnableGraph** — граф, который можно запустить.
  - EN: *A Source has no input and one output. A Flow has one input and one output (it processes elements). A Sink has one input and no output (it consumes elements). Together, they form a RunnableGraph.*

<svg class="bd" viewBox="0 0 620 165" width="620" role="img" aria-label="akka streams source flow sink"><rect x="10" y="40" width="130" height="44" class="box"/><text x="75" y="58" class="t tc">Source</text><text x="75" y="76" class="ts tc">0 входов, 1 выход</text><rect x="170" y="40" width="130" height="44" class="box2"/><text x="235" y="58" class="t tc">Flow</text><text x="235" y="76" class="ts tc">1 вход, 1 выход</text><rect x="330" y="40" width="130" height="44" class="box2"/><text x="395" y="58" class="t tc">Flow</text><text x="395" y="76" class="ts tc">map, scan, filter</text><rect x="490" y="40" width="120" height="44" class="box3"/><text x="550" y="58" class="t tc">Sink</text><text x="550" y="76" class="ts tc">1 вход, 0 выходов</text><line x1="140" y1="62" x2="166" y2="62" class="arr"/><line x1="300" y1="62" x2="326" y2="62" class="arr"/><line x1="460" y1="62" x2="486" y2="62" class="arr"/><text x="310" y="22" class="ts tc">элементы идут вниз по потоку</text><line x1="10" y1="100" x2="610" y2="100" class="dash"/><text x="310" y="118" class="ts tc">всё вместе: RunnableGraph, запускается через run / runWith / runForeach</text><line x1="550" y1="138" x2="70" y2="138" class="arr-r"/><text x="310" y="157" class="ts tc">спрос идёт вверх по потоку: backpressure</text></svg>

*Рис.: Source, Flow и Sink, соединённые в RunnableGraph; обратная стрелка показывает backpressure — медленный потребитель сдерживает источник (слайд 32 и [доп.]). Источник: своя схема*

## 15. Akka streams: пример с потоками (threads) и файлом

```scala
implicit val system: ActorSystem = ActorSystem("OurSystem")
val source: Source[Int, NotUsed] = Source(1 to 100)

println(Thread.currentThread().getName)
val done: Future[Done] = source.runForeach(i =>
  println(Thread.currentThread().getName()+" "+i))

val factorials = source.scan(BigInt(1))((acc, next) => acc * next)

val result: Future[IOResult] =
  factorials.map(num => ByteString(num.toString + "\n")).
  runWith(FileIO.toPath(Paths.get("factorials.txt")))

implicit val ec = system.dispatcher
result.onComplete(_ => system.terminate())
```
(Строка `ByteString(...)` на слайде написана со вставкой значения в строку, здесь переписана через `+`.)

Пояснения со слайда:
- **ActorSystem** — система Akka, внутри которой всё работает.
- `Source(1 to 100)` — **создаём простой источник** (we create a simple source).
- Первая печать имени потока отвечает на вопрос «**какой поток главный?**» (which is the main thread?), печать внутри `runForeach` — «**в каком потоке идёт обработка?**» (which thread is processing happening in?).
- `source.scan(...)` — **строим источник из источника** (build source from source): `scan` выдаёт накопленные произведения 1, 1, 2, 6, 24... — то есть факториалы.
- `map(... ByteString ...)` и `runWith(FileIO.toPath(...))` — **преобразуем и пишем в файл** (convert and write to file).
- `system.terminate()` в `onComplete` — **завершаем систему Akka** (terminate akka system), когда запись закончена.
- Результат запуска — снова **Future** (`Future[Done]`, `Future[IOResult]`), к нему вешается обычный обратный вызов.
- Вывод: потоки данных (streams) обрабатываются **в отдельном потоке** (thread), а не в главном.
  - EN: *We have seen that streams are processed in a separate thread.*
- **[доп.]** Второй параметр типа в `Source[Int, NotUsed]` — «материализованное значение» (materialized value), то, что возвращает запуск графа. У `Source(1 to 100)` его нет (`NotUsed`).

## 16. Akka streams: асинхронность и backpressure

- Что будет, если стадий обработки **несколько**?
```scala
val completion = Source.single("Hello Stream World!\n")
  .map { s => println(Thread.currentThread().getName() + " " + s); s }
  .map { s => println(Thread.currentThread().getName() + " " + s); s }
  .runWith(Sink.foreach(s => println(Thread.currentThread().getName + " " + s)))
```
- Каждая стадия печатает имя своего потока. Чтобы стадии работали **асинхронно** (в разных потоках), это нужно **явно указать** (показано в демо на лекции).
  - EN: *What if we do more than one processing? We need to tell to work asynchronously.*
- **[доп.]** По умолчанию Akka **сливает** стадии в одну (operator fusion), и все `map` идут в одном потоке. Граница асинхронности ставится методом `.async` после стадии, например `.map { ... }.async`.
- Асинхронная работа может привести к **противодавлению** (backpressure). Akka умеет **управлять backpressure автоматически** (по крайней мере в стандартных случаях).
  - EN: *The asynchronous working can lead to backpressure. Akka can manage backpressure automatically (at least in standard cases).*
- **[доп.]** Backpressure — ситуация, когда источник производит быстрее, чем потребитель успевает обработать. В Akka streams потребитель сам сообщает вверх по потоку, сколько элементов он готов принять (спрос, demand), и источник не выдаёт больше. Так буферы не переполняются.

## 17. Akka streams: полезные примеры

### Вывести имя и содержимое всех файлов каталога
```scala
implicit val system: ActorSystem = ActorSystem("OurSystem")
val directory = "C:\\Users\\Stefan"
val fs = FileSystems.getDefault
val results: Future[Done] = Directory
  .ls(fs.getPath(directory)).filter(_.toFile.isFile).map({s=>println(s);s}).
  via(extractFileContentFromPath).runForeach(println(_))
implicit val ec = system.dispatcher
results.onComplete(_ => system.terminate())

private def extractFileContentFromPath: Flow[Path, String, NotUsed] =
  Flow[Path]
    .flatMapConcat(path => {
      FileIO.fromPath(path).reduce((a, b) => a ++ b)
    })
    .map(_.utf8String)
```
- `Directory.ls(...)` — **Source** путей в каталоге. `filter` оставляет только файлы, `map` печатает путь.
- `via(...)` подключает свой **Flow** `extractFileContentFromPath`: он превращает путь в содержимое файла (`FileIO.fromPath` читает куски байтов, `reduce` склеивает их, `utf8String` делает строку).
- `runForeach(println(_))` — **Sink**, который печатает содержимое.
- Flow — отдельный **переиспользуемый** кусок, его можно вставить в другой поток.

### Потоковый сервер для видео (streaming server)
```scala
val path = "test-video.mp4"
val file = new File(path)
val fileSize = file.length()
val range = rangeHeader.split("=")(1).split("-")
val start = range(0).toInt
val end = fileSize - 1
val headers = List(
  RawHeader("Content-Range", "bytes " + start + "-" + end + "/" + fileSize),
  RawHeader("Accept-Ranges", "bytes")
)
val fileSource: Source[ByteString, Future[IOResult]] = FileIO.fromPath(file.toPath, 1024, start)
val responseEntity = HttpEntity(MediaTypes.`video/mp4`, fileSource)
HttpResponse(StatusCodes.PartialContent, headers, responseEntity)
```
(Заголовки на слайде написаны со вставкой значений в строку, здесь переписаны через `+`.)
- Сервер отдаёт видеофайл **кусками**: из заголовка запроса `Range` берётся начальная позиция, `FileIO.fromPath(..., 1024, start)` — **Source**, читающий файл кусками по 1024 байта начиная с `start`.
- Этот Source прямо кладётся в тело HTTP-ответа (`HttpEntity`) с кодом **206 Partial Content**. Файл не читается в память целиком, а **течёт** клиенту.

## 18. Итоги по Akka (summary)

- Akka streams **упрощают** некоторые задачи.
- Они **переиспользуемые и составные** (reusable and composable).
- **Многопоточность и распределённость** возможны через инфраструктуру Akka.
- Akka даёт **реактивность** (reactiveness).
  - EN: *Akka stream make some tasks easy. They are reusable and composable. Multi-threading and distribution are possible using Akka infrastructure. Offers reactiveness.*

### Шпаргалка
| Конструкция | Суть |
|---|---|
| `new Ball with Shiny with Red` | примешать трейты при создании объекта |
| `"ls".!` / `"ls -al".!!` / `"ls".run()` | выполнить команду ОС / получить её вывод / запустить параллельно (процесс, не поток) |
| `list.par.map(f)` | параллельная коллекция, `f` без побочных эффектов |
| `ExecutionContext.global` | глобальный ExecutionContext на ForkJoinPool |
| `Future { ... }` | запустить вычисление асинхронно, получить `Future[T]` |
| `f.isCompleted` / `f.value` | готов ли Future / `None` или `Some(Success(x))` / `Some(Failure(e))` |
| `f onComplete { case Success(v) => ...; case Failure(e) => ... }` | обратный вызов по завершении |
| `Await.result(f, 5 seconds)` | блокирующее ожидание результата |
| `f map g` | Future + функция → новый Future |
| `for { a <- f1; b <- f2 } yield ...` / `flatMap` | два Future → новый Future |
| `Promise[T]()`, `p.future`, `p.success(x)`, `p.tryComplete(x)` | записываемая сторона Future |
| `Future.successful(x)` | уже завершённый Future |
| `async { await(f1) + await(f2) }` | последовательный на вид код поверх Future |
| `Source`, `Flow`, `Sink`, `RunnableGraph` | 0→1, 1→1, 1→0, собранный граф Akka streams |
| `runForeach`, `runWith(sink)` | запустить поток, результат — Future |
| `system.terminate()` | завершить ActorSystem |
