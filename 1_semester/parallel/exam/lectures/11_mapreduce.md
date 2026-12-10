# Лекция 11: модель распределённых вычислений MapReduce (MapReduce distributed computing model)

Слайды: mapreduce2026.pdf (Pelle Jakovits)

## 1. Высокопроизводительные вычисления (HPC) и большие данные (Big Data)
**HPC** — для очень больших **вычислительно тяжёлых** задач:

EN: *HPC is designed for solving very large computationally heavy problems; focus on task parallelization (OpenMPI, OpenMP, GPU)*

- платформы: вычислительные кластеры (computer clusters), грид-системы нескольких организаций (multi-organizational grids), суперкомпьютеры;
- компьютерное моделирование (computer simulations), пакетные задачи (batch tasks) и конвейеры (pipelines);
- упор на **распараллеливание задач** (task parallelization) (OpenMPI, OpenMP, GPU).

**Большие данные** (Big Data) — обработка и хранение очень **большого объёма данных** (от сотен TB до PB; «50 GB — это не большие данные»). Три V:

EN: *Big Data is focused on processing and managing very large volume of data. Characterized by three V's*

- **Объём** (Volume) — сколько данных (X TB?). Ноутбук вмещает 0.5–8 TB; пример: геномы 750 растений — 54 TB. Один облачный сервер — до 2000 TB (64 диска по 32 TB), но это минимум ~267k в месяц (75k виртуальная машина + 3k за каждый диск на 32 TB) ⇒ **часто выгоднее много серверов среднего размера**.
  - EN: *Volume: How much data? X TB? It often makes more sense to use many medium-sized servers*
- **Скорость** (Velocity) — скорость роста или поступления данных (GB/s?). Пример: спутники ESA Sentinel 1,2,3 — 20 TB снимков в день; Twitter — более 6000 сообщений в секунду.
  - EN: *Velocity: Speed of data growth or arrival*
- **Разнообразие** (Variety) — разные источники, типы, форматы, схемы.
  - EN: *Variety: Different sources, types, formats, schemas*

| | HPC | Большие данные |
|---|---|---|
| Ресурс | «прожорлив» по процессору (CPU «hungry») | «прожорлив» по диску (Disk «hungry») |
| Цель | максимум инструкций в секунду, ускорение (speedup), минимум задержки (latency) | максимум **пропускной способности** (throughput) |
| Оптимизируют | алгоритмы, код, потребление памяти | структуры данных, **локальность данных** (data locality) |
| Типичный вопрос | как потратить минимум времени и ресурсов на запуск приложения или эксперимента | как извлечь пользу из всех собранных журналов, транзакций и файлов при разумной стоимости |

EN: *HPC: CPU "hungry", aim: maximize instructions per second, speedup, minimize latency. Big Data: Disk "hungry", aim: maximize throughput, focus on optimizing data structures, data locality*

## 2. История и идея MapReduce
- **Google** опубликовал модель MapReduce в **2004** году (одно приложение обрабатывает сотни TB на тысячах серверов).
- Открытая реализация (open-source) **Hadoop MapReduce** — **2008** год. Для очень больших данных (петабайты), разворачивается на большом кластере серверов.
- Yahoo (~2011): >100 000 CPU в >40 000 серверах с Hadoop; крупнейший кластер — 4500 узлов (2×4 CPU, 4 диска по 1 TB, 16 GB RAM).
- **MapReduce = функциональное программирование встречается с распределённой обработкой** (functional programming meets distributed processing) (идея не новая — из 50-х).
- **Горизонтальная масштабируемость** (horizontally scalable): добавляем серверы ⇒ можно обработать больше данных и быстрее.
  - EN: *Horizontally scalable: Add more servers to handle more data and speed up processing*

## 3. Хранение данных: перемещать обработчики к данным (move workers to the data)
- Классическая схема: вычислительные узлы (compute nodes) + отдельное хранилище (**NAS** — сетевое хранилище, network-attached storage; **SAN** — сеть хранения данных, storage area network). Проблема: все данные должны идти по сети к вычислительным узлам.
- Проблемы данных петабайтного масштаба (peta-scale):
  - пропускная способность сети (network bandwidth) ограничена;
  - не хватает RAM, чтобы держать все данные в памяти;
  - доступ к диску медленный (большая задержка, latency), но **пропускная способность диска приемлемая**.
- Решение: **не перемещать данные к обработчикам** (workers), **а обработчики к данным** — хранить данные на локальных дисках узлов кластера и запускать обработчик на том узле, где данные лежат локально.
  - EN: *Don't move data to workers... move workers to the data! Store data on the local disks of nodes in the cluster. Start up the workers on the node where the data is locally stored*
- Ответ — **распределённая файловая система** (distributed file system): **GFS** (Google File System) для MapReduce от Google, **HDFS** (Hadoop Distributed File System) для Hadoop.
  - EN: *A distributed file system is the answer: GFS (Google File System) for Google's MapReduce, HDFS (Hadoop Distributed File System) for Hadoop*

## 4. Распределённая файловая система — проектные решения (design decisions)
- Файлы хранятся **кусками** (chunks) фиксированного размера (**64 MB**).
  - EN: *Files stored as chunks: Fixed size (64MB)*
- Надёжность (reliability) за счёт **репликации** (replication): каждый кусок копируется на **3+** узла.
  - EN: *Reliability through replication: Each chunk replicated across 3+ nodes*
- **Единственный главный узел** (single master) координирует доступ и хранит метаданные (metadata) — простое централизованное управление.
  - EN: *Single master to coordinate access, keep metadata. Simple centralized management*
- **Нет кэширования данных** (no data caching) — мало пользы при больших наборах данных и потоковом чтении.
  - EN: *No data caching. Little benefit due to large datasets, streaming reads*
- Файлы **записываются один раз** (write-once) — в основном только дописываются в конец (append), возможно одновременно несколькими клиентами.
  - EN: *Files are write-once. Mostly appended to, perhaps concurrently*
- **Большие потоковые чтения** (large streaming reads) вместо произвольного доступа (random access) — **высокая устойчивая пропускная способность (sustained throughput) важнее низкой задержки (latency)**.
  - EN: *Large streaming reads instead of random access. High sustained throughput over low latency*

## 5. Архитектура HDFS (HDFS architecture)
- **Узел имён** (Namenode, главный узел) хранит пространство имён файлов (file namespace) (например `/foo/bar` → блок `3df2`), посылает указания узлам данных и получает от них сведения об их состоянии.
- **Узел данных** (Datanode) хранит блоки как файлы в обычной **файловой системе Linux**.
- Чтение клиентом (клиент HDFS внутри приложения):
  1. клиент → узел имён: (имя файла, id блока);
  2. узел имён → клиент: (id блока, расположение блока);
  3. клиент → узел данных: (id блока, диапазон байтов); узел данных → клиент: данные блока.
- **Обязанности узла имён:**
  - управление пространством имён: структура файлов и каталогов, метаданные, отображение файлов в блоки, права доступа;
    - EN: *Managing the file system namespace: holds file/directory structure, metadata, file-to-block mapping, access permissions, etc.*
  - координация и балансировка операций: направляет клиентов к узлам данных для чтения и записи — **сами данные через узел имён не идут**;
    - EN: *Coordinating and balancing file operations: directs clients to datanodes for reads and writes. No data is moved through the namenode*
  - поддержание работоспособности системы: периодическая связь с узлами данных, **повторная репликация** (re-replication) и перебалансировка блоков, сборка мусора (garbage collection).
    - EN: *Maintaining overall health: periodic communication with the datanodes, block re-replication and rebalancing, garbage collection*
- **[доп.]** Единственный узел имён — потенциальная единая точка отказа и узкое место по метаданным; поэтому данные через него не идут.

## 6. MPI и MapReduce (MPI vs MapReduce)
- MPI — фактический стандарт для параллельных приложений, **но**:
  - создание и отладка MPI-приложений требуют много времени и усилий;
  - пользователь сам явно управляет распараллеливанием: **разбиение данных (data partitioning), их распределение, синхронизация, восстановление после сбоев (fault recovery), избегание гонок (race conditions) и взаимных блокировок (deadlocks)**.
    - EN: *Users have to explicitly manage parallelization task, such as: data partitioning, distribution, synchronization, fault recovery, avoiding race conditions and deadlocks*
- Каркасы для распределённых вычислений (distributed computing frameworks) упрощают создание параллельных приложений.
- **Hadoop MapReduce** — первый широко принятый такой каркас: для крупномасштабной обработки данных, с **автоматическим распараллеливанием и восстановлением после сбоев**; пользователь пишет только функции Map и Reduce, остальное делает каркас.
  - EN: *Hadoop MapReduce was the first widely adopted distributed computing framework. Provides automatic parallelization and fault recovery. Users have to write Map and Reduce functions, framework can take care of everything else*

## 7. Модель MapReduce (общая схема)
- Данные хранятся в распределённой файловой системе (distributed file system) и реплицированы.
- Пользователь пишет только **две функции: Map и Reduce**.
  - EN: *Users write only two functions: Map and Reduce. Framework handles everything else: data partitioning, synchronization, fault recovery, etc.*
- Каркас (framework) делает всё остальное: разбиение данных, синхронизацию, восстановление после сбоев и т.д.
- Параллелизм (parallelism) достигается одновременным выполнением многих задач (tasks) Map и Reduce.
  - EN: *Parallelism is achieved by executing many Map and Reduce tasks concurrently*
- **Поток данных** (data flow): большие данные делятся на **части** (splits) (Split 1…N) → на каждую часть своя задача **Map** → выходы нескольких задач Map идут в задачи **Reduce** (Reduce 1…N) → каждая задача Reduce пишет свой **результат** (Output).

## 8. Функциональное программирование: Map и Fold
MapReduce вдохновлён функциональным программированием:
- **Map** — применить пользовательскую функцию к каждому элементу списка.
  - EN: *Map: Apply a user defined function on every element of the list*
  - `map f Lst: (a->b) -> [a] -> [b]`; результат — новый список.
- **Fold (FoldL, свёртка)** — применить пользовательскую агрегирующую функцию к списку, сводя его к одному значению.
  - EN: *Fold: Apply a user defined aggregation function on a list to reduce it into a single value*
  - `fold f x Lst: (a -> b -> a) -> a -> [b] -> a`; `x` — начальное значение накопителя (accumulator).
  - Алгоритм: (1) накопитель = x; (2) f применяется к первому элементу и текущему накопителю; (3) результат сохраняется в накопитель; (4) шаги 2–3 повторяются для каждого следующего элемента; (5) возвращается итоговый накопитель.
- Примеры:
  ```
  square x = x * x
  map square [1,2,3,4,5] -> [1,4,9,16,25]

  fold (+) 0 [1,2,3,4,5] -> 15
  fold (*) 1 [1,2,3,4,5] -> 120

  fold (+) 0 (map square [1,2,3,4,5])) ->
  fold (+) 0 [1,4,9,16,25] ->
  -> 55
  ```

## 9. Неявный параллелизм (implicit parallelism)
- В чисто функциональной среде операции внутри map **независимы** ⇒ легко распараллеливаются:
  - EN: *In a purely functional setting, operations inside map can be performed independently and easily parallelised*
  - входной список можно разбить между компьютерами;
  - map применяется к каждой части отдельно;
  - fold объединяет результаты map.
- Если f **ассоциативна** (associative) — fold тоже можно считать по частям независимо:
  - EN: *If function f is associative, then we can also compute fold operations on different partitions independently*
  - $f(f(a,b),c) = f(a, f(b,c))$, например $(a+b)+c = a+(b+c)$;
  - `fold f x [1,2,3,4] = f(fold f x [1,2], fold f x [3,4])`.
- Это и есть тот «неявный параллелизм» функционального программирования, который использует MapReduce.
  - EN: *This is the "implicit parallelism" of functional programming that MapReduce aims to exploit*
- **[доп.]** Строго говоря, при разбиении начальное значение x должно быть нейтральным элементом f (0 для +, 1 для *), иначе оно учтётся дважды.

## 10. Типичная задача на больших данных (typical large-data problem)
- Перебор большого числа записей → **извлечь** нужное из каждой (**Map**) → **перемешать и отсортировать** (shuffle and sort) промежуточные результаты → **агрегировать** их (**Reduce**) → сформировать итоговый результат.
  - EN: *Iterate over a large number of records. Extract something of interest from each. Shuffle and sort intermediate results. Aggregate intermediate results. Generate final output*
- Ключевая идея: дать функциональную абстракцию для этих двух операций — это и есть MapReduce.
- **NB!** Функции map и reduce в MapReduce — **не совсем то же самое**, что map и fold в функциональном программировании.
  - EN: *NB! MapReduce map and reduce functions are not exactly the same as map and fold functions from functional programming!*

## 11. Функции Mapper и Reducer
- Вход — список пар ключ-значение `[(k, v)]`, например `(LineNr, LineString)` для текстовых файлов.
  - EN: *Input is a list of Key and Value pairs: [(k, v)]*
- Программист задаёт:
  ```
  mapper (k, v) → (k', v')*
  reducer (k', [v']) → (k'', v'')*
  ```
- **Mapper** применяется к каждой паре (ключ, значение); вход — одна пара; выход — **ноль или более** пар (в функциональном map — ровно одно значение).
  - EN: *Mapper function is applied to every (Key, Value) pair in the input list. Output is zero or more key and value pairs. In functional programming, map function always had to return exactly one value*
- Между Map и Reduce все пары **группируются по ключу** (grouped by the keys), значения собираются в список.
  - EN: *All KeyPairs produced in the map step are grouped by the keys and values are combined into a list*
- **Reducer**: вход — **уникальный ключ и список значений** `(Key, [Value])`; обычно к списку применяется агрегация (сумма, количество, …); выход — ноль или более пар. Все значения с одним ключом сводятся вместе.
  - EN: *Input to a Reduce function is a unique key and a list of values: (Key, [Value]). Typically an aggregation function (sum, count, ...) is applied on the list. All values with the same key are reduced together*

## 12. Пример: подсчёт слов (WordCount)
- Задача: сколько раз каждое уникальное слово встречается в наборе документов.
  - EN: *Task: Compute how many times each unique word occurs in a set of documents*
- Map: для каждого слова выдать (word, 1). Reduce: сумма значений.
  - EN: *Map: For each word found, write out word as key, 1 as value (count). Reduce: compute sum of values (counts)*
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
- Пример выполнения: 4 задачи map выдают `(a,1) (b,1) (a,1) (c,1) (b,1) (c,1) (b,1) (c,1) (a,1) (a,1) (c,1)` → **перемешивание и сортировка** (Shuffle and Sort, группировка по ключу) → `(a,[1,1,1,1]) (b,[1,1,1]) (c,[1,1,1,1])` → reduce → `(a,4) (b,3) (c,4)`.

## 13. Среда выполнения MapReduce — «всё остальное» (MapReduce runtime — «everything else»)
- **Распределение данных** (data distribution): разбиение и репликация данных (делает HDFS); **перемещает процессы к данным**.
  - EN: *Handles "data distribution": partition and replicate data (performed in HDFS), moves processes to data*
- **Планирование** (scheduling): назначает обработчики (workers) на задачи map и reduce.
  - EN: *Handles scheduling: assigns workers to map and reduce tasks*
- **Синхронизация** (synchronization): собирает, сортирует и перемешивает (shuffle) промежуточные данные.
  - EN: *Handles synchronization: gathers, sorts, and shuffles intermediate data*
- **Ошибки и восстановление после сбоев** (errors and fault recovery): обнаруживает отказы обработчиков (worker failures) и автоматически перезапускает задачи.
  - EN: *Handles errors and fault recovery: detects worker failures and automatically restarts tasks*
- **Спекулятивное выполнение** (speculative execution): обнаруживает «медленные» обработчики (отстающие, stragglers) и повторно выполняет их работу.
  - EN: *Handles speculative execution: detects "slow" workers and re-executes work*

## 14. Partitioner и Combiner
Пользователь может изменить поведение каркаса, переопределив компоненты **Partitioner** и **Combiner**.

EN: *Users can change the behaviour of the framework by overwriting certain components, such as: Partitioner, Combiner*

**Partitioner** (распределяет ключи по разделам):
- управляет тем, как пространство ключей делится на разделы (partitions), т.е. как ключи распределяются между **задачами Reduce**: `Partition(key, number of partitions) → partition for key`;
  - EN: *Controls how key space is distributed into different partitions. Controls how keys are distributed between Reduce tasks*
- по умолчанию — простая хеш-функция: `Partition(Key, 100) = hashFun(Key) mod 100`;
- можно переопределить, чтобы заставить определённые ключи попасть в один раздел.
  - EN: *Can overwrite partitioner function to force specific keys to be located in the same partition*

**Внутреннее устройство (Hadoop, на каждом узле)**: файлы из локального HDFS → **InputFormat** → **части** (Splits) → **RecordReaders** → входные пары (k,v) → **map** → промежуточные пары (k,v) → **Partitioner** → **перемешивание** (shuffling, обмен промежуточными парами между всеми узлами) → **сортировка** (sort) → **reduce** → итоговые пары (k,v) → **OutputFormat** → запись обратно в локальный HDFS.

**Combiner** (предварительная свёртка на стороне map):
- Map часто порождает слишком много пар (в WordCount — пару на каждое слово; на больших наборах данных — триллионы пар).
- Combiner — это **мини-reducer**, выполняется **в памяти сразу после map** на стороне mapper: `combine (k', [v']) → (k'', v'')*`.
  - EN: *Combine can be used as a mini-reducer stage that runs in memory after the map phase*
- Это оптимизация для **уменьшения сетевого трафика** (reduce network traffic).
  - EN: *Used as an optimization to reduce network traffic*
- Часто функцию Reduce можно использовать как Combiner — **но не всегда!** **[доп.]** Почему: Combiner может вызываться 0, 1 или много раз на частичных данных, поэтому функция должна быть **ассоциативной и коммутативной**, а её типы входа и выхода — совпадать с входом reducer. Сумма, количество, максимум — подходят; **среднее (average) — нет**: среднее средних ≠ общее среднее (нужно передавать пары (сумма, количество)).
  - EN: *Often the Reduce function can be used directly as a combiner. But not always!*
- WordCount с Combiner: после map — `(a,2) (b,1) (c,2) (b,1) (b,1) (c,1) (a,2) (c,1)` → перемешивание → `(a,[2,2]) (b,[1,1,1]) (c,[2,1,1])` → reduce → `(a,4) (b,3) (c,4)`; по сети передаётся 8 пар вместо 11.

## 15. Ещё две важные детали
- **Барьер между map и reduce**: задачи reduce ждут завершения всех задач map, но могут начать **копировать промежуточные данные раньше**.
  - EN: *Barrier between map and reduce phases. Reduce tasks wait until map tasks are finished. But can begin copying intermediate data earlier*
- Данные **локально упорядочены по ключам** перед reduce, но **порядка между разными reducer нет** (если не использовать собственный Partitioner); **по значениям данные никогда не сортируются**.
  - EN: *Data is locally ordered by keys before reduce operation is performed. But no enforced ordering across reducers, unless using a specially designed partitioner! Data is never ordered by values*

## 16. Модель обработки Hadoop (Hadoop processing model)
(по Dean and Ghemawat, OSDI 2004)
1. Программа пользователя **отправляет** (submit) задание (job) главному узлу (Master).
2. Главный узел **планирует map** и **планирует reduce** — назначает обработчики (workers).
3. Обработчики map **читают** свои части (split 0…4) входных файлов.
4. Обработчики map делают **локальную запись** промежуточных файлов (**на локальный диск**).
5. Обработчики reduce делают **удалённое чтение** (remote read) промежуточных файлов.
6. Обработчики reduce **записывают результат** (output file 0, 1, …).
- Фазы: входные файлы → фаза Map → промежуточные файлы (на локальном диске) → фаза Reduce → выходные файлы.
  - EN: *Input files, Map phase, Intermediate files (on local disk), Reduce phase, Output files*

## 17. От MapReduce к MPI
- **Map** — локальное вычисление на «локальных» данных.
- **Ключ в Map** (map key) определяет, какой «процесс» получит выход map — аналог идентификатора процесса (process ID), но фактически это **идентификатор раздела** (partition ID).
  - EN: *Map key: define which "process" receives map output. Similar to defining Process ID, but we are rather dealing with Partition ID*
- **Перемешивание** (shuffle) между Map и Reduce — рассылка (scatter) данных, аналог операции **all-to-all scatter/gather** (обмен «все со всеми»).
  - EN: *Shuffle between Map & Reduce: Scatter data. Similar to all-to-all scatter/gather operation*
- **Reduce** — пользовательская агрегирующая функция над разделом.

## 18. Архитектура Hadoop MapReduce v1 (Hadoop MapReduce v1 architecture)
- **Главный узел** (master node): **jobtracker** (узел отправки заданий; принимает задание MapReduce от клиента) и **служба namenode** (namenode daemon).
- **Подчинённые узлы** (slave nodes): **tasktracker** (запускает экземпляры задач) + **служба datanode** (datanode daemon) поверх файловой системы Linux.
- Вычисления и хранение на одних и тех же узлах ⇒ локальность данных (data locality).
- **[доп.]** Недостаток v1: jobtracker совмещает управление ресурсами и жизненным циклом всех заданий ⇒ узкое место по масштабируемости, и поддерживается только MapReduce.

## 19. YARN (MapReduce следующего поколения, MapReduce NextGen, MRv2)
- Введён в **hadoop-0.23**. Две главные функции JobTracker разделены на отдельные компоненты: **управление ресурсами** (resource management) и **управление жизненным циклом заданий** (job life-cycle management).
  - EN: *Divides two major functions of the JobTracker into separate components: resource management, job life-cycle management*
- Приложение (application) — это либо одно классическое задание MapReduce, либо **DAG** (ориентированный ациклический граф) таких заданий.
  - EN: *An application is either a single job in the sense of classic MapReduce jobs or a Directed Acyclic Graph (DAG) of such jobs*
- Компоненты:
  - **ResourceManager** (менеджер ресурсов) — распределяет ресурсы между всеми приложениями; состоит из двух компонентов: **Scheduler** и **ApplicationsManager**.
    - EN: *ResourceManager: Arbitrates resources among all the applications in the system. Has two main components: Scheduler and ApplicationsManager*
  - **NodeManager** (менеджер узла) — подчинённый процесс на каждой машине; запускает контейнеры (containers) приложений и следит за их потреблением ресурсов.
    - EN: *NodeManager: Per-machine slave. Responsible for launching the applications' containers, monitoring their resource usage*
  - **ApplicationMaster** (свой у каждого приложения) — запрашивает подходящие контейнеры у Scheduler, отслеживает их состояние и ход выполнения.
    - EN: *ApplicationMaster: Negotiate appropriate resource containers from the Scheduler, tracking their status and monitoring for progress*
  - **Container** (контейнер) — единица выделения ресурсов (память, процессор, диск, сеть и т.п.) для выполнения конкретной задачи приложения.
    - EN: *Container: Unit of allocation incorporating resource elements such as memory, cpu, disk, network etc. To execute a specific task of the application*
- Параллельные каркасы на YARN: **MPICH-yarn** (MPI в кластере Hadoop), **MPI-YARN** (простой запуск MPI на YARN), **NEWT** (отказоустойчивый каркас **BSP** для итеративных алгоритмов).

## 20. Преимущества и проблемы Hadoop MapReduce
**Преимущества** (advantages):
- простая, но мощная модель программирования;
  - EN: *Simple, but powerful programming model*
- масштабируется на петабайты: Google — сортировка 1 PB (10 трлн 100-байтовых записей) за 6 ч 2 мин на 4000 компьютерах; Yahoo! — 16.25 ч на 3800 компьютерах;
  - EN: *Scales to handle petabyte+ workloads*
- производительность растёт постепенно при добавлении узлов;
  - EN: *Incremental performance improvement with more nodes*
- прозрачно обрабатывает отказы, но с потерей производительности.
  - EN: *Seamlessly handles failures, but with performance penalties*

**Проблемы** (issues):
- **Не подходит для итеративных приложений с большой нагрузкой на процессор** (iterative CPU-intensive): данные должны храниться на диске, нет способа кэшировать данные между последовательными заданиями MapReduce ⇒ плохо для итеративных алгоритмов, обработки графов, машинного обучения.
  - EN: *Not suitable for Iterative CPU-intensive applications! Data must be stored on Disk. No way to cache data between recursive MapReduce jobs*
- Часто не используется напрямую: низкоуровневый код на Java писать долго; для оптимизации нужен большой опыт; прототипирование медленное, много собственного кода; сложно управлять цепочками заданий.
  - EN: *MapReduce is often not used directly, because: writing low level Java MapReduce code is slow, need a lot of expertise to optimize, prototyping is slow, hard to manage more complex MapReduce job chains*
- Надстройки: **Apache Hive, Pig, Spark**.
