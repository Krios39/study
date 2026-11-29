# Лекция 05: Concurrency in Java — Executors, Fork/join framework, bounded buffers, semaphores/mutexes

Слайды: session5.pdf; код: code\session5lecturecode\concurrent5\src\concurrent5\ (ExecutorAndRunnable, ExecutorAndCallable, CustomRecursiveTask, SortTask)

## Зачем: недостатки "голых" Thread

- Число потоков (threads) выбирается вручную и **не связано с числом ядер (cores)**.
  - EN: *Number of threads must be decided manually and is not related to cores available*
- Нагрузка на ядра может быть **несбалансированной**.
  - EN: *Actual load of cores (or processors) can be unbalanced*
- Задачи (tasks) **привязаны к потокам**.
  - EN: *Tasks were bound to threads*
- Остановка потока: `Thread.stop()` и т.п. deprecated (см. Oracle "threadPrimitiveDeprecation" — там же про InterruptedException); правильно — кооперативно через `interrupt()`.

## ExecutorService (Java 1.5, `java.util.concurrent`)

- Держит **pool of threads** и автоматически распределяет задачи по ним.
  - EN: *It holds a pool of threads and distributes tasks to them automatically*
- Создаётся через фабрику `Executors`:
  - EN: *Executor services are created via the Executors class*
```java
ExecutorService e1 = Executors.newSingleThreadExecutor();   // 1 worker thread, unbounded queue
ExecutorService e2 = Executors.newFixedThreadPool(10);      // фикс. число потоков, shared unbounded queue
ExecutorService e3 = Executors.newScheduledThreadPool(10);  // запуск с задержкой / периодически
// также newCachedThreadPool() и др.
```
EN: *newSingleThreadExecutor: "Creates an Executor that uses a single worker thread operating off an unbounded queue"; newFixedThreadPool: "Creates a thread pool that reuses a fixed number of threads operating off a shared unbounded queue"; newScheduledThreadPool: "Creates a thread pool that can schedule commands to run after a given delay, or to execute periodically"*

- **Обязательно `shutdown()`** — иначе потенциальная утечка памяти (memory leak) (и JVM может не завершиться).
  - EN: *An ExecutorService will need to be shut down by calling its shutdown() method. Otherwise, this is a potential memory leak*
  - `shutdown()` — новые задачи не принимаются, **уже отправленные доделываются**.
    - EN: *shutdown() will finish all tasks before actual shutdown*
  - `shutdownNow()` — немедленно (прерывает; обычно нежелательно).
    - EN: *shutdownNow() will finish it immediately (usually not a desired behaviour)*
- Задачи — `Runnable` или `Callable`.
  - EN: *Task for an ExecutorService need to implement either Runnable or Callable*
  - **Runnable** — тот же интерфейс, что для Thread ⇒ один объект можно запустить как Thread или отдать executor'у. `execute(Runnable)` — без результата (`submit(Runnable)` тоже возможен — Future<?> с null).
    - EN: *A Runnable object can either be run as a thread (by instantiating a Thread) or be passed to an ExecutorService. ExecutorService has a method execute() which does not return a result and can be used to submit Runnables*
  - **Callable<V>** — `V call() throws Exception`; **возвращает результат и может бросать checked exceptions**; нельзя напрямую передать в Thread.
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
- `Future<V>` — тип совпадает с Callable.
  - EN: *The result comes as a Future. Future shares the type with the callable*
- **`get()` блокирующий** ⇒ варианты:
  - EN: *get() is a blocking method. That can be a problem - a timeout may be an option*
  - таймаут: `future.get(200, TimeUnit.MILLISECONDS)` (бросит TimeoutException);
  - проверка `isDone()`;
    - EN: *Or we can check if a task is finished by using isDone()*
  - отмена `cancel(boolean mayInterruptIfRunning)`.
    - EN: *Finally, tasks can be cancelled using cancel(boolean mayInterruptIfRunning)*
  - Исключение из call() приходит как `ExecutionException` при `get()`.
- `invokeAll(Collection<Callable>)` — запускает все, возвращает `List<Future>`; `invokeAny(...)` — возвращает результат **одной** успешно завершившейся задачи (остальные отменяются).
  - EN: *invokeAny() and invokeAll() are options to submit several Callables*
- ExecutorAndRunnable: `main` печатает дату сразу, имя потока пула — примерно через 1 с; `shutdown()` не убивает выполняющуюся задачу.

## Fork/Join Framework (Java 1.7)

- Встроенный **divide and conquer**: fork (divide) и join (conquer) делает фреймворк, но **как делить — говорим мы**, и до "идеальной" точки (THRESHOLD).
  - EN: *The fork/join framework has a built-in divide and conquer approach. fork/divide and join/conquer is done by the framework (but we need to tell how), and up to an "ideal" point*
- **ForkJoinPool** — ядро. Потоков обычно = **числу ядер**. Принимает задачи типа `ForkJoinTask<V>`.
  - EN: *The ForkJoinPool is the core of the framework. It has a certain number of threads (normally equal to the number of cores). The pool receives tasks which implement ForkJoinTask<V>*
- **Work-stealing**:
  - у каждого потока своя **double-ended queue (deque)**; работает над задачами своей очереди;
    - EN: *Each thread has its own DoubleEndedQueue. It works on tasks in its own Queue*
  - при **fork** новые задачи кладутся в **head своей** очереди;
    - EN: *If a task forks, new tasks go to the head of its own queue*
  - если работы нет — **крадёт с tail чужой** очереди (или берёт из общей (general) очереди пула);
    - EN: *If there is nothing left, it gets tasks from the tail of other queues (work-stealing algorithm)*
    - EN: *If a thread runs out of work, it gets a new task either from the tail of another thread or the general queue*
  - такая схема push/steal оптимизирует **locality** и минимизирует **lock contention**.
    - EN: *The way new tasks are pushed and tasks are stolen optimizes locality and minimizes lock contention*
- Пишут обычно:
  - EN: *In practice, either RecursiveAction (returning nothing) or RecursiveTask<V> (returning a result of type V) are used to write tasks*
  - **RecursiveAction** — `void compute()`, ничего не возвращает;
  - **RecursiveTask<V>** — `V compute()` возвращает результат.
  - Напрямую `ForkJoinTask` реализуют редко.
    - EN: *Directly implementing ForkJoinTask is rare*
- `compute()` либо считает сам (маленькая задача), либо делит.
  - EN: *In a RecursiveAction, we need to overwrite the compute method. This does either the computation or does the divide*
- `join()` ждёт результат подзадачи — это существенно; но он **не должен блокировать поток**: поток, выполняющий join, остаётся доступен для другой работы.
  - EN: *The join makes the task wait for results (that is essential for it to work). That join should not block a thread - the thread should still be available to do some work if it is executing a join*
- THRESHOLD определяет, сколько будет задач. Фреймворк "старается", но тонкие улучшения балансировки — на программисте (см. класс Applyer в доках RecursiveAction).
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
EN: *If we want to return a result, we extend RecursiveTask<V>. Compute needs to return a result of type V*

RecursiveAction (SortTask — merge sort из доков Oracle):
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
- "Где merge?" — сразу после `invokeAll` в той же `compute()`, на каждом уровне рекурсии.
  - EN: *The merge is done in compute() right after invokeAll() of the two subtasks, at every level of the recursion* **[доп.]**
- "Почему main — плохой пример?" — массив из 7 элементов < THRESHOLD = 1000 ⇒ просто последовательный `Arrays.sort`, никакого параллелизма (накладные расходы без пользы).
- Подзадачи SortTask работают над **разными диапазонами одного массива** — нет гонок; CustomRecursiveTask копирует половины (проще, но лишняя память).

## Bounded Buffer (producer–consumer)

- Типичная ситуация producer/consumer: `cat test.txt | grep "test"` — обычно два потока с разной, непостоянной скоростью ⇒ нужен буфер, но не бесконечно растущий.
  - EN: *There are many cases in parallel programming where there is a consumer producer situation. The speed of the threads may be different, and not constant. So you want some buffering, but not a buffer which grows forever*
- **Bounded buffer** — буфер с максимальным размером: **полный ⇒ producer останавливается, пустой ⇒ consumer останавливается**; в промежутке оба заняты.
  - EN: *This is a buffer which has a maximum size. If the buffer is full, the producer stops, if it is empty, the consumer stops. In between, it can fluctuate and keep both threads busy*
- В Java (по слайдам) нет стандартной реализации; вариант — массив + два указателя (start/end, кольцевой буфер) или двусвязный список.
  - EN: *In Java, there is no standard implementation. This uses an array for the list and two pointers for start and end. A doubly linked list would be another option*
- Обязан быть **thread-safe**: минимум 2 потока читают и пишут, может быть несколько producers/consumers.
  - EN: *Whichever way it is implemented, it must be thread safe. At least two threads will read and write. You could have multiple consumers and/or producers*
- (Уточнение) На практике готовое поведение bounded buffer даёт `BlockingQueue` (`ArrayBlockingQueue(capacity)`: `put()` блокирует при полной, `take()` — при пустой).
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

## Semaphores and Mutexes

- Semaphores и mutexes — конструкции **уровня ОС (OS level)**; могут синхронизировать **процессы (processes)** (не только потоки).
  - EN: *Semaphores and mutexes are constructs on OS level. They can be used to synchronize processes (not threads)*
- В Java есть класс **`Semaphore`**: инициализируется числом permits; потоки делают `acquire()`; работает для до x потоков, остальные ждут, пока кто-то сделает `release()`. Как lock, но пускает **больше одного потока** в critical section (пример: connection pool).
  - EN: *In Java, there is a Semaphore class. It can be initialized with a number. Threads can then acquire from the semaphore. This will work for up to x processes. More processes will have to wait until another process does a release*
  - EN: *It behaves a bit like a lock, but it allows more than one thread in the critical section (think about something like a connection pool)*
```java
Semaphore sem = new Semaphore(3);
sem.acquire();
try { useConnection(); } finally { sem.release(); }
```
- **Mutex** (mutual exclusion, "mutex semaphore") — отдельного класса в Java нет; **Semaphore(1)** делает то же.
  - EN: *There is no mutex (=mutual exclusion, also called a mutex semaphore) class in Java. A semaphore with capacity 1 does the job*
- Lock vs mutex: в Java разницы по сути нет; в C можно иметь **system-wide mutex**, разделяемый между процессами.
  - EN: *Is there a difference between a lock and mutex? It seems not for Java, but in C you can use a system wide mutex, shared between processes*
- (Уточнение) отличие Semaphore от Lock: у семафора нет "владельца" — release может сделать другой поток; ReentrantLock отпускает только владелец и допускает повторный захват тем же потоком.
  - EN: *A semaphore has no owner, so any thread may release a permit, while a ReentrantLock can only be unlocked by the thread that holds it and can be re-acquired by that thread* **[доп.]**

## Summary
- ExecutorService упрощает выполнение задач. Fork/join ещё и балансирует нагрузку. Mutexes и semaphores — в основном конструкции уровня ОС.
  - EN: *ExecutorService allows easier execution of tasks. Fork/join framework can also do some balancing. Mutexes and semaphores are constructs mainly used on OS level*
