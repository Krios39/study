# Лекция 01: Введение (Introduction)

Слайды: session1.pdf; код: нет

## Терминология

- **Конкурентные вычисления** (concurrent) — общий термин, охватывает параллельные и распределённые вычисления (терминология не на 100% единая). Несколько действий одновременно «в процессе», но **не обязательно в один и тот же момент времени**: этого можно добиться разделением времени (time slices). Выглядит одновременно, но на деле нет. Пример: X на Linux запускает несколько приложений на одноядерном процессоре.
  - EN: *Concurrent: More than one action happening in progress. Must not actually be at the same time, can be achieved e. g. via time slices.*
- **Параллельные вычисления** (parallel) — несколько процессов выполняются **действительно одновременно**. Нужна аппаратная поддержка (многоядерные процессоры, multi-core). При правильном программировании дают ускорение (speedup).
  - EN: *Parallel: Several processes are carried out simultaneously. Requires appropriate hardware support (e. g. multi core processors). If programmed correctly, this can speed up tasks.*
- **Распределённые вычисления** (distributed computing) — несколько компьютеров, которые общаются **сообщениями** (message passing); компьютеры и процессы работают параллельно. В курсе: одна общая задача на нескольких машинах. Веб по схеме «клиент–сервер» (servlets + JavaScript) формально тоже распределённый, но это не фокус курса. Архитектуры: одноранговая (peer-to-peer), клиент–сервер (client-server) и др.
  - EN: *Distributed computing: Uses several computers, which communicate using messages. Computers and processes run in parallel.*
  - EN: *For distributed computing, message passing is the most important technique.*
- Иерархия: конкурентные ⊃ параллельные, распределённые ("You will find different views on this!").
  - EN: *The term concurrent is used as a general term encompassing parallel and distributed computing (as usual, the terminology is not 100% uniform).*
- Распределённые системы менее тесно связаны (less tightly coupled) ⇒ можно собрать больше ресурсов, но программировать сложнее.
  - EN: *Since distributed computing is less tightly coupled, it is possible to make more resources available in distributed computing than in parallel computing. On the other hand, distributed computing requires more work in programming to actually make use of the resources.*
- Параллелизм в реальном мире — "больше того же самого" (стройка, конвейеры), а не разделение труда.
  - EN: *In human societies, specialisation of labour is a key element. This is less common with parallelism, typically there is "more of the same".*

## Законы ускорения

**Закон Амдала** (Amdahl's law) — теоретическое ускорение (speedup) при распараллеливании части кода, p = доля кода, которую можно распараллелить:

EN: *Amdahl's law gives the theoretical speedup possible with parallelizing some part of the code. With p:=fraction of code that can be parallelized.*

- при бесконечном числе процессов: `speedup = 1 / (1 − p)`
  - EN: *This assumes an infinite number of processes, so with p=1 the speedup is infinite.*
- с N процессами: `speedup = 1 / ((1 − p) + p/N)`
- накладные расходы (overheads) не учитываются.
  - EN: *Where N is the number of processes. This does not consider overheads.*
- Ускорение **ограничено последовательной частью** (serial part): `speedup ≤ 1/(1−p)`. Если половина кода последовательна — время сокращается максимум на 50% (ускорение ≤ 2).
  - EN: *The speedup is limited by the non-parallel part: e. g. if half of the code is serial, the execution time can be shortened by 50% maximum.*

Таблица (ускорение):

| N \ p | 0.5 | 0.9 | 0.95 | 0.99 |
|---|---|---|---|---|
| 10 | 1.82 | 5.26 | 6.89 | 9.17 |
| 100 | 1.98 | 9.17 | 16.80 | 50.25 |
| 1 000 | 1.99 | 9.91 | 19.62 | 90.99 |
| 100 000 | 1.99 | 9.99 | 19.99 | 99.90 |

EN: *This means there are bounds beyond which more processes don't help.*

- Хорошая новость: последовательная часть часто мала и **уменьшается с ростом задачи** — инициализация и ввод-вывод (I/O) занимают постоянное или линейное время, а сам алгоритм (распараллеливаемая часть) может быть полиномиальным или хуже.
  - EN: *The good news is that often the serial part is small and gets smaller with larger problems.*

**Закон Густафсона (Gustafson's law, Gustafson–Barsis)** — последовательная часть считается константой: `speedup = s + p·N` (s — последовательная доля, p — параллельная).

EN: *Gustafson's law (or Gustafson-Barsis's law) considers sequential part constant.*

- Почти линейный рост. Смысл: не "ту же задачу быстрее", а **больше данных за то же время** ⇒ распараллеливание делает задачи **масштабируемыми** (scalable).
  - EN: *It means not that we can solve a problem with a given dataset in even shorter time, but we can take more data and still solve it in (roughly) the same time. That means parallelization can make problems scaleable.*

**Ускорение** (speedup):
- ускорение по **задержке** (latency) = time_old / time_new (в 2 раза быстрее ⇒ ускорение 2).
  - EN: *This was speedup in latency, which is simple timeold/timenew. So if the task takes half the time, we have a speedup of 2.*
- ускорение по **пропускной способности** (throughput) — относится к числу инструкций CPU.
  - EN: *There is also speedup in throughput, which refers to CPU instructions.*
- Обычно ограничено числом процессоров, но бывает (редко) **сверхлинейное ускорение** (super-linear speedup).
  - EN: *Speedup is not always restricted to number of processors, there are (rare) cases of super-linear speedup.*

## Таксономия Флинна (Flynn's taxonomy)

EN: *Flynn's taxonomy is a classic taxonomy of (concurrent) computer systems.*

| | Single Data | Multiple Data |
|---|---|---|
| **Single Instruction** | SISD | SIMD |
| **Multiple Instruction** | MISD | MIMD |

- **SISD** — один поток инструкций, один поток данных за такт. Старые ПК.
  - EN: *Only one instruction stream is being acted on by the CPU during any one clock cycle. Single Data: Only one data stream is being used as input during any one clock cycle.*
- **SIMD** — все процессорные элементы выполняют **одну и ту же инструкцию** за такт над **разными данными**. Подходит для регулярных задач. GPU, векторные машины (vector machines; суперкомпьютеры 1980-х, Cray X-MP 1982), обработка сигналов (signal processing, часто на FPGA).
  - EN: *All processing units execute the same instruction at any given clock cycle. Multiple Data: Each processing unit can operate on a different data element. Suitable for specific problems with high degree of regularity.*
- **MISD** — несколько потоков инструкций над одним потоком данных. Редко встречается на практике. **Конвейер** (pipelining) можно считать MISD: инструкция разбита на фазы, на каждом такте выполняются разные фазы нескольких команд.
  - EN: *Each processing unit operates on the data independently via separate instruction streams. A single data stream is fed into multiple processing units. Not common in practice.*
  - EN: *Pipelining could be considered a case of this: Instructions are split in phases, and with every clock cycle, different phases from several command are executed.*
- **MIMD** — у каждого процессора свой поток инструкций и свои данные. **Большинство современных компьютеров**: кластеры, грид-системы (grid), многоядерные ПК.
  - EN: *Every processor may be executing a different instruction stream. Every processor may be working with a different data stream. Most modern computers fall into that category.*

## Модели памяти в MIMD

- **Общая память** (shared memory) — все процессоры имеют прямой доступ к общей физической памяти. Типично для многоядерных систем. Обычно это **симметричный мультипроцессор** (SMP, Symmetric Multi-Processor): единое адресное пространство, равный доступ, равная скорость (кроме кэшей — но ими управляют автоматически).
  - EN: *Shared memory: All processors have direct access to common physical memory. Those are normally of the Symmetric Multi-Processor (SMP) type: Single address space, equal access, equal speed.*
  - **UMA** (uniform memory access, однородный доступ к памяти) — одинаковая стоимость доступа ко всей памяти.
    - EN: *In UMA, access is at uniform costs for all memory.*
  - **NUMA** (неоднородный доступ) — стоимость доступа разная (но доступ всё ещё прямой). Стало распространено с AMD Opteron и Intel Nehalem.
    - EN: *In NUMA, access can be at different costs (but is still direct).*
  - **PRAM** (Parallel Random Access Machine, параллельная машина с произвольным доступом) — "идеальный" компьютер с общей памятью (UMA) в теории.
    - EN: *Parallel Random Access Machine (PRAM) is a name for an "ideal" shared memory computer (a UMA machine) in theoretical work.*
- **Распределённая память** (distributed memory) — процесс "видит" только локальную память; к чужой обращается через обмен данными с другими процессами. Кластеры.
  - EN: *Distributed memory: Processes can only "see" local memory. Other memory is accessed by communicating with other processes.*
- **Распределённая общая память** (distributed shared memory) — и то и другое.
  - EN: *Distributed shared memory: There is shared and distributed memory.*
- **Гибридные системы** (hybrid) — кластер с многоядерными CPU в каждом узле. Очень распространено.
  - EN: *Hybrid systems have shared and distributed memory. An example would be a cluster with multi-core CPUs in each node.*

Плюсы и минусы:
- С общей памятью проще работать, **но она может вызывать состояния гонки** (race conditions).
  - EN: *Shared memory is easier to handle, but can cause race conditions.*
- Распределённая память заставляет тщательнее проектировать алгоритм.
  - EN: *Distributed memory forces more careful algorithm design.*
- Распределённая память даёт объёмы, недостижимые иначе.
  - EN: *Distributed memory can make capacities available not possible otherwise.*

**SMP** — по сути то же, что система с общей памятью; иногда так называют только системы без кэшей. Асимметричная многопроцессорность (asymmetric multiprocessing) почти устарела (раньше: один процессор для ОС, другой для приложений).

EN: *Symmetric multiprocessing (SMP), which is essentially the same as a shared memory system. Generally, it means a system where processors have access to resources at uniform cost.*

**Массово-параллельные системы** (massively parallel) — строго не определены (как и "суперкомпьютер"); GPU, большие кластеры; иногда так называют только кластеры со специальной сетью соединений (interconnect, не ethernet).

EN: *Massively parallel or massively parallel computers are not strictly defined. A GPU can be considered massively parallel as well as a large cluster or grid computer.*

## Программный уровень

- ОС: у **процессов своя память** ⇒ несколько процессов образуют систему с **распределённой памятью** (distributed memory) (на слайде опечатка "shared"; по смыслу процессы изолированы).
  - EN: *In standard operating systems, processes have their own memory.*
- **Потоки разделяют память** (threads share memory) ⇒ несколько потоков = система с общей памятью.
  - EN: *Threads share memory, so multiple threads form a shared memory system.*
- "Конкурентных языков программирования" (concurrent programming languages) как таковых нет — есть языки, подходящие для определённых видов конкурентного программирования. Иногда библиотеки делают язык параллельным (**OpenMP, MPI**).
  - EN: *In that sense, there are no concurrent programming languages, but languages suitable for certain types of concurrent programming. In some cases, libraries can make languages parallel (OpenMP, MPI).*
- Языки курса: Java, Python, C++.

## Итоги слайдов (summary)

- Конкурентность (concurrency) — одновременное выполнение программ; параллельные и распределённые вычисления — её подвиды.
  - EN: *Concurrency is the simultaneous execution of programs. Parallel and distributed are subtypes of it.*
- MIMD — типичная модель сегодня; SIMD — в GPU.
  - EN: *Multiple Instruction, Multiple Data (MIMD) is the typical model used today. Single Instruction, Multiple Data (SIMD) is used in GPUs.*
- Общая и распределённая память — важнейшее различие.
  - EN: *Shared memory and distributed memory is an important distinction.*
