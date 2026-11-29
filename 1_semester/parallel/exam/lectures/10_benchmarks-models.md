# Лекция 10: Computer Benchmarks; Parallel programming models and languages

Слайды: lecture-slides.pdf, стр. 176–195 (benchmarks: 176–183; programming models: 184–195)

# Часть 1. Computer benchmarks

## Обзор и эволюция
- HPC benchmarks: **HPL** (High Performance Linpack), **NPB** (NAS Parallel Benchmarks), **HINT** (Hierarchical INTegration), Perf, **IOzone**.
  - EN: *Some HPC (High Performance Computing) benchmarks: HPL (High Performance Linpack), NPB (NAS Parallel Benchmarks), HINT (Hierarchical INTegration), Perf, IOzone.*
- Эволюция: 1990s — HPL, NPB; 2000s — HPCG, Graph500; 2010s — Green500, IOzone; 2020s — HPL-AI, MLPerf HPC, IO500.
- Причина эволюции: нужно учитывать **mixed precision, AI workloads, data movement и energy efficiency**.
  - EN: *Reason for evolution: need to capture mixed precision, AI workloads, data movement, and energy efficiency.*

## Linpack / HPL
- **Jack Dongarra**. HPL — High Performance Linpack на **MPI и BLAS**: решение систем линейных уравнений с **dense** matrices.
  - EN: *Jack Dongarra. HPL — High Performance Linpack, using MPI and BLAS. Solving systems of linear equations with dense matrices.*
- Цель: задача максимального размера (рекомендуется использовать ~**80% памяти**).
  - EN: *The aim is to fit a problem with maximal size (advisably, utilising 80% of memory).*
- Используется для **TOP500**.
  - EN: *Used for top500.org.*
- Параметры/результаты:
  - **Rpeak** — пиковая (теоретическая) производительность, Gflops;
    - EN: *Rpeak — peak performance in Gflops.*
  - **Rmax** — максимальная достигнутая производительность, Gflops;
    - EN: *Rmax — maximal achieved performance in Gflops.*
  - **N** — размер матрицы, дающий пиковую производительность (обычно < 80% памяти);
    - EN: *N — size of matrix giving peak performance in Gflops (usually <80% memory size).*
  - **NB** — blocksize; в целом чем меньше, тем лучше, но обычно 32…256.
    - EN: *NB — blocksize. In general, the smaller the better, but usually in range 32...256.*

## Green500 (energy efficiency)
- Измеряет энергоэффективность (energy efficiency) HPC-систем; метрика **GFLOPS/Watt**; дополняет TOP500.
  - EN: *Green500 measures energy efficiency in HPC systems. Metric: GFLOPS/Watt. Complementary to Top500 rankings.*
- Пример 2024: Frontier (Oak Ridge) ~62 GFLOPS/Watt.

## HPCG (High Performance Conjugate Gradient)
- Введён Dongarra et al. для дополнения HPL — нагружает **память и коммуникацию** (memory and communication).
  - EN: *Introduced by Dongarra et al. to complement HPL by stressing memory and communication.*
- **Sparse** matrix computations, **memory-bound** performance.
  - EN: *Focuses on sparse matrix computations and memory-bound performance.*
- Лучше отражает реальные научные нагрузки, чем dense HPL; публикуется вместе с HPL в TOP500 и Green500.
  - EN: *Represents real-world scientific workloads better than dense HPL. Now reported alongside HPL in Top500 and Green500 lists.*

## IO500
- С 2017; оценка **I/O и storage** производительности HPC; объединяет тесты **bandwidth** и **metadata**.
  - EN: *Introduced in 2017 to evaluate HPC I/O and storage performance. Combines bandwidth and metadata performance tests.*
- Критичен для data-intensive и checkpoint-heavy приложений.
  - EN: *Critical for data-intensive and checkpoint-heavy applications.*

## Graph500 и MLPerf HPC
- **Graph500**: производительность на больших графах (**BFS, SSSP**); тестирует **irregular memory access** и communication patterns.
  - EN: *Graph500 measures large-scale data-intensive graph performance (BFS, SSSP). Tests irregular memory access and communication patterns.*
- **MLPerf HPC**: AI/deep learning нагрузки на HPC (training и inference); организует **MLCommons**.
  - EN: *MLPerf HPC benchmarks AI and deep learning workloads on HPC systems. Includes both training and inference tests. Organized by MLCommons.*

## HPL-MxP (HPL-AI)
- Расширяет HPL на **mixed precision** (FP16/FP32): вычисления в низкой точности + **iterative refinement до FP64 accuracy**.
  - EN: *HPL-AI (High Performance Linpack for AI) extends HPL for mixed precision (FP16/FP32) computations. Measures mixed-precision performance with iterative refinement to FP64 accuracy.*
- Используется в TOP500 для AI-accelerated суперкомпьютеров; актуален для GPU, TPU, AI accelerators.
  - EN: *Used in Top500 listings to reflect AI-accelerated supercomputers. Relevant for systems using GPUs, TPUs, and AI accelerators.*

## Benchmarks summary
| Benchmark | Focus | Precision | Type | Year | Example use |
|---|---|---|---|---|---|
| HPL | Dense linear algebra | FP64 | Compute-bound | 1999 | TOP500 |
| Green500 | Power efficiency | N/A | Energy | 2005 | Eco efficiency |
| Graph500 | BFS / graph traversal | Integer | Irregular | 2010 | Data-intensive HPC |
| HPCG | Sparse linear algebra | FP64 | Memory-bound | 2013 | Complement to HPL |
| IO500 | File I/O | N/A | Storage | 2017 | Storage ranking |
| HPL-AI | Dense, mixed precision | FP16/FP32/FP64 | Mixed | 2019 | AI-accelerated HPC |
| MLPerf HPC | Deep learning | Mixed | AI | 2021 | ML system ranking |

# Часть 2. Parallel programming models and languages

## Упрощённая классификация: как структурированы вычисления?
- **Organized by data**: linear → **Geometric Decomposition**; recursive → **Recursive Data**.
- **Organized by tasks**: linear → **Task Parallelism**; recursive → **Divide and Conquer**.
- **Organized by data flow**: regular → **Pipeline**; irregular → **Event-based Coordination**.

EN: *Parallel programming models, a simplified view: How are the computations structured? Organized by data (linear? Geometric Decomposition; recursive? Recursive Data), organized by tasks (linear? Task Parallelism; recursive? Divide and Conquer), organized by data flow (regular? Pipeline; irregular? Event-based Coordination).*

## Модели и языки (обзор)
EN: *Different models for expressing parallelism in programming languages.*

- **Message-passing**: MPI, PVM.
- **Shared memory model**: PRAM.
- **Multi-threaded**: OpenMP, Clojure.
- **PGAS** (Partitioned Global Address Space): High Performance Fortran (HPF), Fortran coarrays.
  - EN: *PGAS: a global address space that is logically partitioned so that each portion is local to (owned by) one process or image; local accesses are cheaper than remote ones.* **[доп.]**
- **Object-oriented**: Charm++, Smalltalk.
- **MapReduce**: persistent storage (batch processing) — Hadoop; Spark (stream processing) — Resilient Distributed Datasets.
  - EN: *Mapreduce: persistant storage (batch processing) — Hadoop; Spark (Stream processing) — Resilient Distributed Datasets.*
- **Coordination languages**: Linda.
- **GPU languages**: CUDA, OpenCL, OpenACC, OpenHMPP (HMPP for Hybrid Multicore Parallel Programming).
- **Distributed**: Sequoia, Bloom.
- **Event-driven and hardware description**: Verilog (HDL для FPGA).
  - EN: *Event-driven and hardware description: Verilog hardware description language (HDL for programming FPGAs).*
- **Actor model**: Erlang, Elixir, Scala.
- **Dataflow**: SISAL (Streams and Iteration in a Single Assignment Language).
- **CSP-based** (Communicating Sequential Processes): FortranM, Occam.
- **Functional**: Concurrent Haskell.
- **Concurrent languages**: Pargo (parallel Go).

## PRAM (Parallel Random Access Machine) — shared memory model
- $P$ детерминированных RAM-процессоров (von Neumann machines), работают параллельно (синхронно); коммуникация и синхронизация через **shared memory**. В модели $P$ — **неограничено** (unlimited).
  - EN: *PRAM (Parallel Random Access Machine) model consisting of P deterministic RAM processors (von Neumann machines); processors work in parallel; communication and synchronisation through shared memory. In the model — P defined to be unlimited.*
- Варианты (variations) по конфликтам доступа:
  - **EREW** — Exclusive Read Exclusive Write;
  - **CREW** — Concurrent Read Exclusive Write;
  - **CRCW** — Concurrent Read Concurrent Write:
    - **common** CRCW — запись успешна, только если все пишут одно и то же значение;
      - EN: *common CRCW PRAM — write succeeds only if all have the same value.*
    - **arbitrary** CRCW — успешен произвольный процесс;
      - EN: *arbitrary CRCW PRAM — arbitrary process succeeds.*
    - **priority** CRCW — по заранее заданным приоритетам.
      - EN: *priority CRCW PRAM — with predefined priorities.*
- Источник: J. JáJá, *An Introduction to Parallel Algorithms*, 1992.

## Brent's theorem
- Алгоритм в PRAM-модели — **DAG**: узлы — вычисления, рёбра — зависимости.
  - EN: *Using PRAM model: algorithm represented by Directed Acyclic Graph (DAG); nodes — calculations, edges — dependencies.*
- $T_1$ — время на одном процессоре = **число узлов DAG** (вся работа); $T_p$ — на $p$ процессорах; $T_\infty$ — **глубина** DAG (число уровней зависимостей) = время при неограниченном числе процессоров.
  - EN: *T1 — time algorithm takes on one processor; Tp — time algorithm takes on p processors. On a single machine: T1 — number of nodes in DAG; T∞ = depth of computation in DAG (# of dependency levels).*
- Нижняя граница (lower bound): $\dfrac{T_1}{p} \le T_p$.
  - EN: *Lower bound for Tp: T1/p ≤ Tp. But, how about upper bound?*
- **Brent's theorem**:
  $$\frac{T_1}{p} \le T_p \le \frac{T_1}{p} + T_\infty$$
  - EN: *Brent's theorem: for T1, Tp, T∞: T1/p ≤ Tp ≤ T1/p + T∞.*
- **Доказательство** (proof): на уровне $i$ DAG — $m_i$ операций; $T_1 = \sum_{i=1}^{n} m_i$, $T_\infty = n$. На уровне $i$ процессоры тратят $T_p^i = \lceil m_i/p\rceil \le m_i/p + 1$. Суммируя:
  $$T_p = \sum_{i=1}^{n} T_p^i \le \sum_{i=1}^{n}\left(\frac{m_i}{p} + 1\right) = \frac{T_1}{p} + T_\infty \quad\blacksquare$$
  - EN: *Proof: on level i of DAG — mi operations; T1 — total work: T1 = Σ mi, where denoting T∞ = n. For each level i of the DAG, the time taken by p processors is given as Tpⁱ = ⌈mi/p⌉ ≤ mi/p + 1 ⇒ Tp = Σ Tpⁱ ≤ Σ (mi/p + 1) ≤ T1/p + T∞.*
- Пример DAG со слайда: 14 узлов, 4 уровня (1, 2, 5, 6 узлов) ⇒ $T_1 = 14$, $T_\infty = 4$.

## HPF (High Performance Fortran)
- **PGAS** модель, расширение **Fortran90**; **SPMD** (Single Program Multiple Data) — каждый процесс работает со своей частью данных.
  - EN: *Partitioned global address space parallel programming model; Fortran90 extension; SPMD (Single Program Multiple Data) model — each process operates with its own part of data.*
- Директивы HPF (как комментарии `!HPF$ <directive>`) указывают, какой процессор получает какую часть данных; concurrency определяется директивами на основе Fortran90.
  - EN: *HPF commands specify which processor gets which part of the data. Concurrency is defined by HPF commands based on Fortran90. HPF directives as comments: !HPF$ <directive>.*
- **Owner computes rule** («owner calculates») — вычисление выполняет процессор, владеющий результирующими данными.
  - EN: *Owner calculates rule.*
  - EN: *The computation of a data element is performed by the processor that owns that element.* **[доп.]**
- Пример matmul:
  - `!HPF$ PROCESSORS square(2,2)`
  - `!HPF$ DISTRIBUTE (BLOCK,BLOCK) ONTO square :: C`
  - `!HPF$ ALIGN A(i,*) WITH C(i,*)` — реплицировать строки A на процессоры, вычисляющие C(i,j);
  - `!HPF$ ALIGN B(*,j) WITH C(*,j)` — реплицировать столбцы B;
  - тогда `C(i,j) = DOT_PRODUCT(A(i,:), B(:,j))` — вся работа локальна.
  - EN: *Replicate copies of row A(i,*) onto processors which compute C(i,j); replicate copies of column B(*,j) onto processors which compute C(i,j). All the work is local due to ALIGNs.*
- Баланс concurrency и communication: больше процессов ⇒ больше коммуникации; data locality.
  - EN: *Need to find balance between concurrency and communication: the more processes the more communication; aiming to find balanced load based from the owner calculates rule; data locality.*
- **Легко написать программу, но трудно добиться хорошей efficiency.**
  - EN: *Easy to write a program in HPF but difficult to gain good efficiency.*
- Методика: (1) написать корректную serial-программу, протестировать; (2) добавить distribution directives, вводя как можно меньше коммуникации.
  - EN: *Programming in HPF technique: 1. Write a correctly working serial program, test and debug it; 2. add distribution directives introducing as less as possible communication.*

## Fortran coarrays
- Стандарт **Fortran 2008** (опубликован 2010), развит в Fortran 2018; **PGAS** модель.
  - EN: *Fortran 2008 standard (published 2010), further developed in Fortran 2018 standard. Partitioned Global Address Space (PGAS) parallel programming model.*
- Коммуникации **one-sided**: удалённое обращение image A к image B не требует соответствующего вызова в image B.
  - EN: *Communications are of "single side" type, i.e. a remote call from image A to image B does not need to be accompanied by a corresponding call in image B.*
- Проще программировать, чем MPI; есть synchronization intrinsics; стандарт-совместимая программа **не должна deadlock-ать или иметь race conditions**.
  - EN: *More simple programming than MPI. Synchronisation intrinsics. A standard-conforming program should never deadlock or suffer race conditions.*
- Любую обычную переменную можно сделать coarray (скаляры, массивы, intrinsic/derived types, pointers, allocatables).
  - EN: *Any ordinary variable can be made into a coarray — scalars, arrays, intrinsic or derived data types, pointers, allocatables — all are allowed.*
- Синтаксис: `array( )` — обычный индекс, `coarray[ ]` — **codimension** (номер image).
  - `integer :: i[*]`; `real :: r(3,8)[4,*]`
  - `i[5] = i` — remote write; `r(:,:) = r(:,:)[3,3]` — remote read; `i = j` — локально.
    - EN: *i[5] = i — remote write; r(:,:) = r(:,:)[3,3] — remote read; i = j — both i and j taken from the invoking image.*
  - Allocatable: `real, allocatable :: r(:)[:]`.
    - EN: *Coarray variables can be allocatable. Allocatable coarrays are declared with : for each dimension and each codimension.*
- `do concurrent` — конструкция для параллельных итераций (например, центральная разность `dfdx(i) = (f(i+1)-f(i-1))/(2*dx)`).
- Функциональный параллелизм: отдельные задачи разным images; **teams of images**.
  - EN: *Functional parallelism: delegating distinct tasks to separate images; teams of images.*

## Message passing model (MPI)
**Когда использовать MPI:**
- нужны **portability и performance**;
- **irregular data structures**;
- создание инструментов/**libraries** для других;
- нужно управлять памятью **per processor**.

EN: *When to use MPI: portability and performance; irregular data structures; building tools for others (libraries); need to manage memory on a per processor basis.*

**Когда НЕ использовать MPI:**
- regular computation, которая хорошо ложится на HPF/OpenMP;
- решение (библиотека) уже существует;
- требуется **fault tolerance**;
- **distributed computing** (CORBA, DCOM и т.п.).

EN: *When not to use MPI: regular computation matches HPF/OpenMP; solution (e.g., library) already exists; require fault tolerance; distributed computing (CORBA, DCOM, etc.).*

## In-class exercise 10
- Выбрать параллельный язык программирования, описать, для каких задач подходит, привести пример кода.
