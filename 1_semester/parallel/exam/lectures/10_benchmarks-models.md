# Лекция 10: Тесты производительности компьютеров (computer benchmarks); модели и языки параллельного программирования (parallel programming models and languages)

Слайды: lecture-slides.pdf, стр. 176–195 (тесты производительности: 176–183; модели программирования: 184–195)

# Часть 1. Тесты производительности компьютеров (computer benchmarks)

## Обзор и эволюция
- Тесты производительности (benchmarks) для HPC: **HPL** (High Performance Linpack), **NPB** (NAS Parallel Benchmarks), **HINT** (Hierarchical INTegration), Perf, **IOzone**.
  - EN: *Some HPC (High Performance Computing) benchmarks: HPL (High Performance Linpack), NPB (NAS Parallel Benchmarks), HINT (Hierarchical INTegration), Perf, IOzone.*
- Эволюция: 1990-е — HPL, NPB; 2000-е — HPCG, Graph500; 2010-е — Green500, IOzone; 2020-е — HPL-AI, MLPerf HPC, IO500.
- Причина эволюции: нужно учитывать **смешанную точность** (mixed precision), **нагрузки ИИ** (AI workloads), **перемещение данных** (data movement) и **энергоэффективность** (energy efficiency).
  - EN: *Reason for evolution: need to capture mixed precision, AI workloads, data movement, and energy efficiency.*

## Linpack / HPL
- **Jack Dongarra**. HPL — High Performance Linpack на основе **MPI и BLAS**: решение систем линейных уравнений с **плотными** (dense) матрицами.
  - EN: *Jack Dongarra. HPL — High Performance Linpack, using MPI and BLAS. Solving systems of linear equations with dense matrices.*
- Цель: задача максимального размера (рекомендуется использовать ~**80% памяти**).
  - EN: *The aim is to fit a problem with maximal size (advisably, utilising 80% of memory).*
- Используется для **TOP500**.
  - EN: *Used for top500.org.*
- Параметры и результаты:
  - **Rpeak** — пиковая (теоретическая) производительность, Gflops;
    - EN: *Rpeak — peak performance in Gflops.*
  - **Rmax** — максимальная достигнутая производительность, Gflops;
    - EN: *Rmax — maximal achieved performance in Gflops.*
  - **N** — размер матрицы, дающий пиковую производительность (обычно < 80% памяти);
    - EN: *N — size of matrix giving peak performance in Gflops (usually <80% memory size).*
  - **NB** — размер блока (blocksize); в целом чем меньше, тем лучше, но обычно 32…256.
    - EN: *NB — blocksize. In general, the smaller the better, but usually in range 32...256.*

## Green500 (энергоэффективность, energy efficiency)
- Измеряет энергоэффективность HPC-систем; метрика **GFLOPS/Watt** (GFLOPS на ватт); дополняет TOP500.
  - EN: *Green500 measures energy efficiency in HPC systems. Metric: GFLOPS/Watt. Complementary to Top500 rankings.*
- Пример 2024: Frontier (Oak Ridge) ~62 GFLOPS/Watt.

## HPCG (High Performance Conjugate Gradient)
- Введён Dongarra и соавторами для дополнения HPL — нагружает **память и обмен данными** (memory and communication).
  - EN: *Introduced by Dongarra et al. to complement HPL by stressing memory and communication.*
- Вычисления с **разреженными** (sparse) матрицами, производительность **ограничена памятью** (memory-bound).
  - EN: *Focuses on sparse matrix computations and memory-bound performance.*
- Лучше отражает реальные научные нагрузки, чем HPL с плотными матрицами; публикуется вместе с HPL в TOP500 и Green500.
  - EN: *Represents real-world scientific workloads better than dense HPL. Now reported alongside HPL in Top500 and Green500 lists.*

## IO500
- С 2017 года; оценка производительности **ввода-вывода и хранения данных** (I/O and storage) в HPC; объединяет тесты **пропускной способности** (bandwidth) и **работы с метаданными** (metadata).
  - EN: *Introduced in 2017 to evaluate HPC I/O and storage performance. Combines bandwidth and metadata performance tests.*
- Критичен для приложений, интенсивно работающих с данными (data-intensive), и приложений с частыми контрольными точками (checkpoint-heavy).
  - EN: *Critical for data-intensive and checkpoint-heavy applications.*

## Graph500 и MLPerf HPC
- **Graph500**: производительность на больших графах (**BFS, SSSP** — поиск в ширину, кратчайшие пути из одной вершины); проверяет **нерегулярный доступ к памяти** (irregular memory access) и схемы обмена данными (communication patterns).
  - EN: *Graph500 measures large-scale data-intensive graph performance (BFS, SSSP). Tests irregular memory access and communication patterns.*
- **MLPerf HPC**: нагрузки ИИ и глубокого обучения (AI / deep learning) на HPC — обучение (training) и вывод (inference); организатор — **MLCommons**.
  - EN: *MLPerf HPC benchmarks AI and deep learning workloads on HPC systems. Includes both training and inference tests. Organized by MLCommons.*

## HPL-MxP (HPL-AI)
- Расширяет HPL на **смешанную точность** (mixed precision, FP16/FP32): вычисления в низкой точности + **итерационное уточнение до точности FP64** (iterative refinement to FP64 accuracy).
  - EN: *HPL-AI (High Performance Linpack for AI) extends HPL for mixed precision (FP16/FP32) computations. Measures mixed-precision performance with iterative refinement to FP64 accuracy.*
- Используется в TOP500 для суперкомпьютеров с ускорителями ИИ (AI-accelerated); актуален для GPU, TPU и ускорителей ИИ.
  - EN: *Used in Top500 listings to reflect AI-accelerated supercomputers. Relevant for systems using GPUs, TPUs, and AI accelerators.*

## Сводка тестов производительности (benchmarks summary)
| Тест | Фокус | Точность | Тип | Год | Пример применения |
|---|---|---|---|---|---|
| HPL | плотная линейная алгебра | FP64 | ограничен вычислениями (compute-bound) | 1999 | TOP500 |
| Green500 | энергоэффективность | нет | энергия | 2005 | экологическая эффективность |
| Graph500 | BFS / обход графа | целые числа | нерегулярный | 2010 | HPC с интенсивной работой с данными |
| HPCG | разреженная линейная алгебра | FP64 | ограничен памятью (memory-bound) | 2013 | дополнение к HPL |
| IO500 | файловый ввод-вывод | нет | хранение данных | 2017 | рейтинг систем хранения |
| HPL-AI | плотная, смешанная точность | FP16/FP32/FP64 | смешанный | 2019 | HPC с ускорителями ИИ |
| MLPerf HPC | глубокое обучение | смешанная | ИИ | 2021 | рейтинг систем машинного обучения |

# Часть 2. Модели и языки параллельного программирования (parallel programming models and languages)

## Упрощённая классификация: как структурированы вычисления?
- **Организованы по данным** (organized by data): линейно → **геометрическая декомпозиция** (Geometric Decomposition); рекурсивно → **рекурсивные данные** (Recursive Data).
- **Организованы по задачам** (organized by tasks): линейно → **параллелизм задач** (Task Parallelism); рекурсивно → **«разделяй и властвуй»** (Divide and Conquer).
- **Организованы по потоку данных** (organized by data flow): регулярно → **конвейер** (Pipeline); нерегулярно → **координация на основе событий** (Event-based Coordination).

EN: *Parallel programming models, a simplified view: How are the computations structured? Organized by data (linear? Geometric Decomposition; recursive? Recursive Data), organized by tasks (linear? Task Parallelism; recursive? Divide and Conquer), organized by data flow (regular? Pipeline; irregular? Event-based Coordination).*

## Модели и языки (обзор)
EN: *Different models for expressing parallelism in programming languages.*

- **Передача сообщений** (message passing): MPI, PVM.
- **Модель общей памяти** (shared memory model): PRAM.
- **Многопоточность** (multi-threaded): OpenMP, Clojure.
- **PGAS** (Partitioned Global Address Space, разделённое глобальное адресное пространство): High Performance Fortran (HPF), Fortran coarrays.
  - EN: *PGAS: a global address space that is logically partitioned so that each portion is local to (owned by) one process or image; local accesses are cheaper than remote ones.* **[доп.]**
- **Объектно-ориентированные** (object-oriented): Charm++, Smalltalk.
- **MapReduce**: постоянное хранилище (persistent storage, пакетная обработка — batch processing) — Hadoop; Spark (потоковая обработка, stream processing) — Resilient Distributed Datasets.
  - EN: *Mapreduce: persistant storage (batch processing) — Hadoop; Spark (Stream processing) — Resilient Distributed Datasets.*
- **Языки координации** (coordination languages): Linda.
- **Языки для GPU** (GPU languages): CUDA, OpenCL, OpenACC, OpenHMPP (HMPP — Hybrid Multicore Parallel Programming).
- **Распределённые** (distributed): Sequoia, Bloom.
- **Событийно-ориентированные и языки описания аппаратуры** (event-driven and hardware description): Verilog (язык описания аппаратуры, HDL, для FPGA).
  - EN: *Event-driven and hardware description: Verilog hardware description language (HDL for programming FPGAs).*
- **Модель акторов** (actor model): Erlang, Elixir, Scala.
- **Потоки данных** (dataflow): SISAL (Streams and Iteration in a Single Assignment Language).
- **На основе CSP** (Communicating Sequential Processes, взаимодействующие последовательные процессы): FortranM, Occam.
- **Функциональные** (functional): Concurrent Haskell.
- **Языки параллельного выполнения** (concurrent languages): Pargo (parallel Go).

## PRAM (Parallel Random Access Machine, параллельная машина с произвольным доступом к памяти) — модель общей памяти
- $P$ детерминированных RAM-процессоров (машин фон Неймана, von Neumann machines), работают параллельно (синхронно); обмен данными и синхронизация через **общую память** (shared memory). В модели $P$ **не ограничено** (unlimited).
  - EN: *PRAM (Parallel Random Access Machine) model consisting of P deterministic RAM processors (von Neumann machines); processors work in parallel; communication and synchronisation through shared memory. In the model — P defined to be unlimited.*
- Варианты (variations) по конфликтам доступа:
  - **EREW** — исключительное чтение, исключительная запись (Exclusive Read Exclusive Write);
  - **CREW** — одновременное чтение, исключительная запись (Concurrent Read Exclusive Write);
  - **CRCW** — одновременное чтение, одновременная запись (Concurrent Read Concurrent Write):
    - **common** CRCW — запись успешна, только если все пишут одно и то же значение;
      - EN: *common CRCW PRAM — write succeeds only if all have the same value.*
    - **arbitrary** CRCW — успешна запись произвольного процесса;
      - EN: *arbitrary CRCW PRAM — arbitrary process succeeds.*
    - **priority** CRCW — по заранее заданным приоритетам.
      - EN: *priority CRCW PRAM — with predefined priorities.*
- Источник: J. JáJá, *An Introduction to Parallel Algorithms*, 1992.

## Теорема Брента (Brent's theorem)
- Алгоритм в модели PRAM — **DAG**: узлы — вычисления, рёбра — зависимости.
  - EN: *Using PRAM model: algorithm represented by Directed Acyclic Graph (DAG); nodes — calculations, edges — dependencies.*
- $T_1$ — время на одном процессоре = **число узлов DAG** (вся работа); $T_p$ — на $p$ процессорах; $T_\infty$ — **глубина** DAG (число уровней зависимостей) = время при неограниченном числе процессоров.
  - EN: *T1 — time algorithm takes on one processor; Tp — time algorithm takes on p processors. On a single machine: T1 — number of nodes in DAG; T∞ = depth of computation in DAG (# of dependency levels).*
- Нижняя граница (lower bound): $\dfrac{T_1}{p} \le T_p$.
  - EN: *Lower bound for Tp: T1/p ≤ Tp. But, how about upper bound?*
- **Теорема Брента**:
  $$\frac{T_1}{p} \le T_p \le \frac{T_1}{p} + T_\infty$$
  - EN: *Brent's theorem: for T1, Tp, T∞: T1/p ≤ Tp ≤ T1/p + T∞.*
- **Доказательство** (proof): на уровне $i$ DAG — $m_i$ операций; $T_1 = \sum_{i=1}^{n} m_i$, $T_\infty = n$. На уровне $i$ процессоры тратят $T_p^i = \lceil m_i/p\rceil \le m_i/p + 1$. Суммируя:
  $$T_p = \sum_{i=1}^{n} T_p^i \le \sum_{i=1}^{n}\left(\frac{m_i}{p} + 1\right) = \frac{T_1}{p} + T_\infty \quad\blacksquare$$
  - EN: *Proof: on level i of DAG — mi operations; T1 — total work: T1 = Σ mi, where denoting T∞ = n. For each level i of the DAG, the time taken by p processors is given as Tpⁱ = ⌈mi/p⌉ ≤ mi/p + 1 ⇒ Tp = Σ Tpⁱ ≤ Σ (mi/p + 1) ≤ T1/p + T∞.*
- Пример DAG со слайда: 14 узлов, 4 уровня (1, 2, 5, 6 узлов) ⇒ $T_1 = 14$, $T_\infty = 4$.

## HPF (High Performance Fortran)
- Модель **PGAS**, расширение **Fortran90**; **SPMD** (Single Program Multiple Data, одна программа — много данных) — каждый процесс работает со своей частью данных.
  - EN: *Partitioned global address space parallel programming model; Fortran90 extension; SPMD (Single Program Multiple Data) model — each process operates with its own part of data.*
- Директивы HPF (в виде комментариев `!HPF$ <directive>`) указывают, какой процессор получает какую часть данных; параллелизм определяется директивами на основе Fortran90.
  - EN: *HPF commands specify which processor gets which part of the data. Concurrency is defined by HPF commands based on Fortran90. HPF directives as comments: !HPF$ <directive>.*
- **Правило «вычисляет владелец»** (owner computes rule, «owner calculates») — вычисление выполняет процессор, владеющий результирующими данными.
  - EN: *Owner calculates rule.*
  - EN: *The computation of a data element is performed by the processor that owns that element.* **[доп.]**
- Пример умножения матриц:
  - `!HPF$ PROCESSORS square(2,2)`
  - `!HPF$ DISTRIBUTE (BLOCK,BLOCK) ONTO square :: C`
  - `!HPF$ ALIGN A(i,*) WITH C(i,*)` — копировать строки A на процессоры, вычисляющие C(i,j);
  - `!HPF$ ALIGN B(*,j) WITH C(*,j)` — копировать столбцы B;
  - тогда `C(i,j) = DOT_PRODUCT(A(i,:), B(:,j))` — вся работа локальна.
  - EN: *Replicate copies of row A(i,*) onto processors which compute C(i,j); replicate copies of column B(*,j) onto processors which compute C(i,j). All the work is local due to ALIGNs.*
- Баланс между параллелизмом и обменом данными: больше процессов ⇒ больше обмена; важна локальность данных (data locality).
  - EN: *Need to find balance between concurrency and communication: the more processes the more communication; aiming to find balanced load based from the owner calculates rule; data locality.*
- **Программу написать легко, но трудно добиться хорошей эффективности.**
  - EN: *Easy to write a program in HPF but difficult to gain good efficiency.*
- Методика: (1) написать корректную последовательную программу, протестировать; (2) добавить директивы распределения (distribution directives), вводя как можно меньше обмена данными.
  - EN: *Programming in HPF technique: 1. Write a correctly working serial program, test and debug it; 2. add distribution directives introducing as less as possible communication.*

## Fortran coarrays (комассивы)
- Стандарт **Fortran 2008** (опубликован в 2010), развит в Fortran 2018; модель **PGAS**.
  - EN: *Fortran 2008 standard (published 2010), further developed in Fortran 2018 standard. Partitioned Global Address Space (PGAS) parallel programming model.*
- Обмен данными **односторонний** (one-sided): удалённое обращение образа (image) A к образу B не требует соответствующего вызова в образе B.
  - EN: *Communications are of "single side" type, i.e. a remote call from image A to image B does not need to be accompanied by a corresponding call in image B.*
- Программировать проще, чем на MPI; есть встроенные средства синхронизации (synchronization intrinsics); программа, соответствующая стандарту, **не должна попадать во взаимную блокировку или в состояние гонки**.
  - EN: *More simple programming than MPI. Synchronisation intrinsics. A standard-conforming program should never deadlock or suffer race conditions.*
- Любую обычную переменную можно сделать комассивом (coarray): скаляры, массивы, встроенные и производные типы, указатели, размещаемые (allocatable) переменные.
  - EN: *Any ordinary variable can be made into a coarray — scalars, arrays, intrinsic or derived data types, pointers, allocatables — all are allowed.*
- Синтаксис: `array( )` — обычный индекс, `coarray[ ]` — **коразмерность** (codimension, номер образа).
  - `integer :: i[*]`; `real :: r(3,8)[4,*]`
  - `i[5] = i` — удалённая запись; `r(:,:) = r(:,:)[3,3]` — удалённое чтение; `i = j` — локально.
    - EN: *i[5] = i — remote write; r(:,:) = r(:,:)[3,3] — remote read; i = j — both i and j taken from the invoking image.*
  - Размещаемые (allocatable): `real, allocatable :: r(:)[:]`.
    - EN: *Coarray variables can be allocatable. Allocatable coarrays are declared with : for each dimension and each codimension.*
- `do concurrent` — конструкция для параллельных итераций (например, центральная разность `dfdx(i) = (f(i+1)-f(i-1))/(2*dx)`).
- Функциональный параллелизм: отдельные задачи разным образам; **команды образов** (teams of images).
  - EN: *Functional parallelism: delegating distinct tasks to separate images; teams of images.*

## Модель передачи сообщений (message passing model, MPI)
**Когда использовать MPI:**
- нужны **переносимость и производительность** (portability, performance);
- **нерегулярные структуры данных** (irregular data structures);
- создание инструментов и **библиотек** (libraries) для других;
- нужно управлять памятью **каждого процессора отдельно** (per processor).

EN: *When to use MPI: portability and performance; irregular data structures; building tools for others (libraries); need to manage memory on a per processor basis.*

**Когда НЕ использовать MPI:**
- регулярные вычисления, которые хорошо ложатся на HPF/OpenMP;
- решение (библиотека) уже существует;
- требуется **отказоустойчивость** (fault tolerance);
- **распределённые вычисления** (distributed computing: CORBA, DCOM и т.п.).

EN: *When not to use MPI: regular computation matches HPF/OpenMP; solution (e.g., library) already exists; require fault tolerance; distributed computing (CORBA, DCOM, etc.).*

## Упражнение на занятии 10 (in-class exercise 10)
- Выбрать параллельный язык программирования, описать, для каких задач он подходит, привести пример кода.
