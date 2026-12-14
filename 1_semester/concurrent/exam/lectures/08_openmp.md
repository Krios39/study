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

![Слои архитектуры OpenMP](img/08/openmp-architecture.png)

*Рис.: стек OpenMP сверху вниз: приложение, директивы/библиотека/переменные окружения, runtime и ОС, процессоры над общей памятью. Источник: слайды session9.pdf, с. 6*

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

![Модель fork-join](img/08/fork-join.png)

*Рис.: модель fork-join: главный поток (master thread) порождает команду потоков на параллельный регион и снова остаётся один после соединения. Источник: https://commons.wikimedia.org/wiki/File:Fork_join.svg*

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

<svg class="bd" viewBox="0 0 620 225" width="620" role="img" aria-label="shared, private, firstprivate, lastprivate"><text class="tb tc" x="80" y="18">shared</text><text class="tb tc" x="235" y="18">private</text><text class="tb tc" x="390" y="18">firstprivate</text><text class="tb tc" x="545" y="18">lastprivate</text><rect class="box" x="15" y="28" width="130" height="28"/><text class="t tc" x="80" y="47">до: x = 5</text><rect class="box" x="170" y="28" width="130" height="28"/><text class="t tc" x="235" y="47">до: x = 5</text><rect class="box" x="325" y="28" width="130" height="28"/><text class="t tc" x="390" y="47">до: x = 5</text><rect class="box" x="480" y="28" width="130" height="28"/><text class="t tc" x="545" y="47">до: x = 5</text><line class="arr" x1="80" y1="56" x2="80" y2="88"/><line class="dash" x1="235" y1="56" x2="235" y2="88"/><line class="arr" x1="390" y1="56" x2="390" y2="88"/><line class="dash" x1="545" y1="56" x2="545" y2="88"/><rect class="box3" x="15" y="90" width="130" height="44"/><text class="t tc" x="80" y="117">одна x на всех</text><rect class="hl" x="170" y="90" width="62" height="44"/><text class="ts tc" x="201" y="117">T0: x=?</text><rect class="hl" x="238" y="90" width="62" height="44"/><text class="ts tc" x="269" y="117">T1: x=?</text><rect class="box" x="325" y="90" width="62" height="44"/><text class="ts tc" x="356" y="117">T0: x=5</text><rect class="box" x="393" y="90" width="62" height="44"/><text class="ts tc" x="424" y="117">T1: x=5</text><rect class="box2" x="480" y="90" width="62" height="44"/><text class="ts tc" x="511" y="108">T0</text><text class="ts tc" x="511" y="125">i = 0..4</text><rect class="box2" x="548" y="90" width="62" height="44"/><text class="ts tc" x="579" y="108">T1</text><text class="ts tc" x="579" y="125">i = 5..9</text><line class="arr" x1="80" y1="134" x2="80" y2="166"/><line class="dash" x1="235" y1="134" x2="235" y2="166"/><line class="dash" x1="390" y1="134" x2="390" y2="166"/><line class="arr-r" x1="579" y1="134" x2="560" y2="166"/><rect class="box3" x="15" y="168" width="130" height="28"/><text class="ts tc" x="80" y="187">после: что записали</text><rect class="box" x="170" y="168" width="130" height="28"/><text class="ts tc" x="235" y="187">после: x = 5</text><rect class="box" x="325" y="168" width="130" height="28"/><text class="ts tc" x="390" y="187">после: x = 5</text><rect class="box3" x="480" y="168" width="130" height="28"/><text class="ts tc" x="545" y="187">после: x из i = 9</text><text class="ts" x="15" y="218">пунктир: значение не передаётся; цикл из 10 итераций, 2 потока</text></svg>

*Рис.: что видит каждый поток при разных видах переменных и что остаётся в x после региона. Источник: своя схема*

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

<svg class="bd" viewBox="0 0 600 215" width="600" role="img" aria-label="barrier vs nowait"><text class="tb" x="10" y="16">omp for: неявный барьер в конце</text><text class="t" x="10" y="39">T0</text><rect class="box" x="40" y="26" width="200" height="16"/><text class="ts tc" x="140" y="38">цикл 1</text><line class="dash" x1="240" y1="34" x2="290" y2="34"/><rect class="box3" x="296" y="26" width="180" height="16"/><text class="ts tc" x="386" y="38">цикл 2</text><text class="t" x="10" y="61">T1</text><rect class="box" x="40" y="48" width="140" height="16"/><text class="ts tc" x="110" y="60">цикл 1</text><line class="dash" x1="180" y1="56" x2="290" y2="56"/><rect class="box3" x="296" y="48" width="120" height="16"/><text class="ts tc" x="356" y="60">цикл 2</text><text class="t" x="10" y="83">T2</text><rect class="box" x="40" y="70" width="240" height="16"/><text class="ts tc" x="160" y="82">цикл 1</text><line class="dash" x1="280" y1="78" x2="290" y2="78"/><rect class="box3" x="296" y="70" width="100" height="16"/><text class="ts tc" x="346" y="82">цикл 2</text><rect class="hl" x="289" y="22" width="4" height="66"/><text class="tr" x="300" y="16">барьер</text><text class="tb" x="10" y="122">omp for nowait: барьера нет</text><text class="t" x="10" y="145">T0</text><rect class="box" x="40" y="132" width="200" height="16"/><text class="ts tc" x="140" y="144">цикл 1</text><rect class="box3" x="240" y="132" width="180" height="16"/><text class="ts tc" x="330" y="144">цикл 2</text><text class="t" x="10" y="167">T1</text><rect class="box" x="40" y="154" width="140" height="16"/><text class="ts tc" x="110" y="166">цикл 1</text><rect class="box3" x="180" y="154" width="120" height="16"/><text class="ts tc" x="240" y="166">цикл 2</text><text class="t" x="10" y="189">T2</text><rect class="box" x="40" y="176" width="240" height="16"/><text class="ts tc" x="160" y="188">цикл 1</text><rect class="box3" x="280" y="176" width="100" height="16"/><text class="ts tc" x="330" y="188">цикл 2</text><text class="ts" x="400" y="208">потоки не ждут друг друга</text></svg>

*Рис.: с барьером второй цикл начинается только после самого медленного потока, с nowait каждый поток идёт дальше сразу. Источник: своя схема*

## 6. `parallel for`: параллелизм циклов

```c
#pragma omp parallel for
for (i = 1; i < 13; i++) {
    c[i] = a[i] + b[i];
}
```
EN: *Parallelizing a for is easy. Loop scheduling can be influenced if necessary*

![parallel for: распределение итераций](img/08/parallel-for-fork-join.png)

*Рис.: parallel for делит 12 итераций между 3 потоками по 4, в конце неявный барьер (implicit barrier). Источник: слайды session9.pdf, с. 14*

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

<svg class="bd" viewBox="0 0 560 175" width="560" role="img" aria-label="reduction(+:ave)"><rect class="box" x="200" y="8" width="160" height="28"/><text class="t tc" x="280" y="27">ave = 0.0</text><line class="arr" x1="280" y1="36" x2="90" y2="62"/><rect class="box2" x="10" y="64" width="160" height="42"/><text class="t tc" x="90" y="82">T0: своя ave = 0</text><text class="ts tc" x="90" y="99">суммирует свою часть A</text><line class="arr" x1="280" y1="36" x2="280" y2="62"/><rect class="box2" x="200" y="64" width="160" height="42"/><text class="t tc" x="280" y="82">T1: своя ave = 0</text><text class="ts tc" x="280" y="99">суммирует свою часть A</text><line class="arr" x1="280" y1="36" x2="470" y2="62"/><rect class="box2" x="390" y="64" width="160" height="42"/><text class="t tc" x="470" y="82">T2: своя ave = 0</text><text class="ts tc" x="470" y="99">суммирует свою часть A</text><line class="arr" x1="90" y1="106" x2="220" y2="134"/><line class="arr" x1="280" y1="106" x2="280" y2="134"/><line class="arr" x1="470" y1="106" x2="340" y2="134"/><rect class="box3" x="150" y="136" width="260" height="28"/><text class="t tc" x="280" y="155">ave = ave₀ + ave₁ + ave₂</text></svg>

*Рис.: reduction(+:ave): у каждого потока своя копия с нулём, в конце копии складываются в общую ave. Источник: своя схема*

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

<svg class="bd" viewBox="0 0 600 200" width="600" role="img" aria-label="schedule static, dynamic, guided"><text class="ts tc" x="125" y="18">0</text><text class="ts tc" x="155" y="18">1</text><text class="ts tc" x="185" y="18">2</text><text class="ts tc" x="215" y="18">3</text><text class="ts tc" x="245" y="18">4</text><text class="ts tc" x="275" y="18">5</text><text class="ts tc" x="305" y="18">6</text><text class="ts tc" x="335" y="18">7</text><text class="ts tc" x="365" y="18">8</text><text class="ts tc" x="395" y="18">9</text><text class="ts tc" x="425" y="18">10</text><text class="ts tc" x="455" y="18">11</text><text class="ts tc" x="485" y="18">12</text><text class="ts tc" x="515" y="18">13</text><text class="ts tc" x="545" y="18">14</text><text class="ts tc" x="575" y="18">15</text><text class="t" x="10" y="46">static</text><rect class="box" x="110" y="28" width="120" height="26"/><text class="ts tc" x="170" y="46">T0</text><rect class="box2" x="230" y="28" width="120" height="26"/><text class="ts tc" x="290" y="46">T1</text><rect class="box3" x="350" y="28" width="120" height="26"/><text class="ts tc" x="410" y="46">T2</text><rect class="hl" x="470" y="28" width="120" height="26"/><text class="ts tc" x="530" y="46">T3</text><text class="t" x="10" y="80">static, 2</text><rect class="box" x="110" y="62" width="60" height="26"/><text class="ts tc" x="140" y="80">T0</text><rect class="box2" x="170" y="62" width="60" height="26"/><text class="ts tc" x="200" y="80">T1</text><rect class="box3" x="230" y="62" width="60" height="26"/><text class="ts tc" x="260" y="80">T2</text><rect class="hl" x="290" y="62" width="60" height="26"/><text class="ts tc" x="320" y="80">T3</text><rect class="box" x="350" y="62" width="60" height="26"/><text class="ts tc" x="380" y="80">T0</text><rect class="box2" x="410" y="62" width="60" height="26"/><text class="ts tc" x="440" y="80">T1</text><rect class="box3" x="470" y="62" width="60" height="26"/><text class="ts tc" x="500" y="80">T2</text><rect class="hl" x="530" y="62" width="60" height="26"/><text class="ts tc" x="560" y="80">T3</text><text class="t" x="10" y="114">dynamic, 2</text><rect class="box" x="110" y="96" width="60" height="26"/><text class="ts tc" x="140" y="114">T0</text><rect class="box2" x="170" y="96" width="60" height="26"/><text class="ts tc" x="200" y="114">T1</text><rect class="box3" x="230" y="96" width="60" height="26"/><text class="ts tc" x="260" y="114">T2</text><rect class="hl" x="290" y="96" width="60" height="26"/><text class="ts tc" x="320" y="114">T3</text><rect class="box2" x="350" y="96" width="60" height="26"/><text class="ts tc" x="380" y="114">T1</text><rect class="hl" x="410" y="96" width="60" height="26"/><text class="ts tc" x="440" y="114">T3</text><rect class="box" x="470" y="96" width="60" height="26"/><text class="ts tc" x="500" y="114">T0</text><rect class="box2" x="530" y="96" width="60" height="26"/><text class="ts tc" x="560" y="114">T1</text><text class="t" x="10" y="148">guided</text><rect class="box" x="110" y="130" width="120" height="26"/><text class="ts tc" x="170" y="148">T0</text><rect class="box2" x="230" y="130" width="90" height="26"/><text class="ts tc" x="275" y="148">T1</text><rect class="box3" x="320" y="130" width="90" height="26"/><text class="ts tc" x="365" y="148">T2</text><rect class="hl" x="410" y="130" width="60" height="26"/><text class="ts tc" x="440" y="148">T3</text><rect class="box" x="470" y="130" width="30" height="26"/><text class="ts tc" x="485" y="148">T0</text><rect class="box2" x="500" y="130" width="30" height="26"/><text class="ts tc" x="515" y="148">T1</text><rect class="box3" x="530" y="130" width="30" height="26"/><text class="ts tc" x="545" y="148">T2</text><rect class="hl" x="560" y="130" width="30" height="26"/><text class="ts tc" x="575" y="148">T3</text><text class="ts" x="10" y="188">сверху номер итерации; у dynamic распределение зависит от того, кто освободился (пример)</text></svg>

*Рис.: какие итерации из 16 достаются потокам T0–T3 при разных schedule: static делит заранее, dynamic и guided раздают по мере освобождения, у guided куски уменьшаются. Источник: своя схема*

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

<svg class="bd" viewBox="0 0 620 130" width="620" role="img" aria-label="single vs master"><text class="tb" x="10" y="18">single: любой поток + барьер</text><text class="tb" x="325" y="18">master: только T0, без барьера</text><text class="t" x="10" y="47">T0</text><rect class="box" x="40" y="34" width="90" height="16"/><line class="dash" x1="130" y1="42" x2="186" y2="42"/><rect class="box3" x="194" y="34" width="96" height="16"/><text class="t" x="10" y="71">T1</text><rect class="box" x="40" y="58" width="70" height="16"/><rect class="box2" x="110" y="58" width="75" height="16"/><text class="ts tc" x="147" y="70">single</text><rect class="box3" x="194" y="58" width="96" height="16"/><text class="t" x="10" y="95">T2</text><rect class="box" x="40" y="82" width="110" height="16"/><line class="dash" x1="150" y1="90" x2="186" y2="90"/><rect class="box3" x="194" y="82" width="96" height="16"/><rect class="hl" x="187" y="30" width="4" height="72"/><text class="ts tc" x="189" y="120">барьер</text><text class="t" x="325" y="47">T0</text><rect class="box" x="355" y="34" width="90" height="16"/><rect class="box2" x="445" y="34" width="80" height="16"/><text class="ts tc" x="485" y="46">master</text><rect class="box3" x="525" y="34" width="85" height="16"/><text class="t" x="325" y="71">T1</text><rect class="box" x="355" y="58" width="70" height="16"/><rect class="box3" x="425" y="58" width="85" height="16"/><text class="t" x="325" y="95">T2</text><rect class="box" x="355" y="82" width="110" height="16"/><rect class="box3" x="465" y="82" width="85" height="16"/><text class="ts" x="355" y="120">T1, T2 сразу идут дальше</text></svg>

*Рис.: single выполняет один любой поток, остальные ждут на барьере; master выполняет только T0, остальные не ждут. Источник: своя схема*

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

<svg class="bd" viewBox="0 0 560 235" width="560" role="img" aria-label="fib task tree"><line class="arr" x1="300" y1="36" x2="170" y2="63"/><line class="arr" x1="300" y1="36" x2="430" y2="63"/><line class="arr" x1="170" y1="91" x2="100" y2="118"/><line class="arr" x1="170" y1="91" x2="240" y2="118"/><line class="arr" x1="430" y1="91" x2="380" y2="118"/><line class="arr" x1="430" y1="91" x2="480" y2="118"/><line class="arr" x1="100" y1="146" x2="60" y2="173"/><line class="arr" x1="100" y1="146" x2="140" y2="173"/><rect class="box" x="260" y="10" width="80" height="26"/><text class="t tc" x="300" y="28">fib(4)</text><rect class="box" x="130" y="65" width="80" height="26"/><text class="t tc" x="170" y="83">fib(3)</text><rect class="box" x="390" y="65" width="80" height="26"/><text class="t tc" x="430" y="83">fib(2)</text><rect class="box" x="60" y="120" width="80" height="26"/><text class="t tc" x="100" y="138">fib(2)</text><rect class="box3" x="200" y="120" width="80" height="26"/><text class="t tc" x="240" y="138">fib(1)</text><rect class="box3" x="340" y="120" width="80" height="26"/><text class="t tc" x="380" y="138">fib(1)</text><rect class="box3" x="440" y="120" width="80" height="26"/><text class="t tc" x="480" y="138">fib(0)</text><rect class="box3" x="20" y="175" width="80" height="26"/><text class="t tc" x="60" y="193">fib(1)</text><rect class="box3" x="100" y="175" width="80" height="26"/><text class="t tc" x="140" y="193">fib(0)</text><text class="tr" x="350" y="28">taskwait: ждёт i и j</text><text class="ts tc" x="330" y="225">стрелка = новая task; задачи берут свободные потоки команды</text></svg>

*Рис.: дерево задач для fib(4): каждый вызов порождает две задачи, родитель ждёт их результата в taskwait. Источник: своя схема*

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
