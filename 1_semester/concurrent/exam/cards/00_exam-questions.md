# Карточки — Экзамен: примеры вопросов

<details>
<summary><b>Q:</b> Explain the general purpose of a Future.</summary>

**Future** — объект-заместитель (placeholder) для результата, который **ещё вычисляется** асинхронно. Задачу отдают на выполнение (`executor.submit(callable)` в Java, task/coroutine в asyncio) и сразу получают Future, а основной поток продолжает работу. Результат читают позже: `get()` блокирует, пока значение не готово, `isDone()` проверяет без блокировки; исключение из задачи передаётся при чтении результата.

Смысл: **отделить запуск вычисления от получения результата**, чтобы делать полезную работу в ожидании (I/O, долгие вычисления) без ручного управления потоками и синхронизацией.

Java `Future` — **read-only**. `CompletableFuture` (Java 8) — по сути **Promise**: его можно завершить вручную и строить цепочки (`thenApply`, `thenCompose`, `thenCombine`, `allOf`) без блокирующего `get()`.

**EN:** A Future is a mechanism where an object serves as a placeholder for a result yet to arrive; Future, Promise, Delay or Deferred largely refers to the same thing, and they are often used with concurrency, but also network operations. In Java, a Future (Java 5) is a read-only reference to a yet-to-be-computed value, and the value can be read once ready, for example `Future<String> future = executor.submit(callable)` and later `future.get()`. A CompletableFuture (Java 8, largely Java for a Promise) is a more complex framework: it can execute a method asynchronously, potentially in parallel, with `supplyAsync`. It is also possible to define a function which is executed when the CompletableFuture finished, similar to an event, and to chain or combine executions with `thenApply`, `thenCompose`, `thenCombine` and `allOf`. So the purpose is to start a computation, keep working, and collect the result later, which is more elegant than passing data back through a field and a getter after `join()`.

</details>

<details>
<summary><b>Q:</b> Who decides if a thread runs or is suspended? Explain the consequences of your answer.</summary>

Решает **scheduler операционной системы** (в Java — через JVM, потоки Java отображаются на потоки ОС). `start()` только делает поток **Runnable**, а когда он реально получит ядро и когда будет вытеснен (Ready ⇄ Running) — программист не контролирует.

Последствия:
- **Non-determinism**: порядок чередования потоков разный от запуска к запуску (пример Thread3).
- **Race conditions**: неатомарные операции (`++count` = read–modify–write) перемежаются, обновления теряются (CounterMain: ~37014 вместо 40000).
- Поэтому нужна **синхронизация** (`synchronized`, locks, atomic, semaphores), нельзя полагаться на тайминг или `sleep`.
- Ошибки трудно воспроизвести и отлаживать: на другой машине/нагрузке другое расписание.
- Блокировки при неудачном порядке дают **deadlock / livelock / starvation**.

**EN:** The operating system decides: `start()` makes the thread ready to start, but when it will actually start, when `run()` will be executed, is decided by the OS. In a multi-tasking system the OS controls assignment of processes to processors/cores and the time slices they execute (pre-emptive multi-tasking), and Java makes use of the OS thread support. The first consequence is non-determinism: two threads printing lines interleave differently on every run, and non-determinism is an important side effect of concurrency which makes programming a lot harder. When threads share data we get race conditions, where the result of a program depends on the execution schedule of the statements, which we do not control; `++count` is not atomic, so executions can overlap and four threads give 37014 instead of 40000. Therefore race conditions need to be controlled using synchronization: `synchronized` ensures that only one thread per monitor object can execute the block, and a thread that cannot obtain the monitor goes into blocked state.

</details>

<details>
<summary><b>Q:</b> Foster's methodology: explain the communication step.</summary>

После **partitioning** (разбиения на primitive tasks) определяем, **какой обмен данными нужен между задачами**:
- **Local** communication — задача общается с немногими соседями (например, клетка сетки с соседними клетками);
- **Global** communication — участвуют все/многие задачи (например, reduction, broadcast).
- Ищем **паттерн** (структуру) коммуникаций.

Критерии хорошего дизайна:
- все задачи делают **примерно одинаковое** число коммуникаций (баланс);
- каждая задача общается с **малым числом соседей**;
- коммуникации могут идти **concurrently**;
- вычисления задач тоже могут идти concurrently.

Коммуникация — накладные расходы параллельного алгоритма; следующий шаг (**agglomeration**) объединяет задачи как раз чтобы её уменьшить.

**EN:** Communication is the second step of Foster's methodology, after partitioning has produced primitive tasks. We ask which communication is needed between tasks, whether it is local (a few tasks) or global (all tasks), and whether there is any pattern in it, e.g. tasks form a grid and each cell communicates with its neighbours. The communication should satisfy these criteria: all tasks perform about the same number of communication operations, and each task should communicate only with a small number of neighbors, because communicating with many other tasks will add too much overhead. Also the communication operations should be able to proceed concurrently and tasks can perform their computations concurrently, otherwise the algorithm is likely to be inefficient and non-scalable to a larger problem instance. The next step, agglomeration, then combines tasks to reduce communication costs by increasing locality, as in the distributed sieve, where every process does the 2 to sqrt(n) part itself and so saves on communication.

</details>

<details>
<summary><b>Q:</b> Explain data parallelism.</summary>

**Data parallelism** — **одна и та же операция** параллельно применяется к **разным частям данных**. Данные делятся на куски (**domain decomposition**), каждый кусок обрабатывает свой поток/ядро/work-item.

- Противоположность — **functional (task) parallelism**: разные операции над одними данными или разные задачи.
- В Flynn's taxonomy соответствует **SIMD** (и SPMD на MIMD-машинах).
- Хорошо масштабируется с ростом данных (Gustafson), подходит для регулярных задач без зависимостей между элементами.
- Примеры в курсе: обработка 3D-объекта/изображения по пикселю, Java **parallel streams**, OpenMP `#pragma omp parallel for`, OpenCL kernel на каждый элемент (NDRange), GPU.

**EN:** Data parallelism means the same operation is applied in parallel to many pieces of the data. In Foster's partitioning step it comes from domain decomposition: decompose the data into many small pieces to which parallel computations may be applied and assign a primitive task to each piece, which is ideal for data parallelism. The slide example is transforming a 3D object, where it might be a good plan to transform each pixel on its own. In Flynn's taxonomy this is SIMD: all processing units execute the same instruction at any given clock cycle, each processing unit can operate on a different data element, and it is suitable for problems with a high degree of regularity, as in GPUs. The contrast is functional decomposition, which is ideal for functional parallelism, where different operations work on the same data. In Java a stream can be made parallel with `parallelStream()`, and streams use the fork/join framework for parallel execution.

</details>
