# Лекция 06: Parallel Algorithm Design Principles; Fault-tolerance in parallel computing

Слайды: lecture-slides.pdf, стр. 90–101

## Parallel algorithm — что это
- **Sequential algorithm** — рецепт/последовательность базовых шагов решения задачи на serial computer.
  - EN: *A sequential algorithm is essentially a recipe or a sequence of basic steps for solving a given problem using a serial computer.*
- **Parallel algorithm** — рецепт решения задачи на **нескольких процессорах**. Это больше, чем просто перечисление шагов: добавляется **dimension of concurrency** — указание наборов шагов, которые можно выполнять одновременно.
  - EN: *A parallel algorithm is a recipe that tells us how to solve a given problem using multiple processors. Parallel algorithm involves more than just specifying the steps: dimension of concurrency — sets of steps that can be executed simultaneously.*
- Примеры, разбираемые далее: matrix-vector multiplication, database query processing.

## Что включает проектирование параллельного алгоритма
Некоторые или все из:

EN: *Parallel algorithm design may include some or all of the following:*

1. **Identifying** порций работы, которые можно выполнять concurrently.
   - EN: *Identifying portions of the work that can be performed concurrently.*
2. **Mapping** concurrent кусков работы на несколько процессов, работающих параллельно.
   - EN: *Mapping the concurrent pieces of work onto multiple processes running in parallel.*
3. **Distributing** входных, выходных и промежуточных данных программы.
   - EN: *Distributing the input, output, and intermediate data associated with the program.*
4. **Managing accesses** к данным, разделяемым несколькими процессорами.
   - EN: *Managing accesses to data shared by multiple processors.*
5. **Synchronizing** процессоров на разных стадиях выполнения.
   - EN: *Synchronizing the processors at various stages of the parallel program execution.*

## Два ключевых шага
1. **Decomposition** — разбиение вычисления на более мелкие вычисления.
   - EN: *Dividing a computation into smaller computations.*
2. **Mapping (assignment)** — назначение вычислений разным процессорам для параллельного выполнения.
   - EN: *Assigning computations to different processors for parallel execution.*
- Связующее звено между «computations» и «available processors» — **load balancing**.
  - EN: *How to perform the assignment of computations to processors? Computations — Load Balancing — available processors.*

## Manager–worker model
- Способ одновременно выполнять вычисления и **динамически** балансировать нагрузку с учётом **нагрузки** и **скорости** каждого процессора: manager раздаёт задания, worker, освободившись, получает следующее. (Будет в практике: MPI manager-worker.)
  - EN: *Manager - worker model: performing parallel calculations & load balancing simultaneously, in a dynamic way while taking into account each processor's load and speed.*

## Что может пойти не так
### Race condition — пример bank account
- Два потока: один делает 200 000 deposits (+1), другой 200 000 withdrawals (−1) над общим `balance` (начально 1000).
  - EN: *Bank Account Balance Update: will the balance be as expected in the end of the run?*
- Без синхронизации: **read-modify-write** (`tmp = balance; tmp ±= 1; balance = tmp`) ⇒ обновления теряются, итог ≠ 1000 — классический **race condition**.
  - EN: *Shows a classic read-modify-write race condition.*
- Исправление: **lock-protected critical section** (`with p.lock: balance[0] += 1`) — защищать минимально только само обновление.
  - EN: *Fixed version (lock-protected critical section).*

### Определения
- **Race condition** — два и более потока обращаются к общим данным одновременно; результат зависит от непредсказуемого порядка/таймингов. Одновременные чтения безопасны.
  - EN: *Race Conditions: these occur when two or more threads access shared data at the same time, leading to inconsistent results. The outcome depends on the unpredictable timing of thread execution. Simultaneous reads are safe.*
- **Data race** — конфликтующие обращения к одной ячейке, **хотя бы одно — запись**, без адекватной синхронизации.
  - EN: *A data race requires conflicting accesses to the same location, at least one being a write, without adequate synchronization.*
- **Deadlock** — два и более процесса ждут друг друга, чтобы освободить ресурсы ⇒ все застряли навсегда.
  - EN: *Deadlocks: this happens when two or more processes are waiting for each other to release resources, causing all of them to be stuck indefinitely.*
- **Livelock** — как deadlock, но **состояния процессов постоянно меняются** относительно друг друга, и никто не продвигается. Livelock — частный случай resource **starvation**.
  - EN: *A livelock is similar to a deadlock, except that the states of the processes involved in the livelock constantly change with regard to one another, none progressing. Livelock is a special case of resource starvation.*
- **Starvation** — конкретный процесс не продвигается (другие могут).
  - EN: *Starvation: the general definition states that a specific process is not progressing.*

| Condition | State changes? | Useful progress? |
|---|---|---|
| Deadlock | No | No |
| Livelock | Yes | No |
| Starvation | другие участники прогрессируют | один участник может никогда не продвинуться |

EN: *Deadlock: no state changes, no useful progress. Livelock: state changes, no useful progress. Starvation: other participants progress, one participant may never progress.*

- Аналогии: deadlock — 4 машины въехали на перекрёсток и каждая ждёт другую; livelock — два вежливых человека в коридоре одновременно шагают в одну сторону; starvation — несправедливый scheduler всегда обслуживает других.
  - EN: *Deadlock: four cars enter an intersection and each waits for another. Livelock: two polite people in a corridor repeatedly step to the same side. Starvation: an unfair scheduler repeatedly serves others but never one waiting participant.*

### Dining philosophers problem
- 5 философов за круглым столом, между соседями по одной вилке (5 вилок); чтобы есть, нужны обе (левая и правая); после еды кладёт обе.
  - EN: *Five philosophers sitting around a dining table. To eat, a philosopher requires two forks, which are placed between each pair of philosophers. A philosopher must pick up both forks (the left and right) before eating. After eating, the philosopher puts down both forks.*
- Все взяли левую вилку ⇒ **deadlock**.
  - EN: *All pick up their left fork: deadlock.*
- Все одновременно отпускают и повторяют ⇒ возможен **livelock**.
  - EN: *All repeatedly release and retry together: possible livelock.*
- Одного философа постоянно опережают ⇒ **starvation**.
  - EN: *One philosopher is continually beaten to both forks: starvation.*
- Решение: пронумеровать вилки и всегда брать **сначала вилку с меньшим номером** ⇒ разрывается **circular wait**.
  - EN: *Numbering forks and always acquiring the lower-numbered one first breaks circular wait.*

### Другие проблемы
- **Data corruption** — одновременная модификация общих данных без синхронизации ⇒ некорректное состояние.
  - EN: *Data Corruption: this can occur if multiple threads modify shared data simultaneously without proper synchronization mechanisms, leading to invalid or inconsistent data states.*
- **Synchronization errors** — нарушена координация между параллельными задачами.
  - EN: *Synchronization Errors: these errors occur when proper coordination among parallel tasks is not maintained, which can lead to incorrect program behavior.*
- **Fault tolerance issues** — отказ одного компонента может повлиять на всю систему.
  - EN: *Fault Tolerance Issues: in a parallel system, if one component fails, it can affect the entire system. Handling such failures and ensuring reliable execution can be challenging.*
- **Performance and load balancing errors** — одни потоки простаивают, другие перегружены.
  - EN: *Performance and Load Balancing Errors: inefficient distribution of workloads among processes can lead to some threads idling while others are overloaded, resulting in poor performance.*
- **Communication errors** — потеря сообщений, задержки, несовпадение протоколов.
  - EN: *Communication Errors: these errors can occur in distributed systems where processes communicate over a network. Issues could arise from message loss, delays, or mismatched communication protocols.*
- **Resource contention** — конкуренция за CPU time/memory ⇒ bottlenecks.
  - EN: *Resource Contention: when multiple processes compete for limited resources (like CPU time or memory), it can lead to bottlenecks or degraded performance.*
- **Floating-point non-reproducibility / round-off variation** — другой порядок операций ⇒ немного другой результат.
  - EN: *Floating-point non-reproducibility and round-off variation: due to different order of operations in parallel computations, results can vary slightly between serial and parallel executions due to rounding and precision issues.*
- **Dead/unreachable code** — некоторые пути кода не выполняются без правильной координации.
  - EN: *Dead Code or Unreachable Code: in parallel programming, some code paths may never be executed if not properly coordinated with the execution of other threads.*
- **Time-dependent errors** — проявляются только при определённых таймингах.
  - EN: *Time-dependent Errors: some errors may only manifest based on the timing of execution, which can differ in parallel environments compared to sequential execution.*
- Борьба: synchronization mechanisms (**mutexes, semaphores, barriers**), правильные design patterns, тщательное тестирование; safe programming languages.
  - EN: *Handling these errors typically involves using synchronization mechanisms (like mutexes, semaphores, or barriers), proper design patterns, and thorough testing to ensure correctness and reliability in parallel applications. Programming in a safe way - safe programming languages.*

## Taxonomy of causes of problems
| Category | Symptom | Example | Typical response |
|---|---|---|---|
| **Safety/correctness** | неверное состояние/результат | data race, atomicity violation | locks, atomics, reduction, ownership |
| **Liveness** | нет прогресса | deadlock, livelock, starvation | ordering, protocol redesign, fairness |
| **Communication/API** | зависание или неверные данные | collective mismatch, wrong tag/count/type | protocol checks |
| **Numerical** | разные «валидные» результаты | изменённый порядок FP reduction | stable/reproducible reduction |
| **Performance** | корректно, но медленно | imbalance, **false sharing**, contention | profiling, placement, redesign |
| **Resilience** | прерванное/испорченное выполнение | rank crash, node loss, silent bit flip | **checkpointing, replication, recovery** |

EN: *Safety/correctness: wrong state or result. Liveness: no progress. Communication/API: hang or wrong data. Numerical: different valid results. Performance: correct but slow. Resilience: interrupted or corrupted execution — checkpointing, replication, recovery.*

- Пример FP: $(10^{16} - 10^{16}) + 1 = 1$, но в double precision $10^{16} + (-10^{16} + 1) = 0$ (1 теряется при округлении) — сложение с плавающей точкой не ассоциативно.
  - EN: *Floating-point example: (10^16 - 10^16) + 1 = 1, but in double precision, 10^16 + (-10^16 + 1) ≈ 0.*

## Fault-tolerant parallel programming (in-class exercise 6)
- Вопросы для разбора: что такое fault tolerance (FT); модель отказа — какое состояние теряется (process/node crash, corrupted checkpoint, silent data corruption, потеря GPU, зависший worker); как обнаруживается отказ; механизм восстановления; overhead (время, хранение, избыточность); главное ограничение.
  - EN: *How to achieve fault tolerance in parallel programming? Failure model and what state is lost; how the failure is detected; recovery mechanism; runtime, storage, or redundancy overhead; one principal limitation.*
  - EN: *Fault tolerance is the ability of a parallel program to continue or correctly resume execution when some of its components (processes, nodes, accelerators, data) fail.* **[доп.]**
- Типовые механизмы (из таблицы): **checkpointing** (периодическое сохранение состояния и restart), **replication** (избыточные вычисления), **recovery**.
  - EN: *Checkpointing periodically saves the program state so it can be restarted from the last checkpoint; replication runs redundant copies of the computation; recovery restores a consistent state after a failure.* **[доп.]**
