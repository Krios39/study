# Лекция 04: Parallel architectures; Analytical modelling of parallel algorithms

Слайды: lecture-slides.pdf, стр. 57–89 (архитектуры: 57–68; analytical modelling: 69–89)

> Примечание: в слайдах этой части нет network topologies и isoefficiency — темы ограничены перечисленным ниже.

# Часть 1. Parallel computer architectures

## Flynn's taxonomy
Классификация по числу потоков инструкций (instruction streams) и потоков данных (data streams):

EN: *Flynn's taxonomy of parallel computers: Single instruction stream / Multiple instruction stream × Single data stream / Multiple data stream — SISD, SIMD, MISD, MIMD.*

| | Single data | Multiple data |
|---|---|---|
| **Single instruction** | SISD | SIMD |
| **Multiple instruction** | MISD | MIMD |

- **SISD** — последовательный (не параллельный) компьютер: за такт один поток инструкций и один поток данных. Примеры: старые mainframes, minicomputers, workstations, ранние ноутбуки.
  - EN: *A serial (non-parallel) computer. Single Instruction: only one instruction stream is being acted on by the CPU during any one clock cycle. Single Data: only one data stream is being used as input during any one clock cycle.*
- **SIMD** — одна управляющая инструкция применяется ко многим элементам данных; каждый processing unit работает со своим элементом. Подходит для задач с высокой регулярностью (graphics/image processing).
  - EN: *One control instruction applying an operation to multiple data elements. Each processing unit can operate on a different data element. Best suited for specialized problems characterized by a high degree of regularity, such as graphics/image processing.*
  - Две разновидности: **Processor Arrays** (Connection Machine CM-2, MasPar MP-1/MP-2) и **Vector Pipelines** (Cray X-MP, Y-MP, C90, Fujitsu VP, NEC SX-2, Hitachi S820, ETA10). Также **GPUs**.
    - EN: *Two varieties: Processor Arrays and Vector Pipelines.*
  - MasPar MP-2: 128×128 = 16384 процессора, по 64 KB памяти, связи N-E-S-W.
- **MISD** — редкая, зависящая от интерпретации концептуальная категория: несколько processing units независимо обрабатывают один поток данных разными потоками инструкций. Пример машины: Carnegie-Mellon C.mmp. Типичные примеры использования: несколько фильтров над одним потоком сенсора; diverse redundant computations для fault tolerance; несколько криптоалгоритмов, пытающихся взломать одно сообщение.
  - EN: *A rare and interpretation-dependent conceptual category. Each processing unit operates on the data independently via separate instruction streams; a single data stream is fed into multiple processing units.*
- **MIMD** — каждый процессор может выполнять свой поток инструкций над своими данными; выполнение **asynchronous, nondeterministic**. Самый распространённый тип: большинство суперкомпьютеров, кластеры, SMP, multi-core, multisocket серверы. Обычно MIMD включает SIMD-подкомпоненты.
  - EN: *Every processor may be executing a different instruction stream; every processor may be working with a different data stream. Execution is asynchronous, nondeterministic. Currently, the most common type of parallel computers. Usually, MIMD architectures include SIMD execution sub-components.*

## Flynn-Johnson refinement of MIMD
Две оси: **memory organisation** (global / distributed) × **communication/synchronization mechanism** (shared variables / message passing).

EN: *Flynn-Johnson's refinement of MIMD architectures: physical memory organisation (global memory / distributed memory) × communication/synchronization mechanism (shared variables / message passing).*

| | Shared variables | Message passing |
|---|---|---|
| **Global memory** | **GMSV** — shared-memory multiprocessors | **GMMP** — rarely used |
| **Distributed memory** | **DMSV** — distributed shared memory | **DMMP** — distributed-memory multicomputers |

### Shared-memory multiprocessors (GMSV)
- Общее адресное пространство; процессоры работают независимо, но делят одну память; изменения в памяти видны всем.
  - EN: *Shared address space. Multiple processors operate independently sharing the same memory resource. Changes in memory state affect all processors.*
- Исторически делятся на **UMA** и **NUMA** по времени доступа.
  - EN: *Historically classified as UMA and NUMA (according to memory access times).*
- **UMA (Uniform Memory Access)**: одинаковые процессоры, равный доступ и одинаковое время доступа к памяти; иначе **CC-UMA** (Cache Coherent UMA). (Обычно = SMP.)
  - EN: *Uniform Memory Access (UMA): identical processors; equal access and access times to memory. Sometimes called CC-UMA - Cache Coherent UMA.*
  - **Cache coherence**: hardware поддерживает согласованность кэшированных копий каждой ячейки, но **когда** другой поток может безопасно увидеть запись, определяют synchronization и memory model языка. Реализуется на уровне hardware.
    - EN: *Cache coherence: hardware keeps cached copies of each memory location coherent, but synchronization and the language memory model determine when another thread may safely observe a write. Implemented at the hardware level.*
- **NUMA (Non-Uniform Memory Access)**: часто физическое соединение двух и более SMP; один SMP может напрямую обращаться к памяти другого; время доступа к разным памятям неодинаково, доступ через link медленнее. С cache coherency — **CC-NUMA**.
  - EN: *Non-Uniform Memory Access (NUMA): often made by physically linking two or more SMPs. One SMP can directly access memory of another SMP. Not all processors have equal access time to all memories. Memory access across link is slower. If cache coherency is maintained, then may also be called CC-NUMA - Cache Coherent NUMA.*
- **Плюсы**: global address space — удобная для программиста модель; обмен данными между задачами быстрый и однородный (память близко к CPU).
  - EN: *Advantages: global address space provides a user-friendly programming perspective to memory; data sharing between tasks is both fast and uniform due to the proximity of memory to CPUs.*
- **Минусы**: плохая масштабируемость память↔CPU; в cache-coherent системах трафик кэш/память растёт геометрически; программист отвечает за синхронизацию для «корректного» доступа к общей памяти.
  - EN: *Disadvantages: lack of scalability between memory and CPUs; for cache coherent systems, geometrically increase traffic associated with cache/memory management; programmer responsibility for synchronization constructs that ensure "correct" access of global memory.*

### Distributed memory (DMMP)
- Процессоры в сети, у каждого своя private memory; **нет глобального адресного пространства**; процессоры независимы; связь через **message passing** (явные операции коммуникации).
  - EN: *Networked processors with their private memories. No global memory address space. All processors independent. Communication via message-passing: explicit communication operations.*
- **Плюсы**: память масштабируется с числом процессоров; нет overhead при доступе к локальной памяти (нет cache coherence); можно использовать off-the-shelf компоненты.
  - EN: *Advantages: memory is scalable with the number of processors; no overhead accessing local memory; easy to use off-the-shelf components.*
- **Минусы**: коммуникацию организует программист; отображение структур данных на систему может быть сложным; latency и bandwidth зависят от размера сообщения, топологии, contention и размещения.
  - EN: *Disadvantages: communication has to be orchestrated by the programmer; data structures' mapping to the system can be complicated; communication latency and bandwidth depend on message size, topology, contention and placement.*

### Hybrid distributed-shared memory
- Каждый узел — shared-memory машина (память разделяется между CPU и GPU); узлы соединены как distributed-memory система; между узлами нужна сетевая коммуникация.
  - EN: *Each node a shared memory machine: memory components shared between CPUs and GPUs. Nodes connected in a distributed memory machine: network communication required to move data between the nodes.*
- Используется в большинстве high-end систем; по всем признакам останется доминирующей архитектурой.
  - EN: *Used in most high end computing systems nowadays. All signs show that this will be the prevailing architecture type for the foreseeable future.*
- **Пример LUMI-G node**: один 64-core AMD EPYC; 512 GiB CPU memory в 4 NUMA domains; 4 пакета MI250X по 2 GPU die; 64 GiB HBM на каждый GPU die; линки CPU-GPU, GPU-GPU, сеть с разной bandwidth; **MPI между узлами, HIP/OpenMP внутри узла**.
  - EN: *LUMI-G node: one 64-core AMD EPYC CPU; 512 GiB CPU memory divided among four NUMA domains; four MI250X packages, each containing two GPU dies; MPI between nodes and HIP/OpenMP within a node.*

## Taxonomy summary (по уровням)
| Уровень | Пример | Классификация |
|---|---|---|
| Scalar thread | один поток инструкций | SISD-like |
| Vector instruction | AVX2, SVE | SIMD |
| GPU warp/wavefront | CUDA/HIP threads группами | **SIMT** over SIMD hardware |
| CPU node | ядра с общим address space | MIMD shared memory |
| Cluster | узлы с раздельной памятью | MIMD distributed memory |
| LUMI | всё вложено | Hybrid |

EN: *GPU warp/wavefront: CUDA or HIP threads executed in groups — SIMT over SIMD hardware. CPU node: independent cores sharing an address space — MIMD shared memory. Cluster: nodes with separate memories — MIMD distributed memory. LUMI: all the above nested together — Hybrid.*

## Processing in and near memory (PIM)
- Мотивация: перенос данных может стоить больше времени и энергии, чем сама арифметика.
  - EN: *Motivation: transferring data can cost more time and energy than the arithmetic.*
- Идея: перенести избранные операции ближе к данным.
  - EN: *Idea: move selected operations closer to the stored data.*
- Кандидаты: **bandwidth-bound** операции с большим data parallelism.
  - EN: *Good candidates: bandwidth-bound operations with substantial data parallelism.*
- Плюсы: меньше off-chip трафика, больше внутренняя bandwidth памяти.
  - EN: *Benefits: less off-chip traffic and greater internal memory bandwidth.*
- Проблемы: ограниченный набор операций, data placement, programmability, coherence, portability.
  - EN: *Challenges: restricted operations, data placement, programmability, coherence and portability.*
- Примеры: Samsung **HBM-PIM**, **UPMEM** (RISC-V-based units внутри DRAM).
- Вопрос: PIM — новая категория Flynn или другое архитектурное измерение? (Скорее другое измерение: где выполняются вычисления относительно данных, а не число потоков инструкций/данных.)
  - EN: *Question: Does PIM create a new Flynn category, or does it describe a different architectural dimension?*

# Часть 2. Analytical modelling of parallel systems
(По Grama, Gupta, Karypis, Kumar, *Introduction to Parallel Computing*, 2003.)

## Основы
- Последовательный алгоритм оценивается asymptotic runtime $T(n)$:
  - EN: *A sequential algorithm is evaluated by its runtime (in general, asymptotic runtime T(n) as a function of input size n).*
  - $T(n) = O(f(n))$, если $\exists c, n_0 > 0: T(n) \le c f(n)\ \forall n \ge n_0$;
  - $T(n) = \Omega(f(n))$, если $T(n) \ge c f(n)\ \forall n \ge n_0$;
  - $T(n) = \Theta(f(n))$, если $T(n) = O(f(n))$ и $T(n) = \Omega(f(n))$.
  - Асимптотика не зависит от платформы («с точностью до константы»).
    - EN: *The asymptotic runtime is independent of the platform. Analysis "at a constant factor".*
- Параллельный алгоритм оценивается как функция от: размера входа, числа процессоров, коммуникационных параметров машины ⇒ анализировать нужно **в контексте платформы**.
  - EN: *A parallel algorithm is evaluated by its runtime in function of the input size, the number of processors, communication parameters of the machine. An algorithm must therefore be analyzed in the context of the underlying platform.*
- **Parallel system** = параллельный алгоритм + платформа.
  - EN: *A parallel system is a combination of a parallel algorithm and an underlying platform.*
- **Wall clock time** — время от старта первого процессора до остановки последнего.
  - EN: *Wall clock time - the time from the start of the first processor to the stopping time of the last processor in a parallel ensemble.*
- Вопросы: с какой serial-версией сравнивать? (нельзя брать субоптимальную, чтобы приукрасить параллельную); raw FLOP count бесполезен, если не решает задачу.
  - EN: *What's the baseline serial version with which we compare? Can we use a suboptimal serial program to make our parallel program look more attractive? Raw FLOP count - what good are FLOP counts when they don't solve a problem?*

## Sources of overhead
Два процессора ≠ вдвое быстрее, из-за:

EN: *If I use two processors, shouldn't my program run twice as fast? No - a number of overheads, including wasted computation, communication, idling, and contention cause degradation in performance.*

- **Communication and synchronization** — процессоры должны «разговаривать».
  - EN: *Communication and synchronization: processors working on any non-trivial parallel problem will need to talk to each other.*
- **Dependencies**: создание/планирование задач, contention, cache coherence / **false sharing**, serial sections.
  - EN: *Dependencies: task creation/scheduling, contention, cache coherence or false sharing, and serial sections.*
- **Idling**: из-за load imbalance, синхронизации, последовательных частей.
  - EN: *Idling: processes may idle because of load imbalance, synchronization, or serial components.*
- **Load imbalance** — из-за алгоритма или системы.
  - EN: *Load imbalance: due to algorithm or system.*
- **Excess computation** — вычисления, которых нет в serial-версии (алгоритм трудно распараллелить или вычисления дублируются, чтобы уменьшить коммуникацию).
  - EN: *Excess Computation: this is computation not performed by the serial version. This might be because the serial algorithm is difficult to parallelize, or that some computations are repeated across processors to minimize communication.*

## Performance metrics
- **Execution time**: serial $T_S$ — от начала до конца на одном компьютере; parallel $T_P$ — от старта на первом до окончания на последнем.
  - EN: *Execution time = time elapsed between beginning and end of execution on a sequential computer; beginning on first computer and end on last computer on a parallel computer.*
- $T_{all} = p\,T_P$ — суммарное время всех processing elements.
  - EN: *The total time collectively spent by all the processing elements: Tall = p TP (p is the number of processors).*
- **Total overhead** (overhead function): $T_o = p\,T_P - T_S$ — суммарное время на «не полезную» работу.
  - EN: *Tall - TS is then the total time spent by all processors combined in non-useful work. This is called the total overhead. The overhead function: To = p TP - TS.*
- **Speedup**: $S = \dfrac{T_S}{T_P}$ — отношение времени на одном процессоре ко времени на $p$ одинаковых processing elements. Проверка speedup при **фиксированном размере задачи** = **STRONG SCALING TEST**.
  - EN: *Speedup (S) is the ratio of the time taken to solve a problem on a single processor to the time required to solve the same problem on a parallel computer with p identical processing elements. Checking algorithm's speedup for given (fixed) problem size -- called STRONG SCALING TEST.*
- **Baseline**: всегда брать **лучшую последовательную программу** $T_{best}(n)$.
  - EN: *For the purpose of computing speedup, we always consider the best sequential program as the baseline.*
  - Пример: bubble sort serial 52 с, odd-even sort parallel 14 с ⇒ «relative speedup» 52/14 = 3.71. Но serial quicksort — 12 с ⇒ честный speedup 12/14 = **0.86**.
    - EN: *The relative speedup to the bubble-sort baseline would appear to be 52/14 = 3.71. What if serial quicksort only took 12 seconds? In this case, the speedup is 12/14 = 0.86. This is a more realistic assessment of the system.*

### Пример: сложение n чисел на n процессорах
- Частичные суммы поднимаются по логическому бинарному дереву: $\log n$ шагов (для $n=16$ — 4 шага).
  - EN: *If n is a power of two, we can perform this operation in log n steps by propagating partial sums up a logical binary tree of processors.*
- Сложение — $t_c$, передача слова — $t_s + t_w$ ⇒ $T_P = \Theta(\log n)$, $T_S = \Theta(n)$ ⇒ $S = \Theta(n/\log n)$.
- Конкретно $n=p=16$, бесплатная коммуникация: $T_s = 15t_a$, $T_p = 4t_a$ ⇒ $S = 15/4 = 3.75$, $E = 3.75/16 \approx 0.234$.
- Асимптотически $E = \Theta(1/\log n)$.

### Speedup bounds
- Минимум — **0** (параллельная программа никогда не завершается).
  - EN: *Speedup can be as low as 0 (the parallel program never terminates).*
- Теоретически $S \le p$.
  - EN: *Speedup, in theory, should be upper bounded by p - after all, we can only expect a p-fold speedup if we use p times as many resources.*
- $S > p$ возможно, только если каждый PE тратит меньше $T_S/p$; тогда один процессор мог бы эмулировать их по очереди (time-slicing) и получить более быструю serial-программу — противоречие с выбором лучшего serial baseline.
  - EN: *A speedup greater than p is possible only if each processing element spends less time than TS / p for solving the problem. In this case, a single processor could be timesliced to achieve a faster serial program, which contradicts our assumption of fastest serial program as basis for speedup.*

### Superlinear speedup ($S > p$) — откуда берётся на практике
1. **Параллельная версия делает меньше работы**: поиск узла в неструктурированном дереве DFS на 2 PE — PE0 ищет в левом, PE1 в правом поддереве; находят решение, раскрыв лишь часть узлов, а serial DFS обходит почти всё дерево.
   - EN: *One reason for superlinearity is that the parallel version does less work than corresponding serial algorithm.*
2. **Resource-based superlinearity**: больший суммарный cache/memory bandwidth ⇒ выше cache hit ratio.
   - EN: *Resource-based superlinearity: the higher aggregate cache/memory bandwidth can result in better cache-hit ratios, and therefore superlinearity.*
   - Пример: 1 процессор, 64 KB cache — hit ratio 80%. На 2 процессорах — 90% hit, 8% local memory, 2% remote.
   - Cache 2 ns, DRAM 100 ns, remote 400 ns.
   - 1 PE: $0.8\cdot2 + 0.2\cdot100 = 21.6$ ns/доступ. 2 PE: $0.9\cdot2 + 0.08\cdot100 + 0.02\cdot400 = 17.8$ ns.
   - Speedup $= 2\cdot21.6/17.8 \approx$ **2.43** > 2.

### Efficiency
- Strong-scaling efficiency — доля достигнутого speedup от идеального $p$-кратного:
  $$E_p(N) = \frac{S_p(N)}{p} = \frac{T_1(N)}{p\,T_p(N)}$$
  - EN: *Strong-scaling efficiency measures achieved speedup relative to the ideal p-fold speedup on p identical processing elements.*
- В обычной work-preserving модели $0 < E \le 1$.
  - EN: *Under the usual work-preserving ideal model, 0 < E ≤ 1.*
- Измеренное $E > 1$ возможно: cache effects, больший суммарный memory bandwidth, reduced work, слабый baseline.
  - EN: *Measured E > 1 is possible with cache effects, additional aggregate memory bandwidth, reduced work, or a weak baseline.*
- Могут ли все ядра показывать 100% utilisation при плохой эффективности? **Да** — ядра могут busy-wait, пересчитывать, конкурировать (contention) или выполнять overhead.
  - EN: *Can all cores show 100% utilisation while parallel efficiency is poor? Yes -- cores may be busy waiting actively, recomputing, contending, or performing overhead.*

## Amdahl's law (fixed workload)
- $\sigma$ — доля **последовательной** части (от reference execution time), $0 \le \sigma \le 1$:
  $$T_p = T_s\left(\sigma + \frac{1-\sigma}{p}\right) + T_{overhead}(p)$$
  - EN: *For a fixed workload, let σ denote the fraction of reference execution time that remains serial. Assume that the rest 1 - σ is parallelised optimally.*
- При оптимальном распараллеливании остатка $1-\sigma$ и нулевом overhead:
  $$S(N,P) = \frac{1}{\sigma + \frac{1-\sigma}{p}} \le \frac{1}{\sigma}$$
- Пример 1: $\sigma = 0.67$ (33% параллелизуемо), $P = 10$: $S = \frac{1}{0.67 + 0.33/10} = 1.42$.
- Пример 2: $\sigma = 0.05$:

| P | max S | max E |
|---|---|---|
| 2 | 1.9 | 95% |
| 4 | 3.5 | 87% |
| 10 | 6.9 | 69% |
| 20 | 10.3 | 51% |
| 100 | 16.8 | 17% |
| ∞ | 20 | → 0 |

- График Amdahl: при parallel portion 50/75/90/95% speedup насыщается на 2/4/10/20.

## Gustafson-Barsis' law (scaled workload)
- Gustafson & Barsis (Sandia), 1988, «Reevaluating Amdahl's Law»: на 1024-процессорном nCUBE 10 получили scaled speedup ≈ 1016…1020 при $\sigma \approx 0.004…0.008$ (по Amdahl было бы лишь 125…250).
  - EN: *p=1024 and σ=0.004...0.008, the scaled speedup is approximately 1016...1020 (according to Amdahl's S might be 125...250).*
- **Scaled speedup**:
  $$S_G(p) = \sigma + p(1-\sigma) = p - (p-1)\sigma$$
  (здесь $\sigma$ — доля последовательной части во времени параллельного выполнения).
  - EN: *SG(p) = σ + p(1-σ) = p - (p-1)σ.*
- Почему это не противоречит Amdahl: математически Amdahl верен, но в общем случае $\sigma = \sigma(N) \ne const$ — **обычно $\sigma$ уменьшается с ростом N**.
  - EN: *Does Amdahl's law hold? Mathematically - yes. But, in general, σ = σ(N) ≠ const. Usually, σ decreases with N growing!*
- **Amdahl**: как быстро решить **ту же** задачу. **Gustafson**: насколько **большую** задачу можно решить примерно за то же время.
  - EN: *Amdahl asks how quickly we can solve the same problem. Gustafson asks how much larger a problem we can solve in approximately the same time.*
- Алгоритм **effectively parallel**, если $\sigma \to 0$ при $N \to \infty$.
  - EN: *Algorithm is said to be effectively parallel if σ → 0 with N → ∞.*

## Scaled efficiency — WEAK SCALING TEST
$$E_S(N,P) := \frac{t_{seq}(N)}{t_{par}(P\cdot N, P)}$$
- Размер задачи растёт пропорционально числу процессоров — остаётся ли время тем же?
  - EN: *Checking an algorithm's scaled efficiency -- called also: WEAK SCALING TEST. Problem size increasing accordingly with adding new processors - does time remain the same?*
- $0 < E_S \le 1$; если $E_S = 1$ — linear (scaled) speedup.
  - EN: *0 < ES(N, P) ≤ 1. If ES(N, P) = 1 - linear speedup.*
- Weak-scaling efficiency: $E_{weak}(p) = \dfrac{T(N_0, 1)}{T(N(p), p)}$, где $N(p)$ выбирается так, чтобы каждому процессору досталось примерно одинаково работы.
  - EN: *Weak-scaling efficiency, where N(p) is chosen so that each processor receives approximately the same amount of work.*
- Идеальное weak scaling — **постоянное время**, а не автоматически «linear speedup».
  - EN: *Ideal weak scaling means constant runtime, not automatically "linear speedup."*

## Methods to increase efficiency
- Факторы: communication time, waiting time, additional computations, изменение/улучшение алгоритма.
  - EN: *Factors influencing efficiency: communication time, waiting time, additional computations, changing/improving algorithm.*
- **Overlapping communication and computations**: пример — параллельный Ax для sparse матриц в domain decomposition: начать non-blocking коммуникацию, считать внутренние части области ⇒ экономия на ожидании.
  - EN: *Overlapping communication and computations. Example: parallel Ax-operation for sparse matrices in Domain Decomposition setups: starting communication (non-blocking); calculations at inside parts of the region => economy in waiting times.*
- **Extra computations instead of communication**: считать на месте, а не получать по сети. Пример: random numbers — broadcast только **seed**, генерировать параллельно детерминированным алгоритмом.
  - EN: *Extra computations instead of communication: computations in place instead of importing the results over the network. Example: random number generation. Broadcasting only seed and generate in parallel (with deterministic algorithm).*
- Profiling tools: MPE (jumpshot), LMPI, mpiP; Valgrind, TotalView, Vampir, Allinea OPT, HPCToolkit, OpenSpeedShop, Paraver+Extrae; Linux gprof (флаг `-pg`); SUN prof/gprof/prism.

## Cost of a parallel algorithm
- **Cost** $= p \times T_P$ — сумма времени, которое каждый PE тратит на задачу. Синонимы: **work**, **processor-time product**.
  - EN: *Cost is the product of parallel runtime and the number of processing elements used (p x TP). Cost reflects the sum of the time that each processing element spends solving the problem. Cost is sometimes referred to as work or processor-time product.*
- **Cost-optimal**: cost на параллельной машине асимптотически равен serial cost: $p\,T_P = \Theta(T_S)$.
  - EN: *A parallel system is said to be cost-optimal if the cost of solving a problem on a parallel computer is asymptotically identical to serial cost.*
- Поскольку $E = T_S/(p\,T_P)$, для cost-optimal систем $E = \Theta(1)$.
  - EN: *Since E = TS / p TP, for cost optimal systems, E = Θ(1).*
- **Пример**: сложение n чисел, $p = n$: $T_P = \log n$, cost $= n\log n$, а $T_S = \Theta(n)$ ⇒ **не cost-optimal**.
  - EN: *The cost of this system is given by p TP = n log n. Since the serial runtime of this operation is Θ(n), the algorithm is not cost optimal.*
- **Исправление**: каждый процессор сначала суммирует свой локальный блок, затем tree reduction:
  $$T_p(n,p) = \Theta\!\left(\frac{n}{p} + \log p\right)$$
  При $p = \Theta(n/\log n)$: $T_p = \Theta(\log n)$ и $p\,T_p = \Theta(n)$ — логарифмическое время и cost-optimality.
  - EN: *Each processor first sums a local block, followed by a tree reduction. With p=Θ(n/log n), this gives Tp=Θ(log n) and pTp=Θ(n): logarithmic time and cost optimality.*
