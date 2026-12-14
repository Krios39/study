# Карточки — Лекция 08: OpenMP — Introduction to OpenMP, Loop Parallelism and Scheduling, Synchronization Techniques

<details>
<summary><b>Q:</b> What is OpenMP, and how does its fork-join model work?</summary>

В самом языке C++ параллелизма нет, поэтому обычно берут **OpenMP** — стандарт де-факто для **shared-memory параллелизма** (multithreading) в C, C++ и Fortran.
- Пишешь обычный код и помечаешь блоки директивами `#pragma omp ...`.
- **Fork-join:** master-поток доходит до `#pragma omp parallel`, порождает команду потоков (fork), **каждый поток выполняет копию блока**, в конце все соединяются (join) и дальше снова идёт один поток.
- Если компилировать без OpenMP, директивы игнорируются и получается **корректная последовательная программа**.
- Следствие: порядок выполнения потоков **недетерминирован** (hello/world печатаются вперемешку).

**EN:** OpenMP is the de-facto standard for shared-memory parallelism (multithreading) in C, C++ and Fortran; the language itself does not have parallelism. Programming is mostly done via preprocessor directives (#pragma omp). In a parallel block each thread runs a copy of the code in the block, and there is an automatic join at the end. Programs should compile without OpenMP: ignoring the #pragma omp gives a correct sequential program.

</details>

<details>
<summary><b>Q:</b> Explain shared vs private variables in OpenMP. Why does it matter?</summary>

- **shared** — одна переменная на всех потоков. По умолчанию так ведут себя переменные, объявленные **вне** параллельного блока.
- **private** — у каждого потока своя копия. По умолчанию это переменные, объявленные **внутри** блока, и локальные переменные вызванных функций.
- Private-копия **не инициализирована**; `firstprivate` заполняет её исходным значением, `lastprivate` после цикла копирует значение обратно.
- Почему важно: запись в shared из нескольких потоков даёт **race condition**, а неинициализированная private-копия даёт мусор (private-указатель без выделения памяти — **segmentation fault**).

**EN:** By default, variables declared outside the block are shared between threads, and variables inside the block are private for each thread; variables in functions called from a parallel block are also private. It is possible to make variables shared or private explicitly. Private variables must be initialized in the parallel block; firstprivate initializes each private copy to the original value, and lastprivate copies the last value back. A private pointer without allocating memory in the parallel section gives a segmentation fault.

</details>

<details>
<summary><b>Q:</b> What is a reduction and why is it needed?</summary>

Задача: сложить массив параллельно в одну переменную `ave`. Если все потоки делают `ave += A[i]` в shared-переменную, это **race condition** (read-modify-write перемешиваются, обновления теряются).

**Reduction** решает это: каждый поток копит результат в своей **private-копии**, а в конце копии объединяются одной операцией (например, `+`) в общую переменную.
```c
#pragma omp parallel for reduction(+:ave)
```
Плюс: корректно и без синхронизации на каждой итерации.

**EN:** Summing into a shared variable in a parallel for is suspicious, given what we learnt in Java: it is a race condition. OpenMP has support for this with reduction(+:ave): each thread works on a private copy of the variable, and at the end the copies are combined with the operator into the original variable.

</details>

<details>
<summary><b>Q:</b> What is the implicit barrier in OpenMP? What are the consequences, and how can it be controlled?</summary>

**Implicit barrier** — «автоматический join» в конце параллельного блока (и конструкций вроде `for`, `single`): программа идёт дальше, только когда **все** потоки закончили.
- Плюс: после барьера все результаты готовы, можно безопасно их использовать.
- Минус: быстрые потоки **ждут самого медленного**.
- `nowait` убирает барьер (потоки идут дальше сразу), `#pragma omp barrier` ставит явный барьер в нужном месте.
- Пример: `single` (один любой поток) имеет неявный барьер, `master` (только главный поток) — нет.

**EN:** There is an "automatic join": the program only proceeds once all parallel threads are done; this is called a barrier. The barrier can be removed with nowait, or we can create a barrier just somewhere inside parallel with #pragma omp barrier. Code can be executed by one thread only with single, or by the master thread with master; single has an implied barrier, master doesn't.

</details>

<details>
<summary><b>Q:</b> Explain loop parallelism with <code>parallel for</code>. When can a loop not be parallelized?</summary>

`#pragma omp parallel for` делит **итерации цикла** между потоками — это data parallelism: одна операция над разными частями данных. В конце неявный барьер.

Ограничения:
- только «настоящие» for-циклы (известное число итераций);
- **итерации должны быть независимы**. Если итерация зависит от предыдущей (loop-carried dependency, например `j += 2` на каждом шаге), параллелить как есть нельзя — сначала нужно убрать зависимость (вычислять `j` из `i`).

**EN:** Parallelizing a for is easy: the iterations are distributed among the threads, and loop scheduling can be influenced if necessary. It only works for "real" for loops, and loop iterations must be independent; a loop where each iteration depends on the previous one cannot be made parallel just as it stands.

</details>

<details>
<summary><b>Q:</b> Explain loop scheduling (static, dynamic, guided). How does it relate to load balancing?</summary>

Scheduling решает, **какой поток какие итерации получает**.
- **static:** итерации делятся на куски заранее. Минимальный overhead, хорошо, когда итерации одинаковые по стоимости.
- **dynamic:** освободившийся поток берёт следующий кусок. Хороший **load balancing** при неравномерных итерациях, но overhead выше.
- **guided:** как dynamic, но куски постепенно уменьшаются — компромисс.

Следствие: при неравной работе static оставляет потоки простаивать. На слайде пример: `collapse(3) schedule(dynamic)`, потому что `f` дорогая и время её выполнения разное; `collapse` сливает вложенные циклы в одно большое пространство итераций, чтобы было что распределять.

**EN:** Loop scheduling can be influenced if necessary. static divides the iterations into chunks in advance with the lowest overhead; dynamic hands out the next chunk to a thread when it becomes free, which balances uneven work; guided is like dynamic with chunks that shrink. In the slide example, nested loops are collapsed into a single level loop and schedule(dynamic) is used because f is expensive but variable in execution time.

</details>

<details>
<summary><b>Q:</b> Sections vs tasks: what is the difference and when to use which?</summary>

Оба нужны, чтобы выполнять **разный код** параллельно (функциональный / task parallelism), а не делить один цикл.
- **sections:** набор блоков `section` фиксирован в коде заранее, каждый блок выполняет один поток. Просто, но статично.
- **tasks:** единицы работы создаются **динамически** во время выполнения, их берут свободные потоки команды (похоже на **thread pool**). Подходят для рекурсии и нерегулярной работы (пример: `fib`).
- `taskwait` ждёт дочерние задачи; `if(n > 20)` создаёт задачу только для крупной работы, иначе код выполняется сразу — чтобы мелкие задачи не съели выигрыш overhead-ом.

**EN:** If we want to execute different code in parallel, sections can help: each section is executed by one thread. Tasks are a mechanism to dynamically generate work, similar to thread pooling; they are started with task, and taskwait waits for all tasks which are children of the current task. Data sharing works as before. A task can depend on a condition: only if n > 20 use parallelism, else just do the work.

</details>

<details>
<summary><b>Q:</b> critical vs atomic vs locks: what is the difference and when to use which?</summary>

Все три обеспечивают **mutual exclusion**, потому что race conditions в OpenMP так же возможны, как в Java.
- **critical:** любой блок кода выполняет только один поток за раз. Универсально, но дороже. Безымянный critical **глобальный** (все безымянные секции блокируют друг друга), поэтому их можно **называть**.
- **atomic:** **быстрее**, но только для одного простого обновления одной переменной (`x++`, `X += tmp`). Тяжёлые вычисления до этого обновления идут параллельно.
- **locks:** ручные `set/unset` блокировки, **низкоуровневый** механизм, больше контроля, но легче ошибиться.

**EN:** We can run into the same problems we have seen in Java, so we need synchronization. A critical block is executed by only one thread at a time; an unnamed critical is global, so use a name to make it local. There is also atomic, which is faster, but only for a single statement and mostly for assignments. There is a lock construct, which is low-level compared to critical.

</details>

<details>
<summary><b>Q:</b> OpenMP vs Java threads: what is the difference in how parallel work is expressed?</summary>

- **Java:** явно создаёшь `Thread` с отдельной функцией `run`, сам вызываешь `start`/`join`, сам распределяешь работу.
- **OpenMP:** помечаешь **блок** директивой, каждый поток выполняет копию этого блока, join (барьер) автоматический; есть готовые `parallel for`, reduction и tasks как абстракция над потоками. Число потоков по умолчанию = числу ядер.
- Общее: это всё **shared memory**, поэтому **race conditions и синхронизацию** в обоих случаях нужно обрабатывать **вручную**.

**EN:** In Java we create a Thread with its own run function; in OpenMP we use preprocessor directives to make blocks parallel, each thread runs a copy of the code in the block, and there is an automatic join. Parallel for loops also exist, and tasks are an abstraction of threads. OpenMP makes multithreading in C++ easier, but race conditions and synchronization must be handled manually, similar to Java.

</details>
