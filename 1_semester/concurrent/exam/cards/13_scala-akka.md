# Карточки — Лекция 13: Scala and Akka

<details>
<summary><b>Q:</b> How is Scala related to Java, and what does this mean for concurrency in Scala?</summary>

Scala **построена на Java** и выполняется на **JVM**. Любой скомпилированный Java-класс — это и Scala-класс, поэтому Java-библиотеки используются **без изменений**, меняется только синтаксис.

Следствие: в Scala доступны **все средства конкурентности Java** (потоки, ExecutorService, ForkJoinPool, parallel streams). Кроме того, у Scala есть **свои** средства: ExecutionContext, Future и Promise из `scala.concurrent`, библиотека Async. Важно: Scala Future — **другая реализация**, чем Java Future.

**EN:** Scala is built on Java and executed on the JVM; every compiled Java class is a Scala class. All Java concurrency features can be used in Scala, including functional features, parallel streams and libraries, which are used unchanged with Scala syntax. Scala also offers specific options for concurrency: ExecutionContext, Futures and Promises (different implementations from those in Java, in scala.concurrent).

</details>

<details>
<summary><b>Q:</b> Why are functional languages well suited for parallel processing?</summary>

В функциональном языке функции **не имеют побочных эффектов** (side effects): они не меняют общие переменные, а только вычисляют результат из аргументов.

Поэтому такую функцию можно применять к элементам **параллельно всегда**: копии не мешают друг другу, гонок данных нет. Пример: `(1 to 10).toList.par.map(_ + 42)` — `.par` делает параллельную коллекцию, и `map` идёт в нескольких потоках.

В языке с побочными эффектами это не так: параллельные вызовы могут менять одно и то же состояние.

**EN:** In a functional language, functions can have no side effects. That makes them ideal for parallel processing, for example `list.par.map(_ + 42)`: since the function can have no side effects, applying it in parallel is always possible; in a language with side effects this is not the case.

</details>

<details>
<summary><b>Q:</b> Explain the general purpose of a Future in Scala and how you obtain its result.</summary>

**Future** — результат, который **будет доступен позже**. `Future { ... }` запускает вычисление асинхронно (в потоке из **ExecutionContext**, обычно глобального на ForkJoinPool), а текущий поток сразу идёт дальше.

Результат можно получить:
- **опросом** (polling): `isCompleted` и `value` (`None`, потом `Some(Success(x))` или `Some(Failure(e))`). Плохо: поток крутится в цикле;
- **обратным вызовом** (callback): `onComplete { case Success(v) => ...; case Failure(e) => ... }`. Лучше: функция вызывается сама, когда Future готов;
- блокирующим `Await.result`.

**EN:** A future computation is a computation producing a Future object, which is a result which will be available later; `Future { ... }` is enough for a parallel execution. We can ask the Future if it is completed via isCompleted, and value gives None or Some, which is a Success or a Failure. Polling is not great; callbacks (onComplete) are the answer.

</details>

<details>
<summary><b>Q:</b> Polling vs callbacks: why are callbacks preferred for Futures, and what are their properties?</summary>

При **опросе** поток в цикле спрашивает `isCompleted` и спит или крутится. Он занят ожиданием и не делает полезной работы.

**Обратный вызов** регистрируют один раз (`onComplete`), и он сработает сам, когда Future завершится. Основной поток свободен.

Свойства: обратные вызовы (потенциально) выполняются **в другом потоке**, поэтому на один Future можно повесить **несколько** обратных вызовов, и они пойдут **параллельно** (пример Future4: два `onComplete` печатают разные имена потоков). Некоторые ошибки не приводят к `onComplete`, а проявляются в основном потоке.

**EN:** In polling we loop on isCompleted, which is not great. Callbacks are the answer: onComplete is called when the Future completes. Callbacks are (potentially at least) executed in a new thread, so we can install several callbacks and they will execute in parallel. Some errors will not lead to an onComplete, but will show up in the main thread.

</details>

<details>
<summary><b>Q:</b> Future vs Promise: what is the difference?</summary>

**Future** — сторона **чтения**: из него только получают результат (`onComplete`, `foreach`, `map`).

**Promise** — **другая сторона Future**, сторона **записи**: `p.success(r)` (или `tryComplete`) завершает связанный Future `p.future`.

Зачем: производитель может отдать результат **в момент, когда он готов**, и дальше заниматься своими делами, а потребитель получит его через `f.foreach`. Ещё пример: метод `or`, где два Future через `tryComplete` соревнуются за один Promise — побеждает первый, результат **недетерминирован**.

**EN:** A promise is the other side of a Future: the producer completes the promise with `p.success(r)` and continues doing something unrelated, the consumer reads the result from `p.future`, for example with `f.foreach`. With Promises we can also build a non-deterministic combination of Futures: both futures call `p tryComplete(x)` and the first one wins.

</details>

<details>
<summary><b>Q:</b> Why and how are Futures composed?</summary>

Часто новый результат зависит от других Future (курс валюты → покупка). Через **вложенные обратные вызовы** код быстро становится запутанным.

Композиция строит **новый Future** без блокировки:
- **`map`** соединяет Future и функцию в новый Future;
- **`flatMap`** или **for-выражение** соединяет **два** Future в новый (`for { usd <- usdQuote; chf <- chfQuote; if ... } yield buy(...)`).

Оба исходных Future идут одновременно, результат готов, когда готовы они оба. Код короче и читается как последовательный.

**EN:** There are cases where you want to compose futures to deliver a new future result. Instead of nesting callbacks, this can be written in a nicer fashion using the map function, which combines a future and a function into a future. To combine two futures into a new one needs a flatMap or a for comprehension.

</details>

<details>
<summary><b>Q:</b> What does the Async library offer compared to using Futures directly?</summary>

Библиотека **Async** — альтернатива прямой работе с Future, но **внутри она использует те же Future Scala**.

Блок **`async { ... }`** выполняется **асинхронно** и может содержать **несколько `await`** на Future: `async { await(future1) + await(future2) }`. Код выглядит последовательным, без `map`/`flatMap` и обратных вызовов, а вызывающий поток тем временем может делать что-то другое.

**EN:** The Async library is an alternative to using Futures directly; under the hood, it uses the Scala Futures. An async block is executed asynchronously and can contain several waits for Futures, for example `async { await(future1) + await(future2) }`, while we can do something else meanwhile.

</details>

<details>
<summary><b>Q:</b> Explain the basic concepts of Akka Streams.</summary>

**Akka streams** — средство **потоковой обработки** данных. Источником может быть почти что угодно (файл, сеть, события интерфейса, видео), обработка — в **функциональном стиле**, возможна **асинхронно**, всё **реактивно** (Reactive Manifesto).

Строительные блоки:
- **Source** — нет входа, один выход (производит элементы);
- **Flow** — один вход, один выход (обрабатывает);
- **Sink** — один вход, нет выхода (потребляет).

Вместе они образуют **RunnableGraph**. Поток обрабатывается не в главном потоке, а результат запуска — Future. Блоки **переиспользуемые и составные**.

**EN:** Akka offers a stream processing facility: sources can be almost anything, processing can be done in a functional way, asynchronous processing is possible, and Akka follows the Reactive Manifesto. A Source has no input and one output, a Flow has one input and one output (it processes elements), a Sink has one input and no output (it consumes elements); together they form a RunnableGraph. Streams are processed in a separate thread, and they are reusable and composable.

</details>

<details>
<summary><b>Q:</b> What is backpressure in asynchronous stream processing, and how does Akka handle it?</summary>

Когда стадии потока работают **асинхронно**, одна может производить элементы **быстрее**, чем следующая успевает их обработать. Это и есть ситуация **backpressure** (противодавление): быстрый источник надо сдерживать, иначе растут буферы и память.

Akka streams **управляет backpressure автоматически** (по крайней мере в стандартных случаях): медленный потребитель сообщает вверх по потоку, сколько элементов готов принять, и источник не выдаёт больше.

Чтобы стадии вообще шли асинхронно (в разных потоках), это нужно **явно указать**.

**EN:** If we do more than one processing step, we need to tell the stream to work asynchronously. The asynchronous working can lead to backpressure, when a stage produces faster than the next one consumes. Akka can manage backpressure automatically (at least in standard cases).

</details>
