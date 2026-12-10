# Лекция 02: Параллельные алгоритмы (Parallel Algorithms)

Слайды: session2.pdf; код: нет

## Идея

- Алгоритм (algorithm) — "конечная последовательность строгих инструкций" ⇒ мышление об алгоритмах обычно **последовательное** (sequential).
  - EN: *"an algorithm is a finite sequence of rigorous instructions, typically used to solve a class of specific problems or to perform a computation". Has sequence in it, thinking about algorithms is typically very much sequential.*
- Чтобы использовать параллельные компьютеры, алгоритм должен быть параллельным; иногда это легко, часто — нет. Реализация на конкретном языке — следующий шаг.
  - EN: *In order to make use of parallel computers, algorithms need to be parallel. Sometimes it is easy to use an algorithm in a parallel fashion, often it is not.*
- Различать: **задача** (problem: найти простые числа 2..n) → **алгоритм** (решето Эратосфена, другие) → **реализация** (implementation: последовательная, параллельная...). Реализации отличаются структурами данных и управляющими конструкциями.
  - EN: *I would make a distinction between a problem, and algorithm, and an implementation of it. Distinct by use of data structures, control structures...*

## Пример: решето Эратосфена (Sieve of Eratosthenes)

EN: *Purpose: Find all prime numbers in range from 2 to n. Idea: Starting with the lowest known prime number, cross out all multiples.*

Последовательный псевдокод:
```
A[2..n] = true
for i = 2,3,... not exceeding n:
    if A[i]:
        for j = i², i²+i, i²+2i, ... ≤ n: A[j] = false
return all i with A[i] true
```
- Даже "let A be an array ... initially all set to true" неявно последовательно — это уже про реализацию?
- Реализация на C: malloc, проверка на NULL, цикл инициализации, внешний цикл до sqrt(N), внутренний — помечает кратные.

**Что можно распараллелить:**
- malloc, инициализацию, проверку на NULL — трудно.
- Заполнение списка нулями — можно (вопрос, стоит ли).
- Пометка кратных: "каждое число параллельно" — **проблема**: следующее число для вычёркивания известно только после вычёркивания предыдущим (зависимость).
  - EN: *This is problematic, since we only know a new number to mark after we have done the marking with a number.*
- Альтернатива — **разбить данные на куски** (chunks); вычёркивание кратных одного и того же числа идёт параллельно в каждом куске; нужен обмен данными (communication), чтобы найти следующее число.
  - EN: *Alternatively, we can try to split the data into chunks. The crossing out is done in parallel for each chunk with the same number. There would be some communication needed here to find the next number.*
- Общая стратегия: **один процесс обрабатывает 2..sqrt(N)**, остальные — оставшиеся числа ⇒ меньше обмена данными.
  - EN: *Therefore, a common strategy is to have one process for the numbers from 2 to sqrt(N) and then a number of other processes for the rest. This means communication is reduced.*

**Вариант с общей памятью (shared memory):**
```
Thread 0: if A[i] true → Broadcast i to other threads; cross out multiples
Thread > 0: in its block, cross out all multiples of i
```
- Один массив; поток 0 обрабатывает 2..sqrt(n) и рассылает (broadcast) каждое простое число; в конце в массиве остаются только простые.
  - EN: *In this code, there is a single array for the numbers from 2 to n. One thread (thread 0) does the number 2 to sqrt(n). Each prime number is broadcasted to all other threads.*
- Для части 2..sqrt(n) ускорения (speedup) **нет**; для остального — зависит от числа процессоров ("немного похоже на закон Амдала").
  - EN: *Here, for doing 2 to sqrt(n), there is no speedup. The speedup for the rest depends on the number of processors. This is a bit like in Amdahl's law.*

**Вариант с распределённой памятью (distributed memory):**
- Единой структуры данных нет.
  - EN: *We cannot use a single data structure.*
- **Каждый процесс сам обрабатывает часть 2..sqrt(n)** (массив A) и вычёркивает числа в своём сегменте B = (L, H]; затем отправляет B процессу 0, который объединяет результаты.
  - EN: *A potential method is to have each process to the 2 to sqrt(n) part and then cross out one segment of the remaining numbers. Those part will then be combined to produce the result.*
- Дублирование 2..sqrt(n) кажется неэффективным, но всё идёт параллельно и **экономит обмен данными**.
  - EN: *Doing the 2 to sqrt(n) part several times may sound inefficient, but it is all running parallel and saves on communication.*
- Разбиение sqrt(n)+1..n: равные куски хороши, если процессы одинаковой мощности; можно делить блоками или **чередующимися** кусками (interleaving); нужно обработать случай, когда числа не делятся "ровно".
  - EN: *Equal chunks are a good choice, given all processes have equal computational power. We can divide in blocks or in "interleaving" chunks.*

## Методология Фостера (Foster's Methodology; Ian Foster, 1995)

Четыре шага: **разбиение → обмен данными → укрупнение → отображение** (Partitioning → Communication → Agglomeration → Mapping, PCAM). Полезные шаги, но **не механический рецепт**.

EN: *A general design method for parallel algorithms was suggested by Ian Foster. There are four steps in Foster's Methodology: partitioning, communication, agglomeration, mapping.*

EN: *These are helpful steps, but not a mechanistic recipe.*

### 1. Разбиение (Partitioning)
- **Декомпозиция по данным** (domain decomposition) — разбить **данные** на много мелких одинаковых кусков: найти самый большой или чаще всего используемый объект данных, разбить его и каждому куску сопоставить элементарную задачу (primitive task). Пример: преобразование 3D-объекта по пикселям. Идеально для **параллелизма по данным** (data parallelism).
  - EN: *Domain Decomposition: Decompose the data into many small pieces to which parallel computations may be applied. Identify the largest and most frequently accessed data object, decomposing it into as many small, identical pieces as possible, and assign a primitive task to each piece. This is ideal for data parallelism.*
- **Функциональная декомпозиция** (functional decomposition) — разбить **функции** на отдельные задачи, применяемые к части данных или ко всем данным. Пример: обработка аудио тремя разными операциями на разном оборудовании над одними и теми же данными. Подходит для **функционального параллелизма** (functional parallelism).
  - EN: *Functional Decomposition: Decompose the functions into separate tasks. These can then be applied to either some data or all data in parallel. This is ideal for functional parallelism.*
- Критерии:
  - задач хотя бы **на порядок больше**, чем процессоров (гибкость);
    - EN: *The partition defines at least an order of magnitude more tasks than there are processors in your target computer.*
  - избегать избыточных вычислений и хранения;
    - EN: *Redundant computations and data storage are avoided as much as possible.*
  - элементарные задачи примерно **одного размера** (иначе дисбаланс);
    - EN: *Primitive tasks are roughly the same size.*
  - число задач — **возрастающая функция размера задачи** (рост задачи ⇒ больше подзадач, а не более крупные);
    - EN: *The number of tasks is an increasing function of the problem size.*
  - рассмотреть несколько альтернативных разбиений (и по данным, и функциональные).
    - EN: *You have identified several alternative partitions. Remember to investigate both domain and functional decompositions.*

### 2. Обмен данными (Communication)
- Какой обмен данными нужен? **Локальный** (local, между несколькими задачами) или **глобальный** (global, между всеми)? Есть ли в нём закономерность (pattern), например сетка, где клетка общается с соседями?
  - EN: *Which communication is needed between tasks? Is it local (a few tasks) or global (all tasks)? Is there any pattern in it? E. g. tasks form a grid, and each cell communicates with its neighbours.*
- Критерии: все задачи выполняют примерно одинаковое число операций обмена; каждая общается с **малым числом соседей**; операции обмена могут идти **одновременно** (concurrently); задачи могут вычислять одновременно.
  - EN: *All tasks perform about the same number of communication operations. Each task should communicate only with a small number of neighbors. The communication operations should be able to proceed concurrently. Tasks can perform their computations concurrently.*

### 3. Укрупнение (Agglomeration)
- До этого: много задач и (при распределённой памяти) много обмена данными, без привязки к конкретной системе.
  - EN: *So far, we had many tasks and (in distributed memory) lots of communication. The algorithm was not aimed for a particular system or computer.*
- Объединяем 2 и более задачи в более крупные ⇒ задач меньше, они крупнее, производительность лучше, код проще. Здесь есть **компромисс** (tradeoff).
  - EN: *In the agglomeration phase, two or more tasks are combined into larger tasks. Aimed at reducing the number of tasks, and making them bigger, to improve performance and simplify code. There is a tradeoff here.*
- Критерии: уменьшить обмен данными за счёт **локальности** (locality); дублирование вычислений или данных должно окупаться и не ломать масштабируемость (scalability); задачи с похожей стоимостью вычислений и обмена; число задач всё ещё растёт с размером задачи; достаточно параллелизма (concurrency) для текущих и будущих машин; дальнейшее уменьшение числа задач невозможно без дисбаланса; разумная цена переделки существующего последовательного кода.
  - EN: *Agglomeration should reduce communication costs by increasing locality.*
  - EN: *Agglomeration should produce tasks with similar computation and communication costs. The number of tasks can still scale with problem size. There is sufficient concurrency for current and future target computers.*

### 4. Отображение (Mapping)
- Назначение задач процессорам; может быть не нужно, если делается автоматически.
  - EN: *Mapping: Assigning tasks to processors. May not be necessary if done automatically.*
- Цель — минимизировать время выполнения ⇒ **максимизировать загрузку процессоров**; задачи, которые часто обмениваются данными, размещать так, чтобы обмен между ними был дешёвым; применять алгоритмы балансировки нагрузки (load balancing).
  - EN: *Should minimize execution time, which typically means to maximize processor utilization. If communication has different costs, frequently communicating tasks should have low communication costs. Various load balancing algorithms can be used.*
- Критерии: рассмотрены варианты «одна задача на процессор» (one task per processor) и «несколько задач на процессор» (multiple tasks per processor); рассмотрено **статическое и динамическое** распределение (static, dynamic); при централизованной балансировке нагрузки менеджер не становится узким местом (bottleneck); при динамическом распределении оценены издержки стратегий.
  - EN: *Both static and dynamic allocation of tasks to processors have been considered. If a centralized load-balancing scheme is chosen, you have made sure that the manager will not become a bottleneck.*

## Прочее

- **Тривиально параллельные задачи** (embarrassingly parallel) — легко распараллеливаемые задачи: независимые поиски (биоинформатика, BLAST), фракталы (Mandelbrot — каждый пиксель независим).
  - EN: *Problems which can easily be parallelized are called embarrassingly parallel.*
- Проблемы конкурентных программ: **голодание (starvation), состояния гонки (race conditions), взаимоблокировки (deadlocks)** (подробно — в лекциях по языкам).
  - EN: *There are issues to avoid when writing concurrent programs. These include starvation, race conditions, and deadlocks.*
- Все ли задачи решаются быстрее параллельно? Зависит от определения. Вероятно, все алгоритмы можно распараллелить, но **не все хорошо**. Класс **NC** — задачи, решаемые за **полилогарифмическое время** на параллельном компьютере с **полиномиальным числом процессоров**. Вопрос **P = NC** открыт.
  - EN: *All algorithms are probably parallelizable, but not all are well parallelizable. There is complexity class NC, which are problems decidable in polylogarithmic time on a parallel computer with a polynomial number of processors. The question if P=NC is unsolved.*

## Моделирование параллельных систем: исчисления процессов (process calculi)

- **CCS** (Calculus of Communicating Systems, исчисление взаимодействующих систем), Robin Milner. Конкурент — **CSP** (Hoare). Моделирует компоненты, их наблюдаемое поведение и взаимодействие.
  - EN: *CCS=Calculus of communicating systems. There are competitors, like CSP (Hoare). Models components, their observational behaviour and how they interact. Can model parallel/distributed systems.*
- Пример: спецификация `A := a.b.A` (бесконечно a, затем b). Компоненты `B := a.B`, `C := b.C`; `(B | C)` — a и b **в неопределённом порядке** (не соответствует спецификации).
  - EN: *If we put these in parallel in a system (B | C) we get a and b in no defined order.*
- С обменом сообщениями (без общей памяти): `B' := c.d.b.B'`, `C' := c.a.d.C'`, `A' := (B' | C')\{c,d}` — синхронизация по c, затем a, затем синхронизация по d, затем b. Можно формально доказать `A == A'`. `\{c,d}` — ограничение (restriction), т.е. скрытие каналов.
  - EN: *These components communicate on c, then a is done, then communication on d is done, then b happens and we start from the beginning. We could formally prove that our system implements the specification, i.e. that A==A'.*
- **CSP** (Communicating Sequential Processes) вдохновил язык **Go**; реализации: pyCSP, js-csp, CSP for Java. Именованные каналы: `query!i` (отправка) и `query?i` (приём) по каналу query. Есть операторы параллельной композиции, выбора и ограничения (parallel, choice, restriction). Есть и CCS с передачей значений (value passing).
  - EN: *Communicating Sequential Processes (CSP) have served as inspiration for e. g. GO. In CSP, there are named channels: A = query!i and B = query?i can communicate i over a channel query.*
- Диаграммы (Foster): базовые действия задачи — чтение/запись локальной памяти, отправка сообщения, приём сообщения, создание новых задач (с ожиданием их завершения), завершение. Всё это придумано по случаю (ad hoc), **стандарта нет**.
  - EN: *In addition to reading and writing local memory, a task can send a message, receive a message, create new tasks (suspending until they terminate), and terminate. This is all ad hoc and no standard exists.*

## Итоги (summary)
- Большинство алгоритмов сформулированы последовательно.
  - EN: *Most algorithms are formulated in a sequential fashion.*
- Foster: разбиение, обмен данными, укрупнение, отображение (partitioning, communication, agglomeration, mapping).
- Можно ли с пользой распараллелить все алгоритмы — открытый вопрос.
  - EN: *The question if all algorithms can be parallelized in a useful way is open.*
