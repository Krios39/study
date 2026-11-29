# Лекция 13: Distributed DataFrames and Parallel computing models for Graph processing

Слайды: sparkDataframesandgraphs2026.pdf (Pelle Jakovits; DataFrames: слайды 2–30; graph processing: 31–66)

# Часть 1. Distributed DataFrames (Spark)

## 1. DataFrame abstraction
- **DataFrame** — табличный формат данных:
  - EN: *DataFrame is a tabular format of data. Data objects are divided into rows and labelled columns. Column data types are fixed*
  - объекты разбиты на **строки (rows)** и **именованные столбцы (labelled columns)**;
  - **типы столбцов фиксированы**.
- Упрощает работу с табличными данными (tabular datasets): реструктуризация и манипуляция таблицами, применение user defined functions к столбцам.
  - EN: *Simplifies working with tabular datasets: restructuring and manipulating tables, applying user defined functions to columns*
- Реализации: **Pandas DataFrame** (Python), **DataFrames в R**. Они нераспределённые — Spark DataFrame переносит ту же идею на кластер.

## 2. Spark DataFrames
- Хранятся в **Resilient Distributed Datasets (RDD)** ⇒ операции над Spark DataFrames **изначально параллельны** (inherently parallel).
  - EN: *Stored in Resilient Distributed Datasets (RDD). Operations on Spark DataFrames are inherently parallel*
- API отличается от Spark RDD API — он **column focused**: функции применяются к **столбцам**, а не к кортежам-строкам:
  - EN: *Different API from Spark RDD. DataFrame API is more column focused. Functions are applied on columns rather than row tuples*
  - `map(fun)` → `select(cols)`, `withColumn(col, fun(col))`;
  - `reduceByKey(fun)` → `agg(fun(col))`, `sum(col)`, `count(col)`.
- **Оптимизируются «под капотом»** (optimized under-the-hood): оптимизации логического плана выполнения + оптимизации генерации физического кода и развёртывания (см. §8).
  - EN: *Optimized under-the-hood: logical execution plan optimizations, physical code generation and deployment optimizations*
- Можно создать из многих источников: structured data files (json, csv, …), RDD, Pandas или R DataFrames.
  - EN: *Can be constructed from a wide array of sources: structured data files (json, csv, ...), RDDs, Pandas or R DataFrames*
- **Partitions** (рисунок слайда 4): таблица на master разбита на части по workers (Worker 1: id 4,5; Worker 2: id 1,2; Worker 3: id 3,6); каждый worker считает `sum` своей партиции ($450, $650, $300), master объединяет частичные суммы → TOTAL $1,400. Т.е. агрегат = локальные частичные агрегаты + комбинирование.

## 3. Загрузка, создание и сохранение DataFrames
- **Из файлов** — schema может выводиться автоматически (`inferSchema`):
  - EN: *DataFrame schema can be generated automatically*
```python
df = spark.read.option("inferSchema", True) \
                        .json("/data/people.json")

df = spark.read.option("header","true") \
                        .option("inferSchema", True) \
                        .option("delimiter", ":") \
                        .csv("/data/Top_1000_Songs.csv")
```
- **Из существующего RDD** — schema нужно задать **отдельно** (пример: RDD `people` из кортежей (name, age)):
  - EN: *When loading from an existing RDD, we must specify schema separately*
```python
schema = StructType([
                   StructField("name", StringType(), True),
                   StructField("age", StringType(), True)])
peopleDF = spark.createDataFrame(people, schema)
```
  (третий аргумент `StructField` — nullable.)
- **Из Pandas DataFrame**: `sparkDF = spark.createDataFrame(dataframe)` (на слайде — pandas-таблица из `np.random.rand(6, 6)`, столбцы получают имена 0…5).
- **Сохранение**: форматы csv, json, text, binary и др.
  - Количество выходных файлов контролируется `df.coalesce(N)` — перестраивает DF в N партиций (≈ N файлов).
    - EN: *You can control how many files are created using df.coalesce(N). It re-structures DF into N partitions*
  - **Осторожно: каждая партиция DF должна помещаться в память!** (`coalesce(1)` = весь DF в одной партиции на одном executor.)
    - EN: *Be careful, each DF partition should fit into memory!*
```python
df.write \
   .format("csv") \
   .option("header",True) \
   .option("compression","gzip") \
   .save("output_folder")

df.coalesce(1).write \
   .format("json") \
   .save("output_folder")
```

## 4. Манипуляции с DataFrames
- Типы операций:
  - **DataFrame operations** — информация о содержимом и структуре; трансформация структуры; group, select, add, modify columns.
    - EN: *DataFrame operations: provide information about content and structure, transform DataFrame structure, group, select, add, modify columns*
  - **Column functions** — генерируют/меняют содержимое столбцов; **те же column functions, что и в SQL**; можно добавлять **UDF** как новые column functions.
    - EN: *Column Functions: generate or change the content of columns. Shares the same column functions with SQL. Can add UDF's as new Column functions*
- Структура: `bank_accounts.printSchema()` — дерево `root |-- Last_Name: string (nullable = true) …`.
- Содержимое: `bank_accounts.show()`; проекция: `bank_accounts.select("Balance", "City")`.
- **WordCount на DataFrames**:
```python
lines = spark.read.text(input_folder)
words = lines.select(explode(split( lines.value, " ")).alias("word"))
wordCounts = words.groupBy("word").count()
wordCounts.show(10)
```
  - `lines` — один столбец `value` (строка файла); `split` и `explode` — **column functions**: `split` делает список слов, `explode` превращает список в несколько записей (по строке на слово); затем `groupBy("word").count()`.
    - EN: *Lines DataFrame contains a single column: value - a single line from the text file. Split the value column into words and explode the resulting list into multiple records. Explode and split are column functions*
- **Обращение к столбцам** (4 способа): `df.column`, `df['column']`, `F.col("column")`, `"column"`:
```python
accounts.select( "Balance",
                            accounts.Balance,
                            accounts['Balance'],
                            F.col("Balance") )
```
- **Изменение столбцов**:
  - переименование в выражении: `df.col.alias("new_label")`;
  - приведение типа: `df.col.cast("string")`, `df.col("Balance").cast(StringType())`;
  - `accounts.select(accounts.balance.cast("double").alias("bal"))`.
- **Добавление столбцов**: `df2 = df.withColumn('age2', df.age + 2)` — если столбец с таким именем уже есть, он **перезаписывается**. Переименование: `df2 = df.withColumnRenamed('age', 'age2')`.
  - EN: *Add a new column: df2 = df.withColumn('age2', df.age + 2). If new column label already exists, it is replaced/overwritten*
- **Grouping**:
```python
bank_accounts.groupBy("City", "bank_name").sum("Balance")
bank_accounts.groupBy("City", "bank_name").agg(F.sum("Balance"))
```
  Результат: столбцы `City | bank_name | sum(Balance)` — по одной строке на группу.
- **Joins**: по join expression или по join key:
  - EN: *DataFrames can be joined by defining the join expression or join key*
```python
df = business.join(review,
             business.business_id == review.business_id)

df = business.join(review, "business_id")
df = broadcast(business).join(review, "business_id")
```
  - **Broadcast join** (опционально): один DataFrame полностью читается в память, выполняется **in-memory join** (без shuffle большой таблицы). Таблицу оборачивают в `broadcast(df)`; если помечены обе — Spark рассылает меньшую.
    - EN: *Supports optional broadcast join. One DataFrame is fully read into memory and In-Memory join is performed. Wrap one of the tables with broadcast(df). When both joined tables are marked, Spark broadcasts smaller table*

## 5. Window functions
- Позволяют изменить, **как aggregation functions применяются** (how aggregation functions are applied) внутри DataFrame:
  - EN: *Window functions allow to modify how aggregation functions are applied inside DataFrames*
  - вложенные агрегации **без изменения структуры исходного DataFrame**;
    - EN: *Compute nested aggregations without changing the original DataFrame structure*
  - строки обрабатываются группами, но **для каждой входной строки возвращается своё значение** (в отличие от `groupBy`, который схлопывает группу в одну строку);
    - EN: *Process rows in groups while still returning a single value for every input row*
  - поддерживаются **sliding windows** и **cumulative aggregations**.
    - EN: *Supports sliding windows and cumulative aggregations*
- `over(Window)`:
```python
bankWind = Window.partitionBy("bank_name")
cityWind = Window.partitionBy("City")
bank_a.select("City", "bank_name", "Balance") \
          .withColumn("bank_sums", F.sum("Balance").over(bankWind))) \
          .withColumn("city_sums", F.sum("Balance").over(cityWind))
```
  Каждая строка сохраняется, к ней добавляются сумма по её банку и сумма по её городу (напр., две строки AIRDRIE AB с разными банками имеют одинаковый `city_sums` = 432, но разные `bank_sums`).
- **Sliding window**:
  - `rowsBetween` — размер окна по **фиксированному числу строк**: `Window.partitionBy("bank_name").orderBy("year").rowsBetween(-2, 2)` (2 строки до и 2 после);
    - EN: *RowsBetween - Window size based on fixed number of rows*
  - `rangeBetween` — размер окна по **значениям столбца**: `.rangeBetween(-10, 10)` (строки, у которых `year` в пределах ±10 от текущей).
    - EN: *RangeBetween - Window size based on column values*

## 6. Crosstab, Pivot и другие функции
- **Crosstab** — таблица частот (frequency table) между двумя столбцами: `bank_accounts.crosstab("City", "bank_name")` → строки = города, столбцы = банки, ячейки = число записей.
  - EN: *Crosstab operation creates a frequency table between two DataFrame columns*
- **Pivot** — `pivot(col, [fields])` превращает DF в crosstable с **выбранной aggregation function**; необязательный список полей задаёт, какие значения станут столбцами, иначе — **все возможные значения** pivot-столбца:
  - EN: *pivot(col, [fields]) DF into a crosstable with a chosen aggregation function. Takes an optional list of fields to transform into columns, otherwise all possible values of pivot column are transformed into columns*
```python
bank_accounts.groupBy("City") \
                     .pivot("bank_name", ["BANK OF MONTREAL ", "BANK OF NOVA SCOTIA ",
                                                        "CITIBANK CANADA "] ) \
                     .sum("Balance")
```
  Пустые комбинации → `null`. **[доп.]** Явный список значений избавляет Spark от отдельного прохода для поиска distinct значений.
- Другие функции:
  - `collect_list(col)` — aggregation: собрать все значения столбца в список;
  - `sort_array(col)` — сортировка массива внутри столбца;
  - `histogram(col, bins)` — гистограмма столбца по b неравномерно распределённым bins;
  - `sentences(str, lang, locale)` — токенизация текста на предложения;
  - `ngrams(sentences, N, K, pf)` — top-k N-грамм из токенизированных предложений;
  - `corr(col1, col2)` — коэффициент корреляции Пирсона двух числовых столбцов.

## 7. User Defined Functions (UDF)
- В качестве UDF можно использовать функции на Java, Scala, Python, R.
  - EN: *Java, Scala, Python, R functions can be used as UDF*
- Python-функции используются напрямую, но **нужно указать выходную schema и типы данных**: `tfidf_udf = F.udf(tfidf, DoubleType())`.
  - EN: *Python functions can be used directly, but must specify their output schema and data types*
- Есть специальные **Pandas DataFrame UDFs**.
- Пример — top-3 баланса в каждой группе:
```python
def top3(balances):                 #Define Python function
    sorted(balances)
    top2 = balances[1] if len(balances) > 1 else None
    top3 = balances[2] if len(balances) > 2 else None
    return (balances[0],top2,top3)

schema = StructType([               #Define function output data structure
    StructField("top1", DoubleType(), True),
    StructField("top2", DoubleType(), True),
    StructField("top3", DoubleType(), True),
])
                                    #Register function as UDF
top3_udf = F.udf(top3, schema)

tops = bank_accounts.groupBy("City", "bank_name")
tops.agg(top3_udf(collect_list("Balance")).alias("balances"))
```
  - `collect_list` собирает балансы группы в список → UDF возвращает **struct** (`balances: struct` с полями top1, top2, top3).
  - **[доп.]** `sorted(balances)` на слайде не присваивается, т.е. список фактически не сортируется (нужно `balances = sorted(balances, reverse=True)`).
- **Nested columns** выбираются через точку: `tops.select("City", "bank_name", "balances.top1", "balances.top2", "balances.top3")`; отсутствующие значения → `null`.

## 8. Spark Optimizations
- **Catalyst optimizer** (диаграмма): Spark SQL, DataFrames, Datasets → **Logical plan** → Catalyst optimizer → **Optimized plan** → RDDs. Код на **чистых RDD идёт мимо Catalyst** напрямую в RDDs — не оптимизируется.
  - EN: *Catalyst optimizer: Spark SQL, DataFrames and Datasets are turned into a logical plan, optimized by Catalyst into an optimized plan and executed as RDDs; plain RDD code bypasses Catalyst* **[доп.]**
- **Adaptive Query Execution (AQE)**:
  - работает при использовании **строгого DataFrame или SQL API** — Spark знает больше о типах операций и типах данных и **полностью контролирует** генерируемые RDD-операции;
    - EN: *Adaptive Query Execution happens when using strict DataFrame or SQL API. Spark has more information about the type of operations, data types, and is in full control over generated RDD operations*
  - оптимизация по **runtime metrics**:
    - **Coalescing post-shuffle partitions** — подстраивает число RDD партиций после shuffle;
      - EN: *Coalescing post-shuffle partitions: adjusts number of RDD partitions after shuffling*
    - **Converting sort-merge join → broadcast join** — если один датасет намного меньше, он загружается в память;
      - EN: *Converting sort-merge join to broadcast join: if one dataset is much smaller, it is loaded to memory*
    - **Skew join optimization** — делит очень большие tasks/partitions на несколько меньших.
      - EN: *Skew join optimization: splits very large tasks/partitions into multiple smaller tasks/partitions*
- **[доп.]** UDF для Catalyst — «чёрный ящик»: внутрь Python UDF оптимизатор не заглядывает, поэтому встроенные column functions предпочтительнее.

## 9. RDD vs DataFrames
| RDD | DataFrames |
|---|---|
| сырые **unstructured** данные | данные в (вложенном) **табличном** формате |
| кортежи **переменной длины и типов** | **фиксированное** число столбцов и фиксированные типы |
| нужны **низкоуровневые** трансформации | хватает общих операций (`groupBy`, `withColumn`, `agg`) |
| хотим оптимизировать **вручную, на низком уровне** | больше информации о структуре/schema ⇒ больше возможностей для **автоматической** оптимизации |

EN: *RDD: when dealing with raw unstructured data, tuples of variable length and types, need to apply lower-level transformations, want to optimize on the lower-level. DataFrames: when data is structured in a (nested) tabular format, fixed number of columns and fixed column types, general data transformation operations (groupBy, withColumn, agg) are enough; more information about the data structure/schema gives more opportunity for automatic optimization*

# Часть 2. Parallel Graph processing

## 10. Зачем отдельные модели для графов
- Можно обрабатывать огромные графы в **Hadoop MapReduce**, но:
  - EN: *We could use Hadoop MapReduce to process Huge graphs. Not efficient for iterative algorithms. Often requires redesigning algorithms that utilize graph traversal*
  - **неэффективно для итеративных алгоритмов** (каждая итерация — отдельная задача: чтение/запись всего графа с диска и shuffle);
  - часто требует **переделывать алгоритмы**, основанные на обходе графа (graph traversal).
- Решение — модели, подходящие для итеративных графовых алгоритмов, например **Bulk Synchronous Parallel**, использующие **in-memory** структуры данных.
  - EN: *Use parallel computing models suitable for iterative graph algorithms, such as Bulk Synchronous Parallel model. Take advantage of in-memory datastructures*

## 11. Bulk Synchronous Parallel (BSP) model
- BSP — distributed computing model для **высокопроизводительных итеративных вычислений** (**[доп.]** Valiant, 1990).
  - EN: *Bulk Synchronous Parallel (BSP) is a distributed computing model for high-performance iterative computations*
- Вычисление (computation) — последовательность **super-steps**; каждый super-step из 3 стадий:
  - EN: *Computations consist of a sequence of Super-steps. Each super-step consist of 3 stages: 1. Concurrent local computation, 2. Communication between threads, 3. Barrier synchronisation*
  1. **Concurrent local computation**;
  2. **Communication** между threads (message passing);
  3. **Barrier synchronisation**.
- По сравнению с MapReduce лучше подходит для графовых алгоритмов:
  - EN: *Compared to MapReduce it is more suited for graph algorithms: current state is kept in memory between iterations, only updates to the state are synchronized between processes, supports large number of iterations and computationally less intensive iterations*
  - текущее состояние **хранится в памяти между итерациями**;
  - между процессами синхронизируются **только обновления состояния**;
  - поддерживает **большое число итераций**;
  - и **вычислительно лёгкие** итерации.
- Для синхронизации данных — **message passing**; **bulk communication** проще организовать и оптимизировать.
  - EN: *Message passing is used for data synchronization. Bulk communication is easier to manage and optimize*
- Благодаря barrier каждое вычисление внутри super-step **на 100% независимо** (сообщения текущего шага будут видны только на следующем) ⇒ нет race conditions внутри шага.
  - EN: *Using barrier synchronization means that each computation is 100% independent (inside a super-step)*

## 12. Pregel model
- Основан на BSP (**[доп.]** Google, 2010) — **vertex-centric** («think like a vertex»).
  - EN: *Pregel model is based on the Bulk Synchronous Parallel (BSP) model*
- Вершины и рёбра хранятся **в памяти**; вершина содержит: **ID**, **изменяемое состояние (modifiable state)**, **исходящие рёбра**.
  - EN: *Vertices and edges are stored in memory. Each vertex contains: ID, modifiable state, outgoing edges*
- Super-step:
  - EN: *Computations consists of sequences of BSP Super-steps: 1. User defined function is applied on each Vertex, 2. Each Vertex generates state update messages to neighbors, 3. Global barrier synchronization*
  1. к каждой вершине применяется **user defined function**;
  2. каждая вершина генерирует **сообщения-обновления соседям**;
  3. **глобальная barrier synchronization**.
- Вершина получает сообщения **только с предыдущей итерации** и может менять **только своё состояние и состояние своих исходящих рёбер**.
  - EN: *Vertices can only receive messages from the previous iteration and modify its own state and states of outgoing edges*
- Между параллельными процессами **shuffle-ятся только сообщения** (не граф).
  - EN: *Only messages are shuffled between concurrently working processes*
- **Завершение**: когда больше не отправлено ни одного сообщения.
  - EN: *Computation is terminated when there are no more messages sent*
- Псевдокод super-step S, для каждой вершины V:
  - EN: *At each Super-step S, for each vertex V: 1. Read messages received from step S-1, 2. Apply user defined function compute() on V, 3. Generate new messages for outgoing edges, 4. Wait for barrier synchronization*
  1. прочитать сообщения, полученные на шаге S−1;
  2. применить `compute()`: `V.state = compute(V.state, messages)`;
  3. сгенерировать сообщения по исходящим рёбрам: `sendMessage(edge.dst, message)`;
  4. ждать barrier synchronization.

## 13. Пример: BFS в Pregel (диаграмма слайдов 36/57)
- Граф n0…n9, источник **n0** (синий). Рёбра: n0→n1, n0→n2, n0→n3; n1→n2, n1→n7; n2→n4, n2→n5, n2→n6; n3→n4; n4→n9; n5→n6, n5→n8, n5→n9; n6→n1; n8→n7; n9→n5.
- Цвета = super-step, на котором вершина получила расстояние:
  - шаг 1 — n1, n2, n3 (зелёные, dist 1);
  - шаг 2 — n4, n5, n6, n7 (красные, dist 2);
  - шаг 3 — n8, n9 (фиолетовые, dist 3);
  - дальше новых сообщений, улучшающих расстояние, нет ⇒ остановка.
- **[доп.]** На каждом шаге активна только «граница» (frontier) — это и есть случай «за super-step меняются лишь немногие вершины», где BSP выигрывает у MapReduce.

## 14. Spark GraphX
- Компонент Spark для распределённой обработки графов; **Graph abstraction поверх RDD** — **directed multigraph** со свойствами на каждой вершине и ребре (**property graph**).
  - EN: *Spark component for distributed graph processing. Introducing a Graph abstraction over RDD's: a directed multigraph with properties attached to each vertex and edge*
- Граф задаётся **двумя RDD: Vertices и Edges**:
  - EN: *Graphs are defined by two RDD's: Vertices and Edges. Manipulate Vertices and Edges using RDD transformations. Write custom iterative graph algorithms using Pregel API*
  - манипуляции вершинами/рёбрами — RDD-трансформациями;
  - собственные итеративные алгоритмы — через **Pregel API**.
- Базовые операторы: **subgraph, joinVertices, aggregateMessages**, а также **оптимизированный вариант Pregel API**.
  - EN: *GraphX contains a set of fundamental Graph operators: Subgraph, joinVertices, aggregateMessages, as well as an optimized variant of the Pregel API*
- Готовые алгоритмы: **PageRank, Connected components, Label propagation, SVD++, Triangle count**.
  - EN: *Contains several common graph algorithms: PageRank, Connected components, Label propagation, SVD++, Triangle count*
- Property graph example: Vertex table (Id, Property(V)): 3 (rxin, student), 7 (jgonzal, postdoc), 5 (franklin, professor), 2 (istoica, professor); Edge table (SrcId, DstId, Property(E)): 3→7 Collaborator, 5→3 Advisor, 2→5 Colleague, 5→7 PI.

## 15. Spark GraphFrames
- Расширение Spark для графов **на основе DataFrames**; Scala и Python.
  - EN: *DataFrame based extension for Graph processing in Spark. Can be used in Scala and Python*
- Граф = **Vertex DataFrame + Edge DataFrame**:
  - EN: *Graph is defined by a Vertex and Edge DataFrames. Can be freely manipulated using DataFrame operations*
  - свободно меняются DataFrame-операциями (filter, join, union, …) ⇒ много возможностей манипулировать графом.
- **Нет прямого Pregel API метода**; Pregel-подобное выполнение — **итерированием примитива `aggregateMessages`**.
  - EN: *Does not have a direct Pregel API method. Pregel-Like execution can be achieved by iterating over aggregateMessages primitive*
- Создание:
  - Vertex DataFrame: столбцы `id, Attribute1, …, AttributeN`;
  - Edge DataFrame: столбцы `src, dst, Attribute1, …, AttributeN`;
  - любое число attribute columns ⇒ можно задавать **разные типы вершин и рёбер**, прикреплять произвольное состояние, **фильтровать и запрашивать** вершины/рёбра по значениям атрибутов.
    - EN: *Can use any number of attribute columns. Allows to specify different node and vertex types. Allows to attach arbitrary state to columns. Graph Edges and Vertices can be filtered and queried by specific attribute column values*

## 16. Пример GraphFrames: YELP
- Вершины: **Users** и **Companies**, столбцы `id, name, type, city`. Рёбра: **User reviewed Company**, **User is friend with User**, столбцы `src, dst, relationship, stars`. (На слайде 41 подписи «Edges»/«Vertices» перепутаны.)
- Company vertices:
```python
business = spark.read.option("inferSchema", True).json("business")
businessV = business.withColumn( "type", F.lit("company") ) \
                                .select( F.col("business_id").alias("id"),
                                                "name", "type", "city")
```
- User vertices:
```python
user = spark.read.option("inferSchema", True).json("user")
userV = user.withColumn("type", F.lit("user")) \
                   .withColumn("city", F.lit("")) \
                   .select( F.col("user_id").alias("id"),
                                  "name", "type", "city")
```
- Review edges:
```python
review = spark.read.option("inferSchema", True).json("review")
reviewE = review.withColumn("relationship", F.lit("reviewed")) \
                          .select( F.col("user_id").alias("src"),
                                         F.col("business_id").alias("dst"),
                                         "relationship", "stars")
```
- Friendship edges (список друзей разбивается `split` и раскрывается `explode` в отдельные рёбра):
```python
user = spark.read.option("inferSchema", True).json("user")
friendE = user.withColumn("relationship", F.lit("friend")) \
                       .withColumn("stars", F.lit("")) \
                       .select(F.col("user_id").alias("src"),
                                     F.explode(F.split("friends", ", ")).alias("dst"),
                                     "relationship", "stars")
```
- Создание графа — `union` разных типов (поэтому схемы приводятся к одинаковым столбцам: `F.lit("")` для city/stars):
```python
all_vertices = userV.union(businessV)
all_edges = reviewE.union(friendE)
g = GraphFrame(all_vertices, all_edges)
g.vertices.show(10)
g.edges.show(10)
```

## 17. BFS в GraphFrames
- Задача: Shobeir едет в Las Vegas и хочет рекомендацию хорошего ресторана **на основе того, что понравилось его друзьям** ⇒ BFS: кратчайший путь от пользователя до бизнесов в Las Vegas по рёбрам friendship и review, где у review максимум звёзд.
- BFS реализован как **query** в GraphFrames API; пользователь задаёт: source vertex filter, destination vertex filter, edge filter (какие рёбра разрешены), maximum path length:
  - EN: *BFS is implemented as a query in Spark GraphFrames API. User specifies: Source Vertex filter, Destination vertex filter, Edge filter: what types of edges are allowed, Maximum path length*
```python
paths = graphFrame.bfs(SourceFilter, DestinationFilter,
                                      EdgeFilter, MaxPathLength)

g.bfs("name = 'Shobeir'",
          "city = 'Las Vegas'",
          EdgeFilter = "stars = 5 or relationship = 'friend'",
          MaxPathLength = 4)
```
- Результат — DataFrame путей: столбец `from` (source vertex), `e0` (ребро), промежуточные вершины `vX` и рёбра `eX` для каждого дополнительного звена, последний столбец `to` (destination). Каждый столбец — struct (вершина: id, name, type, city; ребро: src, dst, relationship, stars).
  - EN: *BFS returns a DataFrame that contains paths from source to destination. First column from is the source vertex, second column e0 is Edge, last column to is destination vertex. Additional Vertice (vX) and Edge (eX) between second and last columns for each additional link in the path*
- Запрос к результату:
```python
paths.select("from.name",
                     "e0.relationship",
                     "v1.name",
                     "e1.relationship", "e1.stars",
                     "to.name", "to.city")
```
  → Shobeir —friend→ Eric —reviewed (5)→ Wicked Spoon / NBA Summer League / Hofbräuhaus Las Vegas.

## 18. Другие графовые операции и Motif finding
- `g.connectedComponents()` — каждой вершине сопоставляет её connected component.
  - EN: *Connected components - Maps each vertex to a connected component*
- `g.stronglyConnectedComponents(maxIter=10)` — компоненты, где каждая вершина достижима из каждой.
  - EN: *Strongly connected components - Find components, where every vertex is reachable from every other vertex*
- `g.labelPropagation(maxIter=5)` — **LPA**, поиск сообществ: плотная внутренняя структура, редкие связи между группами.
  - EN: *Label Propagation Algorithm (LPA) - Find communities: dense internal structure, sparse connections between groups*
- `g.shortestPaths(landmarks=["a", "d"])` — кратчайшие пути до набора landmark-вершин.
  - EN: *Shortest paths - Find shortest paths to a set of landmark vertices*
- `g.triangleCount()` — число треугольников через каждую вершину (тоже для поиска сообществ).
  - EN: *Triangle count - Find communities: Find number of triangles passing through each vertex*
- **Motif finding** — поиск структурных шаблонов (motifs) в графе: задаём комбинацию шаблонов, Spark находит **все возможные комбинации**, затем атрибутами вершин/рёбер оставляем подходящие.
  - EN: *Motif finding: search for dynamic patterns (Motifs) in the graph. Define custom combination of patterns, Spark find all possible combinations, use Edge and Vertex attributes to only keep matching combinations*
  - `(p)-[r]->(o)` с `p.name = "Pelle Jakovits" & p.type = "person"`, `o.name = "Tartu University" & o.type = "organization"`, `r.type = "works at"`;
  - `(a)-[e]->(b); (b)-[e2]->(c)` — A связан с B и B связан с C;
  - `(a)-[]->(b); !(b)-[]->(a)` — A→B, но нет B→A; `!` — **negation** (такого шаблона нет).
    - EN: *A is connected to B, but B is not connected to A. ! Is negation - such a pattern does not exist*
- Пример: все follow-отношения, где follower младше:
```python
from graphframes.examples import Graphs
g = Graphs.friends() # Get example graph

# Select subgraph based on edges "e" of type "follow"
# pointing from a younger user "a" to an older user "b".
paths = g.find("(a)-[e]->(b)")\
   .filter("e.relationship = 'follow'")\
   .filter("a.age < b.age")

# "paths" contains vertex info. Extract the edges.
e2 = paths.select("e.src", "e.dst", "e.relationship")
```

## 19. Neighbourhood Aggregation и aggregateMessages()
- Ядро многих **vertex-centric** алгоритмов — **агрегация информации от соседей** (aggregating information from the vertex neighbors); итеративные алгоритмы (BFS shortest paths, PageRank, connected components) многократно выполняют neighbourhood aggregation, каждый результат меняет текущее состояние.
  - EN: *The core of many Vertex-centric graph algorithms is aggregating information from the Vertex neighbors. Iterative graph algorithms iteratively perform Neighborhood Aggregation, each result modifying the current state*
- **Pregel model = iterative neighbourhood aggregation.**
  - EN: *Pregel model can be viewed as Iterative Neighbourhood Aggregation*
- `aggregateMessages()` — основная **BSP-подобная** операция для собственных графовых алгоритмов в Spark; есть и в GraphX, и в GraphFrames.
  - EN: *aggregateMessages() operation is the main BSP-Like operation for designing user defined graph algorithms in Spark. Implemented in both GraphX and GraphFrames*
- Идея: на каждой итерации каждая вершина (1) генерирует сообщения соседям; (2) по входящим сообщениям пересчитывает своё локальное состояние.
  - EN: *At every iteration, each Graph node: 1. Generates messages to be sent to Neighbours, 2. Based on incoming messages, re-compute its local state*
- `df = gf.aggregateMessages(aggColFun, messageToSrc, messageToDst)`:
  - сообщения генерируются **для каждого ребра** к его вершинам на основе значений столбцов Edge DataFrame (состояние ребра) и столбцов source/destination вершин (их состояние);
    - EN: *Generates messages from Edge to connected Vertices, based on: Edge DataFrame column values (local state of Edge), Source and Destination Vertex DataFrame column values (local state of vertices)*
  - `AM.msg` — входящие сообщения, `AM.src` — запись вершины-источника, `AM.dst` — запись целевой вершины;
  - **aggregation column function** объединяет все сообщения вершины в одно значение (новое state update);
    - EN: *Aggregation column function combines all messages into a single column value (new state update value)*
  - результат — DataFrame из двух столбцов: **(vertex id, message aggregation)**;
    - EN: *Result is a DataFrame containing two columns: Vertex id, message aggregation*
  - результат **join-ится** с исходным графом (DataFrame join), чтобы обновить состояние вершин;
    - EN: *Result can be joined into the original graph using DataFrame joins to update the current state of Vertices*
  - **итерация** по `aggregateMessages()` даёт BSP-подобный цикл super-steps.
    - EN: *Iterate over aggregateMessages() to achieve BSP like Super-step cycle*

## 20. Пример: custom shortest paths (BFS через aggregateMessages)
- Источник — вершина Eric; найти расстояние от Eric до всех достижимых вершин.
- Начальное состояние: столбец `dist`, у Eric 0, у остальных −1 (не достигнута):
```python
filtVert = g.vertices.withColumn('dist',
                       F.when( F.col("name") == 'Eric', F.lit(0) )
          .otherwise(F.lit(-1))
)
gx = GraphFrame(filtVert, g.edges)
```
- Super-step cycle:
```python
for iter_ in range(numIter):
    messages = gx.aggregateMessages(
                    F.min(AM.msg).alias("newD"),
                    sendToDst = F.when(AM.src['dist'] >= 0, AM.src['dist'] + 1))
    messages = messages.filter(F.col("newD").isNotNull())

    newVert = gx.vertices.join(F.broadcast(messages), "id", how = 'left_outer') \
                                  .withColumn("dist", upd_dist_udf("newD", "dist")) \
                                  .drop("newD")

    cachedVert = AM.getCachedDataFrame(newVert)
    gx = GraphFrame(cachedVert, gx.edges)
```
  - **Сообщения**: каждое ребро, у источника которого `dist >= 0`, шлёт в `dst` значение `dist + 1`; вершина агрегирует их `F.min` → `newD`; вершины без сообщений (null) отфильтровываются.
  - **Обновление состояния**: `left_outer` join сообщений к вершинам (сообщения — маленькие, поэтому `F.broadcast`), новое `dist` считает UDF:
```python
def upd_dist(new, old):
    if(new == None):
        return old
    if(old < 0):
        return new
    return min(new, old)

upd_dist_udf = F.udf(upd_dist, IntegerType())
```
  - **Обновление GraphFrame**: `AM.getCachedDataFrame(newVert)` создаёт **кэшированную копию** DataFrame, из неё строится новый GraphFrame для следующего super-step. **[доп.]** Кэширование обрезает lineage, иначе план растёт с каждой итерацией.
    - EN: *Update GraphFrame vertices for the next Super-Step. GetCachedDataFrame creates a cached copy of the dataframe*
- Результат: `gx.vertices.filter("distance > 0").orderBy(F.col("distance").desc()).drop("id")` — напр., Dairy Queen (Phoenix), Brian (user) на расстоянии 3.
- Соответствие Pregel: `sendToDst` = sendMessage; `F.min(AM.msg)` = combine входящих сообщений; join + `upd_dist` = `compute()`; новый GraphFrame = переход через barrier.

## 21. BSP/Pregel — advantages и disadvantages
**Advantages:**
- **Эффективнее MapReduce для графовых алгоритмов**:
  - EN: *More efficient for graph algorithms compared to MapReduce: supports large number of iterations, supports less computationally intensive iterations, suitable for graph traversal-based algorithms where only a few Vertices may be modified at each Super-step*
  - поддерживает **большое число итераций** (нет перезапуска job и записи на диск на каждой итерации);
  - поддерживает **вычислительно лёгкие** итерации (накладные расходы на итерацию малы, поэтому «дешёвые» шаги не тонут в overhead);
  - подходит для алгоритмов **на основе обхода графа**, где за super-step **меняются лишь немногие вершины** (BFS: активен только frontier).
- Использует **in-memory** вычисления.
  - EN: *Takes advantage of In-memory computations*
- **Хорошая (good) data locality**:
  - EN: *Good data locality: only messages are synchronized between processes, avoids shuffling data around*
  - между процессами синхронизируются **только сообщения**;
  - **не нужно перетасовывать (shuffle) данные** графа — вершины и рёбра остаются на своих узлах. (В MapReduce на каждой итерации shuffle-ится весь граф.)

**Disadvantages:**
- **Нельзя использовать, если вершины, рёбра и состояние графа не помещаются в распределённую память кластера.**
  - EN: *Can't be used when Graph's Vertices, Edges and state does not fit into the distributed memory of the cluster*
- **Fault tolerance требует периодического checkpointing** ⇒ **overhead даже когда ничего не падает**. **[доп.]** При сбое — откат всех к последнему checkpoint.
  - EN: *Fault tolerance requires periodical checkpointing. Performance overhead when nothing fails*
- **Глобальный barrier** вносит overhead, который **растёт и становится значительным при увеличении числа ядер** (все ждут самого медленного — stragglers, load imbalance).
  - EN: *Global barrier introduces overhead that can become significant as the number of cores increases*
- **Не поддерживает real-time / interactive graph querying** ⇒ для этого — **graph databases** (Neo4J, Amazon Neptune) и **graph query languages** (SparQL).
  - EN: *Does not support real-time or interactive graph querying. Use Graph databases Neo4J or Amazon Neptune, graph query languages like SparQL*
- **Манипулировать структурой графа неудобно** (vertex-centric модель меняет состояние, а не топологию) ⇒ использовать **Apache Spark GraphX и GraphFrames** (граф как RDD/DataFrames, structural ops: subgraph, filter, join, union).
  - EN: *Manipulating the structure of the graph is somewhat cumbersome. Use Apache Spark GraphX and GraphFrames*

**[доп.]** Сводное сравнение:

| Аспект | MapReduce | BSP/Pregel |
|---|---|---|
| состояние между итерациями | на диске (HDFS) | в памяти |
| что передаётся по сети | весь граф каждую итерацию | только сообщения (обновления) |
| много лёгких итераций | дорого (overhead job на итерацию) | эффективно |
| синхронизация | между jobs | глобальный barrier каждого super-step |
| размер графа | ограничен диском | должен помещаться в RAM кластера |
| fault tolerance | встроенная (повтор task) | checkpointing (overhead) |
