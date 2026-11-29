# Лекция 12: Parallel data structures and Apache Spark

Слайды: spark2026.pdf (Pelle Jakovits)

## 1. MapReduce и его ограничения
- **MapReduce model**: Map → (GroupBy, Sort) → Reduce; данные хранятся в **HDFS** (Hadoop Distributed File System) — storage, distribution и **replication**.
  - EN: *HDFS is used for data storage, distribution and replication*
- Преимущества Hadoop MapReduce (MapReduce = Map, GroupBy, Sort, Reduce), создан для Big Data:
  - EN: *MapReduce = Map, GroupBy, Sort, Reduce. Designed for Big Data processing. Provides distributed file system, high scalability, automatic parallelization, automatic fault recovery: data is replicated, failed tasks are re-executed on other nodes*
  - distributed file system;
  - high scalability;
  - automatic parallelization;
  - automatic fault recovery: данные реплицированы, упавшие tasks перезапускаются на других узлах.
- **Is MapReduce sufficient?** Один из самых используемых Big Data frameworks, но напрямую его часто не используют, потому что:
  - EN: *MapReduce is often not used directly, because: it is not suitable for prototyping, a lot of custom code required even for the simplest tasks, need a lot of expertise to optimize MapReduce applications, difficult to manage more complex MapReduce chains*
  - не подходит для **prototyping**;
  - много custom code даже для простейших задач;
  - нужна большая экспертиза для оптимизации;
  - сложно управлять длинными **цепочками** MapReduce jobs.

## 2. Disk-based vs In-Memory processing
- В Hadoop MapReduce **все** input, intermediate и output данные пишутся на **диск**; даже если данные сильно уменьшились, их нельзя держать в памяти между Map и Reduce.
  - EN: *In Hadoop MapReduce all input, intermediate and output data must be written to disk. Even if data significantly reduced, it can not be kept in memory between Map and Reduce tasks*
- MapReduce плохо подходит для **iterative algorithms, graph processing, machine learning** — каждая итерация = новая job с чтением/записью HDFS.
  - EN: *Hadoop MapReduce is not suitable for all types of algorithms: iterative algorithms, graph processing, machine learning*
- **In-memory processing**: держать данные в памяти (keep data in memory) между операциями; input/output по-прежнему можно брать из/писать в HDFS. Выигрывают вычислительно сложные приложения.
  - EN: *Keep data in memory between data processing operations. Input & Output can be disk based file storage systems like HDFS. Computationally complex applications benefit from keeping intermediate data in memory*
- Ограничения in-memory:
  - данные должны помещаться в **collective memory** кластера;
    - EN: *Data must fit into the collective memory of the cluster*
  - всё равно нужна поддержка диска — если не помещается в память и для fault tolerance;
    - EN: *Should still support keeping data in disk: when it would not fit into memory, for fault tolerance*
  - **fault tolerance сложнее**: если данные только в памяти, сбой затрагивает всё приложение; в Hadoop input реплицирован в HDFS, и затронута только последняя Map или Reduce task.
    - EN: *Fault tolerance is more complicated. The whole application is affected when data is only kept in memory. In Hadoop, input data is replicated in HDFS and readily available, only the last Map or Reduce task is affected*

## 3. Apache Spark — обзор
- **MapReduce-like in-memory** data processing framework.
- Вместо только Map & Reduce — Map, Join, Cogroup, Filter, Distinct, Union, Sample, ReduceByKey и т.д.
- **DAG** (directed acyclic graph) **task execution engine** — пользователь больше контролирует execution flow.
  - EN: *Directed acyclic graph (DAG) task execution engine. Users have more control over the data processing execution flow*
- Абстракция **RDD** (Resilient Distributed Datasets): input загружается в RDD, к нему применяются RDD transformations и **UDF** (user defined functions).
  - EN: *Uses Resilient Distributed Datasets (RDD) abstraction. Input data is load into RDD. RDD transformations and user defined functions are applied to define data processing applications*
- Больше, чем замена MapReduce:
  - EN: *More than just a replacement for MapReduce: Spark works with Scala, Java, Python and R, extended with built-in tools for SQL queries, stream processing, ML and graph processing. Integrated with Hadoop Yarn and HDFS*
  - языки: **Scala, Java, Python, R**;
  - встроенные инструменты для SQL, stream processing, ML, graph processing;
  - интеграция с **Hadoop YARN и HDFS**;
  - есть во всех крупных облаках (IBM Cloud, AWS, Google Cloud, Azure) рядом с Hadoop MapReduce.

## 4. Resilient Distributed Datasets (RDD)
- Свойства RDD:
  - EN: *Resilient Distributed Datasets: collections of data objects, distributed across cluster, stored in RAM or Disk, immutable / read-only, built through parallel transformations, automatically rebuilt on failures*
  - коллекция data objects;
  - **distributed** по кластеру;
  - хранится в **RAM или на диске**;
  - **immutable / read-only**;
  - строится через **parallel transformations**;
  - **автоматически восстанавливается** при сбоях (automatically rebuilt on failures).
- Структура:
  - EN: *Structure of RDDs: contains a number of rows, rows are divided into partitions, partitions are distributed between nodes in the cluster, row is a tuple of records similarly to Apache Pig, can contain nested data structures*
  - содержит **rows**; rows разбиты на **partitions**; partitions распределены между узлами;
  - row — **tuple** of records (как в Apache Pig); допускаются nested data structures.
- **Spark execution flow** (схема): RDD = список records → разбит на partitions на Node 1/Node 2 → на каждой partition выполняется transformation task (например Map), partition обрабатывается по отдельным records → результат — **новый RDD**.
- **Spark DAG execution flow** (схема): Storage blocks → `load` → RDD → transformations → **shuffle** → … → co-partitioned join (**no shuffle**) → transformations → **action** → результаты собираются в **Driver** (final result).

## 5. Tuples и (Key, Value)
- Records в RDD — tuples: `("tartu", "programmer", 4000, 7)`, `("A dog jumped over a fence")`.
  - EN: *Records inside Spark RDD are structured as tuples*
- Двухэлементный tuple — особый случай **(Key, Value)**, как в MapReduce. Некоторые операции требуют такой структуры (например `GroupByKey()`).
  - EN: *A two element tuple is a special type of (Key, Value) structure, similar to MapReduce. Some Spark operations require input RDD to be of this structure (E.g., GroupByKey())*
- Тогда используют составные ключи/значения: `("Tartu;programmer", 4000)`, `("Tartu;programmer", "4000;7")`.
  - EN: *In such cases, combined keys or values can be used*

## 6. Spark API: Java и Python, WordCount
- **Java**: много boilerplate, связанного с типами данных и функций; отдельные классы для tuple каждой длины (`Tuple2` … `Tuple9`):
  - EN: *A lot of additional boilerplate code related to data and function types. There are different classes for each Tuple length (Tuple2, ... , Tuple9)*
```java
Tuple2 pair = new Tuple2(a, b);
pair._1 // => a
pair._2 // => b
```
- В Java 8 — lambda:
```java
JavaPairRDD<String, Integer> counts = pairs.reduceByKey((a, b) -> a + b);
```
- В старой Java — predefined function interfaces: `Function, Function2, Function3`, `FlatMapFunction`, `PairFunction`.
- Java 7 WordCount:
```java
JavaRDD<String> lines = ctx.textFile(input_folder);

JavaRDD<String> words = lines.flatMap(
 new FlatMapFunction<String, String>() {
         public Iterable<String> call(String line) {
             return Arrays.asList(line.split(" "));
}});

JavaPairRDD<String, Integer> ones = words.mapToPair(
 new PairFunction<String, String, Integer>() {
         public Tuple2<String, Integer> call(String word) {
             return new Tuple2<String, Integer>(word, 1);
}});

JavaPairRDD<String, Integer> counts = ones.reduceByKey(
new Function2<Integer, Integer, Integer>(){
      public Integer call(Integer i1, Integer i2) {
      return i1 + i2;
}});
```
- Java 8 WordCount:
```java
JavaRDD<String> lines = ctx.textFile(input_folder);

JavaRDD<String> words = lines.flatMap(
         line -> Arrays.asList(line.split(" ")).iterator()
);

JavaPairRDD<String, Integer> pairs = words.mapToPair(
         word -> new Tuple2<String, Integer>(word, 1)
);

JavaPairRDD<String, Integer> wordCounts = pairs.reduceByKey(
         (x, y) -> x + y
);
```
- Python WordCount:
```python
lines = spark.textFile(input_folder)
words = lines.flatMap(lambda line: line.split() )
pairs = words.map(lambda word: (word, 1) )
wordCounts = pairs.reduceByKey(lambda a, b: a + b )
```

## 7. RDD operations: Actions vs Transformations
- **Actions**: создание RDD, сохранение RDD, извлечение данных из RDD (в driver).
  - EN: *Actions: creating RDD's, storing RDD's, extracting data from RDD*
- **Transformations**: перестраивают/преобразуют RDD в **новые** RDD, применяют UDF.
  - EN: *Transformations: restructure or transform RDDs into new RDDs, apply user defined functions*
- **Process flow**: Data Source (Hadoop, Mesos, File System, …; можно несколько RDD из разных источников) → **RDD** → **Transformation** (любое число, над одним или несколькими RDD) → **Action** (извлечь результат) → Results.
- **[доп.]** Transformations **lazy** — только строят DAG; реальное вычисление запускает action.

## 8. RDD Actions
- **Загрузка данных**:
```python
dataset = [1, 2, 3, 4, 5];
slices = 5 # Number of partitions
distData = sc.parallelize(dataset, slices);
```
```python
input = sc.textFile("file.txt")
input = sc.textFile("directory/*.txt")
input = sc.textFile("hdfs://xxx:9000/path/file")
```
- **Сохранение**:
```java
counts.saveAsTextFile("hdfs://...");
counts.saveAsObjectFile("hdfs://...");

counts.saveAsHadoopFile(
      "testfile.seq",
      Text.class,
      LongWritable.class,
      SequenceFileOutputFormat.class
);
```
- **Извлечение в память driver program**:
  - EN: *Extract data out of distributed RDD object into driver program memory: Collect() - retrieve the whole RDD content as a list, First() - take first element from RDD, Take(n) - take n first elements from RDD as a list*
  - `collect()` — весь RDD как список;
  - `first()` — первый элемент;
  - `take(n)` — первые n элементов списком.
- **Broadcast** — разослать данные на каждый узел кластера, доступны внутри Spark functions:
  - EN: *Broadcast: share data to every node in the Spark cluster, which can then be accessed inside Spark functions*
```python
broadcastVar = sc.broadcast([1992, "gray", "bear"])
result = input.map(lambda line: weight_first_bc(line, broadcastVar))
```
  - для очень маленьких данных можно просто глобальную переменную:
```python
globalVar = [1992, "gray", "bear"]
result = input.map(lambda line: weight_first_bc(line, globalVar))
```
  - но для больших данных (> **1 MB**) это неэффективно; Spark использует **Torrent protocol** для оптимизации рассылки broadcast-данных.
    - EN: *However, it is inefficient when passed along data is larger (> 1MB). Spark uses Torrent protocol to optimize broadcast data distribution*
  - **[доп.]** Глобальная переменная пересылается вместе с closure каждой task; broadcast — один раз на узел.
- **Другие actions**: `reduce(func)` — агрегирующая функция по всем tuples; `count()` — число элементов; `countByKey()` — число значений для каждого ключа.
  - EN: *reduce(func) - apply an aggregation function to all tuples in RDD; count() - count number of elements in RDD; countByKey() - count values for each unique key*

## 9. RDD Transformations
- **Map** — UDF к каждому tuple, ровно один output на input:
  - EN: *Map applies a user defined function to every tuple in RDD*
```python
pairs = words.map(lambda word: (word, 1))
```
```python
def toPair(word):
           pair = (word, 1)
           return pair

pairs = words.map(toPair)
```
- **FlatMap** — тоже к каждому tuple, но может дать **несколько** output tuples; UDF возвращает список, каждый элемент списка — новый tuple результирующего RDD:
  - EN: *FlatMap: similar to Map - applied to each tuple in RDD, but can result in multiple output tuples. User defined function has to return a list. Each element in the output list results in a new tuple inside the resulting RDD*
```python
words = file.flatMap(lambda line: line.split())
```
- **Другие map-like**: `sample(withReplacement, fraction, seed)`, `distinct([numTasks])`, `union(otherDataset)`, `filter(func)`.
- **GroupBy / GroupByKey** — группирует все значения RDD; ключ — **первое значение tuple**; результат — **nested RDD**:
  - EN: *Restructure the RDD by grouping all the values inside the RDD. GroupByKey operation uses first value inside the RDD tuples as the grouping Key. Groups RDD by key, and results in a nested RDD*
```python
wordCounts = pairs.groupByKey()
```
  - такая перестройка **неэффективна, по возможности избегать** — лучше `reduceByKey` или `aggregateByKey`, которые сразу применяют агрегирующую функцию к сгруппированным данным.
    - EN: *Such restructuring is inefficient and should be avoided if possible. It is better to use reduceByKey or aggregateByKey, which automatically applies an aggregation function on the grouped data*
- **ReduceByKey** — группирует tuples по первому полю, применяет UDF-агрегацию внутри группы, выдаёт **один tuple на группу**; = `GroupByKey()` + вложенный `Reduce(UDF)`:
  - EN: *ReduceByKey groups all tuples in RDD by the first field in the tuple, applies a user defined aggregation function to all tuples inside a group, outputs a single tuple for each group. ReduceByKey() applies GroupByKey() together with a nested Reduce(UDF)*
```python
pairs = words.map(lambda word: (word, 1) )
wordCounts = pairs.reduceByKey(lambda a, b: a + b )
```
  - **[доп.]** Преимущество перед groupByKey: частичная агрегация (combine) на каждой partition до shuffle — по сети идёт меньше данных.
- **Working with Keys**: `...ByKey` операции ожидают (Key, Value); более длинные tuples сначала перестраивают через `map()`:
  - EN: *When using OperationByKey transformations, Spark expects the RDD to contain (Key, Value) tuples. If input RDD contains longer tuples, then we need to restructure the RDD using a map() operation*
```python
data = sc.parallelize([("hi", 1, "file1"), ("bye", 3, "file2")])
pairs = data.map(lambda (a, b, c) : (a, (b, c)) )
sums = pairs.reduceByKey(lambda (b1, c2), (b2, c2) : b1 + b2)
output = sums.collect()
for (key, value) in output:
      print(key, ", " , value)
```
- **Tuple unpacking**: в Python 2 — `lambda (a, b, c) : ...`; в Python 3 распаковка в аргументах lambda запрещена, используются индексы:
```python
pairs = data.map(lambda tri: (tri[0], (tri[1], tri[2])) )
```
- **join(otherDataset, [numTasks])**: (K, V) и (K, W) → (K, (V, W)) — все пары элементов для каждого ключа.
  - EN: *join: when called on datasets of type (K, V) and (K, W), returns a dataset of (K, (V, W)) pairs with all pairs of elements for each key*
- **cogroup(otherDataset, [numTasks])**: (K, V) и (K, W) → (K, Seq[V], Seq[W]).
  - EN: *cogroup: when called on datasets of type (K, V) and (K, W), returns a dataset of (K, Seq[V], Seq[W]) tuples*

## 10. WordCount: RDD transformations по шагам
- Input Dataset (HDFS blocks) → `textFile()` → **Lines RDD** (`"cat yawned in the garden"`, …) → `flatMap()` → **Words RDD** (`"cat"`, `"yawned"`, …) → `mapToPair()` → **Pairs RDD** (`("cat",1)`, …) → `reduceByKey()` (**shuffle** между partitions) → **WordCounts RDD** (`("garden",2)`, `("dog",2)`, …) → `saveAsTextFile()` → Output Dataset (HDFS).
- Блоки HDFS ↔ partitions один к одному; textFile/flatMap/map выполняются **локально в каждой partition**; только reduceByKey перемешивает данные.

## 11. Spark partitions
- Partition — естественная единица блоков данных в параллельной системе; RDD содержит от 1 до X partitions, они делятся между параллельными workers.
  - EN: *Spark RDD partitions are natural unit of data blocks in parallel systems. RDDs contain 1 to X Partitions. Partitions are divided between concurrent workers*
- Кластер из 50 workers: 1 partition — **нет параллелизма**; 200 partitions — каждому worker по 4; рекомендуется **2–4 partitions на CPU**.
  - EN: *In a Spark cluster with 50 workers: if RDD contains 1 partition, operations are not parallelized; if RDD contains 200 partitions, every worker gets 4. 2-4 partitions for each CPU is suggested*
- Для (Key, Value) — keyspace партиционируется автоматически.
  - EN: *When dealing with key based tuples (Key, Value), keyspace is partitioned automatically*
- Spark сам оптимизирует число partitions, но можно задать: `rdd1 = sc.textFile("/home/hdadmin/wc-data.txt", 10)`.

## 12. Spark vs MPI
- Partitions ≈ MPI processes (N workers vs M partitions).
  - EN: *Think of Spark partitions as MPI processes. N workers vs M partitions*
- Данные, которые должны быть вместе (соседние блоки матрицы), получают **одинаковый Key** → партиционируются вместе; можно написать **custom partitioner**.
  - EN: *When data needs to be located together (neighboring matrix blocks), assign same Key, so they are partitioned together. Can also write custom partitioner function to partition specific keys together*
- Вместо локальных вычислений MPI — `map()` или `mapPartitions()`.
  - EN: *Use Spark Map() or mapPartitions() instead of MPI local computations*
- Вместо отправки сообщений:
  - EN: *Instead of sending messages: recompute keys to shuffle all records inside RDD (recomputing clusters in k-means), compute new "messages" as a RDD and join them by keys into previous RDD*
  - **пересчитать ключи** и перемешать все records RDD (например, пересчёт кластеров в k-means);
  - вычислить новые «сообщения» как RDD и **join** по ключам с предыдущим RDD.
- Избегать `reduceByKey` и других `...ByKey`, если данные не нужно реально перераспределять: ByKey включает **repartitioning by key**; агрегировать внутри уже существующих partitions можно `map()`/`mapPartitions()`.
  - EN: *Avoid reduceByKey, other ByKey operations when data does not actually need to be repartitioned. ByKey operations include repartitioning by key*

## 13. Persistence / Caching
- Spark использует **lazy evaluation**; промежуточные (intermediate) RDD могут отбрасываться для экономии памяти.
  - EN: *Spark uses Lazy evaluation. Intermediate RDD's may be discarded to optimize memory consumption*
- Чтобы сохранить промежуточные данные в памяти: `lineLengths.persist(StorageLevel.MEMORY_ONLY);` — RDD кэшируется после первого вычисления.
  - EN: *To force spark to keep any intermediate data in memory, we can use: lineLengths.persist(StorageLevel.MEMORY_ONLY). Forces RDD to be cached in memory after first time it is computed*
- **Кэшировать (caching) стоит, когда RDD используется несколько раз!** **[доп.]** Иначе при каждом action весь lineage пересчитывается заново (типично для итеративных алгоритмов).
  - EN: *NB! Caching should be used when an RDD is accessed multiple times!*
- **Persistence levels**:
  - `DISK_ONLY`;
  - `MEMORY_ONLY`;
  - `MEMORY_AND_DISK`;
  - `MEMORY_ONLY_SER` — serialized: эффективнее по памяти, но больше CPU;
    - EN: *MEMORY_ONLY_SER: more efficient, use more CPU*
  - `MEMORY_ONLY_2` — реплицировать на 2 executors.
    - EN: *MEMORY_ONLY_2: replicate data on 2 executors*

## 14. Fault tolerance: Checkpointing и Lineage
- Сбои (faults) неизбежны в больших кластерах, повтор долгих задач дорог. Для in-memory frameworks восстановление (fault recovery) сложнее:
  - EN: *Faults are inevitable when running distributed applications in large clusters and repeating long-running tasks can be costly. Fault recovery is more complicated for In-memory frameworks*
  - в Spark реплицирован в HDFS только **исходный input**;
    - EN: *In Spark only the initial input data is replicated on HDFS*
  - в Hadoop MR данные реплицированы в HDFS, упавшие tasks легко повторить.
- Два подхода Spark: **Checkpointing** и **Lineage**; особенно важно для streaming.
  - EN: *Spark uses two approaches: Checkpointing and Lineage. More critical in streaming applications*
- **Checkpointing**: для долгих in-memory распределённых приложений; процессы периодически сохраняют свою память в persistent storage; **снижает эффективность даже без сбоев**; при сбое процессы (обычно все) восстанавливаются с последнего checkpoint.
  - EN: *Checkpointing is typically used for long running in-memory distributed applications. Processes periodically store their memory into persistent disk storage. Can affect the efficiency of the application, even if no fault occurs. If something fails, processes (usually all) restore their state from the previous checkpoint*
- **Lineage** — история RDD: для каждой partition Spark хранит, **какие функции** были применены и **какие input partitions** участвовали.
  - EN: *Lineage is the history of RDDs. Spark keeps track of each RDD partition's lineage: what functions were applied to produce it, which input data partition were involved*
  - Потерянные partitions **перевычисляются** по lineage из последних доступных partitions.
    - EN: *Rebuild lost RDD partitions according to lineage, using the latest still available partitions*
  - **Нет затрат, если ничего не падает** (в отличие от checkpointing, которому нужен consistent snapshot).
    - EN: *No performance cost if nothing fails. Checkpointing requires consistent snapshotting, which affects performance*
  - Лучший результат — **вместе с checkpointing**: пересчитываются только блоки после последнего checkpoint.
    - EN: *Best result is achieved together with checkpointing. Only the blocks since the last checkpoint must be recomputed*
  - Схема: Big Data → copyFromLocal → MAP → JOIN → MAP → REDUCE → copyToLocal; потерянный (красный) блок пересчитывается только по своей цепочке зависимостей (зелёные блоки), а не вся задача.
- **[доп.]** Lineage возможен благодаря immutable RDD и **coarse-grained** transformations (одна функция на весь набор данных) — достаточно хранить граф операций, а не сами данные.

## 15. Архитектура и развёртывание
- **Spark on Hadoop YARN**: Driver Program (**SparkContext**) ↔ **Cluster Manager** ↔ Worker Nodes; на worker — **Executor** с **Cache** и несколькими **Tasks**; driver общается с executors напрямую.
  - EN: *Deploying Spark on Hadoop Yarn: Driver Program (SparkContext), Cluster Manager, Worker Node with Executor, Cache and Tasks*
- **Client mode**: Spark Driver работает в клиентском приложении и шлёт команды в Spark Application Master (в YARN Container), который запрашивает ресурсы у YARN Resource Manager и запускает Spark Executors в контейнерах YARN NodeManager.
  - EN: *Client mode: the Spark Driver runs in the client application and sends application commands to the Spark Application Master in a YARN Container, which requests resources from the YARN Resource Manager and launches Spark Executors* **[доп.]**
- **Cluster mode**: Client только запускает приложение; **Spark Driver внутри Application Master** в YARN Container. **[доп.]** Клиент может отключиться; client mode удобен для интерактивной работы.
  - EN: *Cluster mode: the client only launches the application, and the Spark Driver runs inside the Spark Application Master in a YARN Container* **[доп.]**
- **Execution flow**:
  1. **RDD Objects** — построить operator DAG (`rdd1.join(rdd2).groupBy(...).filter(...)`);
     - EN: *RDD Objects: build operator DAG*
  2. **DAGScheduler** — разбить граф на **stages** of tasks, отправлять stage, когда готов (agnostic to operators); **[доп.]** границы stages — shuffle;
     - EN: *DAGScheduler: split graph into stages of tasks, submit each stage as ready. Agnostic to operators!*
  3. **TaskScheduler** — запускать tasks через cluster manager, **повторять failed или straggling tasks** (не знает о stages; при stage failure сообщает DAGScheduler);
     - EN: *TaskScheduler: launch tasks via cluster manager, retry failed or straggling tasks. Doesn't know about stages*
  4. **Worker** — выполнять tasks (threads), хранить и отдавать blocks (Block manager).
     - EN: *Worker: execute tasks, store and serve blocks*

## 16. Встроенные расширения
- **Spark SQL** — смешивать SQL-запросы с Spark-программами (похоже на Pig и Hive).
  - EN: *Spark SQL - Seamlessly mix SQL queries with Spark programs. Similar to Pig and Hive*
- **Spark DataFrames** — параллельные DataFrames.
- **Spark Streaming**; **Structured Streaming** — более высокоуровневая абстракция для DataFrame/SQL streaming.
- **GraphX** — параллельные графовые вычисления; **GraphFrames** — DataFrame-based graph API.
  - EN: *GraphX - API for parallel graph computations. GraphFrames - DataFrame based Graph computing API*
- **MLlib** — machine learning; **SparkR** — Spark из R.

## 17. Преимущества и недостатки Spark; выводы
**Преимущества:**
- **намного быстрее Hadoop, ЕСЛИ данные помещаются в collective memory**;
  - EN: *Much faster than Hadoop IF data fits into the collective memory*
- больше языков (Scala, Java, Python, R);
- много встроенных расширений (DataFrames, SQL, R, ML, Streaming, Graph);
- постоянно обновляется;
- хорошо подходит для вычислительно сложных алгоритмов на medium-to-large данных.
  - EN: *Well suitable for computationally complex algorithms processing medium-to-large scale data*

**Недостатки:**
- если данные **не помещаются в память** — теряет большинство преимуществ над MapReduce;
  - EN: *What if data does not fit into the collective memory? Loses most of its advantages over Hadoop MapReduce*
- трудно отслеживать, как (хорошо) распределены данные;
  - EN: *Difficult to keep in track of how (well) the data is distributed*
- в Java всё ещё много boilerplate;
- сохранение в text files может быть очень медленным.

**Выводы:**
- RDD — достаточно простая и эффективная модель для широкого класса задач; операций больше, чем Map и Reduce.
  - EN: *RDDs offer a reasonably simple and efficient programming model for a broad range of applications. Spark provides more data manipulation operations than just Map and Reduce*
- Fault tolerance через **coarse-grained operations + lineage**.
  - EN: *Spark achieves fault tolerance by providing coarse-grained operations and tracking lineage*
- Однозначный speedup, когда данные помещаются в память; большое сообщество, много интегрированных инструментов; много способов сделать одно и то же.
- **MapReduce** — когда данные не помещаются в collective memory (упростить можно Pig/Hive); **иначе — Spark**: быстрее, удобен для prototyping, UDF подключаются на лету.
  - EN: *Use MapReduce when dealing with large data that does not fit into the collective memory of the cluster. Otherwise it is best to use Spark: it is much faster in general, prototyping is convenient*
- Загрузка данных и приведение к нужному формату может быть сложной.
- В MapReduce, Pig, Hive или Spark всё **автоматически распараллеливается** и выполняется на кластере.
  - EN: *Whether you choose MapReduce, Pig, Hive or Spark - everything is automatically parallelized in the background and can be executed in computer clusters*
