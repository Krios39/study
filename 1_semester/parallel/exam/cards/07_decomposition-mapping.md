# Карточки — Лекция 07: Decomposition, tasks, and dependency graphs; Decomposition techniques; Mapping techniques for load balancing

<details>
<summary><b>Q:</b> Дайте определения decomposition и task. / *Define decomposition and task.*</summary>

- **Decomposition** — разбиение вычисления на более мелкие части, некоторые или все из которых могут выполняться параллельно.
- **Task** — определённая программистом единица вычисления, полученная decomposition. Tasks могут быть разного размера.

**EN:** The process of dividing a computation into smaller parts, some or all of which may potentially be executed in parallel, is called decomposition. Tasks are programmer-defined units of computation into which the main computation is subdivided by means of decomposition, and they may not all be of the same size.

</details>

<details>
<summary><b>Q:</b> Как декомпозировать dense matrix-vector multiplication $y = Ab$ на tasks? / *How do you decompose dense matrix-vector multiplication $y = Ab$ into tasks?*</summary>

На $n$ tasks (n — число строк): task $i$ вычисляет $y[i]$ = строка $i$ матрицы $A$ × $b$. Tasks независимы. Coarse-grained вариант — блоки строк (например, 4 tasks).

**EN:** Decomposition of dense matrix-vector multiplication into n tasks, where n is the number of rows in the matrix: task i computes y[i] from row i of A and b. The tasks are independent; a coarse-grained variant uses blocks of rows, e.g. 4 tasks.

</details>

<details>
<summary><b>Q:</b> Что такое task dependency graph? / *What is a task dependency graph?*</summary>

**DAG**: узлы — tasks, направленные рёбра — зависимости (task ждёт данные другой task). Может быть несвязным.

**EN:** A task-dependency graph is a Directed Acyclic Graph (DAG) in which the nodes represent tasks and the directed edges indicate the dependencies amongst them. Some tasks may use data produced by other tasks and thus need to wait for them; task-dependency graphs can be disconnected.

</details>

<details>
<summary><b>Q:</b> Постройте task dependency graph для запроса MODEL="Civic" AND YEAR="2001" AND (COLOR="Green" OR COLOR="White"). / *Build the task dependency graph for the query MODEL="Civic" AND YEAR="2001" AND (COLOR="Green" OR COLOR="White").*</summary>

Листья: Civic, 2001, White, Green (выборки из таблицы). Уровень 2: (Civic AND 2001), (White OR Green). Корень: их пересечение. Альтернатива: (White OR Green) → AND 2001 → AND Civic — более длинная цепочка, меньше параллелизма.

**EN:** The leaves are the tables Civic, 2001, White and Green; the next level computes Civic AND 2001 and White OR Green, and the root intersects them. An alternate data-dependency graph for the query processing operation chains (White OR Green), then 2001, then Civic, which is longer and exposes less parallelism.

</details>

<details>
<summary><b>Q:</b> Fine-grained vs coarse-grained decomposition?</summary>

Granularity определяется числом и размером tasks. Fine-grained — много маленьких tasks (больше потенциального параллелизма, но больше overhead на scheduling/communication). Coarse-grained — мало больших tasks.

**EN:** The number and size of tasks into which a problem is decomposed determines the granularity of the decomposition. A decomposition into a large number of small tasks is called fine-grained and a decomposition into a small number of large tasks is called coarse-grained; finer tasks may expose more parallelism, but also increase scheduling and communication overhead.

</details>

<details>
<summary><b>Q:</b> Что такое maximum degree of concurrency? Равно ли оно числу листьев DAG? / *What is the maximum degree of concurrency? Is it equal to the number of leaves of the DAG?*</summary>

Наибольшее число tasks, готовых к выполнению **одновременно** (самый широкий одновременно готовый фронт). Ограничено зависимостями и ресурсами. Число листьев — **не** общая формула.

**EN:** Maximum concurrency is the largest number of tasks that can be ready at the same time. It is limited by dependencies and resources, not simply by the total number of tasks; for a general DAG, think of the widest simultaneously-ready frontier, the number of leaves is not a general formula.

</details>

<details>
<summary><b>Q:</b> Что такое critical path и span $T_\infty$? / *What are the critical path and the span $T_\infty$?*</summary>

Critical path — самый длинный **взвешенный** путь от входной task до выходной. Его вес — span $T_\infty$: время выполнения даже на бесконечном числе процессоров.

**EN:** The critical path is the longest weighted path from an entry task to an exit task. Its total weight is the span T: the execution time even with arbitrarily many processors.

</details>

<details>
<summary><b>Q:</b> Как вычисляется average degree of concurrency? / *How is the average degree of concurrency computed?*</summary>

$W / T_\infty$ — суммарная работа (сумма весов всех tasks), делённая на длину critical path. Это свойство алгоритма; реальный speedup зависит ещё от mapping и overhead.

**EN:** Let W be total work and T the critical-path length (span); average available parallelism = W / T. This is an algorithm property; actual speedup also depends on mapping and overhead.

</details>

<details>
<summary><b>Q:</b> Tasks 1–4 весом 10; task 5 (6) зависит от 1,2; task 6 (9) — от 3,4; task 7 (8) — от 5,6. Найдите critical path и average degree of concurrency. / *Tasks 1–4 have weight 10; task 5 (6) depends on 1,2; task 6 (9) on 3,4; task 7 (8) on 5,6. Find the critical path and the average degree of concurrency.*</summary>

$W = 40 + 6 + 9 + 8 = 63$. Critical path: $10 + 9 + 8 = 27$. Average concurrency $= 63/27 \approx$ **2.33**. Max concurrency = 4.

**EN:** Total work W = 63 and the critical path is 10 + 9 + 8 = 27, so the average degree of concurrency = 63/27 = 2.33. The maximum concurrency is 4.

</details>

<details>
<summary><b>Q:</b> Tasks 1–4 весом 10; task 5 (6) от 1,2; task 6 (11) от 3 и 5; task 7 (7) от 4 и 6. Critical path и average concurrency? / *Tasks 1–4 have weight 10; task 5 (6) depends on 1,2; task 6 (11) on 3 and 5; task 7 (7) on 4 and 6. Critical path and average concurrency?*</summary>

$W = 40 + 6 + 11 + 7 = 64$. Critical path: $10 + 6 + 11 + 7 = 34$. Average $= 64/34 \approx$ **1.88**.

**EN:** Total work W = 64 and the critical path is 10 + 6 + 11 + 7 = 34, so the average degree of concurrency = 64/34 = 1.88. Two decompositions with the same number of tasks can expose very different parallelism.

</details>

<details>
<summary><b>Q:</b> Что такое task-interaction graph и чем он отличается от task dependency graph? / *What is a task-interaction graph and how does it differ from a task dependency graph?*</summary>

Узлы — tasks, рёбра соединяют **взаимодействующие** (обменивающиеся данными) tasks. Dependency graph — ориентированный ациклический граф порядка выполнения; interaction graph описывает коммуникацию (обычно неориентированный, может иметь циклы). Interaction ограничивает speedup наряду с granularity и concurrency.

**EN:** The nodes in a task-interaction graph represent tasks and the edges connect tasks that interact with each other. Other than limited granularity and degree of concurrency, the interaction among tasks running on different physical processors limits speedup; unlike the dependency DAG, this graph describes communication and can be undirected with cycles.

</details>

<details>
<summary><b>Q:</b> Как выглядит task-interaction graph для sparse matrix-vector multiplication? / *What does the task-interaction graph for sparse matrix-vector multiplication look like?*</summary>

Task $i$ владеет строкой $A[i,*]$ и $x[i]$, вычисляет $y[i]$. Ребро $i$–$j$, если $A[i,j] \ne 0$: task $i$ нужен $x[j]$ от task $j$.

**EN:** In addition to computing output element y[i], Task i owns matrix row A[i,*] and input element x[i]. There is an edge i–j if A[i,j] is nonzero, because task i needs x[j] from task j.

</details>

<details>
<summary><b>Q:</b> Что такое mapping и как он соотносится с decomposition? / *What is mapping and how does it relate to decomposition?*</summary>

Mapping — назначение tasks процессам. Decomposition определяет **degree of concurrency**, а mapping — **сколько её реально используется** и насколько эффективно.

**EN:** The mechanism by which tasks are assigned to processes for execution is called mapping. Even though the degree of concurrency is determined by the decomposition, it is the mapping that determines how much of that concurrency is actually utilized, and how efficiently.

</details>

<details>
<summary><b>Q:</b> Process vs processor?</summary>

Process — логический вычислительный агент, выполняющий tasks (использует код и данные task, может коммуницировать). Processor — аппаратный блок, физически выполняющий вычисления.

**EN:** In the context of parallel algorithm design, processes are logical computing agents that perform tasks. Processors are the hardware units that physically perform computations.

</details>

<details>
<summary><b>Q:</b> Назовите основные decomposition techniques. / *Name the main decomposition techniques.*</summary>

Recursive, data, exploratory, speculative (+ hybrid — комбинация).

**EN:** Recursive decomposition, data-decomposition, exploratory decomposition and speculative decomposition, plus hybrid decomposition as a combination. One or a combination of these techniques can be used to obtain effective decompositions for a large variety of problems.

</details>

<details>
<summary><b>Q:</b> Что такое recursive decomposition? Примеры. / *What is recursive decomposition? Examples.*</summary>

Для divide-and-conquer задач: делим на независимые подзадачи, рекурсивно делим их, затем объединяем. Примеры: quicksort, поиск минимума деревом попарных min, рекурсивное блочное умножение матриц (8 произведений параллельно, затем 4 суммы).

**EN:** Recursive decomposition is a method for inducing concurrency in problems that can be solved using the divide-and-conquer strategy: the problem is divided into independent sub-problems, each solved by recursively applying a similar division, followed by a combination of their results. Examples are quicksort, finding the minimum, and matrix multiplication.

</details>

<details>
<summary><b>Q:</b> Постройте recursive decomposition для минимума {4, 9, 1, 7, 8, 11, 2, 12}. / *Build a recursive decomposition for the minimum of {4, 9, 1, 7, 8, 11, 2, 12}.*</summary>

Уровень 1: min(4,9)=4, min(1,7)=1, min(8,11)=8, min(2,12)=2. Уровень 2: min(4,1)=1, min(8,2)=2. Корень: min(1,2)=1. 7 tasks, глубина 3.

**EN:** Each node in the tree represents the task of finding the minimum of a pair of numbers: min(4,9)=4, min(1,7)=1, min(8,11)=8, min(2,12)=2, then min(4,1)=1 and min(8,2)=2, and the root min(1,2)=1. That gives 7 tasks with depth 3.

</details>

<details>
<summary><b>Q:</b> Опишите data decomposition и варианты разбиения данных. / *Describe data decomposition and the ways to partition the data.*</summary>

Два шага: (1) разбить данные; (2) разбиение данных индуцирует разбиение вычислений на tasks. Варианты: partitioning output, input, both input and output, intermediate data.

**EN:** Data decomposition is a powerful and commonly used method for deriving concurrency in algorithms that operate on large data structures, done in two steps: the data is partitioned, and data partitioning is used to induce a partitioning of the computations into tasks. The data can be partitioned as output data, input data, both input and output data, or intermediate data.

</details>

<details>
<summary><b>Q:</b> Output data partitioning для matrix multiplication 2×2 блоками: какие tasks? / *Output data partitioning of matrix multiplication with 2×2 blocks: what are the tasks?*</summary>

4 tasks:
$C_{1,1} = A_{1,1}B_{1,1} + A_{1,2}B_{2,1}$; $C_{1,2} = A_{1,1}B_{1,2} + A_{1,2}B_{2,2}$; $C_{2,1} = A_{2,1}B_{1,1} + A_{2,2}B_{2,1}$; $C_{2,2} = A_{2,1}B_{1,2} + A_{2,2}B_{2,2}$.

**EN:** Partitioning of input and output matrices into 2 x 2 submatrices gives a decomposition of matrix multiplication into four tasks, one per output block, e.g. C11 = A11 B11 + A12 B21.

</details>

<details>
<summary><b>Q:</b> Тождественна ли data decomposition decomposition вычисления на tasks? / *Is data decomposition the same as the decomposition of the computation into tasks?*</summary>

Нет. При одной и той же data decomposition (2×2 блоки) можно получить разные разбиения на 8 tasks (Decomposition I и II отличаются порядком слагаемых и, значит, использованием данных).

**EN:** No, data-decomposition is distinct from the decomposition of the computation into tasks. The slides show two examples of decomposition of matrix multiplication into eight tasks with the same data-decomposition.

</details>

<details>
<summary><b>Q:</b> Item-set frequencies: чем отличаются input и output partitioning? / *Item-set frequencies: how do input and output partitioning differ?*</summary>

- Output: каждая task считает частоты своего подмножества itemsets по **всей** базе транзакций — результаты независимы.
- Input: каждая task обрабатывает **свою часть транзакций** для всех itemsets; частичные счётчики потом нужно **сложить** (дополнительный шаг reduction).
- Both: комбинация (например, 4 tasks = 2 части транзакций × 2 части itemsets).

**EN:** When partitioning output data, each task computes the frequencies of its own subset of itemsets over the whole transaction database. When partitioning input data, the transactions are partitioned among the tasks and the partial counts must then be summed; partitioning both input and output data combines the two, e.g. 4 tasks.

</details>

<details>
<summary><b>Q:</b> Зачем partitioning intermediate data? Пример. / *Why partition intermediate data? Example.*</summary>

Может дать **больше concurrency**, чем input/output partitioning. Matmul: 3D промежуточная $D_{k,i,j} = A_{i,k}B_{k,j}$ — Stage I: 8 независимых tasks; Stage II: 4 tasks $C_{i,j} = D_{1,i,j} + D_{2,i,j}$. Итого 12 tasks, max concurrency 8 вместо 4.

**EN:** Partitioning intermediate data can sometimes lead to higher concurrency than partitioning input or output data. Example: multiplication of matrices A and B with partitioning of the three-dimensional intermediate matrix D gives 8 tasks in stage I and 4 in stage II, 12 tasks in total.

</details>

<details>
<summary><b>Q:</b> Что такое exploratory decomposition и чем она отличается от data decomposition? / *What is exploratory decomposition and how does it differ from data decomposition?*</summary>

Разбиение **пространства поиска** на части и параллельный поиск (пример: 15-puzzle). В отличие от data decomposition, незавершённые tasks **прерываются**, как только найдено решение; работа параллельной версии может быть **меньше или больше**, чем serial.

**EN:** We partition the search space into smaller parts, and search each one of these parts concurrently, until the desired solutions are found, e.g. the 15-puzzle. The tasks induced by data-decomposition are performed in their entirety, but in exploratory decomposition unfinished tasks can be terminated as soon as an overall solution is found, so the parallel work can be either smaller or greater than that of the serial algorithm.

</details>

<details>
<summary><b>Q:</b> Что такое speculative decomposition? Примеры. / *What is speculative decomposition? Examples.*</summary>

Параллельно вычисляются несколько возможных ветвей **до того, как известно условие**; затем один результат сохраняется, остальное отбрасывается. Обмен лишней работы/энергии на меньшую latency. Примеры: branch prediction, speculative execution, hedged requests.

**EN:** Speculative decomposition evaluates several possible branches before the deciding condition is known; when the condition resolves, one result is kept and the other work is discarded. It trades extra work and energy for lower latency, e.g. branch prediction, speculative execution, and hedged requests when spare resources are available.

</details>

<details>
<summary><b>Q:</b> Приведите пример hybrid decomposition. / *Give an example of hybrid decomposition.*</summary>

Minimum массива из 16 элементов на 4 tasks: data decomposition на 4 блока (локальные min), затем recursive decomposition — дерево min над 4 результатами.

**EN:** Hybrid decomposition for finding the minimum of an array of size 16 using four tasks: data decomposition into 4 blocks with local minima, then a recursive decomposition tree over the 4 results.

</details>

<details>
<summary><b>Q:</b> Назовите характеристики tasks, влияющие на mapping. / *Name the task characteristics that affect mapping.*</summary>

1. Task generation (static / dynamic)
2. Task sizes (uniform / non-uniform)
3. Knowledge of task sizes (известны заранее или нет)
4. Size of data associated with tasks

**EN:** Properties of tasks that affect the choice of a good mapping are task generation, task sizes, knowledge of task sizes, and size of data associated with tasks.

</details>

<details>
<summary><b>Q:</b> Static vs dynamic task generation, примеры. / *Static vs dynamic task generation, examples.*</summary>

- Static: все tasks известны до старта (matrix multiplication; минимум списка рекурсивно).
- Dynamic: известны лишь правила порождения (quicksort — подзадачи зависят от pivot). Exploratory (15-puzzle) может быть и тем, и другим.

**EN:** Static task generation: all the tasks are known before the algorithm starts execution, e.g. matrix multiplication or the minimum of a list. In dynamic task generation the actual tasks and the task-dependency graph are not explicitly known, although the high level rules governing task generation are known, e.g. quicksort; the 15-puzzle can be generated either statically or dynamically.

</details>

<details>
<summary><b>Q:</b> Приведите примеры uniform/non-uniform tasks и известных/неизвестных размеров. / *Give examples of uniform/non-uniform tasks and of known/unknown task sizes.*</summary>

Uniform и известные заранее — tasks в matmul decompositions. Non-uniform — quicksort. Неизвестные — 15-puzzle (неизвестно, сколько ходов до решения).

**EN:** The size of a task is the relative amount of time required to complete it: the decompositions for matrix multiplication are uniform and their computation time is known before the program starts, while the tasks in quicksort are non-uniform. The size of a typical task in the 15-puzzle problem is unknown, because we don't know how many moves lead to the solution.

</details>

<details>
<summary><b>Q:</b> Назовите четыре измерения характеристик task interactions. / *Name the four dimensions of task-interaction characteristics.*</summary>

Static vs dynamic; regular vs irregular; read-only vs read-write; one-way vs two-way.

**EN:** The types of inter-task interactions can be described along different dimensions: Static versus Dynamic, Regular versus Irregular, Read-only versus Read-Write, and One-way versus Two-way.

</details>

<details>
<summary><b>Q:</b> Какие две конкурирующие стоимости минимизирует хороший mapping? / *Which two competing costs does a good mapping minimize?*</summary>

1. Время communication и synchronization.
2. Idle time из-за load imbalance.
Компромисс: держать взаимодействующие tasks рядом, не перегружая отдельные процессы.

**EN:** A good mapping minimizes two competing costs: communication and synchronization time, and idle time caused by load imbalance. The best mapping is therefore a trade-off: keep interacting tasks close without overloading a few processes.

</details>

<details>
<summary><b>Q:</b> 12 единичных tasks, 4 процесса, синхронизация после tasks 1–8. Сравните mapping {1,5,9},{2,6,10},{3,7,11},{4,8,12} и {1,2,3},{4,5,6},{7,8,9},{10,11,12}. / *12 unit tasks, 4 processes, synchronization after tasks 1–8. Compare mapping {1,5,9},{2,6,10},{3,7,11},{4,8,12} with {1,2,3},{4,5,6},{7,8,9},{10,11,12}.*</summary>

Первый: до sync каждый делает 2 tasks (t=2), после — по 1 ⇒ finish **t=3**. Второй: P1, P2 делают по 3 tasks до sync, P4 простаивает ⇒ sync при t=3, затем P4 делает 10,11,12 ⇒ finish **t=6**. Балансировать нужно в каждой фазе между синхронизациями.

**EN:** In the first mapping each process does 2 tasks before the synchronization and one after, so it finishes at t=3. In the second, P4 is idle until the synchronization at t=3 and then does tasks 10–12, finishing at t=6, so the load must be balanced in every phase between synchronizations. **[доп.]**

</details>

<details>
<summary><b>Q:</b> Static vs dynamic mapping: определения и когда что выбирать. / *Static vs dynamic mapping: definitions and when to choose which.*</summary>

- Static — до выполнения; проще; подходит, когда размеры tasks известны или данных у tasks много (перемещать дорого).
- Dynamic — во время выполнения; обязателен при dynamic task generation; лучше при неизвестных размерах tasks; сложнее, особенно в message passing.

**EN:** Static mapping techniques distribute the tasks among processes prior to the execution of the algorithm and are in general easier to design and program; dynamic mapping techniques distribute the work during execution, and if tasks are generated dynamically they must be mapped dynamically too. If task sizes are unknown, dynamic mappings are usually more effective, but if the amount of data associated with tasks is large relative to the computation, the data movement may render a static mapping more suitable.

</details>

<details>
<summary><b>Q:</b> Перечислите schemes for static mapping. / *List the schemes for static mapping.*</summary>

- Based on data partitioning: array distributions (block, cyclic/block-cyclic, randomized block) и graph partitioning.
- Based on task partitioning: hierarchical mappings.

**EN:** Mappings based on data partitioning: array distribution schemes (block, cyclic and block-cyclic, randomized block distributions) and graph partitioning. Mappings based on task partitioning: hierarchical mappings.

</details>

<details>
<summary><b>Q:</b> Когда подходит block distribution? / *When is block distribution suitable?*</summary>

Когда есть **locality of interaction** — вычисление элемента требует соседних элементов. Каждый процесс получает непрерывный однородный блок (1D row/column-wise или 2D grid).

**EN:** Block distributions assign uniform contiguous portions of the array to different processes. They are particularly suitable when there is a locality of interaction, i.e., computation of an element of an array requires other nearby elements in the array.

</details>

<details>
<summary><b>Q:</b> Почему для matmul 2D block partitioning C лучше 1D? / *Why is 2D block partitioning of C better than 1D for matrix multiplication?*</summary>

При 1D (полосы строк C) процессу нужны полоса $A$ и **вся** $B$. При 2D (блок C) — только полоса строк $A$ и полоса столбцов $B$ ⇒ меньше разделяемых данных/коммуникации.

**EN:** The slides show the data sharing needed for matrix multiplication with one-dimensional and two-dimensional partitioning of the output matrix. With 1D partitioning a process needs a strip of A and all of B, with 2D only a strip of rows of A and a strip of columns of B, so less data is shared.

</details>

<details>
<summary><b>Q:</b> Зачем block-cyclic distribution? / *Why use block-cyclic distribution?*</summary>

Для устранения load imbalance и idling, когда работа неравномерна по массиву: блоков больше, чем процессов, раздаются по кругу (P0,P1,P2,P3,P0,…), так что каждый процесс получает куски из всех частей массива.

**EN:** The block-cyclic distribution is a variation of the block distribution scheme that can be used to alleviate the load-imbalance and idling problems. The array is split into more blocks than processes and the blocks are dealt out cyclically, so each process gets pieces from all parts of the array.

</details>

<details>
<summary><b>Q:</b> Когда нужна randomized block distribution? Приведите пример 1D. / *When is randomized block distribution needed? Give a 1D example.*</summary>

Когда даже block-cyclic даёт дисбаланс (например, ненулевые блоки сосредоточены у диагонали). Блоки назначаются по случайной перестановке: 12 блоков, random = [8,2,6,0,3,7,11,1,9,5,4,10] ⇒ P0{8,2,6}, P1{0,3,7}, P2{11,1,9}, P3{5,4,10}.

**EN:** Using the block-cyclic distribution to distribute some computations, e.g. a matrix whose nonzero blocks are near the diagonal, will still lead to load imbalances, so blocks are assigned by a random permutation. A one-dimensional randomized block mapping of 12 blocks onto four processes with random(V) = [8,2,6,0,3,7,11,1,9,5,4,10] gives P0 {8,2,6}, P1 {0,3,7}, P2 {11,1,9}, P3 {5,4,10}.

</details>

<details>
<summary><b>Q:</b> Что такое graph partitioning mapping и почему он лучше случайного распределения mesh? / *What is graph-partitioning mapping and why is it better than a random distribution of the mesh?*</summary>

Для нерегулярных sparse mesh (например, Lake Superior): граф разбивается на части с **равным числом элементов** и **минимумом рёбер между частями**. Случайное распределение заставляет каждый процесс получать много данных других процессов — огромная коммуникация.

**EN:** Many algorithms operate on sparse data structures where the pattern of interaction among data elements is data dependent and highly irregular, e.g. a mesh used to model Lake Superior. With a random distribution each process will need to access a large set of points belonging to other processes, while a graph-partitioning algorithm gives parts with equal numbers of elements and few edges between parts.

</details>

<details>
<summary><b>Q:</b> Что такое hierarchical mapping? Пример. / *What is hierarchical mapping? Example.*</summary>

Одна decomposition отображается на несколько уровней hardware: MPI между узлами, OpenMP/tasks внутри узла, OpenCL/CUDA/HIP на GPU (hybrid CPU–GPU application).

**EN:** One decomposition, mapped across several hardware levels: MPI across nodes, OpenMP/tasks within a node, and OpenCL/CUDA/HIP on the GPU. The example is a hybrid CPU-GPU application.

</details>
