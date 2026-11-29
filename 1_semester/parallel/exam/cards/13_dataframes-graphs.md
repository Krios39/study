# Карточки — Лекция 13: Distributed DataFrames and Parallel computing models for Graph processing

<details>
<summary><b>Q:</b> What is a DataFrame abstraction?</summary>

Табличный формат данных: объекты разбиты на строки и **именованные столбцы**, **типы столбцов фиксированы**. Упрощает реструктуризацию таблиц и применение user defined functions к столбцам. Реализации: Pandas DataFrame, DataFrames в R.

</details>

<details>
<summary><b>Q:</b> What are Spark DataFrames and why are their operations parallel?</summary>

DataFrames, хранящиеся в **RDD** (разбиты на партиции по workers) ⇒ все операции изначально параллельны. API column-focused, оптимизируется «под капотом» (логический план + физическая генерация кода). Создаются из json/csv и др. файлов, RDD, Pandas или R DataFrames.

</details>

<details>
<summary><b>Q:</b> How does the DataFrame API differ from the RDD API?</summary>

DataFrame API ориентирован на **столбцы**: функции применяются к столбцам, а не к кортежам-строкам.
- `map(fun)` → `select(cols)`, `withColumn(col, fun(col))`
- `reduceByKey(fun)` → `agg(fun(col))`, `sum(col)`, `count(col)`

</details>

<details>
<summary><b>Q:</b> How is an aggregation like sum computed over a partitioned DataFrame?</summary>

Каждый worker считает частичную сумму своей партиции (в примере $450, $650, $300), master объединяет частичные результаты → $1,400. Данные не пересылаются — только частичные агрегаты.

</details>

<details>
<summary><b>Q:</b> How do you load DataFrames from files, and what is inferSchema?</summary>

`spark.read.option("inferSchema", True).json(path)`; для csv дополнительно `option("header","true")`, `option("delimiter", ":")` и `.csv(path)`. `inferSchema` — автоматический вывод schema (типов столбцов) из данных.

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

</details>

<details>
<summary><b>Q:</b> How do you save a DataFrame and control the number of output files? What is the danger?</summary>

`df.write.format("csv").option("header",True).option("compression","gzip").save("output_folder")`. Число файлов — через `df.coalesce(N)`: перестраивает DF в N партиций. Опасность: **каждая партиция должна помещаться в память** (`coalesce(1)` — весь DF на одном executor).

</details>

<details>
<summary><b>Q:</b> What is the difference between DataFrame operations and Column functions?</summary>

- DataFrame operations — информация о содержимом/структуре (`printSchema`, `show`), трансформация структуры: group, select, add, modify columns.
- Column functions — генерируют/меняют содержимое столбцов; те же функции, что в **SQL**; можно добавлять **UDF** как новые column functions.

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

</details>

<details>
<summary><b>Q:</b> What are the ways to address a column in Spark DataFrames?</summary>

`df.column`, `df['column']`, `F.col("column")`, `"column"` (строка с именем).

</details>

<details>
<summary><b>Q:</b> How do you rename, cast, add and overwrite columns?</summary>

- Rename в выражении: `df.col.alias("new_label")`; переименовать столбец DF: `df.withColumnRenamed('age', 'age2')`.
- Cast: `df.col.cast("string")` или `.cast(StringType())`.
- Add: `df.withColumn('age2', df.age + 2)`; если столбец с таким именем уже есть — **перезаписывается**.

</details>

<details>
<summary><b>Q:</b> How do you group and aggregate a DataFrame?</summary>

`bank_accounts.groupBy("City", "bank_name").sum("Balance")` или `.agg(F.sum("Balance"))`. Результат: одна строка на группу, столбцы `City | bank_name | sum(Balance)`.

</details>

<details>
<summary><b>Q:</b> How are DataFrames joined, and what is a broadcast join?</summary>

По join expression `business.join(review, business.business_id == review.business_id)` или по ключу `business.join(review, "business_id")`. **Broadcast join**: `broadcast(business).join(review, "business_id")` — один DF целиком загружается в память (на каждый узел) и выполняется in-memory join без shuffle большой таблицы. Если помечены обе — рассылается меньшая.

</details>

<details>
<summary><b>Q:</b> What are window functions and how do they differ from groupBy?</summary>

Меняют способ применения aggregation functions: строки обрабатываются группами, но **для каждой входной строки возвращается значение**, структура DF не меняется (groupBy же схлопывает группу в одну строку). Позволяют вложенные агрегации, sliding windows и cumulative aggregations.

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

</details>

<details>
<summary><b>Q:</b> rowsBetween vs rangeBetween?</summary>

- `rowsBetween(-2, 2)` — окно по **фиксированному числу строк** (2 до, 2 после текущей).
- `rangeBetween(-10, 10)` — окно по **значениям** столбца сортировки (`year` в пределах ±10).
Оба используются с `Window.partitionBy(...).orderBy("year")`.

</details>

<details>
<summary><b>Q:</b> Crosstab vs Pivot?</summary>

- `crosstab("City", "bank_name")` — таблица **частот** (число записей) между двумя столбцами.
- `groupBy("City").pivot("bank_name", [values]).sum("Balance")` — crosstable с **выбранной aggregation function**; список значений необязателен (иначе все значения pivot-столбца становятся столбцами); пустые ячейки — `null`.

</details>

<details>
<summary><b>Q:</b> Name some other built-in DataFrame functions from the lecture.</summary>

`collect_list` (собрать столбец группы в список), `sort_array`, `histogram(col, bins)`, `sentences` (текст → предложения), `ngrams` (top-k N-грамм), `corr(col1, col2)` (корреляция Пирсона).

</details>

<details>
<summary><b>Q:</b> How do you use Python functions as Spark UDFs?</summary>

UDF могут быть на Java, Scala, Python, R. Python-функцию регистрируют с **указанием выходной schema/типа**: `tfidf_udf = F.udf(tfidf, DoubleType())`. Есть специальные Pandas DataFrame UDFs. UDF-ы затем используются как column functions.

</details>

<details>
<summary><b>Q:</b> Explain the top3 UDF example.</summary>

Python-функция возвращает кортеж (top1, top2, top3); schema — `StructType` из трёх `DoubleType` полей; `top3_udf = F.udf(top3, schema)`. Применение: `groupBy("City", "bank_name").agg(top3_udf(collect_list("Balance")).alias("balances"))` — `collect_list` собирает балансы группы в список, результат — **struct**-столбец; поля берутся как nested columns `"balances.top1"` и т.д. (отсутствующие → null).

</details>

<details>
<summary><b>Q:</b> What does the Catalyst optimizer do?</summary>

Запросы Spark SQL, DataFrames и Datasets превращаются в **logical plan**, Catalyst оптимизирует его в **optimized plan**, который исполняется как RDD-операции. Код на чистых RDD идёт **мимо** Catalyst и не оптимизируется автоматически.

</details>

<details>
<summary><b>Q:</b> What is Adaptive Query Execution and which runtime optimizations does it do?</summary>

Работает при строгом DataFrame/SQL API (Spark знает операции и типы и полностью контролирует RDD-операции). По **runtime metrics**:
- coalescing post-shuffle partitions — подстройка числа партиций после shuffle;
- sort-merge join → broadcast join, если один датасет намного меньше;
- skew join optimization — дробление очень больших tasks/partitions.

</details>

<details>
<summary><b>Q:</b> When should you use RDDs and when DataFrames?</summary>

- RDD: сырые unstructured данные; кортежи переменной длины и типов; нужны низкоуровневые трансформации; хотите оптимизировать на низком уровне сами.
- DataFrames: (вложенные) табличные данные; фиксированные столбцы и типы; хватает groupBy/withColumn/agg; знание schema даёт больше возможностей **автоматической оптимизации**.

</details>

<details>
<summary><b>Q:</b> Why is Hadoop MapReduce a poor fit for processing large graphs?</summary>

Неэффективен для **итеративных** алгоритмов (каждая итерация — отдельный job с чтением/записью всего графа и shuffle) и часто требует переделывать алгоритмы, основанные на обходе графа. Лучше модели для итеративных графовых алгоритмов (BSP) с in-memory структурами.

</details>

<details>
<summary><b>Q:</b> What is the Bulk Synchronous Parallel (BSP) model?</summary>

Distributed computing model для высокопроизводительных итеративных вычислений: последовательность **super-steps**, каждый из 3 стадий:
1. concurrent local computation;
2. communication (message passing);
3. barrier synchronisation.

</details>

<details>
<summary><b>Q:</b> Why is BSP better suited than MapReduce for graph algorithms?</summary>

- состояние хранится **в памяти** между итерациями;
- синхронизируются **только обновления** состояния;
- поддерживает много итераций и вычислительно лёгкие итерации;
- bulk communication проще организовать и оптимизировать;
- barrier делает вычисления внутри super-step **на 100% независимыми**.

</details>

<details>
<summary><b>Q:</b> What does a vertex store in Pregel, and what is it allowed to do?</summary>

Вершина: **ID, modifiable state, outgoing edges** (всё в памяти). Она получает сообщения **только с предыдущей итерации** и может менять **только своё состояние и состояние исходящих рёбер**. Между процессами shuffle-ятся только сообщения.

</details>

<details>
<summary><b>Q:</b> Describe a Pregel super-step and the termination condition.</summary>

Для каждой вершины V на шаге S:
1. прочитать сообщения шага S−1;
2. `V.state = compute(V.state, messages)` (user defined function);
3. `sendMessage(edge.dst, message)` по исходящим рёбрам;
4. ждать barrier synchronization.

Вычисление заканчивается, когда **не отправлено ни одного сообщения**.

</details>

<details>
<summary><b>Q:</b> Walk through BFS from n0 in the Pregel model (slide graph n0…n9).</summary>

Super-step 1: n0 шлёт dist 1 → n1, n2, n3. Шаг 2: они шлют dist 2 → n4, n5, n6, n7. Шаг 3: n4/n5 шлют dist 3 → n8, n9. Далее сообщения не улучшают расстояний (n9→n5, n8→n7, n6→n1 ведут в уже посещённые) ⇒ сообщений нет ⇒ стоп. На каждом шаге активен только frontier.

</details>

<details>
<summary><b>Q:</b> What is Spark GraphX?</summary>

Компонент Spark для распределённых графов: **property graph** (directed multigraph со свойствами на вершинах и рёбрах) поверх **двух RDD — Vertices и Edges**. Манипуляции — RDD-трансформациями; свои итеративные алгоритмы — через **Pregel API** (оптимизированный). Операторы: subgraph, joinVertices, aggregateMessages. Алгоритмы: PageRank, Connected components, Label propagation, SVD++, Triangle count.

</details>

<details>
<summary><b>Q:</b> What are Spark GraphFrames and how do they differ from GraphX?</summary>

DataFrame-based расширение (Scala и Python). Граф = **Vertex DataFrame** (`id, attr...`) + **Edge DataFrame** (`src, dst, attr...`); граф свободно меняется DataFrame-операциями (filter, join, union). Любое число attribute columns ⇒ разные типы вершин/рёбер, произвольное состояние, запросы по атрибутам. **Нет прямого Pregel API** — Pregel-подобное выполнение итерированием `aggregateMessages`. GraphX — на RDD, с Pregel API.

</details>

<details>
<summary><b>Q:</b> How is the YELP GraphFrame built?</summary>

Вершины: users и companies (`id, name, type, city`, тип через `F.lit("user")`/`F.lit("company")`). Рёбра: reviewed (user→business, со `stars`) и friend (user→user, список друзей через `F.explode(F.split("friends", ", "))`). Недостающие столбцы заполняются `F.lit("")`, чтобы схемы совпали для `union`:
```python
all_vertices = userV.union(businessV)
all_edges = reviewE.union(friendE)
g = GraphFrame(all_vertices, all_edges)
```

</details>

<details>
<summary><b>Q:</b> How does BFS work in GraphFrames and what does it return?</summary>

Query: `g.bfs(SourceFilter, DestinationFilter, EdgeFilter, MaxPathLength)`, напр. `g.bfs("name = 'Shobeir'", "city = 'Las Vegas'", EdgeFilter = "stars = 5 or relationship = 'friend'", MaxPathLength = 4)`. Возвращает DataFrame путей: `from` (source), `e0`, далее `v1`, `e1`, … для каждого звена, `to` (destination); каждый столбец — struct, поля выбираются как `"from.name"`, `"e1.stars"`. Результат: Shobeir —friend→ Eric —reviewed 5→ рестораны Las Vegas.

</details>

<details>
<summary><b>Q:</b> Name the built-in graph algorithms in GraphFrames.</summary>

- `connectedComponents()` — компонента связности каждой вершины;
- `stronglyConnectedComponents(maxIter)` — каждая вершина достижима из каждой;
- `labelPropagation(maxIter)` — LPA, поиск сообществ;
- `shortestPaths(landmarks=[...])` — кратчайшие пути до landmark-вершин;
- `triangleCount()` — число треугольников через вершину.

</details>

<details>
<summary><b>Q:</b> What is motif finding? Give pattern examples.</summary>

Поиск структурных шаблонов: задаём шаблон, Spark находит все подходящие комбинации, затем фильтруем по атрибутам вершин/рёбер.
- `(p)-[r]->(o)` + фильтры (person «works at» organization);
- `(a)-[e]->(b); (b)-[e2]->(c)` — путь длины 2;
- `(a)-[]->(b); !(b)-[]->(a)` — одностороннее ребро (`!` — negation).

Пример: `g.find("(a)-[e]->(b)").filter("e.relationship = 'follow'").filter("a.age < b.age")`.

</details>

<details>
<summary><b>Q:</b> What is neighbourhood aggregation and how does it relate to Pregel?</summary>

Агрегация информации от соседей вершины — ядро vertex-centric алгоритмов; итеративные алгоритмы (BFS shortest paths, PageRank, connected components) повторяют её, каждый раз обновляя состояние. **Pregel = iterative neighbourhood aggregation.** В Spark — операция `aggregateMessages()` (GraphX и GraphFrames).

</details>

<details>
<summary><b>Q:</b> How does aggregateMessages() work?</summary>

`gf.aggregateMessages(aggColFun, sendToSrc, sendToDst)`: для каждого ребра генерируется сообщение к вершинам на основе состояния ребра и вершин (`AM.src`, `AM.dst`, `AM.edge`); `aggColFun` (напр. `F.min(AM.msg)`) объединяет сообщения вершины в одно значение. Результат — DataFrame **(id, aggregated value)**, который **join-ят** к вершинам для обновления состояния; итерация даёт цикл super-steps.

</details>

<details>
<summary><b>Q:</b> Explain the custom shortest-paths (BFS) implementation with aggregateMessages.</summary>

1. Инициализация: столбец `dist` = 0 у Eric, −1 у остальных.
2. Сообщения: `sendToDst = F.when(AM.src['dist'] >= 0, AM.src['dist'] + 1)`, агрегат `F.min(AM.msg).alias("newD")`, null-сообщения отфильтровываются.
3. Обновление: `left_outer` join `F.broadcast(messages)` к вершинам по `id`, UDF `upd_dist`: нет сообщения → old; old < 0 → new; иначе min(new, old).
4. `AM.getCachedDataFrame(newVert)` → новый `GraphFrame(cachedVert, gx.edges)`; повторять `numIter` раз.

</details>

<details>
<summary><b>Q:</b> Why use left_outer join, broadcast and getCachedDataFrame in the shortest-paths loop?</summary>

- `left_outer` — сохранить **все** вершины, включая не получившие сообщений (у них `newD` = null → dist не меняется).
- `F.broadcast(messages)` — сообщений мало, join без shuffle вершин.
- `getCachedDataFrame` — кэшированная копия вершин для следующего super-step (**[доп.]** обрывает растущий lineage/план).

</details>

<details>
<summary><b>Q:</b> What are the advantages of BSP/Pregel?</summary>

- **Эффективнее MapReduce для графов**: много итераций; вычислительно лёгкие итерации; подходит для traversal-алгоритмов, где за super-step меняются лишь немногие вершины.
- **In-memory** вычисления.
- **Хорошая data locality**: синхронизируются только сообщения, данные графа не shuffle-ятся.

</details>

<details>
<summary><b>Q:</b> What are the disadvantages of BSP/Pregel and the suggested alternatives?</summary>

- Неприменим, если вершины, рёбра и состояние **не помещаются в распределённую память** кластера.
- Fault tolerance требует **периодического checkpointing** — overhead даже без сбоев.
- **Глобальный barrier** — overhead, значительный при росте числа ядер.
- **Нет real-time/interactive querying** → graph databases (**Neo4J, Amazon Neptune**), query languages (**SparQL**).
- Менять **структуру графа** неудобно → **Spark GraphX и GraphFrames**.

</details>

<details>
<summary><b>Q:</b> Why does the global barrier become a problem at scale?</summary>

На каждом super-step все процессы ждут самого медленного; с ростом числа ядер растут стоимость самой синхронизации и вероятность stragglers/load imbalance (**[доп.]**), поэтому доля времени ожидания увеличивается. На слайде: overhead «can become significant as the number of cores increases».

</details>

<details>
<summary><b>Q:</b> Compare MapReduce and BSP/Pregel for iterative graph processing.</summary>

- Состояние: MR — на диске между jobs; BSP — в памяти.
- Сеть: MR — shuffle всего графа на каждой итерации; BSP — только сообщения.
- Итерации: MR — дорогие (overhead job); BSP — много лёгких итераций.
- Ограничения BSP: граф должен влезать в RAM кластера, fault tolerance через checkpointing, overhead barrier. (**[доп.]** MR масштабируется на диск и восстанавливается повтором task.)

</details>
