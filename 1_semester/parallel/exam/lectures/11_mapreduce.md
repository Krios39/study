# Лекция 11: MapReduce distributed computing model

Слайды: mapreduce2026.pdf (Pelle Jakovits)

## 1. HPC vs Big Data
**HPC** — для очень больших **вычислительно тяжёлых** задач:

EN: *HPC is designed for solving very large computationally heavy problems; focus on task parallelization (OpenMPI, OpenMP, GPU)*

- платформы: computer clusters, multi-organizational grids, supercomputers;
- computer simulations, batch tasks и pipelines;
- фокус на **task parallelization** (OpenMPI, OpenMP, GPU).

**Big Data** — обработка и хранение очень **большого объёма данных** (от сотен TB до PB; «50 GB — это не Big Data»). Три V:

EN: *Big Data is focused on processing and managing very large volume of data. Characterized by three V's*

- **Volume** — сколько данных (X TB?). Ноутбук держит 0.5–8 TB; пример: геномы 750 растений — 54 TB. Один облачный сервер — до 2000 TB (64 диска по 32 TB), но это минимум ~267k в месяц (75k VM + 3k за каждый 32TB-диск) ⇒ **часто выгоднее много серверов среднего размера**.
  - EN: *Volume: How much data? X TB? It often makes more sense to use many medium-sized servers*
- **Velocity** — скорость роста/поступления (GB/s?). Пример: спутники ESA Sentinel 1,2,3 — 20 TB снимков в день; Twitter — более 6000 сообщений в секунду.
  - EN: *Velocity: Speed of data growth or arrival*
- **Variety** — разные источники, типы, форматы, схемы.
  - EN: *Variety: Different sources, types, formats, schemas*

| | HPC | Big Data |
|---|---|---|
| Ресурс | CPU «hungry» | Disk «hungry» |
| Цель | максимум instructions/s, speedup, минимум latency | максимум **throughput** |
| Оптимизируют | алгоритмы, код, потребление памяти | структуры данных, **data locality** |
| Типичный вопрос | как потратить минимум времени и ресурсов на запуск приложения/эксперимента | как извлечь пользу из всех собранных log/transaction/file данных при разумной стоимости |

EN: *HPC: CPU "hungry", aim: maximize instructions per second, speedup, minimize latency. Big Data: Disk "hungry", aim: maximize throughput, focus on optimizing data structures, data locality*

## 2. История и идея MapReduce
- **Google** опубликовал модель MapReduce в **2004** (одно приложение обрабатывает сотни TB на тысячах серверов).
- Open-source **Hadoop MapReduce** — **2008**. Для очень больших данных (петабайты), разворачивается на большом кластере серверов.
- Yahoo (~2011): >100 000 CPU в >40 000 серверах с Hadoop; крупнейший кластер — 4500 узлов (2×4 CPU, 4×1 TB диска, 16 GB RAM).
- **MapReduce = functional programming meets distributed processing** (идея не новая — из 50-х).
- **Horizontally scalable**: добавляем серверы ⇒ можно обработать больше данных и быстрее.
  - EN: *Horizontally scalable: Add more servers to handle more data and speed up processing*

## 3. Хранение данных: move workers to the data
- Классическая схема: compute nodes + отдельное хранилище (**NAS** — network-attached storage, **SAN** — storage area network). Проблема: все данные должны идти по сети к вычислительным узлам.
- Проблемы peta-scale данных:
  - пропускная способность сети (network bandwidth) ограничена;
  - не хватает RAM, чтобы держать все данные в памяти;
  - доступ к диску медленный (latency), но **throughput диска приемлемый**.
- Решение: **не перемещать данные к workers, а workers к данным** — хранить данные на локальных дисках узлов кластера и запускать worker на узле, где данные лежат локально.
  - EN: *Don't move data to workers... move workers to the data! Store data on the local disks of nodes in the cluster. Start up the workers on the node where the data is locally stored*
- Ответ — **distributed file system**: **GFS** (Google File System) для MapReduce Google, **HDFS** (Hadoop Distributed File System) для Hadoop.
  - EN: *A distributed file system is the answer: GFS (Google File System) for Google's MapReduce, HDFS (Hadoop Distributed File System) for Hadoop*

## 4. Distributed File System — design decisions
- Файлы хранятся **chunks** фиксированного размера (**64 MB**).
  - EN: *Files stored as chunks: Fixed size (64MB)*
- Надёжность (reliability) через **replication**: каждый chunk реплицируется на **3+** узла.
  - EN: *Reliability through replication: Each chunk replicated across 3+ nodes*
- **Single master** координирует доступ и хранит metadata — простое централизованное управление.
  - EN: *Single master to coordinate access, keep metadata. Simple centralized management*
- **No data caching** — мало пользы при больших датасетах и потоковом чтении.
  - EN: *No data caching. Little benefit due to large datasets, streaming reads*
- Файлы **write-once** — в основном только дописываются (append), возможно конкурентно.
  - EN: *Files are write-once. Mostly appended to, perhaps concurrently*
- **Large streaming reads** вместо random access — **высокий sustained throughput важнее низкой latency**.
  - EN: *Large streaming reads instead of random access. High sustained throughput over low latency*

## 5. HDFS architecture
- **Namenode** (master) хранит file namespace (например `/foo/bar` → block `3df2`), посылает instructions datanodes, получает datanode state.
- **Datanode** хранит блоки как файлы в обычной **Linux file system**.
- Чтение клиентом (HDFS Client в приложении):
  1. клиент → namenode: (file name, block id);
  2. namenode → клиент: (block id, block location);
  3. клиент → datanode: (block id, byte range); datanode → клиент: block data.
- **Обязанности namenode:**
  - управление namespace: структура файлов/каталогов, metadata, отображение file-to-block, права доступа;
    - EN: *Managing the file system namespace: holds file/directory structure, metadata, file-to-block mapping, access permissions, etc.*
  - координация и балансировка операций: направляет клиентов к datanodes для чтения/записи — **данные через namenode не идут**;
    - EN: *Coordinating and balancing file operations: directs clients to datanodes for reads and writes. No data is moved through the namenode*
  - поддержание здоровья системы: периодическая связь с datanodes, **re-replication** и rebalancing блоков, garbage collection.
    - EN: *Maintaining overall health: periodic communication with the datanodes, block re-replication and rebalancing, garbage collection*
- **[доп.]** Single namenode — потенциальная единая точка отказа и узкое место по metadata; поэтому данные не идут через него.

## 6. MPI vs MapReduce
- MPI — де-факто стандарт для параллельных приложений, **но**:
  - создание и отладка MPI-приложений требуют много времени и усилий;
  - пользователь явно управляет параллелизацией: **data partitioning, distribution, synchronization, fault recovery, избегание race conditions и deadlocks**.
    - EN: *Users have to explicitly manage parallelization task, such as: data partitioning, distribution, synchronization, fault recovery, avoiding race conditions and deadlocks*
- Distributed computing frameworks упрощают создание параллельных приложений.
- **Hadoop MapReduce** — первый широко принятый такой framework: для крупномасштабной обработки данных, **automatic parallelization и fault recovery**; пользователь пишет только Map и Reduce, остальное делает framework.
  - EN: *Hadoop MapReduce was the first widely adopted distributed computing framework. Provides automatic parallelization and fault recovery. Users have to write Map and Reduce functions, framework can take care of everything else*

## 7. MapReduce model (общая схема)
- Данные хранятся в distributed file system и реплицированы.
- Пользователь пишет только **две функции: Map и Reduce**.
  - EN: *Users write only two functions: Map and Reduce. Framework handles everything else: data partitioning, synchronization, fault recovery, etc.*
- Framework делает всё остальное: data partitioning, synchronization, fault recovery и т.д.
- Параллелизм (parallelism) — за счёт одновременного выполнения многих Map и Reduce tasks.
  - EN: *Parallelism is achieved by executing many Map and Reduce tasks concurrently*
- **Data flow**: Big Data делится на **splits** (Split 1…N) → на каждый split свой **Map** task → выходы нескольких Map идут в **Reduce** tasks (Reduce 1…N) → каждый Reduce пишет свой **Output**.

## 8. Functional programming: Map и Fold
MapReduce вдохновлён функциональным программированием:
- **Map** — применить пользовательскую функцию к каждому элементу списка.
  - EN: *Map: Apply a user defined function on every element of the list*
  - `map f Lst: (a->b) -> [a] -> [b]`; результат — новый список.
- **Fold (FoldL)** — применить пользовательскую агрегирующую функцию к списку, сводя его к одному значению.
  - EN: *Fold: Apply a user defined aggregation function on a list to reduce it into a single value*
  - `fold f x Lst: (a -> b -> a) -> a -> [b] -> a`; `x` — начальное значение accumulator.
  - Алгоритм: (1) accumulator = x; (2) f применяется к первому элементу и текущему accumulator; (3) результат сохраняется в accumulator; (4) шаги 2–3 для каждого следующего элемента; (5) возвращается финальный accumulator.
- Примеры:
  ```
  square x = x * x
  map square [1,2,3,4,5] -> [1,4,9,16,25]

  fold (+) 0 [1,2,3,4,5] -> 15
  fold (*) 1 [1,2,3,4,5] -> 120

  fold (+) 0 (map square [1,2,3,4,5])) ->
  fold (+) 0 [1,4,9,16,25] ->
  -> 55
  ```

## 9. Implicit parallelism
- В чисто функциональной среде операции внутри map **независимы** ⇒ легко параллелятся:
  - EN: *In a purely functional setting, operations inside map can be performed independently and easily parallelised*
  - входной список можно разбить между компьютерами;
  - map применяется к каждой части отдельно;
  - fold объединяет результаты map.
- Если f **ассоциативна** (associative) — fold тоже можно считать по частям независимо:
  - EN: *If function f is associative, then we can also compute fold operations on different partitions independently*
  - $f(f(a,b),c) = f(a, f(b,c))$, например $(a+b)+c = a+(b+c)$;
  - `fold f x [1,2,3,4] = f(fold f x [1,2], fold f x [3,4])`.
- Это и есть «implicit parallelism» функционального программирования, который эксплуатирует MapReduce.
  - EN: *This is the "implicit parallelism" of functional programming that MapReduce aims to exploit*
- **[доп.]** Строго, при разбиении начальное значение x должно быть нейтральным элементом f (0 для +, 1 для *), иначе оно учтётся дважды.

## 10. Typical large-data problem
- Итерация по большому числу записей → **извлечь** интересующее из каждой (**Map**) → **shuffle and sort** промежуточных результатов → **агрегировать** (**Reduce**) → сгенерировать итоговый вывод.
  - EN: *Iterate over a large number of records. Extract something of interest from each. Shuffle and sort intermediate results. Aggregate intermediate results. Generate final output*
- Ключевая идея: дать функциональную абстракцию для этих двух операций — MapReduce.
- **NB!** Функции map и reduce в MapReduce — **не совсем то же**, что map и fold в функциональном программировании.
  - EN: *NB! MapReduce map and reduce functions are not exactly the same as map and fold functions from functional programming!*

## 11. Mapper и Reducer
- Вход — список пар ключ-значение `[(k, v)]`, например `(LineNr, LineString)` для текстовых файлов.
  - EN: *Input is a list of Key and Value pairs: [(k, v)]*
- Программист задаёт:
  ```
  mapper (k, v) → (k', v')*
  reducer (k', [v']) → (k'', v'')*
  ```
- **Mapper**: применяется к каждой паре (Key, Value); вход — одна пара; выход — **ноль или более** пар (в функциональном map — ровно одно значение).
  - EN: *Mapper function is applied to every (Key, Value) pair in the input list. Output is zero or more key and value pairs. In functional programming, map function always had to return exactly one value*
- Между Map и Reduce все пары **группируются по ключу** (grouped by the keys), значения собираются в список.
  - EN: *All KeyPairs produced in the map step are grouped by the keys and values are combined into a list*
- **Reducer**: вход — **уникальный ключ и список значений** `(Key, [Value])`; обычно применяет агрегацию (sum, count, …); выход — ноль или более пар. Все значения с одним ключом редуцируются вместе.
  - EN: *Input to a Reduce function is a unique key and a list of values: (Key, [Value]). Typically an aggregation function (sum, count, ...) is applied on the list. All values with the same key are reduced together*

## 12. Пример: WordCount
- Задача: сколько раз каждое уникальное слово встречается в наборе документов.
  - EN: *Task: Compute how many times each unique word occurs in a set of documents*
- Map: для каждого слова выдать (word, 1). Reduce: сумма значений.
  - EN: *Map: For each word found, write out word as key, 1 as value (count). Reduce: compute sum of values (counts)*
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
- Пример выполнения: 4 map выдают `(a,1) (b,1) (a,1) (c,1) (b,1) (c,1) (b,1) (c,1) (a,1) (a,1) (c,1)` → **Shuffle and Sort** (группировка по ключу) → `(a,[1,1,1,1]) (b,[1,1,1]) (c,[1,1,1,1])` → reduce → `(a,4) (b,3) (c,4)`.

## 13. MapReduce runtime — «everything else»
- **Data distribution**: partition и replicate данных (делает HDFS); **перемещает процессы к данным**.
  - EN: *Handles "data distribution": partition and replicate data (performed in HDFS), moves processes to data*
- **Scheduling**: назначает workers на map и reduce tasks.
  - EN: *Handles scheduling: assigns workers to map and reduce tasks*
- **Synchronization**: собирает, сортирует и перемешивает (shuffle) промежуточные данные.
  - EN: *Handles synchronization: gathers, sorts, and shuffles intermediate data*
- **Errors и fault recovery**: обнаруживает отказы workers (worker failures) и автоматически перезапускает задачи.
  - EN: *Handles errors and fault recovery: detects worker failures and automatically restarts tasks*
- **Speculative execution**: обнаруживает «медленные» workers (stragglers) и перевыполняет их работу.
  - EN: *Handles speculative execution: detects "slow" workers and re-executes work*

## 14. Partitioner и Combiner
Пользователь может изменить поведение framework, переопределив компоненты **Partitioner** и **Combiner**.

EN: *Users can change the behaviour of the framework by overwriting certain components, such as: Partitioner, Combiner*

**Partitioner**:
- управляет тем, как пространство ключей делится на партиции, т.е. как ключи распределяются между **Reduce tasks**: `Partition(key, number of partitions) → partition for key`;
  - EN: *Controls how key space is distributed into different partitions. Controls how keys are distributed between Reduce tasks*
- по умолчанию простой hash: `Partition(Key, 100) = hashFun(Key) mod 100`;
- можно переопределить, чтобы заставить определённые ключи попасть в одну партицию.
  - EN: *Can overwrite partitioner function to force specific keys to be located in the same partition*

**Внутренности (Hadoop, на каждом узле)**: файлы из локального HDFS → **InputFormat** → **Splits** → **RecordReaders** → input (k,v) → **map** → intermediate (k,v) → **Partitioner** → **shuffling** (обмен intermediate парами между всеми узлами) → **sort** → **reduce** → final (k,v) → **OutputFormat** → запись обратно в локальный HDFS.

**Combiner**:
- Map часто порождает слишком много пар (WordCount — пару на каждое слово; большие датасеты — триллионы пар).
- Combiner — **mini-reducer**, выполняется **в памяти после map** на стороне mapper: `combine (k', [v']) → (k'', v'')*`.
  - EN: *Combine can be used as a mini-reducer stage that runs in memory after the map phase*
- Оптимизация для **уменьшения сетевого трафика** (reduce network traffic).
  - EN: *Used as an optimization to reduce network traffic*
- Часто Reduce можно использовать как combiner — **но не всегда!** **[доп.]** Почему: combiner может вызываться 0, 1 или много раз на частичных данных, поэтому функция должна быть **ассоциативной и коммутативной**, а её типы вход/выход — совпадать с входом reducer. Sum/count/max — ок; **среднее (average) — нет**: среднее средних ≠ общее среднее (нужно передавать пары (sum, count)).
  - EN: *Often the Reduce function can be used directly as a combiner. But not always!*
- WordCount с combiner: после map — `(a,2) (b,1) (c,2) (b,1) (b,1) (c,1) (a,2) (c,1)` → shuffle → `(a,[2,2]) (b,[1,1,1]) (c,[2,1,1])` → reduce → `(a,4) (b,3) (c,4)`; по сети передаётся 8 пар вместо 11.

## 15. Ещё две важные детали
- **Barrier между map и reduce**: reduce tasks ждут завершения всех map tasks, но могут начать **копировать промежуточные данные раньше**.
  - EN: *Barrier between map and reduce phases. Reduce tasks wait until map tasks are finished. But can begin copying intermediate data earlier*
- Данные **локально упорядочены по ключам** перед reduce, но **нет порядка между reducers** (если не использовать специальный partitioner); **по значениям данные никогда не сортируются**.
  - EN: *Data is locally ordered by keys before reduce operation is performed. But no enforced ordering across reducers, unless using a specially designed partitioner! Data is never ordered by values*

## 16. Hadoop processing model
(по Dean and Ghemawat, OSDI 2004)
1. User Program **submit** job → Master.
2. Master **schedule map** и **schedule reduce** — назначает workers.
3. Map workers **read** свои splits (split 0…4) входных файлов.
4. Map workers делают **local write** промежуточных файлов (**на локальный диск**).
5. Reduce workers делают **remote read** промежуточных файлов.
6. Reduce workers **write output** (output file 0, 1, …).
- Фазы: Input files → Map phase → Intermediate files (local disk) → Reduce phase → Output files.
  - EN: *Input files, Map phase, Intermediate files (on local disk), Reduce phase, Output files*

## 17. От MapReduce к MPI
- **Map** — локальное вычисление на «локальных» данных.
- **Map key** определяет, какой «процесс» получит выход map — аналог process ID, но фактически это **partition ID**.
  - EN: *Map key: define which "process" receives map output. Similar to defining Process ID, but we are rather dealing with Partition ID*
- **Shuffle** между Map и Reduce — scatter данных, аналог **all-to-all scatter/gather**.
  - EN: *Shuffle between Map & Reduce: Scatter data. Similar to all-to-all scatter/gather operation*
- **Reduce** — пользовательская агрегирующая функция над партицией.

## 18. Hadoop MapReduce v1 architecture
- **Master node**: **jobtracker** (job submission node; принимает MapReduce job от клиента) и **namenode daemon**.
- **Slave nodes**: **tasktracker** (запускает task instances) + **datanode daemon** поверх Linux file system.
- Вычисления и хранение на одних и тех же узлах ⇒ data locality.
- **[доп.]** Недостаток v1: jobtracker совмещает управление ресурсами и жизненным циклом всех jobs ⇒ узкое место по масштабируемости, только MapReduce.

## 19. YARN (MapReduce NextGen, MRv2)
- Введён в **hadoop-0.23**. Две главные функции JobTracker разделены на отдельные компоненты: **resource management** и **job life-cycle management**.
  - EN: *Divides two major functions of the JobTracker into separate components: resource management, job life-cycle management*
- Application — либо одна классическая MapReduce job, либо **DAG** таких jobs.
  - EN: *An application is either a single job in the sense of classic MapReduce jobs or a Directed Acyclic Graph (DAG) of such jobs*
- Компоненты:
  - **ResourceManager** — распределяет ресурсы между всеми приложениями; два компонента: **Scheduler** и **ApplicationsManager**.
    - EN: *ResourceManager: Arbitrates resources among all the applications in the system. Has two main components: Scheduler and ApplicationsManager*
  - **NodeManager** — per-machine slave; запускает containers приложений, мониторит их потребление ресурсов.
    - EN: *NodeManager: Per-machine slave. Responsible for launching the applications' containers, monitoring their resource usage*
  - **ApplicationMaster** — (свой на каждое приложение) запрашивает подходящие containers у Scheduler, отслеживает их статус и прогресс.
    - EN: *ApplicationMaster: Negotiate appropriate resource containers from the Scheduler, tracking their status and monitoring for progress*
  - **Container** — единица выделения ресурсов (memory, cpu, disk, network и т.п.) для выполнения конкретной задачи приложения.
    - EN: *Container: Unit of allocation incorporating resource elements such as memory, cpu, disk, network etc. To execute a specific task of the application*
- Параллельные frameworks на YARN: **MPICH-yarn** (MPI в Hadoop-кластере), **MPI-YARN** (лёгкий запуск MPI на YARN), **NEWT** (resilient **BSP** framework для итеративных алгоритмов).

## 20. Преимущества и проблемы Hadoop MapReduce
**Advantages:**
- простая, но мощная модель программирования;
  - EN: *Simple, but powerful programming model*
- масштабируется на петабайты: Google — сортировка 1 PB (10 трлн 100-байтовых записей) за 6 ч 2 мин на 4000 компьютерах; Yahoo! — 16.25 ч на 3800 компьютерах;
  - EN: *Scales to handle petabyte+ workloads*
- инкрементальный рост производительности при добавлении узлов;
  - EN: *Incremental performance improvement with more nodes*
- прозрачно обрабатывает отказы, но с потерей производительности.
  - EN: *Seamlessly handles failures, but with performance penalties*

**Issues:**
- **Не подходит для итеративных CPU-intensive приложений**: данные должны храниться на диске, нет способа кешировать данные между последовательными MapReduce jobs ⇒ плохо для iterative algorithms, graph processing, machine learning.
  - EN: *Not suitable for Iterative CPU-intensive applications! Data must be stored on Disk. No way to cache data between recursive MapReduce jobs*
- Часто не используется напрямую: низкоуровневый Java-код писать долго; нужна большая экспертиза для оптимизации; медленное прототипирование, много custom кода; сложно управлять цепочками jobs.
  - EN: *MapReduce is often not used directly, because: writing low level Java MapReduce code is slow, need a lot of expertise to optimize, prototyping is slow, hard to manage more complex MapReduce job chains*
- Расширения: **Apache Hive, Pig, Spark**.
