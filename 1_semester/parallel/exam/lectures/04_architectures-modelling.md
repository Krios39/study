# Лекция 04: Параллельные архитектуры (parallel architectures); аналитическое моделирование параллельных алгоритмов (analytical modelling of parallel algorithms)

Слайды: lecture-slides.pdf, стр. 57–89 (архитектуры: 57–68; аналитическое моделирование: 69–89)

> Примечание: в слайдах этой части нет сетевых топологий (network topologies) и изоэффективности (isoefficiency) — темы ограничены перечисленным ниже.

# Часть 1. Архитектуры параллельных компьютеров (parallel computer architectures)

## Классификация Flynn (Flynn's taxonomy)
Классификация по числу потоков инструкций (instruction streams) и потоков данных (data streams):

EN: *Flynn's taxonomy of parallel computers: Single instruction stream / Multiple instruction stream × Single data stream / Multiple data stream — SISD, SIMD, MISD, MIMD.*

| | Один поток данных (single data) | Много потоков данных (multiple data) |
|---|---|---|
| **Один поток инструкций (single instruction)** | SISD | SIMD |
| **Много потоков инструкций (multiple instruction)** | MISD | MIMD |

- **SISD** — последовательный (не параллельный) компьютер: за такт обрабатываются один поток инструкций и один поток данных. Примеры: старые мейнфреймы (mainframes), мини-компьютеры, рабочие станции (workstations), ранние ноутбуки.
  - EN: *A serial (non-parallel) computer. Single Instruction: only one instruction stream is being acted on by the CPU during any one clock cycle. Single Data: only one data stream is being used as input during any one clock cycle.*
- **SIMD** — одна управляющая инструкция применяется ко многим элементам данных; каждый обрабатывающий блок (processing unit) работает со своим элементом. Подходит для задач с высокой регулярностью (обработка графики и изображений).
  - EN: *One control instruction applying an operation to multiple data elements. Each processing unit can operate on a different data element. Best suited for specialized problems characterized by a high degree of regularity, such as graphics/image processing.*
  - Две разновидности: **процессорные матрицы** (Processor Arrays: Connection Machine CM-2, MasPar MP-1/MP-2) и **векторные конвейеры** (Vector Pipelines: Cray X-MP, Y-MP, C90, Fujitsu VP, NEC SX-2, Hitachi S820, ETA10). Также **GPU**.
    - EN: *Two varieties: Processor Arrays and Vector Pipelines.*
  - MasPar MP-2: 128×128 = 16384 процессора, у каждого 64 KB памяти, связи с соседями N-E-S-W (север, восток, юг, запад).
- **MISD** — редкая концептуальная категория, понимание которой зависит от интерпретации: несколько обрабатывающих блоков независимо обрабатывают один поток данных разными потоками инструкций. Пример машины: Carnegie-Mellon C.mmp. Типичные примеры применения: несколько фильтров над одним потоком данных с датчика; разнообразные избыточные вычисления (diverse redundant computations) для отказоустойчивости (fault tolerance); несколько криптоалгоритмов, пытающихся взломать одно сообщение.
  - EN: *A rare and interpretation-dependent conceptual category. Each processing unit operates on the data independently via separate instruction streams; a single data stream is fed into multiple processing units.*
- **MIMD** — каждый процессор может выполнять свой поток инструкций над своими данными; выполнение **асинхронное и недетерминированное** (asynchronous, nondeterministic). Самый распространённый тип: большинство суперкомпьютеров, кластеры, SMP, многоядерные (multi-core) и многосокетные (multisocket) серверы. Обычно MIMD-архитектуры включают SIMD-компоненты.
  - EN: *Every processor may be executing a different instruction stream; every processor may be working with a different data stream. Execution is asynchronous, nondeterministic. Currently, the most common type of parallel computers. Usually, MIMD architectures include SIMD execution sub-components.*

## Уточнение Flynn-Johnson для MIMD (Flynn-Johnson refinement of MIMD)
Две оси: **организация памяти** (memory organisation: глобальная / распределённая, global / distributed) × **механизм обмена и синхронизации** (communication/synchronization mechanism: общие переменные / передача сообщений, shared variables / message passing).

EN: *Flynn-Johnson's refinement of MIMD architectures: physical memory organisation (global memory / distributed memory) × communication/synchronization mechanism (shared variables / message passing).*

| | Общие переменные (shared variables) | Передача сообщений (message passing) |
|---|---|---|
| **Глобальная память (global memory)** | **GMSV** — мультипроцессоры с общей памятью (shared-memory multiprocessors) | **GMMP** — используется редко |
| **Распределённая память (distributed memory)** | **DMSV** — распределённая общая память (distributed shared memory) | **DMMP** — мультикомпьютеры с распределённой памятью (distributed-memory multicomputers) |

### Мультипроцессоры с общей памятью (shared-memory multiprocessors, GMSV)
- Общее адресное пространство; процессоры работают независимо, но используют одну и ту же память; изменения в памяти видны всем процессорам.
  - EN: *Shared address space. Multiple processors operate independently sharing the same memory resource. Changes in memory state affect all processors.*
- Исторически делятся на **UMA** и **NUMA** по времени доступа к памяти.
  - EN: *Historically classified as UMA and NUMA (according to memory access times).*
- **UMA (Uniform Memory Access, однородный доступ к памяти)**: одинаковые процессоры, равный доступ к памяти и одинаковое время доступа; иначе называется **CC-UMA** (Cache Coherent UMA, UMA с когерентными кэшами). (Обычно это SMP.)
  - EN: *Uniform Memory Access (UMA): identical processors; equal access and access times to memory. Sometimes called CC-UMA - Cache Coherent UMA.*
  - **Когерентность кэшей** (cache coherence): аппаратура поддерживает согласованность кэшированных копий каждой ячейки памяти, но **когда** другой поток может безопасно увидеть запись, определяют синхронизация и модель памяти (memory model) языка. Реализуется на аппаратном уровне.
    - EN: *Cache coherence: hardware keeps cached copies of each memory location coherent, but synchronization and the language memory model determine when another thread may safely observe a write. Implemented at the hardware level.*
- **NUMA (Non-Uniform Memory Access, неоднородный доступ к памяти)**: часто это физическое объединение двух и более SMP; один SMP может напрямую обращаться к памяти другого; время доступа к разным модулям памяти неодинаково, доступ через межсоединение (link) медленнее. Если когерентность кэшей поддерживается — **CC-NUMA**.
  - EN: *Non-Uniform Memory Access (NUMA): often made by physically linking two or more SMPs. One SMP can directly access memory of another SMP. Not all processors have equal access time to all memories. Memory access across link is slower. If cache coherency is maintained, then may also be called CC-NUMA - Cache Coherent NUMA.*
- **Плюсы**: глобальное адресное пространство (global address space) — удобная для программиста модель памяти; обмен данными между задачами быстрый и однородный (память находится близко к CPU).
  - EN: *Advantages: global address space provides a user-friendly programming perspective to memory; data sharing between tasks is both fast and uniform due to the proximity of memory to CPUs.*
- **Минусы**: плохая масштабируемость связи между памятью и CPU; в системах с когерентными кэшами трафик управления кэшем и памятью растёт геометрически; программист сам отвечает за синхронизацию, обеспечивающую «корректный» доступ к общей памяти.
  - EN: *Disadvantages: lack of scalability between memory and CPUs; for cache coherent systems, geometrically increase traffic associated with cache/memory management; programmer responsibility for synchronization constructs that ensure "correct" access of global memory.*

### Распределённая память (distributed memory, DMMP)
- Процессоры соединены сетью, у каждого своя локальная (private) память; **глобального адресного пространства нет**; процессоры независимы; связь через **передачу сообщений** (message passing) — явные операции обмена.
  - EN: *Networked processors with their private memories. No global memory address space. All processors independent. Communication via message-passing: explicit communication operations.*
- **Плюсы**: объём памяти растёт вместе с числом процессоров; нет накладных расходов при доступе к локальной памяти (не нужна когерентность кэшей); можно использовать готовые серийные (off-the-shelf) компоненты.
  - EN: *Advantages: memory is scalable with the number of processors; no overhead accessing local memory; easy to use off-the-shelf components.*
- **Минусы**: обмен данными организует программист; отображение структур данных на систему может быть сложным; задержка и пропускная способность обмена зависят от размера сообщения, топологии, конкуренции за ресурсы (contention) и размещения.
  - EN: *Disadvantages: communication has to be orchestrated by the programmer; data structures' mapping to the system can be complicated; communication latency and bandwidth depend on message size, topology, contention and placement.*

### Гибридная распределённо-общая память (hybrid distributed-shared memory)
- Каждый узел — машина с общей памятью (память разделяется между CPU и GPU); узлы объединены в систему с распределённой памятью; для передачи данных между узлами нужен обмен по сети.
  - EN: *Each node a shared memory machine: memory components shared between CPUs and GPUs. Nodes connected in a distributed memory machine: network communication required to move data between the nodes.*
- Используется в большинстве высокопроизводительных систем; по всем признакам останется преобладающей архитектурой в обозримом будущем.
  - EN: *Used in most high end computing systems nowadays. All signs show that this will be the prevailing architecture type for the foreseeable future.*
- **Пример узла LUMI-G**: один 64-ядерный AMD EPYC; 512 GiB памяти CPU в 4 NUMA-доменах; 4 модуля MI250X по 2 кристалла GPU (GPU die); 64 GiB HBM на каждый кристалл GPU; связи CPU-GPU, GPU-GPU и сеть с разной пропускной способностью; **MPI между узлами, HIP/OpenMP внутри узла**.
  - EN: *LUMI-G node: one 64-core AMD EPYC CPU; 512 GiB CPU memory divided among four NUMA domains; four MI250X packages, each containing two GPU dies; MPI between nodes and HIP/OpenMP within a node.*

## Итоговая классификация (taxonomy summary) по уровням
| Уровень | Пример | Классификация |
|---|---|---|
| Скалярный поток (scalar thread) | один поток инструкций | близко к SISD |
| Векторная инструкция (vector instruction) | AVX2, SVE | SIMD |
| Варп / волновой фронт GPU (warp/wavefront) | потоки CUDA/HIP, выполняемые группами | **SIMT** поверх SIMD-аппаратуры |
| Узел CPU (CPU node) | ядра с общим адресным пространством | MIMD с общей памятью |
| Кластер (cluster) | узлы с раздельной памятью | MIMD с распределённой памятью |
| LUMI | всё вложено друг в друга | гибрид (hybrid) |

EN: *GPU warp/wavefront: CUDA or HIP threads executed in groups — SIMT over SIMD hardware. CPU node: independent cores sharing an address space — MIMD shared memory. Cluster: nodes with separate memories — MIMD distributed memory. LUMI: all the above nested together — Hybrid.*

## Обработка в памяти и рядом с памятью (processing in and near memory, PIM)
- Мотивация: перенос данных может стоить больше времени и энергии, чем сама арифметика.
  - EN: *Motivation: transferring data can cost more time and energy than the arithmetic.*
- Идея: перенести отдельные операции ближе к хранимым данным.
  - EN: *Idea: move selected operations closer to the stored data.*
- Подходящие кандидаты: операции, **ограниченные пропускной способностью** (bandwidth-bound), с большим параллелизмом по данным (data parallelism).
  - EN: *Good candidates: bandwidth-bound operations with substantial data parallelism.*
- Плюсы: меньше трафика за пределы чипа (off-chip), больше внутренняя пропускная способность памяти.
  - EN: *Benefits: less off-chip traffic and greater internal memory bandwidth.*
- Проблемы: ограниченный набор операций, размещение данных (data placement), удобство программирования (programmability), когерентность (coherence), переносимость (portability).
  - EN: *Challenges: restricted operations, data placement, programmability, coherence and portability.*
- Примеры: Samsung **HBM-PIM**, **UPMEM** (вычислительные блоки на основе RISC-V внутри DRAM).
- Вопрос: является ли PIM новой категорией Flynn или это другое архитектурное измерение? (Скорее другое измерение: где выполняются вычисления относительно данных, а не сколько потоков инструкций и данных.)
  - EN: *Question: Does PIM create a new Flynn category, or does it describe a different architectural dimension?*

# Часть 2. Аналитическое моделирование параллельных систем (analytical modelling of parallel systems)
(По Grama, Gupta, Karypis, Kumar, *Introduction to Parallel Computing*, 2003.)

## Основы
- Последовательный алгоритм оценивается асимптотическим временем работы (asymptotic runtime) $T(n)$:
  - EN: *A sequential algorithm is evaluated by its runtime (in general, asymptotic runtime T(n) as a function of input size n).*
  - $T(n) = O(f(n))$, если $\exists c, n_0 > 0: T(n) \le c f(n)\ \forall n \ge n_0$;
  - $T(n) = \Omega(f(n))$, если $T(n) \ge c f(n)\ \forall n \ge n_0$;
  - $T(n) = \Theta(f(n))$, если $T(n) = O(f(n))$ и $T(n) = \Omega(f(n))$.
  - Асимптотика не зависит от платформы («с точностью до константы»).
    - EN: *The asymptotic runtime is independent of the platform. Analysis "at a constant factor".*
- Параллельный алгоритм оценивается как функция от размера входа, числа процессоров и коммуникационных параметров машины ⇒ анализировать его нужно **с учётом платформы**.
  - EN: *A parallel algorithm is evaluated by its runtime in function of the input size, the number of processors, communication parameters of the machine. An algorithm must therefore be analyzed in the context of the underlying platform.*
- **Параллельная система** (parallel system) = параллельный алгоритм + платформа.
  - EN: *A parallel system is a combination of a parallel algorithm and an underlying platform.*
- **Реальное (настенное) время** (wall clock time) — время от старта первого процессора до остановки последнего.
  - EN: *Wall clock time - the time from the start of the first processor to the stopping time of the last processor in a parallel ensemble.*
- Вопросы: с какой последовательной версией сравнивать? (нельзя брать неоптимальную, чтобы приукрасить параллельную); голое число операций с плавающей точкой (raw FLOP count) бесполезно, если задача при этом не решается.
  - EN: *What's the baseline serial version with which we compare? Can we use a suboptimal serial program to make our parallel program look more attractive? Raw FLOP count - what good are FLOP counts when they don't solve a problem?*

## Источники накладных расходов (sources of overhead)
Два процессора не дают двукратного ускорения из-за:

EN: *If I use two processors, shouldn't my program run twice as fast? No - a number of overheads, including wasted computation, communication, idling, and contention cause degradation in performance.*

- **Обмена данными и синхронизации** (communication and synchronization) — процессорам приходится «общаться».
  - EN: *Communication and synchronization: processors working on any non-trivial parallel problem will need to talk to each other.*
- **Зависимостей** (dependencies): создание и планирование задач, конкуренция за ресурсы (contention), когерентность кэшей или **ложное разделение** (false sharing), последовательные участки.
  - EN: *Dependencies: task creation/scheduling, contention, cache coherence or false sharing, and serial sections.*
- **Простоя** (idling): из-за дисбаланса нагрузки, синхронизации, последовательных частей.
  - EN: *Idling: processes may idle because of load imbalance, synchronization, or serial components.*
- **Дисбаланса нагрузки** (load imbalance) — из-за алгоритма или системы.
  - EN: *Load imbalance: due to algorithm or system.*
- **Лишних вычислений** (excess computation) — вычислений, которых нет в последовательной версии (алгоритм трудно распараллелить, или вычисления дублируются, чтобы уменьшить обмен данными).
  - EN: *Excess Computation: this is computation not performed by the serial version. This might be because the serial algorithm is difficult to parallelize, or that some computations are repeated across processors to minimize communication.*

## Метрики производительности (performance metrics)
- **Время выполнения** (execution time): последовательное $T_S$ — от начала до конца на одном компьютере; параллельное $T_P$ — от старта на первом компьютере до окончания на последнем.
  - EN: *Execution time = time elapsed between beginning and end of execution on a sequential computer; beginning on first computer and end on last computer on a parallel computer.*
- $T_{all} = p\,T_P$ — суммарное время всех обрабатывающих элементов (processing elements, PE).
  - EN: *The total time collectively spent by all the processing elements: Tall = p TP (p is the number of processors).*
- **Суммарные накладные расходы** (total overhead), функция накладных расходов: $T_o = p\,T_P - T_S$ — суммарное время, потраченное на бесполезную работу.
  - EN: *Tall - TS is then the total time spent by all processors combined in non-useful work. This is called the total overhead. The overhead function: To = p TP - TS.*
- **Ускорение** (speedup): $S = \dfrac{T_S}{T_P}$ — отношение времени решения на одном процессоре ко времени на $p$ одинаковых обрабатывающих элементах. Проверка ускорения при **фиксированном размере задачи** = **ТЕСТ СИЛЬНОЙ МАСШТАБИРУЕМОСТИ** (strong scaling test).
  - EN: *Speedup (S) is the ratio of the time taken to solve a problem on a single processor to the time required to solve the same problem on a parallel computer with p identical processing elements. Checking algorithm's speedup for given (fixed) problem size -- called STRONG SCALING TEST.*
- **Базовая версия** (baseline): всегда берётся **лучшая последовательная программа** $T_{best}(n)$.
  - EN: *For the purpose of computing speedup, we always consider the best sequential program as the baseline.*
  - Пример: последовательная сортировка пузырьком (bubble sort) — 52 с, параллельная чёт-нечётная сортировка (odd-even sort) — 14 с ⇒ «относительное ускорение» (relative speedup) 52/14 = 3.71. Но последовательный quicksort работает 12 с ⇒ честное ускорение 12/14 = **0.86**.
    - EN: *The relative speedup to the bubble-sort baseline would appear to be 52/14 = 3.71. What if serial quicksort only took 12 seconds? In this case, the speedup is 12/14 = 0.86. This is a more realistic assessment of the system.*

### Пример: сложение n чисел на n процессорах
- Частичные суммы поднимаются по логическому бинарному дереву процессоров: $\log n$ шагов (для $n=16$ — 4 шага).
  - EN: *If n is a power of two, we can perform this operation in log n steps by propagating partial sums up a logical binary tree of processors.*
- Сложение занимает $t_c$, передача слова — $t_s + t_w$ ⇒ $T_P = \Theta(\log n)$, $T_S = \Theta(n)$ ⇒ $S = \Theta(n/\log n)$.
- Конкретно при $n=p=16$ и бесплатном обмене: $T_s = 15t_a$, $T_p = 4t_a$ ⇒ $S = 15/4 = 3.75$, $E = 3.75/16 \approx 0.234$.
- Асимптотически $E = \Theta(1/\log n)$.

### Границы ускорения (speedup bounds)
- Минимум — **0** (параллельная программа никогда не завершается).
  - EN: *Speedup can be as low as 0 (the parallel program never terminates).*
- Теоретически $S \le p$.
  - EN: *Speedup, in theory, should be upper bounded by p - after all, we can only expect a p-fold speedup if we use p times as many resources.*
- $S > p$ возможно, только если каждый обрабатывающий элемент тратит меньше $T_S/p$; но тогда один процессор мог бы выполнять их работу по очереди (разделение времени, time-slicing) и получилась бы более быстрая последовательная программа — противоречие с тем, что за базу взята лучшая последовательная программа.
  - EN: *A speedup greater than p is possible only if each processing element spends less time than TS / p for solving the problem. In this case, a single processor could be timesliced to achieve a faster serial program, which contradicts our assumption of fastest serial program as basis for speedup.*

### Сверхлинейное ускорение (superlinear speedup, $S > p$) — откуда оно берётся на практике
1. **Параллельная версия выполняет меньше работы**: поиск узла в неструктурированном дереве обходом в глубину (DFS) на 2 обрабатывающих элементах — PE0 ищет в левом поддереве, PE1 в правом; решение находится после раскрытия лишь части узлов, а последовательный обход в глубину проходит почти всё дерево.
   - EN: *One reason for superlinearity is that the parallel version does less work than corresponding serial algorithm.*
2. **Сверхлинейность за счёт ресурсов** (resource-based superlinearity): больший суммарный объём кэша и пропускная способность памяти ⇒ выше доля попаданий в кэш.
   - EN: *Resource-based superlinearity: the higher aggregate cache/memory bandwidth can result in better cache-hit ratios, and therefore superlinearity.*
   - Пример: 1 процессор, кэш 64 KB — доля попаданий 80%. На 2 процессорах — 90% попаданий в кэш, 8% обращений к локальной памяти, 2% к удалённой.
   - Кэш 2 ns, DRAM 100 ns, удалённая память 400 ns.
   - 1 PE: $0.8\cdot2 + 0.2\cdot100 = 21.6$ ns на обращение. 2 PE: $0.9\cdot2 + 0.08\cdot100 + 0.02\cdot400 = 17.8$ ns.
   - Ускорение $= 2\cdot21.6/17.8 \approx$ **2.43** > 2.

### Эффективность (efficiency)
- Эффективность при сильном масштабировании (strong-scaling efficiency) — доля достигнутого ускорения от идеального $p$-кратного:
  $$E_p(N) = \frac{S_p(N)}{p} = \frac{T_1(N)}{p\,T_p(N)}$$
  - EN: *Strong-scaling efficiency measures achieved speedup relative to the ideal p-fold speedup on p identical processing elements.*
- В обычной модели, где объём работы сохраняется (work-preserving), $0 < E \le 1$.
  - EN: *Under the usual work-preserving ideal model, 0 < E ≤ 1.*
- Измеренная $E > 1$ возможна: эффекты кэша, больший суммарный объём пропускной способности памяти, сокращение работы, слабая базовая версия.
  - EN: *Measured E > 1 is possible with cache effects, additional aggregate memory bandwidth, reduced work, or a weak baseline.*
- Могут ли все ядра показывать 100% загрузки (utilisation) при плохой эффективности? **Да** — ядра могут активно ждать (busy-wait), пересчитывать, конкурировать за ресурсы или выполнять служебную работу.
  - EN: *Can all cores show 100% utilisation while parallel efficiency is poor? Yes -- cores may be busy waiting actively, recomputing, contending, or performing overhead.*

## Закон Amdahl (Amdahl's law), фиксированный объём работы (fixed workload)
- $\sigma$ — доля **последовательной** части (от эталонного времени выполнения), $0 \le \sigma \le 1$:
  $$T_p = T_s\left(\sigma + \frac{1-\sigma}{p}\right) + T_{overhead}(p)$$
  - EN: *For a fixed workload, let σ denote the fraction of reference execution time that remains serial. Assume that the rest 1 - σ is parallelised optimally.*
- При оптимальном распараллеливании остатка $1-\sigma$ и нулевых накладных расходах:
  $$S(N,P) = \frac{1}{\sigma + \frac{1-\sigma}{p}} \le \frac{1}{\sigma}$$
- Пример 1: $\sigma = 0.67$ (33% распараллеливается), $P = 10$: $S = \frac{1}{0.67 + 0.33/10} = 1.42$.
- Пример 2: $\sigma = 0.05$:

| P | макс. S | макс. E |
|---|---|---|
| 2 | 1.9 | 95% |
| 4 | 3.5 | 87% |
| 10 | 6.9 | 69% |
| 20 | 10.3 | 51% |
| 100 | 16.8 | 17% |
| ∞ | 20 | → 0 |

- График Amdahl: при параллельной доле 50/75/90/95% ускорение упирается в 2/4/10/20.

## Закон Gustafson-Barsis (Gustafson-Barsis' law), масштабируемый объём работы (scaled workload)
- Gustafson и Barsis (Sandia), 1988, «Reevaluating Amdahl's Law»: на 1024-процессорном nCUBE 10 получили масштабированное ускорение ≈ 1016…1020 при $\sigma \approx 0.004…0.008$ (по Amdahl было бы всего 125…250).
  - EN: *p=1024 and σ=0.004...0.008, the scaled speedup is approximately 1016...1020 (according to Amdahl's S might be 125...250).*
- **Масштабированное ускорение** (scaled speedup):
  $$S_G(p) = \sigma + p(1-\sigma) = p - (p-1)\sigma$$
  (здесь $\sigma$ — доля последовательной части во времени параллельного выполнения).
  - EN: *SG(p) = σ + p(1-σ) = p - (p-1)σ.*
- Почему это не противоречит закону Amdahl: математически он верен, но в общем случае $\sigma = \sigma(N) \ne const$ — **обычно $\sigma$ уменьшается с ростом N**.
  - EN: *Does Amdahl's law hold? Mathematically - yes. But, in general, σ = σ(N) ≠ const. Usually, σ decreases with N growing!*
- **Amdahl**: как быстро можно решить **ту же самую** задачу. **Gustafson**: насколько **большую** задачу можно решить примерно за то же время.
  - EN: *Amdahl asks how quickly we can solve the same problem. Gustafson asks how much larger a problem we can solve in approximately the same time.*
- Алгоритм называется **эффективно параллельным** (effectively parallel), если $\sigma \to 0$ при $N \to \infty$.
  - EN: *Algorithm is said to be effectively parallel if σ → 0 with N → ∞.*

## Масштабированная эффективность (scaled efficiency) — ТЕСТ СЛАБОЙ МАСШТАБИРУЕМОСТИ (weak scaling test)
$$E_S(N,P) := \frac{t_{seq}(N)}{t_{par}(P\cdot N, P)}$$
- Размер задачи растёт пропорционально числу процессоров — остаётся ли время прежним?
  - EN: *Checking an algorithm's scaled efficiency -- called also: WEAK SCALING TEST. Problem size increasing accordingly with adding new processors - does time remain the same?*
- $0 < E_S \le 1$; если $E_S = 1$ — линейное (масштабированное) ускорение.
  - EN: *0 < ES(N, P) ≤ 1. If ES(N, P) = 1 - linear speedup.*
- Эффективность при слабом масштабировании (weak-scaling efficiency): $E_{weak}(p) = \dfrac{T(N_0, 1)}{T(N(p), p)}$, где $N(p)$ выбирается так, чтобы каждому процессору досталось примерно одинаковое количество работы.
  - EN: *Weak-scaling efficiency, where N(p) is chosen so that each processor receives approximately the same amount of work.*
- Идеальное слабое масштабирование — это **постоянное время**, а не автоматически «линейное ускорение».
  - EN: *Ideal weak scaling means constant runtime, not automatically "linear speedup."*

## Способы повысить эффективность (methods to increase efficiency)
- Факторы: время обмена данными, время ожидания, дополнительные вычисления, изменение или улучшение алгоритма.
  - EN: *Factors influencing efficiency: communication time, waiting time, additional computations, changing/improving algorithm.*
- **Совмещение обмена и вычислений** (overlapping communication and computations): пример — параллельное умножение Ax для разреженных (sparse) матриц при декомпозиции области (domain decomposition): запустить неблокирующий обмен и считать внутренние части области ⇒ экономия на ожидании.
  - EN: *Overlapping communication and computations. Example: parallel Ax-operation for sparse matrices in Domain Decomposition setups: starting communication (non-blocking); calculations at inside parts of the region => economy in waiting times.*
- **Дополнительные вычисления вместо обмена** (extra computations instead of communication): считать на месте, а не получать результаты по сети. Пример: генерация случайных чисел — рассылается (broadcast) только **начальное значение** (seed), а числа генерируются параллельно детерминированным алгоритмом.
  - EN: *Extra computations instead of communication: computations in place instead of importing the results over the network. Example: random number generation. Broadcasting only seed and generate in parallel (with deterministic algorithm).*
- Инструменты профилирования (profiling tools): MPE (jumpshot), LMPI, mpiP; Valgrind, TotalView, Vampir, Allinea OPT, HPCToolkit, OpenSpeedShop, Paraver+Extrae; Linux gprof (флаг `-pg`); SUN prof/gprof/prism.

## Стоимость параллельного алгоритма (cost of a parallel algorithm)
- **Стоимость** (cost) $= p \times T_P$ — сумма времени, которое каждый обрабатывающий элемент тратит на задачу. Синонимы: **работа** (work), **произведение «процессоры × время»** (processor-time product).
  - EN: *Cost is the product of parallel runtime and the number of processing elements used (p x TP). Cost reflects the sum of the time that each processing element spends solving the problem. Cost is sometimes referred to as work or processor-time product.*
- **Оптимальность по стоимости** (cost-optimal): стоимость на параллельной машине асимптотически равна стоимости последовательного решения: $p\,T_P = \Theta(T_S)$.
  - EN: *A parallel system is said to be cost-optimal if the cost of solving a problem on a parallel computer is asymptotically identical to serial cost.*
- Поскольку $E = T_S/(p\,T_P)$, для систем, оптимальных по стоимости, $E = \Theta(1)$.
  - EN: *Since E = TS / p TP, for cost optimal systems, E = Θ(1).*
- **Пример**: сложение n чисел при $p = n$: $T_P = \log n$, стоимость $= n\log n$, а $T_S = \Theta(n)$ ⇒ алгоритм **не оптимален по стоимости**.
  - EN: *The cost of this system is given by p TP = n log n. Since the serial runtime of this operation is Θ(n), the algorithm is not cost optimal.*
- **Исправление**: каждый процессор сначала суммирует свой локальный блок, затем выполняется редукция по дереву (tree reduction):
  $$T_p(n,p) = \Theta\!\left(\frac{n}{p} + \log p\right)$$
  При $p = \Theta(n/\log n)$: $T_p = \Theta(\log n)$ и $p\,T_p = \Theta(n)$ — логарифмическое время и оптимальность по стоимости.
  - EN: *Each processor first sums a local block, followed by a tree reduction. With p=Θ(n/log n), this gives Tp=Θ(log n) and pTp=Θ(n): logarithmic time and cost optimality.*
