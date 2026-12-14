# Лекция 15: Обзор и итоги курса (Overview and Summary)

Слайды: session14.pdf

(На слайдах заголовок «Week 14: Overview and Summary», Stefan Kuhn. Это итоговая лекция: повторение всего курса и короткий обзор того, что за его пределами: MPI, акторы, Spark, Hadoop.)

Пометка **[доп.]** означает короткое уточнение не со слайдов.

---

## 1. Повторение: зачем всё это

- **Распараллеливание** (parallelization) может **ускорить** выполнение программ.
  - EN: *Parallelization can speed up the execution of programs.*
- Ещё одна причина — чтобы **интерфейс не подвисал** (user interface остаётся отзывчивым), пока где-то идёт долгая работа.
  - EN: *It can also be important to keep user interfaces fluent.*
- Помогает параллелизм **по данным** (data parallelism) и/или **по коду** (code parallelism).
- Почти всегда **существующий алгоритм или код приходится менять**, чтобы получить выигрыш: «просто запустить на большем числе ядер» не работает.
  - EN: *In most cases, there is some modification to existing algorithms or code necessary in order to reap the benefits.*

## 2. От чего зависит, что вообще возможно

Три уровня, и каждый ограничивает следующий:

| Уровень | Что важно |
|---|---|
| **Железо** (hardware) | несколько ядер, несколько процессоров, GPU, кластер (cluster) |
| **Операционная система** (OS) | без поддержки ОС некоторые возможности использовать трудно (например, потоки и процессы создаёт ОС) |
| **Язык программирования** | поддерживает ли он возможности ОС, есть ли библиотеки, есть ли свои конструкции (например, `synchronized`, `async`/`await`, прагмы OpenMP) |

- EN: *There are a number of factors influencing what is possible: hardware (multiple cores, multiple processors, GPU, cluster), operating system (without OS support, the use of certain features is difficult) and programming language (support for OS features, availability of libraries, additional constructs).*

## 3. Потоки (threading)

- Потоки работают **конкурентно** (и, возможно, параллельно) **внутри одного процесса**.
  - EN: *Threads run concurrently (possibly in parallel) within one process.*
- Создать и запустить поток **дёшево** по сравнению с созданием процесса.
  - EN: *Creating and starting threads is cheap compared to creating and starting processes.*
- В POSIX-совместимых ОС потоки устроены **одинаково** (uniform).
- По языкам:
  - **Java** — потоки поддержаны хорошо: напрямую, через **Executors** или **Fork/Join**.
  - **Python** — многопоточность есть, но её ограничивает **GIL** (Global Interpreter Lock).
  - **C/C++** — потоки можно создавать через системные функции (pthreads).
  - **C++11** добавил **свою библиотеку потоков** (threading library): там есть **мьютексы, семафоры, атомарные переменные** (mutexes, semaphores, atomic variables) и **futures**.
  - **Rust** — потоки тоже есть.
  - EN: *Threads are well supported in Java. Threads can be used directly, or with the help of Executors or the Fork/Join framework. Python has multithreading, but it is limited by the Global Interpreter Lock. C++ has a new threading library from C++ 11, which also offers mutexes, semaphores, atomic variables and futures. In Rust, threads can also be used.*
- **Состояние гонки (race condition) может возникнуть в любом языке.**
  - EN: *Race conditions can occur in any language.*
- **[доп.]** В Safe Rust невозможны именно гонки данных (data races) в памяти. Логические гонки (race conditions) и deadlock возможны и там (см. лекцию 14).

## 4. OpenMP

- **OpenMP** (Open Multi-Processing) — это API для многопоточного программирования **с общей памятью** (shared-memory multithreading) на C, C++ и Fortran. Работает на многих платформах.
  - EN: *OpenMP is an application programming interface (API) that supports multi-platform shared-memory multithreading programming in C, C++, and Fortran.*
- Программируют в основном **директивами препроцессора** (preprocessor directives), то есть `#pragma omp ...`.
- На что обращать внимание — **почти то же самое, что в Java**: гонки, общие и приватные переменные, синхронизация.
  - EN: *Things to watch out for are very similar to what we have seen in Java.*

## 5. Функциональное программирование

- Из-за принципа **«нет побочных эффектов»** (no side effects) функциональное программирование **очень хорошо подходит для распараллеливания**: если функция не меняет общее состояние, её вызовы можно выполнять в любом порядке и одновременно.
  - EN: *Due to the "no side effects" paradigm, functional programming is very suitable for parallelization.*
- Мы видели это на **потоках данных Java** (streams), а функциональные языки, например **Scala**, этим пользуются.

## 6. Многопроцессность (multiprocessing)

- В Python мы видели **multiprocessing** как альтернативу потокам (обход GIL). Её недостаток (процессы тяжелее, нет общей памяти) **на практике может быть не так важен**.
  - EN: *In Python, we have seen multiprocessing as an alternative to multithreading. The disadvantage may not be so relevant in practice.*
- Ещё есть **AsyncIO**: задачи выполняются, пока другая задача спит или ждёт ввода-вывода (I/O).
- **Классический вариант в C — вызов `fork()`.** Он создаёт **копию текущего процесса**: все переменные, счётчик команд (program counter) и прочее копируются.
  - EN: *Multiprocessing is also a classic option in C using the fork() command. Fork() produces a copy of the current process with all variables, program counter etc. copied.*

```c
pid_t pid = fork();
if (pid == 0) {
    printf("Hello from the child process!\n");
    exit(0);
} else {
    waitpid(pid, NULL, 0);
    printf("The child process has exited. Hello from the parent!\n");
}
```

- `fork()` возвращает **0 в дочернем процессе** и **номер (pid) ребёнка в родителе**. Поэтому после одного вызова код идёт двумя путями. Родитель ждёт ребёнка через `waitpid`.

<svg class="bd" viewBox="0 0 640 170" width="640" role="img" aria-label="fork copies the process"><rect x="20" y="60" width="150" height="50" rx="6" class="box"/><text x="95" y="82" class="t tc tb">процесс</text><text x="95" y="100" class="ts tc">вызывает fork()</text><line x1="170" y1="78" x2="290" y2="40" class="arr"/><line x1="170" y1="92" x2="290" y2="130" class="arr"/><rect x="295" y="15" width="200" height="50" rx="6" class="box"/><text x="395" y="37" class="t tc tb">родитель</text><text x="395" y="55" class="ts tc">fork() вернул pid ребёнка</text><rect x="295" y="105" width="200" height="50" rx="6" class="box3"/><text x="395" y="127" class="t tc tb">ребёнок (копия)</text><text x="395" y="145" class="ts tc">fork() вернул 0</text><line x1="395" y1="105" x2="395" y2="65" class="dash"/><text x="520" y="40" class="ts">waitpid: ждёт</text><text x="520" y="130" class="ts">своя копия памяти</text><text x="520" y="88" class="ts">память не общая</text></svg>

*Рис.: fork() делает копию процесса, дальше родитель и ребёнок работают отдельно, каждый со своими переменными. Источник: своя схема по слайду 10*

- **В Java прямого аналога нет**: это стиль C, а Java для такой задачи рекомендует потоки.
  - EN: *There is no equivalent in Java directly. It really is C style, Java recommends threads for this purpose.*

## 7. Многопроцессность против многопоточности

- Оба варианта — это **MIMD** (multiple instructions, multiple data) по классификации Флинна.
  - EN: *Both are examples for the multiple data-multiple instructions type of parallelism.*
- **Многопоточность** — в основном подход **с общими данными** (shared data).
- **Многопроцессность** — это **распределённая память** (distributed memory): у каждого процесса своя.
  - EN: *Multithreading is mostly a shared data approach. Multiprocessing is distributed memory.*
- Важно: это **ограничение ОС**, а не железа. Физически одна машина обычно имеет общую память, просто ОС изолирует процессы друг от друга.
  - EN: *Note this is an OS restriction, technically single machines are typically shared data.*

| | Потоки (multithreading) | Процессы (multiprocessing) |
|---|---|---|
| Память | общая (shared data) | у каждого своя (distributed memory) |
| Стоимость создания | дешёво | дороже |
| Общение | через общие переменные + синхронизация | через сообщения, очереди, копирование |
| Пример в курсе | Java Thread, pthreads, Python threading, Rust | Python multiprocessing, `fork()` в C |

## 8. GPU

- GPU — широко доступный инструмент для программирования в стиле **SIMD** (single instruction, multiple data).
  - EN: *GPUs are a widely available tool for single instruction - multiple data programming.*
- Применения: **шейдеры** (shaders) в играх, **нейронные сети** (neural networks). Предшественники — **векторные компьютеры** (vector computers). Есть и другие устройства, например **FPGA**.
- Главные библиотеки: **CUDA** (только для чипов Nvidia) и **OpenCL** (для многих платформ). Обе заявляют преимущество в скорости, и **нет согласия, какая проще**. Код OpenCL **переносимый** (portable).
  - EN: *The main ones are CUDA for Nvidia chips only and OpenCL for a number of platforms. Performance advantages are claimed by both. There also seems to be no agreement on which is easier to use. OpenCL code is portable.*
- И CUDA, и OpenCL можно использовать из C, C++, Fortran, Rust, Python (для OpenCL — **PyOpenCL**), есть проекты для Java, Perl, R. **Для OpenCL в целом есть больше**, чем для CUDA.
- Программирование GPU — **другой стиль**, чем всё остальное в курсе. По мнению лектора, для него лучше подходит язык вроде **C++**.
  - EN: *GPU programming is a different style than what else we did. A language like C++ seems a lot more suitable for it.*

## 9. Кластеры и MPI

- До сих пор мы работали на **одной машине**. Если нужно ещё больше мощности, без **кластера** (cluster) не обойтись. Кластер — это среда с **распределённой памятью** (distributed memory).
  - EN: *So far, we were dealing with single machines. If we need even more power, at some point, cluster machines are unavoidable. They represent a distributed memory environment.*
- Те же техники можно применять и **на одной машине**, как альтернативу всему, что было раньше.
- **MPI** (Message Passing Interface) — **главный стандарт обмена сообщениями** (message passing) в такой среде. Реализации: **Open MPI**, **MPICH**. Работает с C/C++/Fortran, есть привязки (bindings) для Java, Python и других. MPI даёт **общение и синхронизацию между процессами**. Есть и другие системы, например **Parallel Virtual Machine** (PVM).
  - EN: *Message Passing Interface (MPI) is the most prominent standard for handling message passing in such an environment. MPI offers communication and synchronization between processes.*
- Каждый процесс знает свой номер (**rank**) и общее число процессов (**size**). Данные передаются явно: один делает `MPI_Send`, другой `MPI_Recv`.

```c
int world_rank;
MPI_Comm_rank(MPI_COMM_WORLD, &world_rank);
int number;
if (world_rank == 0) {
    number = -1;
    MPI_Send(&number, 1, MPI_INT, 1, 0, MPI_COMM_WORLD);
} else if (world_rank == 1) {
    MPI_Recv(&number, 1, MPI_INT, 0, 0, MPI_COMM_WORLD, MPI_STATUS_IGNORE);
    printf("Process 1 received number %d from process 0\n", number);
}
```

<svg class="bd" viewBox="0 0 640 150" width="640" role="img" aria-label="MPI send and receive"><rect x="20" y="40" width="200" height="70" rx="6" class="box"/><text x="120" y="64" class="t tc tb">процесс rank 0</text><text x="120" y="84" class="ts tc">своя память: number = -1</text><text x="120" y="100" class="ts tc">MPI_Send(..., to 1)</text><rect x="420" y="40" width="200" height="70" rx="6" class="box3"/><text x="520" y="64" class="t tc tb">процесс rank 1</text><text x="520" y="84" class="ts tc">своя память</text><text x="520" y="100" class="ts tc">MPI_Recv(..., from 0)</text><line x1="220" y1="75" x2="415" y2="75" class="arr"/><text x="318" y="66" class="ts tc">сообщение: -1</text><text x="320" y="135" class="ts tc">общей памяти нет: процессы могут быть на разных машинах кластера</text></svg>

*Рис.: в MPI процессы не делят память и обмениваются только явными сообщениями. Источник: своя схема по слайду 19*

- Подробно MPI разбирают в курсе **MTAT.08.020 Parallel Computing**.

## 10. Другие подходы

### Акторы (actors)
- **Актор** — вычислительная сущность, которая **получает и отправляет сообщения** и **действует в ответ** на них.
  - EN: *Actors: computational entities that can receive and send messages and act accordingly.*
- Модель пришла из **телекоммуникаций** и языка **Erlang**.
- **Akka** — набор инструментов и среда выполнения на основе акторов (actor-based toolkit and runtime) для Java и Scala на JVM. Есть также **akka.NET** и **pykka** (Python).
- **[доп.]** У каждого актора своё состояние и очередь входящих сообщений (mailbox). Сообщения он обрабатывает по одному, поэтому блокировки внутри актора не нужны.

### Apache Spark
- Основан на **RDD** (resilient distributed dataset): это **неизменяемое** (read-only) множество данных, **распределённое по кластеру** и хранимое **устойчиво к сбоям** (fault-tolerant). К таким наборам применяют операции.
  - EN: *Apache Spark: Based on the resilient distributed dataset (RDD), a read-only multiset of data items distributed over a cluster of machines, that is maintained in a fault-tolerant way. Operations can then be applied to those datasets.*
- Встроенная поддержка Scala, Java, SQL, R, Python, сторонняя для .NET. Библиотека **MLlib** — машинное обучение поверх Spark.

### Apache Hadoop
- Распределённый **MapReduce**: данные разбиваются по машинам, на каждой части выполняется **map**, затем результаты группируются по ключу и сворачиваются в **reduce**.
  - EN: *Apache Hadoop: Distributed MapReduce.*

<svg class="bd" viewBox="0 0 640 170" width="640" role="img" aria-label="MapReduce"><text x="60" y="18" class="ts tc tb">данные</text><text x="250" y="18" class="ts tc tb">map</text><text x="420" y="18" class="ts tc tb">группировка по ключу</text><text x="575" y="18" class="ts tc tb">reduce</text><rect x="20" y="30" width="80" height="30" class="box"/><text x="60" y="50" class="ts tc">часть 1</text><rect x="20" y="70" width="80" height="30" class="box"/><text x="60" y="90" class="ts tc">часть 2</text><rect x="20" y="110" width="80" height="30" class="box"/><text x="60" y="130" class="ts tc">часть 3</text><rect x="200" y="30" width="100" height="30" class="box2"/><text x="250" y="50" class="ts tc">map</text><rect x="200" y="70" width="100" height="30" class="box2"/><text x="250" y="90" class="ts tc">map</text><rect x="200" y="110" width="100" height="30" class="box2"/><text x="250" y="130" class="ts tc">map</text><line x1="100" y1="45" x2="195" y2="45" class="arr"/><line x1="100" y1="85" x2="195" y2="85" class="arr"/><line x1="100" y1="125" x2="195" y2="125" class="arr"/><line x1="300" y1="45" x2="375" y2="60" class="arr"/><line x1="300" y1="85" x2="375" y2="65" class="arr"/><line x1="300" y1="85" x2="375" y2="110" class="arr"/><line x1="300" y1="125" x2="375" y2="115" class="arr"/><rect x="380" y="45" width="85" height="30" class="box"/><text x="422" y="65" class="ts tc">ключ A</text><rect x="380" y="95" width="85" height="30" class="box"/><text x="422" y="115" class="ts tc">ключ B</text><line x1="465" y1="60" x2="530" y2="60" class="arr"/><line x1="465" y1="110" x2="530" y2="110" class="arr"/><rect x="535" y="45" width="80" height="30" class="box3"/><text x="575" y="65" class="ts tc">итог A</text><rect x="535" y="95" width="80" height="30" class="box3"/><text x="575" y="115" class="ts tc">итог B</text><text x="320" y="162" class="ts tc">map и reduce идут параллельно на многих машинах</text></svg>

*Рис.: MapReduce: каждая часть данных обрабатывается map отдельно, затем результаты собираются по ключу и сворачиваются reduce. Источник: своя схема [доп.], на слайде 23 только ссылка на Википедию*

## 11. Чем отличаются языки программирования

Вопрос на слайде: «Мы видели много языков. Какие различия и сходства вы можете назвать?» Ответ лектора — по каким осям сравнивать:

- **Синтаксис** (syntax).
- **Парадигмы программирования** (programming paradigms): императивная, объектно-ориентированная, функциональная.
- **Компилируемый / на виртуальной машине / интерпретируемый** (compiled / VM / interpreted): C++ и Rust компилируются в машинный код, Java и Scala работают на JVM, Python интерпретируется **[доп.]**.
- **Типизация** (strongly typed / weakly typed / untyped).
- **Поддержка конкурентности** (concurrency support).
- **Наличие библиотек** (availability of libraries).
  - EN: *Syntax, programming paradigms, compiled/VM/interpreted, strongly typed/weakly typed/untyped, concurrency support, availability of libraries.*

Подробное сравнение конкурентности по всем языкам курса — в последнем разделе страницы («Сравнение языков курса»).

## 12. Итоги

| Подход | Память | Где в курсе / на слайдах |
|---|---|---|
| Потоки (threads) | общая | Java, C/C++ (pthreads, C++11), Python (GIL), Rust |
| OpenMP | общая | C, C++, Fortran, прагмы |
| Функциональный стиль | неизменяемые данные | Java streams, Scala |
| Процессы (multiprocessing, `fork()`) | у каждого своя | Python, C |
| asyncio | один поток | Python |
| GPU (SIMD) | память устройства | OpenCL, CUDA |
| MPI | распределённая, сообщения | кластеры, C/C++/Fortran |
| Акторы | своё состояние, сообщения | Erlang, Akka, akka.NET, pykka |
| Spark, Hadoop | распределённые данные | RDD, MapReduce |
