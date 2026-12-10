# Лекция 12: параллельные структуры данных и Apache Spark (Parallel data structures and Apache Spark)

Слайды: spark2026.pdf (Pelle Jakovits)

## 1. MapReduce и его ограничения
- **Модель MapReduce**: Map → (GroupBy, Sort) → Reduce; данные хранятся в **HDFS** (Hadoop Distributed File System), которая отвечает за хранение, распределение и **репликацию** (replication).
  - EN: *HDFS is used for data storage, distribution and replication*
- Преимущества Hadoop MapReduce (MapReduce = Map, GroupBy, Sort, Reduce), созданного для обработки больших данных (Big Data):
  - EN: *MapReduce = Map, GroupBy, Sort, Reduce. Designed for Big Data processing. Provides distributed file system, high scalability, automatic parallelization, automatic fault recovery: data is replicated, failed tasks are re-executed on other nodes*
  - распределённая файловая система (distributed file system);
  - высокая масштабируемость (high scalability);
  - автоматическое распараллеливание (automatic parallelization);
  - автоматическое восстановление после сбоев (automatic fault recovery): данные реплицированы, упавшие задачи перезапускаются на других узлах.
- **Достаточно ли MapReduce?** (Is MapReduce sufficient?) Это один из самых используемых каркасов для больших данных, но напрямую его часто не используют, потому что:
  - EN: *MapReduce is often not used directly, because: it is not suitable for prototyping, a lot of custom code required even for the simplest tasks, need a lot of expertise to optimize MapReduce applications, difficult to manage more complex MapReduce chains*
  - он не подходит для **прототипирования** (prototyping);
  - даже для простейших задач нужно много собственного кода;
  - для оптимизации нужен большой опыт;
  - сложно управлять длинными **цепочками** заданий MapReduce.

## 2. Обработка на диске и в памяти (Disk-based vs In-Memory processing)
- В Hadoop MapReduce **все** входные, промежуточные и выходные данные пишутся на **диск**; даже если объём данных сильно уменьшился, их нельзя держать в памяти между Map и Reduce.
  - EN: *In Hadoop MapReduce all input, intermediate and output data must be written to disk. Even if data significantly reduced, it can not be kept in memory between Map and Reduce tasks*
- MapReduce плохо подходит для **итеративных алгоритмов, обработки графов, машинного обучения** — каждая итерация = новое задание с чтением и записью в HDFS.
  - EN: *Hadoop MapReduce is not suitable for all types of algorithms: iterative algorithms, graph processing, machine learning*
- **Обработка в памяти** (in-memory processing): держать данные в памяти между операциями; входные и выходные данные по-прежнему можно читать из HDFS и писать в неё. Выигрывают вычислительно сложные приложения.
  - EN: *Keep data in memory between data processing operations. Input & Output can be disk based file storage systems like HDFS. Computationally complex applications benefit from keeping intermediate data in memory*
- Ограничения обработки в памяти:
  - данные должны помещаться в **суммарную память** (collective memory) кластера;
    - EN: *Data must fit into the collective memory of the cluster*
  - всё равно нужна поддержка диска — если данные не помещаются в память и для отказоустойчивости;
    - EN: *Should still support keeping data in disk: when it would not fit into memory, for fault tolerance*
  - **отказоустойчивость (fault tolerance) обеспечить сложнее**: если данные только в памяти, сбой затрагивает всё приложение; в Hadoop входные данные реплицированы в HDFS, и затронута только последняя задача Map или Reduce.
    - EN: *Fault tolerance is more complicated. The whole application is affected when data is only kept in memory. In Hadoop, input data is replicated in HDFS and readily available, only the last Map or Reduce task is affected*

## 3. Apache Spark — обзор
- Каркас для обработки данных **в памяти, похожий на MapReduce** (MapReduce-like in-memory).
- Вместо одних только Map и Reduce — Map, Join, Cogroup, Filter, Distinct, Union, Sample, ReduceByKey и т.д.
- **Движок выполнения задач** (task execution engine) на основе **DAG** (ориентированного ациклического графа) — пользователь сильнее управляет ходом выполнения.
  - EN: *Directed acyclic graph (DAG) task execution engine. Users have more control over the data processing execution flow*
- Абстракция **RDD** (устойчивые распределённые наборы данных, Resilient Distributed Datasets): входные данные загружаются в RDD, к нему применяются преобразования RDD и **UDF** (пользовательские функции, user defined functions).
  - EN: *Uses Resilient Distributed Datasets (RDD) abstraction. Input data is load into RDD. RDD transformations and user defined functions are applied to define data processing applications*
- Это больше, чем замена MapReduce:
  - EN: *More than just a replacement for MapReduce: Spark works with Scala, Java, Python and R, extended with built-in tools for SQL queries, stream processing, ML and graph processing. Integrated with Hadoop Yarn and HDFS*
  - языки: **Scala, Java, Python, R**;
  - встроенные инструменты для SQL, потоковой обработки, машинного обучения, обработки графов;
  - интеграция с **Hadoop YARN и HDFS**;
  - есть во всех крупных облаках (IBM Cloud, AWS, Google Cloud, Azure) наряду с Hadoop MapReduce.

## 4. Устойчивые распределённые наборы данных (RDD)
- Свойства RDD:
  - EN: *Resilient Distributed Datasets: collections of data objects, distributed across cluster, stored in RAM or Disk, immutable / read-only, built through parallel transformations, automatically rebuilt on failures*
  - коллекция объектов данных;
  - **распределены** по кластеру;
  - хранятся в **RAM или на диске**;
  - **неизменяемы** (immutable / read-only);
  - строятся через **параллельные преобразования** (parallel transformations);
  - **автоматически восстанавливаются** при сбоях (automatically rebuilt on failures).
- Структура:
  - EN: *Structure of RDDs: contains a number of rows, rows are divided into partitions, partitions are distributed between nodes in the cluster, row is a tuple of records similarly to Apache Pig, can contain nested data structures*
  - содержит **строки** (rows); строки разбиты на **разделы** (partitions); разделы распределены между узлами;
  - строка — **кортеж** (tuple) записей (как в Apache Pig); допускаются вложенные структуры данных.
- **Ход выполнения в Spark** (схема): RDD = список записей → разбит на разделы на Node 1/Node 2 → на каждом разделе выполняется задача преобразования (например Map), раздел обрабатывается запись за записью → результат — **новый RDD**.
- **Ход выполнения по DAG в Spark** (схема): блоки хранилища → `load` → RDD → преобразования → **перемешивание** (shuffle) → … → соединение заранее одинаково разбитых данных (co-partitioned join, **без перемешивания**) → преобразования → **действие** (action) → результаты собираются в **Driver** (итоговый результат).

## 5. Кортежи (tuples) и пары (ключ, значение)
- Записи в RDD — кортежи: `("tartu", "programmer", 4000, 7)`, `("A dog jumped over a fence")`.
  - EN: *Records inside Spark RDD are structured as tuples*
- Двухэлементный кортеж — частный случай пары **(ключ, значение)** (Key, Value), как в MapReduce. Некоторые операции требуют именно такой структуры (например `GroupByKey()`).
  - EN: *A two element tuple is a special type of (Key, Value) structure, similar to MapReduce. Some Spark operations require input RDD to be of this structure (E.g., GroupByKey())*
- Тогда используют составные ключи или значения: `("Tartu;programmer", 4000)`, `("Tartu;programmer", "4000;7")`.
  - EN: *In such cases, combined keys or values can be used*

## 6. Программный интерфейс Spark (Spark API): Java и Python, WordCount
- **Java**: много шаблонного кода (boilerplate), связанного с типами данных и функций; отдельные классы для кортежей каждой длины (`Tuple2` … `Tuple9`):
  - EN: *A lot of additional boilerplate code related to data and function types. There are different classes for each Tuple length (Tuple2, ... , Tuple9)*
```java
Tuple2 pair = new Tuple2(a, b);
pair._1 // => a
pair._2 // => b
```
- В Java 8 — лямбда-выражения (lambda):
```java
JavaPairRDD<String, Integer> counts = pairs.reduceByKey((a, b) -> a + b);
```
- В старой Java — готовые функциональные интерфейсы: `Function, Function2, Function3`, `FlatMapFunction`, `PairFunction`.
- WordCount на Java 7:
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
- WordCount на Java 8:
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
- WordCount на Python:
```python
lines = spark.textFile(input_folder)
words = lines.flatMap(lambda line: line.split() )
pairs = words.map(lambda word: (word, 1) )
wordCounts = pairs.reduceByKey(lambda a, b: a + b )
```

## 7. Операции над RDD: действия и преобразования (Actions vs Transformations)
- **Действия** (actions): создание RDD, сохранение RDD, извлечение данных из RDD (в программу-драйвер).
  - EN: *Actions: creating RDD's, storing RDD's, extracting data from RDD*
- **Преобразования** (transformations): перестраивают или преобразуют RDD в **новые** RDD, применяют пользовательские функции (UDF).
  - EN: *Transformations: restructure or transform RDDs into new RDDs, apply user defined functions*
- **Порядок обработки** (process flow): источник данных (Hadoop, Mesos, файловая система, …; можно создать несколько RDD из разных источников) → **RDD** → **преобразование** (любое число, над одним или несколькими RDD) → **действие** (извлечь результат) → результаты.
- **[доп.]** Преобразования **ленивые** (lazy) — они только строят DAG; реальное вычисление запускает действие.

## 8. Действия над RDD (RDD Actions)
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
- **Извлечение в память программы-драйвера** (driver program):
  - EN: *Extract data out of distributed RDD object into driver program memory: Collect() - retrieve the whole RDD content as a list, First() - take first element from RDD, Take(n) - take n first elements from RDD as a list*
  - `collect()` — весь RDD в виде списка;
  - `first()` — первый элемент;
  - `take(n)` — первые n элементов списком.
- **Рассылка** (broadcast) — разослать данные на каждый узел кластера, после чего они доступны внутри функций Spark:
  - EN: *Broadcast: share data to every node in the Spark cluster, which can then be accessed inside Spark functions*
```python
broadcastVar = sc.broadcast([1992, "gray", "bear"])
result = input.map(lambda line: weight_first_bc(line, broadcastVar))
```
  - для очень маленьких данных можно просто взять глобальную переменную:
```python
globalVar = [1992, "gray", "bear"]
result = input.map(lambda line: weight_first_bc(line, globalVar))
```
  - но для больших данных (> **1 MB**) это неэффективно; Spark использует **протокол Torrent** (Torrent protocol) для оптимизации рассылки данных.
    - EN: *However, it is inefficient when passed along data is larger (> 1MB). Spark uses Torrent protocol to optimize broadcast data distribution*
  - **[доп.]** Глобальная переменная пересылается вместе с замыканием (closure) каждой задачи; рассылка через broadcast — один раз на узел.
- **Другие действия**: `reduce(func)` — агрегирующая функция по всем кортежам; `count()` — число элементов; `countByKey()` — число значений для каждого ключа.
  - EN: *reduce(func) - apply an aggregation function to all tuples in RDD; count() - count number of elements in RDD; countByKey() - count values for each unique key*

## 9. Преобразования RDD (RDD Transformations)
- **Map** — применяет пользовательскую функцию к каждому кортежу (tuple), ровно один выходной кортеж на каждый входной:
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
- **FlatMap** — тоже применяется к каждому кортежу, но может дать **несколько** выходных кортежей; пользовательская функция возвращает список, и каждый элемент списка становится новым кортежем результирующего RDD:
  - EN: *FlatMap: similar to Map - applied to each tuple in RDD, but can result in multiple output tuples. User defined function has to return a list. Each element in the output list results in a new tuple inside the resulting RDD*
```python
words = file.flatMap(lambda line: line.split())
```
- **Другие операции, похожие на map**: `sample(withReplacement, fraction, seed)`, `distinct([numTasks])`, `union(otherDataset)`, `filter(func)`.
- **GroupBy / GroupByKey** — группирует все значения RDD; ключ — **первое значение кортежа**; результат — **вложенный RDD** (nested RDD):
  - EN: *Restructure the RDD by grouping all the values inside the RDD. GroupByKey operation uses first value inside the RDD tuples as the grouping Key. Groups RDD by key, and results in a nested RDD*
```python
wordCounts = pairs.groupByKey()
```
  - такая перестройка **неэффективна, её по возможности избегают** — лучше `reduceByKey` или `aggregateByKey`, которые сразу применяют агрегирующую функцию к сгруппированным данным.
    - EN: *Such restructuring is inefficient and should be avoided if possible. It is better to use reduceByKey or aggregateByKey, which automatically applies an aggregation function on the grouped data*
- **ReduceByKey** — группирует кортежи по первому полю, применяет пользовательскую агрегирующую функцию внутри группы и выдаёт **один кортеж на группу**; это `GroupByKey()` + вложенный `Reduce(UDF)`:
  - EN: *ReduceByKey groups all tuples in RDD by the first field in the tuple, applies a user defined aggregation function to all tuples inside a group, outputs a single tuple for each group. ReduceByKey() applies GroupByKey() together with a nested Reduce(UDF)*
```python
pairs = words.map(lambda word: (word, 1) )
wordCounts = pairs.reduceByKey(lambda a, b: a + b )
```
  - **[доп.]** Преимущество перед groupByKey: частичная агрегация (combine) на каждом разделе до перемешивания (shuffle) — по сети идёт меньше данных.
- **Работа с ключами** (working with keys): операции вида `...ByKey` ожидают пары (ключ, значение); более длинные кортежи сначала перестраивают через `map()`:
  - EN: *When using OperationByKey transformations, Spark expects the RDD to contain (Key, Value) tuples. If input RDD contains longer tuples, then we need to restructure the RDD using a map() operation*
```python
data = sc.parallelize([("hi", 1, "file1"), ("bye", 3, "file2")])
pairs = data.map(lambda (a, b, c) : (a, (b, c)) )
sums = pairs.reduceByKey(lambda (b1, c2), (b2, c2) : b1 + b2)
output = sums.collect()
for (key, value) in output:
      print(key, ", " , value)
```
- **Распаковка кортежей** (tuple unpacking): в Python 2 — `lambda (a, b, c) : ...`; в Python 3 распаковка в аргументах lambda запрещена, используются индексы:
```python
pairs = data.map(lambda tri: (tri[0], (tri[1], tri[2])) )
```
- **join(otherDataset, [numTasks])**: (K, V) и (K, W) → (K, (V, W)) — все пары элементов для каждого ключа.
  - EN: *join: when called on datasets of type (K, V) and (K, W), returns a dataset of (K, (V, W)) pairs with all pairs of elements for each key*
- **cogroup(otherDataset, [numTasks])**: (K, V) и (K, W) → (K, Seq[V], Seq[W]).
  - EN: *cogroup: when called on datasets of type (K, V) and (K, W), returns a dataset of (K, Seq[V], Seq[W]) tuples*

## 10. WordCount: преобразования RDD по шагам
- Входной набор данных (блоки HDFS) → `textFile()` → **RDD строк** (Lines RDD) (`"cat yawned in the garden"`, …) → `flatMap()` → **RDD слов** (Words RDD) (`"cat"`, `"yawned"`, …) → `mapToPair()` → **RDD пар** (Pairs RDD) (`("cat",1)`, …) → `reduceByKey()` (**перемешивание** (shuffle) между разделами) → **RDD счётчиков слов** (WordCounts RDD) (`("garden",2)`, `("dog",2)`, …) → `saveAsTextFile()` → выходной набор данных (HDFS).
- Блоки HDFS соответствуют разделам (partitions) один к одному; textFile/flatMap/map выполняются **локально в каждом разделе**; только reduceByKey перемешивает данные.

## 11. Разделы в Spark (Spark partitions)
- Раздел (partition) — естественная единица блока данных в параллельной системе; RDD содержит от 1 до X разделов, они распределяются между параллельно работающими обработчиками (workers).
  - EN: *Spark RDD partitions are natural unit of data blocks in parallel systems. RDDs contain 1 to X Partitions. Partitions are divided between concurrent workers*
- Кластер из 50 обработчиков: 1 раздел — **нет параллелизма**; 200 разделов — каждому обработчику по 4; рекомендуется **2–4 раздела на один CPU**.
  - EN: *In a Spark cluster with 50 workers: if RDD contains 1 partition, operations are not parallelized; if RDD contains 200 partitions, every worker gets 4. 2-4 partitions for each CPU is suggested*
- Для пар (ключ, значение) пространство ключей (keyspace) разбивается на разделы автоматически.
  - EN: *When dealing with key based tuples (Key, Value), keyspace is partitioned automatically*
- Spark сам оптимизирует число разделов, но его можно задать: `rdd1 = sc.textFile("/home/hdadmin/wc-data.txt", 10)`.

## 12. Spark и MPI (Spark vs MPI)
- Разделы (partitions) ≈ процессы MPI (N обработчиков против M разделов).
  - EN: *Think of Spark partitions as MPI processes. N workers vs M partitions*
- Данным, которые должны быть вместе (соседние блоки матрицы), дают **одинаковый ключ** → они попадают в один раздел; можно написать **собственный Partitioner** (custom partitioner).
  - EN: *When data needs to be located together (neighboring matrix blocks), assign same Key, so they are partitioned together. Can also write custom partitioner function to partition specific keys together*
- Вместо локальных вычислений MPI — `map()` или `mapPartitions()`.
  - EN: *Use Spark Map() or mapPartitions() instead of MPI local computations*
- Вместо отправки сообщений:
  - EN: *Instead of sending messages: recompute keys to shuffle all records inside RDD (recomputing clusters in k-means), compute new "messages" as a RDD and join them by keys into previous RDD*
  - **пересчитать ключи** и перемешать все записи RDD (например, пересчёт кластеров в k-means);
  - вычислить новые «сообщения» как RDD и **соединить** (join) их по ключам с предыдущим RDD.
- Избегать `reduceByKey` и других `...ByKey`, если данные не нужно на самом деле перераспределять: операции ByKey включают **перераспределение по ключу** (repartitioning by key); агрегировать внутри уже существующих разделов можно через `map()`/`mapPartitions()`.
  - EN: *Avoid reduceByKey, other ByKey operations when data does not actually need to be repartitioned. ByKey operations include repartitioning by key*

## 13. Сохранение и кэширование (Persistence / Caching)
- Spark использует **ленивые вычисления** (lazy evaluation); промежуточные RDD могут отбрасываться для экономии памяти.
  - EN: *Spark uses Lazy evaluation. Intermediate RDD's may be discarded to optimize memory consumption*
- Чтобы сохранить промежуточные данные в памяти: `lineLengths.persist(StorageLevel.MEMORY_ONLY);` — RDD кэшируется после первого вычисления.
  - EN: *To force spark to keep any intermediate data in memory, we can use: lineLengths.persist(StorageLevel.MEMORY_ONLY). Forces RDD to be cached in memory after first time it is computed*
- **Кэшировать (caching) стоит, когда RDD используется несколько раз!** **[доп.]** Иначе при каждом действии вся история происхождения (lineage) пересчитывается заново (типично для итеративных алгоритмов).
  - EN: *NB! Caching should be used when an RDD is accessed multiple times!*
- **Уровни сохранения** (persistence levels):
  - `DISK_ONLY`;
  - `MEMORY_ONLY`;
  - `MEMORY_AND_DISK`;
  - `MEMORY_ONLY_SER` — в сериализованном виде: экономнее по памяти, но больше нагрузка на процессор;
    - EN: *MEMORY_ONLY_SER: more efficient, use more CPU*
  - `MEMORY_ONLY_2` — копия на 2 исполнителях (executors).
    - EN: *MEMORY_ONLY_2: replicate data on 2 executors*

## 14. Отказоустойчивость: контрольные точки и история происхождения (Fault tolerance: Checkpointing и Lineage)
- Сбои (faults) неизбежны в больших кластерах, а повтор долгих задач дорог. Для каркасов, работающих в памяти, восстановление (fault recovery) сложнее:
  - EN: *Faults are inevitable when running distributed applications in large clusters and repeating long-running tasks can be costly. Fault recovery is more complicated for In-memory frameworks*
  - в Spark в HDFS реплицированы только **исходные входные данные**;
    - EN: *In Spark only the initial input data is replicated on HDFS*
  - в Hadoop MR данные реплицированы в HDFS, упавшие задачи легко повторить.
- У Spark два подхода: **контрольные точки** (checkpointing) и **история происхождения** (lineage); особенно важно для потоковой обработки.
  - EN: *Spark uses two approaches: Checkpointing and Lineage. More critical in streaming applications*
- **Контрольные точки**: для долгих распределённых приложений, работающих в памяти; процессы периодически сохраняют свою память в постоянное хранилище; **снижает эффективность даже без сбоев**; при сбое процессы (обычно все) восстанавливаются с последней контрольной точки.
  - EN: *Checkpointing is typically used for long running in-memory distributed applications. Processes periodically store their memory into persistent disk storage. Can affect the efficiency of the application, even if no fault occurs. If something fails, processes (usually all) restore their state from the previous checkpoint*
- **История происхождения** — это история RDD: для каждого раздела Spark хранит, **какие функции** были применены и **какие входные разделы** участвовали.
  - EN: *Lineage is the history of RDDs. Spark keeps track of each RDD partition's lineage: what functions were applied to produce it, which input data partition were involved*
  - Потерянные разделы **вычисляются заново** по истории происхождения из последних доступных разделов.
    - EN: *Rebuild lost RDD partitions according to lineage, using the latest still available partitions*
  - **Никаких затрат, если ничего не падает** (в отличие от контрольных точек, которым нужен согласованный снимок состояния, consistent snapshot).
    - EN: *No performance cost if nothing fails. Checkpointing requires consistent snapshotting, which affects performance*
  - Лучший результат — **вместе с контрольными точками**: пересчитываются только блоки после последней контрольной точки.
    - EN: *Best result is achieved together with checkpointing. Only the blocks since the last checkpoint must be recomputed*
  - Схема: большие данные → copyFromLocal → MAP → JOIN → MAP → REDUCE → copyToLocal; потерянный (красный) блок пересчитывается только по своей цепочке зависимостей (зелёные блоки), а не вся задача.
- **[доп.]** История происхождения возможна благодаря неизменяемости RDD и **крупнозернистым** (coarse-grained) преобразованиям (одна функция на весь набор данных) — достаточно хранить граф операций, а не сами данные.

## 15. Архитектура и развёртывание
- **Spark на Hadoop YARN**: программа-драйвер (Driver Program, **SparkContext**) ↔ **менеджер кластера** (Cluster Manager) ↔ рабочие узлы (Worker Nodes); на рабочем узле — **исполнитель** (Executor) с **кэшем** (Cache) и несколькими **задачами** (Tasks); драйвер общается с исполнителями напрямую.
  - EN: *Deploying Spark on Hadoop Yarn: Driver Program (SparkContext), Cluster Manager, Worker Node with Executor, Cache and Tasks*
- **Клиентский режим** (client mode): Spark Driver работает в клиентском приложении и шлёт команды в Spark Application Master (в контейнере YARN), который запрашивает ресурсы у YARN Resource Manager и запускает исполнители Spark в контейнерах YARN NodeManager.
  - EN: *Client mode: the Spark Driver runs in the client application and sends application commands to the Spark Application Master in a YARN Container, which requests resources from the YARN Resource Manager and launches Spark Executors* **[доп.]**
- **Кластерный режим** (cluster mode): клиент только запускает приложение; **Spark Driver работает внутри Application Master** в контейнере YARN. **[доп.]** Клиент может отключиться; клиентский режим удобен для интерактивной работы.
  - EN: *Cluster mode: the client only launches the application, and the Spark Driver runs inside the Spark Application Master in a YARN Container* **[доп.]**
- **Ход выполнения** (execution flow):
  1. **Объекты RDD** (RDD Objects) — построить DAG операторов (`rdd1.join(rdd2).groupBy(...).filter(...)`);
     - EN: *RDD Objects: build operator DAG*
  2. **DAGScheduler** — разбить граф на **этапы** (stages) из задач, отправлять каждый этап, когда он готов (не зависит от конкретных операторов); **[доп.]** границы этапов — перемешивания (shuffle);
     - EN: *DAGScheduler: split graph into stages of tasks, submit each stage as ready. Agnostic to operators!*
  3. **TaskScheduler** — запускать задачи через менеджер кластера, **повторять упавшие или отстающие задачи** (failed or straggling) (об этапах не знает; при сбое этапа сообщает DAGScheduler);
     - EN: *TaskScheduler: launch tasks via cluster manager, retry failed or straggling tasks. Doesn't know about stages*
  4. **Рабочий узел** (Worker) — выполнять задачи (в потоках), хранить и отдавать блоки (Block manager).
     - EN: *Worker: execute tasks, store and serve blocks*

## 16. Встроенные расширения
- **Spark SQL** — позволяет смешивать SQL-запросы с программами на Spark (похоже на Pig и Hive).
  - EN: *Spark SQL - Seamlessly mix SQL queries with Spark programs. Similar to Pig and Hive*
- **Spark DataFrames** — параллельные таблицы данных DataFrame.
- **Spark Streaming**; **Structured Streaming** — более высокоуровневая абстракция для потоковой обработки через DataFrame/SQL.
- **GraphX** — параллельные вычисления на графах; **GraphFrames** — интерфейс для графов на основе DataFrame.
  - EN: *GraphX - API for parallel graph computations. GraphFrames - DataFrame based Graph computing API*
- **MLlib** — машинное обучение; **SparkR** — работа со Spark из R.

## 17. Преимущества и недостатки Spark; выводы
**Преимущества:**
- **намного быстрее Hadoop, ЕСЛИ данные помещаются в суммарную память кластера** (collective memory);
  - EN: *Much faster than Hadoop IF data fits into the collective memory*
- больше языков (Scala, Java, Python, R);
- много встроенных расширений (DataFrames, SQL, R, ML, Streaming, Graph);
- постоянно обновляется;
- хорошо подходит для вычислительно сложных алгоритмов на данных среднего и большого объёма.
  - EN: *Well suitable for computationally complex algorithms processing medium-to-large scale data*

**Недостатки:**
- если данные **не помещаются в память** — теряет большинство преимуществ перед MapReduce;
  - EN: *What if data does not fit into the collective memory? Loses most of its advantages over Hadoop MapReduce*
- трудно отслеживать, как (и насколько хорошо) распределены данные;
  - EN: *Difficult to keep in track of how (well) the data is distributed*
- в Java всё ещё много шаблонного кода (boilerplate);
- сохранение в текстовые файлы может быть очень медленным.

**Выводы:**
- RDD — достаточно простая и эффективная модель для широкого класса задач; операций больше, чем Map и Reduce.
  - EN: *RDDs offer a reasonably simple and efficient programming model for a broad range of applications. Spark provides more data manipulation operations than just Map and Reduce*
- Отказоустойчивость (fault tolerance) достигается через **крупнозернистые операции (coarse-grained operations) + историю происхождения (lineage)**.
  - EN: *Spark achieves fault tolerance by providing coarse-grained operations and tracking lineage*
- Однозначное ускорение (speedup), когда данные помещаются в память; большое сообщество, много встроенных инструментов; много способов сделать одно и то же.
- **MapReduce** — когда данные не помещаются в суммарную память кластера (упростить работу можно через Pig/Hive); **иначе — Spark**: быстрее, удобен для прототипирования (prototyping), пользовательские функции подключаются на лету.
  - EN: *Use MapReduce when dealing with large data that does not fit into the collective memory of the cluster. Otherwise it is best to use Spark: it is much faster in general, prototyping is convenient*
- Загрузка данных и приведение их к нужному формату может быть сложной.
- В MapReduce, Pig, Hive или Spark всё **автоматически распараллеливается** и выполняется на кластере.
  - EN: *Whether you choose MapReduce, Pig, Hive or Spark - everything is automatically parallelized in the background and can be executed in computer clusters*
