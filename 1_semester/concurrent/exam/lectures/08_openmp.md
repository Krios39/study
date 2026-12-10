# Лекция 08: OpenMP — введение в OpenMP, параллелизм циклов и планирование итераций, способы синхронизации

Слайды: session9.pdf

(На слайдах заголовок «Week 9: Shared memory parallelism in C++, OpenMP», Stefan Kuhn.)

Пометка **[доп.]** означает короткое уточнение из общих знаний об OpenMP, которого нет на слайдах или которое там неточно.

---

## 1. Контекст: параллелизм в C++

- Раньше мы различали параллелизм с **общей памятью** (shared memory) и с **распределённой памятью** (distributed memory). В Java была **многопоточность** (multithreading), т.е. параллелизм с общей памятью.
  - EN: *Initially, we distinguished shared and distributed memory parallelization. In Java, we looked at multithreading as a form of shared memory parallelism*
- **Сам язык C++ не содержит параллелизма** в управляющих конструкциях.
  - EN: *The language itself does not have parallelism (think about the control structures etc.)*
- Варианты:
  - **автоматическое распараллеливание** (auto-parallelization) компилятором (Intel C++ Compiler, GCC) превращает последовательный код в многопоточный;
    - EN: *Some compilers may do automatic parallelism: "The auto-parallelization feature of the Intel C++ Compiler automatically translates serial portions of the input program into equivalent multithreaded code." GCC has similar features*
  - параллельные библиотеки (параллельный режим libstdc++);
    - EN: *In C++, there are parallel libraries*
  - «родные» потоки — **pthreads** (POSIX threads);
    - EN: *The "native" constructs for threads in C++ are pthreads ("POSIX threads")*
  - на практике чаще всего используют **OpenMP**.
    - EN: *Instead of using these directly, most commonly the OpenMP library is used*

## 2. Что такое OpenMP

- Программный интерфейс (API) для **параллельного выполнения** (parallel execution), **стандарт де-факто** для параллелизма с общей памятью (многопоточности) в **C, C++ и Fortran**.
  - EN: *OpenMP is used for the parallel execution. It is the de-facto standard for shared-memory parallelism (multithreading) in C, C++ and Fortran*
- Текущая спецификация — **6.0**, сайт openmp.org. **Переносим** (portable) между компиляторами.
  - EN: *6.0 is the current specification. OpenMP is portable between compilers*
- **Архитектура (слои):**
  - **Пользовательский уровень** (user layer): конечный пользователь (End User) → приложение (Application);
  - **Уровень программирования** (programming layer): директивы и компилятор (Directives/Compiler), библиотека OpenMP (OpenMP library), переменные окружения (Environment variables);
  - **Системный уровень** (system layer): библиотека времени выполнения OpenMP (OpenMP Runtime library), поддержка общей памяти и потоков со стороны ОС/системы;
  - **Аппаратный уровень** (HW): процессоры Proc1…ProcN над **общим адресным пространством** (Shared Address Space).
  - EN: *The architecture looks like this: User layer (End User, Application); Prog. Layer (Directives, Compiler; OpenMP library; Environment variables); System layer (OpenMP Runtime library; OS/system support for shared memory and threading); HW (Proc1 … ProcN, Shared Address Space)*
- Программируют в основном через **директивы препроцессора** (preprocessor directives) `#pragma omp ...` («pragma» в C — общий термин для расширений).
  - EN: *Programming is mostly done via preprocessor directives. They start with a # and are replaced by "real code" before actual compilation*
  - EN: *OpenMP uses #pragma omp - pragma comes from C, general term for extensions*
- **Программа должна компилироваться и без OpenMP** (programs should compile without OpenMP): если игнорировать `#pragma omp`, получится корректная **последовательная** программа.
  - EN: *Programs should compile without OpenMP. Note that ignoring the #pragma omp gives a correct sequential program*
- Нужен **флаг компилятора** (compiler flag): `-fopenmp` (gcc). Заголовок — `#include <omp.h>`.
  - EN: *A compiler flag like -fopenmp in gcc is needed for compilation*

## 3. `parallel`: параллельный регион

```c
#include "omp.h"
void main() {
  #pragma omp parallel          // parallel block с числом потоков по умолчанию
  {
      int ID = omp_get_thread_num();
      printf(" hello(%d) ", ID);
      printf(" world(%d) \n", ID);
  }
}
```
EN: *A parallel block with default number of threads*

- Возможный вывод: `hello(1) hello(0) world(1) world(0) hello(3) hello(2) world(3) world(2)`. **Порядок недетерминирован**, строки перемешиваются.
- **Каждый поток выполняет копию кода блока** (модель «разветвление–соединение», fork-join; в Java поток явно создают с отдельной функцией run).
  - EN: *Each thread runs a copy of the code in the block. Notice this is different from what we did in Java*
- Число потоков по умолчанию равно числу ядер. Задать вручную: `omp_set_num_threads(4);`. Это **функция C**, а не директива. **[доп.]** Также можно указать `num_threads(n)` (параметр директивы, clause) и переменную окружения `OMP_NUM_THREADS`.
  - EN: *Default number of threads should be number of cores*
  - EN: *We can also manually set the number of threads: omp_set_num_threads(4); This is a C function, not a preprocessor directive*
- Полезные функции: `omp_get_thread_num()` (номер потока, у главного потока — 0), `omp_get_num_threads()` (число потоков в команде), `omp_get_num_procs()`.
  - EN: *omp_get_thread_num() returns the ID of the calling thread (0 for the master), omp_get_num_threads() the number of threads in the team, omp_get_num_procs() the number of processors* **[доп.]**

## 4. Разделение данных (data sharing): shared / private / firstprivate / lastprivate

- Переменные, **объявленные вне блока**, по умолчанию **общие** (shared).
  - EN: *By default, variables are shared between them if declared outside the block*
- Переменные, **объявленные внутри блока**, **частные** (private): у каждого потока своя копия.
  - EN: *Variables inside the block are private for each thread*
- Переменные функций, вызванных из параллельного блока, тоже частные (они лежат на стеке потока).
  - EN: *Variables in functions/methods called from a parallel block are also private*
- Явно: `#pragma omp parallel shared(n, a) private(b)`.
  - EN: *It is possible to make variables shared or private*
- **`private`**: копия **не инициализирована**, её нужно инициализировать внутри блока.
  - EN: *Variables declared as private must be initialized in the parallel block*
- **`firstprivate`**: каждая частная копия **инициализируется исходным значением** переменной.
  - EN: *firstprivate makes sure each private copy is initialized to the original value*
- **`lastprivate`**: после цикла значение копируется обратно в исходную переменную. На слайде сказано «from the last finishing thread» (от потока, закончившего последним); **[доп.]** точнее, берётся значение из **последней по порядку итерации** (sequentially last iteration), а не от потока, который закончил последним.
  - EN: *lastprivate copies the value of the last finishing thread to the master thread*
  - EN: *More precisely, lastprivate takes the value from the sequentially last iteration of the loop* **[доп.]**
- **Частный указатель** (private pointer) без выделения памяти внутри региона приводит к **ошибке сегментации** (segmentation fault): копия указателя не инициализирована.
  - EN: *If we make a pointer private and do not allocate memory in the parallel section, we get a segmentation fault*
- Примеры:
  ```c
  float s[8]; s[0] = calculateBase(...);
  #pragma omp parallel for firstprivate(s)   // у каждого потока копия s с s[0] = база
  for (int i = 0; i < n; i++) { s[..] = ..; .. = ..s[..]; }

  #pragma omp parallel for lastprivate(tmp)
  for (int i = 0; i < n; i++) {
      tmp = x[i]*x[i]*3.1415;
      z[i] = tmp*x[i] + y[i];
      t[i] = tmp*y[i];
  }
  printf("tmp = %f\n", tmp);                  // значение из итерации i = n-1
  ```

## 5. Барьер (barrier) и nowait

- **Состояния гонки** (race conditions) возможны так же, как в Java, и обрабатываются вручную.
  - EN: *Race conditions can happen as we have seen in Java. This has to be handled manually*
- В конце параллельного блока есть **неявный барьер** (implicit barrier, «автоматическое соединение»): программа продолжается, только когда все потоки закончили.
  - EN: *There is an "automatic join", the program only proceeds once all parallel threads are done (called a "barrier")*
- Барьер можно убрать с помощью `nowait`. **[доп.]** `nowait` — это **параметр** (clause) конструкций распределения работы (worksharing): `#pragma omp for nowait`, `sections nowait`, `single nowait`. Неявный барьер в конце самого `parallel` убрать нельзя.
  - EN: *The barrier can be removed: #pragma omp nowait*
  - EN: *nowait is a clause of worksharing constructs (for, sections, single); the implicit barrier at the end of a parallel region cannot be removed* **[доп.]**
- Явный барьер внутри региона: `#pragma omp barrier`. Все потоки ждут друг друга в этой точке.
  - EN: *Or we can create a barrier just somewhere (inside parallel): #pragma omp barrier*

## 6. `parallel for`: параллелизм циклов

```c
#pragma omp parallel for
for (i = 1; i < 13; i++) {
    c[i] = a[i] + b[i];
}
```
EN: *Parallelizing a for is easy. Loop scheduling can be influenced if necessary*

- Итерации распределяются между потоками. **Планирование итераций** (loop scheduling) можно настроить.
- Работает только для **«настоящих» циклов for** (каноническая форма: известное число итераций, простой инкремент, без `break`).
  - EN: *Only works for "real" for loops*
- **Итерации должны быть независимы.** Этот цикл **нельзя** распараллелить как есть:
  - EN: *Loop iterations must be independent. This cannot be made parallel just as it stands*
  ```c
  j = 5;
  for (i = 0; i < MAX; i++) { j += 2; A[i] = big(j); }  // loop-carried dependency через j
  ```
  **[доп.]** Исправление: убрать зависимость между итерациями, `j = 5 + 2*(i+1)`, тогда `A[i] = big(j)` с частной `j`.
- Переменная цикла `i` в `parallel for` автоматически частная.
  - EN: *The loop variable of a parallel for is automatically private* **[доп.]**

### Редукция (reduction)
Наивная сумма даёт **состояние гонки** на `ave`:
```c
double ave = 0.0, A[MAX];
#pragma omp parallel for reduction(+:ave)
for (i = 0; i < MAX; i++) ave += A[i];
ave = ave / MAX;
```
EN: *This is suspicious, given what we learnt in Java. OpenMP has support for this: reduction(+:ave)*

- Каждый поток получает частную копию `ave`, инициализированную нейтральным элементом операции (0 для `+`, 1 для `*`). В конце копии объединяются этой операцией в исходную переменную.
  - EN: *Each thread gets a private copy of the reduction variable, initialized to the neutral element of the operator; at the end the copies are combined with that operator into the original variable* **[доп.]**
- Операторы на слайде: `+, -, *, &&, ||, &, |, ^`. **[доп.]** Также `min`, `max`.
  - EN: *Possible operators are:* `+`, `-`, `*`, `&&`, `||`, `&`, `|`, `^`

### collapse
```c
#pragma omp parallel for collapse(3) schedule(dynamic)
for (i = 0; i < N; i++)
  for (j = 0; j < N; j++)
    for (k = 0; k < N; k++)
      A[i][j][k] = f(i, j, k);   // f дорогая, время выполнения переменное
```
- `collapse(3)` сливает три вложенных цикла в **одно пространство итераций** ($N^3 = 1000$). Работы для распределения становится больше, балансировка лучше.
  - EN: *Nested loops can be combined into a single level loop. Three levels will be "collapsed"*
- `schedule(dynamic)` здесь нужен, потому что время итераций **неравномерно**.
  - EN: *assume f is expensive but variable in execution time*

### Планирование итераций (scheduling) **[доп.: на слайдах только `schedule(dynamic)` и «loop scheduling can be influenced»]**
`schedule(kind[, chunk])`:
| Вид (kind) | Как распределяет | Когда использовать |
|---|---|---|
| `static` | итерации заранее делятся на блоки (по умолчанию примерно равные куски; с `chunk` — по кругу (round-robin) кусками размера chunk) | одинаковая стоимость итераций, минимальные накладные расходы |
| `dynamic` | освободившийся поток берёт следующий кусок (по умолчанию размера 1) | неравномерная стоимость итераций; накладные расходы выше |
| `guided` | как dynamic, но размер куска уменьшается (пропорционален числу оставшихся итераций) | компромисс между балансировкой и накладными расходами |
| `auto` | решает компилятор или среда выполнения (runtime) | |
| `runtime` | берётся из `OMP_SCHEDULE` | эксперименты без перекомпиляции |

EN: *static divides the iterations into chunks in advance; dynamic hands out the next chunk to a thread when it becomes free; guided is like dynamic with chunks that shrink; auto leaves the choice to the compiler/runtime; runtime takes it from OMP_SCHEDULE* **[доп.]**

## 7. `sections`: разный код параллельно

```c
#pragma omp parallel sections
{
    #pragma omp section
    { taskA(); }
    #pragma omp section
    { taskB(); }
}
```
Каждую `section` выполняет один поток. Это **функциональный параллелизм** (параллелизм задач, task parallelism), а не параллелизм по данным. Синтаксис: `#pragma omp sections [clause[[,] clause]...]`.

EN: *If we want to execute different code in parallel, sections can help*

## 8. Синхронизация (synchronization)

EN: *We can run into the same problems we have seen in Java. We need synchronization*

### critical
```c
float res;
#pragma omp parallel
{
    float B; int i, id, nthrds;
    id = omp_get_thread_num();
    nthrds = omp_get_num_threads();
    for (i = id; i < niters; i += nthrds) {   // на слайде опечатка: i+nthrds
        B = big_job(i);
        #pragma omp critical
        consume(B, res);
    }
}
```
- `critical` — блок, который в каждый момент выполняет **только один поток** (**взаимное исключение**, mutual exclusion).
  - EN: *A critical block is executed by only one thread at a time (mutual exclusion)* **[доп.]**
- Безымянный critical **глобальный**: все безымянные critical во всей программе используют **одну общую блокировку**. Чтобы сделать его «локальным», ему дают **имя**: `#pragma omp critical (foo)`. Критические секции с разными именами не блокируют друг друга.
  - EN: *This is global - use a name to make it local. Critical sections can be named: #pragma omp critical (foo)*
- Цикл `for (i = id; i < niters; i += nthrds)` — ручное **циклическое** (cyclic) распределение итераций по номеру потока (стиль SPMD).

### atomic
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
- **Быстрее, чем critical** (часто это аппаратная атомарная инструкция), но годится только для **одного простого оператора** обновления одной переменной в памяти.
  - EN: *There is also atomic, which is faster, but only for a single statement and mostly for assignments*
- Слайд: «Only allows `x++; ++x; x--; --x;`, other variants exist». **[доп.]** Также `x binop= expr` (`+=, -=, *=, /=, &=, |=, ^=, <<=, >>=`), и есть формы `atomic read/write/capture`. Вычисление `expr` (здесь `big_ugly`) **не** защищено и выполняется параллельно.
  - EN: *Only allows x++; ++x; x--; --x; other variants exist*

### single / master
```c
#pragma omp parallel
{
    do_many_things();
    #pragma omp single
    { exchange_boundaries(); }   // выполнит ровно один (любой) поток
    do_many_other_things();
}
```
- `single`: блок выполняет **один любой поток**. В конце — **неявный барьер** (остальные ждут), если нет `nowait`.
  - EN: *Code can be executed by one thread only (#pragma omp single)*
- `master`: блок выполняет **только главный поток** (master, номер 0), **без барьера**. **[доп.]** В OpenMP 5.1+ `master` объявлен устаревшим (deprecated), вместо него — `masked`.
  - EN: *Or by the master thread: #pragma omp master*
- **У single есть неявный барьер, у master — нет.**
  - EN: *Single has an implied barrier, master doesn't*

### Блокировки (locks, низкоуровневые)
```c
omp_lock_t lck;
omp_init_lock(&lck);
#pragma omp parallel private(tmp, id)
{
    id = omp_get_thread_num();
    tmp = do_lots_of_work(id);
    omp_set_lock(&lck);           // захват (блокирующий)
    printf("%d %d", id, tmp);
    omp_unset_lock(&lck);         // освобождение
}
omp_destroy_lock(&lck);
```
Жизненный цикл: `omp_init_lock → omp_set_lock / omp_unset_lock → omp_destroy_lock`. **Блокировки** (locks) — механизм более низкого уровня, чем critical. **[доп.]** `omp_test_lock` — неблокирующая попытка захвата.

EN: *There is a lock construct, which is low-level compared to critical*

## 9. Задачи (tasks)

Механизм **динамического порождения работы**, похожий на **пул потоков** (thread pool). Подходит для рекурсии и нерегулярных структур.

EN: *Tasks are a mechanism to dynamically generate threads, similar to thread pooling*
```c
int fib(int n) {
    int i, j;
    if (n < 2) return n;
    else {
        #pragma omp task shared(i) firstprivate(n)
        i = fib(n-1);
        #pragma omp task shared(j) firstprivate(n)
        j = fib(n-2);
        #pragma omp taskwait
        return i + j;
    }
}
```
- `task` создаёт **задачу**, её выполнит какой-либо поток команды.
  - EN: *Tasks are started with task*
- `taskwait` ждёт завершения **всех дочерних задач текущей задачи**.
  - EN: *Taskwait waits for all tasks (which are children of the current task)*
- Разделение данных работает как раньше. `i`, `j` должны быть **общими** (shared), иначе результат задачи потеряется в частной копии. `n` — **firstprivate**, то есть значение захватывается при создании задачи.
  - EN: *Data sharing works as before*
- **Параметр `if`** (if clause): `#pragma omp task shared(i) if(n > 20)`. Задача создаётся как отложенная **только при n > 20**, иначе выполняется сразу (неотложенная, undeferred). Так избегают накладных расходов на мелких задачах.
  - EN: *Task can depend on a condition: Only if n>20 use parallelism, else just do the work*
- **[доп.]** fib обычно вызывают внутри `#pragma omp parallel` + `#pragma omp single`, чтобы дерево задач порождал один поток.

## 10. Динамическая подстройка числа потоков (dynamic adjustment of threads)

OpenMP может **сам менять число потоков** (динамическая подстройка). Чтобы это отключить:

EN: *The number of threads can be adjusted dynamically by OpenMP, if you really want to avoid it, do this: omp_set_dynamic(0)*
```c
#include <omp.h>
void main() {
    int num_threads;
    omp_set_dynamic(0);                         // запрет динамической подстройки
    omp_set_num_threads(omp_get_num_procs());   // на слайде: omp_num_procs()
    #pragma omp parallel
    {
        int id = omp_get_thread_num();
        #pragma omp single
        num_threads = omp_get_num_threads();    // записывает один поток
        do_lots_of_stuff(id);
    }
}
```
`omp_get_num_threads()` вне параллельного региона возвращает 1, поэтому число потоков узнают **внутри** региона, в блоке `single`.

EN: *Outside a parallel region omp_get_num_threads() returns 1, so the team size is read inside the region, in a single block* **[доп.]**

## 11. Итоги (summary, со слайда)

- OpenMP упрощает многопоточное программирование в C/C++/Fortran.
  - EN: *OpenMP makes multithreading in C++ (and C and Fortran) easier*
- Параллельные блоки задаются **директивами препроцессора**. Есть **parallel for**.
  - EN: *We use preprocessor directives to make blocks parallel. Parallel for loops also exist*
- **Задачи** (tasks) — абстракция над потоками.
  - EN: *Tasks are an abstractions of threads*
- **Состояния гонки и синхронизацию** нужно обрабатывать **вручную** (как в Java).
  - EN: *Race conditions and synchronization must be handled manually (similar to Java)*

### Шпаргалка
| Конструкция | Суть |
|---|---|
| `parallel` | порождение команды потоков (fork), неявный барьер в конце |
| `for` / `parallel for` | распределить итерации цикла |
| `sections` / `section` | разные блоки кода параллельно |
| `single` | один поток, неявный барьер |
| `master` | только поток 0, без барьера |
| `critical [(name)]` | взаимное исключение для блока |
| `atomic` | атомарное обновление одной переменной |
| `barrier` | все ждут всех |
| `task` / `taskwait` | динамические задачи / ждать дочерние |
| параметры (clauses) | `shared, private, firstprivate, lastprivate, reduction(op:var), collapse(n), schedule(kind,chunk), nowait, if(...), num_threads(n)` |
