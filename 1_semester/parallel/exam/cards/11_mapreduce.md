# Карточки — Лекция 11: MapReduce distributed computing model

<details>
<summary><b>Q:</b> Чем HPC отличается от Big Data processing? / *How does HPC differ from Big Data processing?*</summary>

- HPC: CPU-hungry, цель — максимум instructions/s, speedup, минимум latency; оптимизация алгоритмов, кода, памяти; task parallelization (MPI, OpenMP, GPU).
- Big Data: disk-hungry, цель — максимум **throughput**; оптимизация структур данных и **data locality**; вопрос — как извлечь пользу из собранных данных при разумной стоимости.

**EN:** HPC is CPU "hungry": the aim is to maximize instructions per second, speedup and minimize latency, with heavy focus on optimizing algorithms, code and memory consumption. Big Data is Disk "hungry": the aim is to maximize throughput, with focus on optimizing data structures and data locality.

</details>

<details>
<summary><b>Q:</b> Что такое три V Big Data? Приведите примеры. / *What are the three V's of Big Data? Give examples.*</summary>

- **Volume** — объём (сотни TB…PB; геномы 750 растений — 54 TB).
- **Velocity** — скорость поступления (Sentinel — 20 TB снимков/день; Twitter — >6000 сообщений/с).
- **Variety** — разные источники, типы, форматы, схемы.

**EN:** Big Data is characterized by three V's: Volume (how much data, e.g. 54 TB of genome data for 750 plants), Velocity (speed of data growth or arrival, e.g. ESA Sentinel satellites produce 20 TB of images per day, over 6000 Twitter messages per second) and Variety (different sources, types, formats, schemas).

</details>

<details>
<summary><b>Q:</b> Почему для Big Data лучше много серверов среднего размера, чем один огромный? / *Why are many medium-sized servers better for Big Data than one huge server?*</summary>

Один облачный сервер на 2000 TB (64×32 TB) стоит минимум ~267k в месяц (75k VM + 3k за каждый диск). Много средних серверов дешевле и дают **horizontal scalability**: добавил серверы — обрабатываешь больше и быстрее.

**EN:** One cloud server can hold up to 2000 TB, but costs at least 267k per month, so it often makes more sense to use many medium-sized servers. The system is horizontally scalable: add more servers to handle more data and speed up processing.

</details>

<details>
<summary><b>Q:</b> Кратко история MapReduce и Hadoop. / *Briefly, what is the history of MapReduce and Hadoop?*</summary>

Google опубликовал MapReduce в 2004 (сотни TB на тысячах серверов); open-source Hadoop MapReduce — 2008. Yahoo ~2011: >100 000 CPU в >40 000 серверах, крупнейший кластер 4500 узлов. MapReduce = functional programming meets distributed processing.

**EN:** Google published the MapReduce model in 2004, and the open-source Hadoop MapReduce framework appeared in 2008, designed for processing very large-scale data (petabytes) on a large cluster of servers. MapReduce = functional programming meets distributed processing.

</details>

<details>
<summary><b>Q:</b> Что не так со схемой «compute nodes + NAS/SAN» для peta-scale данных? / *What is wrong with the "compute nodes + NAS/SAN" setup for peta-scale data?*</summary>

Все данные надо гнать по сети к вычислительным узлам, а network bandwidth ограничен; RAM не хватает держать всё в памяти; диск медленный по доступу, но с хорошим throughput. Решение: **move workers to the data** — хранить данные на локальных дисках узлов и запускать workers там, где данные лежат (distributed file system: GFS, HDFS).

**EN:** Network bandwidth is limited, there is not enough RAM to hold all the data in memory, and disk access is slow, but disk throughput is reasonable. So don't move data to workers, move workers to the data: store data on the local disks of nodes and start the workers where the data is locally stored, using a distributed file system (GFS, HDFS).

</details>

<details>
<summary><b>Q:</b> Перечислите design decisions distributed file system (GFS/HDFS). / *List the design decisions of a distributed file system (GFS/HDFS).*</summary>

- Файлы — chunks фиксированного размера (64 MB).
- Replication: каждый chunk на 3+ узлах.
- Single master для координации и metadata.
- Нет data caching (большие данные, streaming reads).
- Файлы write-once, в основном append.
- Large streaming reads вместо random access: sustained throughput важнее latency.

**EN:** Files stored as chunks of fixed size (64MB), reliability through replication (each chunk replicated across 3+ nodes), a single master to coordinate access and keep metadata, no data caching, files are write-once (mostly appended to), and large streaming reads instead of random access: high sustained throughput over low latency.

</details>

<details>
<summary><b>Q:</b> Почему в HDFS нет кеширования данных и почему файлы write-once? / *Why does HDFS have no data caching, and why are files write-once?*</summary>

Датасеты огромные и читаются потоково целиком — кеш почти не даёт повторных попаданий. Write-once/append упрощает согласованность реплик и позволяет оптимизировать систему под последовательный высокий throughput.

**EN:** No data caching because there is little benefit due to large datasets and streaming reads. Files are write-once and mostly appended to, which fits large streaming reads with high sustained throughput over low latency.

</details>

<details>
<summary><b>Q:</b> Опишите архитектуру HDFS и как клиент читает файл. / *Describe the HDFS architecture and how a client reads a file.*</summary>

Namenode (master) хранит namespace и block mapping; datanodes хранят блоки в Linux file system. Чтение: клиент → namenode (file name, block id) → получает (block id, block location) → клиент → datanode (block id, byte range) → получает block data напрямую от datanode.

**EN:** The namenode holds the file namespace and the file-to-block mapping, and the datanodes store blocks in the Linux file system. The HDFS client sends (file name, block id) to the namenode, gets back (block id, block location), then sends (block id, byte range) to a datanode and receives the block data directly from it.

</details>

<details>
<summary><b>Q:</b> Каковы обязанности namenode? / *What are the responsibilities of the namenode?*</summary>

- Namespace: структура файлов/каталогов, metadata, file-to-block mapping, права.
- Координация операций: направляет клиентов к datanodes; **данные через namenode не идут**.
- Здоровье системы: периодическая связь с datanodes, re-replication и rebalancing блоков, garbage collection.

**EN:** Managing the file system namespace (file/directory structure, metadata, file-to-block mapping, access permissions), coordinating and balancing file operations (directs clients to datanodes for reads and writes, no data is moved through the namenode), and maintaining overall health (periodic communication with the datanodes, block re-replication and rebalancing, garbage collection).

</details>

<details>
<summary><b>Q:</b> Почему данные не проходят через namenode? / *Why does data not go through the namenode?*</summary>

Namenode один — если гнать через него данные, он станет узким местом по сети. Он отдаёт только metadata (где лежат блоки), а сами данные клиент читает/пишет прямо с datanodes, параллельно со многих узлов.

**EN:** The namenode only directs clients to datanodes for reads and writes, and no data is moved through the namenode. Since there is a single master, passing all data through it would make it a network bottleneck, while clients can read blocks from many datanodes in parallel. **[доп.]**

</details>

<details>
<summary><b>Q:</b> Чем MapReduce удобнее MPI? / *Why is MapReduce more convenient than MPI?*</summary>

В MPI пользователь сам делает data partitioning, distribution, synchronization, fault recovery, избегает race conditions и deadlocks — долго писать и отлаживать. В MapReduce пишешь только Map и Reduce, а framework даёт **automatic parallelization и fault recovery**.

**EN:** In MPI, users have to explicitly manage parallelization tasks such as data partitioning, distribution, synchronization, fault recovery, avoiding race conditions and deadlocks, which takes a lot of time and effort. Hadoop MapReduce provides automatic parallelization and fault recovery: users write Map and Reduce functions, and the framework takes care of everything else.

</details>

<details>
<summary><b>Q:</b> Опишите MapReduce data flow. / *Describe the MapReduce data flow.*</summary>

Входные данные (в DFS, реплицированы) делятся на splits → на каждый split запускается Map task → выходы Map группируются по ключам (shuffle and sort) и распределяются по Reduce tasks → каждый Reduce пишет свой output file. Параллелизм — многие Map и Reduce tasks одновременно.

**EN:** Data is stored in a distributed file system and replicated, and the input is divided into splits, each processed by a Map task. Map outputs are shuffled and sorted by key into Reduce tasks, each of which writes its own output; parallelism is achieved by executing many Map and Reduce tasks concurrently.

</details>

<details>
<summary><b>Q:</b> Что такое map и fold в функциональном программировании? Их типы. / *What are map and fold in functional programming? What are their types?*</summary>

- `map f Lst: (a->b) -> [a] -> [b]` — применить f к каждому элементу, получить новый список.
- `fold f x Lst: (a -> b -> a) -> a -> [b] -> a` — accumulator = x, последовательно acc = f(acc, элемент), вернуть acc.

**EN:** Map is a higher-order function, map f Lst: (a->b) -> [a] -> [b], which applies a user defined function to every element of the list, and the result is a new list. Fold, fold f x Lst: (a -> b -> a) -> a -> [b] -> a, applies a user defined aggregation function to a list to reduce it into a single value, using an accumulator set to the initial value x.

</details>

<details>
<summary><b>Q:</b> Вычислите сумму квадратов [1..5] через map и fold. / *Compute the sum of squares of [1..5] using map and fold.*</summary>

`fold (+) 0 (map square [1,2,3,4,5])` → `fold (+) 0 [1,4,9,16,25]` → 55. (Также `fold (+) 0 [1..5]` = 15, `fold (*) 1 [1..5]` = 120.)

**EN:** fold (+) 0 (map square [1,2,3,4,5]) becomes fold (+) 0 [1,4,9,16,25], which gives 55. Similarly fold (+) 0 [1,2,3,4,5] gives 15 and fold (*) 1 [1,2,3,4,5] gives 120.

</details>

<details>
<summary><b>Q:</b> Что такое implicit parallelism функционального программирования? / *What is the implicit parallelism of functional programming?*</summary>

Операции внутри map независимы (нет побочных эффектов) ⇒ список можно разбить между компьютерами и применить map к каждой части отдельно; fold собирает результаты. Если f **ассоциативна**, fold тоже считается по частям: `fold f x [1,2,3,4] = f(fold f x [1,2], fold f x [3,4])`.

**EN:** In a purely functional setting, operations inside map can be performed independently and easily parallelised: we partition the input list between multiple computers, apply map to each partition separately, and fold combines the map results back together. This is the "implicit parallelism" of functional programming that MapReduce aims to exploit.

</details>

<details>
<summary><b>Q:</b> Зачем для параллельного fold нужна ассоциативность f? / *Why does a parallel fold need f to be associative?*</summary>

Чтобы частичные результаты на разных партициях можно было комбинировать в любом группировании: $f(f(a,b),c) = f(a,f(b,c))$, например $(a+b)+c = a+(b+c)$. Иначе результат зависел бы от способа разбиения.

**EN:** If function f is associative, f(f(a, b), c) = f(a, f(b, c)), then we can also compute fold operations on different partitions independently, for example fold f x [1,2,3,4] = f(fold f x [1,2], fold f x [3,4]).

</details>

<details>
<summary><b>Q:</b> Каковы шаги типичной large-data задачи и какие из них — Map и Reduce? / *What are the steps of a typical large-data problem, and which of them are Map and Reduce?*</summary>

Итерировать по записям → извлечь интересующее из каждой (**Map**) → shuffle and sort промежуточных результатов → агрегировать (**Reduce**) → сгенерировать вывод.

**EN:** Iterate over a large number of records, extract something of interest from each (Map), shuffle and sort intermediate results, aggregate intermediate results (Reduce), and generate final output. The key idea of MapReduce is to provide a functional abstraction for these two operations.

</details>

<details>
<summary><b>Q:</b> Сигнатуры mapper и reducer в MapReduce. / *What are the signatures of the mapper and reducer in MapReduce?*</summary>

```
mapper (k, v) → (k', v')*
reducer (k', [v']) → (k'', v'')*
```
Вход — список пар `[(k, v)]`, например (LineNr, LineString).

**EN:** Input is a list of Key and Value pairs [(k, v)], for example (LineNr, LineString). Programmers have to specify two functions: mapper (k, v) to zero or more (k', v') pairs, and reducer (k', [v']) to zero or more (k'', v'') pairs, and the execution framework handles everything else.

</details>

<details>
<summary><b>Q:</b> Чем MapReduce map/reduce отличаются от map/fold функционального программирования? / *How do MapReduce map/reduce differ from map/fold in functional programming?*</summary>

- Mapper работает с парой (key, value) и выдаёт **ноль или более** пар (функциональный map — ровно одно значение).
- Reducer получает **уникальный ключ и список его значений** (после группировки по ключу) и тоже выдаёт ноль или более пар; fold сводит весь список к одному значению.

**EN:** The mapper is applied to a single (Key, Value) pair and outputs zero or more key and value pairs, while in functional programming map always had to return exactly one value. The input to a Reduce function is a unique key and a list of values, (Key, [Value]), and it also outputs zero or more pairs.

</details>

<details>
<summary><b>Q:</b> Что происходит между Map и Reduce? / *What happens between Map and Reduce?*</summary>

**Shuffle and Sort**: все пары от mappers группируются по ключу, значения одного ключа собираются в список `(Key, [Value])` и отправляются одному reducer; данные локально сортируются по ключу.

**EN:** Shuffle and Sort: all KeyPairs produced in the map step are grouped by the keys and values are combined into a list, (Key, [Value]). Data is locally ordered by keys before the reduce operation is performed.

</details>

<details>
<summary><b>Q:</b> Напишите WordCount в MapReduce. / *Write WordCount in MapReduce.*</summary>

```
Mapper(String lineNr, String line):
   for each word in line:
      emit(word, 1);

Reducer(String term, Iterator<Int> values):
   int sum = 0;
   for each v in values:
      sum += v;
   emit(term, sum);
```

**EN:** Map: for each word found, write out the word as key and 1 as value (count). Reduce: compute the sum of values (counts) and emit (term, sum).

</details>

<details>
<summary><b>Q:</b> Проследите WordCount на примере: map выдал (a,1)×4, (b,1)×3, (c,1)×4. / *Trace WordCount on an example: map produced (a,1)x4, (b,1)x3, (c,1)x4.*</summary>

Shuffle and sort: `(a,[1,1,1,1]) (b,[1,1,1]) (c,[1,1,1,1])` → reduce: `(a,4) (b,3) (c,4)`.

**EN:** Shuffle and Sort aggregates values by keys into (a, [1,1,1,1]), (b, [1,1,1]), (c, [1,1,1,1]), and reduce produces (a, 4), (b, 3), (c, 4).

</details>

<details>
<summary><b>Q:</b> Что делает MapReduce runtime («everything else»)? / *What does the MapReduce runtime ("everything else") do?*</summary>

- Data distribution: partition и replicate (HDFS), перемещает процессы к данным.
- Scheduling: назначает workers на map и reduce tasks.
- Synchronization: собирает, сортирует, shuffle промежуточных данных.
- Fault recovery: обнаруживает отказы workers, перезапускает задачи.
- Speculative execution: обнаруживает медленные workers и перевыполняет их работу.

**EN:** It handles data distribution (partition and replicate data in HDFS, moves processes to data), scheduling (assigns workers to map and reduce tasks), synchronization (gathers, sorts, and shuffles intermediate data), errors and fault recovery (detects worker failures and automatically restarts tasks), and speculative execution (detects "slow" workers and re-executes work).

</details>

<details>
<summary><b>Q:</b> Что такое speculative execution и зачем она нужна? / *What is speculative execution, and why is it needed?*</summary>

Runtime замечает «медленные» workers (stragglers) и запускает копию их задачи на другом узле; берётся результат, который закончится первым. **[доп.]** Это важно, потому что из-за barrier между map и reduce вся job ждёт самую медленную задачу.

**EN:** The runtime detects "slow" workers and re-executes their work on another node. This matters because of the barrier between map and reduce phases: reduce tasks wait until map tasks are finished, so one slow task delays the whole job. **[доп.]**

</details>

<details>
<summary><b>Q:</b> Как MapReduce обеспечивает fault tolerance? / *How does MapReduce provide fault tolerance?*</summary>

Данные в HDFS реплицированы (3+ копии). Runtime обнаруживает отказ worker и автоматически перезапускает его задачи на другом узле (map/reduce функции детерминированы и без побочных эффектов, так что перезапуск безопасен **[доп.]**). Цена — потеря производительности.

**EN:** Data is stored in a distributed file system and replicated (each chunk across 3+ nodes), and the runtime detects worker failures and automatically restarts tasks. It seamlessly handles failures, but with performance penalties.

</details>

<details>
<summary><b>Q:</b> Что такое Partitioner? / *What is a Partitioner?*</summary>

Определяет, в какую партицию (т.е. какому Reduce task) попадает ключ: `Partition(key, number of partitions) → partition`. По умолчанию hash: `hashFun(Key) mod 100`. Можно переопределить, чтобы нужные ключи гарантированно попали в одну партицию (или получить глобальный порядок между reducers).

**EN:** The Partitioner controls how key space is distributed into different partitions, that is, how keys are distributed between Reduce tasks: Partition(key, number of partitions) gives the partition for the key. A simple hash on the key can be used, e.g. hashFun(Key) mod 100, and the function can be overwritten to force specific keys to be located in the same partition.

</details>

<details>
<summary><b>Q:</b> Что такое Combiner и зачем он нужен? / *What is a Combiner, and why is it needed?*</summary>

Mini-reducer, выполняется в памяти на стороне map после map-фазы: `combine (k', [v']) → (k'', v'')*`. Предварительно агрегирует пары (WordCount: вместо (a,1),(a,1) — (a,2)) ⇒ **меньше сетевого трафика** при shuffle.

**EN:** In many cases the Map stage produces too many KeyValue pairs, so a Combine can be used as a mini-reducer stage that runs in memory after the map phase. It is used as an optimization to reduce network traffic.

</details>

<details>
<summary><b>Q:</b> Почему Reduce не всегда можно использовать как Combiner? / *Why can the Reduce function not always be used as a Combiner?*</summary>

**[доп.]** Combiner может выполняться 0, 1 или несколько раз на частичных данных, поэтому функция должна быть ассоциативной и коммутативной, а её выход — того же типа, что вход reducer. Sum, count, max — подходят; **average** — нет: среднее частичных средних ≠ общее среднее (надо передавать (sum, count)).

**EN:** Often the Reduce function can be used directly as a combiner, but not always. A combiner may run zero, one or several times on partial data, so the function must be associative and commutative with the same output type as the reducer input; sum, count and max work, but an average of partial averages is not the overall average. **[доп.]**

</details>

<details>
<summary><b>Q:</b> Покажите эффект Combiner на WordCount. / *Show the effect of a Combiner on WordCount.*</summary>

Map: 11 пар `(a,1)…`. После combine на каждом mapper: `(a,2) (b,1) (c,2) (b,1) (b,1) (c,1) (a,2) (c,1)` — 8 пар. Shuffle: `(a,[2,2]) (b,[1,1,1]) (c,[2,1,1])` → reduce: `(a,4) (b,3) (c,4)` — результат тот же, трафик меньше.

**EN:** Without a combiner the mappers send 11 pairs like (a,1); with a combiner they send 8 pairs like (a,2), (b,1), (c,2), so shuffle gives (a, [2,2]), (b, [1,1,1]), (c, [2,1,1]). Reduce still gives (a, 4), (b, 3), (c, 4), but network traffic is reduced.

</details>

<details>
<summary><b>Q:</b> Какие две «важные детали» о порядке и синхронизации в MapReduce? / *What are the two "important details" about ordering and synchronization in MapReduce?*</summary>

- **Barrier** между map и reduce: reduce ждёт окончания всех map, но может начать копировать промежуточные данные раньше.
- Данные локально упорядочены по ключам перед reduce, но нет порядка между reducers (без специального partitioner) и никогда нет сортировки по значениям.

**EN:** There is a barrier between map and reduce phases: reduce tasks wait until map tasks are finished, but can begin copying intermediate data earlier. Data is locally ordered by keys before the reduce operation, but there is no enforced ordering across reducers unless using a specially designed partitioner, and data is never ordered by values.

</details>

<details>
<summary><b>Q:</b> Опишите внутренний pipeline Hadoop на одном узле. / *Describe the internal Hadoop pipeline on one node.*</summary>

Файлы из локального HDFS → InputFormat → Splits → RecordReaders → input (k,v) → map → intermediate (k,v) → Partitioner → shuffling (обмен между всеми узлами) → sort → reduce → final (k,v) → OutputFormat → запись в локальный HDFS.

**EN:** Files from the local HDFS go through InputFormat, Splits and RecordReaders to input (k, v) pairs, then map produces intermediate (k, v) pairs, the Partitioner assigns them, shuffling exchanges them between all nodes, then sort, reduce, final (k, v) pairs and OutputFormat writing back to the local HDFS.

</details>

<details>
<summary><b>Q:</b> Опишите Hadoop processing model (шаги 1–6). / *Describe the Hadoop processing model (steps 1-6).*</summary>

1. User program submit job → Master.
2. Master schedule map и reduce на workers.
3. Map workers читают splits входа.
4. Local write промежуточных файлов на локальный диск.
5. Reduce workers делают remote read промежуточных данных.
6. Reduce workers пишут output files.

**EN:** The user program (1) submits the job to the Master, which (2) schedules map and reduce tasks on workers; map workers (3) read input splits and (4) locally write intermediate files on local disk; reduce workers (5) remotely read the intermediate data and (6) write output files.

</details>

<details>
<summary><b>Q:</b> Как MapReduce соотносится с понятиями MPI? / *How does MapReduce relate to MPI concepts?*</summary>

Map — локальные вычисления на локальных данных; map key — аналог process ID (на деле partition ID); shuffle — all-to-all scatter/gather; reduce — пользовательская агрегация над партицией.

**EN:** Map performs some local computation on "local" data; the map key defines which "process" receives map output, similar to a process ID, but we are rather dealing with a partition ID. The shuffle between Map and Reduce scatters data, similar to an all-to-all scatter/gather operation, and Reduce applies a user defined aggregation function on a partition.

</details>

<details>
<summary><b>Q:</b> Опишите архитектуру Hadoop MapReduce v1. / *Describe the Hadoop MapReduce v1 architecture.*</summary>

Master node: **jobtracker** (принимает jobs от клиента, раздаёт задачи) + **namenode**. Slave nodes: **tasktracker** (запускает task instances) + **datanode** на Linux FS. Вычисления и хранение на одних узлах ⇒ data locality.

**EN:** The master node runs the jobtracker, which receives the MapReduce job submitted by the client computer, and the namenode daemon. Each slave node runs a tasktracker with task instances and a datanode daemon on the Linux file system, so computation and storage are on the same nodes.

</details>

<details>
<summary><b>Q:</b> Что такое YARN и что изменилось по сравнению с MRv1? / *What is YARN, and what changed compared to MRv1?*</summary>

MapReduce NextGen / MRv2 (hadoop-0.23). Функции JobTracker разделены: **resource management** (ResourceManager) и **job life-cycle management** (ApplicationMaster на приложение). Application — одна MapReduce job или DAG jobs; на YARN можно запускать и не-MapReduce frameworks (MPICH-yarn, MPI-YARN, NEWT — BSP).

**EN:** YARN (MapReduce NextGen, MRv2) was introduced in hadoop-0.23 and divides two major functions of the JobTracker into separate components: resource management and job life-cycle management. An application is either a single classic MapReduce job or a Directed Acyclic Graph (DAG) of such jobs, and YARN can also run frameworks like MPICH-yarn, MPI-YARN and NEWT.

</details>

<details>
<summary><b>Q:</b> Назовите компоненты YARN и их роли. / *Name the YARN components and their roles.*</summary>

- **ResourceManager** — распределяет ресурсы между приложениями (Scheduler + ApplicationsManager).
- **NodeManager** — per-machine slave, запускает containers и мониторит их ресурсы.
- **ApplicationMaster** — запрашивает containers у Scheduler, следит за статусом и прогрессом.
- **Container** — единица ресурсов (memory, cpu, disk, network) для выполнения задачи.

**EN:** The ResourceManager arbitrates resources among all the applications in the system (Scheduler and ApplicationsManager); the NodeManager is a per-machine slave responsible for launching the applications' containers and monitoring their resource usage; the ApplicationMaster negotiates resource containers from the Scheduler and tracks their status and progress; a Container is a unit of allocation (memory, cpu, disk, network) to execute a specific task.

</details>

<details>
<summary><b>Q:</b> Преимущества Hadoop MapReduce. / *What are the advantages of Hadoop MapReduce?*</summary>

Простая, но мощная модель; масштабируется на PB (Google: 1 PB сортировка за 6 ч 2 мин на 4000 машинах; Yahoo: 16.25 ч на 3800); инкрементальный рост производительности с узлами; прозрачная обработка отказов (с потерей производительности).

**EN:** A simple, but powerful programming model that scales to handle petabyte+ workloads (Google sorted 1PB in six hours and two minutes on 4,000 computers). It gives incremental performance improvement with more nodes and seamlessly handles failures, but with performance penalties.

</details>

<details>
<summary><b>Q:</b> Каковы недостатки MapReduce и почему он плох для итеративных алгоритмов? / *What are the issues with MapReduce, and why is it bad for iterative algorithms?*</summary>

Данные между jobs хранятся на диске, нет кеширования между последовательными MapReduce jobs ⇒ каждая итерация заново читает/пишет диск — плохо для iterative algorithms, graph processing, ML. Кроме того: низкоуровневый Java-код писать долго, нужна экспертиза для оптимизации, медленное прототипирование, сложно управлять цепочками jobs. Расширения: Hive, Pig, Spark.

**EN:** MapReduce is not suitable for iterative CPU-intensive applications: data must be stored on disk and there is no way to cache data between recursive MapReduce jobs, so it is not suitable for iterative algorithms, graph processing, machine learning. It is also often not used directly, because writing low level Java MapReduce code is slow, it needs a lot of expertise to optimize and complex job chains are hard to manage; extensions are Apache Hive, Pig, Spark.

</details>
