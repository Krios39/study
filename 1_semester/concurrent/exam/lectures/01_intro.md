# Лекция 01: Введение (Introduction)

Слайды: session1.pdf; код: нет

## Терминология

- **Конкурентные вычисления** (concurrent) — общий термин, охватывает параллельные и распределённые вычисления (терминология не на 100% единая). Несколько действий одновременно «в процессе», но **не обязательно в один и тот же момент времени**: этого можно добиться разделением времени (time slices). Выглядит одновременно, но на деле нет. Пример: X на Linux запускает несколько приложений на одноядерном процессоре.
  - EN: *Concurrent: More than one action happening in progress. Must not actually be at the same time, can be achieved e. g. via time slices.*
- **Параллельные вычисления** (parallel) — несколько процессов выполняются **действительно одновременно**. Нужна аппаратная поддержка (многоядерные процессоры, multi-core). При правильном программировании дают ускорение (speedup).
  - EN: *Parallel: Several processes are carried out simultaneously. Requires appropriate hardware support (e. g. multi core processors). If programmed correctly, this can speed up tasks.*

<svg class="bd" viewBox="0 0 600 195" width="600" role="img" aria-label="Конкурентность на одном ядре против параллельности на двух ядрах"><text class="tb" x="10" y="22">Concurrent: 1 ядро, кванты времени</text><text class="ts" x="10" y="55">core 1</text><rect class="box" x="80" y="35" width="60" height="30"/><rect class="box2" x="140" y="35" width="60" height="30"/><rect class="box" x="200" y="35" width="60" height="30"/><rect class="box2" x="260" y="35" width="60" height="30"/><rect class="box" x="320" y="35" width="60" height="30"/><rect class="box2" x="380" y="35" width="60" height="30"/><rect class="box" x="440" y="35" width="60" height="30"/><rect class="box2" x="500" y="35" width="60" height="30"/><text class="t tc" x="110" y="55">A</text><text class="t tc" x="170" y="55">B</text><text class="t tc" x="230" y="55">A</text><text class="t tc" x="290" y="55">B</text><text class="t tc" x="350" y="55">A</text><text class="t tc" x="410" y="55">B</text><text class="t tc" x="470" y="55">A</text><text class="t tc" x="530" y="55">B</text><text class="tb" x="10" y="97">Parallel: 2 ядра, по-настоящему одновременно</text><text class="ts" x="10" y="125">core 1</text><rect class="box" x="80" y="105" width="240" height="30"/><text class="t tc" x="200" y="125">A</text><text class="ts" x="10" y="160">core 2</text><rect class="box2" x="80" y="140" width="240" height="30"/><text class="t tc" x="200" y="160">B</text><text class="ts" x="340" y="160">готово вдвое раньше</text><line class="arr" x1="80" y1="185" x2="590" y2="185"/><text class="ts" x="530" y="178">время</text></svg>

*Рис.: при конкурентности задачи A и B чередуются на одном ядре (кажется, что одновременно), при параллельности реально идут на двух ядрах. Источник: своя схема*
- **Распределённые вычисления** (distributed computing) — несколько компьютеров, которые общаются **сообщениями** (message passing); компьютеры и процессы работают параллельно. В курсе: одна общая задача на нескольких машинах. Веб по схеме «клиент–сервер» (servlets + JavaScript) формально тоже распределённый, но это не фокус курса. Архитектуры: одноранговая (peer-to-peer), клиент–сервер (client-server) и др.
  - EN: *Distributed computing: Uses several computers, which communicate using messages. Computers and processes run in parallel.*
  - EN: *For distributed computing, message passing is the most important technique.*
- Иерархия: конкурентные ⊃ параллельные, распределённые ("You will find different views on this!").
  - EN: *The term concurrent is used as a general term encompassing parallel and distributed computing (as usual, the terminology is not 100% uniform).*

![Вложенность понятий concurrent, parallel, distributed](img/01/concurrent-parallel-distributed.png)

*Рис.: concurrent — самое широкое понятие, внутри него parallel и distributed (взгляд лектора, бывают другие). Источник: слайды session1.pdf, с. 5*
- Распределённые системы менее тесно связаны (less tightly coupled) ⇒ можно собрать больше ресурсов, но программировать сложнее.
  - EN: *Since distributed computing is less tightly coupled, it is possible to make more resources available in distributed computing than in parallel computing. On the other hand, distributed computing requires more work in programming to actually make use of the resources.*
- Параллелизм в реальном мире — "больше того же самого" (стройка, конвейеры), а не разделение труда.
  - EN: *In human societies, specialisation of labour is a key element. This is less common with parallelism, typically there is "more of the same".*

## Законы ускорения

**Закон Амдала** (Amdahl's law) — теоретическое ускорение (speedup) при распараллеливании части кода, p = доля кода, которую можно распараллелить:

EN: *Amdahl's law gives the theoretical speedup possible with parallelizing some part of the code. With p:=fraction of code that can be parallelized.*

- при бесконечном числе процессов: `speedup = 1 / (1 − p)`
  - EN: *This assumes an infinite number of processes, so with p=1 the speedup is infinite.*
- с N процессами: `speedup = 1 / ((1 − p) + p/N)`
- накладные расходы (overheads) не учитываются.
  - EN: *Where N is the number of processes. This does not consider overheads.*
- Ускорение **ограничено последовательной частью** (serial part): `speedup ≤ 1/(1−p)`. Если половина кода последовательна — время сокращается максимум на 50% (ускорение ≤ 2).
  - EN: *The speedup is limited by the non-parallel part: e. g. if half of the code is serial, the execution time can be shortened by 50% maximum.*

Таблица (ускорение):

| N \ p | 0.5 | 0.9 | 0.95 | 0.99 |
|---|---|---|---|---|
| 10 | 1.82 | 5.26 | 6.89 | 9.17 |
| 100 | 1.98 | 9.17 | 16.80 | 50.25 |
| 1 000 | 1.99 | 9.91 | 19.62 | 90.99 |
| 100 000 | 1.99 | 9.99 | 19.99 | 99.90 |

EN: *This means there are bounds beyond which more processes don't help.*

![График закона Амдала](img/01/amdahl.png)

*Рис.: ускорение в зависимости от числа процессоров при разной доле p — каждая кривая упирается в потолок 1/(1−p) (p = 0.95 даёт не больше 20). Источник: https://commons.wikimedia.org/wiki/File:AmdahlsLaw.svg*

- Хорошая новость: последовательная часть часто мала и **уменьшается с ростом задачи** — инициализация и ввод-вывод (I/O) занимают постоянное или линейное время, а сам алгоритм (распараллеливаемая часть) может быть полиномиальным или хуже.
  - EN: *The good news is that often the serial part is small and gets smaller with larger problems.*

**Закон Густафсона (Gustafson's law, Gustafson–Barsis)** — последовательная часть считается константой: `speedup = s + p·N` (s — последовательная доля, p — параллельная).

EN: *Gustafson's law (or Gustafson-Barsis's law) considers sequential part constant.*

- Почти линейный рост. Смысл: не "ту же задачу быстрее", а **больше данных за то же время** ⇒ распараллеливание делает задачи **масштабируемыми** (scalable).
  - EN: *It means not that we can solve a problem with a given dataset in even shorter time, but we can take more data and still solve it in (roughly) the same time. That means parallelization can make problems scaleable.*

<svg class="bd" viewBox="0 0 640 195" width="640" role="img" aria-label="Сравнение законов Амдала и Густафсона"><text class="tb" x="10" y="22">Amdahl: та же задача</text><text class="ts" x="10" y="58">N=1</text><rect class="box2" x="50" y="42" width="40" height="22"/><rect class="box" x="90" y="42" width="160" height="22"/><text class="ts tc" x="70" y="58">s</text><text class="ts tc" x="170" y="58">p</text><text class="ts" x="10" y="100">N=4</text><rect class="box2" x="50" y="72" width="40" height="46"/><text class="ts tc" x="70" y="100">s</text><rect class="box" x="90" y="72" width="40" height="10"/><rect class="box" x="90" y="84" width="40" height="10"/><rect class="box" x="90" y="96" width="40" height="10"/><rect class="box" x="90" y="108" width="40" height="10"/><text class="ts" x="140" y="100">p/4 на каждый</text><text class="tr" x="10" y="145">время меньше, но s не сжимается</text><text class="tb" x="330" y="22">Gustafson: больше данных</text><text class="ts" x="330" y="58">N=1</text><rect class="box2" x="370" y="42" width="40" height="22"/><rect class="box" x="410" y="42" width="160" height="22"/><text class="ts tc" x="390" y="58">s</text><text class="ts tc" x="490" y="58">p</text><text class="ts" x="330" y="100">N=4</text><rect class="box2" x="370" y="72" width="40" height="46"/><text class="ts tc" x="390" y="100">s</text><rect class="box" x="410" y="72" width="160" height="10"/><rect class="box" x="410" y="84" width="160" height="10"/><rect class="box" x="410" y="96" width="160" height="10"/><rect class="box" x="410" y="108" width="160" height="10"/><text class="tr" x="330" y="145">то же время, работы в 4 раза больше</text><rect class="box2" x="10" y="168" width="14" height="14"/><text class="ts" x="30" y="180">s — последовательная часть</text><rect class="box" x="230" y="168" width="14" height="14"/><text class="ts" x="250" y="180">p — параллельная часть (ширина = время)</text></svg>

*Рис.: Амдал держит задачу фиксированной (ускорение упирается в s), Густафсон держит фиксированным время и растит объём данных. Источник: своя схема*

**Ускорение** (speedup):
- ускорение по **задержке** (latency) = time_old / time_new (в 2 раза быстрее ⇒ ускорение 2).
  - EN: *This was speedup in latency, which is simple timeold/timenew. So if the task takes half the time, we have a speedup of 2.*
- ускорение по **пропускной способности** (throughput) — относится к числу инструкций CPU.
  - EN: *There is also speedup in throughput, which refers to CPU instructions.*
- Обычно ограничено числом процессоров, но бывает (редко) **сверхлинейное ускорение** (super-linear speedup).
  - EN: *Speedup is not always restricted to number of processors, there are (rare) cases of super-linear speedup.*

## Таксономия Флинна (Flynn's taxonomy)

EN: *Flynn's taxonomy is a classic taxonomy of (concurrent) computer systems.*

| | Single Data | Multiple Data |
|---|---|---|
| **Single Instruction** | SISD | SIMD |
| **Multiple Instruction** | MISD | MIMD |

![Таксономия Флинна: четыре класса](img/01/flynn-taxonomy.png)

*Рис.: четыре класса Флинна — по строкам число потоков инструкций, по столбцам число потоков данных. Источник: слайды session1.pdf, с. 19*

- **SISD** — один поток инструкций, один поток данных за такт. Старые ПК.
  - EN: *Only one instruction stream is being acted on by the CPU during any one clock cycle. Single Data: Only one data stream is being used as input during any one clock cycle.*
- **SIMD** — все процессорные элементы выполняют **одну и ту же инструкцию** за такт над **разными данными**. Подходит для регулярных задач. GPU, векторные машины (vector machines; суперкомпьютеры 1980-х, Cray X-MP 1982), обработка сигналов (signal processing, часто на FPGA).
  - EN: *All processing units execute the same instruction at any given clock cycle. Multiple Data: Each processing unit can operate on a different data element. Suitable for specific problems with high degree of regularity.*
- **MISD** — несколько потоков инструкций над одним потоком данных. Редко встречается на практике. **Конвейер** (pipelining) можно считать MISD: инструкция разбита на фазы, на каждом такте выполняются разные фазы нескольких команд.
  - EN: *Each processing unit operates on the data independently via separate instruction streams. A single data stream is fed into multiple processing units. Not common in practice.*
  - EN: *Pipelining could be considered a case of this: Instructions are split in phases, and with every clock cycle, different phases from several command are executed.*

![Пятистадийный конвейер инструкций](img/01/pipeline-misd.png)

*Рис.: конвейер из 5 стадий (IF, ID, EX, MEM, WB) — в такт 4 (зелёный столбец) одновременно обрабатываются разные фазы четырёх инструкций. Источник: слайды session1.pdf, с. 24*
- **MIMD** — у каждого процессора свой поток инструкций и свои данные. **Большинство современных компьютеров**: кластеры, грид-системы (grid), многоядерные ПК.
  - EN: *Every processor may be executing a different instruction stream. Every processor may be working with a different data stream. Most modern computers fall into that category.*

## Модели памяти в MIMD

- **Общая память** (shared memory) — все процессоры имеют прямой доступ к общей физической памяти. Типично для многоядерных систем. Обычно это **симметричный мультипроцессор** (SMP, Symmetric Multi-Processor): единое адресное пространство, равный доступ, равная скорость (кроме кэшей — но ими управляют автоматически).
  - EN: *Shared memory: All processors have direct access to common physical memory. Those are normally of the Symmetric Multi-Processor (SMP) type: Single address space, equal access, equal speed.*
  - **UMA** (uniform memory access, однородный доступ к памяти) — одинаковая стоимость доступа ко всей памяти.
    - EN: *In UMA, access is at uniform costs for all memory.*
  - **NUMA** (неоднородный доступ) — стоимость доступа разная (но доступ всё ещё прямой). Стало распространено с AMD Opteron и Intel Nehalem.
    - EN: *In NUMA, access can be at different costs (but is still direct).*

![Архитектура NUMA с двумя процессорами](img/01/numa-nehalem.png)

*Рис.: NUMA — у каждого CPU свой контроллер и свои модули памяти; к памяти соседа CPU ходит через связь QPI, поэтому дороже. Источник: слайды session1.pdf, с. 28 (по https://frankdenneman.nl/2016/07/08/numa-deep-dive-part-2-system-architecture/)*
  - **PRAM** (Parallel Random Access Machine, параллельная машина с произвольным доступом) — "идеальный" компьютер с общей памятью (UMA) в теории.
    - EN: *Parallel Random Access Machine (PRAM) is a name for an "ideal" shared memory computer (a UMA machine) in theoretical work.*
- **Распределённая память** (distributed memory) — процесс "видит" только локальную память; к чужой обращается через обмен данными с другими процессами. Кластеры.
  - EN: *Distributed memory: Processes can only "see" local memory. Other memory is accessed by communicating with other processes.*

<svg class="bd" viewBox="0 0 620 200" width="620" role="img" aria-label="Общая память против распределённой"><text class="tb" x="10" y="22">Общая память (shared)</text><rect class="box3" x="30" y="35" width="240" height="34"/><text class="t tc" x="150" y="57">Memory</text><line class="ln" x1="60" y1="130" x2="60" y2="69"/><line class="ln" x1="150" y1="130" x2="150" y2="69"/><line class="ln" x1="240" y1="130" x2="240" y2="69"/><rect class="box" x="30" y="130" width="60" height="30"/><rect class="box" x="120" y="130" width="60" height="30"/><rect class="box" x="210" y="130" width="60" height="30"/><text class="t tc" x="60" y="150">CPU</text><text class="t tc" x="150" y="150">CPU</text><text class="t tc" x="240" y="150">CPU</text><text class="ts" x="30" y="185">одно адресное пространство</text><text class="tb" x="330" y="22">Распределённая (distributed)</text><rect class="box2" x="350" y="35" width="255" height="34"/><text class="t tc" x="477" y="57">Network (messages)</text><line class="dash" x1="385" y1="105" x2="385" y2="69"/><line class="dash" x1="480" y1="105" x2="480" y2="69"/><line class="dash" x1="575" y1="105" x2="575" y2="69"/><rect class="box" x="355" y="105" width="60" height="26"/><rect class="box" x="450" y="105" width="60" height="26"/><rect class="box" x="545" y="105" width="60" height="26"/><text class="t tc" x="385" y="123">CPU</text><text class="t tc" x="480" y="123">CPU</text><text class="t tc" x="575" y="123">CPU</text><line class="ln" x1="385" y1="131" x2="385" y2="140"/><line class="ln" x1="480" y1="131" x2="480" y2="140"/><line class="ln" x1="575" y1="131" x2="575" y2="140"/><rect class="box3" x="355" y="140" width="60" height="26"/><rect class="box3" x="450" y="140" width="60" height="26"/><rect class="box3" x="545" y="140" width="60" height="26"/><text class="ts tc" x="385" y="158">Mem</text><text class="ts tc" x="480" y="158">Mem</text><text class="ts tc" x="575" y="158">Mem</text><text class="ts" x="350" y="190">своя память у узла, чужая — через сообщения</text></svg>

*Рис.: слева все CPU видят одну память напрямую, справа каждый узел видит только свою память и обменивается данными по сети. Источник: своя схема*
- **Распределённая общая память** (distributed shared memory) — и то и другое.
  - EN: *Distributed shared memory: There is shared and distributed memory.*
- **Гибридные системы** (hybrid) — кластер с многоядерными CPU в каждом узле. Очень распространено.
  - EN: *Hybrid systems have shared and distributed memory. An example would be a cluster with multi-core CPUs in each node.*

Плюсы и минусы:
- С общей памятью проще работать, **но она может вызывать состояния гонки** (race conditions).
  - EN: *Shared memory is easier to handle, but can cause race conditions.*
- Распределённая память заставляет тщательнее проектировать алгоритм.
  - EN: *Distributed memory forces more careful algorithm design.*
- Распределённая память даёт объёмы, недостижимые иначе.
  - EN: *Distributed memory can make capacities available not possible otherwise.*

**SMP** — по сути то же, что система с общей памятью; иногда так называют только системы без кэшей. Асимметричная многопроцессорность (asymmetric multiprocessing) почти устарела (раньше: один процессор для ОС, другой для приложений).

EN: *Symmetric multiprocessing (SMP), which is essentially the same as a shared memory system. Generally, it means a system where processors have access to resources at uniform cost.*

**Массово-параллельные системы** (massively parallel) — строго не определены (как и "суперкомпьютер"); GPU, большие кластеры; иногда так называют только кластеры со специальной сетью соединений (interconnect, не ethernet).

EN: *Massively parallel or massively parallel computers are not strictly defined. A GPU can be considered massively parallel as well as a large cluster or grid computer.*

## Программный уровень

- ОС: у **процессов своя память** ⇒ несколько процессов образуют систему с **распределённой памятью** (distributed memory) (на слайде опечатка "shared"; по смыслу процессы изолированы).
  - EN: *In standard operating systems, processes have their own memory.*
- **Потоки разделяют память** (threads share memory) ⇒ несколько потоков = система с общей памятью.
  - EN: *Threads share memory, so multiple threads form a shared memory system.*

<svg class="bd" viewBox="0 0 600 175" width="600" role="img" aria-label="Процессы с отдельной памятью против потоков с общей памятью"><text class="tb" x="10" y="20">Процессы</text><rect class="box" x="10" y="30" width="120" height="110"/><rect class="box" x="170" y="30" width="120" height="110"/><text class="ts tc" x="70" y="50">Process 1</text><text class="ts tc" x="230" y="50">Process 2</text><rect class="box3" x="20" y="60" width="100" height="30"/><rect class="box3" x="180" y="60" width="100" height="30"/><text class="ts tc" x="70" y="80">своя память</text><text class="ts tc" x="230" y="80">своя память</text><rect class="box2" x="45" y="100" width="50" height="26"/><rect class="box2" x="205" y="100" width="50" height="26"/><text class="t tc" x="70" y="118">T</text><text class="t tc" x="230" y="118">T</text><line class="dash" x1="130" y1="85" x2="170" y2="85"/><text class="ts tc" x="150" y="78">IPC</text><text class="ts" x="10" y="162">изолированы ⇒ distributed memory</text><text class="tb" x="330" y="20">Потоки</text><rect class="box" x="330" y="30" width="260" height="110"/><text class="ts tc" x="460" y="50">Process</text><rect class="box3" x="345" y="60" width="230" height="30"/><text class="ts tc" x="460" y="80">общая память</text><rect class="box2" x="355" y="100" width="55" height="26"/><rect class="box2" x="435" y="100" width="55" height="26"/><rect class="box2" x="515" y="100" width="55" height="26"/><text class="t tc" x="382" y="118">T1</text><text class="t tc" x="462" y="118">T2</text><text class="t tc" x="542" y="118">T3</text><text class="ts" x="330" y="162">разделяют память ⇒ shared memory</text></svg>

*Рис.: процессы изолированы и общаются через IPC, потоки одного процесса работают с одной общей памятью (отсюда гонки). Источник: своя схема*
- "Конкурентных языков программирования" (concurrent programming languages) как таковых нет — есть языки, подходящие для определённых видов конкурентного программирования. Иногда библиотеки делают язык параллельным (**OpenMP, MPI**).
  - EN: *In that sense, there are no concurrent programming languages, but languages suitable for certain types of concurrent programming. In some cases, libraries can make languages parallel (OpenMP, MPI).*
- Языки курса: Java, Python, C++.

## Итоги слайдов (summary)

- Конкурентность (concurrency) — одновременное выполнение программ; параллельные и распределённые вычисления — её подвиды.
  - EN: *Concurrency is the simultaneous execution of programs. Parallel and distributed are subtypes of it.*
- MIMD — типичная модель сегодня; SIMD — в GPU.
  - EN: *Multiple Instruction, Multiple Data (MIMD) is the typical model used today. Single Instruction, Multiple Data (SIMD) is used in GPUs.*
- Общая и распределённая память — важнейшее различие.
  - EN: *Shared memory and distributed memory is an important distinction.*
