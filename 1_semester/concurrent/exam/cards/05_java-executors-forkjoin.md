# Карточки — Лекция 05: Concurrency in Java — Executors, Fork/join framework

<details>
<summary><b>Q:</b> What is an ExecutorService (thread pool) and which problems of using threads directly does it solve?</summary>

**ExecutorService** — это **пул потоков** (pool of threads): мы не создаём Thread на каждую задачу, а просто отдаём задачи исполнителю, и он сам раздаёт их своим потокам.

Зачем — у «голых» потоков проблемы:
- число потоков выбирается вручную и **не связано с числом ядер**;
- нагрузка на ядра может быть **несбалансированной**;
- **задачи привязаны к потокам** (один поток = одна задача).

С пулом потоки **переиспользуются**, задачи ждут в очереди, и свободный поток берёт следующую. Следствие: пул надо **закрывать** (`shutdown()` — доделать начатое и не брать новое); иначе потоки пула живут дальше — **memory leak**, программа может не завершиться.

**EN:** With threads directly, the number of threads must be decided manually and is not related to the cores available, the actual load of cores can be unbalanced, and tasks are bound to threads. An ExecutorService solves some of these problems: it holds a pool of threads and distributes tasks to them automatically (for example a fixed thread pool reuses a fixed number of threads operating off a shared queue). An ExecutorService must be shut down with shutdown(), which finishes all tasks before the actual shutdown; otherwise it is a potential memory leak.

</details>

<details>
<summary><b>Q:</b> Runnable vs Callable: what is the difference and when to use which?</summary>

Оба описывают **задачу** для исполнителя, разница — в результате:
- **Runnable** — `run()` ничего не возвращает. Тот же интерфейс, что у Thread, поэтому объект можно запустить и как поток, и отдать executor'у (`execute()`).
- **Callable** — `call()` **возвращает результат** (тип в угловых скобках) и может бросать исключения. Напрямую в Thread его не передать — только в executor через `submit()`, а результат приходит как **Future**.

Когда что: нужна просто «работа на фоне» — Runnable; нужен ответ из задачи — Callable.

**EN:** Tasks for an ExecutorService need to implement either Runnable or Callable. A Runnable object can either be run as a thread or be passed to an ExecutorService; execute() does not return a result and is used to submit Runnables. A Callable cannot be used with a thread directly and it can return a result; the type in angle brackets is the return type. It is submitted with submit(), and the result comes as a Future.

</details>

<details>
<summary><b>Q:</b> How does a Future work together with an executor, and what are the consequences of waiting for its result?</summary>

`submit(callable)` **сразу** возвращает **Future** — «квитанцию» на будущий результат; задача тем временем считается в потоке пула, а вызывающий поток идёт дальше. Тип Future совпадает с типом Callable.

Последствие: `get()` **блокирующий** — поток стоит, пока задача не закончится. Если это может быть долго:
- `get` с **таймаутом** (не дождались — исключение);
- проверить без ожидания через `isDone()`;
- **отменить** задачу через `cancel(...)`.

Исключение из задачи не теряется — оно приходит при вызове `get()`.

**EN:** The result of submit() comes as a Future, and the Future shares the type with the callable. The task runs in a pool thread while the caller continues. get() is a blocking method, which can be a problem: a timeout may be an option, or we can check if a task is finished by using isDone(), and finally tasks can be cancelled using cancel(boolean mayInterruptIfRunning). An exception thrown in the task is reported when get() is called.

</details>

<details>
<summary><b>Q:</b> Explain the fork/join framework. What does the framework do and what does the programmer have to do?</summary>

Fork/join — встроенный **divide and conquer**: большая задача делится (**fork**) на подзадачи, они решаются параллельно, результаты собираются (**join**).
- Фреймворк: **ForkJoinPool**, обычно столько потоков, сколько **ядер**; сам распределяет задачи (work stealing).
- Программист: говорит, **как делить** и до какой точки. В методе `compute()`: если задача **меньше порога (THRESHOLD)** — считать напрямую, иначе разделить, запустить подзадачи и объединить результаты через join.
- Пишут **RecursiveTask** (возвращает результат, напр. сумма) или **RecursiveAction** (без результата, напр. сортировка массива на месте).

Пример: merge sort — делим массив пополам, сортируем половины параллельно, потом merge.

**EN:** The fork/join framework has a built-in divide and conquer approach: fork/divide and join/conquer is done by the framework, but we need to tell how, and up to an "ideal" point. The ForkJoinPool is the core of the framework; it has a number of threads, normally equal to the number of cores. In practice either RecursiveAction (returning nothing) or RecursiveTask (returning a result) is used, and the compute method does either the computation or the divide: below the THRESHOLD it computes directly, otherwise it splits into subtasks and combines their results with join.

</details>

<details>
<summary><b>Q:</b> Explain work stealing. Why does it improve performance?</summary>

**Work stealing** — способ балансировки нагрузки в ForkJoinPool:
- у каждого потока своя **двусторонняя очередь** (double-ended queue) задач;
- поток работает со своей очередью; при **fork** новые подзадачи кладутся в **голову (head)** своей очереди;
- если своя очередь пуста — поток **крадёт** задачу с **хвоста (tail)** чужой очереди (или берёт из общей очереди пула).

Почему хорошо: никто не простаивает, пока у других есть работа (автоматический баланс). Хозяин и «вор» работают с **разных концов** очереди — почти не мешают друг другу (**мало lock contention**), а свой поток продолжает работу со свежими, связанными данными (**locality**).

**EN:** Each thread has its own double-ended queue and works on tasks in its own queue. If a task forks, new tasks go to the head of its own queue. If a thread runs out of work, it gets a new task either from the tail of another thread's queue or from the general queue (work-stealing algorithm). The way new tasks are pushed and tasks are stolen optimizes locality and minimizes lock contention.

</details>

<details>
<summary><b>Q:</b> What is the role of the threshold (task granularity) in fork/join, and what are the consequences of choosing it badly?</summary>

**THRESHOLD** — размер, ниже которого задача больше не делится, а считается последовательно. Он определяет, **сколько будет задач** (гранулярность).
- **Слишком маленький** — огромное число крошечных задач, накладные расходы на создание и планирование задач съедают выигрыш.
- **Слишком большой** — задач мало, ядра простаивают, плохой баланс. Крайний случай: если весь вход меньше порога (массив из 7 элементов при пороге 1000), параллелизма нет вовсе — только overhead пула.

Фреймворк «старается», но **хороший выбор деления — задача программиста**.

**EN:** The THRESHOLD determines how many tasks there will be. If it is too small, the overhead of creating many small tasks dominates; if it is too large, there is little parallelism and poor balancing, and if the whole input is below the threshold the work is simply done sequentially. Generally speaking, fork/join is trying its best, but the really tricky refinements need to come from the programmer.

</details>

<details>
<summary><b>Q:</b> Why should join in fork/join make the task wait but not block the thread?</summary>

Родительская задача **должна дождаться** результатов подзадач — без этого нельзя их объединить (это суть join).

Но если бы **поток** при этом просто спал, то при глубокой рекурсии почти все потоки пула стояли бы в ожидании, и работать было бы некому (простой, а в худшем случае — застревание пула). Поэтому поток, выполняющий join, остаётся **доступным для другой работы** — пока ждёт, он может выполнять другие задачи (например, из своей очереди или украденные).

**EN:** The join makes the task wait for results, which is essential for it to work. But that join should not block a thread: the thread should still be available to do some work while it is executing a join. Otherwise, with recursive splitting, most pool threads would just sit waiting and the cores would be idle.

</details>

<details>
<summary><b>Q:</b> ExecutorService vs fork/join: what is the difference and when to use which?</summary>

- **ExecutorService** — общий пул для **независимых** задач: отдаём Runnable/Callable, получаем Future. Задачи лежат в общей очереди.
- **Fork/join** — для **рекурсивно делимых** задач (divide and conquer): задачи сами порождают подзадачи и ждут их через join; пул с work stealing **дополнительно балансирует** нагрузку.

Когда что: много отдельных задач (запросы, файлы) — ExecutorService; одна большая задача, которую можно делить пополам (сумма, сортировка большого массива) — fork/join.

**EN:** An ExecutorService allows easier execution of tasks: it holds a pool of threads and distributes submitted Runnables and Callables to them. The fork/join framework is built for divide and conquer: tasks split themselves into subtasks and join their results, and the ForkJoinPool with work stealing can also do some balancing of the load.

</details>

<details>
<summary><b>Q:</b> Explain the producer–consumer situation. What is a bounded buffer and why is it needed?</summary>

**Producer–consumer**: один поток производит данные, другой их потребляет (как `cat file | grep x`). Скорости у них **разные и непостоянные**, поэтому между ними нужен **буфер**.

Но буфер не должен расти бесконечно (иначе кончится память, если producer быстрее). **Bounded buffer** — буфер с **максимальным размером**:
- **полный** ⇒ producer останавливается и ждёт;
- **пустой** ⇒ consumer останавливается и ждёт;
- в промежутке заполненность колеблется, и **оба потока заняты**.

**EN:** There are many cases in parallel programming where there is a consumer producer situation, like a unix pipe. The speed of the threads may be different and not constant, so you want some buffering, but not a buffer which grows forever. A bounded buffer has a maximum size: if the buffer is full, the producer stops, if it is empty, the consumer stops. In between, it can fluctuate and keep both threads busy.

</details>

<details>
<summary><b>Q:</b> Why must a bounded buffer be thread-safe, and how do producers and consumers wait for each other?</summary>

С буфером работают **минимум два потока** одновременно, а может быть несколько producers и consumers ⇒ без синхронизации будут **race conditions** (потерянные элементы, испорченные указатели).

Устройство: массив + два указателя (начало/конец, по кругу) или двусвязный список. Синхронизация на мониторе:
- `put`: пока буфер полон — `wait()`; положить; `notifyAll()`;
- `take`: пока пуст — `wait()`; взять; `notifyAll()`.

Важно: условие проверять в **while**, и будить **notifyAll** — `notify` может разбудить «не того» (producer'а при полном буфере), и все застрянут. Готовый вариант — блокирующая очередь `ArrayBlockingQueue`.

**EN:** The buffer can use an array for the list and two pointers for start and end, or a doubly linked list. Whichever way it is implemented, it must be thread safe: at least two threads will read and write, and you could have multiple consumers and/or producers. A producer waits while the buffer is full and a consumer waits while it is empty, and after each change the waiting threads are notified (notifyAll with a while check). ArrayBlockingQueue is a bounded blocking queue: put() blocks while it is full and take() blocks while it is empty.

</details>

<details>
<summary><b>Q:</b> What is a semaphore, and how does it differ from a lock or mutex?</summary>

**Semaphore** — счётчик разрешений (permits). Поток делает `acquire()` (занять разрешение; если нет свободных — ждать) и `release()` (вернуть). Значит, в критическую секцию одновременно проходят **до x потоков** — например, **пул соединений** на x соединений.

- **Lock** пускает ровно **один** поток. **Mutex** (mutual exclusion) — то же самое; отдельного класса в Java нет, его роль играет **Semaphore(1)**. В Java lock и mutex по сути не отличаются; в C mutex может быть **общесистемным** (между процессами).
- У семафора **нет владельца** — `release()` может сделать другой поток; lock отпускает только захвативший поток.
- Семафоры и мьютексы изначально — конструкции **уровня ОС** для синхронизации **процессов**.

**EN:** In Java, there is a Semaphore class: it is initialized with a number, threads acquire from it, and this works for up to x threads; more have to wait until another one does a release. It behaves a bit like a lock, but it allows more than one thread in the critical section, like a connection pool. There is no mutex (mutual exclusion) class in Java; a semaphore with capacity 1 does the job, and there seems to be no difference between a lock and a mutex in Java, but in C you can use a system-wide mutex shared between processes. Semaphores and mutexes are constructs mainly used on OS level, to synchronize processes.

</details>
