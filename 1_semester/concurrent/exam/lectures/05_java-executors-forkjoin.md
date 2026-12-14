# Лекция 05: Параллелизм в Java (concurrency) — исполнители (executors), фреймворк Fork/Join, ограниченные буферы, семафоры и мьютексы

Слайды: session5.pdf; код: code\session5lecturecode\concurrent5\src\concurrent5\ (ExecutorAndRunnable, ExecutorAndCallable, CustomRecursiveTask, SortTask)

## Зачем: недостатки «голых» потоков Thread

- Число **потоков** (threads) выбирается вручную и **не связано с числом ядер** (cores).
  - EN: *Number of threads must be decided manually and is not related to cores available*
- Нагрузка на ядра может быть **несбалансированной**.
  - EN: *Actual load of cores (or processors) can be unbalanced*
- **Задачи** (tasks) **привязаны к потокам**.
  - EN: *Tasks were bound to threads*
- Остановка потока: `Thread.stop()` и подобные методы устарели (deprecated; см. статью Oracle «threadPrimitiveDeprecation» — там же про InterruptedException); правильно останавливать поток кооперативно, через `interrupt()`.

## ExecutorService (Java 1.5, `java.util.concurrent`)

- Держит **пул потоков** (pool of threads) и автоматически распределяет задачи по ним.
  - EN: *It holds a pool of threads and distributes tasks to them automatically*

![Поток передаёт задачу в ExecutorService](img/05/executor-offload.png)

*Рис.: поток 1 не выполняет задачу сам, а отдаёт её (Task) исполнителю и продолжает свою работу. Источник: слайды session5.pdf, с. 4 (по jenkov.com)*

- Создаётся через фабричный класс `Executors`:
  - EN: *Executor services are created via the Executors class*
```java
ExecutorService e1 = Executors.newSingleThreadExecutor();   // 1 worker thread, unbounded queue
ExecutorService e2 = Executors.newFixedThreadPool(10);      // фикс. число потоков, shared unbounded queue
ExecutorService e3 = Executors.newScheduledThreadPool(10);  // запуск с задержкой / периодически
// также newCachedThreadPool() и др.
```
EN: *newSingleThreadExecutor: "Creates an Executor that uses a single worker thread operating off an unbounded queue"; newFixedThreadPool: "Creates a thread pool that reuses a fixed number of threads operating off a shared unbounded queue"; newScheduledThreadPool: "Creates a thread pool that can schedule commands to run after a given delay, or to execute periodically"*

<svg class="bd" viewBox="0 0 600 180" width="600" role="img" aria-label="Пул потоков: общая очередь задач и рабочие потоки"><rect class="box2" x="10" y="75" width="100" height="40" rx="6"/><text class="t tc" x="60" y="100">main</text><text class="ts tc" x="135" y="68">submit()</text><path class="arr" d="M110 95 H158"/><text class="ts tc" x="260" y="64">общая очередь задач (queue)</text><rect class="box" x="160" y="75" width="200" height="40"/><path class="ln" d="M200 75 V115 M240 75 V115 M280 75 V115 M320 75 V115"/><text class="ts tc" x="180" y="100">T5</text><text class="ts tc" x="220" y="100">T4</text><text class="ts tc" x="260" y="100">T3</text><text class="ts tc" x="300" y="100">T2</text><text class="ts tc" x="340" y="100">T1</text><text class="ts tc" x="510" y="16">пул потоков (pool)</text><rect class="box3" x="430" y="25" width="160" height="36" rx="6"/><text class="t tc" x="510" y="48">worker 1</text><rect class="box3" x="430" y="77" width="160" height="36" rx="6"/><text class="t tc" x="510" y="100">worker 2</text><rect class="box3" x="430" y="129" width="160" height="36" rx="6"/><text class="t tc" x="510" y="152">worker 3</text><path class="arr" d="M360 95 L428 45"/><path class="arr" d="M360 95 H428"/><path class="arr" d="M360 95 L428 145"/></svg>

*Рис.: newFixedThreadPool — задачи копятся в одной общей очереди, свободный поток пула берёт следующую. Источник: своя схема*

- **Обязательно вызывать `shutdown()`** — иначе возможна **утечка памяти** (memory leak), и JVM может не завершиться.
  - EN: *An ExecutorService will need to be shut down by calling its shutdown() method. Otherwise, this is a potential memory leak*
  - `shutdown()` — новые задачи не принимаются, **уже отправленные доделываются**.
    - EN: *shutdown() will finish all tasks before actual shutdown*
  - `shutdownNow()` — немедленная остановка (прерывает задачи; обычно нежелательно).
    - EN: *shutdownNow() will finish it immediately (usually not a desired behaviour)*
- Задачи реализуют `Runnable` или `Callable`.
  - EN: *Task for an ExecutorService need to implement either Runnable or Callable*
  - **Runnable** — тот же интерфейс, что и для Thread ⇒ один и тот же объект можно запустить как поток или отдать исполнителю. `execute(Runnable)` — без результата (`submit(Runnable)` тоже возможен — вернёт Future<?> с null).
    - EN: *A Runnable object can either be run as a thread (by instantiating a Thread) or be passed to an ExecutorService. ExecutorService has a method execute() which does not return a result and can be used to submit Runnables*
  - **`Callable<V>`** — `V call() throws Exception`; **возвращает результат и может бросать проверяемые исключения** (checked exceptions); напрямую в Thread его передать нельзя.
    - EN: *Callable cannot be used with a thread directly and it can return a result. The type in <> is the return type (a type parameter)*

```java
public class ExecutorAndCallable implements Callable<String> {
    public String call() throws Exception {
        Thread.sleep(1000);
        return Thread.currentThread().getName();   // напр. "pool-1-thread-1"
    }
}
ExecutorService executor = Executors.newFixedThreadPool(10);
Future<String> future = executor.submit(new ExecutorAndCallable());
System.out.println(new Date() + "::" + future.get());   // get() блокирует до результата
executor.shutdown();
```
- `Future<V>` — тип параметра совпадает с типом Callable.
  - EN: *The result comes as a Future. Future shares the type with the callable*

<svg class="bd" viewBox="0 0 620 170" width="620" role="img" aria-label="Временная диаграмма submit и блокирующего get"><text class="tb" x="10" y="55">main</text><text class="tb" x="10" y="125">worker</text><path class="ln" d="M90 50 H610"/><path class="dash" d="M90 120 H610"/><path class="arr" d="M130 50 V103"/><text class="ts" x="136" y="85">submit()</text><rect class="box3" x="130" y="105" width="270" height="30" rx="4"/><text class="ts tc" x="265" y="125">call(): sleep 1 s, return name</text><rect class="hl" x="190" y="35" width="210" height="30" rx="4"/><text class="ts tc" x="295" y="55">get(): поток ждёт (blocked)</text><path class="arr" d="M400 105 V67"/><text class="ts" x="406" y="90">результат (Future)</text><text class="ts" x="420" y="42">println, shutdown()</text><text class="ts" x="90" y="160">альтернативы: get(timeout), isDone(), cancel()</text></svg>

*Рис.: submit() сразу возвращает Future, а get() останавливает main, пока поток пула не закончит call(). Источник: своя схема*
- **`get()` блокирующий** ⇒ варианты:
  - EN: *get() is a blocking method. That can be a problem - a timeout may be an option*
  - таймаут: `future.get(200, TimeUnit.MILLISECONDS)` (бросит TimeoutException);
  - проверка `isDone()`;
    - EN: *Or we can check if a task is finished by using isDone()*
  - отмена `cancel(boolean mayInterruptIfRunning)`.
    - EN: *Finally, tasks can be cancelled using cancel(boolean mayInterruptIfRunning)*
  - Исключение из call() приходит как `ExecutionException` при вызове `get()`.
- `invokeAll(Collection<Callable>)` — запускает все задачи, возвращает `List<Future>`; `invokeAny(...)` — возвращает результат **одной** успешно завершившейся задачи (остальные отменяются).
  - EN: *invokeAny() and invokeAll() are options to submit several Callables*
- ExecutorAndRunnable: `main` печатает дату сразу, имя потока из пула — примерно через 1 с; `shutdown()` не убивает выполняющуюся задачу.

## Фреймворк Fork/Join (Fork/Join Framework, Java 1.7)

- Встроенный подход **«разделяй и властвуй»** (divide and conquer): разветвление (fork, разделение) и соединение (join, объединение результатов) выполняет фреймворк, но **как делить — указываем мы**, и делим до «идеальной» точки (THRESHOLD).
  - EN: *The fork/join framework has a built-in divide and conquer approach. fork/divide and join/conquer is done by the framework (but we need to tell how), and up to an "ideal" point*

<svg class="bd" viewBox="0 0 620 230" width="620" role="img" aria-label="Дерево разделения задачи в Fork/Join"><text class="tr" x="10" y="70">fork ↓</text><text class="tr" x="555" y="70">join ↑</text><rect class="box" x="250" y="10" width="120" height="34" rx="6"/><text class="ts tc" x="310" y="32">compute(0..n)</text><rect class="box" x="100" y="80" width="120" height="34" rx="6"/><text class="ts tc" x="160" y="102">0..n/2</text><rect class="box" x="400" y="80" width="120" height="34" rx="6"/><text class="ts tc" x="460" y="102">n/2..n</text><rect class="box3" x="30" y="150" width="110" height="34" rx="6"/><text class="ts tc" x="85" y="172">≤ THRESHOLD</text><rect class="box3" x="170" y="150" width="110" height="34" rx="6"/><text class="ts tc" x="225" y="172">≤ THRESHOLD</text><rect class="box3" x="340" y="150" width="110" height="34" rx="6"/><text class="ts tc" x="395" y="172">≤ THRESHOLD</text><rect class="box3" x="480" y="150" width="110" height="34" rx="6"/><text class="ts tc" x="535" y="172">≤ THRESHOLD</text><path class="arr" d="M290 44 L172 78"/><path class="arr" d="M330 44 L448 78"/><path class="arr" d="M140 114 L92 148"/><path class="arr" d="M180 114 L222 148"/><path class="arr" d="M440 114 L398 148"/><path class="arr" d="M480 114 L532 148"/><text class="ts tc" x="310" y="215">листья считают сами; join() собирает результаты снизу вверх</text></svg>

*Рис.: «разделяй и властвуй» — задача делится пополам, пока не станет не больше THRESHOLD, затем результаты объединяются. Источник: своя схема*
- **ForkJoinPool** — ядро фреймворка. Число потоков обычно равно **числу ядер**. Пул принимает задачи типа `ForkJoinTask<V>`.
  - EN: *The ForkJoinPool is the core of the framework. It has a certain number of threads (normally equal to the number of cores). The pool receives tasks which implement `ForkJoinTask<V>`*
- **Захват работы** (work-stealing):
  - у каждого потока своя **двусторонняя очередь** (double-ended queue, deque); поток работает над задачами своей очереди;
    - EN: *Each thread has its own DoubleEndedQueue. It works on tasks in its own Queue*
  - при **разветвлении** (fork) новые задачи кладутся в **голову своей** очереди;
    - EN: *If a task forks, new tasks go to the head of its own queue*
  - если работы нет — поток **крадёт задачи с хвоста чужой** очереди (или берёт из общей очереди пула);
    - EN: *If there is nothing left, it gets tasks from the tail of other queues (work-stealing algorithm)*
    - EN: *If a thread runs out of work, it gets a new task either from the tail of another thread or the general queue*
  - такая схема добавления и кражи задач улучшает **локальность** (locality) и сводит к минимуму **борьбу за блокировки** (lock contention).
    - EN: *The way new tasks are pushed and tasks are stolen optimizes locality and minimizes lock contention*

<svg class="bd" viewBox="0 0 620 200" width="620" role="img" aria-label="Захват работы между двумя двусторонними очередями"><text class="tb" x="10" y="48">поток 1</text><text class="ts tc" x="130" y="18">голова (head)</text><text class="ts tc" x="330" y="18">хвост (tail)</text><rect class="box" x="110" y="25" width="240" height="36"/><path class="ln" d="M150 25 V61 M190 25 V61 M230 25 V61 M270 25 V61 M310 25 V61"/><text class="ts tc" x="130" y="48">t6</text><text class="ts tc" x="170" y="48">t5</text><text class="ts tc" x="210" y="48">t4</text><text class="ts tc" x="250" y="48">t3</text><text class="ts tc" x="290" y="48">t2</text><text class="ts tc" x="330" y="48">t1</text><path class="arr" d="M130 85 V63"/><text class="ts tc" x="130" y="100">fork: push / pop</text><text class="tb" x="10" y="163">поток 2</text><rect class="dash" x="110" y="140" width="240" height="36"/><text class="ts tc" x="230" y="163">пусто</text><path class="arr-r" d="M350 43 C 450 43, 450 158, 356 158"/><text class="tr" x="445" y="105">кража с хвоста</text><text class="ts" x="445" y="123">(work stealing)</text></svg>

*Рис.: свой поток работает с головой своей очереди, а простаивающий поток крадёт задачу с хвоста чужой — они почти не мешают друг другу. Источник: своя схема*
- Обычно пишут:
  - EN: *In practice, either RecursiveAction (returning nothing) or `RecursiveTask<V>` (returning a result of type V) are used to write tasks*
  - **RecursiveAction** — `void compute()`, ничего не возвращает;
  - **`RecursiveTask<V>`** — `V compute()` возвращает результат.
  - Напрямую `ForkJoinTask` реализуют редко.
    - EN: *Directly implementing ForkJoinTask is rare*
- `compute()` либо считает сам (если задача маленькая), либо делит её.
  - EN: *In a RecursiveAction, we need to overwrite the compute method. This does either the computation or does the divide*
- `join()` ждёт результат подзадачи — это необходимо для работы; но он **не должен блокировать поток**: поток, выполняющий join, остаётся доступен для другой работы.
  - EN: *The join makes the task wait for results (that is essential for it to work). That join should not block a thread - the thread should still be available to do some work if it is executing a join*
- THRESHOLD определяет, сколько будет задач. Фреймворк «старается», но тонкая настройка балансировки — на программисте (см. класс Applyer в документации RecursiveAction).
  - EN: *The THRESHOLD determines how many tasks there will be*
  - EN: *Generally speaking, fork/join is trying its best, but the really tricky refinements need to come from the programmer*

RecursiveTask (CustomRecursiveTask):
```java
class CustomRecursiveTask extends RecursiveTask<Integer> {
    private int[] arr; static final int THRESHOLD = 20;
    protected Integer compute() {
        if (arr.length > THRESHOLD)
            return ForkJoinTask.invokeAll(createSubtasks())   // 2 половины через Arrays.copyOfRange
                    .stream().mapToInt(ForkJoinTask::join).sum();
        else
            return Arrays.stream(arr).filter(a -> a > 10 && a < 27).map(a -> a * 10).sum();
    }
}
```
EN: *If we want to return a result, we extend `RecursiveTask<V>`. Compute needs to return a result of type V*

RecursiveAction (SortTask — сортировка слиянием из документации Oracle):
```java
protected void compute() {
    if (hi - lo < THRESHOLD) sortSequentially(lo, hi);   // Arrays.sort
    else {
        int mid = (lo + hi) >>> 1;
        invokeAll(new SortTask(array, lo, mid), new SortTask(array, mid, hi));
        merge(lo, mid, hi);        // <- merge после invokeAll (invokeAll ждёт обе подзадачи)
    }
}
// запуск:
ForkJoinPool pool = ForkJoinPool.commonPool();
pool.execute(action); action.join();      // или pool.invoke(task)
```
- «Где слияние (merge)?» — сразу после `invokeAll` в той же `compute()`, на каждом уровне рекурсии.
  - EN: *The merge is done in compute() right after invokeAll() of the two subtasks, at every level of the recursion* **[доп.]**
- «Почему main — плохой пример?» — массив из 7 элементов < THRESHOLD = 1000 ⇒ просто последовательный `Arrays.sort`, никакого параллелизма (накладные расходы без пользы).
- Подзадачи SortTask работают над **разными диапазонами одного массива** — гонок нет; CustomRecursiveTask копирует половины (проще, но тратит лишнюю память).

## Ограниченный буфер (bounded buffer, производитель–потребитель)

- Типичная ситуация **«производитель–потребитель»** (producer/consumer): `cat test.txt | grep "test"` — обычно два потока с разной, непостоянной скоростью ⇒ нужен буфер, но не бесконечно растущий.
  - EN: *There are many cases in parallel programming where there is a consumer producer situation. The speed of the threads may be different, and not constant. So you want some buffering, but not a buffer which grows forever*
- **Ограниченный буфер** — буфер с максимальным размером: **полный ⇒ производитель останавливается, пустой ⇒ потребитель останавливается**; в промежутке оба заняты.
  - EN: *This is a buffer which has a maximum size. If the buffer is full, the producer stops, if it is empty, the consumer stops. In between, it can fluctuate and keep both threads busy*

<svg class="bd" viewBox="0 0 620 180" width="620" role="img" aria-label="Кольцевой ограниченный буфер между производителем и потребителем"><path class="dash" d="M170 60 C 170 25, 450 25, 450 60"/><text class="ts tc" x="310" y="22">кольцо: индекс % n</text><rect class="box2" x="10" y="60" width="110" height="40" rx="6"/><text class="t tc" x="65" y="85">потребитель</text><rect class="box2" x="500" y="60" width="110" height="40" rx="6"/><text class="ts tc" x="555" y="85">производитель</text><rect class="box" x="170" y="60" width="40" height="40"/><rect class="box" x="210" y="60" width="40" height="40"/><rect class="box3" x="250" y="60" width="40" height="40"/><rect class="box3" x="290" y="60" width="40" height="40"/><rect class="box3" x="330" y="60" width="40" height="40"/><rect class="box" x="370" y="60" width="40" height="40"/><rect class="box" x="410" y="60" width="40" height="40"/><text class="ts tc" x="270" y="85">a</text><text class="ts tc" x="310" y="85">b</text><text class="ts tc" x="350" y="85">c</text><path class="arr" d="M500 80 H452"/><text class="ts tc" x="476" y="72">put()</text><path class="arr" d="M170 80 H122"/><text class="ts tc" x="145" y="72">take()</text><path class="arr" d="M270 125 V102"/><text class="ts tc" x="270" y="140">head</text><path class="arr" d="M390 125 V102"/><text class="ts tc" x="390" y="140">tail</text><text class="ts tc" x="310" y="170">полон → put() ждёт (wait); пуст → take() ждёт</text></svg>

*Рис.: массив фиксированного размера с двумя указателями: put() пишет в tail, take() читает из head, индексы идут по кругу. Источник: своя схема*
- В Java (по слайдам) нет стандартной реализации; вариант — массив + два указателя (начало/конец, кольцевой буфер) или двусвязный список.
  - EN: *In Java, there is no standard implementation. This uses an array for the list and two pointers for start and end. A doubly linked list would be another option*
- Буфер обязан быть **потокобезопасным** (thread-safe): минимум 2 потока читают и пишут, может быть несколько производителей и/или потребителей.
  - EN: *Whichever way it is implemented, it must be thread safe. At least two threads will read and write. You could have multiple consumers and/or producers*
- (Уточнение) На практике готовое поведение ограниченного буфера даёт `BlockingQueue` (`ArrayBlockingQueue(capacity)`: `put()` блокирует, когда очередь полна, `take()` — когда пуста).
  - EN: *ArrayBlockingQueue is a bounded blocking queue: put() blocks while it is full and take() blocks while it is empty* **[доп.]**

Классическая реализация на мониторе:
```java
class BoundedBuffer<T> {
    private final Object[] buf; private int head, tail, count;
    BoundedBuffer(int n) { buf = new Object[n]; }
    public synchronized void put(T x) throws InterruptedException {
        while (count == buf.length) wait();          // full → producer ждёт
        buf[tail] = x; tail = (tail + 1) % buf.length; count++;
        notifyAll();
    }
    public synchronized T take() throws InterruptedException {
        while (count == 0) wait();                   // empty → consumer ждёт
        T x = (T) buf[head]; head = (head + 1) % buf.length; count--;
        notifyAll();
        return x;
    }
}
```

## Семафоры и мьютексы (semaphores and mutexes)

- **Семафоры** (semaphores) и **мьютексы** (mutexes) — конструкции **уровня ОС**; ими можно синхронизировать **процессы** (не только потоки).
  - EN: *Semaphores and mutexes are constructs on OS level. They can be used to synchronize processes (not threads)*
- В Java есть класс **`Semaphore`**: инициализируется числом разрешений (permits); потоки вызывают `acquire()`; одновременно проходят до x потоков, остальные ждут, пока кто-нибудь не вызовет `release()`. Похоже на блокировку, но пускает в критическую секцию **больше одного потока** (пример: пул соединений).
  - EN: *In Java, there is a Semaphore class. It can be initialized with a number. Threads can then acquire from the semaphore. This will work for up to x processes. More processes will have to wait until another process does a release*
  - EN: *It behaves a bit like a lock, but it allows more than one thread in the critical section (think about something like a connection pool)*

<svg class="bd" viewBox="0 0 620 175" width="620" role="img" aria-label="Семафор с тремя разрешениями"><text class="ts" x="10" y="35">ждут acquire()</text><rect class="hl" x="10" y="50" width="60" height="30" rx="4"/><text class="t tc" x="40" y="70">T4</text><rect class="hl" x="10" y="95" width="60" height="30" rx="4"/><text class="t tc" x="40" y="115">T5</text><path class="arr" d="M70 65 L128 75"/><path class="arr" d="M70 110 L128 100"/><rect class="box2" x="130" y="45" width="140" height="80" rx="6"/><text class="tb tc" x="200" y="78">Semaphore(3)</text><text class="ts tc" x="200" y="100">свободно: 0 из 3</text><path class="arr" d="M270 85 H328"/><text class="ts tc" x="299" y="77">acquire</text><rect class="box" x="330" y="20" width="200" height="130" rx="6"/><text class="ts tc" x="430" y="40">критическая секция</text><rect class="box3" x="345" y="70" width="50" height="30" rx="4"/><text class="t tc" x="370" y="90">T1</text><rect class="box3" x="405" y="70" width="50" height="30" rx="4"/><text class="t tc" x="430" y="90">T2</text><rect class="box3" x="465" y="70" width="50" height="30" rx="4"/><text class="t tc" x="490" y="90">T3</text><path class="arr" d="M530 85 H610"/><text class="ts tc" x="570" y="77">release()</text><text class="ts tc" x="310" y="168">Semaphore(1) = мьютекс: внутри не больше одного потока</text></svg>

*Рис.: внутри одновременно до трёх потоков; T4 и T5 ждут, пока кто-нибудь не вызовет release(). Источник: своя схема*
```java
Semaphore sem = new Semaphore(3);
sem.acquire();
try { useConnection(); } finally { sem.release(); }
```
- **Мьютекс** (mutual exclusion, взаимное исключение; ещё называют «мьютекс-семафор») — отдельного класса в Java нет; **Semaphore(1)** делает то же самое.
  - EN: *There is no mutex (=mutual exclusion, also called a mutex semaphore) class in Java. A semaphore with capacity 1 does the job*
- Блокировка (lock) или мьютекс: в Java разницы по сути нет; в C можно иметь **общесистемный мьютекс** (system-wide mutex), разделяемый между процессами.
  - EN: *Is there a difference between a lock and mutex? It seems not for Java, but in C you can use a system wide mutex, shared between processes*
- (Уточнение) отличие Semaphore от Lock: у семафора нет «владельца» — `release()` может вызвать другой поток; ReentrantLock отпускает только владелец, и тот же поток может захватить его повторно.
  - EN: *A semaphore has no owner, so any thread may release a permit, while a ReentrantLock can only be unlocked by the thread that holds it and can be re-acquired by that thread* **[доп.]**

## Итоги (summary)
- ExecutorService упрощает выполнение задач. Fork/join вдобавок балансирует нагрузку. Мьютексы и семафоры — в основном конструкции уровня ОС.
  - EN: *ExecutorService allows easier execution of tasks. Fork/join framework can also do some balancing. Mutexes and semaphores are constructs mainly used on OS level*
