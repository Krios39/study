# Карточки — Лекция 06: Parallel Algorithm Design Principles; Fault-tolerance in parallel computing

<details>
<summary><b>Q:</b> Чем parallel algorithm отличается от sequential algorithm? / *How does a parallel algorithm differ from a sequential algorithm?*</summary>

Sequential — рецепт (последовательность шагов) для serial computer. Parallel — рецепт решения на нескольких процессорах; кроме шагов он задаёт **dimension of concurrency** — какие наборы шагов можно выполнять одновременно.

**EN:** A sequential algorithm is essentially a recipe or a sequence of basic steps for solving a given problem using a serial computer. A parallel algorithm is a recipe that tells us how to solve a given problem using multiple processors, and it involves more than just specifying the steps: it adds the dimension of concurrency, the sets of steps that can be executed simultaneously.

</details>

<details>
<summary><b>Q:</b> Что включает проектирование параллельного алгоритма? (5 пунктов) / *What does parallel algorithm design include? (5 points)*</summary>

1. Identifying работы, выполнимой concurrently
2. Mapping concurrent частей на процессы
3. Distributing input/output/intermediate data
4. Managing accesses к разделяемым данным
5. Synchronizing процессоров на разных стадиях

**EN:** Parallel algorithm design may include identifying portions of the work that can be performed concurrently, mapping the concurrent pieces of work onto multiple processes running in parallel, and distributing the input, output, and intermediate data associated with the program. It also includes managing accesses to data shared by multiple processors and synchronizing the processors at various stages of the parallel program execution.

</details>

<details>
<summary><b>Q:</b> Назовите два ключевых шага проектирования параллельного алгоритма и что их связывает. / *Name the two key steps in the design of parallel algorithms and what connects them.*</summary>

1. **Decomposition** — разбиение вычисления на более мелкие части.
2. **Mapping/assignment** — назначение частей процессорам.
Между ними — **load balancing**.

**EN:** The two key steps in the design of parallel algorithms are dividing a computation into smaller computations and assigning computations to different processors for parallel execution. Load balancing connects the computations with the available processors.

</details>

<details>
<summary><b>Q:</b> Что такое manager–worker model и зачем она? / *What is the manager–worker model and what is it for?*</summary>

Manager раздаёт задания, освободившийся worker получает следующее. Так вычисления и **dynamic load balancing** выполняются одновременно с учётом нагрузки и скорости каждого процессора.

**EN:** The manager - worker model is a way of performing parallel calculations and load balancing simultaneously, in a dynamic way, while taking into account each processor's load and speed. The manager hands out tasks, and a worker that becomes free gets the next one.

</details>

<details>
<summary><b>Q:</b> Почему в примере с банковским счётом (deposits и withdrawals в двух потоках) баланс оказывается неверным? Как исправить? / *Why is the balance wrong in the bank account example (deposits and withdrawals in two threads)? How do you fix it?*</summary>

Неатомарный **read-modify-write** (`tmp=balance; tmp±=1; balance=tmp`): потоки читают старое значение и перезаписывают обновления друг друга — race condition. Исправление: lock-protected critical section вокруг обновления (`with lock: balance += 1`) или atomic-операции.

**EN:** The Bank Account Balance Update example shows a classic read-modify-write race condition: both threads read the old value and overwrite each other's updates. The fixed version uses a lock-protected critical section around the update.

</details>

<details>
<summary><b>Q:</b> Race condition vs data race? / *Race condition vs data race?*</summary>

- **Race condition**: результат зависит от непредсказуемого порядка/таймингов потоков, обращающихся к общим данным.
- **Data race**: конфликтующие обращения к одной ячейке, хотя бы одно — **запись**, без адекватной синхронизации. Одновременные чтения безопасны.

**EN:** Race conditions occur when two or more threads access shared data at the same time, leading to inconsistent results; the outcome depends on the unpredictable timing of thread execution. A data race requires conflicting accesses to the same location, at least one being a write, without adequate synchronization; simultaneous reads are safe.

</details>

<details>
<summary><b>Q:</b> Определите deadlock, livelock, starvation. / *Define deadlock, livelock, starvation.*</summary>

- **Deadlock** — процессы ждут друг друга бесконечно, состояние не меняется.
- **Livelock** — состояния постоянно меняются, но прогресса нет (частный случай starvation).
- **Starvation** — конкретный процесс не продвигается, хотя другие прогрессируют.

**EN:** Deadlock happens when two or more processes are waiting for each other to release resources, causing all of them to be stuck indefinitely. A livelock is similar to a deadlock, except that the states of the processes involved constantly change with regard to one another, none progressing; livelock is a special case of resource starvation. Starvation means that a specific process is not progressing.

</details>

<details>
<summary><b>Q:</b> Заполните таблицу: меняется ли состояние и есть ли полезный прогресс при deadlock / livelock / starvation? / *Fill in the table: do states change and is there useful progress in deadlock / livelock / starvation?*</summary>

| | State changes? | Progress? |
|---|---|---|
| Deadlock | No | No |
| Livelock | Yes | No |
| Starvation | другие прогрессируют | один может никогда |

**EN:** Deadlock: no state changes and no useful progress. Livelock: states change but there is no useful progress. Starvation: other participants progress, but one participant may never progress.

</details>

<details>
<summary><b>Q:</b> Приведите бытовые аналогии deadlock, livelock и starvation. / *Give everyday analogies of deadlock, livelock and starvation.*</summary>

- Deadlock: 4 машины на перекрёстке, каждая ждёт другую.
- Livelock: два вежливых человека в коридоре одновременно шагают в одну сторону.
- Starvation: несправедливый scheduler всегда обслуживает других.

**EN:** Deadlock: four cars enter an intersection and each waits for another. Livelock: two polite people in a corridor repeatedly step to the same side. Starvation: an unfair scheduler repeatedly serves others but never one waiting participant.

</details>

<details>
<summary><b>Q:</b> Dining philosophers: как возникают deadlock, livelock, starvation и как избежать deadlock? / *Dining philosophers: how do deadlock, livelock and starvation arise, and how do you avoid deadlock?*</summary>

- Все берут левую вилку → deadlock.
- Все одновременно отпускают и повторяют → livelock.
- Одного постоянно опережают → starvation.
Решение: пронумеровать вилки и всегда брать сначала **меньший номер** → разрывается circular wait.

**EN:** Five philosophers sit around a table with one fork between each pair, and a philosopher must pick up both forks before eating. All pick up their left fork: deadlock; all repeatedly release and retry together: possible livelock; one philosopher is continually beaten to both forks: starvation. Numbering forks and always acquiring the lower-numbered one first breaks circular wait.

</details>

<details>
<summary><b>Q:</b> Почему параллельная сумма чисел с плавающей точкой может отличаться от последовательной? Пример. / *Why can a parallel floating-point sum differ from a sequential one? Example.*</summary>

Сложение FP не ассоциативно, параллельная reduction меняет порядок. $(10^{16} - 10^{16}) + 1 = 1$, но $10^{16} + (-10^{16} + 1) = 0$ в double precision. Ответ: stable/reproducible reduction.

**EN:** Due to different order of operations in parallel computations, results can vary slightly between serial and parallel executions due to rounding and precision issues. For example, (10^16 - 10^16) + 1 = 1, but in double precision 10^16 + (-10^16 + 1) ≈ 0; the typical response is a stable/reproducible reduction.

</details>

<details>
<summary><b>Q:</b> Перечислите категории taxonomy of causes of problems с примерами. / *List the categories of the taxonomy of causes of problems, with examples.*</summary>

- Safety/correctness — data race, atomicity violation
- Liveness — deadlock, livelock, starvation
- Communication/API — collective mismatch, wrong tag/count/type
- Numerical — изменённый порядок FP reduction
- Performance — imbalance, false sharing, contention
- Resilience — rank crash, node loss, silent bit flip

**EN:** Safety/correctness gives a wrong state or result (data race, atomicity violation); liveness gives no progress (deadlock, livelock, starvation); communication/API gives a hang or wrong data (collective mismatch, wrong tag/count/type). Numerical problems give different valid results (changed floating-point reduction order), performance problems are correct but slow (imbalance, false sharing, contention), and resilience problems give interrupted or corrupted execution (rank crash, node loss, silent bit flip).

</details>

<details>
<summary><b>Q:</b> Какие типичные ответы (responses) на каждую категорию проблем? / *What are the typical responses to each category of problems?*</summary>

Safety → locks, atomics, reduction, ownership. Liveness → ordering, protocol redesign, fairness. Communication → protocol checks. Numerical → stable/reproducible reduction. Performance → profiling, placement, redesign. Resilience → checkpointing, replication, recovery.

**EN:** Safety/correctness: locks, atomics, reduction, ownership. Liveness: ordering, protocol redesign, fairness; communication/API: protocol checks; numerical: stable/reproducible reduction. Performance: profiling, placement, redesign; resilience: checkpointing, replication, recovery.

</details>

<details>
<summary><b>Q:</b> Какие ещё проблемы параллельных вычислений перечислены на слайдах (кроме race/deadlock)? / *What other problems of parallel computations are listed on the slides (besides races and deadlock)?*</summary>

Data corruption, synchronization errors, fault tolerance issues, performance/load balancing errors, communication errors (потеря/задержка сообщений, несовпадение протоколов), resource contention, FP non-reproducibility, dead/unreachable code, time-dependent errors.

**EN:** Data corruption, synchronization errors, fault tolerance issues, performance and load balancing errors, and communication errors from message loss, delays, or mismatched communication protocols. Also resource contention, floating-point non-reproducibility and round-off variation, dead code or unreachable code, and time-dependent errors.

</details>

<details>
<summary><b>Q:</b> Какими средствами борются с ошибками параллельных программ? / *What means are used to handle errors in parallel programs?*</summary>

Synchronization mechanisms (mutexes, semaphores, barriers), правильные design patterns, тщательное тестирование, safe programming languages.

**EN:** Handling these errors typically involves using synchronization mechanisms (like mutexes, semaphores, or barriers), proper design patterns, and thorough testing to ensure correctness and reliability in parallel applications. Another approach is programming in a safe way with safe programming languages.

</details>

<details>
<summary><b>Q:</b> Что такое fault tolerance в параллельном программировании и какие основные механизмы? / *What is fault tolerance in parallel programming and what are the main mechanisms?*</summary>

Способность продолжить/корректно завершить вычисление при отказе компонентов (crash процесса/узла, silent data corruption, потеря GPU, зависший worker). Механизмы: **checkpointing** (сохранение состояния + restart), **replication** (избыточность), recovery. Ценой overhead по времени, памяти/хранению или ресурсам.

**EN:** Fault tolerance is the ability to continue or correctly finish a computation when components fail, such as a process or node crash, silent data corruption, a lost GPU or accelerator, or a worker that hangs without exiting. The main mechanisms are checkpointing, replication and recovery, at the price of runtime, storage, or redundancy overhead. **[доп.]**

</details>

<details>
<summary><b>Q:</b> Какие вопросы нужно разобрать при анализе fault-tolerance подхода (по in-class exercise 6)? / *Which questions must be analysed for a fault-tolerance approach (per in-class exercise 6)?*</summary>

1. Failure model и какое состояние теряется
2. Как отказ обнаруживается
3. Механизм восстановления
4. Overhead (runtime, storage, redundancy)
5. Главное ограничение

**EN:** The failure model and what state is lost; how the failure is detected; the recovery mechanism; the runtime, storage, or redundancy overhead; and one principal limitation.

</details>

<details>
<summary><b>Q:</b> Что такое false sharing и к какой категории проблем он относится? / *What is false sharing and which category of problems does it belong to?*</summary>

Разные потоки пишут в разные переменные, лежащие в одной cache line, из-за чего cache coherence постоянно гоняет эту строку между ядрами. Результат корректен, но медленный — категория **Performance**.

**EN:** False sharing happens when different threads write to different variables that lie in the same cache line, so cache coherence keeps moving that line between cores. The result is correct but slow, so it belongs to the Performance category. **[доп.]**

</details>
