# Карточки — Лекция 12: Parallel data structures and Apache Spark

<details>
<summary><b>Q:</b> Какие преимущества даёт Hadoop MapReduce? / *What are the advantages of Hadoop MapReduce?*</summary>

MapReduce = Map, GroupBy, Sort, Reduce; создан для Big Data. Даёт distributed file system (HDFS), high scalability, automatic parallelization, automatic fault recovery (данные реплицированы, упавшие tasks перезапускаются на других узлах).

**EN:** MapReduce = Map, GroupBy, Sort, Reduce, designed for Big Data processing. It provides a distributed file system, high scalability, automatic parallelization and automatic fault recovery: data is replicated and failed tasks are re-executed on other nodes.

</details>

<details>
<summary><b>Q:</b> Почему MapReduce часто не используют напрямую? / *Why is MapReduce often not used directly?*</summary>

- Не подходит для prototyping.
- Много custom code даже для простых задач.
- Нужна большая экспертиза для оптимизации.
- Трудно управлять сложными цепочками MapReduce jobs.

**EN:** MapReduce is often not used directly, because it is not suitable for prototyping, a lot of custom code is required even for the simplest tasks, it needs a lot of expertise to optimize MapReduce applications, and it is difficult to manage more complex MapReduce chains.

</details>

<details>
<summary><b>Q:</b> В чём проблема disk-based обработки в Hadoop MapReduce? / *What is the problem with disk-based processing in Hadoop MapReduce?*</summary>

Все input, intermediate и output данные пишутся на диск; даже сильно уменьшенные данные нельзя держать в памяти между Map и Reduce. Поэтому плохо подходят iterative algorithms, graph processing, machine learning — каждая итерация читает/пишет HDFS.

**EN:** In Hadoop MapReduce all input, intermediate and output data must be written to disk; even if data is significantly reduced, it can not be kept in memory between Map and Reduce tasks. So Hadoop MapReduce is not suitable for iterative algorithms, graph processing, machine learning.

</details>

<details>
<summary><b>Q:</b> Какие ограничения и сложности у in-memory processing? / *What are the limitations and difficulties of in-memory processing?*</summary>

- Данные должны помещаться в collective memory кластера.
- Всё равно нужен диск: если не помещается в память и для fault tolerance.
- Fault tolerance сложнее: если данные только в памяти, сбой затрагивает всё приложение; в Hadoop input реплицирован в HDFS и затронута только последняя Map/Reduce task.

**EN:** Data must fit into the collective memory of the cluster, and it should still support keeping data on disk when it would not fit into memory and for fault tolerance. Fault tolerance is more complicated: the whole application is affected when data is only kept in memory, while in Hadoop input data is replicated in HDFS and only the last Map or Reduce task is affected.

</details>

<details>
<summary><b>Q:</b> Что такое Apache Spark? Ключевые идеи. / *What is Apache Spark? What are its key ideas?*</summary>

MapReduce-like **in-memory** data processing framework. Операции шире Map/Reduce: Map, Join, Cogroup, Filter, Distinct, Union, Sample, ReduceByKey… **DAG task execution engine** (больше контроля над execution flow). Абстракция **RDD**: input загружается в RDD, к нему применяются transformations и UDF. Языки Scala, Java, Python, R; интеграция с YARN и HDFS.

**EN:** Spark is a MapReduce-like in-memory data processing framework that goes from Map and Reduce to Map, Join, Co-group, Filter, Distinct, Union, Sample, ReduceByKey, etc. It is a directed acyclic graph (DAG) task execution engine, so users have more control over the execution flow, and it uses the Resilient Distributed Datasets (RDD) abstraction: input data is loaded into RDD and RDD transformations and user defined functions are applied.

</details>

<details>
<summary><b>Q:</b> Что такое RDD и каковы его свойства? / *What is an RDD, and what are its properties?*</summary>

Resilient Distributed Dataset — коллекция data objects, распределённая по кластеру, хранится в RAM или на диске, **immutable/read-only**, строится через parallel transformations, **автоматически восстанавливается** при сбоях (по lineage).

**EN:** Resilient Distributed Datasets are collections of data objects, distributed across the cluster, stored in RAM or Disk, immutable / read-only, built through parallel transformations and automatically rebuilt on failures.

</details>

<details>
<summary><b>Q:</b> Как устроен RDD внутри? / *How is an RDD structured internally?*</summary>

RDD содержит rows; rows разбиты на **partitions**; partitions распределены между узлами кластера. Row — tuple of records (как в Apache Pig), допускаются nested data structures. Transformation (например Map) выполняется как task на каждой partition и даёт новый RDD.

**EN:** An RDD contains a number of rows, rows are divided into partitions, and partitions are distributed between nodes in the cluster. A row is a tuple of records similarly to Apache Pig and can contain nested data structures.

</details>

<details>
<summary><b>Q:</b> Опишите Spark DAG execution flow. / *Describe the Spark DAG execution flow.*</summary>

Storage blocks → load → RDD → transformations (локально по partitions) → **shuffle** → … → co-partitioned join (без shuffle) → transformations → **action** → результаты partitions собираются в **Driver** как final result.

**EN:** Data is loaded from storage blocks into an RDD, transformations run on each partition, some steps require a shuffle while a co-partitioned join needs no shuffle, and finally an action collects the results of the partitions into the Driver as the final result. **[доп.]**

</details>

<details>
<summary><b>Q:</b> Как в Spark представлены (Key, Value) данные и что делать с длинными tuples? / *How is (Key, Value) data represented in Spark, and what do you do with longer tuples?*</summary>

Records — tuples; двухэлементный tuple — (Key, Value), как в MapReduce. Операции `...ByKey` (например `groupByKey()`) требуют такой структуры. Для длинных tuples: составные ключи/значения (`("Tartu;programmer", "4000;7")`) или перестройка через `map()`: `data.map(lambda tri: (tri[0], (tri[1], tri[2])))`.

**EN:** Records inside Spark RDD are structured as tuples, and a two element tuple is a special type of (Key, Value) structure, similar to MapReduce; some operations such as GroupByKey() require this structure. In such cases combined keys or values can be used, or if the input RDD contains longer tuples we need to restructure the RDD using a map() operation.

</details>

<details>
<summary><b>Q:</b> Чем Spark на Java неудобнее Python? / *Why is Spark in Java less convenient than Python?*</summary>

Много boilerplate кода для типов данных и функций; отдельные классы для каждой длины tuple (`Tuple2`…`Tuple9`, доступ `pair._1`). До Java 8 нет lambda — нужны интерфейсы `Function`, `Function2`, `FlatMapFunction`, `PairFunction`. В Java 8: `pairs.reduceByKey((a, b) -> a + b)`.

**EN:** Java needs a lot of additional boilerplate code related to data and function types, and there are different classes for each Tuple length (Tuple2, ..., Tuple9). In Java 8 you can use lambda functions, but in older Java you must use predefined function interfaces such as Function, Function2, FlatMapFunction, PairFunction.

</details>

<details>
<summary><b>Q:</b> Напишите WordCount на Spark Python API и объясните каждый шаг. / *Write WordCount in Spark's Python API and explain each step.*</summary>

```python
lines = spark.textFile(input_folder)
words = lines.flatMap(lambda line: line.split() )
pairs = words.map(lambda word: (word, 1) )
wordCounts = pairs.reduceByKey(lambda a, b: a + b )
```
textFile — загрузить строки в RDD; flatMap — строку в несколько слов; map — слово в (word, 1); reduceByKey — суммировать единицы по каждому слову (с shuffle).

**EN:** textFile loads the lines into an RDD, flatMap splits each line into words (one input gives multiple output tuples), map turns each word into a (word, 1) pair, and reduceByKey sums the values for each word with the aggregation function lambda a, b: a + b.

</details>

<details>
<summary><b>Q:</b> Как WordCount проходит по partitions (RDD transformations in WordCount)? / *How does WordCount go through partitions (RDD transformations in WordCount)?*</summary>

HDFS blocks → `textFile()` → Lines RDD → `flatMap()` → Words RDD → `mapToPair()` → Pairs RDD → `reduceByKey()` → WordCounts RDD → `saveAsTextFile()` → HDFS. Блок ↔ partition один к одному; первые шаги локальны в каждой partition, только reduceByKey делает **shuffle** между partitions.

**EN:** HDFS blocks are read with textFile() into the Lines RDD, then flatMap() gives the Words RDD, mapToPair() the Pairs RDD, reduceByKey() the WordCounts RDD, and saveAsTextFile() writes the output to HDFS. Each block maps to one partition, the first steps are local to each partition, and only reduceByKey shuffles data between partitions. **[доп.]**

</details>

<details>
<summary><b>Q:</b> Чем отличаются Actions и Transformations? / *What is the difference between Actions and Transformations?*</summary>

- **Actions**: создать RDD, сохранить RDD, извлечь данные из RDD в driver (collect, take, count, reduce, saveAs…).
- **Transformations**: преобразуют RDD в **новый** RDD, применяют UDF (map, flatMap, filter, reduceByKey, join…).
- **[доп.]** Transformations lazy — строят DAG; вычисление запускает action.

**EN:** Actions are creating RDD's, storing RDD's and extracting data from RDD. Transformations restructure or transform RDDs into new RDDs and apply user defined functions; Spark uses lazy evaluation, so computation starts only when an action is called.

</details>

<details>
<summary><b>Q:</b> Опишите process flow Spark-приложения. / *Describe the process flow of a Spark application.*</summary>

Data Source (Hadoop, Mesos, file system; можно несколько) → RDD → Transformations (сколько угодно, над одним или несколькими RDD) → Action (извлечь результат) → Results.

**EN:** Data is read from a data source (Hadoop, Mesos, file system) into an RDD, any number of transformations are applied on one or several RDDs, and an action extracts the results. **[доп.]**

</details>

<details>
<summary><b>Q:</b> Как загрузить данные в RDD? / *How do you load data into an RDD?*</summary>

- Из памяти driver: `sc.parallelize(dataset, slices)` — slices = число partitions.
- Из файлов: `sc.textFile("file.txt")`, `sc.textFile("directory/*.txt")`, `sc.textFile("hdfs://xxx:9000/path/file")`.

**EN:** Local data directly from memory with sc.parallelize(dataset, slices), where slices is the number of partitions, and external data from HDFS or the local file system with sc.textFile("file.txt"), sc.textFile("directory/*.txt") or an hdfs:// path.

</details>

<details>
<summary><b>Q:</b> Как сохранить RDD и как извлечь данные в driver? / *How do you store an RDD and extract data into the driver?*</summary>

Сохранение: `saveAsTextFile`, `saveAsObjectFile`, `saveAsHadoopFile` (например SequenceFile). Извлечение в память driver: `collect()` — весь RDD списком, `first()` — первый элемент, `take(n)` — первые n. **[доп.]** `collect()` на большом RDD может не поместиться в память driver.

**EN:** Storing data uses saveAsTextFile, saveAsObjectFile or saveAsHadoopFile. To extract data out of a distributed RDD object into driver program memory: Collect() retrieves the whole RDD content as a list, First() takes the first element and Take(n) takes the n first elements as a list.

</details>

<details>
<summary><b>Q:</b> Что такое broadcast и когда он нужен? / *What is broadcast, and when is it needed?*</summary>

`sc.broadcast(data)` рассылает данные на каждый узел, они доступны внутри Spark functions. Для очень маленьких данных можно глобальную переменную, но при > 1 MB это неэффективно. Spark использует **Torrent protocol** для рассылки. **[доп.]** Глобальная переменная уходит с closure каждой task, broadcast — один раз на узел.

**EN:** Broadcast shares data to every node in the Spark cluster, which can then be accessed inside Spark functions. You do not have to use broadcast if data is very small, but a global variable is inefficient when the passed along data is larger (> 1MB); Spark uses the Torrent protocol to optimize broadcast data distribution.

</details>

<details>
<summary><b>Q:</b> Назовите actions reduce, count, countByKey. / *Describe the actions reduce, count, countByKey.*</summary>

`reduce(func)` — агрегирующая функция по всем tuples RDD; `count()` — число элементов; `countByKey()` — число значений для каждого уникального ключа.

**EN:** reduce(func) applies an aggregation function to all tuples in RDD, count() counts the number of elements in RDD, and countByKey() counts values for each unique key.

</details>

<details>
<summary><b>Q:</b> Map vs FlatMap? / *Map vs FlatMap?*</summary>

- **Map**: UDF к каждому tuple → ровно один output tuple (`words.map(lambda word: (word, 1))`).
- **FlatMap**: тоже к каждому tuple, но UDF возвращает **список**, каждый элемент — отдельный tuple нового RDD (`lines.flatMap(lambda line: line.split())`).

**EN:** Map applies a user defined function to every tuple in RDD. FlatMap is similar to Map, applied to each tuple in RDD, but can result in multiple output tuples: the user defined function has to return a list, and each element in the output list results in a new tuple inside the resulting RDD.

</details>

<details>
<summary><b>Q:</b> Перечислите другие map-like transformations. / *List other map-like transformations.*</summary>

`sample(withReplacement, fraction, seed)`, `distinct([numTasks])`, `union(otherDataset)`, `filter(func)`.

**EN:** Other map-like transformations are sample(withReplacement, fraction, seed), distinct([numTasks]), union(otherDataset) and filter(func).

</details>

<details>
<summary><b>Q:</b> Что делает groupByKey и почему его стоит избегать? / *What does groupByKey do, and why should it be avoided?*</summary>

Группирует все значения RDD по первому элементу tuple (ключу), результат — nested RDD (ключ → коллекция значений). Такая перестройка неэффективна; лучше `reduceByKey` или `aggregateByKey`, которые сразу применяют агрегацию. **[доп.]** groupByKey гонит все значения по сети в shuffle.

**EN:** GroupByKey restructures the RDD by grouping all the values, using the first value inside the RDD tuples as the grouping key, and results in a nested RDD. Such restructuring is inefficient and should be avoided if possible: it is better to use reduceByKey or aggregateByKey, which automatically apply an aggregation function on the grouped data.

</details>

<details>
<summary><b>Q:</b> Как работает reduceByKey? / *How does reduceByKey work?*</summary>

Группирует tuples по первому полю, применяет UDF-агрегацию ко всем значениям группы, выдаёт **один tuple на группу**. Логически = `groupByKey()` + вложенный `reduce(UDF)`. **[доп.]** Сначала частично агрегирует на каждой partition (combiner), поэтому shuffle меньше.

**EN:** ReduceByKey groups all tuples in RDD by the first field in the tuple, applies a user defined aggregation function to all tuples inside a group and outputs a single tuple for each group. ReduceByKey() applies GroupByKey() together with a nested Reduce(UDF).

</details>

<details>
<summary><b>Q:</b> Что делают join и cogroup? / *What do join and cogroup do?*</summary>

Для (K, V) и (K, W):
- `join` → (K, (V, W)) — все пары элементов для каждого ключа;
- `cogroup` → (K, Seq[V], Seq[W]).

**EN:** join(otherDataset), when called on datasets of type (K, V) and (K, W), returns a dataset of (K, (V, W)) pairs with all pairs of elements for each key. cogroup(otherDataset) on the same types returns a dataset of (K, Seq[V], Seq[W]) tuples.

</details>

<details>
<summary><b>Q:</b> Чем различается tuple unpacking в Python 2 и Python 3 в Spark? / *How does tuple unpacking differ between Python 2 and Python 3 in Spark?*</summary>

Python 2: `data.map(lambda (a, b, c) : (a, (b, c)))`. Python 3 не разрешает распаковку в аргументах lambda: `data.map(lambda tri: (tri[0], (tri[1], tri[2])))`.

**EN:** In Python 2 tuples can be unpacked in the lambda arguments, data.map(lambda (a, b, c) : (a, (b, c))). In Python 3 this is not allowed, so indexes are used: data.map(lambda tri: (tri[0], (tri[1], tri[2]))).

</details>

<details>
<summary><b>Q:</b> Как число partitions влияет на параллелизм? / *How does the number of partitions affect parallelism?*</summary>

Partitions делятся между workers. В кластере из 50 workers: 1 partition — операции не параллелятся; 200 partitions — по 4 на worker. Рекомендуется **2–4 partitions на CPU**. Для (K, V) keyspace партиционируется автоматически; число можно задать: `sc.textFile(path, 10)`.

**EN:** Spark RDD partitions are the natural unit of data blocks and are divided between concurrent workers. In a Spark cluster with 50 workers, if RDD contains 1 partition, operations are not parallelized, and if it contains 200 partitions, every worker gets 4; 2-4 partitions for each CPU is suggested.

</details>

<details>
<summary><b>Q:</b> Как перенести MPI-подход на Spark? / *How do you move an MPI approach to Spark?*</summary>

- Partitions ≈ MPI processes (N workers vs M partitions).
- Данные, которые должны быть вместе (соседние блоки матрицы), — одинаковый Key или custom partitioner.
- Локальные вычисления — `map()`/`mapPartitions()`.
- Вместо сообщений: пересчитать ключи и перемешать records (k-means), или вычислить «сообщения» как RDD и join по ключам с предыдущим RDD.

**EN:** Think of Spark partitions as MPI processes; when data needs to be located together, assign the same Key or write a custom partitioner function. Use Spark Map() or mapPartitions() instead of MPI local computations, and instead of sending messages recompute keys to shuffle all records, or compute new "messages" as an RDD and join them by keys into the previous RDD.

</details>

<details>
<summary><b>Q:</b> Почему не стоит без нужды использовать ...ByKey операции? / *Why should ...ByKey operations not be used without need?*</summary>

Все `...ByKey` включают **repartitioning by key** (shuffle). Если данные не нужно перераспределять, агрегировать внутри уже существующих partitions можно `map()` или `mapPartitions()`.

**EN:** Avoid reduceByKey and other ByKey operations when data does not actually need to be repartitioned, because ByKey operations include repartitioning by key. map() or mapPartitions() can be used to aggregate values inside already existing partitions.

</details>

<details>
<summary><b>Q:</b> Что такое lazy evaluation и зачем persist/cache? / *What is lazy evaluation, and why use persist/cache?*</summary>

Spark вычисляет лениво и может отбрасывать промежуточные RDD для экономии памяти. `rdd.persist(StorageLevel.MEMORY_ONLY)` заставляет кэшировать RDD после первого вычисления. Нужно, когда RDD используется **несколько раз** — иначе он пересчитывается заново (итеративные алгоритмы).

**EN:** Spark uses lazy evaluation, and intermediate RDD's may be discarded to optimize memory consumption. persist(StorageLevel.MEMORY_ONLY) forces the RDD to be cached in memory after the first time it is computed; caching should be used when an RDD is accessed multiple times.

</details>

<details>
<summary><b>Q:</b> Перечислите persistence levels. / *List the persistence levels.*</summary>

`DISK_ONLY`, `MEMORY_ONLY`, `MEMORY_AND_DISK`, `MEMORY_ONLY_SER` (serialized: компактнее, но больше CPU), `MEMORY_ONLY_2` (реплика на 2 executors).

**EN:** DISK_ONLY, MEMORY_ONLY, MEMORY_AND_DISK, MEMORY_ONLY_SER (more efficient, but uses more CPU) and MEMORY_ONLY_2 (replicates data on 2 executors).

</details>

<details>
<summary><b>Q:</b> Почему fault recovery сложнее в in-memory frameworks? / *Why is fault recovery more complicated in in-memory frameworks?*</summary>

В Spark реплицирован в HDFS только исходный input; промежуточные данные в памяти теряются при сбое узла. В Hadoop MR все данные между шагами в HDFS, упавшую task легко повторить. Повтор долгих задач в больших кластерах дорог.

**EN:** In Spark only the initial input data is replicated on HDFS, while Hadoop MR data is replicated in HDFS, so failed tasks can easily be repeated. Faults are inevitable in large clusters, and repeating long-running tasks can be costly.

</details>

<details>
<summary><b>Q:</b> Что такое checkpointing, плюсы и минусы? / *What is checkpointing? What are its pros and cons?*</summary>

Процессы периодически сохраняют свою память в persistent storage; при сбое (обычно все) восстанавливаются с последнего checkpoint. Используется для долгих in-memory приложений. Минус — снижает эффективность **даже без сбоев** (нужен consistent snapshot).

**EN:** Checkpointing is typically used for long running in-memory distributed applications: processes periodically store their memory into persistent disk storage, and if something fails, processes (usually all) restore their state from the previous checkpoint. It can affect the efficiency of the application even if no fault occurs.

</details>

<details>
<summary><b>Q:</b> Что такое lineage и как Spark восстанавливает потерянные данные? / *What is lineage, and how does Spark recover lost data?*</summary>

Lineage — история RDD: для каждой partition хранится, какие функции применялись и какие input partitions участвовали. Потерянные partitions **перевычисляются** по lineage из последних доступных partitions. Нет затрат, если ничего не падает.

**EN:** Lineage is the history of RDDs: Spark keeps track of each RDD partition's lineage, what functions were applied to produce it and which input data partitions were involved. Lost RDD partitions are rebuilt according to lineage using the latest still available partitions, with no performance cost if nothing fails.

</details>

<details>
<summary><b>Q:</b> Checkpointing vs Lineage — сравните; почему лучше вместе? / *Compare checkpointing and lineage. Why is it better to use them together?*</summary>

Checkpointing — постоянная цена (snapshot), быстрое восстановление. Lineage — бесплатен без сбоев, но восстановление = пересчёт, цепочка может быть длинной. Вместе: пересчитываются только блоки после последнего checkpoint.

**EN:** Checkpointing requires consistent snapshotting, which affects performance, while lineage has no performance cost if nothing fails but has to recompute lost partitions. The best result is achieved together with checkpointing: only the blocks since the last checkpoint must be recomputed.

</details>

<details>
<summary><b>Q:</b> Почему Spark может использовать lineage для fault tolerance? / *Why can Spark use lineage for fault tolerance?*</summary>

RDD immutable, а transformations **coarse-grained** (одна функция ко всему набору данных), поэтому достаточно хранить граф операций, а не сами данные, и детерминированно пересчитать потерянную partition.

**EN:** Spark achieves fault tolerance by providing coarse-grained operations and tracking lineage. Because RDDs are immutable and each transformation applies one function to the whole dataset, it is enough to store the graph of operations instead of the data itself.

</details>

<details>
<summary><b>Q:</b> Опишите архитектуру Spark на кластере (YARN). / *Describe the Spark architecture on a cluster (YARN).*</summary>

Driver Program с **SparkContext** ↔ **Cluster Manager** ↔ Worker Nodes. На каждом worker — **Executor** с Cache и Tasks; driver взаимодействует с executors напрямую.

**EN:** The Driver Program with the SparkContext talks to the Cluster Manager, which manages Worker Nodes. Each worker node runs an Executor with a Cache and several Tasks, and the driver communicates with the executors directly.

</details>

<details>
<summary><b>Q:</b> Client mode vs Cluster mode при запуске на YARN? / *Client mode vs cluster mode when running on YARN?*</summary>

- Client mode: Spark Driver работает в клиентском приложении, шлёт команды в Spark Application Master (YARN Container), тот запрашивает ресурсы у YARN Resource Manager и запускает Executors в контейнерах NodeManager.
- Cluster mode: клиент только запускает приложение; **Driver внутри Application Master** на кластере.

**EN:** In client mode the Spark Driver runs in the client application and sends application commands to the Spark Application Master in a YARN Container, which requests resources from the YARN Resource Manager and launches Spark Executors. In cluster mode the client only launches the application, and the Spark Driver runs inside the Spark Application Master on the cluster. **[доп.]**

</details>

<details>
<summary><b>Q:</b> Опишите execution flow: RDD Objects → DAGScheduler → TaskScheduler → Worker. / *Describe the execution flow: RDD Objects, DAGScheduler, TaskScheduler, Worker.*</summary>

1. RDD Objects: строится operator DAG (`rdd1.join(rdd2).groupBy(...).filter(...)`).
2. DAGScheduler: разбивает граф на **stages** of tasks, отправляет stage когда готов; agnostic to operators.
3. TaskScheduler: запускает tasks через cluster manager, повторяет failed/straggling tasks; не знает о stages (stage failed → DAGScheduler).
4. Worker: выполняет tasks в threads, хранит и отдаёт blocks (Block manager).

**EN:** RDD Objects build the operator DAG; the DAGScheduler splits the graph into stages of tasks and submits each stage as ready (agnostic to operators); the TaskScheduler launches tasks via the cluster manager and retries failed or straggling tasks (doesn't know about stages); the Worker executes tasks and stores and serves blocks.

</details>

<details>
<summary><b>Q:</b> Какие встроенные расширения есть у Spark? / *What built-in extensions does Spark have?*</summary>

Spark SQL (как Pig/Hive), DataFrames, Spark Streaming и Structured Streaming, GraphX и GraphFrames, MLlib, SparkR.

**EN:** Spark SQL (seamlessly mix SQL queries with Spark programs, similar to Pig and Hive), Spark DataFrames, Spark Streaming and Structured Streaming, GraphX (API for parallel graph computations) and GraphFrames, MLlib (machine learning library) and SparkR.

</details>

<details>
<summary><b>Q:</b> Преимущества и недостатки Spark? / *What are the advantages and disadvantages of Spark?*</summary>

- Плюсы: намного быстрее Hadoop, **если данные помещаются в collective memory**; Scala/Java/Python/R; много встроенных расширений; постоянно развивается; хорош для вычислительно сложных алгоритмов на medium-to-large данных.
- Минусы: если данные не помещаются в память — теряет большинство преимуществ; трудно отслеживать распределение данных; Java boilerplate; сохранение в text files очень медленное.

**EN:** Spark is much faster than Hadoop IF data fits into the collective memory, supports more programming languages, has a lot of built-in extensions and is well suitable for computationally complex algorithms processing medium-to-large scale data. If data does not fit into the collective memory, it loses most of its advantages over Hadoop MapReduce; it is also difficult to keep track of how (well) the data is distributed, and saving as text files can be very slow.

</details>

<details>
<summary><b>Q:</b> Когда выбирать MapReduce, а когда Spark? / *When should you choose MapReduce, and when Spark?*</summary>

MapReduce — когда данные не помещаются в collective memory кластера (упростить — Pig/Hive). Иначе Spark: в целом намного быстрее, удобен для prototyping, UDF подключаются на лету. В обоих случаях всё автоматически распараллеливается и выполняется на кластере.

**EN:** Use MapReduce when dealing with large data that does not fit into the collective memory of the cluster; otherwise it is best to use Spark, because it is much faster in general and prototyping is convenient. Whether you choose MapReduce, Pig, Hive or Spark, everything is automatically parallelized in the background and can be executed in computer clusters.

</details>
