# Лекция 06: Принципы проектирования параллельных алгоритмов (parallel algorithm design principles); отказоустойчивость (fault tolerance) в параллельных вычислениях

Слайды: lecture-slides.pdf, стр. 90–101

## Параллельный алгоритм (parallel algorithm) — что это
- **Последовательный алгоритм** (sequential algorithm) — рецепт, то есть последовательность базовых шагов решения задачи на последовательном компьютере (serial computer).
  - EN: *A sequential algorithm is essentially a recipe or a sequence of basic steps for solving a given problem using a serial computer.*
- **Параллельный алгоритм** (parallel algorithm) — рецепт решения задачи на **нескольких процессорах**. Это больше, чем просто перечисление шагов: добавляется **измерение одновременности** (dimension of concurrency) — указание наборов шагов, которые можно выполнять одновременно.
  - EN: *A parallel algorithm is a recipe that tells us how to solve a given problem using multiple processors. Parallel algorithm involves more than just specifying the steps: dimension of concurrency — sets of steps that can be executed simultaneously.*
- Примеры, разбираемые далее: умножение матрицы на вектор (matrix-vector multiplication), обработка запросов к базе данных (database query processing).

## Что включает проектирование параллельного алгоритма
Некоторые или все из следующих пунктов:

EN: *Parallel algorithm design may include some or all of the following:*

1. **Выявление** (identifying) частей работы, которые можно выполнять одновременно (concurrently).
   - EN: *Identifying portions of the work that can be performed concurrently.*
2. **Отображение** (mapping) одновременно выполнимых кусков работы на несколько процессов, работающих параллельно.
   - EN: *Mapping the concurrent pieces of work onto multiple processes running in parallel.*
3. **Распределение** (distributing) входных, выходных и промежуточных данных программы.
   - EN: *Distributing the input, output, and intermediate data associated with the program.*
4. **Управление доступом** (managing accesses) к данным, разделяемым несколькими процессорами.
   - EN: *Managing accesses to data shared by multiple processors.*
5. **Синхронизация** (synchronizing) процессоров на разных стадиях выполнения.
   - EN: *Synchronizing the processors at various stages of the parallel program execution.*

## Два ключевых шага
1. **Декомпозиция** (decomposition) — разбиение вычисления на более мелкие вычисления.
   - EN: *Dividing a computation into smaller computations.*
2. **Отображение, или назначение** (mapping, assignment) — назначение вычислений разным процессорам для параллельного выполнения.
   - EN: *Assigning computations to different processors for parallel execution.*
- Связующее звено между «вычислениями» (computations) и «доступными процессорами» (available processors) — **балансировка нагрузки** (load balancing).
  - EN: *How to perform the assignment of computations to processors? Computations — Load Balancing — available processors.*

## Модель «управляющий — рабочие» (manager–worker model)
- Способ одновременно выполнять вычисления и **динамически** балансировать нагрузку с учётом **загрузки** и **скорости** каждого процессора: управляющий (manager) раздаёт задания, рабочий (worker), освободившись, получает следующее. (Будет на практике: MPI manager-worker.)
  - EN: *Manager - worker model: performing parallel calculations & load balancing simultaneously, in a dynamic way while taking into account each processor's load and speed.*

## Что может пойти не так
### Состояние гонки (race condition) — пример с банковским счётом (bank account)
- Два потока: один делает 200 000 пополнений (deposits, +1), другой 200 000 снятий (withdrawals, −1) над общим `balance` (начальное значение 1000).
  - EN: *Bank Account Balance Update: will the balance be as expected in the end of the run?*
- Без синхронизации: **чтение-изменение-запись** (read-modify-write: `tmp = balance; tmp ±= 1; balance = tmp`) ⇒ обновления теряются, итог ≠ 1000 — классическое **состояние гонки**.
  - EN: *Shows a classic read-modify-write race condition.*
- Исправление: **критическая секция, защищённая блокировкой** (lock-protected critical section: `with p.lock: balance[0] += 1`) — защищать минимально, только само обновление.
  - EN: *Fixed version (lock-protected critical section).*

### Определения
- **Состояние гонки** (race condition) — два и более потока обращаются к общим данным одновременно; результат зависит от непредсказуемого порядка и времени выполнения. Одновременные чтения безопасны.
  - EN: *Race Conditions: these occur when two or more threads access shared data at the same time, leading to inconsistent results. The outcome depends on the unpredictable timing of thread execution. Simultaneous reads are safe.*
- **Гонка данных** (data race) — конфликтующие обращения к одной ячейке памяти, **хотя бы одно из которых — запись**, без надлежащей синхронизации.
  - EN: *A data race requires conflicting accesses to the same location, at least one being a write, without adequate synchronization.*
- **Взаимная блокировка** (deadlock) — два и более процесса ждут друг друга, чтобы освободить ресурсы ⇒ все застряли навсегда.
  - EN: *Deadlocks: this happens when two or more processes are waiting for each other to release resources, causing all of them to be stuck indefinitely.*
- **Активная блокировка** (livelock) — как взаимная блокировка, но **состояния процессов постоянно меняются** относительно друг друга, и никто не продвигается. Активная блокировка — частный случай **голодания** (starvation) по ресурсам.
  - EN: *A livelock is similar to a deadlock, except that the states of the processes involved in the livelock constantly change with regard to one another, none progressing. Livelock is a special case of resource starvation.*
- **Голодание** (starvation) — конкретный процесс не продвигается (другие могут).
  - EN: *Starvation: the general definition states that a specific process is not progressing.*

| Ситуация | Меняется ли состояние? | Есть ли полезный прогресс? |
|---|---|---|
| Взаимная блокировка (deadlock) | Нет | Нет |
| Активная блокировка (livelock) | Да | Нет |
| Голодание (starvation) | другие участники продвигаются | один участник может никогда не продвинуться |

EN: *Deadlock: no state changes, no useful progress. Livelock: state changes, no useful progress. Starvation: other participants progress, one participant may never progress.*

- Аналогии: взаимная блокировка — 4 машины въехали на перекрёсток, и каждая ждёт другую; активная блокировка — два вежливых человека в коридоре одновременно шагают в одну сторону; голодание — несправедливый планировщик (scheduler) всегда обслуживает других.
  - EN: *Deadlock: four cars enter an intersection and each waits for another. Livelock: two polite people in a corridor repeatedly step to the same side. Starvation: an unfair scheduler repeatedly serves others but never one waiting participant.*

### Задача об обедающих философах (dining philosophers problem)
- 5 философов за круглым столом, между соседями по одной вилке (всего 5 вилок); чтобы есть, нужны обе (левая и правая); после еды философ кладёт обе.
  - EN: *Five philosophers sitting around a dining table. To eat, a philosopher requires two forks, which are placed between each pair of philosophers. A philosopher must pick up both forks (the left and right) before eating. After eating, the philosopher puts down both forks.*
- Все взяли левую вилку ⇒ **взаимная блокировка** (deadlock).
  - EN: *All pick up their left fork: deadlock.*
- Все одновременно отпускают и повторяют ⇒ возможна **активная блокировка** (livelock).
  - EN: *All repeatedly release and retry together: possible livelock.*
- Одного философа постоянно опережают ⇒ **голодание** (starvation).
  - EN: *One philosopher is continually beaten to both forks: starvation.*
- Решение: пронумеровать вилки и всегда брать **сначала вилку с меньшим номером** ⇒ разрывается **круговое ожидание** (circular wait).
  - EN: *Numbering forks and always acquiring the lower-numbered one first breaks circular wait.*

### Другие проблемы
- **Порча данных** (data corruption) — одновременное изменение общих данных без синхронизации ⇒ некорректное состояние.
  - EN: *Data Corruption: this can occur if multiple threads modify shared data simultaneously without proper synchronization mechanisms, leading to invalid or inconsistent data states.*
- **Ошибки синхронизации** (synchronization errors) — нарушена согласованность между параллельными задачами.
  - EN: *Synchronization Errors: these errors occur when proper coordination among parallel tasks is not maintained, which can lead to incorrect program behavior.*
- **Проблемы отказоустойчивости** (fault tolerance issues) — отказ одного компонента может повлиять на всю систему.
  - EN: *Fault Tolerance Issues: in a parallel system, if one component fails, it can affect the entire system. Handling such failures and ensuring reliable execution can be challenging.*
- **Ошибки производительности и балансировки нагрузки** (performance and load balancing errors) — одни потоки простаивают, другие перегружены.
  - EN: *Performance and Load Balancing Errors: inefficient distribution of workloads among processes can lead to some threads idling while others are overloaded, resulting in poor performance.*
- **Ошибки обмена сообщениями** (communication errors) — потеря сообщений, задержки, несовпадение протоколов.
  - EN: *Communication Errors: these errors can occur in distributed systems where processes communicate over a network. Issues could arise from message loss, delays, or mismatched communication protocols.*
- **Конкуренция за ресурсы** (resource contention) — борьба за процессорное время (CPU time) и память ⇒ узкие места (bottlenecks).
  - EN: *Resource Contention: when multiple processes compete for limited resources (like CPU time or memory), it can lead to bottlenecks or degraded performance.*
- **Невоспроизводимость вычислений с плавающей точкой и разброс округления** (floating-point non-reproducibility / round-off variation) — другой порядок операций ⇒ немного другой результат.
  - EN: *Floating-point non-reproducibility and round-off variation: due to different order of operations in parallel computations, results can vary slightly between serial and parallel executions due to rounding and precision issues.*
- **Мёртвый или недостижимый код** (dead/unreachable code) — некоторые пути выполнения кода не срабатывают без правильной согласованности потоков.
  - EN: *Dead Code or Unreachable Code: in parallel programming, some code paths may never be executed if not properly coordinated with the execution of other threads.*
- **Ошибки, зависящие от времени** (time-dependent errors) — проявляются только при определённом порядке и скорости выполнения.
  - EN: *Time-dependent Errors: some errors may only manifest based on the timing of execution, which can differ in parallel environments compared to sequential execution.*
- Борьба: механизмы синхронизации (**мьютексы, семафоры, барьеры** — mutexes, semaphores, barriers), правильные шаблоны проектирования (design patterns), тщательное тестирование; безопасные языки программирования (safe programming languages).
  - EN: *Handling these errors typically involves using synchronization mechanisms (like mutexes, semaphores, or barriers), proper design patterns, and thorough testing to ensure correctness and reliability in parallel applications. Programming in a safe way - safe programming languages.*

## Классификация причин проблем (taxonomy of causes of problems)
| Категория | Симптом | Пример | Типичная реакция |
|---|---|---|---|
| **Безопасность/корректность** (safety/correctness) | неверное состояние или результат | гонка данных (data race), нарушение атомарности (atomicity violation) | блокировки, атомарные операции, редукция, владение данными (locks, atomics, reduction, ownership) |
| **Живучесть** (liveness) | нет прогресса | взаимная блокировка, активная блокировка, голодание | упорядочивание, переработка протокола, справедливость (ordering, protocol redesign, fairness) |
| **Обмен сообщениями/API** (communication/API) | зависание или неверные данные | несогласованные коллективные операции (collective mismatch), неверный tag/count/type | проверки протокола (protocol checks) |
| **Численные** (numerical) | разные «допустимые» результаты | изменённый порядок редукции с плавающей точкой (FP reduction) | устойчивая, воспроизводимая редукция (stable/reproducible reduction) |
| **Производительность** (performance) | корректно, но медленно | дисбаланс (imbalance), **ложное разделение** (false sharing), конкуренция (contention) | профилирование, размещение, переработка (profiling, placement, redesign) |
| **Устойчивость к сбоям** (resilience) | прерванное или испорченное выполнение | падение процесса (rank crash), потеря узла (node loss), незаметный сбой бита (silent bit flip) | **контрольные точки, дублирование, восстановление** (checkpointing, replication, recovery) |

EN: *Safety/correctness: wrong state or result. Liveness: no progress. Communication/API: hang or wrong data. Numerical: different valid results. Performance: correct but slow. Resilience: interrupted or corrupted execution — checkpointing, replication, recovery.*

- Пример с плавающей точкой: $(10^{16} - 10^{16}) + 1 = 1$, но в двойной точности (double precision) $10^{16} + (-10^{16} + 1) = 0$ (1 теряется при округлении) — сложение с плавающей точкой не ассоциативно.
  - EN: *Floating-point example: (10^16 - 10^16) + 1 = 1, but in double precision, 10^16 + (-10^16 + 1) ≈ 0.*

## Отказоустойчивое параллельное программирование (fault-tolerant parallel programming; in-class exercise 6)
- Вопросы для разбора: что такое отказоустойчивость (fault tolerance, FT); модель отказа — какое состояние теряется (падение процесса или узла, испорченная контрольная точка, незаметная порча данных (silent data corruption), потеря GPU, зависший рабочий процесс); как обнаруживается отказ; механизм восстановления; накладные расходы (overhead: время, хранение, избыточность); главное ограничение.
  - EN: *How to achieve fault tolerance in parallel programming? Failure model and what state is lost; how the failure is detected; recovery mechanism; runtime, storage, or redundancy overhead; one principal limitation.*
  - EN: *Fault tolerance is the ability of a parallel program to continue or correctly resume execution when some of its components (processes, nodes, accelerators, data) fail.* **[доп.]**
- Типовые механизмы (из таблицы): **контрольные точки** (checkpointing: периодическое сохранение состояния и перезапуск), **дублирование** (replication: избыточные вычисления), **восстановление** (recovery).
  - EN: *Checkpointing periodically saves the program state so it can be restarted from the last checkpoint; replication runs redundant copies of the computation; recovery restores a consistent state after a failure.* **[доп.]**
