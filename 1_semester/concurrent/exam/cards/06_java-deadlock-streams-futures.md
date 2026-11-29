# Карточки — Лекция 06: Concurrency in Java — Deadlock, livelock, functional elements, parallel streams, futures and promises

<details>
<summary><b>Q:</b> Что такое Heisenbug? / *What is a Heisenbug?*</summary>

Ошибка, которая исчезает или меняется при отладке — отладка меняет тайминг, а значит и поведение concurrent программы.

**EN:** Non-deterministic execution is common in concurrent programs, and debugging can change the result of the program; such a bug is called a "Heisenbug".

</details>

<details>
<summary><b>Q:</b> Определение deadlock (по слайдам). / *Definition of a deadlock (from the slides).*</summary>

Поток никогда не завершается (заблокирован навсегда). Обычно возникает при взаимодействии двух и более потоков; на практике трудно отличить от очень долгого потока.

**EN:** A deadlock is when a thread never finishes. In practice, it may be hard to distinguish a real deadlock from a thread taking very long. Typically, deadlocks come from interaction of threads, so there is a deadlock typically in two or more threads.

</details>

<details>
<summary><b>Q:</b> Четыре необходимых условия deadlock (Coffman)? / *What are the four necessary conditions for deadlock (Coffman)?*</summary>

1. Mutual exclusion.
2. Hold and wait — держит ресурс и ждёт другой.
3. No preemption — ресурс нельзя отобрать.
4. Circular wait — цикл ожидания.

Сломай любое — deadlock невозможен (не на слайдах, но стандартно).

**EN:** Mutual exclusion, hold and wait (a thread holds one resource and waits for another), no preemption (a resource cannot be taken away) and circular wait. If any one of them is broken, a deadlock is impossible. **[доп.]**

</details>

<details>
<summary><b>Q:</b> T1: `synchronized(r2){ sleep(100); synchronized(r1){...} }`, T2: `synchronized(r1){ sleep(100); synchronized(r2){...} }`. Что произойдёт? Гарантирован ли deadlock? / *What happens? Is the deadlock guaranteed to happen?*</summary>

Почти всегда: T1 держит r2 и ждёт r1, T2 держит r1 и ждёт r2 ⇒ deadlock, программа висит после "Thread 1: Locked r2" / "Thread 2: Locked r1". **Не гарантирован**: если один поток захватит оба монитора до того, как второй возьмёт первый — всё завершится. sleep лишь делает deadlock очень вероятным.

**EN:** In this classic example the locks are "crossed": T1 holds r2 and waits for r1, T2 holds r1 and waits for r2, so the program hangs. The deadlock is not guaranteed: if one thread gets both locks before the other starts, both finish; the sleep only makes it very likely. **[доп.]**

</details>

<details>
<summary><b>Q:</b> Как исправить crossed-locks deadlock? / *How can the crossed-locks deadlock be fixed?*</summary>

Захватывать locks **в одном и том же порядке** во всех потоках (оба: r1, затем r2) — тогда deadlock невозможен. Или избегать вложенной синхронизации.

**EN:** Make sure multiple threads using the same locks do them in the same order; in the example, a change in order makes the deadlock impossible. Alternatively, avoid nested synchronization.

</details>

<details>
<summary><b>Q:</b> Рекомендации по избежанию deadlock (по слайдам)? / *Recommendations for avoiding deadlocks (from the slides)?*</summary>

- Избегать nested synchronization; лучше — нескольких синхронизаций в одном потоке.
- Одинаковый порядок захвата locks.
- Не делать долгих задач в synchronized-методах, которым синхронизация не нужна.
- Timeouts: `join(timeout)`, `Lock.tryLock(timeout)`.

**EN:** Avoid nested synchronization (real use cases are rare), better avoid multiple synchronizations in one thread; if needed, make sure multiple threads using the same locks do them in the same order; avoid doing long tasks in synchronized methods which do not need to be synchronized. Sometimes timeouts may help: a join with a timeout, or tryLock with timeout on a Lock.

</details>

<details>
<summary><b>Q:</b> Можно ли задать timeout для synchronized? / *Is a timeout possible for synchronized?*</summary>

Нет. Таймаут есть у `Lock.tryLock(time, unit)` и `join(timeout)`.

**EN:** No timeout is possible for the synchronized keyword. The Lock object has a tryLock with timeout, and a join can be combined with a timeout.

</details>

<details>
<summary><b>Q:</b> Может ли deadlock возникнуть только из synchronized-методов (без явных synchronized-блоков)? / *Is it possible to get a deadlock from synchronized methods only?*</summary>

Да (искусственно): `A.methodA(B b){ b.last(); }`, `B.methodB(A a){ a.last(); }`, все synchronized. Поток 1: `a.methodA(b)` — держит монитор a, ждёт b. Поток 2: `b.methodB(a)` — держит b, ждёт a ⇒ возможен deadlock.

**EN:** Typically not from the code directly, but such code can be produced, as in the example DeadlockMethod, which is relatively artificial: one thread holds the monitor of a and waits for b, the other holds b and waits for a.

</details>

<details>
<summary><b>Q:</b> Как найти deadlock в Java-программе? / *How can a deadlock in a Java program be found?*</summary>

Thread dump и мониторинг: `jstack`, `jcmd`, `jconsole`, Java Mission Control (JMC), VisualVM; на Linux `kill -3 <pid>`. Ищем потоки, **заблокированные длительное время**.

**EN:** Java offers the jstack, Java Mission Control (JMC), visualvm, jcmd, and jconsole tools, and on Linux kill -3 also produces thread information. We are looking for threads which are blocked over longer periods.

</details>

<details>
<summary><b>Q:</b> Deadlock vs livelock?</summary>

- Deadlock: потоки **заблокированы** (Blocked/Waiting), ничего не делают.
- Livelock: поток **не заблокирован**, активно работает, но **без прогресса** (никогда не завершается).

**EN:** A deadlock is when a thread never finishes because it is blocked. Livelock means that a thread never finishes, whilst it is not blocked; similar to the deadlock, this can be the case if two threads interact in a wrong way.

</details>

<details>
<summary><b>Q:</b> Объясните LivelockWithLocks. / *Explain the LivelockWithLocks example.*</summary>

T1 берёт lock1, T2 — lock2; каждый спит 50 мс, затем `tryLock()` другого lock'а неудачен ⇒ отпускает свой и повторяет. Действуя синхронно, они бесконечно уступают друг другу ("cannot acquire lock2, releasing lock1."). Лечение: случайная задержка перед повтором, единый порядок захвата.

**EN:** T1 takes lock1 and T2 takes lock2; after 50 ms each fails tryLock() on the other lock, releases its own and retries. Acting in the same rhythm, they keep giving way to each other forever without being blocked. A random delay before retrying or one common lock order fixes it. **[доп.]**

</details>

<details>
<summary><b>Q:</b> Какой livelock чаще встречается на практике? / *Which kind of livelock is more common in practice?*</summary>

Бесконечные повторы неудачного действия: повторная отправка сообщения как единственный вариант, повтор неудачного доступа к диску. Это проблема **error handling**, бывает и в однопоточных программах.

**EN:** A lot more common in practice are situations where some sort of resources are repeatedly tried or erroneous actions are repeated ad infinitum, like sending of a message failing and being tried again as the only option, or disk access failing. This is a problem of error handling, and it can also happen in non-multithreaded environments.

</details>

<details>
<summary><b>Q:</b> Как обнаружить livelock? / *How can livelocks be detected?*</summary>

Те же инструменты, что для deadlock; искать потоки, постоянно активные в одних и тех же строках кода. Часто очень сложно.

**EN:** Same tools as for deadlocks; watch out for threads active in similar lines of code all the time. This is often very tricky.

</details>

<details>
<summary><b>Q:</b> Что не так: <code>List&lt;String&gt; list = Collections.synchronizedList(new ArrayList&lt;&gt;()); if (!list.contains("foo")) list.add("foo");</code> / *What is wrong here?*</summary>

Каждый вызов атомарен, но **связка check-then-act — нет**: два потока могут оба увидеть, что "foo" нет, и оба добавить ⇒ дубликат. Исправление: `synchronized (list) { if (!list.contains("foo")) list.add("foo"); }`.

**EN:** Using thread-safe objects is useful, but don't assume they solve every problem: whilst list here is a thread-safe object, the if statement can be a problem, because two threads can both pass the check and both add "foo". The fix is to synchronize on the list around the check and the add.

</details>

<details>
<summary><b>Q:</b> Что не так с `synchronized (foo) { foo = new Foo(); }`? / *What is wrong with this code?*</summary>

Меняется объект, на котором синхронизируются: другие потоки будут синхронизироваться на **новом** объекте ⇒ mutual exclusion теряется. Не менять монитор-объект (лучше `final` поле).

**EN:** Do not change the object you are synchronizing on: after the assignment other threads synchronize on a different object, so mutual exclusion is lost.

</details>

<details>
<summary><b>Q:</b> Почему плохо, когда много synchronized-методов класса синхронизируются на одном объекте? / *Why is it bad when many synchronized methods synchronize on the same object?*</summary>

Все они используют монитор `this` ⇒ независимые операции блокируют друг друга, теряется параллелизм. Часто лучше отдельные lock-объекты.

**EN:** Several synchronized methods all synchronize on the same object, which is often not desired: independent operations block each other, so separate lock objects are often better.

</details>

<details>
<summary><b>Q:</b> Как решаются race conditions (по слайдам "Other problems")? / *How are race conditions solved (slides "Other problems")?*</summary>

Синхронизация или atomic objects; thread-safe объекты полезны, но не решают всё; volatile для переменных, используемых несколькими потоками (inconsistent states).

**EN:** Synchronization or use of atomic objects is normally the solution for race conditions. Thread-safe objects are useful, but don't assume they solve every problem, and for inconsistent object states use volatile if several threads access a variable.

</details>

<details>
<summary><b>Q:</b> Что такое функциональное программирование и как оно помогает concurrency? / *What is functional programming and how does it help concurrency?*</summary>

Программа из чистых функций: выход зависит только от входа, нет состояния и side effects. Функции — first-class citizens. Нет shared mutable state ⇒ нет race conditions ⇒ легко распараллелить. Haskell — чисто функциональный; Scala — с функциональными элементами.

**EN:** Functional programming is a programming style where everything is written in purely mathematical functions, where output is the result of input only, with no state variables or side effects, and functions are first class citizens. Java has functional elements as well, and we can use them to make concurrency easy.

</details>

<details>
<summary><b>Q:</b> Что такое Stream в Java? Хранит ли он данные? / *What is a Stream in Java? Does it store data?*</summary>

Обёртка вокруг источника данных (List, массив, Supplier...), делающая его доступным для функциональных операций. Данные **не хранит и не изменяет**. Не путать с I/O-streams.

**EN:** A stream is wrapper round a data source. It does not store data or manipulate them, but makes them available for functional-style operations. Functional streams are not an I/O element, but they can be used with files.

</details>

<details>
<summary><b>Q:</b> Что значит, что streams lazy? Какая операция не lazy? / *What does it mean that streams are lazy? Which operation is not lazy?*</summary>

Вычисляется только необходимое и только при terminal operation (поэтому возможны бесконечные `Stream.iterate(2, i -> i*2)` с `limit`). `sorted()` не lazy — нужно увидеть все элементы.

**EN:** Evaluation is generally lazy, meaning only work needed is done, so there can also be infinite streams. sorted() sorts the stream using a comparator, and this does not work lazy.

</details>

<details>
<summary><b>Q:</b> Как сделать stream параллельным? Что используется внутри? / *How can a stream be made parallel? What is used inside?*</summary>

`list.parallelStream()` (или `.parallel()`). Внутри — **fork/join framework** (common pool); данные делит **Spliterator** (итератор по chunk'у).

**EN:** A Stream by default is not parallel, but it can be made parallel with parallelStream(). Streams use the fork/join framework for parallel execution, and a Spliterator, basically an iterator over a chunk of the stream, is used for this.

</details>

<details>
<summary><b>Q:</b> `Arrays.asList(1,2,3,4).parallelStream().forEach(System.out::println)` — в каком порядке? / *In which order are the elements printed?*</summary>

В **произвольном** (недетерминированном). Для исходного порядка — `forEachOrdered()`.

**EN:** forEach() returns elements in random order in parallel; use forEachOrdered() if order is needed.

</details>

<details>
<summary><b>Q:</b> map vs flatMap?</summary>

- `map` — 1 элемент → 1 элемент.
- `flatMap` — 1 элемент → stream из 0..n элементов, результат "сплющивается" (`Stream<List<String>>` → `Stream<String>`).

**EN:** map() produces a new stream after applying a function to each element of the original stream. flatMap() removes a "layer" from a data structure like Stream<List<String>>; it can also take functions which return more than one value and produce a new flat stream.

</details>

<details>
<summary><b>Q:</b> forEach vs peek?</summary>

Оба применяют функцию к каждому элементу, но `forEach` — terminal (завершает stream), `peek` — intermediate (stream продолжается; удобно для отладки).

**EN:** foreach() applies a function to each element, and peek() is like foreach, but it doesn't terminate the stream.

</details>

<details>
<summary><b>Q:</b> Что вернёт `IntStream.of(1,2,3,4).flatMap(v -> Arrays.asList(v*v, v*v*v, v+1).stream().mapToInt(Integer::intValue))`? / *What does this return?*</summary>

1, 1, 2, 4, 8, 3, 9, 27, 4, 16, 64, 5.

**EN:** For each value v, flatMap produces v*v, v*v*v and v+1 and flattens them into one stream: 1, 1, 2, 4, 8, 3, 9, 27, 4, 16, 64, 5. **[доп.]**

</details>

<details>
<summary><b>Q:</b> `Arrays.asList(1,2,3,4,5).stream().reduce(0, (a,b) -> a+b)` — результат? Что важно для reduce в parallel? / *What is the result? What matters for reduce in parallel?*</summary>

15. В parallel stream операция должна быть **ассоциативной**, а identity (0) — нейтральным, иначе результат зависит от разбиения.

**EN:** reduce() performs an accumulator operation, so the result is 15. In a parallel stream the operation must be associative and the identity value neutral, otherwise the result depends on how the stream is split. **[доп.]**

</details>

<details>
<summary><b>Q:</b> Что не так: <code>List&lt;Integer&gt; out = new ArrayList&lt;&gt;(); nums.parallelStream().map(x -&gt; x*2).forEach(out::add);</code> / *What is wrong here?*</summary>

Side effect в общий не thread-safe ArrayList из нескольких потоков ⇒ race condition (потерянные элементы, исключения), плюс порядок произволен. Правильно: `.collect(Collectors.toList())`.

**EN:** Several threads add to a shared ArrayList that is not thread-safe, which is a race condition (lost elements, exceptions), and the order is random. collect() should be used to put the stream back into a List. **[доп.]**

</details>

<details>
<summary><b>Q:</b> Что такое Future / Promise / Delay / Deferred? / *What is a Future / Promise / Delay / Deferred?*</summary>

По сути одно и то же (детали зависят от языка): объект-**placeholder для результата, который ещё не готов**. Используются в concurrency, сетевых операциях и т.д.

**EN:** Future, Promise, Delay or Deferred largely refers to the same thing; the exact meaning depends on context. They mean a mechanism where an object serves as a placeholder for a result yet to arrive, and are often used with concurrency, but also network operations.

</details>

<details>
<summary><b>Q:</b> Future vs CompletableFuture?</summary>

- **Future** (Java 5): read-only ссылка на ещё не вычисленное значение; только `get/isDone/cancel`.
- **CompletableFuture** (Java 8): Java-аналог **Promise** — можно завершить вручную (`complete()`), строить цепочки (`thenApply`, `thenCompose`, `thenCombine`, `allOf`), обрабатывать ошибки. Реализует Future.

**EN:** A Future (Java 5) is a read-only reference to a yet-to-be-computed value; the values can be read once ready. A CompletableFuture (Java 8, largely Java for a Promise) is a more complex framework allowing different scenarios; it can be used as a normal future, since it implements the future interface.

</details>

<details>
<summary><b>Q:</b> Как запустить задачу асинхронно через CompletableFuture и получить результат? / *How can a task be run asynchronously with CompletableFuture and its result obtained?*</summary>

```java
CompletableFuture<String> f = CompletableFuture.supplyAsync(() -> "Hello");
f.get();   // "Hello"
```

**EN:** A CompletableFuture can be used to execute a method asynchronously, potentially in parallel, with supplyAsync(); the result is then read with get().

</details>

<details>
<summary><b>Q:</b> thenApply vs thenAccept vs thenRun?</summary>

- `thenApply(fn)` — преобразует результат, возвращает новый CompletableFuture с значением.
- `thenAccept(consumer)` — получает результат, ничего не возвращает.
- `thenRun(runnable)` — не получает результат и ничего не возвращает.

**EN:** It is possible to define a function which is executed when the CompletableFuture finished, similar to an event. thenApply returns a value (a new CompletableFuture), thenRun and thenAccept don't.

</details>

<details>
<summary><b>Q:</b> thenApply vs thenCompose?</summary>

- `thenApply(s -> s + " World")` — функция возвращает значение.
- `thenCompose(s -> CompletableFuture.supplyAsync(() -> s + " World"))` — функция возвращает CompletableFuture; результат "сплющивается" (без `CF<CF<String>>`) — цепочка асинхронных шагов.

**EN:** thenApply applies a function that returns a value. With thenCompose we can chain executions: the result is supplied to another supplyAsync, and the nested CompletableFuture is flattened.

</details>

<details>
<summary><b>Q:</b> thenCombine vs allOf?</summary>

- `thenCombine(other, (a,b) -> ...)` — объединяет результаты **двух** независимых futures (`thenAcceptBoth` — без результата).
- `allOf(f1, f2, f3)` — для многих; возвращает `CompletableFuture<Void>`, `get()` ждёт всех (результаты брать из самих f1..f3).

**EN:** thenCombine combines executions: the result is combined with another supplyAsync, and thenAcceptBoth does the same without returning a result. For more than two executions in parallel, allOf is helpful; get() on the combined future waits for all.

</details>

<details>
<summary><b>Q:</b> handle vs whenComplete vs exceptionally?</summary>

- `handle((res, ex) -> ...)` — результат или исключение, **может вернуть новый результат**.
- `whenComplete((res, ex) -> ...)` — то же, но **ничего не возвращает** (напр. логирование).
- `exceptionally(ex -> ...)` — вызывается **только при исключении** (fallback-значение).

**EN:** The handle() method gets either a result or an Exception and can return a new result. whenComplete() gets either a result or an Exception, but cannot return anything (it can e.g. print). exceptionally() is only executed when an Exception happens.

</details>

<details>
<summary><b>Q:</b> Что такое Project Loom и virtual threads? Для чего они подходят? / *What are Project Loom and virtual threads? What are they suitable for?*</summary>

Переработка concurrency в Java. **Virtual threads** — лёгкие потоки внутри JVM; хороши для **IO-heavy** приложений, менее — для compute-intensive. **Structured concurrency** упрощает зависимости потоков и обработку ошибок.

**EN:** Project Loom is an attempt to overhaul concurrency support in Java. Central are virtual threads, lightweight threads within the Java VM, very suitable for IO-heavy applications, less so for compute intense problems. Structured concurrency eases thread dependencies and error handling.

</details>

<details>
<summary><b>Q:</b> Parallel streams vs ExecutorService vs CompletableFuture — когда что? / *Parallel streams vs ExecutorService vs CompletableFuture, when to use which?*</summary>

- Parallel streams — data parallelism над коллекцией без shared state, минимум кода.
- ExecutorService — явный контроль пула и набора независимых задач (Runnable/Callable).
- Fork/join — рекурсивный divide and conquer.
- CompletableFuture — асинхронные цепочки зависимых шагов, комбинирование результатов, обработка ошибок.

**EN:** Streams can make writing of parallel code very easy for data in a collection; ExecutorService allows easier execution of independent tasks with an explicit pool; fork/join has a built-in divide and conquer approach; CompletableFutures are yet another way to do concurrency for chains of asynchronous steps, very powerful, but also complicated.

</details>
