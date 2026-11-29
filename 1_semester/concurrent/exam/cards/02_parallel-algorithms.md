# Карточки — Лекция 02: Parallel Algorithms

<details>
<summary><b>Q:</b> Problem vs algorithm vs implementation — в чём разница (на примере простых чисел)? / *Problem vs algorithm vs implementation: what is the difference (prime numbers example)?*</summary>

- Problem: найти все простые от 2 до n.
- Algorithm: Sieve of Eratosthenes (или другие).
- Implementation: serial / parallel — отличаются структурами данных и управляющими конструкциями.

**EN:** The problem is to find all prime numbers from 2 to n, one algorithm for it is the Sieve of Eratosthenes, and there can be several implementations of it, serial or parallel. Implementations are distinct by use of data structures, control structures and so on.

</details>

<details>
<summary><b>Q:</b> Почему нельзя наивно распараллелить решето, вычёркивая кратные каждого числа в отдельном потоке? / *Why can't the sieve be naively parallelized by crossing out the multiples of each number in a separate thread?*</summary>

Следующее число, кратные которого нужно вычёркивать, известно только **после** вычёркивания кратных предыдущего — зависимость между шагами.

**EN:** An initial idea might be to have the marking of each number in parallel, but this is problematic, since we only know a new number to mark after we have done the marking with a number.

</details>

<details>
<summary><b>Q:</b> Какую стратегию распараллеливания решета предлагают для shared memory? / *Which strategy is proposed for the sieve with shared memory?*</summary>

Один массив. Thread 0 обрабатывает 2..sqrt(n) и **broadcast**'ит каждое найденное простое остальным; потоки > 0 вычёркивают кратные в своём блоке. Для части 2..sqrt(n) ускорения нет (как в Amdahl's law).

**EN:** There is a single array for the numbers from 2 to n; one thread (thread 0) does the numbers 2 to sqrt(n), and each prime number is broadcasted to all other threads, which cross out its multiples in their block. For doing 2 to sqrt(n) there is no speedup, and the speedup for the rest depends on the number of processors, a bit like in Amdahl's law.

</details>

<details>
<summary><b>Q:</b> Как решето делается в distributed memory? Почему дублирование не страшно? / *How is the sieve done with distributed memory, and why is the duplication acceptable?*</summary>

Каждый процесс сам вычисляет простые 2..sqrt(n) (массив A) и вычёркивает кратные в своём сегменте B = (L, H]; затем шлёт B процессу 0, который объединяет. Дублирование идёт параллельно и **экономит коммуникацию**.

**EN:** We cannot use a single data structure, so each process does the 2 to sqrt(n) part and then crosses out one segment of the remaining numbers, and those parts are then combined by process 0 to produce the result. Doing the 2 to sqrt(n) part several times may sound inefficient, but it is all running parallel and saves on communication.

</details>

<details>
<summary><b>Q:</b> Как можно делить числа sqrt(n)+1..n между процессами? / *How can the numbers sqrt(n)+1..n be split between processes?*</summary>

Равные chunks (если процессоры одинаково мощные); блоками или **interleaving**; нужно обработать случай, когда деление не ровное.

**EN:** Equal chunks are a good choice, given all processes have equal computational power, and we can divide in blocks or in "interleaving" chunks. We need to make sure we can handle cases where the split doesn't "fit".

</details>

<details>
<summary><b>Q:</b> Назовите 4 шага Foster's methodology. / *Name the four steps of Foster's methodology.*</summary>

**Partitioning, Communication, Agglomeration, Mapping** (PCAM). Полезные шаги, но не механический рецепт.

**EN:** Foster's methodology is a general design method for parallel algorithms with four steps: partitioning, communication, agglomeration and mapping. These are helpful steps, but not a mechanistic recipe.

</details>

<details>
<summary><b>Q:</b> Domain decomposition vs functional decomposition? / *Domain decomposition vs functional decomposition?*</summary>

- **Domain**: делим **данные** на много мелких одинаковых кусков (самый большой/частый объект данных), каждому — primitive task. ⇒ data parallelism (пример: обработка 3D-объекта по пикселю).
- **Functional**: делим **функции** на отдельные задачи, применяемые к данным. ⇒ functional parallelism (пример: три разные операции над аудиосигналом на разном железе).

**EN:** Domain decomposition decomposes the data into many small pieces to which parallel computations may be applied and assigns a primitive task to each piece, which is ideal for data parallelism, e.g. transforming each pixel of a 3D object on its own. Functional decomposition decomposes the functions into separate tasks, which can then be applied to either some data or all data in parallel, which is ideal for functional parallelism, e.g. three different operations on an audio signal executed on separate hardware.

</details>

<details>
<summary><b>Q:</b> Критерии хорошего partitioning? / *What are the criteria for a good partitioning?*</summary>

- Задач хотя бы **на порядок больше**, чем процессоров.
- Нет избыточных вычислений/хранения.
- Primitive tasks примерно одного размера.
- Число задач растёт с размером задачи (а не размер задач).
- Рассмотрено несколько альтернатив (domain и functional).

**EN:** The partition defines at least an order of magnitude more tasks than there are processors, redundant computations and data storage are avoided, and primitive tasks are roughly the same size. The number of tasks is an increasing function of the problem size, and you have identified several alternative partitions, investigating both domain and functional decompositions.

</details>

<details>
<summary><b>Q:</b> Какие вопросы задаются на шаге Communication и каковы критерии? / *Which questions are asked in the communication step, and what are the criteria?*</summary>

Какая коммуникация нужна; local или global; есть ли паттерн (сетка/соседи). Критерии: сбалансированное число коммуникаций у задач; общение с малым числом соседей; коммуникации и вычисления могут идти concurrently.

**EN:** Which communication is needed between tasks, is it local (a few tasks) or global (all tasks), and is there any pattern in it, e.g. a grid where each cell communicates with its neighbours. All tasks perform about the same number of communication operations, each task communicates only with a small number of neighbors, and both communication operations and computations can proceed concurrently.

</details>

<details>
<summary><b>Q:</b> Что делается на шаге Agglomeration и зачем? / *What happens in the agglomeration step and why?*</summary>

Объединяем 2+ задачи в более крупные ⇒ меньше задач, меньше коммуникации (больше **locality**), проще код, лучше производительность. Это **tradeoff**: должно оставаться достаточно concurrency и масштабируемость с размером задачи.

**EN:** In the agglomeration phase, two or more tasks are combined into larger tasks, aimed at reducing the number of tasks and making them bigger, to improve performance and simplify code. Agglomeration should reduce communication costs by increasing locality, but there is a tradeoff: there must still be sufficient concurrency, and the number of tasks can still scale with problem size.

</details>

<details>
<summary><b>Q:</b> Что такое Mapping и его цель? / *What is mapping and what is its goal?*</summary>

Назначение задач процессорам (может делаться автоматически). Цель — минимизировать время, т.е. максимизировать загрузку процессоров; часто общающиеся задачи — с дешёвой коммуникацией; load balancing.

**EN:** Mapping is assigning tasks to processors, and it may not be necessary if done automatically. It should minimize execution time, which typically means to maximize processor utilization; frequently communicating tasks should have low communication costs, and various load balancing algorithms can be used.

</details>

<details>
<summary><b>Q:</b> Критерии mapping? / *What are the criteria for mapping?*</summary>

- Рассмотрены one task per processor и multiple tasks per processor.
- Рассмотрены static и dynamic распределение.
- Centralized load balancing — менеджер не bottleneck.
- Dynamic — оценены издержки стратегий.

**EN:** Designs based on one task per processor and multiple tasks per processor have been considered, as well as both static and dynamic allocation of tasks to processors. If a centralized load-balancing scheme is chosen, the manager will not become a bottleneck, and if a dynamic scheme is chosen, the relative costs of different strategies have been evaluated.

</details>

<details>
<summary><b>Q:</b> В каком шаге Foster код начинает учитывать конкретную машину? / *At which Foster step does the design start to take the concrete machine into account?*</summary>

Partitioning и communication — машинно-независимы; в agglomeration задачи укрупняются под производительность реальной системы, mapping назначает их процессорам.

**EN:** After partitioning and communication we have many tasks and lots of communication, and the algorithm was not aimed for a particular system or computer. Agglomeration combines tasks into larger ones to improve performance on the target computer, and mapping then assigns tasks to processors.

</details>

<details>
<summary><b>Q:</b> Что такое embarrassingly parallel? Примеры. / *What is embarrassingly parallel? Examples.*</summary>

Задачи, которые легко распараллелить (независимые части). Независимые поиски (биоинформатика, BLAST), фракталы (Mandelbrot — каждый пиксель независимо).

**EN:** Problems which can easily be parallelized are called embarrassingly parallel. Typical examples are independent searches where each processor does some of the comparisons (BLAST in bioinformatics) or fractal calculations, where each pixel can be calculated independently from others, like the Mandelbrot set.

</details>

<details>
<summary><b>Q:</b> Какие проблемы concurrent программ упоминаются как то, чего надо избегать? / *Which problems of concurrent programs are named as issues to avoid?*</summary>

Starvation, race conditions, deadlocks.

**EN:** There are issues to avoid when writing concurrent programs; these include starvation, race conditions, and deadlocks.

</details>

<details>
<summary><b>Q:</b> Все ли задачи можно эффективно распараллелить? Что такое NC? / *Can all problems be parallelized efficiently? What is NC?*</summary>

Вероятно, все алгоритмы распараллеливаемы, но **не все хорошо**. NC — задачи, решаемые за полилогарифмическое время на параллельном компьютере с полиномиальным числом процессоров. **P = NC?** — открытый вопрос.

**EN:** All algorithms are probably parallelizable, but not all are well parallelizable, and theoretically the question is unsolved. NC is the complexity class of problems decidable in polylogarithmic time on a parallel computer with a polynomial number of processors, and the question if P = NC is unsolved.

</details>

<details>
<summary><b>Q:</b> Что такое CCS и CSP? / *What are CCS and CSP?*</summary>

Process calculi для моделирования параллельных/распределённых систем: компоненты, их наблюдаемое поведение и взаимодействие.
- **CCS** — Calculus of Communicating Systems (Robin Milner).
- **CSP** — Communicating Sequential Processes (Hoare); вдохновил Go; реализации pyCSP, js-csp, CSP for Java.

**EN:** CCS, the Calculus of Communicating Systems by Robin Milner, models components, their observational behaviour and how they interact, and can model parallel/distributed systems. CSP, Communicating Sequential Processes by Hoare, is a competitor; it has served as inspiration for e.g. Go and has many implementations like pyCSP, js-csp and CSP for Java.

</details>

<details>
<summary><b>Q:</b> CCS: A := a.b.A; B := a.B; C := b.C. Реализует ли (B | C) спецификацию A? / *CCS: A := a.b.A; B := a.B; C := b.C. Does (B | C) implement the specification A?*</summary>

Нет: (B | C) выполняет a и b **в неопределённом порядке**, а A требует строго a, b, a, b...

**EN:** No: A does a and b in eternity, but if we put B and C in parallel in a system (B | C) we get a and b in no defined order.

</details>

<details>
<summary><b>Q:</b> Как в CCS заставить B и C чередовать a и b (без shared memory)? / *How can B and C be made to alternate a and b in CCS without shared memory?*</summary>

Синхронизация через каналы: `B' := c.d.b.B'`, `C' := c.a.d.C'`, `A' := (B' | C')\{c,d}`. Синхронизируются на c → a → на d → b → заново. `\{c,d}` скрывает (restriction) каналы. Формально можно доказать A == A'.

**EN:** If there is no shared memory and components can exchange messages, we write B' := c.d.b.B', C' := c.a.d.C' and A' := (B' | C')\{c,d}. These components communicate on c, then a is done, then communication on d is done, then b happens and we start from the beginning, and we could formally prove that A == A'.

</details>

<details>
<summary><b>Q:</b> Что означают query!i и query?i в CSP? / *What do query!i and query?i mean in CSP?*</summary>

Отправка (`!`) и приём (`?`) значения i по именованному каналу query — процессы A = query!i и B = query?i обмениваются i.

**EN:** In CSP there are named channels: A = query!i and B = query?i can communicate i over a channel query, where `!` sends and `?` receives.

</details>

<details>
<summary><b>Q:</b> Какие 4 базовых действия задачи в модели Foster (диаграммы)? / *What are the four basic task actions in Foster's model (diagrams)?*</summary>

Помимо чтения/записи локальной памяти: send message, receive message, create new tasks (suspend до их завершения), terminate. Диаграммы ad hoc — стандарта нет.

**EN:** In addition to reading and writing local memory, a task can send a message, receive a message, create new tasks (suspending until they terminate), and terminate. Such diagrams are all ad hoc and no standard exists.

</details>
