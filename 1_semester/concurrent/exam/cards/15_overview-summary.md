# Карточки — Лекция 15: Overview and Summary

<details>
<summary><b>Q:</b> Which factors influence what is possible in parallel programming?</summary>

Три уровня:
- **Железо** (hardware): сколько ядер и процессоров, есть ли GPU или кластер.
- **ОС** (operating system): без её поддержки некоторые возможности (потоки, процессы) использовать трудно.
- **Язык**: поддерживает ли он возможности ОС, какие есть библиотеки и свои конструкции.

И почти всегда алгоритм или код приходится менять, чтобы получить выигрыш.

**EN:** There are a number of factors influencing what is possible. Hardware: multiple cores, multiple processors, GPU or cluster. Operating system: without OS support, the use of certain features is difficult. Programming language: support for OS features, availability of libraries and additional constructs. In most cases, some modification to existing algorithms or code is necessary in order to reap the benefits.

</details>

<details>
<summary><b>Q:</b> Multithreading vs multiprocessing: what is the difference?</summary>

- **Потоки** работают внутри одного процесса и **делят память** (shared data). Создать поток дёшево.
- **Процессы** изолированы, у каждого **своя память** (distributed memory). Создать процесс дороже, общаться надо сообщениями или копированием.
- Оба варианта — **MIMD** по Флинну.
- Разделение памяти между процессами — **ограничение ОС**: физически одна машина обычно имеет общую память.
- Примеры: потоки — Java, pthreads, Python threading (с GIL); процессы — Python multiprocessing, `fork()` в C.

**EN:** Threads run concurrently, possibly in parallel, within one process, and creating them is cheap compared to creating processes. Both are examples of the multiple instructions, multiple data type of parallelism. Multithreading is mostly a shared data approach, while multiprocessing is distributed memory. Note this is an OS restriction, technically single machines are typically shared data. In Python multiprocessing is an alternative to multithreading because of the GIL.

</details>

<details>
<summary><b>Q:</b> Explain what fork() does in C.</summary>

`fork()` создаёт **копию текущего процесса**: все переменные, счётчик команд (program counter) и прочее копируются. После вызова работают два процесса: в ребёнке `fork()` вернул **0**, в родителе — **pid ребёнка**, поэтому по этому значению код расходится на две ветки. Родитель может дождаться ребёнка через `waitpid`. Память после этого не общая, у каждого своя копия.

В Java прямого аналога нет: там для этого рекомендуют потоки.

**EN:** Multiprocessing is a classic option in C using the fork() command. Fork() produces a copy of the current process with all variables, program counter etc. copied. In the child process fork returns 0, in the parent it returns the child's pid, and the parent can wait for the child with waitpid. There is no equivalent in Java directly: it really is C style, and Java recommends threads for this purpose.

</details>

<details>
<summary><b>Q:</b> Why is functional programming well suited for parallelization?</summary>

Главный принцип — **нет побочных эффектов** (no side effects): функция не меняет общее состояние, а только возвращает результат. Значит, её вызовы на разных данных можно выполнять **в любом порядке и одновременно**, без блокировок и без гонок.

Видели это на Java streams (`parallelStream`) и в Scala (`.par`, Future).

**EN:** Due to the "no side effects" paradigm, functional programming is very suitable for parallelization: functions do not modify shared state, so they can be applied to different data at the same time without synchronization. We have seen this with streams, and functional languages such as Scala make use of that.

</details>

<details>
<summary><b>Q:</b> Explain GPU programming: what kind of parallelism is it, and CUDA vs OpenCL?</summary>

- GPU — инструмент для **SIMD** (single instruction, multiple data): одна и та же операция над огромным числом элементов. Применения: шейдеры в играх, нейронные сети. Предшественники — векторные компьютеры, есть ещё FPGA.
- **CUDA** — только для чипов Nvidia. **OpenCL** — для многих платформ, код **переносимый**.
- Обе заявляют преимущество в скорости, согласия, какая проще, нет. Обе доступны из C, C++, Fortran, Rust, Python. Для OpenCL в целом есть больше.
- Это **другой стиль** программирования, чем всё остальное в курсе.

**EN:** GPUs are a widely available tool for single instruction, multiple data programming, used for shaders in computer games and for neural networks. The main libraries are CUDA for Nvidia chips only and OpenCL for a number of platforms. Performance advantages are claimed by both and there is no agreement on which is easier to use, but OpenCL code is portable. GPU programming is a different style than the rest of the module.

</details>

<details>
<summary><b>Q:</b> What is MPI and when is it needed?</summary>

Когда одной машины мало, нужен **кластер** — среда с **распределённой памятью**. **MPI** (Message Passing Interface) — главный стандарт **обмена сообщениями** (message passing) для неё. Реализации: Open MPI, MPICH. Работает с C/C++/Fortran, есть привязки для Java, Python.

Каждый процесс знает свой номер (**rank**) и общее число процессов (**size**). Данные передаются явно: `MPI_Send` у одного, `MPI_Recv` у другого. MPI даёт общение и синхронизацию между процессами. Работает и на одной машине.

**EN:** If we need more power than a single machine, cluster machines are unavoidable, and they represent a distributed memory environment. Message Passing Interface (MPI) is the most prominent standard for handling message passing in such an environment, with implementations such as Open MPI or MPICH. It can be used with C, C++ and Fortran, with bindings for Java and Python, and offers communication and synchronization between processes, for example process 0 calls MPI_Send and process 1 calls MPI_Recv. The same techniques can also be used on single machines.

</details>

<details>
<summary><b>Q:</b> What is the actor model?</summary>

**Актор** — вычислительная сущность, которая **получает и отправляет сообщения** и **действует в ответ** на них. Модель пришла из телекоммуникаций и языка **Erlang**. **Akka** — набор инструментов на акторах для Java и Scala на JVM, есть также akka.NET и pykka.

**[доп.]** У актора своё состояние и очередь сообщений (mailbox), сообщения обрабатываются по одному. Общей изменяемой памяти нет, поэтому блокировки не нужны.

**EN:** Actors are computational entities that can receive and send messages and act accordingly. The model has its origin in telecommunications and the Erlang language. Akka is an actor-based toolkit and runtime for Java and Scala on the JVM, and there are also akka.NET and pykka.

</details>

<details>
<summary><b>Q:</b> What are Apache Spark and Apache Hadoop?</summary>

- **Spark** основан на **RDD** (resilient distributed dataset): неизменяемое (read-only) множество данных, **распределённое по кластеру** и хранимое устойчиво к сбоям (fault-tolerant). К нему применяют операции. Поддерживает Scala, Java, SQL, R, Python; MLlib — машинное обучение поверх Spark.
- **Hadoop** — распределённый **MapReduce**: map обрабатывает части данных на разных машинах, reduce сворачивает результаты по ключу.

**EN:** Apache Spark is based on the resilient distributed dataset (RDD), a read-only multiset of data items distributed over a cluster of machines that is maintained in a fault-tolerant way, and operations can then be applied to those datasets. It has built-in support for Scala, Java, SQL, R and Python, and the MLlib library enables machine learning on top of Spark. Apache Hadoop is distributed MapReduce.

</details>

<details>
<summary><b>Q:</b> We have seen a number of programming languages in this module. What are their differences and similarities?</summary>

Сравнивать можно по осям:
- **синтаксис**;
- **парадигма**: ООП (Java), функциональная (Scala), мультипарадигменные;
- **компилируемый / VM / интерпретируемый**: C++ и Rust компилируются, Java и Scala работают на JVM, Python интерпретируется;
- **типизация**: строгая, слабая, без типов;
- **поддержка конкурентности**: потоки есть почти везде (в Python ограничены GIL), OpenMP — прагмы над C/C++, OpenCL — GPU, Scala — Future и функциональный стиль, Rust — проверки компилятора;
- **наличие библиотек**.

Общее: гонки возможны в любом языке, и почти везде есть потоки, блокировки и Future.

**EN:** Languages differ in syntax, programming paradigms, whether they are compiled, run on a VM or interpreted, whether they are strongly typed, weakly typed or untyped, their concurrency support and the availability of libraries. Threads are well supported in Java, Python has multithreading limited by the GIL, C++ has a threading library since C++11 with mutexes, semaphores, atomic variables and futures, and Rust has threads too. Race conditions can occur in any language.

</details>
