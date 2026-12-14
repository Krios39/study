# Сравнение языков курса: как устроена конкурентность (concurrency) и что есть в каждом языке

Сводка по лекциям 04–15: Java, C++ с OpenMP, OpenCL, Python, Scala с Akka, Rust. Одна и та же идея в разных языках стоит в одной строке таблицы, чтобы было видно, что это «то же самое, только другим синтаксисом». Прочерк «—» значит, что в курсе этого не было. Пометка **[доп.]** — уточнение не со слайдов.

---

## 1. Четыре большие идеи и кто их использует

Почти всё в курсе сводится к четырём способам организовать параллельную работу. Каждый язык умеет несколько из них.

<svg class="bd" viewBox="0 0 830 246" width="830" role="img" aria-label="four concurrency models across languages"><rect x="10" y="10" width="185" height="46" rx="6" class="box"/><text x="102" y="30" class="t tc tb">Потоки + общая память</text><text x="102" y="47" class="ts tc">shared memory threads</text><line x1="195" y1="33" x2="207" y2="33" class="arr"/><rect x="212" y="13" width="118" height="40" rx="5" class="box"/><text x="271" y="29" class="ts tc tb">Java</text><text x="271" y="45" class="ts tc">synchronized, Lock</text><rect x="336" y="13" width="118" height="40" rx="5" class="box"/><text x="395" y="29" class="ts tc tb">C++</text><text x="395" y="45" class="ts tc">OpenMP, pthreads</text><rect x="460" y="13" width="118" height="40" rx="5" class="box"/><text x="519" y="29" class="ts tc tb">Python</text><text x="519" y="45" class="ts tc">threading + GIL</text><rect x="584" y="13" width="118" height="40" rx="5" class="box"/><text x="643" y="29" class="ts tc tb">Scala</text><text x="643" y="45" class="ts tc">потоки JVM</text><rect x="708" y="13" width="118" height="40" rx="5" class="box"/><text x="767" y="29" class="ts tc tb">Rust</text><text x="767" y="45" class="ts tc">Arc&lt;Mutex&lt;T&gt;&gt;</text><rect x="10" y="68" width="185" height="46" rx="6" class="box3"/><text x="102" y="88" class="t tc tb">Параллелизм по данным</text><text x="102" y="105" class="ts tc">data parallelism</text><line x1="195" y1="91" x2="207" y2="91" class="arr"/><rect x="212" y="71" width="118" height="40" rx="5" class="box3"/><text x="271" y="87" class="ts tc tb">Java</text><text x="271" y="103" class="ts tc">parallelStream()</text><rect x="336" y="71" width="118" height="40" rx="5" class="box3"/><text x="395" y="87" class="ts tc tb">C++</text><text x="395" y="103" class="ts tc">omp parallel for</text><rect x="460" y="71" width="118" height="40" rx="5" class="box3"/><text x="519" y="87" class="ts tc tb">OpenCL</text><text x="519" y="103" class="ts tc">kernel, NDRange</text><rect x="584" y="71" width="118" height="40" rx="5" class="box3"/><text x="643" y="87" class="ts tc tb">Python</text><text x="643" y="103" class="ts tc">Pool.map</text><rect x="708" y="71" width="118" height="40" rx="5" class="box3"/><text x="767" y="87" class="ts tc tb">Scala</text><text x="767" y="103" class="ts tc">.par</text><rect x="10" y="126" width="185" height="46" rx="6" class="box2"/><text x="102" y="146" class="t tc tb">Результат позже</text><text x="102" y="163" class="ts tc">Future / async</text><line x1="195" y1="149" x2="207" y2="149" class="arr"/><rect x="212" y="129" width="118" height="40" rx="5" class="box2"/><text x="271" y="145" class="ts tc tb">Java</text><text x="271" y="161" class="ts tc">CompletableFuture</text><rect x="336" y="129" width="118" height="40" rx="5" class="box2"/><text x="395" y="145" class="ts tc tb">Python</text><text x="395" y="161" class="ts tc">asyncio, Future</text><rect x="460" y="129" width="118" height="40" rx="5" class="box2"/><text x="519" y="145" class="ts tc tb">Scala</text><text x="519" y="161" class="ts tc">Future, Promise</text><rect x="584" y="129" width="118" height="40" rx="5" class="box2"/><text x="643" y="145" class="ts tc tb">Rust</text><text x="643" y="161" class="ts tc">async / await</text><rect x="708" y="129" width="118" height="40" rx="5" class="box2"/><text x="767" y="145" class="ts tc tb">OpenCL</text><text x="767" y="161" class="ts tc">events</text><rect x="10" y="184" width="185" height="46" rx="6" class="hl"/><text x="102" y="204" class="t tc tb">Обмен сообщениями</text><text x="102" y="221" class="ts tc">message passing</text><line x1="195" y1="207" x2="207" y2="207" class="arr"/><rect x="212" y="187" width="118" height="40" rx="5" class="hl"/><text x="271" y="203" class="ts tc tb">Java</text><text x="271" y="219" class="ts tc">bounded buffer</text><rect x="336" y="187" width="118" height="40" rx="5" class="hl"/><text x="395" y="203" class="ts tc tb">Python</text><text x="395" y="219" class="ts tc">multiprocessing</text><rect x="460" y="187" width="118" height="40" rx="5" class="hl"/><text x="519" y="203" class="ts tc tb">Scala</text><text x="519" y="219" class="ts tc">Akka Streams</text><rect x="584" y="187" width="118" height="40" rx="5" class="hl"/><text x="643" y="203" class="ts tc tb">Rust</text><text x="643" y="219" class="ts tc">каналы mpsc</text></svg>

*Рис.: четыре модели конкурентности и инструменты каждого языка для них. Источник: своя схема по лекциям 04–14*

- **Потоки над общей памятью** (shared memory threads): несколько потоков читают и пишут одни и те же данные, поэтому нужны блокировки. Самый «низкий» уровень, самые частые ошибки (race condition, deadlock).
- **Параллелизм по данным** (data parallelism): одна и та же операция над разными кусками данных. Программист говорит «сделай это для всех элементов», распределение делает библиотека или железо.
- **Результат позже** (Future / async): запустили работу, получили объект-заместитель, забрали результат потом. Хорошо для I/O и для цепочек асинхронных шагов.
- **Обмен сообщениями** (message passing): у каждого свои данные, общаются передачей значений. Общей изменяемой памяти нет, значит меньше гонок.

## 2. Общая картина: модель исполнения

| | Java | C++ / OpenMP | OpenCL | Python | Scala / Akka | Rust |
|---|---|---|---|---|---|---|
| **Главная модель** | потоки ОС над общей памятью, плюс пулы и fork/join | fork-join: главный поток раздаёт работу команде потоков (team) | host на CPU запускает kernel на тысячах work-items на GPU | потоки (I/O), процессы (CPU), asyncio (одиночный поток с event loop) | JVM-потоки, Future на ExecutionContext, функциональный стиль, Akka Streams | потоки ОС, каналы, общий `Arc<Mutex<T>>`, async/await |
| **Кто решает, когда работает поток** | ОС (потоки Java = потоки ОС), вытесняющая многозадачность (pre-emptive) | ОС; итерации между потоками раздаёт runtime OpenMP (schedule) | железо и драйвер GPU: work-items идут группами (wavefront) | ОС, но байткод одновременно исполняет только поток с GIL; в asyncio — сама программа (cooperative) в точках `await` | как в Java: ОС; ExecutionContext выбирает поток из пула | ОС для потоков; для async — исполнитель (runtime) в точках `.await` |
| **Есть ли настоящий параллелизм на CPU** | да | да | да, на GPU (или другом устройстве) | у потоков нет из-за GIL, у процессов (multiprocessing) да | да | да |
| **Общая память** | да, heap общий для всех потоков | да, переменные `shared` по умолчанию | несколько регионов: global, constant, local, private | у потоков да, у процессов нет (у каждого своя память) | да (JVM), но стиль поощряет неизменяемые данные | да, но только через типы, которые компилятор разрешает делить |
| **Защита от гонок** | на программисте: synchronized, locks, volatile | на программисте: critical, atomic, reduction, private | на программисте: barrier, atomic-функции | на программисте: Lock (GIL не делает `+=` атомарным) | на программисте, но неизменяемость (immutability) помогает | **компилятор**: гонки данных (data races) в Safe Rust невозможны |

## 3. Как запустить параллельную работу

| Идея | Java | C++ / OpenMP | OpenCL | Python | Scala / Akka | Rust |
|---|---|---|---|---|---|---|
| **Поток вручную** | `new Thread(runnable).start()`, `join()` | pthreads; с C++11 своя библиотека потоков (лекция 15); в практике курса — OpenMP | — (потоков нет, есть work-items) | `threading.Thread(target=f).start()`, `join()` | Java-потоки (Scala на JVM) | `thread::spawn(move ...)`, `handle.join()` |
| **Пул потоков** (thread pool) | `ExecutorService`, `Executors.newFixedThreadPool(n)` | команда потоков OpenMP создаётся на `#pragma omp parallel` | — | `ThreadPoolExecutor`, `ProcessPoolExecutor`, `multiprocessing.Pool` | Java-executors или `ExecutionContext.global` (ForkJoinPool) | — |
| **Задача с результатом** | `Callable` + `submit` → `Future` | `#pragma omp task` + `taskwait` | kernel пишет результат в буфер | `executor.submit(f)` → `Future` | `Future { ... }` | `async`-блок → future; поток возвращает значение через `join()` |
| **Разделяй и властвуй** (fork/join) | `ForkJoinPool`, `RecursiveTask`, work stealing | рекурсивные `omp task` | — | — | ForkJoinPool под ExecutionContext | — |
| **Цикл по данным параллельно** | `parallelStream()` (внутри fork/join) | `#pragma omp parallel for` + `schedule` | kernel на каждый элемент, NDRange | `pool.map(f, data)` | `list.par.map(f)`, `ParVector` | — |
| **Свёртка** (reduction) | `stream.reduce(...)` (операция должна быть ассоциативной) | `reduction(+:sum)` | — (вручную через local memory и barrier) **[доп.]** | — | `par` + `reduce`/`sum` **[доп.]** | — |
| **Независимые блоки** | разные задачи в executor | `#pragma omp sections` | несколько kernels в очереди | `asyncio.gather(...)` | несколько Future | `trpl::join(fut1, fut2)` |

## 4. Результат позже: Future, Promise, async/await

Везде одна идея: **объект-заместитель для результата, который ещё считается**. Отличаются в основном тем, как результат забирают: блокирующим ожиданием, колбэком или `await`.

| Идея | Java | Python | Scala | Rust | OpenCL |
|---|---|---|---|---|---|
| **Future** | `Future<V>`: `get()` блокирует, `isDone()` | `concurrent.futures.Future`: `result()`; в asyncio — Task | `Future[T]`: `isCompleted`, `value`, `Await.result` | future: значение, готовое позже | event: «команда в очереди завершилась» |
| **Колбэк по готовности** | `CompletableFuture.thenAccept(...)` | `add_done_callback` **[доп.]** | `onComplete { case Success / Failure }` | — | ожидание событий (`clWaitForEvents`) **[доп.]** |
| **Цепочки и композиция** | `thenApply`, `thenCompose`, `thenCombine`, `allOf` | `asyncio.gather` | `map`, `flatMap`, `for`-comprehension | `trpl::join` | список событий-зависимостей у команды |
| **Promise** (кто-то завершает вручную) | `CompletableFuture.complete(v)` | — | `Promise[T]`: `success`, `failure`, `tryComplete` | — | — |
| **async / await** | — (вместо этого virtual threads, Project Loom) | `async def`, `await`, event loop | библиотека Async: `async { ... await(f) }` | `async fn`, `.await` | — |
| **Модель многозадачности** | вытесняющая (потоки) | asyncio — кооперативная (cooperative): задача сама отдаёт управление в `await` | Future на пуле потоков (вытесняющая) | async — кооперативная в точках `.await` | — |

В C++ с C++11 тоже есть futures (упомянуто в лекции 15, без подробностей).

## 5. Синхронизация: одни и те же инструменты под разными именами

| Идея | Java | C++ / OpenMP | OpenCL | Python | Scala | Rust |
|---|---|---|---|---|---|---|
| **Взаимное исключение** (mutual exclusion, критическая секция) | `synchronized` (монитор объекта), `ReentrantLock` | `#pragma omp critical`, `omp_lock_t`; мьютексы C++11 | — (блокировок в курсе нет) | `threading.Lock`, `with lock:` | Java-средства (JVM) **[доп.]** | `Mutex<T>`: `lock()` даёт доступ к данным внутри |
| **Атомарные операции** (atomic) | `AtomicInteger` и др. | `#pragma omp atomic`; атомарные переменные C++11 | `atomic_add` и другие atomic-функции | — | Java-средства **[доп.]** | `Arc` (атомарный счётчик ссылок) |
| **Барьер** (barrier: все ждут всех) | — (в курсе нет) | неявный барьер в конце `parallel`/`for`, `#pragma omp barrier`, `nowait` | `barrier(...)` только внутри work-group; между группами — новый kernel | — | — | — |
| **Ожидание условия** | `wait()` / `notify()` в цикле `while` | — | — | — | — | — |
| **Ограничить число одновременных** | `Semaphore` | семафоры C++11 | — | — | — | — |
| **Видимость между потоками** (visibility) | `volatile`, модель памяти Java (happens-before) | `shared` / `private` / `firstprivate` | `__global`, `__local`, `__private`, fence | — | — | компилятор не даст поделиться небезопасно |
| **Совместное владение данными** | ссылки на общий объект в heap | `shared` переменные | буферы (buffer objects) на устройстве | общие глобальные переменные у потоков | общие объекты JVM | `Arc::clone(&x)`; `Rc` не компилируется в потоках |

## 6. Обмен сообщениями вместо общей памяти

| Идея | Java | Python | Scala / Akka | Rust | OpenCL |
|---|---|---|---|---|---|
| **Передать данные другому исполнителю** | bounded buffer (producer–consumer): один кладёт, другой забирает | процессы (multiprocessing): данные копируются; `shared_memory`, Manager | Akka Streams: `Source` → `Flow` → `Sink` | канал `mpsc::channel()`: `tx.send(v)`, `rx.recv()` | host ↔ device: `clEnqueueWriteBuffer` / `ReadBuffer` |
| **Что происходит с данными** | общий буфер под монитором | у каждого процесса своя копия | элементы текут по потоку данных (stream) | `send` **забирает владение**: отправитель больше не может трогать значение | копия в память устройства |
| **Если получатель медленный** | producer ждёт (`wait`), пока буфер полон | — | **backpressure**: медленный Sink притормаживает Source | `recv()` ждёт | — |

Вне языков курса (лекция 15) та же идея обмена сообщениями масштабируется на кластер:

| Система | Как устроено |
|---|---|
| **MPI** (C/C++/Fortran, привязки для Java и Python) | процессы с номерами (rank) явно шлют друг другу данные: `MPI_Send` / `MPI_Recv`; память распределённая |
| **Акторы** (Erlang, Akka, akka.NET, pykka) | актор получает сообщения, меняет своё состояние и шлёт сообщения другим |
| **Spark** | операции над RDD: неизменяемый набор данных, распределённый по кластеру |
| **Hadoop** | распределённый MapReduce |

## 7. Типичные проблемы и как языки от них защищают

| Проблема | Java | C++ / OpenMP | OpenCL | Python | Scala | Rust |
|---|---|---|---|---|---|---|
| **Состояние гонки** (race condition) | возможно; лечится synchronized, locks, atomic | возможно; critical, atomic, reduction | возможно; atomic, barrier | возможно даже с GIL; Lock | возможно; помогает неизменяемость | гонка данных в памяти не скомпилируется; логические гонки возможны |
| **Взаимная блокировка** (deadlock) | возможна (crossed locks); один порядок захвата, `tryLock` с таймаутом | возможна с locks | barrier в `if` — зависание **[доп.]** | возможна с несколькими Lock **[доп.]** | возможна **[доп.]** | возможна (Mutex) **[доп.]** |
| **Недетерминированность** (non-determinism) | порядок потоков разный каждый запуск | порядок итераций не гарантирован | порядок work-items не гарантирован | порядок потоков не гарантирован | порядок колбэков не гарантирован | порядок потоков не гарантирован |
| **Чего нельзя забыть** | `shutdown()` у executor, `unlock()` в `finally` | правильно указать `shared`/`private` | освободить объекты, выбрать размеры NDRange | GIL: для CPU-задач нужны процессы | не блокировать поток внутри Future **[доп.]** | `move` в замыкании потока |

## 8. Одной фразой про каждый язык

- **Java**: всё «вручную» над общей памятью (Thread, synchronized), а сверху удобные уровни: executors, fork/join, parallel streams, CompletableFuture.
- **C++ / OpenMP**: в управляющих конструкциях языка параллелизма нет; потоки — через pthreads или библиотеку C++11 (мьютексы, семафоры, атомарные переменные, futures); OpenMP добавляет параллелизм прагмами над обычным кодом по модели fork-join.
- **OpenCL**: параллелизм по данным на GPU: host готовит буферы и запускает kernel, каждый work-item обрабатывает свой элемент.
- **Python**: из-за GIL потоки полезны только для I/O; для CPU — процессы; asyncio — кооперативная многозадачность в одном потоке.
- **Scala / Akka**: использует всё из Java (JVM), а свой стиль — функциональный: Future, Promise, параллельные коллекции, Akka Streams с backpressure.
- **Rust**: владение (ownership) и проверки компилятора делают гонки данных невозможными; потоки, каналы, `Arc<Mutex<T>>` и async/await.

**EN:** Java gives low-level threads over shared memory plus higher-level executors, fork/join, parallel streams and CompletableFuture. C++ has no parallelism in the language itself, so OpenMP adds fork-join parallelism with pragmas. OpenCL is data parallelism on heterogeneous devices: the host program sets up buffers and runs a kernel on many work-items. In Python the GIL lets only one thread execute bytecode, so threads help for I/O-bound work, multiprocessing for CPU-bound work, and asyncio gives cooperative multitasking. Scala runs on the JVM and can use all Java tools, adding futures with callbacks, promises, parallel collections and Akka Streams. Rust uses ownership so that the compiler rejects data races, and offers threads, channels, shared state through Arc and Mutex, and async/await.
