# Карточки — Лекция 12: Parallel data structures and Apache Spark

<details>
<summary><b>Q:</b> Какие преимущества даёт Hadoop MapReduce?</summary>

MapReduce = Map, GroupBy, Sort, Reduce; создан для Big Data. Даёт distributed file system (HDFS), high scalability, automatic parallelization, automatic fault recovery (данные реплицированы, упавшие tasks перезапускаются на других узлах).

</details>

<details>
<summary><b>Q:</b> Почему MapReduce часто не используют напрямую?</summary>

- Не подходит для prototyping.
- Много custom code даже для простых задач.
- Нужна большая экспертиза для оптимизации.
- Трудно управлять сложными цепочками MapReduce jobs.

</details>

<details>
<summary><b>Q:</b> В чём проблема disk-based обработки в Hadoop MapReduce?</summary>

Все input, intermediate и output данные пишутся на диск; даже сильно уменьшенные данные нельзя держать в памяти между Map и Reduce. Поэтому плохо подходят iterative algorithms, graph processing, machine learning — каждая итерация читает/пишет HDFS.

</details>

<details>
<summary><b>Q:</b> Какие ограничения и сложности у in-memory processing?</summary>

- Данные должны помещаться в collective memory кластера.
- Всё равно нужен диск: если не помещается в память и для fault tolerance.
- Fault tolerance сложнее: если данные только в памяти, сбой затрагивает всё приложение; в Hadoop input реплицирован в HDFS и затронута только последняя Map/Reduce task.

</details>

<details>
<summary><b>Q:</b> Что такое Apache Spark? Ключевые идеи.</summary>

MapReduce-like **in-memory** data processing framework. Операции шире Map/Reduce: Map, Join, Cogroup, Filter, Distinct, Union, Sample, ReduceByKey… **DAG task execution engine** (больше контроля над execution flow). Абстракция **RDD**: input загружается в RDD, к нему применяются transformations и UDF. Языки Scala, Java, Python, R; интеграция с YARN и HDFS.

</details>

<details>
<summary><b>Q:</b> Что такое RDD и каковы его свойства?</summary>

Resilient Distributed Dataset — коллекция data objects, распределённая по кластеру, хранится в RAM или на диске, **immutable/read-only**, строится через parallel transformations, **автоматически восстанавливается** при сбоях (по lineage).

</details>

<details>
<summary><b>Q:</b> Как устроен RDD внутри?</summary>

RDD содержит rows; rows разбиты на **partitions**; partitions распределены между узлами кластера. Row — tuple of records (как в Apache Pig), допускаются nested data structures. Transformation (например Map) выполняется как task на каждой partition и даёт новый RDD.

</details>

<details>
<summary><b>Q:</b> Опишите Spark DAG execution flow.</summary>

Storage blocks → load → RDD → transformations (локально по partitions) → **shuffle** → … → co-partitioned join (без shuffle) → transformations → **action** → результаты partitions собираются в **Driver** как final result.

</details>

<details>
<summary><b>Q:</b> Как в Spark представлены (Key, Value) данные и что делать с длинными tuples?</summary>

Records — tuples; двухэлементный tuple — (Key, Value), как в MapReduce. Операции `...ByKey` (например `groupByKey()`) требуют такой структуры. Для длинных tuples: составные ключи/значения (`("Tartu;programmer", "4000;7")`) или перестройка через `map()`: `data.map(lambda tri: (tri[0], (tri[1], tri[2])))`.

</details>

<details>
<summary><b>Q:</b> Чем Spark на Java неудобнее Python?</summary>

Много boilerplate кода для типов данных и функций; отдельные классы для каждой длины tuple (`Tuple2`…`Tuple9`, доступ `pair._1`). До Java 8 нет lambda — нужны интерфейсы `Function`, `Function2`, `FlatMapFunction`, `PairFunction`. В Java 8: `pairs.reduceByKey((a, b) -> a + b)`.

</details>

<details>
<summary><b>Q:</b> Напишите WordCount на Spark Python API и объясните каждый шаг.</summary>

```python
lines = spark.textFile(input_folder)
words = lines.flatMap(lambda line: line.split() )
pairs = words.map(lambda word: (word, 1) )
wordCounts = pairs.reduceByKey(lambda a, b: a + b )
```
textFile — загрузить строки в RDD; flatMap — строку в несколько слов; map — слово в (word, 1); reduceByKey — суммировать единицы по каждому слову (с shuffle).

</details>

<details>
<summary><b>Q:</b> Как WordCount проходит по partitions (RDD transformations in WordCount)?</summary>

HDFS blocks → `textFile()` → Lines RDD → `flatMap()` → Words RDD → `mapToPair()` → Pairs RDD → `reduceByKey()` → WordCounts RDD → `saveAsTextFile()` → HDFS. Блок ↔ partition один к одному; первые шаги локальны в каждой partition, только reduceByKey делает **shuffle** между partitions.

</details>

<details>
<summary><b>Q:</b> Чем отличаются Actions и Transformations?</summary>

- **Actions**: создать RDD, сохранить RDD, извлечь данные из RDD в driver (collect, take, count, reduce, saveAs…).
- **Transformations**: преобразуют RDD в **новый** RDD, применяют UDF (map, flatMap, filter, reduceByKey, join…).
- **[доп.]** Transformations lazy — строят DAG; вычисление запускает action.

</details>

<details>
<summary><b>Q:</b> Опишите process flow Spark-приложения.</summary>

Data Source (Hadoop, Mesos, file system; можно несколько) → RDD → Transformations (сколько угодно, над одним или несколькими RDD) → Action (извлечь результат) → Results.

</details>

<details>
<summary><b>Q:</b> Как загрузить данные в RDD?</summary>

- Из памяти driver: `sc.parallelize(dataset, slices)` — slices = число partitions.
- Из файлов: `sc.textFile("file.txt")`, `sc.textFile("directory/*.txt")`, `sc.textFile("hdfs://xxx:9000/path/file")`.

</details>

<details>
<summary><b>Q:</b> Как сохранить RDD и как извлечь данные в driver?</summary>

Сохранение: `saveAsTextFile`, `saveAsObjectFile`, `saveAsHadoopFile` (например SequenceFile). Извлечение в память driver: `collect()` — весь RDD списком, `first()` — первый элемент, `take(n)` — первые n. **[доп.]** `collect()` на большом RDD может не поместиться в память driver.

</details>

<details>
<summary><b>Q:</b> Что такое broadcast и когда он нужен?</summary>

`sc.broadcast(data)` рассылает данные на каждый узел, они доступны внутри Spark functions. Для очень маленьких данных можно глобальную переменную, но при > 1 MB это неэффективно. Spark использует **Torrent protocol** для рассылки. **[доп.]** Глобальная переменная уходит с closure каждой task, broadcast — один раз на узел.

</details>

<details>
<summary><b>Q:</b> Назовите actions reduce, count, countByKey.</summary>

`reduce(func)` — агрегирующая функция по всем tuples RDD; `count()` — число элементов; `countByKey()` — число значений для каждого уникального ключа.

</details>

<details>
<summary><b>Q:</b> Map vs FlatMap?</summary>

- **Map**: UDF к каждому tuple → ровно один output tuple (`words.map(lambda word: (word, 1))`).
- **FlatMap**: тоже к каждому tuple, но UDF возвращает **список**, каждый элемент — отдельный tuple нового RDD (`lines.flatMap(lambda line: line.split())`).

</details>

<details>
<summary><b>Q:</b> Перечислите другие map-like transformations.</summary>

`sample(withReplacement, fraction, seed)`, `distinct([numTasks])`, `union(otherDataset)`, `filter(func)`.

</details>

<details>
<summary><b>Q:</b> Что делает groupByKey и почему его стоит избегать?</summary>

Группирует все значения RDD по первому элементу tuple (ключу), результат — nested RDD (ключ → коллекция значений). Такая перестройка неэффективна; лучше `reduceByKey` или `aggregateByKey`, которые сразу применяют агрегацию. **[доп.]** groupByKey гонит все значения по сети в shuffle.

</details>

<details>
<summary><b>Q:</b> Как работает reduceByKey?</summary>

Группирует tuples по первому полю, применяет UDF-агрегацию ко всем значениям группы, выдаёт **один tuple на группу**. Логически = `groupByKey()` + вложенный `reduce(UDF)`. **[доп.]** Сначала частично агрегирует на каждой partition (combiner), поэтому shuffle меньше.

</details>

<details>
<summary><b>Q:</b> Что делают join и cogroup?</summary>

Для (K, V) и (K, W):
- `join` → (K, (V, W)) — все пары элементов для каждого ключа;
- `cogroup` → (K, Seq[V], Seq[W]).

</details>

<details>
<summary><b>Q:</b> Чем различается tuple unpacking в Python 2 и Python 3 в Spark?</summary>

Python 2: `data.map(lambda (a, b, c) : (a, (b, c)))`. Python 3 не разрешает распаковку в аргументах lambda: `data.map(lambda tri: (tri[0], (tri[1], tri[2])))`.

</details>

<details>
<summary><b>Q:</b> Как число partitions влияет на параллелизм?</summary>

Partitions делятся между workers. В кластере из 50 workers: 1 partition — операции не параллелятся; 200 partitions — по 4 на worker. Рекомендуется **2–4 partitions на CPU**. Для (K, V) keyspace партиционируется автоматически; число можно задать: `sc.textFile(path, 10)`.

</details>

<details>
<summary><b>Q:</b> Как перенести MPI-подход на Spark?</summary>

- Partitions ≈ MPI processes (N workers vs M partitions).
- Данные, которые должны быть вместе (соседние блоки матрицы), — одинаковый Key или custom partitioner.
- Локальные вычисления — `map()`/`mapPartitions()`.
- Вместо сообщений: пересчитать ключи и перемешать records (k-means), или вычислить «сообщения» как RDD и join по ключам с предыдущим RDD.

</details>

<details>
<summary><b>Q:</b> Почему не стоит без нужды использовать ...ByKey операции?</summary>

Все `...ByKey` включают **repartitioning by key** (shuffle). Если данные не нужно перераспределять, агрегировать внутри уже существующих partitions можно `map()` или `mapPartitions()`.

</details>

<details>
<summary><b>Q:</b> Что такое lazy evaluation и зачем persist/cache?</summary>

Spark вычисляет лениво и может отбрасывать промежуточные RDD для экономии памяти. `rdd.persist(StorageLevel.MEMORY_ONLY)` заставляет кэшировать RDD после первого вычисления. Нужно, когда RDD используется **несколько раз** — иначе он пересчитывается заново (итеративные алгоритмы).

</details>

<details>
<summary><b>Q:</b> Перечислите persistence levels.</summary>

`DISK_ONLY`, `MEMORY_ONLY`, `MEMORY_AND_DISK`, `MEMORY_ONLY_SER` (serialized: компактнее, но больше CPU), `MEMORY_ONLY_2` (реплика на 2 executors).

</details>

<details>
<summary><b>Q:</b> Почему fault recovery сложнее в in-memory frameworks?</summary>

В Spark реплицирован в HDFS только исходный input; промежуточные данные в памяти теряются при сбое узла. В Hadoop MR все данные между шагами в HDFS, упавшую task легко повторить. Повтор долгих задач в больших кластерах дорог.

</details>

<details>
<summary><b>Q:</b> Что такое checkpointing, плюсы и минусы?</summary>

Процессы периодически сохраняют свою память в persistent storage; при сбое (обычно все) восстанавливаются с последнего checkpoint. Используется для долгих in-memory приложений. Минус — снижает эффективность **даже без сбоев** (нужен consistent snapshot).

</details>

<details>
<summary><b>Q:</b> Что такое lineage и как Spark восстанавливает потерянные данные?</summary>

Lineage — история RDD: для каждой partition хранится, какие функции применялись и какие input partitions участвовали. Потерянные partitions **перевычисляются** по lineage из последних доступных partitions. Нет затрат, если ничего не падает.

</details>

<details>
<summary><b>Q:</b> Checkpointing vs Lineage — сравните; почему лучше вместе?</summary>

Checkpointing — постоянная цена (snapshot), быстрое восстановление. Lineage — бесплатен без сбоев, но восстановление = пересчёт, цепочка может быть длинной. Вместе: пересчитываются только блоки после последнего checkpoint.

</details>

<details>
<summary><b>Q:</b> Почему Spark может использовать lineage для fault tolerance?</summary>

RDD immutable, а transformations **coarse-grained** (одна функция ко всему набору данных), поэтому достаточно хранить граф операций, а не сами данные, и детерминированно пересчитать потерянную partition.

</details>

<details>
<summary><b>Q:</b> Опишите архитектуру Spark на кластере (YARN).</summary>

Driver Program с **SparkContext** ↔ **Cluster Manager** ↔ Worker Nodes. На каждом worker — **Executor** с Cache и Tasks; driver взаимодействует с executors напрямую.

</details>

<details>
<summary><b>Q:</b> Client mode vs Cluster mode при запуске на YARN?</summary>

- Client mode: Spark Driver работает в клиентском приложении, шлёт команды в Spark Application Master (YARN Container), тот запрашивает ресурсы у YARN Resource Manager и запускает Executors в контейнерах NodeManager.
- Cluster mode: клиент только запускает приложение; **Driver внутри Application Master** на кластере.

</details>

<details>
<summary><b>Q:</b> Опишите execution flow: RDD Objects → DAGScheduler → TaskScheduler → Worker.</summary>

1. RDD Objects: строится operator DAG (`rdd1.join(rdd2).groupBy(...).filter(...)`).
2. DAGScheduler: разбивает граф на **stages** of tasks, отправляет stage когда готов; agnostic to operators.
3. TaskScheduler: запускает tasks через cluster manager, повторяет failed/straggling tasks; не знает о stages (stage failed → DAGScheduler).
4. Worker: выполняет tasks в threads, хранит и отдаёт blocks (Block manager).

</details>

<details>
<summary><b>Q:</b> Какие встроенные расширения есть у Spark?</summary>

Spark SQL (как Pig/Hive), DataFrames, Spark Streaming и Structured Streaming, GraphX и GraphFrames, MLlib, SparkR.

</details>

<details>
<summary><b>Q:</b> Преимущества и недостатки Spark?</summary>

- Плюсы: намного быстрее Hadoop, **если данные помещаются в collective memory**; Scala/Java/Python/R; много встроенных расширений; постоянно развивается; хорош для вычислительно сложных алгоритмов на medium-to-large данных.
- Минусы: если данные не помещаются в память — теряет большинство преимуществ; трудно отслеживать распределение данных; Java boilerplate; сохранение в text files очень медленное.

</details>

<details>
<summary><b>Q:</b> Когда выбирать MapReduce, а когда Spark?</summary>

MapReduce — когда данные не помещаются в collective memory кластера (упростить — Pig/Hive). Иначе Spark: в целом намного быстрее, удобен для prototyping, UDF подключаются на лету. В обоих случаях всё автоматически распараллеливается и выполняется на кластере.

</details>
