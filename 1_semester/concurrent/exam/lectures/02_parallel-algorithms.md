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

![Анимация решета Эратосфена](img/02/sieve-animation.gif)

*Рис.: решето Эратосфена для 2..120 — каждое новое простое вычёркивает свои кратные, начиная с его квадрата. Источник: https://commons.wikimedia.org/wiki/File:Sieve_of_Eratosthenes_animation.gif (также на слайде session2.pdf, с. 3)*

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

<svg class="bd" viewBox="0 0 600 165" width="600" role="img" aria-label="Решето с общей памятью"><rect class="box2" x="215" y="8" width="170" height="34" rx="5"/><text class="tb tc" x="300" y="30">Thread 0: 2..√n</text><path class="arr-r" d="M300 42 L196 86"/><path class="arr-r" d="M300 42 L349 86"/><path class="arr-r" d="M300 42 L503 86"/><path class="dash" d="M230 42 L70 88"/><text class="ts" x="430" y="50">broadcast i</text><rect class="box2" x="20" y="90" width="100" height="36" rx="5"/><text class="t tc" x="70" y="113">2..√n</text><rect class="box" x="120" y="90" width="153" height="36" rx="5"/><text class="t tc" x="196.5" y="113">T1: свой блок</text><rect class="box" x="273" y="90" width="153" height="36" rx="5"/><text class="t tc" x="349.5" y="113">T2: свой блок</text><rect class="box" x="426" y="90" width="154" height="36" rx="5"/><text class="t tc" x="503" y="113">T3: свой блок</text><text class="ts tc" x="300" y="152">один общий массив A[2..n]; T1..T3 вычёркивают кратные i в своих блоках</text></svg>

*Рис.: общая память — поток 0 ищет простые в 2..√n и рассылает каждое i, остальные потоки вычёркивают кратные i в своих блоках одного массива. Источник: своя схема*

- Для части 2..sqrt(n) ускорения (speedup) **нет**; для остального — зависит от числа процессоров ("немного похоже на закон Амдала").
  - EN: *Here, for doing 2 to sqrt(n), there is no speedup. The speedup for the rest depends on the number of processors. This is a bit like in Amdahl's law.*

**Вариант с распределённой памятью (distributed memory):**
- Единой структуры данных нет.
  - EN: *We cannot use a single data structure.*
- **Каждый процесс сам обрабатывает часть 2..sqrt(n)** (массив A) и вычёркивает числа в своём сегменте B = (L, H]; затем отправляет B процессу 0, который объединяет результаты.
  - EN: *A potential method is to have each process to the 2 to sqrt(n) part and then cross out one segment of the remaining numbers. Those part will then be combined to produce the result.*

<svg class="bd" viewBox="0 0 600 200" width="600" role="img" aria-label="Решето с распределённой памятью"><rect class="dash" x="20" y="8" width="170" height="108" rx="5"/><text class="tb tc" x="105" y="28">P0</text><rect class="box2" x="30" y="38" width="150" height="28" rx="5"/><text class="ts tc" x="105" y="57">A = 2..√n (у всех)</text><rect class="box" x="30" y="76" width="150" height="28" rx="5"/><text class="ts tc" x="105" y="95">B = (L0, H0]</text><path class="arr" d="M105 116 L260 160"/><rect class="dash" x="215" y="8" width="170" height="108" rx="5"/><text class="tb tc" x="300" y="28">P1</text><rect class="box2" x="225" y="38" width="150" height="28" rx="5"/><text class="ts tc" x="300" y="57">A = 2..√n (у всех)</text><rect class="box" x="225" y="76" width="150" height="28" rx="5"/><text class="ts tc" x="300" y="95">B = (L1, H1]</text><path class="arr" d="M300 116 L300 160"/><rect class="dash" x="410" y="8" width="170" height="108" rx="5"/><text class="tb tc" x="495" y="28">P2</text><rect class="box2" x="420" y="38" width="150" height="28" rx="5"/><text class="ts tc" x="495" y="57">A = 2..√n (у всех)</text><rect class="box" x="420" y="76" width="150" height="28" rx="5"/><text class="ts tc" x="495" y="95">B = (L2, H2]</text><path class="arr" d="M495 116 L340 160"/><rect class="box3" x="190" y="162" width="220" height="32" rx="5"/><text class="t tc" x="300" y="183">P0: объединить все B</text></svg>

*Рис.: распределённая память — каждый процесс сам повторяет 2..√n, вычёркивает в своём сегменте B и шлёт его процессу 0. Источник: своя схема*

- Дублирование 2..sqrt(n) кажется неэффективным, но всё идёт параллельно и **экономит обмен данными**.
  - EN: *Doing the 2 to sqrt(n) part several times may sound inefficient, but it is all running parallel and saves on communication.*
- Разбиение sqrt(n)+1..n: равные куски хороши, если процессы одинаковой мощности; можно делить блоками или **чередующимися** кусками (interleaving); нужно обработать случай, когда числа не делятся "ровно".
  - EN: *Equal chunks are a good choice, given all processes have equal computational power. We can divide in blocks or in "interleaving" chunks.*

<svg class="bd" viewBox="0 0 620 140" width="620" role="img" aria-label="Разбиение блоками и чередованием"><text class="t" x="10" y="34">блоками</text><rect class="box" x="150" y="10" width="36" height="36" rx="5"/><text class="ts tc" x="168" y="33">1</text><rect class="box" x="188" y="10" width="36" height="36" rx="5"/><text class="ts tc" x="206" y="33">2</text><rect class="box" x="226" y="10" width="36" height="36" rx="5"/><text class="ts tc" x="244" y="33">3</text><rect class="box" x="264" y="10" width="36" height="36" rx="5"/><text class="ts tc" x="282" y="33">4</text><rect class="box2" x="302" y="10" width="36" height="36" rx="5"/><text class="ts tc" x="320" y="33">5</text><rect class="box2" x="340" y="10" width="36" height="36" rx="5"/><text class="ts tc" x="358" y="33">6</text><rect class="box2" x="378" y="10" width="36" height="36" rx="5"/><text class="ts tc" x="396" y="33">7</text><rect class="box2" x="416" y="10" width="36" height="36" rx="5"/><text class="ts tc" x="434" y="33">8</text><rect class="box3" x="454" y="10" width="36" height="36" rx="5"/><text class="ts tc" x="472" y="33">9</text><rect class="box3" x="492" y="10" width="36" height="36" rx="5"/><text class="ts tc" x="510" y="33">10</text><rect class="box3" x="530" y="10" width="36" height="36" rx="5"/><text class="ts tc" x="548" y="33">11</text><rect class="box3" x="568" y="10" width="36" height="36" rx="5"/><text class="ts tc" x="586" y="33">12</text><text class="t" x="10" y="84">чередованием</text><rect class="box" x="150" y="60" width="36" height="36" rx="5"/><text class="ts tc" x="168" y="83">1</text><rect class="box2" x="188" y="60" width="36" height="36" rx="5"/><text class="ts tc" x="206" y="83">2</text><rect class="box3" x="226" y="60" width="36" height="36" rx="5"/><text class="ts tc" x="244" y="83">3</text><rect class="box" x="264" y="60" width="36" height="36" rx="5"/><text class="ts tc" x="282" y="83">4</text><rect class="box2" x="302" y="60" width="36" height="36" rx="5"/><text class="ts tc" x="320" y="83">5</text><rect class="box3" x="340" y="60" width="36" height="36" rx="5"/><text class="ts tc" x="358" y="83">6</text><rect class="box" x="378" y="60" width="36" height="36" rx="5"/><text class="ts tc" x="396" y="83">7</text><rect class="box2" x="416" y="60" width="36" height="36" rx="5"/><text class="ts tc" x="434" y="83">8</text><rect class="box3" x="454" y="60" width="36" height="36" rx="5"/><text class="ts tc" x="472" y="83">9</text><rect class="box" x="492" y="60" width="36" height="36" rx="5"/><text class="ts tc" x="510" y="83">10</text><rect class="box2" x="530" y="60" width="36" height="36" rx="5"/><text class="ts tc" x="548" y="83">11</text><rect class="box3" x="568" y="60" width="36" height="36" rx="5"/><text class="ts tc" x="586" y="83">12</text><rect class="box" x="150" y="112" width="18" height="18" rx="5"/><text class="ts" x="174" y="126">процесс P1</text><rect class="box2" x="260" y="112" width="18" height="18" rx="5"/><text class="ts" x="284" y="126">процесс P2</text><rect class="box3" x="370" y="112" width="18" height="18" rx="5"/><text class="ts" x="394" y="126">процесс P3</text></svg>

*Рис.: 12 чисел на 3 процесса — сплошными блоками или по очереди (interleaving). Источник: своя схема*

## Методология Фостера (Foster's Methodology; Ian Foster, 1995)

Четыре шага: **разбиение → обмен данными → укрупнение → отображение** (Partitioning → Communication → Agglomeration → Mapping, PCAM). Полезные шаги, но **не механический рецепт**.

<svg class="bd" viewBox="0 0 640 200" width="640" role="img" aria-label="Четыре шага Фостера"><text class="tb tc" x="75" y="18">1. Partition</text><text class="ts tc" x="75" y="192">разбиение</text><path class="arr" d="M143 90 L161 90"/><circle class="box" cx="30" cy="45" r="6"/><circle class="box" cx="60" cy="45" r="6"/><circle class="box" cx="90" cy="45" r="6"/><circle class="box" cx="120" cy="45" r="6"/><circle class="box" cx="30" cy="75" r="6"/><circle class="box" cx="60" cy="75" r="6"/><circle class="box" cx="90" cy="75" r="6"/><circle class="box" cx="120" cy="75" r="6"/><circle class="box" cx="30" cy="105" r="6"/><circle class="box" cx="60" cy="105" r="6"/><circle class="box" cx="90" cy="105" r="6"/><circle class="box" cx="120" cy="105" r="6"/><circle class="box" cx="30" cy="135" r="6"/><circle class="box" cx="60" cy="135" r="6"/><circle class="box" cx="90" cy="135" r="6"/><circle class="box" cx="120" cy="135" r="6"/><text class="tb tc" x="235" y="18">2. Communicate</text><text class="ts tc" x="235" y="192">обмен</text><path class="arr" d="M303 90 L321 90"/><path class="ln" d="M196 45 L214 45"/><path class="ln" d="M190 51 L190 69"/><circle class="box" cx="190" cy="45" r="6"/><path class="ln" d="M226 45 L244 45"/><path class="ln" d="M220 51 L220 69"/><circle class="box" cx="220" cy="45" r="6"/><path class="ln" d="M256 45 L274 45"/><path class="ln" d="M250 51 L250 69"/><circle class="box" cx="250" cy="45" r="6"/><path class="ln" d="M280 51 L280 69"/><circle class="box" cx="280" cy="45" r="6"/><path class="ln" d="M196 75 L214 75"/><path class="ln" d="M190 81 L190 99"/><circle class="box" cx="190" cy="75" r="6"/><path class="ln" d="M226 75 L244 75"/><path class="ln" d="M220 81 L220 99"/><circle class="box" cx="220" cy="75" r="6"/><path class="ln" d="M256 75 L274 75"/><path class="ln" d="M250 81 L250 99"/><circle class="box" cx="250" cy="75" r="6"/><path class="ln" d="M280 81 L280 99"/><circle class="box" cx="280" cy="75" r="6"/><path class="ln" d="M196 105 L214 105"/><path class="ln" d="M190 111 L190 129"/><circle class="box" cx="190" cy="105" r="6"/><path class="ln" d="M226 105 L244 105"/><path class="ln" d="M220 111 L220 129"/><circle class="box" cx="220" cy="105" r="6"/><path class="ln" d="M256 105 L274 105"/><path class="ln" d="M250 111 L250 129"/><circle class="box" cx="250" cy="105" r="6"/><path class="ln" d="M280 111 L280 129"/><circle class="box" cx="280" cy="105" r="6"/><path class="ln" d="M196 135 L214 135"/><circle class="box" cx="190" cy="135" r="6"/><path class="ln" d="M226 135 L244 135"/><circle class="box" cx="220" cy="135" r="6"/><path class="ln" d="M256 135 L274 135"/><circle class="box" cx="250" cy="135" r="6"/><circle class="box" cx="280" cy="135" r="6"/><text class="tb tc" x="395" y="18">3. Agglomerate</text><text class="ts tc" x="395" y="192">укрупнение</text><path class="arr" d="M463 90 L481 90"/><path class="ln" d="M387 60 L403 60"/><path class="ln" d="M387 120 L403 120"/><path class="ln" d="M365 82 L365 98"/><path class="ln" d="M425 82 L425 98"/><circle class="box" cx="365" cy="60" r="22"/><circle class="box" cx="425" cy="60" r="22"/><circle class="box" cx="365" cy="120" r="22"/><circle class="box" cx="425" cy="120" r="22"/><text class="tb tc" x="555" y="18">4. Map</text><text class="ts tc" x="555" y="192">отображение</text><rect class="box3" x="497" y="32" width="56" height="116" rx="5"/><rect class="box3" x="557" y="32" width="56" height="116" rx="5"/><text class="ts tc" x="525" y="166">CPU0</text><text class="ts tc" x="585" y="166">CPU1</text><path class="ln" d="M547 60 L563 60"/><path class="ln" d="M547 120 L563 120"/><path class="ln" d="M525 82 L525 98"/><path class="ln" d="M585 82 L585 98"/><circle class="box" cx="525" cy="60" r="18"/><circle class="box" cx="585" cy="60" r="18"/><circle class="box" cx="525" cy="120" r="18"/><circle class="box" cx="585" cy="120" r="18"/></svg>

*Рис.: PCAM — мелкие задачи, связи между ними, объединение в крупные задачи, раздача процессорам. Источник: своя схема по мотивам I. Foster, Designing and Building Parallel Programs*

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

<svg class="bd" viewBox="0 0 600 180" width="600" role="img" aria-label="Синхронизация в CCS"><text class="tb" x="20" y="45">B'</text><text class="tb" x="20" y="115">C'</text><path class="ln" d="M60 40 L590 40"/><path class="ln" d="M60 110 L590 110"/><path class="arr-r" d="M140 46 L140 104"/><path class="arr-r" d="M340 104 L340 46"/><circle class="hl" cx="140" cy="40" r="6"/><circle class="hl" cx="140" cy="110" r="6"/><circle class="hl" cx="340" cy="40" r="6"/><circle class="hl" cx="340" cy="110" r="6"/><text class="tr" x="150" y="80">c</text><text class="tr" x="350" y="80">d</text><circle class="box3" cx="240" cy="110" r="8"/><text class="tb tc" x="240" y="138">a</text><circle class="box3" cx="440" cy="40" r="8"/><text class="tb tc" x="440" y="25">b</text><text class="ts tc" x="540" y="80">и снова</text><text class="ts tc" x="300" y="168">c, d скрыты (restriction); снаружи видно a, b, a, b, ... как у A</text></svg>

*Рис.: A' = (B' | C') — синхронизация по c, затем a у C', синхронизация по d, затем b у B'; c и d скрыты. Источник: своя схема*

- **CSP** (Communicating Sequential Processes) вдохновил язык **Go**; реализации: pyCSP, js-csp, CSP for Java. Именованные каналы: `query!i` (отправка) и `query?i` (приём) по каналу query. Есть операторы параллельной композиции, выбора и ограничения (parallel, choice, restriction). Есть и CCS с передачей значений (value passing).
  - EN: *Communicating Sequential Processes (CSP) have served as inspiration for e. g. GO. In CSP, there are named channels: A = query!i and B = query?i can communicate i over a channel query.*
- Диаграммы (Foster): базовые действия задачи — чтение/запись локальной памяти, отправка сообщения, приём сообщения, создание новых задач (с ожиданием их завершения), завершение. Всё это придумано по случаю (ad hoc), **стандарта нет**.
  - EN: *In addition to reading and writing local memory, a task can send a message, receive a message, create new tasks (suspending until they terminate), and terminate. This is all ad hoc and no standard exists.*

![Четыре базовых действия задачи по Фостеру](img/02/foster-task-actions.png)

*Рис.: отправка и приём сообщения, создание подзадач (родитель ждёт), завершение задачи. Источник: слайды session2.pdf, с. 38 (из I. Foster, DBPP)*

## Итоги (summary)
- Большинство алгоритмов сформулированы последовательно.
  - EN: *Most algorithms are formulated in a sequential fashion.*
- Foster: разбиение, обмен данными, укрупнение, отображение (partitioning, communication, agglomeration, mapping).
- Можно ли с пользой распараллелить все алгоритмы — открытый вопрос.
  - EN: *The question if all algorithms can be parallelized in a useful way is open.*
