# Карточки — Лекция 13: Distributed DataFrames and Parallel computing models for Graph processing

<details>
<summary><b>Q:</b> What is a DataFrame abstraction?</summary>

Табличный формат данных: объекты разбиты на строки и **именованные столбцы**, **типы столбцов фиксированы**. Упрощает реструктуризацию таблиц и применение user defined functions к столбцам. Реализации: Pandas DataFrame, DataFrames в R.

**EN:** DataFrame is a tabular format of data: data objects are divided into rows and labelled columns, and column data types are fixed. It simplifies working with tabular datasets, restructuring and manipulating tables and applying user defined functions to columns; implementations are Pandas DataFrame and DataFrames in R.

</details>

<details>
<summary><b>Q:</b> What are Spark DataFrames and why are their operations parallel?</summary>

DataFrames, хранящиеся в **RDD** (разбиты на партиции по workers) ⇒ все операции изначально параллельны. API column-focused, оптимизируется «под капотом» (логический план + физическая генерация кода). Создаются из json/csv и др. файлов, RDD, Pandas или R DataFrames.

**EN:** Spark DataFrames are stored in Resilient Distributed Datasets (RDD), so operations on Spark DataFrames are inherently parallel. The API is more column focused and optimized under-the-hood (logical execution plan optimizations, physical code generation), and they can be constructed from structured data files (json, csv), RDDs, Pandas or R DataFrames.

</details>

<details>
<summary><b>Q:</b> How does the DataFrame API differ from the RDD API?</summary>

DataFrame API ориентирован на **столбцы**: функции применяются к столбцам, а не к кортежам-строкам.
- `map(fun)` → `select(cols)`, `withColumn(col, fun(col))`
- `reduceByKey(fun)` → `agg(fun(col))`, `sum(col)`, `count(col)`

**EN:** The DataFrame API is more column focused: functions are applied on columns rather than row tuples. map(fun) becomes select(cols) or withColumn(col, fun(col)), and reduceByKey(fun) becomes agg(fun(col)), sum(col), count(col).

</details>

<details>
<summary><b>Q:</b> How is an aggregation like sum computed over a partitioned DataFrame?</summary>

Каждый worker считает частичную сумму своей партиции (в примере $450, $650, $300), master объединяет частичные результаты → $1,400. Данные не пересылаются — только частичные агрегаты.

**EN:** Each worker computes a partial sum of its own partition ($450, $650, $300), and the master combines the partial results into the total of $1,400. Only the partial aggregates are sent, not the data. **[доп.]**

</details>

<details>
<summary><b>Q:</b> How do you load DataFrames from files, and what is inferSchema?</summary>

`spark.read.option("inferSchema", True).json(path)`; для csv дополнительно `option("header","true")`, `option("delimiter", ":")` и `.csv(path)`. `inferSchema` — автоматический вывод schema (типов столбцов) из данных.

**EN:** DataFrame schema can be generated automatically: spark.read.option("inferSchema", True).json(path), and for CSV also option("header","true") and option("delimiter", ":") with .csv(path). inferSchema means the column types are inferred from the data.

</details>

<details>
<summary><b>Q:</b> How do you create a DataFrame from an RDD and from a Pandas DataFrame?</summary>

Из RDD schema надо задать **отдельно**:
```python
schema = StructType([
                   StructField("name", StringType(), True),
                   StructField("age", StringType(), True)])
peopleDF = spark.createDataFrame(people, schema)
```
Из Pandas: `spark.createDataFrame(pandas_df)` (schema берётся из pandas).

**EN:** When loading from an existing RDD, we must specify the schema separately with StructType and StructField and call spark.createDataFrame(people, schema). From a Pandas DataFrame it is simply spark.createDataFrame(dataframe).

</details>

<details>
<summary><b>Q:</b> How do you save a DataFrame and control the number of output files? What is the danger?</summary>

`df.write.format("csv").option("header",True).option("compression","gzip").save("output_folder")`. Число файлов — через `df.coalesce(N)`: перестраивает DF в N партиций. Опасность: **каждая партиция должна помещаться в память** (`coalesce(1)` — весь DF на одном executor).

**EN:** You can save DataFrames in csv, json, text, binary, etc. format with df.write.format(...).save(...), and you can control how many files are created using df.coalesce(N), which re-structures the DF into N partitions. Be careful, each DF partition should fit into memory!

</details>

<details>
<summary><b>Q:</b> What is the difference between DataFrame operations and Column functions?</summary>

- DataFrame operations — информация о содержимом/структуре (`printSchema`, `show`), трансформация структуры: group, select, add, modify columns.
- Column functions — генерируют/меняют содержимое столбцов; те же функции, что в **SQL**; можно добавлять **UDF** как новые column functions.

**EN:** DataFrame operations provide information about content and structure, transform DataFrame structure, and group, select, add, modify columns. Column functions generate or change the content of columns, share the same column functions with SQL, and UDF's can be added as new column functions.

</details>

<details>
<summary><b>Q:</b> Write WordCount with Spark DataFrames and explain it.</summary>

```python
lines = spark.read.text(input_folder)
words = lines.select(explode(split( lines.value, " ")).alias("word"))
wordCounts = words.groupBy("word").count()
wordCounts.show(10)
```
`lines` — один столбец `value`; `split` → список слов, `explode` → отдельная строка на каждое слово; `groupBy("word").count()` считает частоты.

**EN:** The Lines DataFrame contains a single column, value, a single line from the text file. We split the value column into words and explode the resulting list into multiple records (explode and split are column functions), then group by word and apply the count function.

</details>

<details>
<summary><b>Q:</b> What are the ways to address a column in Spark DataFrames?</summary>

`df.column`, `df['column']`, `F.col("column")`, `"column"` (строка с именем).

**EN:** Columns can be addressed as df.column, df['column'], F.col("column") or simply "column".

</details>

<details>
<summary><b>Q:</b> How do you rename, cast, add and overwrite columns?</summary>

- Rename в выражении: `df.col.alias("new_label")`; переименовать столбец DF: `df.withColumnRenamed('age', 'age2')`.
- Cast: `df.col.cast("string")` или `.cast(StringType())`.
- Add: `df.withColumn('age2', df.age + 2)`; если столбец с таким именем уже есть — **перезаписывается**.

**EN:** Rename a column with df.col.alias("new_label") or df.withColumnRenamed('age', 'age2'), and cast a column into another type with df.col.cast("string"). Add a new column with df.withColumn('age2', df.age + 2); if the new column label already exists, it is replaced/overwritten.

</details>

<details>
<summary><b>Q:</b> How do you group and aggregate a DataFrame?</summary>

`bank_accounts.groupBy("City", "bank_name").sum("Balance")` или `.agg(F.sum("Balance"))`. Результат: одна строка на группу, столбцы `City | bank_name | sum(Balance)`.

**EN:** bank_accounts.groupBy("City", "bank_name").sum("Balance") or .agg(F.sum("Balance")) groups the DataFrame and applies the aggregation function. The result has one row per group with columns City, bank_name, sum(Balance).

</details>

<details>
<summary><b>Q:</b> How are DataFrames joined, and what is a broadcast join?</summary>

По join expression `business.join(review, business.business_id == review.business_id)` или по ключу `business.join(review, "business_id")`. **Broadcast join**: `broadcast(business).join(review, "business_id")` — один DF целиком загружается в память (на каждый узел) и выполняется in-memory join без shuffle большой таблицы. Если помечены обе — рассылается меньшая.

**EN:** DataFrames can be joined by defining the join expression or join key. Spark supports an optional broadcast join: one DataFrame is fully read into memory and an in-memory join is performed; you wrap one of the tables with broadcast(df), and when both joined tables are marked, Spark broadcasts the smaller table.

</details>

<details>
<summary><b>Q:</b> What are window functions and how do they differ from groupBy?</summary>

Меняют способ применения aggregation functions: строки обрабатываются группами, но **для каждой входной строки возвращается значение**, структура DF не меняется (groupBy же схлопывает группу в одну строку). Позволяют вложенные агрегации, sliding windows и cumulative aggregations.

**EN:** Window functions allow to modify how aggregation functions are applied inside DataFrames: they compute nested aggregations without changing the original DataFrame structure and process rows in groups while still returning a single value for every input row. They support sliding windows and cumulative aggregations, while groupBy returns one row per group.

</details>

<details>
<summary><b>Q:</b> Explain the over(Window) example with bank_sums and city_sums.</summary>

```python
bankWind = Window.partitionBy("bank_name")
cityWind = Window.partitionBy("City")
bank_a.select("City", "bank_name", "Balance") \
          .withColumn("bank_sums", F.sum("Balance").over(bankWind))) \
          .withColumn("city_sums", F.sum("Balance").over(cityWind))
```
Каждая строка остаётся; добавляются сумма балансов её банка и сумма по её городу — две разные группировки в одной таблице.

**EN:** Window.partitionBy("bank_name") and Window.partitionBy("City") define two windows, and F.sum("Balance").over(window) adds the bank sum and the city sum as new columns. Every input row is kept, so two different groupings appear in one table.

</details>

<details>
<summary><b>Q:</b> rowsBetween vs rangeBetween?</summary>

- `rowsBetween(-2, 2)` — окно по **фиксированному числу строк** (2 до, 2 после текущей).
- `rangeBetween(-10, 10)` — окно по **значениям** столбца сортировки (`year` в пределах ±10).
Оба используются с `Window.partitionBy(...).orderBy("year")`.

**EN:** RowsBetween defines the window size based on a fixed number of rows, e.g. rowsBetween(-2, 2). RangeBetween defines the window size based on column values, e.g. rangeBetween(-10, 10) over the ordered year column.

</details>

<details>
<summary><b>Q:</b> Crosstab vs Pivot?</summary>

- `crosstab("City", "bank_name")` — таблица **частот** (число записей) между двумя столбцами.
- `groupBy("City").pivot("bank_name", [values]).sum("Balance")` — crosstable с **выбранной aggregation function**; список значений необязателен (иначе все значения pivot-столбца становятся столбцами); пустые ячейки — `null`.

**EN:** The crosstab operation creates a frequency table between two DataFrame columns. pivot(col, [fields]) turns the DF into a crosstable with a chosen aggregation function; it takes an optional list of fields to transform into columns, otherwise all possible values of the pivot column are transformed into columns.

</details>

<details>
<summary><b>Q:</b> Name some other built-in DataFrame functions from the lecture.</summary>

`collect_list` (собрать столбец группы в список), `sort_array`, `histogram(col, bins)`, `sentences` (текст → предложения), `ngrams` (top-k N-грамм), `corr(col1, col2)` (корреляция Пирсона).

**EN:** collect_list(col) is an aggregation function to collect all fields from a column into a list, sort_array(col) sorts an array inside a column, histogram(col, bins) computes a histogram of a column, sentences tokenizes text into sentences, ngrams returns the top-k N-grams, and corr(col1, col2) returns the Pearson coefficient of correlation of two numeric columns.

</details>

<details>
<summary><b>Q:</b> How do you use Python functions as Spark UDFs?</summary>

UDF могут быть на Java, Scala, Python, R. Python-функцию регистрируют с **указанием выходной schema/типа**: `tfidf_udf = F.udf(tfidf, DoubleType())`. Есть специальные Pandas DataFrame UDFs. UDF-ы затем используются как column functions.

**EN:** Java, Scala, Python, R functions can be used as UDF. Python functions can be used directly, but must specify their output schema and data types, e.g. tfidf_udf = F.udf(tfidf, DoubleType()); there are also special Pandas DataFrame UDFs.

</details>

<details>
<summary><b>Q:</b> Explain the top3 UDF example.</summary>

Python-функция возвращает кортеж (top1, top2, top3); schema — `StructType` из трёх `DoubleType` полей; `top3_udf = F.udf(top3, schema)`. Применение: `groupBy("City", "bank_name").agg(top3_udf(collect_list("Balance")).alias("balances"))` — `collect_list` собирает балансы группы в список, результат — **struct**-столбец; поля берутся как nested columns `"balances.top1"` и т.д. (отсутствующие → null).

**EN:** We define a Python function, define the function output data structure as a StructType with three DoubleType fields, and register the function as UDF with F.udf(top3, schema). It is applied to collect_list("Balance") inside groupBy(...).agg(...), the result is a struct column, and nested columns are selected as "balances.top1" and so on.

</details>

<details>
<summary><b>Q:</b> What does the Catalyst optimizer do?</summary>

Запросы Spark SQL, DataFrames и Datasets превращаются в **logical plan**, Catalyst оптимизирует его в **optimized plan**, который исполняется как RDD-операции. Код на чистых RDD идёт **мимо** Catalyst и не оптимизируется автоматически.

**EN:** Spark SQL, DataFrame and Dataset queries are turned into a logical plan, the Catalyst optimizer turns it into an optimized plan, and it is executed as RDD operations. Code written directly with RDDs bypasses Catalyst and is not optimized automatically. **[доп.]**

</details>

<details>
<summary><b>Q:</b> What is Adaptive Query Execution and which runtime optimizations does it do?</summary>

Работает при строгом DataFrame/SQL API (Spark знает операции и типы и полностью контролирует RDD-операции). По **runtime metrics**:
- coalescing post-shuffle partitions — подстройка числа партиций после shuffle;
- sort-merge join → broadcast join, если один датасет намного меньше;
- skew join optimization — дробление очень больших tasks/partitions.

**EN:** Adaptive Query Execution happens when using the strict DataFrame or SQL API, because Spark has more information about the type of operations and data types and is in full control over generated RDD operations. It optimizes using runtime metrics: coalescing post-shuffle partitions, converting sort-merge join to broadcast join if one dataset is much smaller, and skew join optimization, which splits very large tasks/partitions into multiple smaller ones.

</details>

<details>
<summary><b>Q:</b> When should you use RDDs and when DataFrames?</summary>

- RDD: сырые unstructured данные; кортежи переменной длины и типов; нужны низкоуровневые трансформации; хотите оптимизировать на низком уровне сами.
- DataFrames: (вложенные) табличные данные; фиксированные столбцы и типы; хватает groupBy/withColumn/agg; знание schema даёт больше возможностей **автоматической оптимизации**.

**EN:** Use RDD when dealing with raw unstructured data or tuples of variable length and types, when you need lower-level transformations or want to optimize on the lower level. Use DataFrames when data is structured in a (nested) tabular format with a fixed number of columns and fixed column types, and general operations (groupBy, withColumn, agg) are enough; more information about the schema gives more opportunity for automatic optimization.

</details>

<details>
<summary><b>Q:</b> Why is Hadoop MapReduce a poor fit for processing large graphs?</summary>

Неэффективен для **итеративных** алгоритмов (каждая итерация — отдельный job с чтением/записью всего графа и shuffle) и часто требует переделывать алгоритмы, основанные на обходе графа. Лучше модели для итеративных графовых алгоритмов (BSP) с in-memory структурами.

**EN:** We could use Hadoop MapReduce to process huge graphs, but it is not efficient for iterative algorithms and often requires redesigning algorithms that utilize graph traversal. Instead we use parallel computing models suitable for iterative graph algorithms, such as the Bulk Synchronous Parallel model, which take advantage of in-memory data structures.

</details>

<details>
<summary><b>Q:</b> What is the Bulk Synchronous Parallel (BSP) model?</summary>

Distributed computing model для высокопроизводительных итеративных вычислений: последовательность **super-steps**, каждый из 3 стадий:
1. concurrent local computation;
2. communication (message passing);
3. barrier synchronisation.

**EN:** Bulk Synchronous Parallel (BSP) is a distributed computing model for high-performance iterative computations. Computations consist of a sequence of super-steps, and each super-step consists of 3 stages: concurrent local computation, communication between threads, and barrier synchronisation.

</details>

<details>
<summary><b>Q:</b> Why is BSP better suited than MapReduce for graph algorithms?</summary>

- состояние хранится **в памяти** между итерациями;
- синхронизируются **только обновления** состояния;
- поддерживает много итераций и вычислительно лёгкие итерации;
- bulk communication проще организовать и оптимизировать;
- barrier делает вычисления внутри super-step **на 100% независимыми**.

**EN:** Compared to MapReduce, BSP is more suited for graph algorithms: the current state is kept in memory between iterations, only updates to the state are synchronized between processes, and it supports a large number of iterations and computationally less intensive iterations. Bulk communication is easier to manage and optimize, and barrier synchronization means each computation is 100% independent inside a super-step.

</details>

<details>
<summary><b>Q:</b> What does a vertex store in Pregel, and what is it allowed to do?</summary>

Вершина: **ID, modifiable state, outgoing edges** (всё в памяти). Она получает сообщения **только с предыдущей итерации** и может менять **только своё состояние и состояние исходящих рёбер**. Между процессами shuffle-ятся только сообщения.

**EN:** Vertices and edges are stored in memory, and each vertex contains an ID, a modifiable state and outgoing edges. Vertices can only receive messages from the previous iteration and modify their own state and the states of outgoing edges, and only messages are shuffled between concurrently working processes.

</details>

<details>
<summary><b>Q:</b> Describe a Pregel super-step and the termination condition.</summary>

Для каждой вершины V на шаге S:
1. прочитать сообщения шага S−1;
2. `V.state = compute(V.state, messages)` (user defined function);
3. `sendMessage(edge.dst, message)` по исходящим рёбрам;
4. ждать barrier synchronization.

Вычисление заканчивается, когда **не отправлено ни одного сообщения**.

**EN:** At each super-step S, for each vertex V: read messages received from step S-1, apply the user defined function compute() on V, generate new messages for outgoing edges with sendMessage(edge.dst, message), and wait for barrier synchronization. Computation is terminated when there are no more messages sent.

</details>

<details>
<summary><b>Q:</b> Walk through BFS from n0 in the Pregel model (slide graph n0…n9).</summary>

Super-step 1: n0 шлёт dist 1 → n1, n2, n3. Шаг 2: они шлют dist 2 → n4, n5, n6, n7. Шаг 3: n4/n5 шлют dist 3 → n8, n9. Далее сообщения не улучшают расстояний (n9→n5, n8→n7, n6→n1 ведут в уже посещённые) ⇒ сообщений нет ⇒ стоп. На каждом шаге активен только frontier.

**EN:** In super-step 1, n0 sends distance 1 to n1, n2, n3; in step 2 they reach n4, n5, n6, n7; in step 3 n8 and n9 get distance 3. After that no message improves any distance, so no messages are sent and the computation stops; at each step only the frontier is active. **[доп.]**

</details>

<details>
<summary><b>Q:</b> What is Spark GraphX?</summary>

Компонент Spark для распределённых графов: **property graph** (directed multigraph со свойствами на вершинах и рёбрах) поверх **двух RDD — Vertices и Edges**. Манипуляции — RDD-трансформациями; свои итеративные алгоритмы — через **Pregel API** (оптимизированный). Операторы: subgraph, joinVertices, aggregateMessages. Алгоритмы: PageRank, Connected components, Label propagation, SVD++, Triangle count.

**EN:** Spark GraphX is a Spark component for distributed graph processing that introduces a graph abstraction over RDD's: a directed multigraph with properties attached to each vertex and edge. Graphs are defined by two RDD's, Vertices and Edges; it contains fundamental graph operators (subgraph, joinVertices, aggregateMessages), an optimized variant of the Pregel API, and common algorithms such as PageRank, connected components, label propagation, SVD++ and triangle count.

</details>

<details>
<summary><b>Q:</b> What are Spark GraphFrames and how do they differ from GraphX?</summary>

DataFrame-based расширение (Scala и Python). Граф = **Vertex DataFrame** (`id, attr...`) + **Edge DataFrame** (`src, dst, attr...`); граф свободно меняется DataFrame-операциями (filter, join, union). Любое число attribute columns ⇒ разные типы вершин/рёбер, произвольное состояние, запросы по атрибутам. **Нет прямого Pregel API** — Pregel-подобное выполнение итерированием `aggregateMessages`. GraphX — на RDD, с Pregel API.

**EN:** GraphFrames is a DataFrame based extension for graph processing in Spark, usable in Scala and Python. A graph is defined by a Vertex and an Edge DataFrame, which can be freely manipulated using DataFrame operations and any number of attribute columns. Unlike GraphX, it does not have a direct Pregel API method; Pregel-like execution is achieved by iterating over the aggregateMessages primitive.

</details>

<details>
<summary><b>Q:</b> How is the YELP GraphFrame built?</summary>

Вершины: users и companies (`id, name, type, city`, тип через `F.lit("user")`/`F.lit("company")`). Рёбра: reviewed (user→business, со `stars`) и friend (user→user, список друзей через `F.explode(F.split("friends", ", "))`). Недостающие столбцы заполняются `F.lit("")`, чтобы схемы совпали для `union`:
```python
all_vertices = userV.union(businessV)
all_edges = reviewE.union(friendE)
g = GraphFrame(all_vertices, all_edges)
```

**EN:** Vertices are users and companies with columns id, name, type, city, and edges are "user reviewed company" and "user is friend with a user" with columns src, dst, relationship, stars. Different types of edge and vertex DataFrames are combined with union, and the GraphFrame object is created with GraphFrame(all_vertices, all_edges).

</details>

<details>
<summary><b>Q:</b> How does BFS work in GraphFrames and what does it return?</summary>

Query: `g.bfs(SourceFilter, DestinationFilter, EdgeFilter, MaxPathLength)`, напр. `g.bfs("name = 'Shobeir'", "city = 'Las Vegas'", EdgeFilter = "stars = 5 or relationship = 'friend'", MaxPathLength = 4)`. Возвращает DataFrame путей: `from` (source), `e0`, далее `v1`, `e1`, … для каждого звена, `to` (destination); каждый столбец — struct, поля выбираются как `"from.name"`, `"e1.stars"`. Результат: Shobeir —friend→ Eric —reviewed 5→ рестораны Las Vegas.

**EN:** BFS is implemented as a query in the Spark GraphFrames API: the user specifies a source vertex filter, a destination vertex filter, an edge filter (what types of edges are allowed) and a maximum path length. It returns a DataFrame of paths: the first column from is the source vertex, e0 is an edge, the last column to is the destination vertex, with additional vertex (vX) and edge (eX) columns for each additional link in the path.

</details>

<details>
<summary><b>Q:</b> Name the built-in graph algorithms in GraphFrames.</summary>

- `connectedComponents()` — компонента связности каждой вершины;
- `stronglyConnectedComponents(maxIter)` — каждая вершина достижима из каждой;
- `labelPropagation(maxIter)` — LPA, поиск сообществ;
- `shortestPaths(landmarks=[...])` — кратчайшие пути до landmark-вершин;
- `triangleCount()` — число треугольников через вершину.

**EN:** Connected components maps each vertex to a connected component; strongly connected components finds components where every vertex is reachable from every other vertex; Label Propagation (LPA) finds communities with dense internal structure and sparse connections between groups; shortest paths finds shortest paths to a set of landmark vertices; triangle count finds the number of triangles passing through each vertex.

</details>

<details>
<summary><b>Q:</b> What is motif finding? Give pattern examples.</summary>

Поиск структурных шаблонов: задаём шаблон, Spark находит все подходящие комбинации, затем фильтруем по атрибутам вершин/рёбер.
- `(p)-[r]->(o)` + фильтры (person «works at» organization);
- `(a)-[e]->(b); (b)-[e2]->(c)` — путь длины 2;
- `(a)-[]->(b); !(b)-[]->(a)` — одностороннее ребро (`!` — negation).

Пример: `g.find("(a)-[e]->(b)").filter("e.relationship = 'follow'").filter("a.age < b.age")`.

**EN:** Motif finding searches for patterns (motifs) in the graph: we define a custom combination of patterns, Spark finds all possible combinations, and edge and vertex attributes are used to only keep matching combinations. For example (a)-[e]->(b); (b)-[e2]->(c) means A is connected to B and B is connected to C, and (a)-[]->(b); !(b)-[]->(a) means B is not connected back to A, where ! is negation.

</details>

<details>
<summary><b>Q:</b> What is neighbourhood aggregation and how does it relate to Pregel?</summary>

Агрегация информации от соседей вершины — ядро vertex-centric алгоритмов; итеративные алгоритмы (BFS shortest paths, PageRank, connected components) повторяют её, каждый раз обновляя состояние. **Pregel = iterative neighbourhood aggregation.** В Spark — операция `aggregateMessages()` (GraphX и GraphFrames).

**EN:** The core of many vertex-centric graph algorithms is aggregating information from the vertex neighbors; iterative graph algorithms such as BFS shortest paths, PageRank and connected components iteratively perform neighborhood aggregation, each result modifying the current state. The Pregel model can be viewed as iterative neighbourhood aggregation, and aggregateMessages() is the main BSP-like operation for this in Spark.

</details>

<details>
<summary><b>Q:</b> How does aggregateMessages() work?</summary>

`gf.aggregateMessages(aggColFun, sendToSrc, sendToDst)`: для каждого ребра генерируется сообщение к вершинам на основе состояния ребра и вершин (`AM.src`, `AM.dst`, `AM.edge`); `aggColFun` (напр. `F.min(AM.msg)`) объединяет сообщения вершины в одно значение. Результат — DataFrame **(id, aggregated value)**, который **join-ят** к вершинам для обновления состояния; итерация даёт цикл super-steps.

**EN:** aggregateMessages() generates messages from each edge to connected vertices based on the edge and source/destination vertex column values (their local state), and an aggregation column function combines all messages into a single new state update value. The result is a DataFrame with two columns (vertex id, message aggregation), which is joined into the original graph to update vertex state; iterating over aggregateMessages() gives a BSP-like super-step cycle.

</details>

<details>
<summary><b>Q:</b> Explain the custom shortest-paths (BFS) implementation with aggregateMessages.</summary>

1. Инициализация: столбец `dist` = 0 у Eric, −1 у остальных.
2. Сообщения: `sendToDst = F.when(AM.src['dist'] >= 0, AM.src['dist'] + 1)`, агрегат `F.min(AM.msg).alias("newD")`, null-сообщения отфильтровываются.
3. Обновление: `left_outer` join `F.broadcast(messages)` к вершинам по `id`, UDF `upd_dist`: нет сообщения → old; old < 0 → new; иначе min(new, old).
4. `AM.getCachedDataFrame(newVert)` → новый `GraphFrame(cachedVert, gx.edges)`; повторять `numIter` раз.

**EN:** We add a distance column dist, set Eric's distance to 0 and all other distances to -1. In each super-step, edges send dist + 1 to destination vertices, messages are aggregated with F.min, joined into the vertices with a left outer join and the dist column is updated with a UDF; then the GraphFrame is updated with a cached copy of the vertices for the next super-step.

</details>

<details>
<summary><b>Q:</b> Why use left_outer join, broadcast and getCachedDataFrame in the shortest-paths loop?</summary>

- `left_outer` — сохранить **все** вершины, включая не получившие сообщений (у них `newD` = null → dist не меняется).
- `F.broadcast(messages)` — сообщений мало, join без shuffle вершин.
- `getCachedDataFrame` — кэшированная копия вершин для следующего super-step (**[доп.]** обрывает растущий lineage/план).

**EN:** The aggregated messages are joined into the vertices using a left outer join, so vertices without messages are kept and keep their old distance. Messages are small, so they are broadcast, and GetCachedDataFrame creates a cached copy of the dataframe to update the GraphFrame vertices for the next super-step. **[доп.]**

</details>

<details>
<summary><b>Q:</b> What are the advantages of BSP/Pregel?</summary>

- **Эффективнее MapReduce для графов**: много итераций; вычислительно лёгкие итерации; подходит для traversal-алгоритмов, где за super-step меняются лишь немногие вершины.
- **In-memory** вычисления.
- **Хорошая data locality**: синхронизируются только сообщения, данные графа не shuffle-ятся.

**EN:** BSP/Pregel is more efficient for graph algorithms compared to MapReduce: it supports a large number of iterations and less computationally intensive iterations, and it is suitable for graph traversal-based algorithms where only a few vertices may be modified at each super-step. It takes advantage of in-memory computations and has good data locality: only messages are synchronized between processes, and it avoids shuffling data around.

</details>

<details>
<summary><b>Q:</b> What are the disadvantages of BSP/Pregel and the suggested alternatives?</summary>

- Неприменим, если вершины, рёбра и состояние **не помещаются в распределённую память** кластера.
- Fault tolerance требует **периодического checkpointing** — overhead даже без сбоев.
- **Глобальный barrier** — overhead, значительный при росте числа ядер.
- **Нет real-time/interactive querying** → graph databases (**Neo4J, Amazon Neptune**), query languages (**SparQL**).
- Менять **структуру графа** неудобно → **Spark GraphX и GraphFrames**.

**EN:** It can't be used when the graph's vertices, edges and state do not fit into the distributed memory of the cluster, fault tolerance requires periodical checkpointing with performance overhead when nothing fails, and the global barrier introduces overhead that can become significant as the number of cores increases. It does not support real-time or interactive graph querying (use graph databases Neo4J or Amazon Neptune, or query languages like SparQL), and manipulating the structure of the graph is cumbersome (use Apache Spark GraphX and GraphFrames).

</details>

<details>
<summary><b>Q:</b> Why does the global barrier become a problem at scale?</summary>

На каждом super-step все процессы ждут самого медленного; с ростом числа ядер растут стоимость самой синхронизации и вероятность stragglers/load imbalance (**[доп.]**), поэтому доля времени ожидания увеличивается. На слайде: overhead «can become significant as the number of cores increases».

**EN:** The global barrier introduces overhead that can become significant as the number of cores increases. At each super-step all processes wait for the slowest one, so with more cores both the synchronization cost and the chance of stragglers and load imbalance grow. **[доп.]**

</details>

<details>
<summary><b>Q:</b> Compare MapReduce and BSP/Pregel for iterative graph processing.</summary>

- Состояние: MR — на диске между jobs; BSP — в памяти.
- Сеть: MR — shuffle всего графа на каждой итерации; BSP — только сообщения.
- Итерации: MR — дорогие (overhead job); BSP — много лёгких итераций.
- Ограничения BSP: граф должен влезать в RAM кластера, fault tolerance через checkpointing, overhead barrier. (**[доп.]** MR масштабируется на диск и восстанавливается повтором task.)

**EN:** MapReduce keeps the state on disk between jobs and shuffles the whole graph in every iteration, so it is not efficient for iterative algorithms. BSP/Pregel keeps the current state in memory, synchronizes only messages and supports a large number of cheap iterations, but the graph must fit into the distributed memory of the cluster and fault tolerance requires periodical checkpointing. **[доп.]**

</details>
