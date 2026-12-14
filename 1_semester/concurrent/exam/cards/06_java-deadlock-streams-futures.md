# Карточки — Лекция 06: Concurrency in Java — Deadlock, livelock, functional elements, parallel streams, futures and promises

<details>
<summary><b>Q:</b> What is a deadlock and why is it hard to deal with?</summary>

**Deadlock** — поток **никогда не завершается**, потому что навсегда заблокирован. Обычно это результат **взаимодействия двух и более потоков**: каждый держит один ресурс и ждёт ресурс, который держит другой.
- Классический пример — «перекрёстные» блокировки (crossed locks): T1 держит r2 и ждёт r1, T2 держит r1 и ждёт r2 ⇒ цикл ожидания, программа висит.
- Deadlock **не гарантирован**: зависит от тайминга. Если один поток успеет взять оба монитора, всё завершится.
- Поэтому его трудно найти: выполнение недетерминированное, отладка меняет тайминг (**Heisenbug**), а на практике deadlock трудно отличить от очень долгого потока.

**EN:** A deadlock is when a thread never finishes. Typically, deadlocks come from interaction of threads, so there is a deadlock typically in two or more threads; in the classic example the locks are "crossed": one thread holds r2 and waits for r1, the other holds r1 and waits for r2. In practice, it may be hard to distinguish a real deadlock from a thread taking very long, and since non-deterministic execution is common and debugging can change the result of the program ("Heisenbug"), the deadlock may or may not appear on a given run.

</details>

<details>
<summary><b>Q:</b> Which conditions must hold for a deadlock to occur?</summary>

Классические **условия Коффмана** — deadlock возможен, только если **все четыре** выполняются одновременно:
1. **Mutual exclusion** — ресурс может держать только один поток.
2. **Hold and wait** — поток держит один ресурс и ждёт другой.
3. **No preemption** — ресурс нельзя отнять силой.
4. **Circular wait** — потоки ждут друг друга по кругу.

Следствие: достаточно **сломать любое** условие. Например, единый порядок захвата locks убирает circular wait.

**EN:** A deadlock can only occur if mutual exclusion, hold and wait (a thread holds one resource and waits for another), no preemption (a resource cannot be taken away) and circular wait hold at the same time. Breaking any one of them prevents deadlock; for example, taking the locks in the same order in all threads breaks the circular wait. **[доп.]**

</details>

<details>
<summary><b>Q:</b> How can deadlocks be avoided?</summary>

Хорошие практики:
- Избегать **вложенной синхронизации** (nested synchronization), а лучше вообще нескольких синхронизаций в одном потоке.
- Если без неё нельзя — все потоки берут одни и те же locks **в одном порядке**; тогда цикл ожидания невозможен.
- Не делать **долгих задач** внутри synchronized, если им синхронизация не нужна.
- **Timeouts**: `join` с таймаутом, `tryLock` с таймаутом у объекта Lock. У `synchronized` таймаута нет. Но таймаут лишь маскирует проблему и может породить другие.

**EN:** Avoid nested synchronization (real use cases are rare); better, avoid multiple synchronizations in one thread. If needed, make sure multiple threads using the same locks do them in the same order: in the example, a change in order makes the deadlock impossible. Avoid doing long tasks in synchronized methods which do not need to be synchronized. Sometimes timeouts may help: a join can be combined with a timeout and the Lock object has a tryLock with timeout, while no timeout is possible for the synchronized keyword. Of course, just ignoring the issue may cause other problems.

</details>

<details>
<summary><b>Q:</b> Deadlock vs livelock: what is the difference?</summary>

- **Deadlock**: потоки **заблокированы** и ничего не делают.
- **Livelock**: поток **не заблокирован**, активно работает, но **прогресса нет** и он никогда не завершается.

Пример: два потока берут каждый свой lock, не могут получить чужой (`tryLock` неудачен), «вежливо» отпускают свой и повторяют в одном ритме — бесконечно уступают друг другу. Лечение: случайная задержка перед повтором, единый порядок захвата.

На практике чаще livelock — это бесконечный **повтор неудачного действия** (повторная отправка сообщения, повторный доступ к диску). Это проблема **error handling**, бывает и в однопоточных программах.

**EN:** A deadlock is when a thread never finishes because it is blocked. Livelock means that a thread never finishes, whilst it is not blocked; similar to the deadlock, this can be the case if two threads interact in a wrong way, e.g. each thread holds one lock, fails tryLock() on the other, releases its own lock and retries in the same rhythm. A lot more common in practice are situations where some sort of resources are repeatedly tried or erroneous actions are repeated ad infinitum; this is a problem of error handling, and it can also happen in non-multithreaded environments.

</details>

<details>
<summary><b>Q:</b> How can deadlocks and livelocks be detected in a running Java program?</summary>

Через **дамп потоков** (thread dump) и инструменты мониторинга JVM (например `jstack`, VisualVM).
- Deadlock: ищем потоки, **заблокированные долгое время** (BLOCKED).
- Livelock: поток не заблокирован, поэтому ищем потоки, которые **всё время активны в одних и тех же строках кода**. Это часто очень сложно.

Вывод: лучше **предотвращать** такие проблемы хорошими практиками, а инструменты — запасной путь.

**EN:** Java offers tools such as jstack, Java Mission Control, visualvm, jcmd and jconsole, which show thread information. For deadlocks we are looking for threads which are blocked over longer periods; for livelocks we use the same tools but watch out for threads active in similar lines of code all the time, which is often very tricky. There is good practice to minimize these problems, but if necessary, they need to be spotted using tools.

</details>

<details>
<summary><b>Q:</b> Why don't thread-safe objects solve every concurrency problem?</summary>

Потокобезопасный объект делает атомарным **каждый отдельный вызов**, но не **последовательность** вызовов.
- Пример **check-then-act**: `if (!list.contains("foo")) list.add("foo")` на synchronized-списке — два потока оба проходят проверку и оба добавляют ⇒ дубликат. Нужно синхронизировать всю связку.
- Другие ловушки: **менять объект, на котором синхронизируешься** (другие потоки будут синхронизироваться на новом объекте ⇒ нет взаимного исключения); много synchronized-методов на одном `this` блокируют друг друга без нужды; переменные, общие для потоков, без `volatile` дают несогласованные состояния.

**EN:** Race conditions are normally solved by synchronization or use of atomic objects. Using thread-safe objects is also useful, but don't assume they solve every problem: whilst the list is a thread-safe object, an if statement around contains and add can be a problem, because two threads can both pass the check. Further pitfalls: several synchronized methods all synchronize on the same object, which is often not desired; for inconsistent object states use volatile if several threads access a variable; and do not change the object you are synchronizing on.

</details>

<details>
<summary><b>Q:</b> What is functional programming and why does it make concurrency easier?</summary>

**Функциональное программирование** — стиль, где всё записано **чистыми функциями**: результат зависит **только от входа**, нет переменных состояния и **побочных эффектов** (side effects). Функции — **first-class citizens** (их можно передавать как данные: лямбды, ссылки на методы).

Почему это помогает: нет **общего изменяемого состояния** ⇒ нечего защищать locks ⇒ нет race conditions ⇒ работу легко делить между потоками. Haskell — чисто функциональный язык; Java (и Scala) имеют функциональные элементы.

**EN:** Functional programming is a programming style where everything is written in purely mathematical functions, where output is the result of input only, with no state variables or side effects. Functions are first class citizens, i.e. they are a data type. There are purely functional languages like Haskell, and Java has functional elements as well nowadays; we can use those elements to make concurrency easy, because without shared state there is nothing to synchronize.

</details>

<details>
<summary><b>Q:</b> What is a stream in Java and what does it mean that streams are lazy?</summary>

**Stream** — **обёртка вокруг источника данных** (List, массив, Supplier). Он **не хранит и не изменяет** данные, а даёт применять к ним функциональные операции (`filter`, `map`, `reduce`, ...). Это не I/O-поток.

**Laziness**: цепочка промежуточных операций (intermediate) ничего не считает, пока не вызвана **терминальная** операция; делается только нужная работа. Поэтому возможны даже **бесконечные** потоки (обрезанные `limit`). Исключение — `sorted()`: чтобы сортировать, нужно увидеть все элементы, поэтому она не ленивая.

**EN:** A stream is a wrapper round a data source, e.g. an array, a List or a user-implemented Supplier. It does not store data or manipulate them, but makes them available for functional-style operations; functional streams are not an I/O element. Evaluation is generally lazy, meaning only work needed is done, so there are also infinite streams. sorted() sorts the stream using a comparator and does not work lazy, because it needs all elements.

</details>

<details>
<summary><b>Q:</b> How do parallel streams work, and what must the programmer be careful about?</summary>

По умолчанию stream последовательный; `parallelStream()` делает его параллельным. Внутри — **fork/join framework** (common pool): **Spliterator** делит источник на куски, куски обрабатывают разные потоки, частичные результаты объединяются. Это **data parallelism** почти без кода.

Осторожно:
- **порядок не гарантирован** (`forEach` печатает в случайном порядке; нужен порядок — `forEachOrdered`);
- лямбды **не должны менять общее состояние** (например, `add` в общий ArrayList из `forEach` — race condition); результат собирать через `collect`.

**EN:** A Stream by default is not parallel, but it can be made parallel with parallelStream(). Streams use the fork/join framework for parallel execution; a Spliterator, basically an iterator over a chunk of the stream, is used for this, and normally there is no need to use it explicitly. In parallel, forEach() returns elements in random order, so use forEachOrdered() if order is needed, and lambdas in a parallel stream must not modify shared state; collect() puts the stream back into a List. Streams can make writing of parallel code very easy.

</details>

<details>
<summary><b>Q:</b> Why must the operation used in reduce be associative when the stream is parallel?</summary>

`reduce` **накапливает** элементы в одно значение одной операцией (например, сумма: identity 0 и `(a, b) -> a + b`).

В параллельном stream данные делятся на куски: каждый кусок сворачивается отдельно, потом частичные результаты объединяются. Порядок группировки зависит от разбиения, поэтому операция должна быть **ассоциативной** (сложение, max), а начальное значение (identity) — **нейтральным**. Иначе (например, вычитание или identity 1 для суммы) результат будет **зависеть от числа и размера кусков** — то есть меняться от запуска к запуску.

**EN:** reduce() performs an accumulator operation, e.g. reduce(0, (a, b) -> a + b) sums the elements. In a parallel stream the data is split into chunks that are reduced separately and then combined, so reduce() gives a correct result only with an associative operation and a neutral identity value; otherwise the result depends on how the stream is split. Map and reduce also gave the name to the MapReduce paradigm, which is something slightly different. **[доп.]**

</details>

<details>
<summary><b>Q:</b> Future vs CompletableFuture: what does CompletableFuture add and why is it useful?</summary>

**Future** — ссылка **только для чтения** на ещё не вычисленное значение: можно лишь ждать и прочитать результат (блокирующий `get`).

**CompletableFuture** — по сути **Promise** в Java (и тоже реализует Future). Добавляет:
- **ручное завершение** (`complete`) — результат может выставить любой код;
- **асинхронный запуск** задачи (`supplyAsync`);
- **callbacks** по завершению, как события, вместо блокирующего ожидания;
- **цепочки** зависимых асинхронных шагов (`thenCompose`) и **объединение** независимых (`thenCombine`, `allOf` для многих);
- **обработку ошибок** прямо в цепочке (`handle`, `exceptionally`).

Итог: мощно, но сложнее, чем обычный Future.

**EN:** A Future is a read-only reference to a yet-to-be-computed value; the value can be read once ready. A CompletableFuture is largely Java for a Promise, a more complex framework allowing different scenarios: it can be used as a normal future (it implements the future interface), it can execute a method asynchronously, potentially in parallel, and it is possible to define a function which is executed when it finished, similar to an event. We can chain executions (thenCompose), combine executions (thenCombine), wait for many with allOf, and there are various options for error handling, e.g. handle() gets either a result or an Exception and can return a new result. CompletableFutures are very powerful, but also complicated.

</details>

<details>
<summary><b>Q:</b> What are virtual threads and what kind of applications are they suited for?</summary>

**Virtual threads** (Project Loom) — **лёгкие потоки внутри JVM**. Их может быть очень много: они делят немногие потоки ОС, и пока виртуальный поток ждёт ввода-вывода, он не занимает поток ОС.
- Хорошо подходят для **IO-heavy** приложений (много одновременных ожиданий: сеть, диск).
- Хуже для **compute-intensive** задач: вычисления всё равно ограничены числом ядер.
- Рядом идея **structured concurrency** — упрощает зависимости между потоками и обработку ошибок.

**EN:** Project Loom is an attempt to overhaul concurrency support in Java. Central are virtual threads: these are lightweight threads within the Java VM, very suitable for IO-heavy applications, less so for compute intense problems. Structured concurrency eases thread dependencies and error handling.

</details>

<details>
<summary><b>Q:</b> Parallel streams, ExecutorService, fork/join or CompletableFuture: when to use which?</summary>

- **Parallel streams** — одна операция над элементами коллекции (data parallelism), без общего состояния; минимум кода.
- **ExecutorService** — набор **независимых задач** с явным управлением пулом потоков.
- **Fork/join** — рекурсивный **divide and conquer**.
- **CompletableFuture** — **асинхронные цепочки** зависимых шагов, объединение результатов, обработка ошибок; мощно, но сложно.

Общая мысль: чем выше уровень инструмента, тем меньше ручной синхронизации и меньше шансов на deadlock и race conditions.

**EN:** Streams can make writing of parallel code very easy when the same operation is applied to the data in a collection. ExecutorService allows easier execution of independent tasks with an explicit thread pool; fork/join has a built-in divide and conquer approach; CompletableFutures are yet another way to do concurrency in Java, suited to chains and combinations of asynchronous steps, very powerful, but also complicated. Concurrency introduces additional complexity, so higher-level tools that avoid manual locking help to minimize problems like deadlocks.

</details>
