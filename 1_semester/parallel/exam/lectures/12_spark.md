# Лекция 12: Parallel data structures and Apache Spark

Слайды: spark2026.pdf (Pelle Jakovits)

## 1. MapReduce и его ограничения
- **MapReduce model**: Map → (GroupBy, Sort) → Reduce; данные хранятся в **HDFS** (Hadoop Distributed File System) — storage, distribution и **replication**.
- Преимущества Hadoop MapReduce (MapReduce = Map, GroupBy, Sort, Reduce), создан для Big Data:
  - distributed file system;
  - high scalability;
  - automatic parallelization;
  - automatic fault recovery: данные реплицированы, упавшие tasks перезапускаются на других узлах.
- **Is MapReduce sufficient?** Один из самых используемых Big Data frameworks, но напрямую его часто не используют, потому что:
  - не подходит для **prototyping**;
  - много custom code даже для простейших задач;
  - нужна большая экспертиза для оптимизации;
  - сложно управлять длинными **цепочками** MapReduce jobs.

## 2. Disk-based vs In-Memory processing
- В Hadoop MapReduce **все** input, intermediate и output данные пишутся на **диск**; даже если данные сильно уменьшились, их нельзя держать в памяти между Map и Reduce.
- MapReduce плохо подходит для **iterative algorithms, graph processing, machine learning** — каждая итерация = новая job с чтением/записью HDFS.
- **In-memory processing**: держать данные в памяти между операциями; input/output по-прежнему можно брать из/писать в HDFS. Выигрывают вычислительно сложные приложения.
- Ограничения in-memory:
  - данные должны помещаться в **collective memory** кластера;
  - всё равно нужна поддержка диска — если не помещается в память и для fault tolerance;
  - **fault tolerance сложнее**: если данные только в памяти, сбой затрагивает всё приложение; в Hadoop input реплицирован в HDFS, и затронута только последняя Map или Reduce task.

## 3. Apache Spark — обзор
- **MapReduce-like in-memory** data processing framework.
- Вместо только Map & Reduce — Map, Join, Cogroup, Filter, Distinct, Union, Sample, ReduceByKey и т.д.
- **DAG** (directed acyclic graph) **task execution engine** — пользователь больше контролирует execution flow.
- Абстракция **RDD** (Resilient Distributed Datasets): input загружается в RDD, к нему применяются RDD transformations и **UDF** (user defined functions).
- Больше, чем замена MapReduce:
  - языки: **Scala, Java, Python, R**;
  - встроенные инструменты для SQL, stream processing, ML, graph processing;
  - интеграция с **Hadoop YARN и HDFS**;
  - есть во всех крупных облаках (IBM Cloud, AWS, Google Cloud, Azure) рядом с Hadoop MapReduce.

## 4. Resilient Distributed Datasets (RDD)
- Свойства RDD:
  - коллекция data objects;
  - **distributed** по кластеру;
  - хранится в **RAM или на диске**;
  - **immutable / read-only**;
  - строится через **parallel transformations**;
  - **автоматически восстанавливается** при сбоях.
- Структура:
  - содержит **rows**; rows разбиты на **partitions**; partitions распределены между узлами;
  - row — **tuple** of records (как в Apache Pig); допускаются nested data structures.
- **Spark execution flow** (схема): RDD = список records → разбит на partitions на Node 1/Node 2 → на каждой partition выполняется transformation task (например Map), partition обрабатывается по отдельным records → результат — **новый RDD**.
- **Spark DAG execution flow** (схема): Storage blocks → `load` → RDD → transformations → **shuffle** → … → co-partitioned join (**no shuffle**) → transformations → **action** → результаты собираются в **Driver** (final result).

## 5. Tuples и (Key, Value)
- Records в RDD — tuples: `("tartu", "programmer", 4000, 7)`, `("A dog jumped over a fence")`.
- Двухэлементный tuple — особый случай **(Key, Value)**, как в MapReduce. Некоторые операции требуют такой структуры (например `GroupByKey()`).
- Тогда используют составные ключи/значения: `("Tartu;programmer", 4000)`, `("Tartu;programmer", "4000;7")`.

## 6. Spark API: Java и Python, WordCount
- **Java**: много boilerplate, связанного с типами данных и функций; отдельные классы для tuple каждой длины (`Tuple2` … `Tuple9`):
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
- **Transformations**: перестраивают/преобразуют RDD в **новые** RDD, применяют UDF.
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
  - `collect()` — весь RDD как список;
  - `first()` — первый элемент;
  - `take(n)` — первые n элементов списком.
- **Broadcast** — разослать данные на каждый узел кластера, доступны внутри Spark functions:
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
  - **[доп.]** Глобальная переменная пересылается вместе с closure каждой task; broadcast — один раз на узел.
- **Другие actions**: `reduce(func)` — агрегирующая функция по всем tuples; `count()` — число элементов; `countByKey()` — число значений для каждого ключа.

## 9. RDD Transformations
- **Map** — UDF к каждому tuple, ровно один output на input:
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
```python
words = file.flatMap(lambda line: line.split())
```
- **Другие map-like**: `sample(withReplacement, fraction, seed)`, `distinct([numTasks])`, `union(otherDataset)`, `filter(func)`.
- **GroupBy / GroupByKey** — группирует все значения RDD; ключ — **первое значение tuple**; результат — **nested RDD**:
```python
wordCounts = pairs.groupByKey()
```
  - такая перестройка **неэффективна, по возможности избегать** — лучше `reduceByKey` или `aggregateByKey`, которые сразу применяют агрегирующую функцию к сгруппированным данным.
- **ReduceByKey** — группирует tuples по первому полю, применяет UDF-агрегацию внутри группы, выдаёт **один tuple на группу**; = `GroupByKey()` + вложенный `Reduce(UDF)`:
```python
pairs = words.map(lambda word: (word, 1) )
wordCounts = pairs.reduceByKey(lambda a, b: a + b )
```
  - **[доп.]** Преимущество перед groupByKey: частичная агрегация (combine) на каждой partition до shuffle — по сети идёт меньше данных.
- **Working with Keys**: `...ByKey` операции ожидают (Key, Value); более длинные tuples сначала перестраивают через `map()`:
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
- **cogroup(otherDataset, [numTasks])**: (K, V) и (K, W) → (K, Seq[V], Seq[W]).

## 10. WordCount: RDD transformations по шагам
- Input Dataset (HDFS blocks) → `textFile()` → **Lines RDD** (`"cat yawned in the garden"`, …) → `flatMap()` → **Words RDD** (`"cat"`, `"yawned"`, …) → `mapToPair()` → **Pairs RDD** (`("cat",1)`, …) → `reduceByKey()` (**shuffle** между partitions) → **WordCounts RDD** (`("garden",2)`, `("dog",2)`, …) → `saveAsTextFile()` → Output Dataset (HDFS).
- Блоки HDFS ↔ partitions один к одному; textFile/flatMap/map выполняются **локально в каждой partition**; только reduceByKey перемешивает данные.

## 11. Spark partitions
- Partition — естественная единица блоков данных в параллельной системе; RDD содержит от 1 до X partitions, они делятся между параллельными workers.
- Кластер из 50 workers: 1 partition — **нет параллелизма**; 200 partitions — каждому worker по 4; рекомендуется **2–4 partitions на CPU**.
- Для (Key, Value) — keyspace партиционируется автоматически.
- Spark сам оптимизирует число partitions, но можно задать: `rdd1 = sc.textFile("/home/hdadmin/wc-data.txt", 10)`.

## 12. Spark vs MPI
- Partitions ≈ MPI processes (N workers vs M partitions).
- Данные, которые должны быть вместе (соседние блоки матрицы), получают **одинаковый Key** → партиционируются вместе; можно написать **custom partitioner**.
- Вместо локальных вычислений MPI — `map()` или `mapPartitions()`.
- Вместо отправки сообщений:
  - **пересчитать ключи** и перемешать все records RDD (например, пересчёт кластеров в k-means);
  - вычислить новые «сообщения» как RDD и **join** по ключам с предыдущим RDD.
- Избегать `reduceByKey` и других `...ByKey`, если данные не нужно реально перераспределять: ByKey включает **repartitioning by key**; агрегировать внутри уже существующих partitions можно `map()`/`mapPartitions()`.

## 13. Persistence / Caching
- Spark использует **lazy evaluation**; промежуточные RDD могут отбрасываться для экономии памяти.
- Чтобы сохранить промежуточные данные в памяти: `lineLengths.persist(StorageLevel.MEMORY_ONLY);` — RDD кэшируется после первого вычисления.
- **Кэшировать стоит, когда RDD используется несколько раз!** **[доп.]** Иначе при каждом action весь lineage пересчитывается заново (типично для итеративных алгоритмов).
- **Persistence levels**:
  - `DISK_ONLY`;
  - `MEMORY_ONLY`;
  - `MEMORY_AND_DISK`;
  - `MEMORY_ONLY_SER` — serialized: эффективнее по памяти, но больше CPU;
  - `MEMORY_ONLY_2` — реплицировать на 2 executors.

## 14. Fault tolerance: Checkpointing и Lineage
- Сбои неизбежны в больших кластерах, повтор долгих задач дорог. Для in-memory frameworks восстановление сложнее:
  - в Spark реплицирован в HDFS только **исходный input**;
  - в Hadoop MR данные реплицированы в HDFS, упавшие tasks легко повторить.
- Два подхода Spark: **Checkpointing** и **Lineage**; особенно важно для streaming.
- **Checkpointing**: для долгих in-memory распределённых приложений; процессы периодически сохраняют свою память в persistent storage; **снижает эффективность даже без сбоев**; при сбое процессы (обычно все) восстанавливаются с последнего checkpoint.
- **Lineage** — история RDD: для каждой partition Spark хранит, **какие функции** были применены и **какие input partitions** участвовали.
  - Потерянные partitions **перевычисляются** по lineage из последних доступных partitions.
  - **Нет затрат, если ничего не падает** (в отличие от checkpointing, которому нужен consistent snapshot).
  - Лучший результат — **вместе с checkpointing**: пересчитываются только блоки после последнего checkpoint.
  - Схема: Big Data → copyFromLocal → MAP → JOIN → MAP → REDUCE → copyToLocal; потерянный (красный) блок пересчитывается только по своей цепочке зависимостей (зелёные блоки), а не вся задача.
- **[доп.]** Lineage возможен благодаря immutable RDD и **coarse-grained** transformations (одна функция на весь набор данных) — достаточно хранить граф операций, а не сами данные.

## 15. Архитектура и развёртывание
- **Spark on Hadoop YARN**: Driver Program (**SparkContext**) ↔ **Cluster Manager** ↔ Worker Nodes; на worker — **Executor** с **Cache** и несколькими **Tasks**; driver общается с executors напрямую.
- **Client mode**: Spark Driver работает в клиентском приложении и шлёт команды в Spark Application Master (в YARN Container), который запрашивает ресурсы у YARN Resource Manager и запускает Spark Executors в контейнерах YARN NodeManager.
- **Cluster mode**: Client только запускает приложение; **Spark Driver внутри Application Master** в YARN Container. **[доп.]** Клиент может отключиться; client mode удобен для интерактивной работы.
- **Execution flow**:
  1. **RDD Objects** — построить operator DAG (`rdd1.join(rdd2).groupBy(...).filter(...)`);
  2. **DAGScheduler** — разбить граф на **stages** of tasks, отправлять stage, когда готов (agnostic to operators); **[доп.]** границы stages — shuffle;
  3. **TaskScheduler** — запускать tasks через cluster manager, **повторять failed или straggling tasks** (не знает о stages; при stage failure сообщает DAGScheduler);
  4. **Worker** — выполнять tasks (threads), хранить и отдавать blocks (Block manager).

## 16. Встроенные расширения
- **Spark SQL** — смешивать SQL-запросы с Spark-программами (похоже на Pig и Hive).
- **Spark DataFrames** — параллельные DataFrames.
- **Spark Streaming**; **Structured Streaming** — более высокоуровневая абстракция для DataFrame/SQL streaming.
- **GraphX** — параллельные графовые вычисления; **GraphFrames** — DataFrame-based graph API.
- **MLlib** — machine learning; **SparkR** — Spark из R.

## 17. Преимущества и недостатки Spark; выводы
**Преимущества:**
- **намного быстрее Hadoop, ЕСЛИ данные помещаются в collective memory**;
- больше языков (Scala, Java, Python, R);
- много встроенных расширений (DataFrames, SQL, R, ML, Streaming, Graph);
- постоянно обновляется;
- хорошо подходит для вычислительно сложных алгоритмов на medium-to-large данных.

**Недостатки:**
- если данные **не помещаются в память** — теряет большинство преимуществ над MapReduce;
- трудно отслеживать, как (хорошо) распределены данные;
- в Java всё ещё много boilerplate;
- сохранение в text files может быть очень медленным.

**Выводы:**
- RDD — достаточно простая и эффективная модель для широкого класса задач; операций больше, чем Map и Reduce.
- Fault tolerance через **coarse-grained operations + lineage**.
- Однозначный speedup, когда данные помещаются в память; большое сообщество, много интегрированных инструментов; много способов сделать одно и то же.
- **MapReduce** — когда данные не помещаются в collective memory (упростить можно Pig/Hive); **иначе — Spark**: быстрее, удобен для prototyping, UDF подключаются на лету.
- Загрузка данных и приведение к нужному формату может быть сложной.
- В MapReduce, Pig, Hive или Spark всё **автоматически распараллеливается** и выполняется на кластере.
