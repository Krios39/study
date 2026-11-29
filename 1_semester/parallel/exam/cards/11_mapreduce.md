# Карточки — Лекция 11: MapReduce distributed computing model

<details>
<summary><b>Q:</b> Чем HPC отличается от Big Data processing?</summary>

- HPC: CPU-hungry, цель — максимум instructions/s, speedup, минимум latency; оптимизация алгоритмов, кода, памяти; task parallelization (MPI, OpenMP, GPU).
- Big Data: disk-hungry, цель — максимум **throughput**; оптимизация структур данных и **data locality**; вопрос — как извлечь пользу из собранных данных при разумной стоимости.

</details>

<details>
<summary><b>Q:</b> Что такое три V Big Data? Приведите примеры.</summary>

- **Volume** — объём (сотни TB…PB; геномы 750 растений — 54 TB).
- **Velocity** — скорость поступления (Sentinel — 20 TB снимков/день; Twitter — >6000 сообщений/с).
- **Variety** — разные источники, типы, форматы, схемы.

</details>

<details>
<summary><b>Q:</b> Почему для Big Data лучше много серверов среднего размера, чем один огромный?</summary>

Один облачный сервер на 2000 TB (64×32 TB) стоит минимум ~267k в месяц (75k VM + 3k за каждый диск). Много средних серверов дешевле и дают **horizontal scalability**: добавил серверы — обрабатываешь больше и быстрее.

</details>

<details>
<summary><b>Q:</b> Кратко история MapReduce и Hadoop.</summary>

Google опубликовал MapReduce в 2004 (сотни TB на тысячах серверов); open-source Hadoop MapReduce — 2008. Yahoo ~2011: >100 000 CPU в >40 000 серверах, крупнейший кластер 4500 узлов. MapReduce = functional programming meets distributed processing.

</details>

<details>
<summary><b>Q:</b> Что не так со схемой «compute nodes + NAS/SAN» для peta-scale данных?</summary>

Все данные надо гнать по сети к вычислительным узлам, а network bandwidth ограничен; RAM не хватает держать всё в памяти; диск медленный по доступу, но с хорошим throughput. Решение: **move workers to the data** — хранить данные на локальных дисках узлов и запускать workers там, где данные лежат (distributed file system: GFS, HDFS).

</details>

<details>
<summary><b>Q:</b> Перечислите design decisions distributed file system (GFS/HDFS).</summary>

- Файлы — chunks фиксированного размера (64 MB).
- Replication: каждый chunk на 3+ узлах.
- Single master для координации и metadata.
- Нет data caching (большие данные, streaming reads).
- Файлы write-once, в основном append.
- Large streaming reads вместо random access: sustained throughput важнее latency.

</details>

<details>
<summary><b>Q:</b> Почему в HDFS нет кеширования данных и почему файлы write-once?</summary>

Датасеты огромные и читаются потоково целиком — кеш почти не даёт повторных попаданий. Write-once/append упрощает согласованность реплик и позволяет оптимизировать систему под последовательный высокий throughput.

</details>

<details>
<summary><b>Q:</b> Опишите архитектуру HDFS и как клиент читает файл.</summary>

Namenode (master) хранит namespace и block mapping; datanodes хранят блоки в Linux file system. Чтение: клиент → namenode (file name, block id) → получает (block id, block location) → клиент → datanode (block id, byte range) → получает block data напрямую от datanode.

</details>

<details>
<summary><b>Q:</b> Каковы обязанности namenode?</summary>

- Namespace: структура файлов/каталогов, metadata, file-to-block mapping, права.
- Координация операций: направляет клиентов к datanodes; **данные через namenode не идут**.
- Здоровье системы: периодическая связь с datanodes, re-replication и rebalancing блоков, garbage collection.

</details>

<details>
<summary><b>Q:</b> Почему данные не проходят через namenode?</summary>

Namenode один — если гнать через него данные, он станет узким местом по сети. Он отдаёт только metadata (где лежат блоки), а сами данные клиент читает/пишет прямо с datanodes, параллельно со многих узлов.

</details>

<details>
<summary><b>Q:</b> Чем MapReduce удобнее MPI?</summary>

В MPI пользователь сам делает data partitioning, distribution, synchronization, fault recovery, избегает race conditions и deadlocks — долго писать и отлаживать. В MapReduce пишешь только Map и Reduce, а framework даёт **automatic parallelization и fault recovery**.

</details>

<details>
<summary><b>Q:</b> Опишите MapReduce data flow.</summary>

Входные данные (в DFS, реплицированы) делятся на splits → на каждый split запускается Map task → выходы Map группируются по ключам (shuffle and sort) и распределяются по Reduce tasks → каждый Reduce пишет свой output file. Параллелизм — многие Map и Reduce tasks одновременно.

</details>

<details>
<summary><b>Q:</b> Что такое map и fold в функциональном программировании? Их типы.</summary>

- `map f Lst: (a->b) -> [a] -> [b]` — применить f к каждому элементу, получить новый список.
- `fold f x Lst: (a -> b -> a) -> a -> [b] -> a` — accumulator = x, последовательно acc = f(acc, элемент), вернуть acc.

</details>

<details>
<summary><b>Q:</b> Вычислите сумму квадратов [1..5] через map и fold.</summary>

`fold (+) 0 (map square [1,2,3,4,5])` → `fold (+) 0 [1,4,9,16,25]` → 55. (Также `fold (+) 0 [1..5]` = 15, `fold (*) 1 [1..5]` = 120.)

</details>

<details>
<summary><b>Q:</b> Что такое implicit parallelism функционального программирования?</summary>

Операции внутри map независимы (нет побочных эффектов) ⇒ список можно разбить между компьютерами и применить map к каждой части отдельно; fold собирает результаты. Если f **ассоциативна**, fold тоже считается по частям: `fold f x [1,2,3,4] = f(fold f x [1,2], fold f x [3,4])`.

</details>

<details>
<summary><b>Q:</b> Зачем для параллельного fold нужна ассоциативность f?</summary>

Чтобы частичные результаты на разных партициях можно было комбинировать в любом группировании: $f(f(a,b),c) = f(a,f(b,c))$, например $(a+b)+c = a+(b+c)$. Иначе результат зависел бы от способа разбиения.

</details>

<details>
<summary><b>Q:</b> Каковы шаги типичной large-data задачи и какие из них — Map и Reduce?</summary>

Итерировать по записям → извлечь интересующее из каждой (**Map**) → shuffle and sort промежуточных результатов → агрегировать (**Reduce**) → сгенерировать вывод.

</details>

<details>
<summary><b>Q:</b> Сигнатуры mapper и reducer в MapReduce.</summary>

```
mapper (k, v) → (k', v')*
reducer (k', [v']) → (k'', v'')*
```
Вход — список пар `[(k, v)]`, например (LineNr, LineString).

</details>

<details>
<summary><b>Q:</b> Чем MapReduce map/reduce отличаются от map/fold функционального программирования?</summary>

- Mapper работает с парой (key, value) и выдаёт **ноль или более** пар (функциональный map — ровно одно значение).
- Reducer получает **уникальный ключ и список его значений** (после группировки по ключу) и тоже выдаёт ноль или более пар; fold сводит весь список к одному значению.

</details>

<details>
<summary><b>Q:</b> Что происходит между Map и Reduce?</summary>

**Shuffle and Sort**: все пары от mappers группируются по ключу, значения одного ключа собираются в список `(Key, [Value])` и отправляются одному reducer; данные локально сортируются по ключу.

</details>

<details>
<summary><b>Q:</b> Напишите WordCount в MapReduce.</summary>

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

</details>

<details>
<summary><b>Q:</b> Проследите WordCount на примере: map выдал (a,1)×4, (b,1)×3, (c,1)×4.</summary>

Shuffle and sort: `(a,[1,1,1,1]) (b,[1,1,1]) (c,[1,1,1,1])` → reduce: `(a,4) (b,3) (c,4)`.

</details>

<details>
<summary><b>Q:</b> Что делает MapReduce runtime («everything else»)?</summary>

- Data distribution: partition и replicate (HDFS), перемещает процессы к данным.
- Scheduling: назначает workers на map и reduce tasks.
- Synchronization: собирает, сортирует, shuffle промежуточных данных.
- Fault recovery: обнаруживает отказы workers, перезапускает задачи.
- Speculative execution: обнаруживает медленные workers и перевыполняет их работу.

</details>

<details>
<summary><b>Q:</b> Что такое speculative execution и зачем она нужна?</summary>

Runtime замечает «медленные» workers (stragglers) и запускает копию их задачи на другом узле; берётся результат, который закончится первым. **[доп.]** Это важно, потому что из-за barrier между map и reduce вся job ждёт самую медленную задачу.

</details>

<details>
<summary><b>Q:</b> Как MapReduce обеспечивает fault tolerance?</summary>

Данные в HDFS реплицированы (3+ копии). Runtime обнаруживает отказ worker и автоматически перезапускает его задачи на другом узле (map/reduce функции детерминированы и без побочных эффектов, так что перезапуск безопасен **[доп.]**). Цена — потеря производительности.

</details>

<details>
<summary><b>Q:</b> Что такое Partitioner?</summary>

Определяет, в какую партицию (т.е. какому Reduce task) попадает ключ: `Partition(key, number of partitions) → partition`. По умолчанию hash: `hashFun(Key) mod 100`. Можно переопределить, чтобы нужные ключи гарантированно попали в одну партицию (или получить глобальный порядок между reducers).

</details>

<details>
<summary><b>Q:</b> Что такое Combiner и зачем он нужен?</summary>

Mini-reducer, выполняется в памяти на стороне map после map-фазы: `combine (k', [v']) → (k'', v'')*`. Предварительно агрегирует пары (WordCount: вместо (a,1),(a,1) — (a,2)) ⇒ **меньше сетевого трафика** при shuffle.

</details>

<details>
<summary><b>Q:</b> Почему Reduce не всегда можно использовать как Combiner?</summary>

**[доп.]** Combiner может выполняться 0, 1 или несколько раз на частичных данных, поэтому функция должна быть ассоциативной и коммутативной, а её выход — того же типа, что вход reducer. Sum, count, max — подходят; **average** — нет: среднее частичных средних ≠ общее среднее (надо передавать (sum, count)).

</details>

<details>
<summary><b>Q:</b> Покажите эффект Combiner на WordCount.</summary>

Map: 11 пар `(a,1)…`. После combine на каждом mapper: `(a,2) (b,1) (c,2) (b,1) (b,1) (c,1) (a,2) (c,1)` — 8 пар. Shuffle: `(a,[2,2]) (b,[1,1,1]) (c,[2,1,1])` → reduce: `(a,4) (b,3) (c,4)` — результат тот же, трафик меньше.

</details>

<details>
<summary><b>Q:</b> Какие две «важные детали» о порядке и синхронизации в MapReduce?</summary>

- **Barrier** между map и reduce: reduce ждёт окончания всех map, но может начать копировать промежуточные данные раньше.
- Данные локально упорядочены по ключам перед reduce, но нет порядка между reducers (без специального partitioner) и никогда нет сортировки по значениям.

</details>

<details>
<summary><b>Q:</b> Опишите внутренний pipeline Hadoop на одном узле.</summary>

Файлы из локального HDFS → InputFormat → Splits → RecordReaders → input (k,v) → map → intermediate (k,v) → Partitioner → shuffling (обмен между всеми узлами) → sort → reduce → final (k,v) → OutputFormat → запись в локальный HDFS.

</details>

<details>
<summary><b>Q:</b> Опишите Hadoop processing model (шаги 1–6).</summary>

1. User program submit job → Master.
2. Master schedule map и reduce на workers.
3. Map workers читают splits входа.
4. Local write промежуточных файлов на локальный диск.
5. Reduce workers делают remote read промежуточных данных.
6. Reduce workers пишут output files.

</details>

<details>
<summary><b>Q:</b> Как MapReduce соотносится с понятиями MPI?</summary>

Map — локальные вычисления на локальных данных; map key — аналог process ID (на деле partition ID); shuffle — all-to-all scatter/gather; reduce — пользовательская агрегация над партицией.

</details>

<details>
<summary><b>Q:</b> Опишите архитектуру Hadoop MapReduce v1.</summary>

Master node: **jobtracker** (принимает jobs от клиента, раздаёт задачи) + **namenode**. Slave nodes: **tasktracker** (запускает task instances) + **datanode** на Linux FS. Вычисления и хранение на одних узлах ⇒ data locality.

</details>

<details>
<summary><b>Q:</b> Что такое YARN и что изменилось по сравнению с MRv1?</summary>

MapReduce NextGen / MRv2 (hadoop-0.23). Функции JobTracker разделены: **resource management** (ResourceManager) и **job life-cycle management** (ApplicationMaster на приложение). Application — одна MapReduce job или DAG jobs; на YARN можно запускать и не-MapReduce frameworks (MPICH-yarn, MPI-YARN, NEWT — BSP).

</details>

<details>
<summary><b>Q:</b> Назовите компоненты YARN и их роли.</summary>

- **ResourceManager** — распределяет ресурсы между приложениями (Scheduler + ApplicationsManager).
- **NodeManager** — per-machine slave, запускает containers и мониторит их ресурсы.
- **ApplicationMaster** — запрашивает containers у Scheduler, следит за статусом и прогрессом.
- **Container** — единица ресурсов (memory, cpu, disk, network) для выполнения задачи.

</details>

<details>
<summary><b>Q:</b> Преимущества Hadoop MapReduce.</summary>

Простая, но мощная модель; масштабируется на PB (Google: 1 PB сортировка за 6 ч 2 мин на 4000 машинах; Yahoo: 16.25 ч на 3800); инкрементальный рост производительности с узлами; прозрачная обработка отказов (с потерей производительности).

</details>

<details>
<summary><b>Q:</b> Каковы недостатки MapReduce и почему он плох для итеративных алгоритмов?</summary>

Данные между jobs хранятся на диске, нет кеширования между последовательными MapReduce jobs ⇒ каждая итерация заново читает/пишет диск — плохо для iterative algorithms, graph processing, ML. Кроме того: низкоуровневый Java-код писать долго, нужна экспертиза для оптимизации, медленное прототипирование, сложно управлять цепочками jobs. Расширения: Hive, Pig, Spark.

</details>
