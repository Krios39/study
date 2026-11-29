# Карточки — Лекция 05: Concurrency in Java — Executors, Fork/join framework

<details>
<summary><b>Q:</b> Какие недостатки прямого использования Thread решает ExecutorService? / *Which disadvantages of using Thread directly does ExecutorService solve?*</summary>

- Число потоков выбирается вручную, не связано с числом ядер.
- Нагрузка на ядра может быть несбалансированной.
- Задачи привязаны к потокам.

ExecutorService держит pool потоков и сам распределяет задачи.

**EN:** With threads directly, the number of threads must be decided manually and is not related to cores available, the actual load of cores can be unbalanced, and tasks are bound to threads. The ExecutorService solves some of those problems: it holds a pool of threads and distributes tasks to them automatically.

</details>

<details>
<summary><b>Q:</b> Как создаются ExecutorService? Назовите 3 фабричных метода. / *How are executor services created? Name 3 factory methods.*</summary>

Через класс `Executors`:
- `newSingleThreadExecutor()` — один worker thread, unbounded queue;
- `newFixedThreadPool(n)` — фиксированное число переиспользуемых потоков, общая unbounded queue;
- `newScheduledThreadPool(n)` — запуск с задержкой или периодически.

**EN:** Executor services are created via the Executors class: newSingleThreadExecutor() uses a single worker thread operating off an unbounded queue, newFixedThreadPool(n) reuses a fixed number of threads operating off a shared unbounded queue, and newScheduledThreadPool(n) can schedule commands to run after a given delay, or to execute periodically.

</details>

<details>
<summary><b>Q:</b> Что будет, если не вызвать shutdown()? / *What happens if shutdown() is not called?*</summary>

Потоки пула продолжают жить — потенциальная утечка памяти (memory leak), программа может не завершиться.

**EN:** An ExecutorService will need to be shut down by calling its shutdown() method, otherwise this is a potential memory leak, because the pool threads stay alive and the program may not terminate.

</details>

<details>
<summary><b>Q:</b> shutdown() vs shutdownNow()?</summary>

- `shutdown()` — новые задачи не принимаются, уже отправленные **доделываются**.
- `shutdownNow()` — останавливает немедленно (обычно нежелательно).

**EN:** shutdown() will finish all tasks before actual shutdown, while shutdownNow() will finish it immediately, which is usually not a desired behaviour.

</details>

<details>
<summary><b>Q:</b> Runnable vs Callable?</summary>

- Runnable: `void run()`, без результата, без checked exceptions; можно запустить как Thread или в executor (`execute()`).
- Callable<V>: `V call() throws Exception` — **возвращает результат** и может бросать исключения; **нельзя** напрямую передать в Thread, только в executor через `submit()`.

**EN:** A Runnable object can either be run as a thread or be passed to an ExecutorService, and it does not return a result. Callable cannot be used with a thread directly and it can return a result; the type in <> is the return type.

</details>

<details>
<summary><b>Q:</b> execute() vs submit()?</summary>

- `execute(Runnable)` — ничего не возвращает.
- `submit(Callable<V>)` → `Future<V>` с результатом (`submit(Runnable)` тоже есть — Future с null).

**EN:** ExecutorService has a method execute() which does not return a result and can be used to submit Runnables. submit() is used with a Callable to get the result, which comes as a Future.

</details>

<details>
<summary><b>Q:</b> Что такое Future и какие у него методы? / *What is a Future and what methods does it have?*</summary>

Placeholder для результата асинхронной задачи (тип = тип Callable). `get()` — блокирует до результата; `get(timeout, unit)`; `isDone()`; `cancel(boolean mayInterruptIfRunning)`.

**EN:** The result of submit() comes as a Future, and Future shares the type with the callable. get() will block till the task is finished, get() with a timeout is an option, isDone() checks if a task is finished, and tasks can be cancelled using cancel(boolean mayInterruptIfRunning).

</details>

<details>
<summary><b>Q:</b> Почему `future.get()` может быть проблемой и что делать? / *Why can `future.get()` be a problem and what can be done?*</summary>

Блокирует вызывающий поток до завершения задачи (возможно, надолго). Варианты: `get(200, TimeUnit.MILLISECONDS)` (TimeoutException), проверять `isDone()`, отменять `cancel(...)`.

**EN:** get() is a blocking method, which can be a problem. A timeout may be an option (future.get(200, TimeUnit.MILLISECONDS)), or we can check if a task is finished by using isDone(), and finally tasks can be cancelled using cancel(boolean mayInterruptIfRunning).

</details>

<details>
<summary><b>Q:</b> Что напечатает ExecutorAndCallable (sleep 1 с, return имя потока; main печатает `new Date()+"::"+future.get()`)? / *What does ExecutorAndCallable print?*</summary>

Примерно через 1 с: дата + `::pool-1-thread-1` — задача выполнялась в потоке пула, main ждал в `get()`.

**EN:** After about one second it prints the date followed by "::pool-1-thread-1": the callable returns the name of the pool thread executing it, and get() of the future blocks till the task is finished. **[доп.]**

</details>

<details>
<summary><b>Q:</b> invokeAll vs invokeAny?</summary>

Оба принимают коллекцию Callable.
- `invokeAll` — выполняет все, возвращает `List<Future>`.
- `invokeAny` — возвращает результат одной успешно завершившейся задачи.

**EN:** invokeAny() and invokeAll() are options to submit several Callables. invokeAll() runs all of them and returns a list of Futures, invokeAny() returns the result of one task that completed successfully. **[доп.]**

</details>

<details>
<summary><b>Q:</b> Как сообщается исключение, брошенное внутри call()? / *How is an exception thrown inside call() reported?*</summary>

При `future.get()` оно приходит обёрнутым в `ExecutionException` (поэтому main в примере `throws ExecutionException`).

**EN:** The exception is rethrown by future.get() wrapped in an ExecutionException, which is why main in the example declares throws ExecutionException. **[доп.]**

</details>

<details>
<summary><b>Q:</b> Что такое fork/join framework, с какой версии Java? / *What is the fork/join framework and since which Java version?*</summary>

Java 1.7. Встроенный **divide and conquer**: fork (разделить) и join (собрать) выполняет фреймворк, но как делить и до какого порога — задаёт программист.

**EN:** Since Java 1.7, the fork/join framework has a built-in divide and conquer approach. fork/divide and join/conquer is done by the framework (but we need to tell how), and up to an "ideal" point.

</details>

<details>
<summary><b>Q:</b> Сколько потоков у ForkJoinPool и какие задачи он принимает? / *How many threads does a ForkJoinPool have and which tasks does it accept?*</summary>

Обычно = **числу ядер**. Принимает `ForkJoinTask<V>`; на практике — `RecursiveAction` или `RecursiveTask<V>`.

**EN:** The ForkJoinPool is the core of the framework; it has a certain number of threads, normally equal to the number of cores. The pool receives tasks which implement ForkJoinTask<V>; in practice either RecursiveAction or RecursiveTask<V> are used.

</details>

<details>
<summary><b>Q:</b> Объясните work-stealing. / *Explain work-stealing.*</summary>

У каждого потока своя **double-ended queue**. Поток берёт задачи из своей очереди; при fork новые задачи кладутся в **head** своей очереди; если своя пуста — крадёт с **tail** чужой очереди (или из общей очереди пула). Оптимизирует locality и минимизирует lock contention.

**EN:** Each thread has its own double-ended queue and works on tasks in its own queue; if a task forks, new tasks go to the head of its own queue. If there is nothing left, it gets tasks from the tail of other queues or the general queue (work-stealing algorithm). The way new tasks are pushed and tasks are stolen optimizes locality and minimizes lock contention.

</details>

<details>
<summary><b>Q:</b> RecursiveAction vs RecursiveTask<V>?</summary>

Оба переопределяют `compute()`.
- RecursiveAction — `void compute()`, без результата (напр. сортировка на месте).
- RecursiveTask<V> — `V compute()`, возвращает результат (напр. сумма).

**EN:** In practice, either RecursiveAction (returning nothing) or RecursiveTask<V> (returning a result of type V) are used to write tasks. In both we need to overwrite the compute method; in RecursiveTask, compute needs to return a result of type V.

</details>

<details>
<summary><b>Q:</b> Типичная структура compute()? / *What is the typical structure of compute()?*</summary>

```java
if (size <= THRESHOLD) return computeDirectly();
else { split into subtasks; invokeAll(...) / fork(); combine results via join(); }
```

**EN:** The compute method does either the computation or does the divide: if the task is below the THRESHOLD it is computed directly, otherwise it is split into subtasks, they are invoked, and the results are combined with join.

</details>

<details>
<summary><b>Q:</b> В SortTask: где происходит merge? / *In SortTask, where is the merge?*</summary>

Сразу после `invokeAll(left, right)` в той же `compute()`: invokeAll ждёт обе половины, затем `merge(lo, mid, hi)`. Так на каждом уровне рекурсии.

**EN:** The merge is in the same compute() right after invokeAll(left, right): invokeAll waits for both halves, then merge(lo, mid, hi) is called, at every level of the recursion. **[доп.]**

</details>

<details>
<summary><b>Q:</b> Почему main в SortTask (массив из 7 элементов, THRESHOLD = 1000) — "не хороший пример"? / *Why is main in SortTask not a good example?*</summary>

7 < 1000 ⇒ сразу `sortSequentially` (Arrays.sort) — никакого параллелизма, только накладные расходы пула.

**EN:** The array has 7 elements, which is below the THRESHOLD of 1000, so compute() immediately sorts sequentially and there is no parallelism, only the overhead of the pool. **[доп.]**

</details>

<details>
<summary><b>Q:</b> Что определяет THRESHOLD и как его выбирать? / *What does the THRESHOLD determine and how should it be chosen?*</summary>

Порог, ниже которого задача считается последовательно ⇒ определяет число задач. Слишком мал — огромный overhead на создание задач; слишком велик — мало параллелизма/плохой баланс.

**EN:** The THRESHOLD determines how many tasks there will be. If it is too small, the overhead of creating tasks dominates; if it is too large, there is little parallelism and poor balancing. **[доп.]**

</details>

<details>
<summary><b>Q:</b> Блокирует ли `join()` в fork/join поток? / *Does `join()` in fork/join block the thread?*</summary>

Задача ждёт результат (это необходимо), но join **не должен блокировать поток** — поток остаётся доступным для другой работы (может выполнять другие задачи, пока ждёт).

**EN:** The join makes the task wait for results, which is essential for it to work, but that join should not block a thread: the thread should still be available to do some work if it is executing a join.

</details>

<details>
<summary><b>Q:</b> Решает ли fork/join всю балансировку нагрузки автоматически? / *Does fork/join solve all load balancing automatically?*</summary>

Нет — фреймворк "старается", но тонкие улучшения (умное деление, как в классе Applyer из доков RecursiveAction) — задача программиста.

**EN:** No. Generally speaking, fork/join is trying its best, but the really tricky refinements need to come from the programmer, as in the Applyer class with a more intelligent load algorithm.

</details>

<details>
<summary><b>Q:</b> Что такое bounded buffer и зачем? / *What is a bounded buffer and why is it needed?*</summary>

Буфер с максимальным размером между producer и consumer (как `cat file | grep x`): скорости разные и непостоянны, буфер сглаживает, но не растёт бесконечно. Полный ⇒ producer ждёт; пустой ⇒ consumer ждёт.

**EN:** In a consumer producer situation, like a unix pipe, the speed of the threads may be different and not constant, so you want some buffering, but not a buffer which grows forever. A bounded buffer has a maximum size: if the buffer is full, the producer stops, if it is empty, the consumer stops, and in between it can keep both threads busy.

</details>

<details>
<summary><b>Q:</b> Как реализовать bounded buffer и какое требование обязательно? / *How can a bounded buffer be implemented and what is the mandatory requirement?*</summary>

Массив + два указателя (start/end, кольцевой буфер) или двусвязный список. Обязательно **thread-safe** (минимум 2 потока, возможно несколько producers/consumers): synchronized + `while(full) wait()` / `while(empty) wait()` + `notifyAll()`. Готовый вариант — `ArrayBlockingQueue` (`put/take`).

**EN:** It can use an array for the list and two pointers for start and end, or a doubly linked list. Whichever way it is implemented, it must be thread safe: at least two threads will read and write, and you could have multiple consumers and/or producers.

</details>

<details>
<summary><b>Q:</b> В bounded buffer используют `notify()` вместо `notifyAll()` при нескольких producers и consumers. Чем опасно? / *What is the danger of using `notify()` instead of `notifyAll()` with several producers and consumers?*</summary>

notify будит один произвольный поток — может разбудить "не того" (producer'а, когда буфер полон), тот снова уснёт, а нужный поток не проснётся ⇒ все могут застрять. notifyAll + while-проверка безопаснее.

**EN:** notify() wakes up one arbitrary thread, which may be the wrong kind (a producer when the buffer is full); it goes back to waiting and the thread that could proceed is never woken, so all threads can get stuck. notifyAll() with a while check is safe. **[доп.]**

</details>

<details>
<summary><b>Q:</b> Что такое Semaphore в Java? / *What is a Semaphore in Java?*</summary>

Инициализируется числом permits. `acquire()` — занять (если нет — ждать), `release()` — вернуть. Пускает до x потоков одновременно в critical section (пример: connection pool).

**EN:** In Java, there is a Semaphore class; it can be initialized with a number and threads can then acquire from the semaphore. This will work for up to x threads, more will have to wait until another one does a release. It behaves a bit like a lock, but it allows more than one thread in the critical section, like a connection pool.

</details>

<details>
<summary><b>Q:</b> Есть ли класс Mutex в Java? Lock vs mutex? / *Is there a Mutex class in Java? Lock vs mutex?*</summary>

Нет: mutex (mutual exclusion) = **Semaphore(1)**. В Java разницы между lock и mutex по сути нет; в C mutex может быть system-wide, разделяемым между процессами.

**EN:** There is no mutex (mutual exclusion, also called a mutex semaphore) class in Java; a semaphore with capacity 1 does the job. There seems to be no difference between a lock and a mutex for Java, but in C you can use a system wide mutex, shared between processes.

</details>

<details>
<summary><b>Q:</b> Semaphore vs lock — в чём отличие? / *Semaphore vs lock, what is the difference?*</summary>

- Semaphore допускает **больше одного** потока; у него нет владельца (release может сделать другой поток).
- Lock — ровно один владелец; ReentrantLock отпускает только захвативший поток.

**EN:** A semaphore behaves a bit like a lock, but it allows more than one thread in the critical section. It also has no owner, so another thread may release it, while a ReentrantLock is released only by the thread that acquired it.

</details>

<details>
<summary><b>Q:</b> На каком уровне изначально существуют semaphores и mutexes? / *On which level do semaphores and mutexes originally exist?*</summary>

На уровне **ОС** — для синхронизации процессов. В Java-потоках менее актуальны, но существуют.

**EN:** Semaphores and mutexes are constructs on OS level; they can be used to synchronize processes (not threads). So they are not that relevant for Java threads, but they exist and you might come across the names.

</details>
