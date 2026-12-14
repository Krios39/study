# Карточки — Лекция 11: Python I — Concurrency in Python: threading, multiprocessing, GIL

<details>
<summary><b>Q:</b> Which approaches to concurrency does Python offer?</summary>

Python даёт ту же **concurrency**, что и другие языки курса, но терминология немного другая. Три главных модуля:
- **`threading`** — потоки внутри одного процесса (общая память, но GIL);
- **`multiprocessing`** — несколько процессов, каждый со своим интерпретатором, **настоящий параллелизм**;
- **`asyncio`** — [доп.] один поток, event loop, `async`/`await`.

Сверху — **`concurrent.futures`**: высокоуровневые пулы (`ThreadPoolExecutor`, `ProcessPoolExecutor`) и `Future`, одинаковый API для потоков и процессов.

**EN:** Python offers concurrency similar to what we have seen for other languages, but the terminology is slightly different. The main modules are threading, multiprocessing and asyncio. The threading and the multiprocessing modules enable concurrency: threading does not run in parallel and is mainly suitable for I/O-bound processes, while multiprocessing uses processes, not threads, to enable parallelism. concurrent.futures provides ThreadPoolExecutor and ProcessPoolExecutor.

</details>

<details>
<summary><b>Q:</b> What is the Global Interpreter Lock (GIL) and what are its consequences?</summary>

**GIL** — блокировка в **CPython**: в каждый момент **только один поток выполняет Python-код**.

Последствия:
- потоки Python **concurrent, но не parallel**: CPU-bound код на нескольких потоках **не ускоряется** на многоядерной машине;
- чтобы использовать несколько ядер, документация советует **`multiprocessing`** / **`ProcessPoolExecutor`**;
- для **I/O-bound** задач потоки всё равно полезны: ждущий поток отпускает GIL;
- GIL **не спасает от race conditions** (см. отдельную карточку).

[доп.] GIL — свойство реализации CPython, а не языка. С Python 3.13 есть экспериментальная **free-threaded** сборка без GIL (PEP 703), в 3.14 она официально поддерживается, но не по умолчанию. C-библиотеки (NumPy) могут отпускать GIL во время вычислений.

**EN:** In CPython, due to the Global Interpreter Lock, only one thread can execute Python code at once (even though certain performance-oriented libraries might overcome this limitation). So threads are concurrent but not parallel. If you want your application to make better use of the computational resources of multi-core machines, you are advised to use multiprocessing or concurrent.futures.ProcessPoolExecutor. However, threading is still an appropriate model if you want to run multiple I/O-bound tasks simultaneously.

</details>

<details>
<summary><b>Q:</b> Explain I/O-bound vs CPU-bound tasks. Why does threading help for I/O-bound work in Python, and what should be used for CPU-bound work?</summary>

- **I/O-bound** — ограничивает ввод-вывод (сеть, диск): browsing, downloading, streaming. CPU почти всё время **простаивает в ожидании**.
- **CPU-bound** — ограничивают вычисления (то, что мы делали в Java, OpenMP). Нужны **реально параллельные ядра**.

Почему потоки помогают для I/O: документация говорит «only one thread can **execute Python code**», а не «only one thread can **run**». Поток, который ждёт I/O, **отпускает GIL**, и ожидания разных потоков **перекрываются во времени**: общее время ≈ одно ожидание вместо суммы (в примере 160 сайтов: ≈18 s последовательно, ≈3 s с пулом потоков).

Итог: I/O-bound → **threading** (или asyncio), CPU-bound → **multiprocessing**.

**EN:** I/O bound means an I/O operation is the limiting factor; such tasks are fairly common, think about browsing, searching, downloading, streaming. For CPU-bound tasks multi-threading on different cores/CPUs is essential. The documentation says "only one thread can execute Python code at once", it doesn't say "only one thread at a time can run": while one thread waits for I/O, another can run, so the I/O waits overlap and the total time is much shorter. Threading is good for I/O-bound problems; for CPU-bound problems multiprocessing is the option.

</details>

<details>
<summary><b>Q:</b> What is a thread pool executor (`ThreadPoolExecutor`) and why use it instead of creating threads explicitly?</summary>

Поток можно создать вручную: `threading.Thread(target=f, args=(1,))`, потом `start()` и `join()` (как в Java). **Daemon thread** (`daemon=True`) завершается вместе с main thread.

**Executor** — **пул** из фиксированного числа потоков (`max_workers`), которому отдают **задачи**, а не управляют потоками сами:
- `map(fn, items)` — одна функция ко всем элементам, задачи выполняются **асинхронно**;
- `submit(fn, ...)` — одна задача, возвращает **Future**;
- `with ... as executor:` ждёт завершения всех задач.

Зачем: потоки переиспользуются, не надо создавать поток на каждую задачу и вручную делать join. По сравнению с `ThreadPool` executor умеет отменять задачи, работать с разнородными задачами и отдаёт исключение из задачи.

**EN:** It is possible to create threads explicitly with threading.Thread(target=..., args=...), start them and use join to wait; a daemon thread will finish with the main thread. A ThreadPoolExecutor executes a function asynchronously on a pool of worker threads: map applies a function to all items, submit submits a single function, and a context manager waits for all threads to finish. Executors provide the ability to cancel issued tasks, to work with collections of heterogeneous tasks and to access an exception raised in a task, whereas the Pool does not.

</details>

<details>
<summary><b>Q:</b> Explain the general purpose of a Future in Python's `concurrent.futures`.</summary>

**Future** — объект-заместитель (placeholder) для **результата задачи, которая ещё выполняется**. Как в Java: задачу отдают в пул (`executor.submit(fn, ...)`), **сразу** получают Future и продолжают работу, а результат забирают позже.

- `result()` блокирует, пока результат не готов; `done()` проверяет без блокировки; `cancel()` отменяет; `exception()` даёт исключение из задачи.
- Смысл: **отделить запуск вычисления от получения результата** и не управлять потоками и синхронизацией вручную.
- [доп.] `as_completed(futures)` выдаёт futures по мере готовности.

**EN:** The returned results are future objects similar to Java futures: a placeholder for the result of a task that is not yet computed. executor.submit returns a Future immediately, the caller keeps working, and later reads the result with result(), which waits until it is ready; done(), cancel() and exception() let you check, cancel or inspect the task. So the purpose is to start a computation asynchronously and collect the result later.

</details>

<details>
<summary><b>Q:</b> Who decides when a Python thread runs or is suspended? Explain the consequences.</summary>

[доп.] Python-потоки — **настоящие потоки ОС**, их планирует **ОС** (preemptive). Поверх этого в CPython **GIL** определяет, какой поток выполняет bytecode: поток отпускает GIL при блокирующем I/O или `sleep`, а также периодически. Программист этим **не управляет**.

Последствия:
- **non-determinism**: порядок вывода потоков меняется от запуска к запуску (в `manythreads.py` порядок «finishing» случайный, а порядок после `join` фиксирован);
- **race conditions** возможны, нужны **locks**;
- нельзя полагаться на тайминг; ждать поток надо через `join`.

(Для сравнения: в `asyncio` задача сама отдаёт управление в `await` — cooperative.)

**EN:** Python threads are real OS threads scheduled by the operating system; on top of that, the GIL decides which thread executes Python code, and a thread releases it on blocking I/O or sleep. The consequence is non-determinism: the order in which threads finish is not deterministic, so we must not rely on timing, we use join to wait for a thread, and shared data needs locks because race conditions can occur as in Java. **[доп.]**

</details>

<details>
<summary><b>Q:</b> Since only one thread can run Python code at a time, are race conditions still possible? How are they prevented?</summary>

**Да.** GIL защищает только внутренности интерпретатора, а **составные операции не атомарны**: `counter += 1` — это чтение, сложение, запись. Если поток прерывают между чтением и записью, обновление **теряется** (lost update). Поэтому `race.py` (5000 задач × 100 инкрементов) обычно даёт 500 000, **но не всегда**. Также объекты библиотек могут быть **не thread-safe** (`requests.Session`).

Решение, как в Java, — **lock**:
```python
with lock:
    variable = variable + 10
```
`with lock:` захватывает lock на входе и **автоматически освобождает** на выходе (аналог `synchronized`).

**EN:** Since only one thread can run Python code, does that mean race conditions are not an issue? No, it does not (the session object is essentially not thread-safe). Incrementing a shared counter will mostly work, but not always, since the increment is not atomic; race conditions can occur as in Java. The solution is similar to what we have seen before: acquire a threading.Lock with "with lock:", update the variable, and the lock is released automatically.

</details>

<details>
<summary><b>Q:</b> Explain multiprocessing in Python. How do processes share data?</summary>

**`multiprocessing`** запускает **несколько процессов**, а не потоков, и они работают **по-настоящему параллельно**. Каждому процессу нужен **свой интерпретатор Python** ([доп.] и свой GIL). API почти такой же, как у threading; есть `Pool` (по умолчанию процессов = числу CPU) и `ProcessPoolExecutor`.

Основан на **`fork`**: ОС создаёт **копию процесса вместе с памятью**, дальше родитель и потомок работают независимо.

**Память по умолчанию не общая**: переменные в каждом процессе свои, `global` этого не меняет. Лучше проектировать код без общей памяти (передавать данные аргументами, получать результаты). Если нельзя — `multiprocessing.shared_memory`, а **Managers** разделяют объекты даже по сети. [доп.] Главный код нужно защищать `if __name__ == "__main__":`, иначе дочерний процесс при `spawn` снова создаст пул.

**EN:** Multiprocessing uses multiple processes which run in parallel; it uses processes, not threads, and needs a new python interpreter for each process. The API is very similar to threading, and there is ProcessPoolExecutor and Pool. It is based on fork, an OS component which creates a copy of the current process, including memory. Processes do not share memory by default, so variables are independent (the global keyword does not change that). It is often best to design code to avoid the need; if this is not possible, multiprocessing.shared_memory offers solutions, and Managers allow sharing of objects even over the network.

</details>

<details>
<summary><b>Q:</b> threading vs multiprocessing: what is the difference and when to use which?</summary>

| | threading | multiprocessing |
|---|---|---|
| единица | потоки | процессы |
| параллельно? | нет (GIL) | да |
| память | общая → нужны locks | раздельная по умолчанию |
| overhead | малый | большой (новый интерпретатор на процесс) |
| подходит для | I/O-bound | CPU-bound |

Пример: загрузка 160 сайтов (I/O-bound) — потоки ≈3 s, процессы ≈10 s: процессы тоже перекрывают ожидания, но платят overhead, а параллельный CPU здесь не нужен. Для CPU-bound задач, где overhead окупается, правильный выбор — multiprocessing.

**EN:** Threading does not run in parallel and is mainly suitable for I/O-bound processes; threads share memory, so race conditions must be controlled with locks. Multiprocessing uses processes, not threads, to enable parallelism; memory is not shared by default. For the I/O-bound download example the speedup with multiprocessing is not as significant as with threading; the reason is the overhead for processes and the I/O-bound nature of the problem. For CPU-bound problems, where the overhead costs for setting up processes are diminishing, multiprocessing is the appropriate tool.

</details>
