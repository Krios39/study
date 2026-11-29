# Карточки — Лекция 03: What is parallel computing

<details>
<summary><b>Q:</b> Дайте определение parallel computing и его составляющих. / *Define parallel computing and its components.*</summary>

Одновременное использование нескольких вычислительных ресурсов для решения задачи:
- задача разбивается на дискретные части, решаемые concurrently;
- каждая часть — серия инструкций;
- инструкции разных частей выполняются одновременно на разных процессорах;
- используется общий механизм control/coordination.

**EN:** Parallel computing is the simultaneous use of multiple compute resources to solve a computational problem: a problem is broken into discrete parts that can be solved concurrently, each part is further broken down to a series of instructions, instructions from each part execute simultaneously on different processors, and an overall control/coordination mechanism is employed.

</details>

<details>
<summary><b>Q:</b> Что такое granularity? / *What is granularity?*</summary>

Размер распараллеливаемых (независимых) частей программы **между точками синхронизации**.

**EN:** Granularity is the size of parallelisable (independent) parts of the program between synchronization points.

</details>

<details>
<summary><b>Q:</b> Сравните fine-grain и coarse-grain parallelism. / *Compare fine-grain and coarse-grain parallelism.*</summary>

- **Fine-grain**: мало работы между comm/sync, низкое computation/communication ratio, легче load-balance, легче автоматизировать (пример: ILP).
- **Coarse-grain**: много работы между comm/sync, высокое computation/communication ratio, больше выигрыша в trade-off параллелизм/overhead, труднее load-balance и автоматизировать.

**EN:** Fine-grain: relatively small amounts of computational work are done between communication/synchronisation events, low computation to communication ratio, often easier to load-balance and easier to automate (example: ILP). Coarse-grain: relatively large amounts of work between these events, high computation to communication ratio, more possibilities to gain from the trade-off between available parallelism and overhead, but harder to load balance efficiently and more difficult to automate.

</details>

<details>
<summary><b>Q:</b> Что такое embarrassingly parallel? Примеры. / *What is embarrassingly parallel? Examples.*</summary>

Самая грубая granularity: части практически независимы, коммуникация почти отсутствует. Примеры: Monte Carlo method, обработка огромного набора изображений (по процессу/узлу).

**EN:** Embarrassingly parallel is the coarsest granularity one can imagine. Examples: the Monte-Carlo method, or processing a huge set of images in parallel, one image per process/node.

</details>

<details>
<summary><b>Q:</b> Перечислите уровни параллелизма от мелкого к крупному. / *List the levels of parallelism from fine to coarse.*</summary>

Bit-level → instruction-level (ILP) → SIMD/data-level → loop-level → thread/task-level (multi-core) → distributed.

**EN:** Bit-level parallelism (16-bit add on 8-bit CPU), instruction level parallelism, SIMD/DLP, loop level parallelism, thread level parallelism (multi-core CPUs), and distributed.

</details>

<details>
<summary><b>Q:</b> Что такое ILP? Сколько тактов нужно для <code>e=a+b; f=c+d; g=e*f</code>? / *What is ILP? How many units of time for this example?*</summary>

ILP — мера того, сколько инструкций программы можно выполнить одновременно (параллелизм наименьшей granularity). e и f независимы и идут параллельно, g ждёт их ⇒ **2 единицы времени**.

**EN:** ILP is parallelism with the smallest granularity - a measure of how many of the instructions in a computer program can be executed simultaneously. Here e and f are parallel instructions that do not depend on each other, and g needs both, so it takes 2 units of time.

</details>

<details>
<summary><b>Q:</b> Какими средствами CPU и compiler извлекают ILP? / *How do the CPU and the compiler exploit ILP?*</summary>

- CPU: pipelining, register renaming, out-of-order execution, speculative execution, branch prediction (+ superscalar).
- Compiler: instruction reordering, loop unrolling, vectorisation.

**EN:** ILP is a challenge for compilers and processor designers. CPU: pipelining, register renaming, out-of-order execution, speculative execution, branch prediction. Compiler: reorder, loop unrolling, vectorisation.

</details>

<details>
<summary><b>Q:</b> Назовите стадии классического 5-stage RISC pipeline. / *Name the stages of the basic five-stage RISC pipeline.*</summary>

IF (Instruction Fetch), ID (Instruction Decode), EX (Execute), MEM (Memory access), WB (register Write Back).

**EN:** Basic five-stage pipeline in a RISC machine: IF = Instruction Fetch, ID = Instruction Decode, EX = Execute, MEM = Memory access, WB = Register write back.

</details>

<details>
<summary><b>Q:</b> Три вида pipeline hazards и типичные решения? / *What are the three pipeline hazards and their typical solutions?*</summary>

- **Structural** — один аппаратный ресурс нужен двум инструкциям → больше ресурсов (раздельные I/D caches, порты, units).
- **Data** — нужный результат ещё не готов → forwarding, stall, OoO.
- **Control** — неизвестна следующая инструкция → branch prediction (+ speculation, flush при ошибке).

**EN:** Structural: two instructions need the same hardware resource - more resources. Data: one instruction needs a result that is not ready yet - forwarding / stall / OoO. Control: CPU does not yet know which instruction comes next - branch prediction.

</details>

<details>
<summary><b>Q:</b> Что такое forwarding (bypassing)? / *What is forwarding (bypassing)?*</summary>

Передача результата прямо из execution stage одной инструкции на вход EX следующей, минуя память/регистровый файл; убирает stall при RAW-зависимости.

**EN:** Instead of taking the scenic route through memory and the register file, we send the result directly from one execution unit to the next, which removes the stall of a RAW dependency.

</details>

<details>
<summary><b>Q:</b> Что такое load-use hazard и почему forwarding его не устраняет полностью? / *What is the load-use hazard and why does forwarding not fully remove it?*</summary>

`R1=memory[addr]; R2=R1+R3` — загруженное значение доступно только после стадии MEM, а не после EX, поэтому даже с forwarding нужен **1 stall**. Важен тип инструкции, а не только факт зависимости.

**EN:** The load obtains R1 not during EX - only after the MEM stage. Even with forwarding, one stall may be needed: the type of instruction matters, not merely dependency.

</details>

<details>
<summary><b>Q:</b> RAW, WAR, WAW — что это и какие из них «true» dependency? / *RAW, WAR, WAW: what are they and which is a true dependency?*</summary>

- RAW (Read After Write) — **true dependency**.
- WAR (Write After Read) и WAW (Write After Write) — **false/name dependencies**, важны при out-of-order execution; устраняются register renaming.

**EN:** RAW - Read After Write - is the true dependency; WAR - Write After Read - and WAW - Write After Write - are false/name dependencies. In a simple five-stage in-order pipeline RAW is the important one; WAR and WAW become much more relevant when processors execute instructions out of order.

</details>

<details>
<summary><b>Q:</b> Что происходит при неверном branch prediction? / *What happens on a wrong branch prediction?*</summary>

Неверно загруженные инструкции (IF/ID/EX) **сбрасываются (flush)**, и выполнение начинается заново по правильному пути — теряются такты.

**EN:** If the guess is wrong, the wrong instructions are flushed and the pipeline begins again on the correct path. Branch prediction is a solution to the control-hazard problem.

</details>

<details>
<summary><b>Q:</b> Что такое superscalar architecture? / *What is a superscalar CPU architecture?*</summary>

ILP внутри одного CPU: выполнение **более одной инструкции за такт** через dispatch на несколько избыточных функциональных блоков (ALU, FPU, shifter, multiplier). Это не отдельные ядра, а ресурсы внутри CPU.

**EN:** A superscalar CPU implements ILP inside a single CPU: more than one instruction per clock cycle, by dispatching multiple instructions to multiple redundant functional units inside the processor. Each functional unit is not a separate CPU core but an execution resource inside the CPU, like an arithmetic logic unit, floating point unit, bit shifter or multiplier.

</details>

<details>
<summary><b>Q:</b> Опишите шаги out-of-order execution. / *Describe the steps of out-of-order execution.*</summary>

Fetch → dispatch в instruction queue → ожидание готовности операндов → issue на функциональный блок и выполнение → результаты в re-order buffer → write back в регистры (в исходном порядке).

**EN:** Instruction fetch; instruction dispatch to an instruction queue (instruction buffer); the instruction waits in the queue until its input operands are available; it is issued to the appropriate functional unit and executed there; the results are queued (re-order buffer) and written back to register.

</details>

<details>
<summary><b>Q:</b> Для <code>a=b+c; d=e+f; g=a*d; h=x+y</code>: какова длина critical path и сколько операций могут идти одновременно? / *What is the critical path and how many operations could execute simultaneously?*</summary>

Critical path: a (или d) → g — длина **2**. Одновременно могут выполниться **3** операции: a, d, h.

**EN:** The critical path is a (or d) then g, of length 2. Three operations could execute simultaneously: a, d and h. **[доп.]**

</details>

<details>
<summary><b>Q:</b> Зачем нужен register renaming? / *Why is register renaming needed?*</summary>

Устраняет ненужную сериализацию из-за повторного использования одних и тех же регистров (WAR/WAW), отделяя logical registers от physical; это позволяет out-of-order execution.

**EN:** Register renaming is a technique used to avoid unnecessary serialization of program operations imposed by the reuse of registers by those operations; it abstracts logical registers from physical registers and is used to enable out-of-order execution.

</details>

<details>
<summary><b>Q:</b> Eager execution vs predictive execution? / *Eager execution vs predictive execution?*</summary>

Обе — виды speculative execution. **Eager** — выполнять все возможные ветви; **predictive** — выполнять только наиболее вероятную.

**EN:** Both are speculative execution, which allows the execution of instructions before being certain whether this execution should take place. Eager execution: execute both (all) possible scenarios; predictive execution: predict the most likely scenario.

</details>

<details>
<summary><b>Q:</b> Latency vs bandwidth памяти? / *Memory latency vs bandwidth?*</summary>

- **Latency** — время от запроса до доставки данных.
- **Bandwidth** — объём данных за единицу времени между процессором и памятью.

**EN:** Latency is the time that it takes from request to delivery from the memory; bandwidth is the amount of data flow in timestep between the processor and memory.

</details>

<details>
<summary><b>Q:</b> CPU 1 GHz, 4 flop/такт (peak 4 GFLOPS), память 100 ns без кэша. Какова реальная производительность dot product? / *What is the actual dot product performance in this example?*</summary>

Каждое обращение к памяти — 100 тактов; ≈ 1 flop на 100 ns ⇒ **10 MFLOPS** (в 400 раз ниже пика).

**EN:** Peak performance is 4 Gflops, but each memory access takes 100 clock cycles, giving 1 flop per 100 ns - only 10 Mflops. Memory system, not processor speed, often appears as a bottleneck.

</details>

<details>
<summary><b>Q:</b> Что такое $q = f/m$ и почему это важно? / *What is q = f/m and why is it important?*</summary>

$f$ — flops, $m$ — memory references. Время $= f t_f (1 + \frac{1}{q}\frac{t_m}{t_f})$. Поскольку $t_m \gg t_f$, время определяется скоростью процессора, только если $q$ большое.

**EN:** f is the number of flops and m the number of memory references, q = f/m. In general $t_m \gg t_f$, therefore total time reflects processor speed only if q is large.

</details>

<details>
<summary><b>Q:</b> Чему равны $q$ для saxpy, rank-one update и matrix multiplication? / *What is q for saxpy, rank-one update and matrix multiplication?*</summary>

- saxpy $y=ax+y$: $m=3n+1$, $f=2n$, $q\to 2/3$ (1st order).
- rank-one update $A=A-vw^T$: $m=2n^2+2n$, $f=2n^2$, $q\to 1$ (2nd order).
- $C=AB+C$: $m=4n^2$, $f=2n^3$, $q=n/2$ (3rd order) ⇒ можно приблизиться к peak.

**EN:** Saxpy: q → 2/3 for large n; rank-one update: q → 1 for large n - q = O(1) in both cases. Matrix multiplication: m = 4n², f = 2n³, q = n/2, so this operation can give processor work near peak performance, with good algorithm scheduling.

</details>

<details>
<summary><b>Q:</b> Что такое BLAS и уровни BLAS? Назовите реализации. / *What is BLAS and its levels? Name implementations.*</summary>

Basic Linear Algebra Subroutines — стандарт для операций 1-го (вектор-вектор), 2-го (матрица-вектор) и 3-го (матрица-матрица) порядка. Реализации: reference (netlib), вендорские, **ATLAS** (self-optimising), **OpenBLAS**.

**EN:** BLAS (Basic Linear Algebra Subroutines) is a standard library for simple 1st, 2nd and 3rd order operations, available from netlib; processor vendors often supply their own implementation; ATLAS is self-optimising code; OpenBLAS supports x86, x86-64, MIPS and ARM processors.

</details>

<details>
<summary><b>Q:</b> Пример с кэшем: cache 1 ns, память 100 ns, $C=AB$ для 32×32, 4 op/такт на 1 GHz. Посчитайте производительность. / *Cache example: compute the performance.*</summary>

Загрузка 2K слов: ≈ 200 µs. Вычисления: $2\cdot32^3 = 64$K op = 16K тактов = 16 µs. Итого 216 µs ⇒ $64\text{K}/216\,\mu s \approx$ **303 MFLOPS**.

**EN:** Reading 2 matrices into cache (2K words) takes about 200 µs; multiplying takes 2n³ = 64K operations, performed in 16K cycles. Total time (data access + calculations) = 200 µs + 16 µs, close to peak performance: 64K/216 or 303 Mflops.

</details>

<details>
<summary><b>Q:</b> Когда cache помогает скрыть memory latency? Что такое hit ratio? / *When does cache help hide memory latency? What is the hit ratio?*</summary>

Только при достаточном **data reuse** (temporal locality). Cache hit ratio — доля обращений, обслуженных кэшем без main memory; часто главный фактор производительности.

**EN:** Cache helps to decrease real memory latency only if enough reuse of data is present; access to same data corresponds to temporal locality. The part of data served by cache without main memory access is the cache hit ratio - often a major factor to performance.

</details>

<details>
<summary><b>Q:</b> Почему распараллеливание трудно автоматизировать? / *Why is parallelisation hard to automate?*</summary>

В одних случаях автоматизация простая, в других крайне сложная; универсальную стратегию создать очень трудно. Ключевой фактор — granularity параллельных секций (и зависимости между ними).

**EN:** Parallelisation automation might be easy in some cases but extremely difficult in other setups; it is extremely difficult to develop a universal parallel automatisation strategy. One of the key factors is the granularity of parallel sections in the program.

</details>
