# Карточки — Лекция 01: Introduction

<details>
<summary><b>Q:</b> Concurrent vs parallel: в чём разница? / *Concurrent vs parallel: what is the difference?*</summary>

- **Concurrent** — несколько действий "в процессе" одновременно, но не обязательно в один момент: может быть через time slices на одном ядре (кажется одновременным).
- **Parallel** — действительно одновременно, нужна аппаратная поддержка (multi-core); может дать ускорение.

**EN:** Concurrent means more than one action happening in progress; it must not actually be at the same time and can be achieved e.g. via time slices. Parallel means several processes are carried out simultaneously, which requires appropriate hardware support (e.g. multi core processors) and, if programmed correctly, can speed up tasks.

</details>

<details>
<summary><b>Q:</b> Что такое distributed computing и какая техника в нём главная? / *What is distributed computing and what is its main technique?*</summary>

Несколько компьютеров, которые общаются сообщениями; компьютеры и процессы работают параллельно. Главная техника — **message passing**. В курсе — одна общая задача на нескольких машинах.

**EN:** Distributed computing uses several computers, which communicate using messages, and computers and processes run in parallel. In our context one overall task is run on several machines, and message passing is the most important technique.

</details>

<details>
<summary><b>Q:</b> Как соотносятся concurrent, parallel, distributed? / *How are concurrent, parallel and distributed related?*</summary>

Concurrent — общий термин; parallel и distributed — его подтипы (терминология не вполне единая).

**EN:** The term concurrent is used as a general term encompassing parallel and distributed computing; parallel and distributed are subtypes of it, although the terminology is not 100% uniform.

</details>

<details>
<summary><b>Q:</b> Плюсы и минусы distributed по сравнению с parallel? / *Pros and cons of distributed compared to parallel computing?*</summary>

- Менее tightly coupled ⇒ можно собрать **больше ресурсов**.
- Но требует **больше работы программиста**, чтобы эти ресурсы использовать.

**EN:** Since distributed computing is less tightly coupled, it is possible to make more resources available than in parallel computing. On the other hand, distributed computing requires more work in programming to actually make use of the resources.

</details>

<details>
<summary><b>Q:</b> Формулы Amdahl's law (без N и с N процессами)? / *What are the formulas of Amdahl's law (without and with N processes)?*</summary>

- `speedup = 1 / (1 − p)` (бесконечно много процессов)
- `speedup = 1 / ((1 − p) + p/N)`

p — доля параллелизуемого кода, N — число процессов. Overheads не учитываются.

**EN:** Amdahl's law gives the theoretical speedup possible with parallelizing some part of the code: in its simplest form speedup = 1/(1 − p), with p the fraction of code that can be parallelized, which assumes an infinite number of processes. With N processes, speedup = 1/((1 − p) + p/N), and this does not consider overheads.

</details>

<details>
<summary><b>Q:</b> 50% кода последовательно. Каков максимальный speedup по Amdahl? / *If 50% of the code is serial, what is the maximum speedup by Amdahl?*</summary>

`1/(1−0.5) = 2` — время можно сократить максимум на 50%, сколько бы процессоров ни было.

**EN:** The speedup is limited by the non-parallel part: if half of the code is serial, the execution time can be shortened by 50% maximum, so the speedup is at most 2, however many processes are used.

</details>

<details>
<summary><b>Q:</b> p = 0.9, N = 10. Speedup по Amdahl? / *p = 0.9, N = 10: what is the speedup by Amdahl?*</summary>

`1 / (0.1 + 0.9/10) = 1/0.19 ≈ 5.26`. Верхний предел при N→∞ — 10.

**EN:** The speedup is 1/(0.1 + 0.9/10) = 1/0.19 ≈ 5.26, and even with N → ∞ it cannot exceed 1/(1 − 0.9) = 10, so there are bounds beyond which more processes don't help.

</details>

<details>
<summary><b>Q:</b> Почему Amdahl's law на практике не так пессимистичен? / *Why is Amdahl's law less pessimistic in practice?*</summary>

Последовательная часть (инициализация, I/O) часто мала и константна/линейна по размеру задачи, а параллельная (сам алгоритм) — полиномиальна или хуже ⇒ с ростом задачи доля последовательной части уменьшается.

**EN:** The good news is that often the serial part is small and gets smaller with larger problems. The serial parts may be initialization or I/O, which is either constant or linear with problem size, whereas the parallelizable parts may be the actual algorithm, which could be polynomial or worse.

</details>

<details>
<summary><b>Q:</b> Gustafson's law: формула и смысл. Отличие от Amdahl? / *Gustafson's law: formula and meaning, and how it differs from Amdahl's law?*</summary>

`speedup = s + p·N` — последовательная часть считается константой ⇒ почти линейный рост.
- Amdahl: фиксированная задача — насколько быстрее.
- Gustafson: фиксированное время — **сколько больше данных** обработаем ⇒ параллелизация делает задачи **scalable**.

**EN:** Gustafson's law considers the sequential part constant, speedup = s + p·N, which is essentially linear. It means not that we can solve a problem with a given dataset in even shorter time, as in Amdahl's law, but that we can take more data and still solve it in (roughly) the same time, so parallelization can make problems scalable.

</details>

<details>
<summary><b>Q:</b> Speedup in latency vs speedup in throughput? Бывает ли super-linear speedup? / *Speedup in latency vs speedup in throughput? Does super-linear speedup exist?*</summary>

- Latency: `time_old / time_new`.
- Throughput: относится к числу CPU-инструкций (за время).
- Super-linear speedup (больше числа процессоров) — бывает, но редко.

**EN:** Speedup in latency is simply time_old/time_new, so if the task takes half the time, we have a speedup of 2; speedup in throughput refers to CPU instructions. Speedup is not always restricted to the number of processors, there are (rare) cases of super-linear speedup.

</details>

<details>
<summary><b>Q:</b> Назовите 4 класса Flynn's taxonomy. / *Name the four classes of Flynn's taxonomy.*</summary>

SISD, SIMD, MISD, MIMD — Single/Multiple Instruction stream × Single/Multiple Data stream.

**EN:** Flynn's taxonomy is a classic taxonomy of (concurrent) computer systems with four classes: Single Instruction, Single Data (SISD), Single Instruction, Multiple Data (SIMD), Multiple Instruction, Single Data (MISD) and Multiple Instruction, Multiple Data (MIMD).

</details>

<details>
<summary><b>Q:</b> Что такое SIMD и где применяется? / *What is SIMD and where is it used?*</summary>

Все процессорные элементы выполняют **одну и ту же инструкцию** за такт над **разными элементами данных**. Для регулярных задач. GPU, vector machines (Cray X-MP, 1980-е), signal processing (FPGA).

**EN:** In SIMD all processing units execute the same instruction at any given clock cycle, and each processing unit can operate on a different data element. It is suitable for specific problems with a high degree of regularity and is used in GPUs, vector machines (supercomputers of the 1980s) and signal processing, often via FPGAs.

</details>

<details>
<summary><b>Q:</b> Что такое MISD и какой пример можно привести? / *What is MISD and what is an example?*</summary>

Несколько потоков инструкций над одним потоком данных. Редко на практике. **Pipelining** можно считать MISD: инструкции разбиты на фазы, за такт выполняются разные фазы нескольких команд.

**EN:** In MISD each processing unit operates on the data independently via separate instruction streams, and a single data stream is fed into multiple processing units; it is not common in practice. Pipelining could be considered a case of this: instructions are split in phases, and with every clock cycle, different phases from several commands are executed.

</details>

<details>
<summary><b>Q:</b> Какая модель Flynn типична для современных компьютеров? / *Which Flynn class is typical for modern computers?*</summary>

**MIMD** — кластеры, grid, multi-core ПК (каждый процессор — свой поток инструкций и свои данные). GPU — SIMD.

**EN:** MIMD is the typical model used today: every processor may be executing a different instruction stream and working with a different data stream. It includes clusters, grid computers and multi-core PCs, while SIMD is used in GPUs.

</details>

<details>
<summary><b>Q:</b> Shared memory vs distributed memory (в MIMD)? / *Shared memory vs distributed memory in MIMD?*</summary>

- **Shared**: все процессоры имеют прямой доступ к общей физической памяти (multi-core). Проще, но возможны **race conditions**.
- **Distributed**: процесс видит только свою память, остальное — через коммуникацию (кластеры). Требует более тщательного дизайна алгоритма, но даёт ёмкость, недостижимую иначе.
- Также distributed shared memory и hybrid (кластер из multi-core узлов).

**EN:** With shared memory all processors have direct access to common physical memory, as in multi-core processors; with distributed memory processes can only "see" local memory and other memory is accessed by communicating with other processes, as in clusters. Shared memory is easier to handle, but can cause race conditions, while distributed memory forces more careful algorithm design but can make capacities available not possible otherwise.

</details>

<details>
<summary><b>Q:</b> UMA vs NUMA? / *UMA vs NUMA?*</summary>

- **UMA** — одинаковая стоимость доступа ко всей памяти.
- **NUMA** — стоимость доступа разная (но доступ прямой). Распространилось с AMD Opteron / Intel Nehalem.

**EN:** In UMA (uniform memory access), access is at uniform costs for all memory. In NUMA (non-uniform memory access), access can be at different costs, but is still direct; NUMA became common with AMD Opteron and the Intel Nehalem architecture.

</details>

<details>
<summary><b>Q:</b> Что такое SMP? / *What is SMP?*</summary>

Symmetric Multi-Processor: единое адресное пространство, равный доступ, равная скорость — по сути shared memory система (кэши — исключение, но управляются автоматически). Asymmetric multiprocessing почти устарел.

**EN:** Symmetric multiprocessing (SMP) is essentially the same as a shared memory system: single address space, equal access, equal speed, so processors have access to resources at uniform cost. Asymmetric multiprocessing is largely obsolete.

</details>

<details>
<summary><b>Q:</b> Что такое PRAM? / *What is PRAM?*</summary>

Parallel Random Access Machine — "идеальный" shared memory компьютер (UMA) в теоретических работах.

**EN:** Parallel Random Access Machine (PRAM) is a name for an "ideal" shared memory computer (a UMA machine) in theoretical work.

</details>

<details>
<summary><b>Q:</b> Что такое hybrid system? / *What is a hybrid system?*</summary>

Система с shared и distributed памятью одновременно, напр. кластер, где в каждом узле multi-core CPU. Очень распространено.

**EN:** Hybrid systems have shared and distributed memory; an example would be a cluster with multi-core CPUs in each node, which is quite common today.

</details>

<details>
<summary><b>Q:</b> Processes vs threads с точки зрения памяти? / *Processes vs threads in terms of memory?*</summary>

- У процессов ОС **своя память** (изолированы).
- **Threads делят память** процесса ⇒ несколько потоков образуют shared memory систему.

**EN:** In standard operating systems, processes have their own memory and are isolated from each other. Threads share memory, so multiple threads form a shared memory system.

</details>

<details>
<summary><b>Q:</b> Существуют ли "concurrent programming languages"? / *Do "concurrent programming languages" exist?*</summary>

По слайдам — строго говоря нет: есть языки, более или менее подходящие для определённых видов concurrent программирования. Иногда параллельным язык делают библиотеки (OpenMP, MPI).

**EN:** Concurrent applications require programs written in a particular fashion, and programming languages may support that more or less well. In that sense, there are no concurrent programming languages, but languages suitable for certain types of concurrent programming, and in some cases libraries can make languages parallel (OpenMP, MPI).

</details>

<details>
<summary><b>Q:</b> Что значит "massively parallel"? / *What does "massively parallel" mean?*</summary>

Строго не определено (как и supercomputer); меняется со временем. GPU, большие кластеры/grid; иногда только кластеры со специальной interconnect (не ethernet).

**EN:** Massively parallel computers are not strictly defined, and what was massively parallel once is no longer today. A GPU can be considered massively parallel as well as a large cluster or grid computer; sometimes only clusters with specialist interconnect hardware are considered massively parallel, not those with commodity interconnect (ethernet).

</details>
