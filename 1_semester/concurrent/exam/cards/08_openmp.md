# Карточки — Лекция 08: OpenMP — Introduction to OpenMP, Loop Parallelism and Scheduling, Synchronization Techniques

<details>
<summary><b>Q:</b> Does the C++ language itself provide parallelism? What options exist?</summary>

Нет, в управляющих конструкциях языка параллелизма нет. Варианты:
- auto-parallelization компилятора (Intel, GCC);
- parallel libraries (libstdc++ parallel mode);
- **pthreads** («родные» потоки);
- чаще всего **OpenMP**.

**EN:** The language itself does not have parallelism (think about the control structures). Some compilers may do automatic parallelism (Intel, GCC), there are parallel libraries, and the "native" constructs for threads in C++ are pthreads; instead of using these directly, most commonly the OpenMP library is used.

</details>

<details>
<summary><b>Q:</b> What is OpenMP?</summary>

De-facto стандарт **shared-memory параллелизма** (multithreading) для **C, C++, Fortran**. Работает в основном через `#pragma omp` directives + runtime library + environment variables. Переносим между компиляторами, текущая спецификация 6.0.

**EN:** OpenMP is used for the parallel execution; it is the de-facto standard for shared-memory parallelism (multithreading) in C, C++ and Fortran. Programming is mostly done via preprocessor directives, 6.0 is the current specification, and OpenMP is portable between compilers.

</details>

<details>
<summary><b>Q:</b> Name the layers of the OpenMP architecture.</summary>

- **User layer:** End User, Application
- **Programming layer:** Directives/Compiler, OpenMP library, Environment variables
- **System layer:** OpenMP Runtime library, OS support for shared memory & threading
- **HW:** processors над **Shared Address Space**

**EN:** User layer: End User and Application. Prog. Layer: Directives, Compiler; OpenMP library; Environment variables. System layer: OpenMP Runtime library and OS/system support for shared memory and threading. HW: Proc1 to ProcN over a Shared Address Space.

</details>

<details>
<summary><b>Q:</b> What happens if you compile an OpenMP program without OpenMP support? What flag enables it in gcc?</summary>

Компилятор игнорирует `#pragma omp`, и получается **корректная последовательная программа** («programs should compile without OpenMP»). Флаг для gcc: **`-fopenmp`**.

**EN:** Programs should compile without OpenMP: ignoring the #pragma omp gives a correct sequential program. A compiler flag like -fopenmp in gcc is needed for compilation.

</details>

<details>
<summary><b>Q:</b> What can this program print with 4 threads?

```c
#pragma omp parallel
{
    int ID = omp_get_thread_num();
    printf(" hello(%d) ", ID);
    printf(" world(%d) \n", ID);
}
```
</summary>

Каждый из 4 потоков печатает свои hello/world, но **порядок недетерминирован** и строки перемешиваются. Например:
`hello(1) hello(0) world(1) world(0) hello(3) hello(2) world(3) world(2)`.

Гарантировано только, что у каждого потока `hello(k)` идёт раньше `world(k)`.

**EN:** Each thread runs a copy of the code in the block, so every thread prints its hello and world, but the order is not deterministic, for example hello(1) hello(0) world(1) world(0) hello(3) hello(2) world(3) world(2).

</details>

<details>
<summary><b>Q:</b> How do you set the number of threads? What is the default?</summary>

По умолчанию число потоков равно **числу ядер**. Варианты:
- `omp_set_num_threads(4);` — обычная C-функция, **не** директива;
- [доп.] clause `num_threads(4)`;
- [доп.] переменная окружения `OMP_NUM_THREADS`.

**EN:** Default number of threads should be number of cores. We can also manually set the number of threads with omp_set_num_threads(4); this is a C function, not a preprocessor directive.

</details>

<details>
<summary><b>Q:</b> Default data-sharing rules in a parallel region?</summary>

- Переменные, объявленные **вне** блока, **shared**.
- Объявленные **внутри** блока, **private**.
- Локальные переменные функций, вызванных из региона, тоже private.
- Переменная цикла в `parallel for` private.

**EN:** By default, variables are shared between threads if declared outside the block, and variables inside the block are private for each thread. Variables in functions/methods called from a parallel block are also private.

</details>

<details>
<summary><b>Q:</b> private vs firstprivate vs lastprivate?</summary>

- **private:** у каждого потока своя копия, **не инициализированная**.
- **firstprivate:** private-копия **инициализирована исходным значением**.
- **lastprivate:** после конструкции значение копируется обратно в исходную переменную. Слайд говорит «from the last finishing thread»; точнее, из **последней по порядку итерации**.

**EN:** Variables declared as private must be initialized in the parallel block. firstprivate makes sure each private copy is initialized to the original value. lastprivate copies the value of the last finishing thread to the master thread; more precisely, the value of the sequentially last iteration. **[доп.]**

</details>

<details>
<summary><b>Q:</b> What is printed?

```c
double tmp = 0;
#pragma omp parallel for lastprivate(tmp)
for (int i = 0; i < 4; i++) tmp = i * 10;
printf("%f\n", tmp);
```
</summary>

`30.000000`: lastprivate берёт значение из последней итерации (`i = 3`), независимо от того, какой поток закончил последним. Без `lastprivate` (просто `private`) исходный `tmp` остался бы неизменным (0).

**EN:** It prints 30.000000: lastprivate copies the value back to the original variable, and that value comes from the last iteration i = 3, not from whichever thread finished last. **[доп.]**

</details>

<details>
<summary><b>Q:</b> What's wrong with making a pointer `private` without allocating in the parallel region?</summary>

Private-копия указателя **не инициализирована** (мусор). Разыменование даёт **segmentation fault**. Нужно выделить память внутри региона или использовать `firstprivate`, если всем подходит один и тот же адрес.

**EN:** If we make a pointer private and do not allocate memory in the parallel section, we get a segmentation fault, because the private copy of the pointer is not initialized.

</details>

<details>
<summary><b>Q:</b> What is the implicit barrier, and how do `nowait` and `#pragma omp barrier` relate to it?</summary>

- В конце параллельного блока (и worksharing-конструкций `for`, `sections`, `single`) есть **implicit barrier**, «automatic join»: дальше идут, только когда все потоки закончили.
- **`nowait`** убирает барьер. Это clause, например `#pragma omp for nowait`. Барьер в конце `parallel` убрать нельзя.
- **`#pragma omp barrier`** ставит явный барьер в любом месте внутри региона.

**EN:** There is an "automatic join": the program only proceeds once all parallel threads are done, called a "barrier". The barrier can be removed with nowait, or we can create a barrier just somewhere inside parallel with #pragma omp barrier.

</details>

<details>
<summary><b>Q:</b> Why can't this loop be parallelized as is, and how to fix it?

```c
j = 5;
for (i = 0; i < MAX; i++) { j += 2; A[i] = big(j); }
```
</summary>

**Loop-carried dependency**: `j` в итерации `i` зависит от предыдущей итерации, а итерации должны быть независимы.

Исправление: вычислять `j` из `i`:
```c
#pragma omp parallel for
for (i = 0; i < MAX; i++) { int j = 7 + 2*i; A[i] = big(j); }
```

**EN:** Loop iterations must be independent, and here j in each iteration depends on the previous one, so this cannot be made parallel just as it stands. Computing j directly from i removes the dependency. **[доп.]**

</details>

<details>
<summary><b>Q:</b> What's the problem here and how does OpenMP solve it?

```c
#pragma omp parallel for
for (i = 0; i < MAX; i++) ave += A[i];
```
</summary>

**Race condition** на shared `ave`: несколько потоков одновременно делают read-modify-write, обновления теряются.

Решение — `reduction`:
```c
#pragma omp parallel for reduction(+:ave)
```
Каждый поток копит частичную сумму в private-копии (инициализирована 0), в конце копии складываются в `ave`.

**EN:** This is suspicious, given what we learnt in Java: it is a race condition on the shared ave. OpenMP has support for this with reduction(+:ave), where each thread sums into a private copy and the copies are combined at the end.

</details>

<details>
<summary><b>Q:</b> Which operators can be used in `reduction` (as listed on the slide)?</summary>

`+, -, *, &&, ||, &, |, ^` ([доп.] и `min`, `max`).

**EN:** Possible operators are: +, -, *, &&, ||, &, |, ^.

</details>

<details>
<summary><b>Q:</b> What does `collapse(3)` do, and why is `schedule(dynamic)` used in the slide example?</summary>

- `collapse(3)` сливает 3 вложенных цикла в **одно пространство итераций** ($N^3$). Работы для распределения больше, баланс лучше.
- `schedule(dynamic)` выбран, потому что `f(i,j,k)` дорогая и её **время выполнения переменное**. Динамическая раздача выравнивает нагрузку.

**EN:** Nested loops can be combined into a single level loop: with collapse(3), three levels will be "collapsed". schedule(dynamic) is used because f is expensive but variable in execution time.

</details>

<details>
<summary><b>Q:</b> Compare `schedule(static)`, `schedule(dynamic)`, `schedule(guided)`.</summary>

[доп., на слайде только dynamic]
- **static:** итерации заранее делятся на блоки (или chunk round-robin). Минимальный overhead, подходит для равных итераций.
- **dynamic:** свободный поток берёт следующий chunk (по умолчанию 1). Хорош для неравномерных итераций, overhead выше.
- **guided:** динамически, но chunk уменьшается по мере выполнения. Компромисс.
- Также `auto` (решает runtime) и `runtime` (из `OMP_SCHEDULE`).

**EN:** static divides the iterations into chunks in advance with the lowest overhead, dynamic gives the next chunk to whichever thread becomes free and suits uneven iterations, and guided is like dynamic with chunks that get smaller. The slides only say that loop scheduling can be influenced if necessary. **[доп.]**

</details>

<details>
<summary><b>Q:</b> What are `sections` used for?</summary>

Для параллельного выполнения **разного кода** (функциональный параллелизм). Каждый блок `#pragma omp section` внутри `#pragma omp sections` выполняется одним потоком.

**EN:** If we want to execute different code in parallel, sections can help: each section block inside sections is executed by one thread.

</details>

<details>
<summary><b>Q:</b> What does `#pragma omp critical` do? What's special about an unnamed critical?</summary>

Блок выполняется **только одним потоком в каждый момент** (mutual exclusion).

Безымянный critical **глобальный**: все безымянные critical-секции программы используют один общий lock и блокируют друг друга. Именованные (`#pragma omp critical (foo)`) с разными именами независимы.

**EN:** A critical block is executed by only one thread at a time. An unnamed critical is global, so you use a name to make it local: critical sections can be named, as in #pragma omp critical (foo).

</details>

<details>
<summary><b>Q:</b> atomic vs critical?</summary>

- **atomic:** быстрее (часто аппаратная инструкция), но только для **одного простого оператора обновления** одной переменной (`x++`, `--x`, `x += expr`…). Правая часть `expr` не защищена.
- **critical:** произвольный блок кода, но дороже.

**EN:** There is also atomic, which is faster, but only for a single statement and mostly for assignments; it only allows x++; ++x; x--; --x; and other variants exist. critical can protect any block of code but is more expensive.

</details>

<details>
<summary><b>Q:</b> In this code, which part runs in parallel and which part is protected?

```c
#pragma omp parallel
{
    double tmp, B;
    B = DOIT();
    tmp = big_ugly(B);
    #pragma omp atomic
    X += tmp;
}
```
</summary>

`DOIT()` и `big_ugly(B)` выполняются **параллельно** (B и tmp private, объявлены внутри). Атомарно защищено только обновление `X += tmp` общей переменной `X`.

**EN:** DOIT() and big_ugly(B) run in parallel because B and tmp are private; only the update X += tmp of the shared X is protected by atomic, which is faster than critical but only for a single statement.

</details>

<details>
<summary><b>Q:</b> What's the bug in this slide loop?

```c
for (i = id; i < niters; i + nthrds) { ... }
```
</summary>

`i + nthrds` вычисляет значение, но **не изменяет `i`**, поэтому цикл бесконечный. Должно быть `i += nthrds`. Тогда это cyclic-распределение итераций: поток `id` берёт `id, id+nthrds, id+2·nthrds, …`.

**EN:** i + nthrds computes a value but does not change i, so the loop never ends; it must be i += nthrds. Then each thread takes the iterations id, id+nthrds, id+2*nthrds and so on. **[доп.]**

</details>

<details>
<summary><b>Q:</b> single vs master?</summary>

- **single:** блок выполняет **один любой** поток. В конце **implicit barrier** (остальные ждут).
- **master:** только **master-поток** (ID 0), **без барьера**. [доп.] В OpenMP 5.1+ `master` заменён на `masked`.

**EN:** Code can be executed by one thread only with single, or by the master thread with master. Single has an implied barrier, master doesn't.

</details>

<details>
<summary><b>Q:</b> Write the OpenMP lock API lifecycle.</summary>

```c
omp_lock_t lck;
omp_init_lock(&lck);
// в параллельном регионе:
omp_set_lock(&lck);    // захват (ждёт, если занят)
/* критический код */
omp_unset_lock(&lck);  // освобождение
omp_destroy_lock(&lck);
```
Locks — низкоуровневая альтернатива `critical`.

**EN:** There is a lock construct, which is low-level compared to critical: omp_init_lock, then omp_set_lock and omp_unset_lock around the protected code, and finally omp_destroy_lock.

</details>

<details>
<summary><b>Q:</b> What are OpenMP tasks, and what does `taskwait` do?</summary>

**Task** — единица работы, создаваемая динамически, её выполнит какой-либо поток команды (похоже на thread pool). Подходит для рекурсии и нерегулярной работы.

`#pragma omp taskwait` ждёт завершения **всех дочерних задач текущей задачи**.

**EN:** Tasks are a mechanism to dynamically generate threads, similar to thread pooling, and they are started with task. Taskwait waits for all tasks which are children of the current task.

</details>

<details>
<summary><b>Q:</b> In the task-based `fib`, why are `i`, `j` shared and `n` firstprivate?

```c
#pragma omp task shared(i) firstprivate(n)
i = fib(n-1);
#pragma omp task shared(j) firstprivate(n)
j = fib(n-2);
#pragma omp taskwait
return i + j;
```
</summary>

- `i`, `j` **shared**: задачи пишут результат в переменные родителя. Если бы они были private, запись потерялась бы.
- `n` **firstprivate**: значение `n` захватывается при создании задачи.
- `taskwait` нужен, чтобы перед `i + j` обе задачи уже завершились.

**EN:** Data sharing works as before: i and j are shared so that the tasks write their results into the parent's variables, and n is firstprivate so its value is captured when the task is created. Taskwait makes sure both child tasks are finished before i + j is returned.

</details>

<details>
<summary><b>Q:</b> What does `if(n > 20)` do in `#pragma omp task shared(i) if(n > 20)`?</summary>

Задача создаётся как отдельная (отложенная) **только при n > 20**. Иначе код выполняется **сразу**, без overhead на создание задачи. Так параллелизм не дробится на слишком мелкие задачи.

**EN:** A task can depend on a condition: only if n > 20 use parallelism, else just do the work, so tiny tasks do not create overhead.

</details>

<details>
<summary><b>Q:</b> How do you prevent OpenMP from dynamically adjusting the number of threads?</summary>

```c
omp_set_dynamic(0);
omp_set_num_threads(omp_get_num_procs());
```
Реальное число потоков узнают **внутри** региона (`omp_get_num_threads()` в `#pragma omp single`), потому что вне региона функция возвращает 1.

**EN:** The number of threads can be adjusted dynamically by OpenMP; if you really want to avoid it, call omp_set_dynamic(0) and then set the number of threads, and read the real team size inside the region in a single block.

</details>

<details>
<summary><b>Q:</b> What does `omp_get_num_threads()` return outside vs inside a parallel region?</summary>

- Вне: **1** (работает только master).
- Внутри: размер текущей команды потоков.

`omp_get_thread_num()` даёт ID текущего потока, $0 \ldots n-1$.

**EN:** Outside a parallel region it returns 1, inside it returns the number of threads in the current team; omp_get_thread_num() gives the ID of the current thread from 0 to n-1. **[доп.]**

</details>

<details>
<summary><b>Q:</b> Which `for` loops can `#pragma omp parallel for` handle?</summary>

Только **«настоящие» (canonical) for-циклы**: известное до входа число итераций, целочисленная переменная цикла, простое условие и инкремент, без `break`. Итерации должны быть **независимы**. `while` и циклы с изменяемой границей не подходят.

**EN:** Parallelizing a for is easy, but it only works for "real" for loops, and loop iterations must be independent. while loops and loops with a changing bound are not suitable. **[доп.]**

</details>

<details>
<summary><b>Q:</b> OpenMP vs Java threads: how does creating parallel work differ?</summary>

- **Java:** явно создаёшь `Thread`/Runnable с отдельной функцией `run`, вызываешь start/join.
- **OpenMP:** помечаешь **блок** директивой, и **каждый поток выполняет копию этого блока** (fork-join), join неявный (barrier).

Race conditions и синхронизацию в обоих случаях нужно обрабатывать вручную.

**EN:** In Java we create a Thread with its own run function; in OpenMP we use preprocessor directives to make blocks parallel and each thread runs a copy of the code in the block, with an automatic join at the end. Race conditions and synchronization must be handled manually in both.

</details>
