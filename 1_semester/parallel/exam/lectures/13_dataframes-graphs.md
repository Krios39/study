# Лекция 13: Distributed DataFrames and Parallel computing models for Graph processing

Слайды: sparkDataframesandgraphs2026.pdf (Pelle Jakovits; DataFrames: слайды 2–30; graph processing: 31–66)

# Часть 1. Distributed DataFrames (Spark)

## 1. DataFrame abstraction
- **DataFrame** — табличный формат данных:
  - объекты разбиты на **строки (rows)** и **именованные столбцы (labelled columns)**;
  - **типы столбцов фиксированы**.
- Упрощает работу с табличными данными: реструктуризация и манипуляция таблицами, применение user defined functions к столбцам.
- Реализации: **Pandas DataFrame** (Python), **DataFrames в R**. Они нераспределённые — Spark DataFrame переносит ту же идею на кластер.

## 2. Spark DataFrames
- Хранятся в **Resilient Distributed Datasets (RDD)** ⇒ операции над Spark DataFrames **изначально параллельны**.
- API отличается от Spark RDD API — он **column focused**: функции применяются к **столбцам**, а не к кортежам-строкам:
  - `map(fun)` → `select(cols)`, `withColumn(col, fun(col))`;
  - `reduceByKey(fun)` → `agg(fun(col))`, `sum(col)`, `count(col)`.
- **Оптимизируются «под капотом»**: оптимизации логического плана выполнения + оптимизации генерации физического кода и развёртывания (см. §8).
- Можно создать из многих источников: structured data files (json, csv, …), RDD, Pandas или R DataFrames.
- **Partitions** (рисунок слайда 4): таблица на master разбита на части по workers (Worker 1: id 4,5; Worker 2: id 1,2; Worker 3: id 3,6); каждый worker считает `sum` своей партиции ($450, $650, $300), master объединяет частичные суммы → TOTAL $1,400. Т.е. агрегат = локальные частичные агрегаты + комбинирование.

## 3. Загрузка, создание и сохранение DataFrames
- **Из файлов** — schema может выводиться автоматически (`inferSchema`):
```python
df = spark.read.option("inferSchema", True) \
                        .json("/data/people.json")

df = spark.read.option("header","true") \
                        .option("inferSchema", True) \
                        .option("delimiter", ":") \
                        .csv("/data/Top_1000_Songs.csv")
```
- **Из существующего RDD** — schema нужно задать **отдельно** (пример: RDD `people` из кортежей (name, age)):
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
  - **Осторожно: каждая партиция DF должна помещаться в память!** (`coalesce(1)` = весь DF в одной партиции на одном executor.)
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
  - **Column functions** — генерируют/меняют содержимое столбцов; **те же column functions, что и в SQL**; можно добавлять **UDF** как новые column functions.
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
- **Grouping**:
```python
bank_accounts.groupBy("City", "bank_name").sum("Balance")
bank_accounts.groupBy("City", "bank_name").agg(F.sum("Balance"))
```
  Результат: столбцы `City | bank_name | sum(Balance)` — по одной строке на группу.
- **Joins**: по join expression или по join key:
```python
df = business.join(review,
             business.business_id == review.business_id)

df = business.join(review, "business_id")
df = broadcast(business).join(review, "business_id")
```
  - **Broadcast join** (опционально): один DataFrame полностью читается в память, выполняется **in-memory join** (без shuffle большой таблицы). Таблицу оборачивают в `broadcast(df)`; если помечены обе — Spark рассылает меньшую.

## 5. Window functions
- Позволяют изменить, **как aggregation functions применяются** внутри DataFrame:
  - вложенные агрегации **без изменения структуры исходного DataFrame**;
  - строки обрабатываются группами, но **для каждой входной строки возвращается своё значение** (в отличие от `groupBy`, который схлопывает группу в одну строку);
  - поддерживаются **sliding windows** и **cumulative aggregations**.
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
  - `rangeBetween` — размер окна по **значениям столбца**: `.rangeBetween(-10, 10)` (строки, у которых `year` в пределах ±10 от текущей).

## 6. Crosstab, Pivot и другие функции
- **Crosstab** — таблица частот (frequency table) между двумя столбцами: `bank_accounts.crosstab("City", "bank_name")` → строки = города, столбцы = банки, ячейки = число записей.
- **Pivot** — `pivot(col, [fields])` превращает DF в crosstable с **выбранной aggregation function**; необязательный список полей задаёт, какие значения станут столбцами, иначе — **все возможные значения** pivot-столбца:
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
- Python-функции используются напрямую, но **нужно указать выходную schema и типы данных**: `tfidf_udf = F.udf(tfidf, DoubleType())`.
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
- **Adaptive Query Execution (AQE)**:
  - работает при использовании **строгого DataFrame или SQL API** — Spark знает больше о типах операций и типах данных и **полностью контролирует** генерируемые RDD-операции;
  - оптимизация по **runtime metrics**:
    - **Coalescing post-shuffle partitions** — подстраивает число RDD партиций после shuffle;
    - **Converting sort-merge join → broadcast join** — если один датасет намного меньше, он загружается в память;
    - **Skew join optimization** — делит очень большие tasks/partitions на несколько меньших.
- **[доп.]** UDF для Catalyst — «чёрный ящик»: внутрь Python UDF оптимизатор не заглядывает, поэтому встроенные column functions предпочтительнее.

## 9. RDD vs DataFrames
| RDD | DataFrames |
|---|---|
| сырые **unstructured** данные | данные в (вложенном) **табличном** формате |
| кортежи **переменной длины и типов** | **фиксированное** число столбцов и фиксированные типы |
| нужны **низкоуровневые** трансформации | хватает общих операций (`groupBy`, `withColumn`, `agg`) |
| хотим оптимизировать **вручную, на низком уровне** | больше информации о структуре/schema ⇒ больше возможностей для **автоматической** оптимизации |

# Часть 2. Parallel Graph processing

## 10. Зачем отдельные модели для графов
- Можно обрабатывать огромные графы в **Hadoop MapReduce**, но:
  - **неэффективно для итеративных алгоритмов** (каждая итерация — отдельная задача: чтение/запись всего графа с диска и shuffle);
  - часто требует **переделывать алгоритмы**, основанные на обходе графа (graph traversal).
- Решение — модели, подходящие для итеративных графовых алгоритмов, например **Bulk Synchronous Parallel**, использующие **in-memory** структуры данных.

## 11. Bulk Synchronous Parallel (BSP) model
- BSP — distributed computing model для **высокопроизводительных итеративных вычислений** (**[доп.]** Valiant, 1990).
- Вычисление — последовательность **super-steps**; каждый super-step из 3 стадий:
  1. **Concurrent local computation**;
  2. **Communication** между threads (message passing);
  3. **Barrier synchronisation**.
- По сравнению с MapReduce лучше подходит для графовых алгоритмов:
  - текущее состояние **хранится в памяти между итерациями**;
  - между процессами синхронизируются **только обновления состояния**;
  - поддерживает **большое число итераций**;
  - и **вычислительно лёгкие** итерации.
- Для синхронизации данных — **message passing**; **bulk communication** проще организовать и оптимизировать.
- Благодаря barrier каждое вычисление внутри super-step **на 100% независимо** (сообщения текущего шага будут видны только на следующем) ⇒ нет race conditions внутри шага.

## 12. Pregel model
- Основан на BSP (**[доп.]** Google, 2010) — **vertex-centric** («think like a vertex»).
- Вершины и рёбра хранятся **в памяти**; вершина содержит: **ID**, **изменяемое состояние (modifiable state)**, **исходящие рёбра**.
- Super-step:
  1. к каждой вершине применяется **user defined function**;
  2. каждая вершина генерирует **сообщения-обновления соседям**;
  3. **глобальная barrier synchronization**.
- Вершина получает сообщения **только с предыдущей итерации** и может менять **только своё состояние и состояние своих исходящих рёбер**.
- Между параллельными процессами **shuffle-ятся только сообщения** (не граф).
- **Завершение**: когда больше не отправлено ни одного сообщения.
- Псевдокод super-step S, для каждой вершины V:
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
- Граф задаётся **двумя RDD: Vertices и Edges**:
  - манипуляции вершинами/рёбрами — RDD-трансформациями;
  - собственные итеративные алгоритмы — через **Pregel API**.
- Базовые операторы: **subgraph, joinVertices, aggregateMessages**, а также **оптимизированный вариант Pregel API**.
- Готовые алгоритмы: **PageRank, Connected components, Label propagation, SVD++, Triangle count**.
- Property graph example: Vertex table (Id, Property(V)): 3 (rxin, student), 7 (jgonzal, postdoc), 5 (franklin, professor), 2 (istoica, professor); Edge table (SrcId, DstId, Property(E)): 3→7 Collaborator, 5→3 Advisor, 2→5 Colleague, 5→7 PI.

## 15. Spark GraphFrames
- Расширение Spark для графов **на основе DataFrames**; Scala и Python.
- Граф = **Vertex DataFrame + Edge DataFrame**:
  - свободно меняются DataFrame-операциями (filter, join, union, …) ⇒ много возможностей манипулировать графом.
- **Нет прямого Pregel API метода**; Pregel-подобное выполнение — **итерированием примитива `aggregateMessages`**.
- Создание:
  - Vertex DataFrame: столбцы `id, Attribute1, …, AttributeN`;
  - Edge DataFrame: столбцы `src, dst, Attribute1, …, AttributeN`;
  - любое число attribute columns ⇒ можно задавать **разные типы вершин и рёбер**, прикреплять произвольное состояние, **фильтровать и запрашивать** вершины/рёбра по значениям атрибутов.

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
```python
paths = graphFrame.bfs(SourceFilter, DestinationFilter,
                                      EdgeFilter, MaxPathLength)

g.bfs("name = 'Shobeir'",
          "city = 'Las Vegas'",
          EdgeFilter = "stars = 5 or relationship = 'friend'",
          MaxPathLength = 4)
```
- Результат — DataFrame путей: столбец `from` (source vertex), `e0` (ребро), промежуточные вершины `vX` и рёбра `eX` для каждого дополнительного звена, последний столбец `to` (destination). Каждый столбец — struct (вершина: id, name, type, city; ребро: src, dst, relationship, stars).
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
- `g.stronglyConnectedComponents(maxIter=10)` — компоненты, где каждая вершина достижима из каждой.
- `g.labelPropagation(maxIter=5)` — **LPA**, поиск сообществ: плотная внутренняя структура, редкие связи между группами.
- `g.shortestPaths(landmarks=["a", "d"])` — кратчайшие пути до набора landmark-вершин.
- `g.triangleCount()` — число треугольников через каждую вершину (тоже для поиска сообществ).
- **Motif finding** — поиск структурных шаблонов (motifs) в графе: задаём комбинацию шаблонов, Spark находит **все возможные комбинации**, затем атрибутами вершин/рёбер оставляем подходящие.
  - `(p)-[r]->(o)` с `p.name = "Pelle Jakovits" & p.type = "person"`, `o.name = "Tartu University" & o.type = "organization"`, `r.type = "works at"`;
  - `(a)-[e]->(b); (b)-[e2]->(c)` — A связан с B и B связан с C;
  - `(a)-[]->(b); !(b)-[]->(a)` — A→B, но нет B→A; `!` — **negation** (такого шаблона нет).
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
- Ядро многих **vertex-centric** алгоритмов — **агрегация информации от соседей**; итеративные алгоритмы (BFS shortest paths, PageRank, connected components) многократно выполняют neighbourhood aggregation, каждый результат меняет текущее состояние.
- **Pregel model = iterative neighbourhood aggregation.**
- `aggregateMessages()` — основная **BSP-подобная** операция для собственных графовых алгоритмов в Spark; есть и в GraphX, и в GraphFrames.
- Идея: на каждой итерации каждая вершина (1) генерирует сообщения соседям; (2) по входящим сообщениям пересчитывает своё локальное состояние.
- `df = gf.aggregateMessages(aggColFun, messageToSrc, messageToDst)`:
  - сообщения генерируются **для каждого ребра** к его вершинам на основе значений столбцов Edge DataFrame (состояние ребра) и столбцов source/destination вершин (их состояние);
  - `AM.msg` — входящие сообщения, `AM.src` — запись вершины-источника, `AM.dst` — запись целевой вершины;
  - **aggregation column function** объединяет все сообщения вершины в одно значение (новое state update);
  - результат — DataFrame из двух столбцов: **(vertex id, message aggregation)**;
  - результат **join-ится** с исходным графом (DataFrame join), чтобы обновить состояние вершин;
  - **итерация** по `aggregateMessages()` даёт BSP-подобный цикл super-steps.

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
- Результат: `gx.vertices.filter("distance > 0").orderBy(F.col("distance").desc()).drop("id")` — напр., Dairy Queen (Phoenix), Brian (user) на расстоянии 3.
- Соответствие Pregel: `sendToDst` = sendMessage; `F.min(AM.msg)` = combine входящих сообщений; join + `upd_dist` = `compute()`; новый GraphFrame = переход через barrier.

## 21. BSP/Pregel — advantages и disadvantages
**Advantages:**
- **Эффективнее MapReduce для графовых алгоритмов**:
  - поддерживает **большое число итераций** (нет перезапуска job и записи на диск на каждой итерации);
  - поддерживает **вычислительно лёгкие** итерации (накладные расходы на итерацию малы, поэтому «дешёвые» шаги не тонут в overhead);
  - подходит для алгоритмов **на основе обхода графа**, где за super-step **меняются лишь немногие вершины** (BFS: активен только frontier).
- Использует **in-memory** вычисления.
- **Хорошая data locality**:
  - между процессами синхронизируются **только сообщения**;
  - **не нужно перетасовывать (shuffle) данные** графа — вершины и рёбра остаются на своих узлах. (В MapReduce на каждой итерации shuffle-ится весь граф.)

**Disadvantages:**
- **Нельзя использовать, если вершины, рёбра и состояние графа не помещаются в распределённую память кластера.**
- **Fault tolerance требует периодического checkpointing** ⇒ **overhead даже когда ничего не падает**. **[доп.]** При сбое — откат всех к последнему checkpoint.
- **Глобальный barrier** вносит overhead, который **растёт и становится значительным при увеличении числа ядер** (все ждут самого медленного — stragglers, load imbalance).
- **Не поддерживает real-time / interactive graph querying** ⇒ для этого — **graph databases** (Neo4J, Amazon Neptune) и **graph query languages** (SparQL).
- **Манипулировать структурой графа неудобно** (vertex-centric модель меняет состояние, а не топологию) ⇒ использовать **Apache Spark GraphX и GraphFrames** (граф как RDD/DataFrames, structural ops: subgraph, filter, join, union).

**[доп.]** Сводное сравнение:

| Аспект | MapReduce | BSP/Pregel |
|---|---|---|
| состояние между итерациями | на диске (HDFS) | в памяти |
| что передаётся по сети | весь граф каждую итерацию | только сообщения (обновления) |
| много лёгких итераций | дорого (overhead job на итерацию) | эффективно |
| синхронизация | между jobs | глобальный barrier каждого super-step |
| размер графа | ограничен диском | должен помещаться в RAM кластера |
| fault tolerance | встроенная (повтор task) | checkpointing (overhead) |
