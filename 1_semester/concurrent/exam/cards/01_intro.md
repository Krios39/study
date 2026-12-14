# Карточки — Лекция 01: Introduction

<details>
<summary><b>Q:</b> Concurrent vs parallel vs distributed computing: what is the difference and how are they related?</summary>

- **Concurrent** — несколько действий одновременно «в процессе», но не обязательно в один момент: на одном ядре можно чередовать задачи кусочками времени (**time slices**), и это только выглядит одновременным.
- **Parallel** — действия выполняются **действительно одновременно**, нужна аппаратная поддержка (multi-core). При правильном программировании даёт ускорение.
- **Distributed** — несколько компьютеров, которые работают параллельно и общаются **сообщениями** (**message passing**).
- Concurrent — общий термин, parallel и distributed — его подвиды (терминология не до конца единая).

**EN:** Concurrent means more than one action is in progress; they need not actually run at the same time, which can be achieved e.g. via time slices. Parallel means several processes are carried out simultaneously; this requires hardware support such as multi-core processors and, if programmed correctly, speeds up tasks. Distributed computing uses several computers which run in parallel and communicate using messages, so message passing is the most important technique there. Concurrent is the general term encompassing parallel and distributed computing.

</details>

<details>
<summary><b>Q:</b> What are the advantages and disadvantages of distributed computing compared to parallel computing?</summary>

- Распределённая система **менее тесно связана** (less tightly coupled): машины можно добавлять, поэтому можно собрать **гораздо больше ресурсов**, чем в одной параллельной машине.
- Минус: программисту нужно **больше работы**, чтобы эти ресурсы реально использовать — данные надо явно пересылать сообщениями, алгоритм проектировать аккуратнее.

**EN:** Since distributed computing is less tightly coupled, it is possible to make more resources available than in parallel computing. On the other hand, distributed computing requires more work in programming to actually make use of the resources, since processes communicate by message passing.

</details>

<details>
<summary><b>Q:</b> Explain Amdahl's law. What are its consequences?</summary>

**Amdahl's law** — теоретическое ускорение (speedup), если распараллелить долю p кода: `speedup = 1 / ((1 − p) + p/N)`, при бесконечном N — `1 / (1 − p)`. Накладные расходы (overheads) не учитываются.

- Главное следствие: ускорение **ограничено последовательной частью**. Если половина кода последовательна, время сокращается максимум вдвое, сколько бы ни было процессоров.
- Значит, есть предел, после которого добавлять процессоры бессмысленно.
- Хорошая новость: последовательная часть (инициализация, I/O) обычно мала и растёт медленнее, чем сам алгоритм, поэтому на больших задачах её доля уменьшается.

**EN:** Amdahl's law gives the theoretical speedup possible with parallelizing some part of the code: with p the parallelizable fraction and N processes, speedup = 1/((1 − p) + p/N), and with infinitely many processes 1/(1 − p); it does not consider overheads. The speedup is limited by the non-parallel part: if half of the code is serial, the execution time can be shortened by 50% maximum, so there are bounds beyond which more processes don't help. The good news is that often the serial part is small and gets smaller with larger problems.

</details>

<details>
<summary><b>Q:</b> Gustafson's law vs Amdahl's law: what is the difference?</summary>

- **Amdahl**: задача (объём данных) **фиксирована**, спрашиваем, насколько быстрее её решим — ускорение упирается в последовательную часть.
- **Gustafson**: последовательная часть считается **константой**, `speedup = s + p·N` — рост почти линейный. Смысл: за **то же время** можно обработать **больше данных**.
- Следствие: распараллеливание делает задачи **масштабируемыми** (scalable).

**EN:** Amdahl's law asks how much faster a fixed problem can be solved, and the serial part limits the speedup. Gustafson's law considers the sequential part constant, speedup = s + p·N, which is essentially linear. It means not that we can solve a problem with a given dataset in even shorter time, but that we can take more data and still solve it in roughly the same time, so parallelization can make problems scalable.

</details>

<details>
<summary><b>Q:</b> What is speedup? Explain speedup in latency vs speedup in throughput.</summary>

- **Speedup in latency** — во сколько раз быстрее выполняется задача: `time_old / time_new`. Задача стала идти вдвое быстрее — ускорение 2.
- **Speedup in throughput** — сколько больше работы (инструкций CPU) делается за единицу времени.
- Обычно ускорение не больше числа процессоров, но бывают (редко) случаи **super-linear speedup**.

**EN:** Speedup in latency is simply time_old/time_new, so if the task takes half the time, we have a speedup of 2. There is also speedup in throughput, which refers to CPU instructions. Speedup is not always restricted to the number of processors; there are rare cases of super-linear speedup.

</details>

<details>
<summary><b>Q:</b> Explain Flynn's taxonomy.</summary>

Классическая классификация компьютерных систем по двум вопросам: сколько **потоков инструкций** и сколько **потоков данных** обрабатывается за один такт.
- **SISD** — одна инструкция, одни данные (старый обычный процессор).
- **SIMD** — одна инструкция над многими данными (GPU, векторные машины).
- **MISD** — разные инструкции над одним потоком данных; редко, пример — **pipelining**.
- **MIMD** — у каждого процессора свои инструкции и свои данные; **большинство современных компьютеров**.

**EN:** Flynn's taxonomy is a classic taxonomy of concurrent computer systems by the number of instruction streams and data streams: Single Instruction Single Data (SISD), Single Instruction Multiple Data (SIMD), Multiple Instruction Single Data (MISD) and Multiple Instruction Multiple Data (MIMD). MIMD is the typical model used today, SIMD is used in GPUs, and MISD is not common in practice, though pipelining could be considered a case of it.

</details>

<details>
<summary><b>Q:</b> SIMD vs MIMD: what is the difference and where is each used?</summary>

- **SIMD**: все процессорные элементы выполняют **одну и ту же инструкцию** в такт, но каждый над **своим элементом данных**. Подходит для **регулярных** задач (обработка изображений, сигналов). Примеры: GPU, векторные машины.
- **MIMD**: каждый процессор может выполнять **свою программу** над **своими данными** — гибко, подходит для любых задач. Примеры: многоядерные ПК, кластеры, grid.

**EN:** In SIMD all processing units execute the same instruction at any given clock cycle, and each processing unit can operate on a different data element; it is suitable for specific problems with a high degree of regularity and is used in GPUs and vector machines. In MIMD every processor may be executing a different instruction stream and working with a different data stream; most modern computers fall into that category, such as multi-core PCs, clusters and grid computers.

</details>

<details>
<summary><b>Q:</b> Shared memory vs distributed memory: what is the difference and what are the pros and cons?</summary>

- **Shared memory**: все процессоры напрямую видят одну общую память (многоядерный процессор). Работать **проще**, но потоки могут одновременно менять одни данные — **race conditions**.
- **Distributed memory**: процесс видит только **свою** память, к чужой — только через **обмен сообщениями** (кластеры). Требует **более тщательного дизайна алгоритма**, зато даёт объёмы ресурсов, недостижимые иначе.
- **Hybrid**: кластер, где в каждом узле многоядерный CPU, — сегодня очень распространено.
- Это одно из важнейших различий в курсе.

**EN:** With shared memory all processors have direct access to common physical memory, as in multi-core processors; with distributed memory processes can only "see" local memory and other memory is accessed by communicating with other processes, as in clusters. Shared memory is easier to handle, but can cause race conditions; distributed memory forces more careful algorithm design, but can make capacities available not possible otherwise. Hybrid systems have both, e.g. a cluster with multi-core CPUs in each node. Shared memory and distributed memory is an important distinction.

</details>

<details>
<summary><b>Q:</b> UMA vs NUMA: what is the difference? How do SMP and PRAM relate to this?</summary>

Это два вида **shared memory**:
- **UMA** (uniform memory access) — доступ к любой части памяти стоит **одинаково**.
- **NUMA** (non-uniform memory access) — у каждого CPU своя «близкая» память; к чужой доступ всё ещё **прямой**, но **дороже**. Следствие: важно, где лежат данные.
- **SMP** — по сути система с общей памятью: одно адресное пространство, равный доступ, равная скорость.
- **PRAM** — идеальная UMA-машина в теоретических работах.

**EN:** In UMA, access is at uniform costs for all memory; in NUMA, access can be at different costs, but is still direct. Shared memory systems are normally of the Symmetric Multi-Processor (SMP) type: single address space, equal access, equal speed, i.e. processors have access to resources at uniform cost. Parallel Random Access Machine (PRAM) is a name for an "ideal" shared memory computer (a UMA machine) in theoretical work.

</details>

<details>
<summary><b>Q:</b> Processes vs threads: how do they differ in terms of memory, and what are the consequences?</summary>

- У каждого **процесса** ОС **своя память**, процессы изолированы — несколько процессов ведут себя как система с **distributed memory** (общаются через IPC).
- **Потоки** (threads) одного процесса **делят память** — несколько потоков образуют систему с **shared memory**.
- Следствие: потокам легко обмениваться данными, но появляется риск **race conditions**, поэтому нужна синхронизация.

**EN:** In standard operating systems, processes have their own memory and are isolated, so they behave like a distributed memory system. Threads share memory, so multiple threads form a shared memory system; this makes data exchange easy but can cause race conditions.

</details>

<details>
<summary><b>Q:</b> Are there "concurrent programming languages"? Explain.</summary>

Строго говоря, нет. Конкурентная программа должна быть **написана особым образом**, а язык лишь лучше или хуже это поддерживает. Поэтому есть языки, **подходящие** для определённых видов конкурентного программирования, а иногда язык делают параллельным **библиотеки** (OpenMP, MPI). В курсе: Java, Python, C++.

**EN:** Concurrent applications require programs written in a particular fashion, and programming languages may support that more or less well. In that sense, there are no concurrent programming languages, but languages suitable for certain types of concurrent programming; in some cases, libraries can make languages parallel (OpenMP, MPI).

</details>
