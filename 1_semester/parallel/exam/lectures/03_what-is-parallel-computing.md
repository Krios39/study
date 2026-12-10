# Лекция 03: Что такое параллельные вычисления (What is parallel computing)

Слайды: lecture-slides.pdf, стр. 32–56

## Последовательные и параллельные вычисления (serial vs parallel computing)
- **Последовательные вычисления** (serial computing): задача разбивается на последовательность инструкций, и они выполняются по одной на одном процессоре — у программы один последовательный поток инструкций (sequential instruction stream), последовательная семантика (sequential semantics). Цепочка зависимостей A → B → C → D …
  - EN: *Serial computing: problem is broken into a series of instructions; instructions are executed one-by-one on a single processor - the program has a single sequential instruction stream / sequential semantics.*
- Ключевой вопрос: **жёстко ли задан порядок выполнения инструкций, или его можно изменить, получив тот же результат?**
  - EN: *One of the key questions: Is the order of execution of these instructions fixed? OR Can the order be changed so that end result is the same?*
- **Параллельные вычисления** (parallel computing) — одновременное использование нескольких вычислительных ресурсов для решения задачи:
  - EN: *Parallel computing: simultaneous use of multiple compute resources to solve a computational problem.*
  - задача разбивается на отдельные части, которые можно решать одновременно (concurrently);
    - EN: *A problem is broken into discrete parts that can be solved concurrently.*
  - каждая часть — это последовательность инструкций;
    - EN: *Each part is further broken down to a series of instructions.*
  - инструкции разных частей выполняются одновременно на разных процессорах;
    - EN: *Instructions from each part execute simultaneously on different processors.*
  - нужен общий механизм управления и согласования (control/coordination).
    - EN: *An overall control/coordination mechanism is employed.*
  - Ресурсы: компьютер с несколькими ядрами или процессорами (cores/CPU) и/или несколько компьютеров, соединённых сетью.
    - EN: *Computer with multiple cores/CPUs and/or a number of such computers connected by a network.*

## Условия для распараллеливания
- Задачу можно разбить на отдельные куски работы, решаемые одновременно; в каждый момент можно выполнять несколько инструкций.
  - EN: *The computational problem should be able to: be broken apart into discrete pieces of work that can be solved simultaneously; execute multiple program instructions at any moment in time.*
- Цель: решить задачу **быстрее**, чем на одном ресурсе.
  - EN: *The objective of the parallelisation: with the help of multiple computing resources to solve the problem in less time compared with a single compute resource.*
- Легко ли это? Иногда да; обычно — совсем нет. Автоматическое распараллеливание в одних случаях простое, а в других крайне сложное; создать универсальную стратегию автоматического распараллеливания крайне трудно.
  - EN: *Is parallelisation an easy task? Sometimes. But usually, not at all. Extremely difficult to develop a universal parallel automatisation strategy.*
- Ключевой фактор — **зернистость** (granularity) параллельных участков.
  - EN: *One of the key factors in parallelisation and its automation is: granularity of parallel sections in the program.*

## Зернистость (granularity)
**Определение**: размер распараллеливаемых (независимых) частей программы между точками синхронизации (synchronization points).

EN: *Granularity - size of parallelisable (independent) parts of the program between synchronization points.*

| | Мелкозернистый (fine-grain) | Крупнозернистый (coarse-grain) | Тривиально параллельный (embarrassingly parallel) |
|---|---|---|---|
| Работа между обменами и синхронизациями | мало | много | обмена почти нет |
| Отношение вычислений к обмену (computation/communication ratio) | низкое | высокое | — (самая крупная зернистость) |
| Балансировка нагрузки (load balancing) | легче | труднее | — |
| Автоматизация | легче | труднее | — |
| Пример | ILP | итерация цикла, задача | Monte Carlo, обработка огромного набора изображений (по процессу или узлу) |

EN: *Fine-grain parallelism: relatively small amounts of computational work are done between communication/synchronisation events; low computation to communication ratio; often easier to load-balance; easier to automate. Example: ILP.*

EN: *Coarse-grain parallelism: relatively large amounts of computational work are done between communication/synchronization events; high computation to communication ratio; harder to load balance efficiently; more difficult to automate.*

EN: *Embarrassingly parallel: coarsest granularity one can imagine. Example: Monte-Carlo method; processing a huge set of images in parallel.*

- Крупная зернистость даёт больше возможностей выиграть на компромиссе между доступным параллелизмом и накладными расходами (overhead).
  - EN: *More possibilities to gain from the trade-off between available parallelism and overhead.*
- Шкала от мелкой к крупной: инструкция → SIMD → итерация цикла → задача.

## Уровни параллелизма (levels of parallelism)
- **Уровень битов** (bit-level: 16-битное сложение на 8-битном CPU) → **ILP** → **SIMD/DLP** → **уровень циклов** (loop-level: `for i: x(i)=x(i)+y(i)`) → **уровень потоков и задач** (thread/task-level: многоядерные CPU) → **распределённый уровень** (distributed).
  - EN: *Levels of Parallelism: Bit-level Parallelism (16-bit add on 8-bit CPU), Instruction Level Parallelism, SIMD/DLP, Loop level Parallelism, Thread level Parallelism (Multi-core CPUs), distributed.*

## Параллелизм на уровне инструкций (Instruction Level Parallelism, ILP)
- ILP — параллелизм с **самой мелкой зернистостью**; мера того, сколько инструкций программы можно выполнить одновременно.
  - EN: *ILP - parallelism with smallest granularity - measure of how many of the instructions in a computer program can be executed simultaneously.*
- Параллельные инструкции (parallel instructions) — набор инструкций, которые при выполнении не зависят друг от друга.
  - EN: *Parallel instructions are a set of instructions that do not depend on each other when executed.*
- Пример: `e=a+b; f=c+d; g=e*f` — e и f считаются параллельно, затем g ⇒ **2 единицы времени** (вместо 3).
- ILP — задача для:
  - EN: *ILP - challenge for compilers and processor designers.*
  - **CPU**: конвейер (pipelining), переименование регистров (register renaming), внеочередное выполнение (out-of-order execution), спекулятивное выполнение (speculative execution), предсказание ветвлений (branch prediction);
  - **компилятора** (compiler): перестановка инструкций (reordering), развёртка циклов (loop unrolling), векторизация (vectorisation).

### Конвейер инструкций (instruction pipelining)
- Аналогия — сборочный конвейер автомобилей (car assembly lines).
  - EN: *Instruction pipelining (similar to car assembly lines) - performing different sub-operations with moving objects in manufacturing pipeline.*
- Классический 5-стадийный конвейер RISC: **IF** (выборка инструкции, Instruction Fetch), **ID** (декодирование, Instruction Decode), **EX** (выполнение, Execute), **MEM** (обращение к памяти, Memory access), **WB** (запись результата в регистр, Register write back).
  - EN: *Basic five-stage pipeline in a RISC machine: IF = Instruction Fetch, ID = Instruction Decode, EX = Execute, MEM = Memory access, WB = Register write back.*
- На 4-м такте самая ранняя инструкция находится в стадии MEM, а самая поздняя ещё не вошла в конвейер.
  - EN: *In the fourth clock cycle, the earliest instruction is in MEM stage, and the latest instruction has not yet entered the pipeline.*

### Конфликты конвейера (pipeline hazards) — почему инструкции приходится ждать
| Конфликт (hazard) | Проблема | Вопрос | Решение |
|---|---|---|---|
| **Структурный** (structural) | двум инструкциям нужен один и тот же аппаратный ресурс | «Who gets the machine?» | больше ресурсов |
| **По данным** (data) | нужен результат, который ещё не готов | «Where is my data?» | пересылка (forwarding) / простой (stall) / внеочередное выполнение (OoO) |
| **По управлению** (control) | CPU не знает, какая инструкция следующая | «Where do I go next?» | предсказание ветвлений |

EN: *Pipeline hazards: Structural - two instructions need the same hardware resource; Data - one instruction needs a result that is not ready yet; Control - CPU does not yet know which instruction comes next.*

- **Структурный конфликт**: инструкция A выполняет стадию MEM, а одновременно нужна выборка (IF) следующей инструкции; если порт памяти один на всех — конфликт. Решение: раздельные кэши инструкций и данных, несколько исполнительных блоков, несколько портов памяти.
  - EN: *Modern processors often solve structural hazards by adding resources -- separate instruction and data caches, multiple execution units, multiple memory ports, etc.*
- **Конфликт по данным (RAW)**: `I1: R1=R2+R3; I2: R4=R1*R5` — I2 нужен R1 ⇒ процессор вставляет **пузырь** (bubble), то есть простой (stall).
  - EN: *This is a RAW -- Read After Write dependency: I1 writes R1, I2 reads R1. The processor inserts a bubble into the pipeline. Nothing useful happens in this slot.*
- **Пересылка, или обход** (forwarding / bypassing): результат передаётся напрямую со стадии EX одной инструкции на стадию EX следующей, минуя регистровый файл ⇒ простой исчезает.
  - EN: *Forwarding / bypassing: instead of taking the scenic route through memory and the register file, we send the result directly from one execution unit to the next.*
- **Конфликт «загрузка — использование»** (load-use hazard): `I1: R1=memory[addr]; I2: R2=R1+R3` — значение появляется только после стадии MEM, поэтому **даже с пересылкой нужен 1 такт простоя**. Важен тип инструкции, а не только сама зависимость.
  - EN: *Load-use hazard: R1 is obtained not during EX -- only after the MEM stage. Even with forwarding, one stall may be needed: the type of instruction matters, not merely dependency!*
- Виды зависимостей:
  - **RAW** (чтение после записи, Read After Write) — **истинная зависимость** (true dependency);
    - EN: *RAW - Read After Write - true dependency.*
  - **WAR** (запись после чтения, Write After Read) — ложная зависимость, или зависимость по имени (false/name dependency);
    - EN: *WAR - Write After Read - false/name dependency.*
  - **WAW** (запись после записи, Write After Write) — ложная зависимость по имени.
    - EN: *WAW - Write After Write - false/name dependency.*
  - В простом 5-стадийном конвейере с выполнением по порядку (in-order) важна RAW; WAR и WAW становятся важны при внеочередном выполнении.
    - EN: *In our simple five-stage in-order pipeline, RAW is the important one. WAR and WAW become much more relevant when processors execute instructions out of order.*
- **Конфликт по управлению**: после `if (x>0)` неизвестно, какую инструкцию выбирать дальше. Варианты: (1) ждать — корректно, но медленно; (2) угадать путь (предсказание ветвлений) — если угадали, отлично; (3) если не угадали — **сбросить** (flush) ошибочно выбранные инструкции и начать заново по правильному пути. Предсказание ветвлений — это решение проблемы конфликта по управлению.
  - EN: *Wait: correct but slow. Guess: predict path, keep pipeline busy; if correct then excellent; if wrong: FLUSH! and begin again on the correct path. Branch prediction is therefore not an unrelated fancy CPU feature. It is a solution to the control-hazard problem.*
- Общий принцип: **архитектура процессора во многом сводится к тому, как избежать ожидания**; цель — держать исполнительные блоки занятыми.
  - EN: *The processor architecture is largely about finding ways to avoid waiting. The processor's goal is to keep its execution units busy rather than waiting!*

### Суперскалярность (superscalar)
- ILP внутри одного CPU; **больше одной инструкции за такт**; несколько инструкций одновременно направляются (dispatch) на несколько дублирующих функциональных блоков (ALU, FPU, блок сдвига (bit shifter), умножитель (multiplier)) — это исполнительные ресурсы (execution resources) внутри CPU, а не отдельные ядра.
  - EN: *Superscalar CPU architecture: implements ILP inside a single CPU; more than one instruction per clock cycle; dispatches multiple instructions to multiple redundant functional units inside the processor. Each separate functional unit is not a separate CPU core but an execution resource inside CPU.*

### Предсказание ветвлений (branch prediction)
- Позволяет не простаивать в ожидании разрешения зависимостей по управлению (control dependencies); используется вместе со спекулятивным выполнением.
  - EN: *Branch prediction: used to avoid stalling for control dependencies to be resolved; used with speculative execution.*
- Виды: статическое (static), динамическое (dynamic), случайное (random), одноуровневое (one-level), двухуровневое (two-level); **таблица истории шаблонов** (Pattern History Table).
- Ветвление в конце цикла на $10^6$ итераций: переход выполняется (taken) ~999 999 раз и не выполняется (not taken) 1 раз — хорошо предсказуемо.

### Внеочередное выполнение (Out-of-Order, OoO execution)
- Используется в большинстве высокопроизводительных CPU; позволяет избежать задержек из-за того, что операнды ещё не готовы.
  - EN: *Out-of-Order execution: technique used in most high-performance CPUs. The key technique - allow processor to avoid certain class of delays occurring due to operation data unavailability.*
- Шаги: выборка инструкции → отправка в очередь инструкций (instruction queue, буфер) → ожидание в очереди, пока не будут готовы операнды → выдача (issue) на функциональный блок → результаты ставятся в очередь (**буфер переупорядочивания**, re-order buffer) → запись результатов в регистры.
  - EN: *Instruction fetch; instruction dispatch to an instruction queue (instruction buffer); the instruction waits in the queue until its input operands are available; instruction is issued to the appropriate functional unit and executed there; the results are queued (re-order buffer); the results are written back to register.*
- Пример: `a=b+c; d=e+f; g=a*d; h=x+y` — критический путь (critical path) длины 2 (a, d → g); одновременно могут выполниться 3 операции (a, d, h).

### Переименование регистров (register renaming)
- Устраняет лишнюю сериализацию из-за повторного использования регистров (ложные зависимости WAR и WAW); отделяет логические регистры (logical registers) от физических (physical); делает возможным внеочередное выполнение.
  - EN: *Register renaming: technique used to avoid unnecessary serialization of program operations imposed by the reuse of registers by those operations, used to enable out-of-order execution; technique that abstracts logical registers from physical registers.*
- Пример: во втором блоке `r1=m[2048]; r1=r1+4; m[2056]=r1` регистр переименован в `r2` ⇒ два блока становятся независимыми и могут выполняться параллельно.

### Спекулятивное выполнение (speculative execution)
- Выполнение инструкций (или их частей) до того, как стало известно, нужно ли их вообще выполнять.
  - EN: *Speculative execution allows the execution of complete instructions or parts of instructions before being certain whether this execution should take place.*
- Виды: спекуляция по потоку управления (control flow speculation), предсказание значений (value prediction), предсказание зависимостей через память (memory dependence prediction), предсказание задержки кэша (cache latency prediction).
- **Жадное выполнение** (eager execution) — выполнять все возможные сценарии; **предсказывающее выполнение** (predictive execution) — предсказать самый вероятный.
  - EN: *Eager execution: execute both (all) possible scenarios. Predictive execution: predict the most likely scenario!*

## Производительность памяти (memory performance)
- Часто узким местом (bottleneck) оказывается **подсистема памяти, а не скорость процессора**.
  - EN: *Memory system, not processor speed often appears as a bottleneck.*
- **Задержка** (latency) — время от запроса до получения данных из памяти.
  - EN: *Latency - time that it takes from request to delivery from the memory.*
- **Пропускная способность** (bandwidth) — объём данных, передаваемых между процессором и памятью за единицу времени.
  - EN: *Bandwidth - amount of data flow in timestep (between the processor and memory).*
- **Пример (задержка памяти)**: CPU 1 GHz, 2 блока умножения-сложения (multiply-add) ⇒ 4 flop за такт ⇒ пиковая производительность **4 GFLOPS**; память 100 ns без кэша, блок = 1 слово. Скалярное произведение (dot product): каждое обращение к памяти — 100 тактов ⇒ ~1 flop за 100 ns ⇒ на деле **всего 10 MFLOPS**.
  - EN: *Peak performance - 4 Gflops. Suppose we need to perform dot product. Each memory access takes 100 clock cycles: 1 flop per 100 ns. Actual performance? Only 10 Mflops!*

### Отношение q = f/m (мотивация BLAS)
- $f$ — число операций с плавающей точкой (flops), $m$ — число обращений к памяти, $q = f/m$.
  - EN: *Denote f - flops, m - # memory references. Introduce q = f/m.*
- Время: $f t_f + m t_m = f t_f\left(1 + \frac{1}{q}\frac{t_m}{t_f}\right)$.
- Поскольку $t_m \gg t_f$, время определяется скоростью процессора, только если **q велико**.
  - EN: *In general, $t_m \gg t_f$, therefore total time reflecting processor speed only if q is large.*
- Иерархия памяти (memory hierarchy): регистры → кэш → оперативная память (RAM) → накопители → сетевые хранилища и облака (данные поднимаются вверх перед операциями и опускаются вниз после них).
  - EN: *Registers → cache → RAM → storage → network storage, clouds: data movement before operations, data movement after operations.*

### Порядки операций (метод Гаусса и умножение матриц)
| Операция | Тип | $m$ | $f$ | $q$ |
|---|---|---|---|---|
| (1) $y = ax + y$ (**saxpy**) | 1-го порядка, BLAS1, $O(n)$ | $3n+1$ (2n+1 чтений, n записей) | $2n$ | $\to 2/3$ |
| (2) $A = A - vw^T$ (**обновление ранга 1**, rank-one update) | 2-го порядка, BLAS2, $O(n^2)$ | $2n^2+2n$ ($n^2+2n$ чтений, $n^2$ записей) | $2n^2$ | $\to 1$ |
| $C = AB + C$ (**умножение матриц**, matrix multiplication) | 3-го порядка, BLAS3, $O(n^3)$ | $4n^2$ | $2n^3$ | $n/2$ |

- Для операций 1-го и 2-го порядка $q = O(1)$ ⇒ они ограничены памятью (memory-bound). Для 3-го порядка $q \to \infty$ при $n\to\infty$ ⇒ при хорошем планировании (scheduling) возможна работа почти на пиковой производительности (peak performance).
  - EN: *1st order operation O(n) flops, 2nd order operation O(n²) flops - but q = O(1) in both cases! Faster results in case of 3rd order operations (O(n³) operations with O(n²) memory references): this operation can give processor work near peak performance, with good algorithm scheduling!*
- Метод Гаусса (Gauss elimination): для каждого k — операция (1) деление столбца (типа saxpy) и операция (2) обновление ранга 1.
  - EN: *Gauss elimination method: for each k - key operations (1) of type y=ax+y (saxpy) and (2) rank-one update A = A - vw^T.*

### Реализации BLAS (BLAS implementations)
- **BLAS** — стандартная библиотека операций 1-го, 2-го и 3-го порядка (netlib); производители процессоров дают свои реализации; **ATLAS** — самонастраивающийся код (self-optimising code); **OpenBLAS** — для x86, x86-64, MIPS, ARM. Пример: LU-разложение (LU factorisation) через BLAS3.
  - EN: *BLAS - standard library for simple 1st, 2nd and 3rd order operations; processor vendors often supply their own implementation; ATLAS - self-optimising code; OpenBLAS - supporting x86, x86-64, MIPS and ARM processors.*

### Кэш (cache) — сокрытие задержки памяти
- Кэш — маленькая, но быстрая память между CPU и основной памятью (main memory, DRAM); малая задержка, высокая пропускная способность.
  - EN: *Cache - small but fast memory; works as low latency, high throughput storage.*
- **Пример**: кэш 32 KB, задержка 1 ns; память 100 ns; $C = AB$, A и B — 32×32 (всё помещается в кэш).
  - Чтение 2 матриц (2K слов) ≈ 200 µs.
  - Умножение: $2n^3 = 64$K операций ⇒ 16K тактов (4 операции за такт) = 16 µs.
  - Итого 216 µs ⇒ $64\text{K}/216\,\mu s \approx$ **303 MFLOPS** (против 10 MFLOPS без кэша).
    - EN: *Total time (data access + calculations) = 200 µs + 16 µs, close to peak performance 64K/216 or 303 Mflops.*
- Повторный доступ к тем же данным — **временная локальность** (temporal locality). $O(n^2)$ обращений к данным и $O(n^3)$ вычислений — отличное асимптотическое соотношение для кэша.
  - EN: *Access to same data corresponds to temporal locality. In given example O(n²) data accesses and O(n³) computations. Such asymptotic difference very good in case of cache.*
- **Повторное использование данных (data reuse) критически важно**. Кэш снижает реальную задержку памяти, только если данные используются повторно достаточно часто.
  - EN: *Data reusage is of critical importance for performance! Cache - helps to decrease real memory latency only if enough reuse of data is present.*
- **Доля попаданий в кэш** (cache hit ratio) — доля данных, полученных из кэша без обращения к основной памяти; часто главный фактор производительности.
  - EN: *Part of data served by cache without main memory access - cache hit ratio. Often: hit ratio a major factor to performance.*

## Обработка в памяти (Processing-in-Memory), упражнение на занятии 3 (in-class exercise 3)
- Тема: узкое место между памятью и CPU (memory–CPU bottleneck); одно из решений — **PIM** (подробнее в лекции 4).
  - EN: *We were talking about memory-CPU bottleneck. One of the possible solutions is: PIM (Processing-in-Memory Architecture).*
