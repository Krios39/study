# Карточки — Лекция 10: Computer Benchmarks; Parallel programming models and languages

<details>
<summary><b>Q:</b> Что такое HPL (Linpack) и для чего используется? / *What is HPL (Linpack) and what is it used for?*</summary>

High Performance Linpack (Jack Dongarra) — решение плотной (dense) системы линейных уравнений на MPI + BLAS; задача максимального размера (~80% памяти). Используется для рейтинга **TOP500**.

**EN:** Jack Dongarra's HPL — High Performance Linpack, using MPI and BLAS, solves systems of linear equations with dense matrices. The aim is to fit a problem with maximal size (advisably, utilising 80% of memory). It is used for the TOP500 list.

</details>

<details>
<summary><b>Q:</b> Что означают Rpeak, Rmax, N, NB в HPL? / *What do Rpeak, Rmax, N, NB mean in HPL?*</summary>

- Rpeak — теоретическая пиковая производительность
- Rmax — максимальная достигнутая производительность
- N — размер матрицы, дающий лучший результат (обычно < 80% памяти)
- NB — blocksize (обычно 32…256; меньше — в целом лучше)

**EN:** Rpeak — peak performance in Gflops; Rmax — maximal achieved performance in Gflops; N — size of matrix giving peak performance (usually <80% memory size); NB — blocksize: in general, the smaller the better, but usually in range 32...256.

</details>

<details>
<summary><b>Q:</b> Что измеряет Green500 и в каких единицах? / *What does Green500 measure and in what units?*</summary>

Energy efficiency HPC-систем, **GFLOPS/Watt**; дополняет TOP500. Пример 2024: Frontier ~62 GFLOPS/W.

**EN:** Green500 measures energy efficiency in HPC systems. Metric: GFLOPS/Watt; it is complementary to Top500 rankings. 2024 example: Frontier (Oak Ridge) achieved ~62 GFLOPS/Watt.

</details>

<details>
<summary><b>Q:</b> Зачем был введён HPCG и чем он отличается от HPL? / *Why was HPCG introduced and how does it differ from HPL?*</summary>

HPCG (Conjugate Gradient) нагружает память и коммуникацию: sparse linear algebra, **memory-bound**, лучше отражает реальные научные приложения. HPL — dense, **compute-bound**. HPCG публикуется вместе с HPL.

**EN:** HPCG was introduced by Dongarra et al. to complement HPL by stressing memory and communication. It focuses on sparse matrix computations and memory-bound performance and represents real-world scientific workloads better than dense, compute-bound HPL. It is now reported alongside HPL in Top500 and Green500 lists.

</details>

<details>
<summary><b>Q:</b> Что измеряет IO500? / *What does IO500 measure?*</summary>

I/O и storage производительность (с 2017): тесты bandwidth и metadata. Важно для data-intensive и checkpoint-heavy приложений.

**EN:** IO500 was introduced in 2017 to evaluate HPC I/O and storage performance. It combines bandwidth and metadata performance tests and is critical for data-intensive and checkpoint-heavy applications.

</details>

<details>
<summary><b>Q:</b> Graph500 vs MLPerf HPC? / *Graph500 vs MLPerf HPC?*</summary>

- Graph500: большие графы (BFS, SSSP), irregular memory access и communication, integer.
- MLPerf HPC: AI/deep learning (training и inference) на HPC, организатор MLCommons.

**EN:** Graph500 measures large-scale data-intensive graph performance (BFS, SSSP) and tests irregular memory access and communication patterns. MLPerf HPC benchmarks AI and deep learning workloads on HPC systems, includes both training and inference tests and is organized by MLCommons.

</details>

<details>
<summary><b>Q:</b> Что такое HPL-MxP (HPL-AI)? / *What is HPL-MxP (HPL-AI)?*</summary>

HPL с **mixed precision** (FP16/FP32) + **iterative refinement** до FP64 accuracy. Отражает AI-accelerated суперкомпьютеры (GPU, TPU, AI accelerators).

**EN:** HPL-AI (High Performance Linpack for AI) extends HPL for mixed precision (FP16/FP32) computations. It measures mixed-precision performance with iterative refinement to FP64 accuracy and is used in Top500 listings to reflect AI-accelerated supercomputers.

</details>

<details>
<summary><b>Q:</b> Почему бенчмарки эволюционировали после HPL? / *Why did benchmarks evolve after HPL?*</summary>

Нужно учитывать mixed precision, AI workloads, data movement (memory/I/O-bound) и energy efficiency, которые HPL (dense FP64, compute-bound) не отражает.

**EN:** Reason for evolution: need to capture mixed precision, AI workloads, data movement, and energy efficiency, which dense, compute-bound FP64 HPL does not reflect.

</details>

<details>
<summary><b>Q:</b> Сопоставьте бенчмарк и тип нагрузки: HPL, HPCG, Graph500, IO500, Green500, HPL-AI, MLPerf HPC. / *Match each benchmark with its type: HPL, HPCG, Graph500, IO500, Green500, HPL-AI, MLPerf HPC.*</summary>

HPL — compute-bound; HPCG — memory-bound; Graph500 — irregular; IO500 — storage; Green500 — energy; HPL-AI — mixed precision; MLPerf HPC — AI.

**EN:** HPL — compute-bound dense linear algebra; HPCG — memory-bound sparse linear algebra; Graph500 — irregular graph traversal; IO500 — storage (file I/O); Green500 — energy (power efficiency); HPL-AI — mixed precision; MLPerf HPC — AI (deep learning).

</details>

<details>
<summary><b>Q:</b> Упрощённая классификация parallel programming patterns по организации вычислений? / *What is the simplified classification of parallel programming models by how computations are structured?*</summary>

- By data: linear → Geometric Decomposition; recursive → Recursive Data.
- By tasks: linear → Task Parallelism; recursive → Divide and Conquer.
- By data flow: regular → Pipeline; irregular → Event-based Coordination.

**EN:** How are the computations structured? Organized by data: linear — Geometric Decomposition, recursive — Recursive Data; organized by tasks: linear — Task Parallelism, recursive — Divide and Conquer; organized by data flow: regular — Pipeline, irregular — Event-based Coordination.

</details>

<details>
<summary><b>Q:</b> Приведите примеры языков/систем для моделей: message passing, multi-threaded, PGAS, GPU, actor, CSP. / *Give example languages/systems for the models: message passing, multi-threaded, PGAS, GPU, actor, CSP.*</summary>

Message passing — MPI, PVM; multi-threaded — OpenMP, Clojure; PGAS — HPF, Fortran coarrays; GPU — CUDA, OpenCL, OpenACC, OpenHMPP; actor — Erlang, Elixir, Scala; CSP — Occam, FortranM.

**EN:** Different models for expressing parallelism in programming languages: message-passing — MPI, PVM; multi-threaded — OpenMP, Clojure; PGAS — High Performance Fortran, Fortran coarrays; GPU languages — CUDA, OpenCL, OpenACC, OpenHMPP; actor model — Erlang, Elixir, Scala; CSP-based — FortranM, Occam.

</details>

<details>
<summary><b>Q:</b> Что такое PRAM model? / *What is the PRAM model?*</summary>

Parallel Random Access Machine: $P$ детерминированных RAM-процессоров (von Neumann), работающих параллельно; коммуникация и синхронизация через **shared memory**; $P$ неограничено.

**EN:** The PRAM (Parallel Random Access Machine) model consists of P deterministic RAM processors (von Neumann machines); processors work in parallel, with communication and synchronisation through shared memory. In the model P is defined to be unlimited.

</details>

<details>
<summary><b>Q:</b> Перечислите варианты PRAM. / *List the PRAM variations.*</summary>

EREW (Exclusive Read Exclusive Write), CREW (Concurrent Read Exclusive Write), CRCW (Concurrent Read Concurrent Write).

**EN:** Variations: EREW PRAM (Exclusive Read Exclusive Write), CREW PRAM (Concurrent Read Exclusive Write), CRCW PRAM (Concurrent Read Concurrent Write).

</details>

<details>
<summary><b>Q:</b> Как разрешаются конфликты записи в CRCW PRAM (три варианта)? / *How are write conflicts resolved in CRCW PRAM (three variants)?*</summary>

- Common — запись успешна, только если все пишут одинаковое значение.
- Arbitrary — успешен произвольный процесс.
- Priority — по заранее заданным приоритетам.

**EN:** Common CRCW PRAM — write succeeds only if all have the same value; arbitrary CRCW PRAM — arbitrary process succeeds; priority CRCW PRAM — with predefined priorities.

</details>

<details>
<summary><b>Q:</b> Сформулируйте Brent's theorem и смысл $T_1$, $T_p$, $T_\infty$. / *State Brent's theorem and the meaning of $T_1$, $T_p$, $T_\infty$.*</summary>

$$\frac{T_1}{p} \le T_p \le \frac{T_1}{p} + T_\infty$$
$T_1$ — время на 1 процессоре (= число узлов DAG, работа); $T_p$ — на $p$; $T_\infty$ — глубина DAG (число уровней зависимостей).

**EN:** Using the PRAM model, an algorithm is represented by a Directed Acyclic Graph (DAG). T1 — time the algorithm takes on one processor (number of nodes in DAG), Tp — time on p processors, T∞ — depth of computation in DAG. Brent's theorem: T1/p ≤ Tp ≤ T1/p + T∞.

</details>

<details>
<summary><b>Q:</b> Докажите Brent's theorem. / *Prove Brent's theorem.*</summary>

Пусть на уровне $i$ DAG $m_i$ операций, уровней $n = T_\infty$, $T_1 = \sum m_i$. Уровень $i$ на $p$ процессорах занимает $\lceil m_i/p\rceil \le m_i/p + 1$. Суммируя: $T_p \le \sum(m_i/p + 1) = T_1/p + T_\infty$. Нижняя граница $T_1/p$ очевидна: $p$ процессоров не могут сделать больше $p$ операций за шаг.

**EN:** On level i of the DAG there are mi operations; T1 — total work: T1 = Σ mi, denoting T∞ = n. For each level i, the time taken by p processors is Tpⁱ = ⌈mi/p⌉ ≤ mi/p + 1, so Tp = Σ Tpⁱ ≤ Σ (mi/p + 1) = T1/p + T∞.

</details>

<details>
<summary><b>Q:</b> DAG: 14 узлов, глубина 4. Оцените $T_p$ по Brent для p = 2 и p = 7. / *DAG: 14 nodes, depth 4. Estimate $T_p$ by Brent for p = 2 and p = 7.*</summary>

- p=2: $7 \le T_2 \le 7 + 4 = 11$
- p=7: $2 \le T_7 \le 2 + 4 = 6$ (и $T_p \ge T_\infty = 4$ при любом p)

**EN:** T1 = 14 and T∞ = 4. For p = 2: 7 ≤ T2 ≤ 11; for p = 7: 2 ≤ T7 ≤ 6, and in fact Tp ≥ T∞ = 4 for any p. **[доп.]**

</details>

<details>
<summary><b>Q:</b> Что следует из Brent's theorem о выборе числа процессоров? / *What does Brent's theorem imply about choosing the number of processors?*</summary>

Пока $T_1/p \gg T_\infty$, т.е. $p \ll T_1/T_\infty$ (average parallelism), $T_p \approx T_1/p$ — почти линейный speedup. При больших $p$ доминирует $T_\infty$ и speedup насыщается.

**EN:** While T1/p is much larger than T∞, i.e. p is much smaller than T1/T∞ (the average parallelism), Tp ≈ T1/p and speedup is almost linear. For larger p the depth T∞ dominates and speedup saturates. **[доп.]**

</details>

<details>
<summary><b>Q:</b> Что такое HPF? Основные идеи. / *What is HPF? Main ideas.*</summary>

High Performance Fortran — PGAS расширение Fortran90, SPMD. Директивы `!HPF$` (PROCESSORS, DISTRIBUTE, ALIGN) задают распределение данных; **owner computes rule** — вычисляет владелец результата. Легко писать, трудно получить хорошую efficiency.

**EN:** High Performance Fortran is a partitioned global address space parallel programming model, a Fortran90 extension using the SPMD (Single Program Multiple Data) model. HPF commands, given as comments !HPF$ <directive>, specify which processor gets which part of the data, following the owner calculates rule. It is easy to write a program in HPF but difficult to gain good efficiency.

</details>

<details>
<summary><b>Q:</b> Как в HPF-примере matmul сделать всю работу локальной? / *How is all the work made local in the HPF matmul example?*</summary>

`DISTRIBUTE (BLOCK,BLOCK) ONTO square :: C` на 2×2 процессорах; `ALIGN A(i,*) WITH C(i,*)` и `ALIGN B(*,j) WITH C(*,j)` — реплицировать нужные строки A и столбцы B на процессоры, считающие C(i,j). Тогда `C(i,j)=DOT_PRODUCT(A(i,:),B(:,j))` без коммуникации.

**EN:** C is distributed (BLOCK,BLOCK) onto a 2×2 processor grid; the ALIGN directives replicate copies of row A(i,*) and column B(*,j) onto the processors which compute C(i,j). All the work is local due to ALIGNs, so DOT_PRODUCT(A(i,:), B(:,j)) needs no communication.

</details>

<details>
<summary><b>Q:</b> Какова методика программирования на HPF? / *What is the HPF programming technique?*</summary>

1. Написать корректную serial-программу, протестировать и отладить.
2. Добавить distribution directives, вводя как можно меньше коммуникации.

**EN:** 1. Write a correctly working serial program, test and debug it. 2. Add distribution directives introducing as little communication as possible.

</details>

<details>
<summary><b>Q:</b> Что такое Fortran coarrays и их ключевые свойства? / *What are Fortran coarrays and their key properties?*</summary>

Fortran 2008/2018, PGAS. Codimension `[ ]` указывает image. Коммуникация **one-sided** (удалённый image не делает ответного вызова). Проще MPI; synchronization intrinsics; корректная программа не должна иметь deadlock/race. Любая переменная может быть coarray; teams of images.

**EN:** Fortran coarrays are part of the Fortran 2008 standard, further developed in Fortran 2018, a PGAS parallel programming model. Communications are of "single side" type: a remote call from image A to image B does not need a corresponding call in image B. It is more simple programming than MPI, and a standard-conforming program should never deadlock or suffer race conditions.

</details>

<details>
<summary><b>Q:</b> Что делают <code>i[5] = i</code> и <code>r(:,:) = r(:,:)[3,3]</code> в coarray Fortran? / *What do <code>i[5] = i</code> and <code>r(:,:) = r(:,:)[3,3]</code> do in coarray Fortran?*</summary>

`i[5] = i` — remote write: локальное `i` записывается в `i` на image 5. `r(:,:) = r(:,:)[3,3]` — remote read: копирование массива с image с cosubscripts [3,3] в локальный.

**EN:** i[5] = i is a remote write: the local i is written to i on image 5. r(:,:) = r(:,:)[3,3] is a remote read: the array is copied from the image with cosubscripts [3,3] into the local one.

</details>

<details>
<summary><b>Q:</b> Когда стоит использовать MPI? / *When should MPI be used?*</summary>

Нужны portability и performance; irregular data structures; создание библиотек/инструментов для других; управление памятью per processor.

**EN:** When to use MPI: portability and performance; irregular data structures; building tools for others (libraries); need to manage memory on a per processor basis.

</details>

<details>
<summary><b>Q:</b> Когда MPI НЕ стоит использовать? / *When should MPI not be used?*</summary>

Regular computation, которая хорошо ложится на HPF/OpenMP; решение (библиотека) уже существует; требуется fault tolerance; distributed computing (CORBA, DCOM).

**EN:** When not to use MPI: regular computation matches HPF/OpenMP; solution (e.g., library) already exists; require fault tolerance; distributed computing (CORBA, DCOM, etc.).

</details>

<details>
<summary><b>Q:</b> PGAS — что это означает? / *What does PGAS mean?*</summary>

Partitioned Global Address Space: глобальное адресное пространство, логически разделённое на части, каждая из которых «принадлежит» определённому процессу/image (локальный доступ дешевле удалённого). Примеры: HPF, Fortran coarrays.

**EN:** Partitioned Global Address Space: a global address space logically divided into parts, each owned by one process or image, so local access is cheaper than remote access. Examples: High Performance Fortran and Fortran coarrays. **[доп.]**

</details>
