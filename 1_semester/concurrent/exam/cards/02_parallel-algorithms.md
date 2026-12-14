# Карточки — Лекция 02: Parallel Algorithms

<details>
<summary><b>Q:</b> Why do we need parallel algorithms, and what is the difference between a problem, an algorithm and an implementation?</summary>

Алгоритм — «конечная последовательность строгих инструкций», поэтому мы привыкли думать об алгоритмах **последовательно** (sequential). Но чтобы использовать параллельный компьютер, сам алгоритм должен быть параллельным — иногда это легко, часто нет.
- **Problem** — что решаем (найти все простые от 2 до n).
- **Algorithm** — как решаем (решето Эратосфена или другой метод).
- **Implementation** — конкретная программа (serial или parallel); реализации отличаются структурами данных и управляющими конструкциями.

Вывод: распараллеливание — это не просто «перевести код», часто нужно менять алгоритм или реализацию.

**EN:** An algorithm is a finite sequence of rigorous instructions, so thinking about algorithms is typically very much sequential, and most algorithms are formulated in a sequential fashion. In order to make use of parallel computers, algorithms need to be parallel; sometimes this is easy, often it is not. We distinguish a problem (find all primes from 2 to n), an algorithm for it (the Sieve of Eratosthenes) and implementations of it (serial, parallel), which are distinct by use of data structures, control structures and so on.

</details>

<details>
<summary><b>Q:</b> Explain how the Sieve of Eratosthenes can be parallelized. Why does the naive approach not work?</summary>

- **Наивно**: каждое число вычёркивает свои кратные в отдельном потоке. Не работает, потому что следующее число для вычёркивания известно **только после** того, как закончено вычёркивание предыдущим — **зависимость** между шагами.
- **Лучше**: делить **данные** на куски (chunks); кратные одного и того же числа вычёркиваются параллельно во всех кусках. Но тогда нужна коммуникация, чтобы узнать следующее число.
- **Общая стратегия**: один процесс обрабатывает 2..sqrt(n), остальные — оставшиеся числа ⇒ меньше коммуникации.

Последствие: часть 2..sqrt(n) остаётся последовательной, ускорения там нет — как в законе Амдала.

**EN:** An initial idea is to do the marking with each number in parallel, but this is problematic, since we only know a new number to mark after we have done the marking with a number. Alternatively, we split the data into chunks, and the crossing out is done in parallel for each chunk with the same number; some communication is needed to find the next number. Therefore a common strategy is to have one process for the numbers from 2 to sqrt(n) and other processes for the rest, which reduces communication. For the 2 to sqrt(n) part there is no speedup, and the speedup for the rest depends on the number of processors, a bit like in Amdahl's law.

</details>

<details>
<summary><b>Q:</b> Parallel sieve with shared memory vs distributed memory: what is the difference, and why can redundant computation be a good idea?</summary>

- **Shared memory**: один общий массив. Поток 0 ищет простые в 2..sqrt(n) и **рассылает** (broadcast) каждое простое остальным потокам, они вычёркивают кратные в своих блоках.
- **Distributed memory**: общей структуры данных нет. **Каждый процесс сам** считает простые 2..sqrt(n), вычёркивает в своём сегменте и отправляет результат процессу 0, который всё объединяет.
- Дублирование вычислений кажется расточительным, но оно идёт параллельно и **экономит коммуникацию**, которая в распределённой памяти дорогая.

Числа делят равными кусками (если процессоры одинаковые) — блоками или чередованием (interleaving).

**EN:** With shared memory there is a single array for the numbers from 2 to n; one thread does the numbers 2 to sqrt(n), and each prime is broadcast to all other threads, which cross out its multiples in their block. With distributed memory we cannot use a single data structure, so each process does the 2 to sqrt(n) part itself and crosses out one segment of the remaining numbers, and those parts are then combined to produce the result. Doing the 2 to sqrt(n) part several times may sound inefficient, but it is all running in parallel and saves on communication. Equal chunks are a good choice given all processes have equal computational power, divided in blocks or in interleaving chunks.

</details>

<details>
<summary><b>Q:</b> Explain Foster's methodology and its four steps.</summary>

Общий метод проектирования параллельных алгоритмов (PCAM):
1. **Partitioning** — разбить задачу на много мелких **primitive tasks** (по данным или по функциям).
2. **Communication** — определить, какой обмен данными нужен между задачами (local / global, есть ли паттерн).
3. **Agglomeration** — объединить мелкие задачи в более крупные, чтобы уменьшить коммуникацию и учесть реальную машину.
4. **Mapping** — назначить задачи процессорам.

Первые два шага не зависят от конкретного компьютера, последние два — подстраивают алгоритм под него. Это полезные шаги, а **не механический рецепт**.

**EN:** Foster's methodology is a general design method for parallel algorithms with four steps: partitioning, communication, agglomeration and mapping. Partitioning decomposes the problem into many primitive tasks, communication determines which communication is needed between the tasks, agglomeration combines tasks into larger tasks to improve performance on the target computer, and mapping assigns tasks to processors. After partitioning and communication the algorithm is not aimed for a particular system or computer. These are helpful steps, but not a mechanistic recipe.

</details>

<details>
<summary><b>Q:</b> Domain decomposition vs functional decomposition: what is the difference?</summary>

Два способа сделать **partitioning**:
- **Domain decomposition** — делим **данные**: берём самый большой / самый используемый объект данных, режем на много мелких одинаковых кусков, каждому куску — своя primitive task. Ведёт к **data parallelism**. Пример: преобразование 3D-объекта, каждый пиксель отдельно.
- **Functional decomposition** — делим **функции** (операции) на отдельные задачи, которые применяются к части данных или ко всем данным параллельно. Ведёт к **functional parallelism**. Пример: три разные операции над одним аудиосигналом на разном железе.

Хороший дизайн рассматривает оба варианта.

**EN:** Domain decomposition decomposes the data into many small pieces to which parallel computations may be applied: identify the largest and most frequently accessed data object, decompose it into as many small, identical pieces as possible, and assign a primitive task to each piece. This is ideal for data parallelism, e.g. transforming each pixel of a 3D object on its own. Functional decomposition decomposes the functions into separate tasks, which can then be applied to either some data or all data in parallel; this is ideal for functional parallelism, e.g. three different operations on an audio signal on separate hardware. You should investigate both.

</details>

<details>
<summary><b>Q:</b> What makes a good partitioning, and why?</summary>

- Задач **хотя бы на порядок больше**, чем процессоров — запас гибкости для следующих шагов.
- Нет лишних (избыточных) вычислений и хранения данных.
- Primitive tasks примерно **одного размера** — иначе дисбаланс нагрузки.
- Число задач **растёт с размером задачи** (а не размер каждой задачи) — тогда алгоритм масштабируется.
- Рассмотрено несколько альтернатив — и domain, и functional decomposition.

**EN:** The partition defines at least an order of magnitude more tasks than there are processors in the target computer, redundant computations and data storage are avoided as much as possible, and primitive tasks are roughly the same size. The number of tasks is an increasing function of the problem size, so the algorithm can scale. You have identified several alternative partitions, investigating both domain and functional decompositions.

</details>

<details>
<summary><b>Q:</b> Explain the agglomeration step of Foster's methodology. What is the tradeoff?</summary>

После partitioning и communication у нас много мелких задач и (в distributed memory) много коммуникации, без учёта конкретной машины. **Agglomeration** объединяет 2+ задачи в более крупные:
- меньше задач и меньше коммуникации за счёт **locality** ⇒ лучше производительность, проще код;
- задачи с похожей стоимостью вычислений и коммуникации.

**Tradeoff**: если укрупнить слишком сильно, пропадёт параллелизм. Должно остаться достаточно **concurrency** для текущих и будущих машин, и число задач всё ещё должно расти с размером задачи.

**EN:** So far we had many tasks and, in distributed memory, lots of communication, and the algorithm was not aimed for a particular system. In the agglomeration phase two or more tasks are combined into larger tasks, aimed at reducing the number of tasks and making them bigger, to improve performance and simplify code. Agglomeration should reduce communication costs by increasing locality and produce tasks with similar computation and communication costs. There is a tradeoff: the number of tasks can still scale with problem size, and there must be sufficient concurrency for current and future target computers.

</details>

<details>
<summary><b>Q:</b> Explain the mapping step of Foster's methodology. What is its goal?</summary>

**Mapping** — назначение задач процессорам (иногда делается автоматически, тогда шаг не нужен).
- Цель — минимальное время выполнения ⇒ **максимальная загрузка процессоров**.
- Задачи, которые часто общаются, размещают так, чтобы коммуникация между ними была дешёвой.
- Используют **load balancing**; рассматривают «одна задача на процессор» и «несколько задач на процессор», **static** и **dynamic** распределение.
- При централизованной балансировке менеджер не должен стать **bottleneck**.

**EN:** Mapping is assigning tasks to processors, and it may not be necessary if done automatically. It should minimize execution time, which typically means to maximize processor utilization; if communication has different costs, frequently communicating tasks should have low communication costs, and various load balancing algorithms can be used. Designs with one task per processor and multiple tasks per processor, and both static and dynamic allocation of tasks, should be considered. If a centralized load-balancing scheme is chosen, the manager must not become a bottleneck.

</details>

<details>
<summary><b>Q:</b> What is an embarrassingly parallel problem? Give examples.</summary>

Задача, которую **легко распараллелить**, потому что она распадается на **независимые** части, почти без коммуникации между ними.
- Независимые поиски: каждый процессор делает свою часть сравнений (биоинформатика, BLAST).
- Фракталы: каждый пиксель множества Мандельброта считается независимо от других.

Противоположность — задачи с зависимостями между шагами, как решето Эратосфена.

**EN:** Problems which can easily be parallelized are called embarrassingly parallel. Typical examples are independent searches, where each processor does some of the comparisons (BLAST in bioinformatics), and fractal calculations, where each pixel can be calculated independently from the others, like the Mandelbrot set.

</details>

<details>
<summary><b>Q:</b> Can all problems be parallelized efficiently? Explain.</summary>

Вероятно, **любой** алгоритм можно распараллелить, но **не любой — хорошо** (с полезным ускорением). Теоретически вопрос открыт.
- Класс **NC** — задачи, решаемые за **полилогарифмическое время** на параллельном компьютере с **полиномиальным числом процессоров** (т.е. «хорошо распараллеливаемые»).
- Вопрос **P = NC** (все ли эффективно решаемые задачи хорошо распараллеливаются) не решён.

Последствие: на практике для каждой задачи нужно отдельно искать параллельный алгоритм; для некоторых он может не существовать.

**EN:** It depends on the definition. All algorithms are probably parallelizable, but not all are well parallelizable, and theoretically the question is unsolved. There is the complexity class NC of problems decidable in polylogarithmic time on a parallel computer with a polynomial number of processors, and the question if P = NC is unsolved. So whether all algorithms can be parallelized in a useful way is an open question.

</details>

<details>
<summary><b>Q:</b> What are process calculi such as CCS and CSP, and what are they used for?</summary>

**Process calculi** — формальные модели параллельных/распределённых систем: описывают компоненты, их наблюдаемое поведение и как они взаимодействуют. **CCS** (Milner) и **CSP** (Hoare); CSP вдохновил язык Go, в нём процессы общаются по **именованным каналам** (отправка / приём).

Зачем: можно **формально доказать**, что система реализует спецификацию. Пример: спецификация A = «a, затем b, бесконечно». Если просто поставить параллельно компоненты, делающие a и b, порядок a и b **не определён** — спецификация нарушена. Если компоненты синхронизируются обменом сообщениями по скрытым каналам, получается ровно a, b, a, b..., и равенство со спецификацией доказывается формально.

**EN:** CCS, the Calculus of Communicating Systems, models components, their observational behaviour and how they interact, and can model parallel and distributed systems; CSP (Hoare) is a competitor and has served as inspiration for e.g. Go, with named channels over which processes communicate. With the specification A := a.b.A and components B := a.B, C := b.C, putting them in parallel (B | C) gives a and b in no defined order. If the components communicate on channels c and d, a is done after c and b after d, and then we start from the beginning, so we could formally prove that the system implements the specification.

</details>
