# Лекция 03: What is parallel computing

Слайды: lecture-slides.pdf, стр. 32–56

## Serial vs parallel computing
- **Serial computing**: задача разбивается на последовательность инструкций, они выполняются по одной на одном процессоре — единый sequential instruction stream / sequential semantics. Цепочка зависимостей A → B → C → D …
  - EN: *Serial computing: problem is broken into a series of instructions; instructions are executed one-by-one on a single processor - the program has a single sequential instruction stream / sequential semantics.*
- Ключевой вопрос: **фиксирован ли порядок выполнения инструкций, или его можно изменить с тем же результатом?**
  - EN: *One of the key questions: Is the order of execution of these instructions fixed? OR Can the order be changed so that end result is the same?*
- **Parallel computing** — одновременное использование нескольких вычислительных ресурсов для решения задачи:
  - EN: *Parallel computing: simultaneous use of multiple compute resources to solve a computational problem.*
  - задача разбивается на дискретные части, решаемые concurrently;
    - EN: *A problem is broken into discrete parts that can be solved concurrently.*
  - каждая часть — последовательность инструкций;
    - EN: *Each part is further broken down to a series of instructions.*
  - инструкции разных частей выполняются одновременно на разных процессорах;
    - EN: *Instructions from each part execute simultaneously on different processors.*
  - нужен общий механизм control/coordination.
    - EN: *An overall control/coordination mechanism is employed.*
  - Ресурсы: компьютер с несколькими cores/CPU и/или несколько компьютеров, соединённых сетью.
    - EN: *Computer with multiple cores/CPUs and/or a number of such computers connected by a network.*

## Условия для распараллеливания
- Задачу можно разбить на дискретные куски работы, решаемые одновременно; в каждый момент можно выполнять несколько инструкций.
  - EN: *The computational problem should be able to: be broken apart into discrete pieces of work that can be solved simultaneously; execute multiple program instructions at any moment in time.*
- Цель: решить задачу **быстрее**, чем на одном ресурсе.
  - EN: *The objective of the parallelisation: with the help of multiple computing resources to solve the problem in less time compared with a single compute resource.*
- Легко ли? Иногда да; обычно — совсем нет. Автоматизация распараллеливания бывает простой в одних случаях и крайне сложной в других; универсальной стратегии автоматического распараллеливания создать крайне трудно.
  - EN: *Is parallelisation an easy task? Sometimes. But usually, not at all. Extremely difficult to develop a universal parallel automatisation strategy.*
- Ключевой фактор — **granularity** параллельных секций.
  - EN: *One of the key factors in parallelisation and its automation is: granularity of parallel sections in the program.*

## Granularity
**Определение**: размер распараллеливаемых (независимых) частей программы между точками синхронизации (synchronization points).

EN: *Granularity - size of parallelisable (independent) parts of the program between synchronization points.*

| | Fine-grain | Coarse-grain | Embarrassingly parallel |
|---|---|---|---|
| Работа между comm/sync | мало | много | почти нет comm |
| Computation/communication ratio | низкое | высокое | — (самая грубая) |
| Load balancing | легче | труднее | — |
| Автоматизация | легче | труднее | — |
| Пример | ILP | loop iteration, task | Monte Carlo, обработка огромного набора изображений (по процессу/узлу) |

EN: *Fine-grain parallelism: relatively small amounts of computational work are done between communication/synchronisation events; low computation to communication ratio; often easier to load-balance; easier to automate. Example: ILP.*

EN: *Coarse-grain parallelism: relatively large amounts of computational work are done between communication/synchronization events; high computation to communication ratio; harder to load balance efficiently; more difficult to automate.*

EN: *Embarrassingly parallel: coarsest granularity one can imagine. Example: Monte-Carlo method; processing a huge set of images in parallel.*

- Coarse-grain даёт больше возможностей выиграть на компромиссе «доступный параллелизм vs overhead».
  - EN: *More possibilities to gain from the trade-off between available parallelism and overhead.*
- Шкала от мелкой к крупной: instruction → SIMD → loop iteration → task.

## Levels of parallelism
- **Bit-level** (16-bit add на 8-bit CPU) → **ILP** → **SIMD/DLP** → **loop-level** (`for i: x(i)=x(i)+y(i)`) → **thread/task-level** (multi-core CPUs) → **distributed**.
  - EN: *Levels of Parallelism: Bit-level Parallelism (16-bit add on 8-bit CPU), Instruction Level Parallelism, SIMD/DLP, Loop level Parallelism, Thread level Parallelism (Multi-core CPUs), distributed.*

## Instruction Level Parallelism (ILP)
- ILP — параллелизм с **наименьшей granularity**; мера того, сколько инструкций программы можно выполнить одновременно.
  - EN: *ILP - parallelism with smallest granularity - measure of how many of the instructions in a computer program can be executed simultaneously.*
- Parallel instructions — набор инструкций, не зависящих друг от друга при выполнении.
  - EN: *Parallel instructions are a set of instructions that do not depend on each other when executed.*
- Пример: `e=a+b; f=c+d; g=e*f` — e и f параллельно, затем g ⇒ **2 единицы времени** (вместо 3).
- ILP — задача для:
  - EN: *ILP - challenge for compilers and processor designers.*
  - **CPU**: pipelining, register renaming, out-of-order execution, speculative execution, branch prediction;
  - **Compiler**: reordering, loop unrolling, vectorisation.

### Instruction pipelining
- Аналогия — конвейер сборки автомобилей (car assembly lines).
  - EN: *Instruction pipelining (similar to car assembly lines) - performing different sub-operations with moving objects in manufacturing pipeline.*
- Классический 5-stage RISC pipeline: **IF** (Instruction Fetch), **ID** (Instruction Decode), **EX** (Execute), **MEM** (Memory access), **WB** (Register write back).
  - EN: *Basic five-stage pipeline in a RISC machine: IF = Instruction Fetch, ID = Instruction Decode, EX = Execute, MEM = Memory access, WB = Register write back.*
- В 4-м такте самая ранняя инструкция в MEM, а самая поздняя ещё не вошла в pipeline.
  - EN: *In the fourth clock cycle, the earliest instruction is in MEM stage, and the latest instruction has not yet entered the pipeline.*

### Pipeline hazards — почему инструкция должна ждать
| Hazard | Проблема | Вопрос | Решение |
|---|---|---|---|
| **Structural** | две инструкции нужен один аппаратный ресурс | «Who gets the machine?» | больше ресурсов |
| **Data** | нужен результат, который ещё не готов | «Where is my data?» | forwarding / stall / OoO |
| **Control** | CPU не знает, какая инструкция следующая | «Where do I go next?» | branch prediction |

EN: *Pipeline hazards: Structural - two instructions need the same hardware resource; Data - one instruction needs a result that is not ready yet; Control - CPU does not yet know which instruction comes next.*

- **Structural**: инструкция A делает MEM, а одновременно нужно IF следующей; если общий единственный порт памяти — конфликт. Решение: раздельные instruction/data caches, несколько execution units, несколько memory ports.
  - EN: *Modern processors often solve structural hazards by adding resources -- separate instruction and data caches, multiple execution units, multiple memory ports, etc.*
- **Data hazard (RAW)**: `I1: R1=R2+R3; I2: R4=R1*R5` — I2 нужен R1 ⇒ процессор вставляет **bubble (stall)**.
  - EN: *This is a RAW -- Read After Write dependency: I1 writes R1, I2 reads R1. The processor inserts a bubble into the pipeline. Nothing useful happens in this slot.*
- **Forwarding / bypassing**: результат передаётся напрямую из EX одной инструкции в EX следующей, минуя регистровый файл ⇒ убирает stall.
  - EN: *Forwarding / bypassing: instead of taking the scenic route through memory and the register file, we send the result directly from one execution unit to the next.*
- **Load-use hazard**: `I1: R1=memory[addr]; I2: R2=R1+R3` — значение появляется только после MEM, поэтому **даже с forwarding нужен 1 stall**. Важен тип инструкции, а не только зависимость.
  - EN: *Load-use hazard: R1 is obtained not during EX -- only after the MEM stage. Even with forwarding, one stall may be needed: the type of instruction matters, not merely dependency!*
- Виды зависимостей:
  - **RAW** (Read After Write) — **true dependency**;
    - EN: *RAW - Read After Write - true dependency.*
  - **WAR** (Write After Read) — false/name dependency;
    - EN: *WAR - Write After Read - false/name dependency.*
  - **WAW** (Write After Write) — false/name dependency.
    - EN: *WAW - Write After Write - false/name dependency.*
  - В простом in-order 5-stage pipeline важен RAW; WAR и WAW важны при out-of-order execution.
    - EN: *In our simple five-stage in-order pipeline, RAW is the important one. WAR and WAW become much more relevant when processors execute instructions out of order.*
- **Control hazard**: после `if (x>0)` неизвестно, что fetch-ить. Варианты: (1) ждать — корректно, но медленно; (2) угадать путь (branch prediction) — если верно, отлично; (3) если неверно — **flush** неверных инструкций и начать заново по правильному пути. Branch prediction — решение control hazard.
  - EN: *Wait: correct but slow. Guess: predict path, keep pipeline busy; if correct then excellent; if wrong: FLUSH! and begin again on the correct path. Branch prediction is therefore not an unrelated fancy CPU feature. It is a solution to the control-hazard problem.*
- Общий принцип: **архитектура процессора во многом о том, как избежать ожидания**; цель — держать execution units занятыми.
  - EN: *The processor architecture is largely about finding ways to avoid waiting. The processor's goal is to keep its execution units busy rather than waiting!*

### Superscalar
- ILP внутри одного CPU; **более одной инструкции за такт**; dispatch нескольких инструкций на несколько избыточных функциональных блоков (ALU, FPU, bit shifter, multiplier) — это execution resources внутри CPU, не отдельные ядра.
  - EN: *Superscalar CPU architecture: implements ILP inside a single CPU; more than one instruction per clock cycle; dispatches multiple instructions to multiple redundant functional units inside the processor. Each separate functional unit is not a separate CPU core but an execution resource inside CPU.*

### Branch prediction
- Избегает stall в ожидании разрешения control dependencies; используется со speculative execution.
  - EN: *Branch prediction: used to avoid stalling for control dependencies to be resolved; used with speculative execution.*
- Виды: static, dynamic, random, one-level, two-level; **Pattern History Table**.
- Ветвление в конце цикла на $10^6$ итераций: taken ~999 999 раз, not taken 1 раз — хорошо предсказуемо.

### Out-of-Order (OoO) execution
- Используется в большинстве high-performance CPU; позволяет избежать задержек из-за недоступности операндов.
  - EN: *Out-of-Order execution: technique used in most high-performance CPUs. The key technique - allow processor to avoid certain class of delays occurring due to operation data unavailability.*
- Шаги: instruction fetch → dispatch в instruction queue (buffer) → ожидание в очереди готовности операндов → issue на функциональный блок → результаты в очередь (**re-order buffer**) → write back в регистры.
  - EN: *Instruction fetch; instruction dispatch to an instruction queue (instruction buffer); the instruction waits in the queue until its input operands are available; instruction is issued to the appropriate functional unit and executed there; the results are queued (re-order buffer); the results are written back to register.*
- Пример: `a=b+c; d=e+f; g=a*d; h=x+y` — critical path длины 2 (a, d → g); одновременно могут выполниться 3 операции (a, d, h).

### Register renaming
- Устраняет ненужную сериализацию из-за повторного использования регистров (false dependencies WAR/WAW); абстрагирует logical registers от physical; позволяет OoO.
  - EN: *Register renaming: technique used to avoid unnecessary serialization of program operations imposed by the reuse of registers by those operations, used to enable out-of-order execution; technique that abstracts logical registers from physical registers.*
- Пример: второй блок `r1=m[2048]; r1=r1+4; m[2056]=r1` переименован на `r2` ⇒ два блока независимы и могут выполняться параллельно.

### Speculative execution
- Выполнение инструкций (или их частей) до того, как известно, нужно ли их выполнять.
  - EN: *Speculative execution allows the execution of complete instructions or parts of instructions before being certain whether this execution should take place.*
- Виды: control flow speculation, value prediction, memory dependence prediction, cache latency prediction.
- **Eager execution** — выполнять все возможные сценарии; **predictive execution** — предсказать наиболее вероятный.
  - EN: *Eager execution: execute both (all) possible scenarios. Predictive execution: predict the most likely scenario!*

## Memory performance
- Часто узкое место (bottleneck) — **memory system, а не скорость процессора**.
  - EN: *Memory system, not processor speed often appears as a bottleneck.*
- **Latency** — время от запроса до доставки данных из памяти.
  - EN: *Latency - time that it takes from request to delivery from the memory.*
- **Bandwidth** — объём данных за единицу времени между процессором и памятью.
  - EN: *Bandwidth - amount of data flow in timestep (between the processor and memory).*
- **Пример (memory latency)**: 1 GHz CPU, 2 multiply-add units ⇒ 4 flop/такт ⇒ peak **4 GFLOPS**; память 100 ns без кэша, блок = 1 слово. Dot product: каждое обращение к памяти — 100 тактов ⇒ ~1 flop на 100 ns ⇒ реально **только 10 MFLOPS**.
  - EN: *Peak performance - 4 Gflops. Suppose we need to perform dot product. Each memory access takes 100 clock cycles: 1 flop per 100 ns. Actual performance? Only 10 Mflops!*

### Отношение q = f/m (мотивация BLAS)
- $f$ — число flops, $m$ — число обращений к памяти, $q = f/m$.
  - EN: *Denote f - flops, m - # memory references. Introduce q = f/m.*
- Время: $f t_f + m t_m = f t_f\left(1 + \frac{1}{q}\frac{t_m}{t_f}\right)$.
- Так как $t_m \gg t_f$, время отражает скорость процессора, только если **q велико**.
  - EN: *In general, $t_m \gg t_f$, therefore total time reflecting processor speed only if q is large.*
- Иерархия памяти (memory hierarchy): registers → cache → RAM → storage → network storage/clouds (данные двигаются вверх до операций и вниз после).
  - EN: *Registers → cache → RAM → storage → network storage, clouds: data movement before operations, data movement after operations.*

### Порядки операций (Gauss elimination и matmul)
| Операция | Тип | $m$ | $f$ | $q$ |
|---|---|---|---|---|
| (1) $y = ax + y$ (**saxpy**) | 1st order, BLAS1, $O(n)$ | $3n+1$ (2n+1 reads, n writes) | $2n$ | $\to 2/3$ |
| (2) $A = A - vw^T$ (**rank-one update**) | 2nd order, BLAS2, $O(n^2)$ | $2n^2+2n$ ($n^2+2n$ reads, $n^2$ writes) | $2n^2$ | $\to 1$ |
| $C = AB + C$ (**matrix multiplication**) | 3rd order, BLAS3, $O(n^3)$ | $4n^2$ | $2n^3$ | $n/2$ |

- Для 1-го и 2-го порядка $q = O(1)$ ⇒ memory-bound. Для 3-го порядка $q \to \infty$ при $n\to\infty$ ⇒ возможна работа почти на peak performance при хорошем scheduling.
  - EN: *1st order operation O(n) flops, 2nd order operation O(n²) flops - but q = O(1) in both cases! Faster results in case of 3rd order operations (O(n³) operations with O(n²) memory references): this operation can give processor work near peak performance, with good algorithm scheduling!*
- Gauss elimination: для каждого k — op (1) деление столбца (saxpy-тип) и op (2) rank-one update.
  - EN: *Gauss elimination method: for each k - key operations (1) of type y=ax+y (saxpy) and (2) rank-one update A = A - vw^T.*

### BLAS implementations
- **BLAS** — стандартная библиотека операций 1-го, 2-го, 3-го порядка (netlib); вендоры дают свои реализации; **ATLAS** — self-optimising code; **OpenBLAS** — x86, x86-64, MIPS, ARM. Пример: LU factorisation через BLAS3.
  - EN: *BLAS - standard library for simple 1st, 2nd and 3rd order operations; processor vendors often supply their own implementation; ATLAS - self-optimising code; OpenBLAS - supporting x86, x86-64, MIPS and ARM processors.*

### Cache — сокрытие memory latency
- Cache — маленькая, но быстрая память между CPU и main memory (DRAM); low latency, high throughput.
  - EN: *Cache - small but fast memory; works as low latency, high throughput storage.*
- **Пример**: cache 32 KB, latency 1 ns; память 100 ns; $C = AB$, A и B — 32×32 (всё влезает в кэш).
  - Чтение 2 матриц (2K слов) ≈ 200 µs.
  - Умножение: $2n^3 = 64$K операций ⇒ 16K тактов (4 op/такт) = 16 µs.
  - Итого 216 µs ⇒ $64\text{K}/216\,\mu s \approx$ **303 MFLOPS** (против 10 MFLOPS без кэша).
    - EN: *Total time (data access + calculations) = 200 µs + 16 µs, close to peak performance 64K/216 or 303 Mflops.*
- Повторный доступ к тем же данным — **temporal locality**. $O(n^2)$ доступов к данным и $O(n^3)$ вычислений — отличная асимптотика для кэша.
  - EN: *Access to same data corresponds to temporal locality. In given example O(n²) data accesses and O(n³) computations. Such asymptotic difference very good in case of cache.*
- **Data reuse критически важен**. Cache снижает реальную latency, только если есть достаточно переиспользования.
  - EN: *Data reusage is of critical importance for performance! Cache - helps to decrease real memory latency only if enough reuse of data is present.*
- **Cache hit ratio** — доля данных, обслуженных из кэша без обращения к main memory; часто главный фактор производительности.
  - EN: *Part of data served by cache without main memory access - cache hit ratio. Often: hit ratio a major factor to performance.*

## Processing-in-Memory (in-class exercise 3)
- Тема: memory–CPU bottleneck; одно из решений — **PIM** (подробнее в лекции 4).
  - EN: *We were talking about memory-CPU bottleneck. One of the possible solutions is: PIM (Processing-in-Memory Architecture).*
