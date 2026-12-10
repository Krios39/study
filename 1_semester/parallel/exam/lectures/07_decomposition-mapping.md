# Лекция 07: Декомпозиция, задачи и графы зависимостей (decomposition, tasks, dependency graphs); методы декомпозиции (decomposition techniques); методы отображения для балансировки нагрузки (mapping techniques for load balancing)

Слайды: lecture-slides.pdf, стр. 102–158 (стр. 159 — in-class exercise 8 к гостевой лекции GPGPU, не входит)

## Декомпозиция (decomposition) и задачи (tasks)
- **Декомпозиция** (decomposition) — процесс разбиения вычисления на более мелкие части, некоторые или все из которых могут выполняться параллельно.
  - EN: *The process of dividing a computation into smaller parts, some or all of which may potentially be executed in parallel, is called decomposition.*
- **Задачи** (tasks) — определённые программистом единицы вычисления, на которые основное вычисление разбивается с помощью декомпозиции. Задачи могут быть **разного размера**.
  - EN: *Tasks are programmer-defined units of computation into which the main computation is subdivided by means of decomposition. The tasks may not all be of the same size.*
- Пример: плотное **умножение матрицы на вектор** (dense matrix-vector multiplication) $y = Ab$ разбивается на $n$ задач — задача $i$ вычисляет $y[i]$ (строка $A$ × вектор $b$).

## Граф зависимостей задач (task dependency graph)
- Некоторые задачи используют данные, созданные другими, и должны ждать их завершения.
- **Граф зависимостей задач** (task dependency graph) — **DAG (Directed Acyclic Graph, ориентированный ациклический граф)**: узлы — задачи, направленные рёбра — зависимости. Граф **может быть несвязным** (например, для умножения матрицы на вектор — вообще без рёбер).
  - EN: *A task-dependency graph is a Directed Acyclic Graph (DAG) in which the nodes represent tasks and the directed edges indicate the dependencies amongst them. Task-dependency graphs can be disconnected.*
- **Пример — запрос к базе данных** (database query): `MODEL="Civic" AND YEAR="2001" AND (COLOR="Green" OR COLOR="White")`.
  - Вариант 1: листья Civic, 2001, White, Green → (Civic AND 2001) и (White OR Green) → итог. Результат: ID 6734 (Civic, 2001, White).
  - Вариант 2 (альтернативный): White OR Green → 2001 AND (White OR Green) → Civic AND … — другой граф, более последовательный. Одна задача допускает разные декомпозиции с разной степенью параллелизма.

## Зернистость (granularity), одновременность (concurrency)
- **Зернистость** (granularity) декомпозиции определяется числом и размером задач.
  - EN: *The number and size of tasks into which a problem is decomposed determines the granularity of the decomposition.*
  - **Мелкозернистая** (fine-grained) — много маленьких задач (умножение матрицы на вектор: по одной строке на задачу).
  - **Крупнозернистая** (coarse-grained) — мало больших задач (умножение матрицы на вектор: 4 задачи по блоку строк).
  - EN: *A decomposition into a large number of small tasks is called fine-grained and a decomposition into a small number of large tasks is called coarse-grained.*
- **Максимальная степень одновременности** (maximum degree of concurrency) — наибольшее число задач, которые могут быть готовы **одновременно**. Ограничена зависимостями и ресурсами, а не просто общим числом задач. Для общего DAG — самый широкий одновременно готовый «фронт»; число листьев — **не** общая формула.
  - EN: *Maximum concurrency is the largest number of tasks that can be ready at the same time. It is limited by dependencies and resources, not simply by the total number of tasks.*
- Более мелкие задачи могут открыть больше параллелизма, но увеличивают накладные расходы (overhead) на планирование и обмен данными.
  - EN: *Finer tasks may expose more parallelism, but also increase scheduling and communication overhead.*

## Критический путь (critical path) и средняя степень одновременности (average degree of concurrency)
- **Критический путь** (critical path) — самый длинный **взвешенный** путь от входной задачи до выходной. Его вес — **глубина (span) $T_\infty$**: время выполнения даже на бесконечном числе процессоров.
  - EN: *The critical path is the longest weighted path from an entry task to an exit task. Its total weight is the span T: the execution time even with arbitrarily many processors.*
- **Средняя степень одновременности** (average degree of concurrency, она же средний доступный параллелизм — average available parallelism) $= W / T_\infty$, где $W$ — суммарная работа (сумма весов всех задач).
  - EN: *Let W be total work and T the critical-path length (span). Average available parallelism = W / T.*
- Это свойство алгоритма; реальное ускорение (speedup) зависит также от отображения и накладных расходов.
  - EN: *This is an algorithm property; actual speedup also depends on mapping and overhead.*
- **Пример со слайдов** (веса в узлах):
  - Граф 1: задачи 1–4 по 10; задача 5 = 6 (из 1,2), задача 6 = 9 (из 3,4), задача 7 = 8 (из 5,6). $W = 63$, критический путь $10+9+8 = 27$ ⇒ **2.33**.
  - Граф 2: задачи 1–4 по 10; задача 5 = 6 (из 1,2), задача 6 = 11 (из 3 и 5), задача 7 = 7 (из 4 и 6). $W = 64$, критический путь $10+6+11+7 = 34$ ⇒ **1.88**.
  - Вывод: одинаковое число задач может давать очень разный параллелизм.
    - EN: *Two decompositions with the same number of tasks can expose very different parallelism.*

## Граф взаимодействия задач (task-interaction graph)
- Кроме зернистости и степени одновременности, ускорение (speedup) ограничивает **взаимодействие** (interaction) между задачами на разных процессорах.
  - EN: *Other than limited granularity and degree of concurrency, there is another important practical factor that limits our ability to obtain unbounded speedup: the interaction among tasks running on different physical processors.*
- **Граф взаимодействия задач** (task-interaction graph): узлы — задачи, рёбра соединяют взаимодействующие задачи (обмен данными); в отличие от графа зависимостей может быть неориентированным и содержать циклы.
  - EN: *The nodes in a task-interaction graph represent tasks and the edges connect tasks that interact with each other.*
- Пример: **умножение разреженной матрицы на вектор** (sparse matrix-vector multiplication) — задача $i$ владеет строкой $A[i,*]$ и элементом $x[i]$ (и вычисляет $y[i]$); ребро $i$–$j$ есть, если $A[i,j] \ne 0$ (задаче $i$ нужен $x[j]$).

## Процессы и отображение (processes and mapping)
- **Процесс** (process) — абстрактная сущность, использующая код и данные задачи, чтобы произвести её результат за конечное время после активации; может также синхронизироваться и обмениваться данными с другими процессами.
  - EN: *Process - an abstract entity that uses the code and data corresponding to a task to produce the output of that task within a finite amount of time after the task is activated by the parallel program.*
- **Отображение** (mapping) — механизм назначения задач процессам. Важно для эффективности.
  - EN: *The mechanism by which tasks are assigned to processes for execution is called mapping.*
- **Степень одновременности определяется декомпозицией, а отображение определяет, какая часть этой одновременности реально используется и насколько эффективно.**
  - EN: *Even though the degree of concurrency is determined by the decomposition, it is the mapping that determines how much of that concurrency is actually utilized, and how efficiently.*
- Пример отображения (графы выше на 4 процесса P0–P3): листья по одному на процесс; промежуточные задачи ставятся на процесс, который выполнял одного из «родителей» (минимизация обмена данными).
- **Процессы и процессоры** (processes vs processors): процессы — логические исполнители задач; процессоры — аппаратные блоки, физически выполняющие вычисления. Разделение полезно для гибридного оборудования с несколькими моделями программирования (programming paradigms).
  - EN: *Processes are logical computing agents that perform tasks. Processors are the hardware units that physically perform computations.*

## Методы декомпозиции (decomposition techniques)
Не гарантируют лучший алгоритм, но дают хорошую отправную точку; их можно комбинировать.

EN: *A given decomposition is not always guaranteed to lead to the best parallel algorithm; the techniques often provide a good starting point, and one or a combination of these techniques can be used.*

1. **Рекурсивная декомпозиция** (recursive decomposition)
2. **Декомпозиция по данным** (data decomposition)
3. **Исследовательская декомпозиция** (exploratory decomposition)
4. **Спекулятивная декомпозиция** (speculative decomposition)
(+ **гибридная** (hybrid).)

### 1. Рекурсивная декомпозиция (recursive decomposition)
- Для задач, решаемых методом **«разделяй и властвуй»** (divide-and-conquer): делим на независимые подзадачи, рекурсивно делим их, затем объединяем результаты.
  - EN: *Recursive decomposition is a method for inducing concurrency in problems that can be solved using the divide-and-conquer strategy.*
- **Быстрая сортировка** (quicksort): разделение — выбрать опорный элемент (pivot), разбить на < pivot и ≥ pivot; решение — рекурсивно отсортировать подмассивы; объединение — конкатенация. Граф зависимостей задач — дерево (пример для 12 чисел).
- **Минимум** последовательности {4, 9, 1, 7, 8, 11, 2, 12}: дерево попарных min: min(4,9), min(1,7), min(8,11), min(2,12) → min(4,1), min(8,2) → min(1,2) = 1.
- **Умножение матриц** (matrix multiplication) рекурсивно: $C = AB$ разбивается на блоки 2×2; 8 рекурсивных произведений P0…P7 вычисляются параллельно, затем 4 суммы $C_{pp} = P0+P1$, … тоже параллельно.

### 2. Декомпозиция по данным (data decomposition)
- Мощный и распространённый метод для алгоритмов над **большими структурами данных**. Два шага: (1) разбиение данных; (2) разбиение данных порождает разбиение вычислений на задачи.
  - EN: *Data decomposition is a powerful and commonly used method for deriving concurrency in algorithms that operate on large data structures. 1. The data on which the computations are performed is partitioned. 2. Data partitioning is used to induce a partitioning of the computations into tasks.*
- Варианты: разбиение **выходных** (output), **входных** (input), **и входных, и выходных** (both input and output), **промежуточных** (intermediate) данных.
- **Разбиение выходных данных — умножение матриц**: $A$, $B$, $C$ на блоки 2×2 ⇒ 4 задачи: $C_{1,1} = A_{1,1}B_{1,1} + A_{1,2}B_{2,1}$ и т.д.
- **Декомпозиция данных ≠ декомпозиция вычисления на задачи**: при одной и той же декомпозиции данных можно получить разные разбиения на 8 задач (Decomposition I и II — разный порядок слагаемых).
  - EN: *Data-decomposition is distinct from the decomposition of the computation into tasks.*
- **Частоты наборов элементов (item-set frequencies) в базе транзакций (transaction database)**:
  - разбиение выходных данных — каждая задача считает частоты своей части наборов (itemsets) по всей базе;
  - разбиение входных данных — каждая задача обрабатывает свою часть транзакций по всем наборам; затем частичные счётчики надо **суммировать**;
  - разбиение и входных, и выходных данных — 4 задачи (часть транзакций × часть наборов).
- **Разбиение промежуточных данных** (intermediate data partitioning) может дать **больше одновременности**, чем разбиение входных или выходных. Пример: умножение матриц с трёхмерной промежуточной матрицей $D_{k,i,j} = A_{i,k}B_{k,j}$:
  - EN: *Partitioning intermediate data can sometimes lead to higher concurrency than partitioning input or output data.*
  - Этап I: 8 задач вычисляют $D_{k,i,j}$; этап II: 4 задачи $C_{i,j} = D_{1,i,j} + D_{2,i,j}$.
  - Граф зависимостей задач: 12 задач; пары (1,2)→9, (3,4)→10, (5,6)→11, (7,8)→12.

### 3. Исследовательская декомпозиция (exploratory decomposition)
- Разбиваем **пространство поиска** на части и ищем в них параллельно, пока не найдено решение. Пример: **пятнашки** (15-puzzle; дерево состояний, ветви — разные ходы; каждая ветвь — задача).
  - EN: *We partition the search space into smaller parts, and search each one of these parts concurrently, until the desired solutions are found.*
- Отличие от декомпозиции по данным:
  - при декомпозиции по данным задачи выполняются **полностью**, и каждая делает полезную для решения работу;
  - при исследовательской **незавершённые задачи прерываются**, как только найдено решение;
  - работа параллельной версии может быть **меньше или больше**, чем у последовательной (⇒ возможно сверхлинейное или сублинейное ускорение — superlinear / sublinear speedup).
  - EN: *The tasks induced by data-decomposition are performed in their entirety. But in exploratory decomposition, unfinished tasks can be terminated as soon as an overall solution is found. The work performed by the parallel formulation can be either smaller or greater than that performed by the serial algorithm.*

### 4. Спекулятивная декомпозиция (speculative decomposition)
- Вычисляет **несколько возможных ветвей до того, как известно условие**, выбирающее ветвь. Когда условие становится известно, один результат сохраняется, остальная работа отбрасывается.
  - EN: *Speculative decomposition evaluates several possible branches before the deciding condition is known. When the condition resolves, one result is kept and the other work is discarded.*
- Обменивает **лишнюю работу и энергию на меньшую задержку** (latency). Примеры: предсказание ветвлений (branch prediction), спекулятивное выполнение (speculative execution), дублирующие запросы (hedged requests) — при наличии свободных ресурсов.
  - EN: *It trades extra work and energy for lower latency.*

### Гибридная декомпозиция (hybrid decomposition)
- Комбинация методов. Пример: минимум массива из 16 элементов на 4 задачи — сначала **декомпозиция по данным** (4 блока по 4, локальные минимумы: 2, 4, 6, 1), затем **рекурсивная декомпозиция** (дерево: min(2,4)=2, min(6,1)=1 → 1).

## Характеристики задач (characteristics of tasks)
Влияют на выбор хорошего отображения (mapping):
1. **Порождение задач** (task generation)
   - **Статическое** (static): все задачи известны до начала выполнения. Декомпозиция по данным обычно даёт статическое порождение (умножение матриц); рекурсивная тоже может (минимум списка).
     - EN: *Static task generation: all the tasks are known before the algorithm starts execution.*
   - **Динамическое** (dynamic): конкретные задачи и граф заранее не известны, известны лишь правила их порождения. Рекурсивная декомпозиция может давать динамическое порождение (быстрая сортировка). Исследовательская — статическое или динамическое (пятнашки).
     - EN: *Dynamic task generation: the actual tasks and the task-dependency graph not explicitly known, although the high level rules or guidelines governing task generation are known as a part of the algorithm.*
   - Иллюстрация: средний возраст жителей города (Венеция — фиксированные дома, против плавучей деревни — меняющаяся структура).
2. **Размеры задач** (task sizes) — относительное время выполнения задачи. **Одинаковые** (uniform: декомпозиции умножения матриц) против **разных** (non-uniform: быстрая сортировка). От этого зависит сложность отображения.
   - EN: *The size of a task is the relative amount of time required to complete it. The complexity of mapping schemes often depends on whether the tasks are uniform or non-uniform.*
3. **Знание размеров задач** (knowledge of task sizes) — если размеры известны, их можно использовать при отображении (умножение матриц — известно заранее; пятнашки — неизвестно, сколько ходов до решения).
   - EN: *If the size of all the tasks is known, then this information can often be used in mapping of tasks to processes.*
4. **Объём данных, связанных с задачами** (size of data associated with tasks) — данные задачи должны быть доступны процессу; размер и расположение данных могут определять, какой процесс выполнит задачу без чрезмерных затрат на перемещение данных.
   - EN: *The size and the location of these data may determine the process that can perform the task without incurring excessive data-movement overheads.*

## Характеристики взаимодействия задач (characteristics of task interactions)
- **Статическое или динамическое** (static vs dynamic): шаблон взаимодействия известен заранее или нет
- **Регулярное или нерегулярное** (regular vs irregular): есть ли структура, которую можно использовать
- **Только чтение или чтение-запись** (read-only vs read-write): только читают общие данные или и пишут
- **Одностороннее или двустороннее** (one-way vs two-way): инициирует только одна сторона или обе участвуют

EN: *The types of inter-task interactions can be described along different dimensions: Static versus Dynamic, Regular versus Irregular, Read-only versus Read-Write, One-way versus Two-way.*

## Методы отображения для балансировки нагрузки (mapping techniques for load balancing)
- Хорошее отображение минимизирует две **конкурирующие** стоимости:
  - время обмена данными и синхронизации;
  - время простоя (idle time) из-за дисбаланса нагрузки (load imbalance).
  - EN: *A good mapping minimizes two competing costs: communication and synchronization time, idle time caused by load imbalance.*
- Другие ограничения: разная скорость процессоров (heterogeneous processor speeds), меняющаяся нагрузка системы, объём памяти, топология сети, перегрузка сети (congestion).
- Лучшее отображение — компромисс: **держать взаимодействующие задачи рядом, не перегружая отдельные процессы**.
  - EN: *The best mapping is therefore a trade-off: keep interacting tasks close without overloading a few processes.*
- **Пример (12 задач, 4 процесса, синхронизация после задач 1–8)**:
  - Отображение 1: P1:{1,5,9}, P2:{2,6,10}, P3:{3,7,11}, P4:{4,8,12} ⇒ синхронизация при t=2, завершение **t=3**.
  - Отображение 2: P1:{1,2,3}, P2:{4,5,6}, P3:{7,8,9}, P4:{10,11,12} ⇒ P4 ждёт до синхронизации (t=3), завершение **t=6**. Балансировка нужна **в каждой фазе** между синхронизациями, а не только суммарно.

### Статическое и динамическое отображение (static vs dynamic mapping)
- **Статическое** (static): задачи распределяются **до начала** выполнения. Для статически порождённых задач подходит и статическое, и динамическое отображение. Алгоритмы со статическим отображением проще проектировать и программировать.
  - EN: *Static mapping techniques distribute the tasks among processes prior to the execution of the algorithm. Algorithms that make use of static mapping are in general easier to design and program.*
- **Динамическое** (dynamic): работа распределяется **во время** выполнения. Если задачи порождаются динамически, то и отображение обязано быть динамическим. Сложнее, особенно при передаче сообщений (message passing).
  - EN: *Dynamic mapping techniques distribute the work among processes during the execution of the algorithm. If tasks are generated dynamically, then they must be mapped dynamically too.*
- Если **размеры задач неизвестны** — статическое отображение может дать серьёзный дисбаланс нагрузки ⇒ динамическое обычно эффективнее.
  - EN: *If task sizes are unknown, then a static mapping can potentially lead to serious load-imbalances and dynamic mappings are usually more effective.*
- Если **данных у задач много** относительно вычислений — динамическое отображение потребует перемещать данные, и это может перевесить выгоды ⇒ статическое лучше.
  - EN: *If the amount of data associated with tasks is large relative to the computation, then a dynamic mapping may entail moving this data among processes; the cost of this data movement may outweigh some other advantages of dynamic mapping and may render a static mapping more suitable.*

## Схемы статического отображения (schemes for static mapping)
- **Отображения на основе разбиения данных** (mappings based on data partitioning):
  - схемы распределения массивов (array distribution schemes): **блочное** (block), **циклическое и блочно-циклическое** (cyclic, block-cyclic), **случайное блочное** (randomized block);
  - **разбиение графа** (graph partitioning).
- **Отображения на основе разбиения задач** (mappings based on task partitioning): **иерархические отображения** (hierarchical mappings).

### Блочные распределения (block distributions)
- Простейший способ: каждому процессу — однородный **непрерывный** кусок массива.
- Подходит при **локальности взаимодействия** (locality of interaction): вычисление элемента требует соседних элементов.
  - EN: *Block distributions assign uniform contiguous portions of the array to different processes. They are particularly suitable when there is a locality of interaction, i.e., computation of an element of an array requires other nearby elements in the array.*
- Одномерное: по строкам или по столбцам на 8 процессов. Двумерное: решётка процессов 4×4 или 2×8.
- **Умножение матриц**: при одномерном разбиении C (по строкам) процессу нужна полоса строк $A$ и **вся** $B$; при двумерном разбиении (блок C) — полоса строк $A$ и полоса столбцов $B$ ⇒ двумерному нужно меньше разделяемых данных.

### Блочно-циклические распределения (block-cyclic distributions)
- Вариант блочного распределения для **устранения дисбаланса нагрузки и простоя**: массив делится на блоки, которых больше, чем процессов, блоки раздаются по кругу (одномерно: P0,P1,P2,P3,P0,…; двумерно: повторяется решётка процессов 2×2). Циклическое распределение — частный случай с блоком из 1 элемента.
  - EN: *The block-cyclic distribution is a variation of the block distribution scheme that can be used to alleviate the load-imbalance and idling problems.*
- Полезно, когда объём работы неравномерен по массиву (например, LU-разложение или метод Гаусса — активная часть матрицы сужается).

### Случайные блочные распределения (randomized block distributions)
- Если структура данных такова, что блочно-циклическое распределение всё равно даёт дисбаланс (например, разреженная или ленточная матрица, где ненулевые блоки концентрируются у диагонали), блоки назначают **случайной перестановкой**.
- Одномерный пример: 12 блоков $V = [0..11]$, random(V) = [8, 2, 6, 0, 3, 7, 11, 1, 9, 5, 4, 10] ⇒ P0: {8,2,6}, P1: {0,3,7}, P2: {11,1,9}, P3: {5,4,10}.
- Двумерный: случайная перестановка строк и столбцов блоков, затем блочное распределение на решётку процессов 4×4.

### Разбиение графа (graph partitioning)
- Для **разреженных** структур с зависящим от данных, сильно **нерегулярным** взаимодействием — типично численные физические симуляции: область дискретизирована **сеткой** (mesh) элементов; вычисление в узле требует данных соседей.
  - EN: *There are many algorithms that operate on sparse data structures and for which the pattern of interaction among data elements is data dependent and highly irregular. The physical domain is discretized and represented by a mesh of elements.*
- Пример: сетка озера Верхнее (Lake Superior).
  - **Случайное** распределение элементов по 8 процессам ⇒ каждому процессу нужно много точек других процессов (огромный обмен данными).
  - **Алгоритм разбиения графа** (graph-partitioning algorithm) ⇒ части с **равным числом элементов** (балансировка) и **минимальным числом рёбер между частями** (минимум обмена данными).

### Иерархические отображения (hierarchical mappings, разбиение задач)
- Одна декомпозиция отображается на **несколько уровней оборудования**: **MPI между узлами**, **OpenMP/задачи внутри узла**, **OpenCL/CUDA/HIP на GPU**. Пример: гибридное приложение CPU–GPU.
  - EN: *One decomposition, mapped across several hardware levels: MPI across nodes, OpenMP/tasks within a node, OpenCL/CUDA/HIP on the GPU.*

## Планировщики (schedulers; in-class exercise 7)
- Как делят HPC-систему между пользователями: **планировщики заданий и менеджеры ресурсов** (job schedulers / resource managers) для кластеров (например, Slurm, PBS) — очереди заданий, выделение узлов, приоритеты.
