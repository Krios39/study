# Карточки — Лекция 04: Parallel architectures; Analytical modelling of parallel algorithms

<details>
<summary><b>Q:</b> Нарисуйте Flynn's taxonomy и дайте пример для каждой категории. / *Draw Flynn's taxonomy and give an example for each category.*</summary>

| | Single data | Multiple data |
|---|---|---|
| Single instr. | **SISD** — серийный компьютер (старые mainframes, workstations) | **SIMD** — processor arrays (CM-2, MasPar), vector pipelines (Cray X-MP), GPU |
| Multiple instr. | **MISD** — редкая (C.mmp; фильтры над одним потоком, redundant FT computations) | **MIMD** — кластеры, multi-core, SMP, большинство суперкомпьютеров |

**EN:** Flynn's taxonomy classifies parallel computers by single or multiple instruction stream and single or multiple data stream. SISD is a serial (non-parallel) computer, e.g. older generation mainframes; SIMD includes Processor Arrays (MasPar MP-2), Vector Pipelines (Cray X-MP) and GPUs; MISD is a rare and interpretation-dependent category (C.mmp); MIMD covers most current supercomputers, clusters, SMP computers and multi-core processors.

</details>

<details>
<summary><b>Q:</b> Что такое SIMD, для каких задач подходит и какие есть две разновидности? / *What is SIMD, what problems is it suited for, and what are its two varieties?*</summary>

Одна инструкция применяется к множеству элементов данных одновременно. Подходит для регулярных задач (graphics/image processing). Разновидности: **Processor Arrays** (Connection Machine CM-2, MasPar MP-1/2) и **Vector Pipelines** (Cray X-MP/Y-MP/C90, NEC SX-2 и др.); также GPU.

**EN:** SIMD is one control instruction applying an operation to multiple data elements; each processing unit can operate on a different data element. It is best suited for specialized problems characterized by a high degree of regularity, such as graphics/image processing. Two varieties: Processor Arrays (Connection Machine CM-2, MasPar) and Vector Pipelines (Cray X-MP, Y-MP, C90), plus GPUs.

</details>

<details>
<summary><b>Q:</b> Охарактеризуйте MIMD. / *Characterize MIMD.*</summary>

Каждый процессор может выполнять свой поток инструкций над своими данными; выполнение **asynchronous и nondeterministic**. Самый распространённый тип (кластеры, multi-core, SMP). Обычно включает SIMD-подкомпоненты.

**EN:** In MIMD every processor may be executing a different instruction stream and working with a different data stream; execution is asynchronous, nondeterministic. It is currently the most common type of parallel computers (clusters, SMP, multi-core processors), and usually MIMD architectures include SIMD execution sub-components.

</details>

<details>
<summary><b>Q:</b> Приведите примеры использования MISD. / *Give usage examples of MISD.*</summary>

Несколько фильтров над одним потоком сенсора; diverse redundant computations для fault tolerance; несколько криптоалгоритмов, пытающихся взломать одно сообщение. Категория редкая и зависит от интерпретации.

**EN:** MISD is a rare and interpretation-dependent conceptual category: a single data stream is fed into multiple processing units. Often cited usage examples are multiple filters processing the same sensor stream, diverse redundant computations for fault tolerance, and multiple cryptography algorithms attempting to crack a single coded message.

</details>

<details>
<summary><b>Q:</b> Опишите Flynn-Johnson classification of MIMD (GMSV, GMMP, DMSV, DMMP). / *Describe the Flynn-Johnson classification of MIMD (GMSV, GMMP, DMSV, DMMP).*</summary>

Оси: memory (global / distributed) × communication (shared variables / message passing).
- GMSV — shared-memory multiprocessors
- GMMP — rarely used
- DMSV — distributed shared memory
- DMMP — distributed-memory multicomputers

**EN:** Flynn-Johnson's refinement of MIMD uses two axes: physical memory organisation (global or distributed memory) and communication/synchronization mechanism (shared variables or message passing). GMSV are shared-memory multiprocessors, GMMP is rarely used, DMSV is distributed shared memory, and DMMP are distributed-memory multicomputers.

</details>

<details>
<summary><b>Q:</b> UMA vs NUMA? / *UMA vs NUMA?*</summary>

- **UMA**: одинаковые процессоры, равный доступ и равное время доступа ко всей памяти (CC-UMA при cache coherence; обычно SMP).
- **NUMA**: часто связанные SMP; процессор может обращаться к памяти другого SMP, но время доступа неодинаково, через link медленнее. С coherence — **CC-NUMA**.

**EN:** Uniform Memory Access (UMA) means identical processors with equal access and access times to memory, sometimes called CC-UMA (Cache Coherent UMA). Non-Uniform Memory Access (NUMA) is often made by physically linking two or more SMPs: one SMP can directly access memory of another, but not all processors have equal access time to all memories and memory access across the link is slower; with cache coherency it is called CC-NUMA.

</details>

<details>
<summary><b>Q:</b> Что гарантирует cache coherence и чего она НЕ гарантирует? / *What does cache coherence guarantee and what does it NOT guarantee?*</summary>

Hardware поддерживает согласованность кэшированных копий каждой ячейки памяти. Но **когда** другой поток может безопасно увидеть запись, определяется synchronization и memory model языка, а не coherence.

**EN:** Hardware keeps cached copies of each memory location coherent, but synchronization and the language memory model determine when another thread may safely observe a write. Cache coherence is implemented at the hardware level.

</details>

<details>
<summary><b>Q:</b> Плюсы и минусы shared-memory архитектур. / *Advantages and disadvantages of shared-memory architectures.*</summary>

+ Global address space — удобно программировать; обмен данными быстрый и однородный.
− Плохая масштабируемость память↔CPU; в cache-coherent системах трафик растёт геометрически; программист отвечает за синхронизацию.

**EN:** Advantages: the global address space provides a user-friendly programming perspective to memory, and data sharing between tasks is both fast and uniform due to the proximity of memory to CPUs. Disadvantages: lack of scalability between memory and CPUs, geometrically increasing cache/memory management traffic in cache coherent systems, and programmer responsibility for synchronization constructs that ensure "correct" access of global memory.

</details>

<details>
<summary><b>Q:</b> Плюсы и минусы distributed-memory архитектур. / *Advantages and disadvantages of distributed-memory architectures.*</summary>

+ Память масштабируется с числом процессоров; нет overhead на доступ к локальной памяти; off-the-shelf компоненты.
− Коммуникацию организует программист; сложно отобразить структуры данных; latency/bandwidth зависят от размера сообщения, topology, contention, placement.

**EN:** Advantages: memory is scalable with the number of processors, there is no overhead accessing local memory, and it is easy to use off-the-shelf components. Disadvantages: communication has to be orchestrated by the programmer, data structures' mapping to the system can be complicated, and communication latency and bandwidth depend on message size, topology, contention and placement.

</details>

<details>
<summary><b>Q:</b> Что такое hybrid distributed-shared memory? Пример. / *What is hybrid distributed-shared memory? Give an example.*</summary>

Узлы — shared-memory машины (CPU+GPU), соединённые сетью как distributed-memory система. Доминирующая архитектура high-end систем. Пример LUMI-G node: 64-core AMD EPYC, 512 GiB в 4 NUMA domains, 4×MI250X (8 GPU die, 64 GiB HBM каждый); MPI между узлами, HIP/OpenMP внутри.

**EN:** Each node is a shared memory machine with memory shared between CPUs and GPUs, and the nodes are connected in a distributed memory machine, so network communication is required to move data between nodes. It is used in most high end computing systems nowadays. Example: a LUMI-G node with one 64-core AMD EPYC CPU, 512 GiB CPU memory in four NUMA domains and four MI250X packages, using MPI between nodes and HIP/OpenMP within a node.

</details>

<details>
<summary><b>Q:</b> Как классифицировать GPU warp/wavefront, vector instruction, CPU node, cluster? / *How do you classify a GPU warp/wavefront, a vector instruction, a CPU node and a cluster?*</summary>

Vector instruction (AVX2, SVE) — SIMD; GPU warp — **SIMT over SIMD hardware**; CPU node — MIMD shared memory; cluster — MIMD distributed memory; LUMI — hybrid.

**EN:** A vector instruction (AVX2, SVE) is SIMD; a GPU warp/wavefront, CUDA or HIP threads executed in groups, is SIMT over SIMD hardware. A CPU node of independent cores sharing an address space is MIMD shared memory, a cluster of nodes with separate memories is MIMD distributed memory, and LUMI, all the above nested together, is hybrid.

</details>

<details>
<summary><b>Q:</b> Что такое Processing-in-Memory (PIM)? Плюсы, проблемы, примеры. / *What is Processing-in-Memory (PIM)? Benefits, challenges, examples.*</summary>

Перенос части операций ближе к данным, потому что перемещение данных дороже арифметики. Подходит для bandwidth-bound data-parallel операций. + меньше off-chip traffic, выше внутренняя bandwidth. − ограниченные операции, data placement, programmability, coherence, portability. Примеры: Samsung HBM-PIM, UPMEM.

**EN:** Processing in and near memory moves selected operations closer to the stored data, because transferring data can cost more time and energy than the arithmetic. Good candidates are bandwidth-bound operations with substantial data parallelism; benefits are less off-chip traffic and greater internal memory bandwidth, challenges are restricted operations, data placement, programmability, coherence and portability. Examples: Samsung's HBM-PIM and UPMEM's RISC-V-based processing units embedded within DRAM.

</details>

<details>
<summary><b>Q:</b> Что такое parallel system и wall clock time? / *What are a parallel system and wall clock time?*</summary>

Parallel system = параллельный алгоритм + платформа. Wall clock time — от старта первого процессора до окончания последнего.

**EN:** A parallel system is a combination of a parallel algorithm and an underlying platform. Wall clock time is the time from the start of the first processor to the stopping time of the last processor in a parallel ensemble.

</details>

<details>
<summary><b>Q:</b> Назовите источники overhead в параллельных программах. / *Name the sources of overhead in parallel programs.*</summary>

Communication и synchronization; dependencies (task creation/scheduling, contention, cache coherence/false sharing, serial sections); idling (load imbalance, sync, serial parts); load imbalance; excess computation (дублирование работы, которой нет в serial-версии).

**EN:** Communication and synchronization, since processors need to talk to each other; dependencies such as task creation/scheduling, contention, cache coherence or false sharing, and serial sections; idling because of load imbalance, synchronization, or serial components; load imbalance due to algorithm or system; and excess computation, which is computation not performed by the serial version.

</details>

<details>
<summary><b>Q:</b> Дайте определения speedup и total overhead. / *Define speedup and total overhead.*</summary>

$S = T_S / T_P$ — отношение времени лучшего последовательного решения ко времени на $p$ одинаковых PE.
$T_o = p\,T_P - T_S$ — суммарное время всех процессоров на «бесполезную» работу.

**EN:** Speedup is the ratio of the time taken to solve a problem on a single processor to the time required to solve the same problem on a parallel computer with p identical processing elements, S = TS/TP, with the best sequential program as the baseline. The total overhead is the total time spent by all processors combined in non-useful work: To = p TP - TS.

</details>

<details>
<summary><b>Q:</b> Strong scaling vs weak scaling test? / *Strong scaling vs weak scaling test?*</summary>

- **Strong**: фиксированный размер задачи, растёт $p$; метрика — speedup $S=T_S/T_P$ и $E = S/p$.
- **Weak**: размер задачи растёт пропорционально $p$; метрика — scaled efficiency $E_S = t_{seq}(N)/t_{par}(PN,P)$; идеал — постоянное время.

**EN:** Checking an algorithm's speedup for a given (fixed) problem size is called a STRONG SCALING TEST. Checking an algorithm's scaled efficiency, with the problem size increasing accordingly with adding new processors, is called a WEAK SCALING TEST; ideal weak scaling means constant runtime, not automatically "linear speedup."

</details>

<details>
<summary><b>Q:</b> Bubble sort serial 52 с, odd-even parallel 14 с, quicksort serial 12 с. Каков честный speedup? / *Bubble sort serial 52 s, odd-even parallel 14 s, quicksort serial 12 s. What is the fair speedup?*</summary>

Baseline — лучший serial алгоритм: $S = 12/14 \approx$ **0.86** (а не 52/14 = 3.71 — это лишь relative speedup).

**EN:** The relative speedup to the bubble-sort baseline would appear to be 52/14 = 3.71, but if serial quicksort only takes 12 seconds the speedup is 12/14 = 0.86, which is a more realistic assessment of the system. For speedup, always consider the best sequential program time as the baseline.

</details>

<details>
<summary><b>Q:</b> Сложение n чисел на n процессорах деревом: $T_P$, $S$, $E$ асимптотически? / *Adding n numbers on n processors with a tree: asymptotic $T_P$, $S$, $E$?*</summary>

$T_P = \Theta(\log n)$, $T_S = \Theta(n)$, $S = \Theta(n/\log n)$, $E = \Theta(1/\log n)$.

**EN:** We can perform this operation in log n steps by propagating partial sums up a logical binary tree of processors, so TP = Θ(log n). Since TS = Θ(n), the speedup is S = Θ(n / log n) and the efficiency is E = Θ(1 / log n).

</details>

<details>
<summary><b>Q:</b> Посчитайте S и E для сложения 16 чисел на 16 PE (коммуникация бесплатна). / *Compute S and E for adding 16 numbers on 16 PEs (free communication).*</summary>

$T_s = 15t_a$, $T_p = 4t_a$ (4 уровня дерева) ⇒ $S = 3.75$, $E = 3.75/16 \approx 0.234$.

**EN:** For n=16, p=16 and free communication, the serial time is 15 additions and the parallel time is 4 tree steps, so S = 15/4 = 3.75 and E = 3.75/16 ≈ 0.234.

</details>

<details>
<summary><b>Q:</b> Почему теоретически $S \le p$? / *Why is $S \le p$ in theory?*</summary>

Если $S > p$, то каждый PE тратит меньше $T_S/p$; тогда один процессор мог бы по очереди (time-slicing) эмулировать $p$ процессоров и получить serial-программу быстрее $T_S$ — противоречие с выбором лучшего serial baseline. Минимум speedup — 0 (программа не завершается).

**EN:** A speedup greater than p is possible only if each processing element spends less time than TS / p for solving the problem. In this case a single processor could be timesliced to achieve a faster serial program, which contradicts our assumption of the fastest serial program as basis for speedup. Speedup can be as low as 0 (the parallel program never terminates).

</details>

<details>
<summary><b>Q:</b> Назовите две причины superlinear speedup с примерами. / *Name two reasons for superlinear speedup, with examples.*</summary>

1. Параллельная версия делает меньше работы (DFS-поиск в дереве на 2 PE находит узел, раскрыв меньше узлов).
2. Resource-based: больше суммарный cache/memory bandwidth ⇒ выше hit ratio.

**EN:** One reason for superlinearity is that the parallel version does less work than the corresponding serial algorithm, e.g. depth-first search of an unstructured tree on two processing elements expands fewer nodes. The other is resource-based superlinearity: the higher aggregate cache/memory bandwidth can result in better cache-hit ratios.

</details>

<details>
<summary><b>Q:</b> Hit ratio 80% на 1 PE; на 2 PE — 90% cache, 8% local, 2% remote. Cache 2 ns, DRAM 100 ns, remote 400 ns. Speedup? / *Hit ratio 80% on 1 PE; on 2 PEs 90% cache, 8% local, 2% remote. Cache 2 ns, DRAM 100 ns, remote 400 ns. Speedup?*</summary>

1 PE: $0.8\cdot2 + 0.2\cdot100 = 21.6$ ns. 2 PE: $0.9\cdot2 + 0.08\cdot100 + 0.02\cdot400 = 17.8$ ns.
$S = 2\cdot21.6/17.8 \approx$ **2.43** (superlinear).

**EN:** One processor has an average access time of 21.6 ns, two processors 17.8 ns, because the problem size per processor is smaller and the hit ratio goes up to 90%. This corresponds to a speedup of 2·21.6/17.8 ≈ 2.43, which is resource-based superlinearity.

</details>

<details>
<summary><b>Q:</b> Формула efficiency, её границы, и когда измеренная $E > 1$? / *The efficiency formula, its bounds, and when is measured $E > 1$?*</summary>

$E_p = S_p/p = T_1/(p\,T_p)$. В work-preserving модели $0 < E \le 1$. $E > 1$ возможно из-за cache effects, большей суммарной memory bandwidth, reduced work или слабого baseline.

**EN:** Strong-scaling efficiency measures achieved speedup relative to the ideal p-fold speedup on p identical processing elements, E = S/p. Under the usual work-preserving ideal model 0 < E ≤ 1, but measured E > 1 is possible with cache effects, additional aggregate memory bandwidth, reduced work, or a weak baseline.

</details>

<details>
<summary><b>Q:</b> Могут ли все ядра быть загружены на 100%, а efficiency быть плохой? / *Can all cores show 100% utilisation while efficiency is poor?*</summary>

Да — ядра могут busy-wait, пересчитывать данные, конкурировать за ресурсы (contention) или выполнять overhead.

**EN:** Yes, cores may be busy waiting actively, recomputing, contending, or performing overhead.

</details>

<details>
<summary><b>Q:</b> Запишите Amdahl's law и его предел. / *Write down Amdahl's law and its limit.*</summary>

$\sigma$ — последовательная доля при фиксированной нагрузке:
$$T_p = T_s\left(\sigma + \frac{1-\sigma}{p}\right) + T_{overhead}(p),\qquad S \le \frac{1}{\sigma + \frac{1-\sigma}{p}} \le \frac{1}{\sigma}$$

**EN:** For a fixed workload, let σ denote the fraction of reference execution time that remains serial, and assume that the rest 1 - σ is parallelised optimally. Then in the best case S = 1/(σ + (1-σ)/p), which can never exceed 1/σ.

</details>

<details>
<summary><b>Q:</b> Amdahl: $\sigma = 0.05$. Каковы max S и E при p = 10, 100, ∞? / *Amdahl: $\sigma = 0.05$. What are max S and E for p = 10, 100, ∞?*</summary>

- p=10: $S = 1/(0.05+0.095) \approx 6.9$, E ≈ 69%
- p=100: S ≈ 16.8, E ≈ 17%
- p=∞: S = 1/σ = 20, E → 0

**EN:** Assuming 5% is not parallelisable (σ = 0.05), the maximum speedup is 6.9 with 69% efficiency on 10 processors and 16.8 with 17% efficiency on 100 processors. With infinitely many processors the speedup is bounded by 1/σ = 20 and the efficiency goes to 0.

</details>

<details>
<summary><b>Q:</b> Amdahl: 90% программы параллелизуемо, p = 10. Speedup и efficiency? / *Amdahl: 90% of the program is parallelisable, p = 10. Speedup and efficiency?*</summary>

$\sigma = 0.1$: $S = 1/(0.1 + 0.9/10) = 1/0.19 \approx 5.26$, $E \approx 52.6\%$. Предел при $p\to\infty$ — 10.

**EN:** The serial fraction is σ = 0.1, so S = 1/(0.1 + 0.9/10) ≈ 5.26 and E ≈ 52.6%. As p grows to infinity the speedup is bounded by 1/σ = 10. **[доп.]**

</details>

<details>
<summary><b>Q:</b> Запишите Gustafson-Barsis' law. / *Write down Gustafson-Barsis' law.*</summary>

Scaled speedup: $S_G(p) = \sigma + p(1-\sigma) = p - (p-1)\sigma$.

**EN:** Gustafson-Barsis' law gives the scaled speedup SG(p) = σ + p(1-σ) = p - (p-1)σ, where the problem size grows with the number of processors.

</details>

<details>
<summary><b>Q:</b> Gustafson: $p = 1024$, $\sigma = 0.004$. Scaled speedup? Что дал бы Amdahl? / *Gustafson: $p = 1024$, $\sigma = 0.004$. Scaled speedup? What would Amdahl give?*</summary>

$S_G = 1024 - 1023\cdot0.004 \approx 1020$. По Amdahl: $S \le 1/\sigma = 250$ (≈ 201 при p=1024). Так Gustafson & Barsis «побили» Amdahl на nCUBE 10.

**EN:** With p=1024 and σ=0.004...0.008 the scaled speedup is approximately 1016...1020, while according to Amdahl S might be only 125...250. This is how John Gustafson and Ed Barsis at Sandia "beat" Amdahl's law on the 1024-processor nCUBE 10 in 1988.

</details>

<details>
<summary><b>Q:</b> Чем отличаются вопросы Amdahl и Gustafson? Противоречат ли законы друг другу? / *How do the questions of Amdahl and Gustafson differ? Do the laws contradict each other?*</summary>

Amdahl: как быстро решить **ту же** задачу. Gustafson: насколько **большую** задачу можно решить за то же время. Не противоречат: Amdahl верен математически, но $\sigma = \sigma(N)$ обычно убывает с ростом N.

**EN:** Amdahl asks how quickly we can solve the same problem; Gustafson asks how much larger a problem we can solve in approximately the same time. Amdahl's law holds mathematically, but in general σ = σ(N) is not constant: usually, σ decreases with N growing.

</details>

<details>
<summary><b>Q:</b> Когда алгоритм называют effectively parallel? / *When is an algorithm called effectively parallel?*</summary>

Если последовательная доля $\sigma \to 0$ при $N \to \infty$.

**EN:** An algorithm is said to be effectively parallel if σ → 0 with N → ∞.

</details>

<details>
<summary><b>Q:</b> Запишите scaled efficiency / weak-scaling efficiency. Что значит идеальный weak scaling? / *Write down scaled efficiency / weak-scaling efficiency. What does ideal weak scaling mean?*</summary>

$E_S(N,P) = \dfrac{t_{seq}(N)}{t_{par}(P\cdot N,P)}$, или $E_{weak}(p) = \dfrac{T(N_0,1)}{T(N(p),p)}$, где у каждого процессора примерно одинаковая работа. Идеал — **постоянное время** выполнения ($E_S = 1$), а не автоматически linear speedup.

**EN:** Scaled efficiency compares the sequential time for size N with the parallel time for size P·N on P processors; 0 < ES ≤ 1, and ES = 1 means linear speedup. In weak-scaling efficiency N(p) is chosen so that each processor receives approximately the same amount of work, and ideal weak scaling means constant runtime, not automatically "linear speedup."

</details>

<details>
<summary><b>Q:</b> Назовите методы повышения efficiency с примерами. / *Name methods to increase efficiency, with examples.*</summary>

- **Overlapping communication and computation**: sparse Ax в domain decomposition — начать non-blocking обмен и считать внутренние точки.
- **Extra computations instead of communication**: random numbers — broadcast только seed, генерировать локально детерминированно.
- Улучшение алгоритма; profiling (gprof, Vampir, mpiP, HPCToolkit, Valgrind…).

**EN:** Overlapping communication and computations: in a parallel sparse Ax-operation in Domain Decomposition setups, start non-blocking communication and calculate the inside parts of the region, which saves waiting time. Extra computations instead of communication: compute in place instead of importing results over the network, e.g. broadcast only the seed and generate random numbers in parallel with a deterministic algorithm. Changing/improving the algorithm and profiling parallel programs also help.

</details>

<details>
<summary><b>Q:</b> Что такое cost и cost-optimal parallel system? / *What are cost and a cost-optimal parallel system?*</summary>

Cost = $p \cdot T_P$ (work, processor-time product). Cost-optimal, если $p\,T_P = \Theta(T_S)$; тогда $E = \Theta(1)$.

**EN:** Cost is the product of parallel runtime and the number of processing elements used (p x TP), sometimes referred to as work or processor-time product. A parallel system is cost-optimal if the cost of solving a problem on a parallel computer is asymptotically identical to serial cost; since E = TS / p TP, for cost optimal systems E = Θ(1).

</details>

<details>
<summary><b>Q:</b> Cost-optimal ли сложение n чисел на n процессорах? Как исправить? / *Is adding n numbers on n processors cost-optimal? How do you fix it?*</summary>

Нет: cost $= n\log n$, а $T_S = \Theta(n)$. Исправление: каждый процессор суммирует локальный блок, затем tree reduction: $T_p = \Theta(n/p + \log p)$. При $p = \Theta(n/\log n)$: $T_p = \Theta(\log n)$, $pT_p = \Theta(n)$ — cost-optimal.

**EN:** No: the cost is p TP = n log n while the serial runtime is Θ(n), so the algorithm is not cost optimal. To repair it, each processor first sums a local block, followed by a tree reduction; with p = Θ(n/log n) this gives Tp = Θ(log n) and pTp = Θ(n): logarithmic time and cost optimality.

</details>

<details>
<summary><b>Q:</b> $T_S = 100$ с, на $p = 8$ получено $T_P = 16$ с. Найдите S, E, cost и $T_o$. / *$T_S = 100$ s, on $p = 8$ we get $T_P = 16$ s. Find S, E, cost and $T_o$.*</summary>

$S = 100/16 = 6.25$; $E = 6.25/8 \approx 0.78$; cost $= 8\cdot16 = 128$; $T_o = 128 - 100 = 28$ с.

**EN:** Speedup S = TS/TP = 100/16 = 6.25, efficiency E = S/p ≈ 0.78, cost p TP = 128, and the overhead function To = p TP - TS = 28 s. **[доп.]**

</details>

<details>
<summary><b>Q:</b> Определения $O$, $\Omega$, $\Theta$. / *Definitions of $O$, $\Omega$, $\Theta$.*</summary>

- $T(n) = O(f(n))$: $\exists c, n_0 > 0$: $T(n) \le c f(n)$ для $n \ge n_0$.
- $T(n) = \Omega(f(n))$: $T(n) \ge c f(n)$ для $n \ge n_0$.
- $T(n) = \Theta(f(n))$: одновременно $O$ и $\Omega$.

**EN:** T(n) = O(f(n)) if there exist positive constants c and n0 such that T(n) ≤ cf(n) for all n ≥ n0; T(n) = Ω(f(n)) if T(n) ≥ cf(n) for all n ≥ n0; and T(n) = Θ(f(n)) if T(n) = O(f(n)) and T(n) = Ω(f(n)).

</details>
