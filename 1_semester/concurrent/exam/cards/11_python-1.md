# Карточки — Лекция 11: Python I — Concurrency in Python: threading, multiprocessing, GIL

<details>
<summary><b>Q:</b> Name the main Python modules for concurrency.</summary>

- **`threading`** — потоки;
- **`multiprocessing`** — процессы;
- **`asyncio`** — асинхронный код ([доп.] один поток, event loop, `async`/`await`).

Плюс `concurrent.futures` — executors (`ThreadPoolExecutor`, `ProcessPoolExecutor`) и `Future`.

</details>

<details>
<summary><b>Q:</b> What is the Global Interpreter Lock (GIL) and what is its consequence for threading?</summary>

Lock в **CPython**: **только один поток может выполнять Python-код в каждый момент**. Поэтому потоки Python **не дают параллелизма** для CPU-bound кода на нескольких ядрах. Для использования нескольких ядер документация советует `multiprocessing` или `ProcessPoolExecutor`.

[доп.] GIL — свойство реализации CPython, а не языка. С Python 3.13 есть free-threaded сборка без GIL (PEP 703), но по умолчанию GIL есть.

</details>

<details>
<summary><b>Q:</b> If only one thread can execute Python code at once, why is threading still useful?</summary>

Для **I/O-bound** задач. Документация говорит «only one thread can **execute Python code** at once», а не «only one thread can **run**». Поток, ждущий I/O (сеть, диск, `sleep`), **отпускает GIL**, и другие потоки в это время работают. Ожидания разных запросов **перекрываются во времени**, общее время ≈ одно ожидание вместо суммы.

</details>

<details>
<summary><b>Q:</b> What is the difference between I/O-bound and CPU-bound tasks? Which Python module fits each?</summary>

- **I/O-bound:** ограничивает ввод-вывод, CPU в основном простаивает в ожидании (browsing, downloading, streaming). → **`threading`** (или asyncio).
- **CPU-bound:** ограничивают вычисления. Нужны реально параллельные ядра. → **`multiprocessing`**.

</details>

<details>
<summary><b>Q:</b> Describe the two timing diagrams for I/O requests (sequential vs threads).</summary>

- **Последовательно:** CPU → Request 1 (ожидание I/O) → CPU → Request 2 → CPU → Request 3. Ожидания идут одно за другим, CPU почти всё время простаивает.
- **С потоками:** Thread 1, 2, 3 по очереди коротко используют CPU и запускают запросы, **ожидания Request 1/2/3 перекрываются**, после ответа каждый поток коротко обрабатывает результат. CPU-участки всё ещё последовательны, но общее время сильно меньше.

</details>

<details>
<summary><b>Q:</b> Downloading 160 sites: sequential ≈ 18 s, ThreadPoolExecutor ≈ 3 s, multiprocessing.Pool ≈ 10 s. Explain the numbers.</summary>

- **Sequential:** 160 ожиданий сети суммируются.
- **Threads (5 workers):** ожидания I/O перекрываются, GIL отпускается во время ожидания → большое ускорение.
- **Processes:** ожидания тоже перекрываются, но есть **overhead на создание процессов** (новый интерпретатор на каждый), а задача **I/O-bound**, так что настоящий параллелизм CPU почти не помогает. Поэтому ускорение меньше, чем у потоков.

</details>

<details>
<summary><b>Q:</b> In the threaded downloader, why does each thread get its own session, and how is that done?</summary>

`requests.Session` **не thread-safe**, поэтому общую сессию нельзя использовать из нескольких потоков.

```python
thread_local = threading.local()

def get_session():
        if not hasattr(thread_local, "session"):
                    thread_local.session = requests.Session()
        return thread_local.session
```
`threading.local()` — **thread-local storage**: у каждого потока свой атрибут `session`, создаётся при первом вызове в этом потоке. С `max_workers=5` получается 5 сессий.

</details>

<details>
<summary><b>Q:</b> What does `with concurrent.futures.ThreadPoolExecutor(max_workers=5) as executor:` do on exit?</summary>

Это **context manager**: при выходе из блока вызывается `executor.shutdown(wait=True)`, то есть **ждёт завершения всех отправленных задач**. Так в примере main дожидается всех загрузок перед печатью времени.

</details>

<details>
<summary><b>Q:</b> Does `executor.map(...)` block? In what order do results come, and what does `timeout` do?</summary>

- Сам вызов `map` **не блокирует**: сразу возвращает итератор, задачи уже отправлены в пул.
- Блокирует **итерация** по результатам: она ждёт очередной результат.
- Результаты идут **в порядке входных данных**, а не в порядке завершения.
- `timeout=5`: [доп.] если результат не готов за 5 s (с момента вызова `map`), итератор бросает `TimeoutError` (слайд: timeout «skips» results).

</details>

<details>
<summary><b>Q:</b> Explain the general purpose of a Future in Python's `concurrent.futures`.</summary>

**Future** — объект-заместитель для **результата асинхронной задачи, который ещё не вычислен**. Как в Java: задачу отдают в пул, сразу получают Future и продолжают работу, а результат забирают потом.

`executor.submit(fn, *args)` возвращает Future. Методы: `result(timeout)` (блокирует до готовности), `done()`, `cancel()`, `exception()`. [доп.] `as_completed(futures)` выдаёт futures по мере готовности.

</details>

<details>
<summary><b>Q:</b> `executor.map` vs `executor.submit`?</summary>

- **`map(fn, items)`** — одна функция применяется ко всем элементам, результаты по порядку.
- **`submit(fn, *args)`** — отправляет **одну** задачу (любую функцию) и возвращает её `Future`. Позволяет отправлять разнородные задачи.

</details>

<details>
<summary><b>Q:</b> Because of the GIL, can race conditions occur in multithreaded Python?</summary>

**Да.** GIL гарантирует только, что одна bytecode-инструкция интерпретатора выполняется целиком, но **составные операции не атомарны**. Например, `counter += 1` — это load, add, store ([доп.]). Поток может быть прерван между load и store → **lost update**. Также объекты библиотек могут быть не thread-safe (как `requests.Session`).

</details>

<details>
<summary><b>Q:</b> What does `race.py` print, and why "mostly"?

```python
def increment_counter(fake_value):
        global counter
        for _ in range(100):
              counter += 1

...
        with concurrent.futures.ThreadPoolExecutor(max_workers=5000) as executor:
                 executor.map(increment_counter, fake_data)
        print(counter)
```
(`fake_data` — 5000 элементов)</summary>

Ожидаемо **500 000** (5000 × 100). Обычно так и выходит, **но не всегда**: `counter += 1` не атомарно, и при переключении потока между чтением и записью инкремент теряется → число меньше 500 000.

От версии Python зависит, насколько часто это проявляется ([доп.] в CPython 3.10+ потоки переключаются реже, гонка редкая, но гарантии нет).

</details>

<details>
<summary><b>Q:</b> Why is `global counter` needed in `increment_counter`?</summary>

Присваивание (`counter += 1`) внутри функции по умолчанию создаёт **локальную** переменную, и без `global` был бы `UnboundLocalError`. `global` указывает, что меняется глобальная переменная модуля, общая для всех потоков (и именно поэтому возникает гонка).

</details>

<details>
<summary><b>Q:</b> How do you fix a race condition in Python threading?</summary>

С помощью lock:
```python
lock = threading.Lock()

with lock:
      variable = variable + 10
```
`with lock:` **захватывает** lock при входе и **автоматически освобождает** при выходе (даже при исключении), аналог `synchronized` в Java. [доп.] Также `RLock`, `Semaphore`, `Condition`, `Event`, thread-safe `queue.Queue`.

</details>

<details>
<summary><b>Q:</b> How do you create, start and wait for a thread explicitly?</summary>

```python
x = threading.Thread(target=thread_function, args=(1,))
x.start()
x.join()
```
`target` — функция, `args` — **кортеж** аргументов (поэтому `(1,)`). `start()` запускает поток, `join()` блокирует, пока поток не завершится.

</details>

<details>
<summary><b>Q:</b> What is a daemon thread?</summary>

Поток, созданный с `daemon=True`:
```python
x = threading.Thread(target=thread_function, args=(1,), daemon=True)
```
Он **завершается вместе с main thread**. [доп.] При выходе программы интерпретатор ждёт все **не-daemon** потоки, а daemon-потоки просто обрываются без cleanup.

</details>

<details>
<summary><b>Q:</b> What does `thread.py` output (thread sleeps 2 s, main calls `join`)?</summary>

```
Main    : before creating thread
Main    : before running thread
Thread 1: starting
Main    : wait for the thread to finish
Thread 1: finishing        (через ~2 s)
Main    : all done
```
Строки `Thread 1: starting` и `Main : wait...` могут поменяться местами. `all done` всегда последняя из-за `join()`.

</details>

<details>
<summary><b>Q:</b> `manythreads.py` starts 3 threads, each doing `time.sleep(2)`, then joins them in order. How long does it take and in what order are lines printed?</summary>

≈ **2 s, а не 6 s**: все три потока спят одновременно, `sleep` (как I/O) отпускает GIL.

- `create and start thread 0, 1, 2`, затем `starting` каждого потока;
- порядок `Thread k: finishing` **недетерминирован**;
- `Main : thread k done` идёт строго 0, 1, 2, потому что `join` вызывается по порядку.

Потоки **concurrent, но не parallel**.

</details>

<details>
<summary><b>Q:</b> Who decides when a Python thread runs or is suspended?</summary>

[доп.] Python-потоки — это **настоящие потоки ОС**, их планирует **ОС** (preemptive). Поверх этого CPython с помощью GIL решает, какой поток выполняет bytecode: поток отпускает GIL при блокирующем I/O/`sleep`, а также периодически (switch interval, ≈5 ms), чтобы дать шанс другим. Программист этим напрямую не управляет.

(Для сравнения: в `asyncio` задача сама отдаёт управление в `await` — cooperative.)

</details>

<details>
<summary><b>Q:</b> ThreadPoolExecutor vs ThreadPool: name the differences.</summary>

| | Executor | Pool |
|---|---|---|
| отмена отправленных задач | да | нет |
| разнородные задачи | да | нет |
| принудительно завершить все задачи (`terminate`) | нет | да |
| несколько параллельных версий `map()` | нет | да |
| доступ к исключению, брошенному в задаче | да | нет |

[доп.] `ThreadPool` — это `multiprocessing.pool.ThreadPool` с API как у `multiprocessing.Pool`.

</details>

<details>
<summary><b>Q:</b> What is `multiprocessing` and when should you use it?</summary>

Модуль, который запускает **несколько процессов** (а не потоков), выполняющихся **по-настоящему параллельно**. Каждому процессу нужен **свой интерпретатор Python** ([доп.] и у каждого свой GIL). API очень похож на `threading`.

Использовать для **CPU-bound** задач, где overhead на создание процессов окупается. Для I/O-bound он работает, но выигрывает меньше, чем threading.

</details>

<details>
<summary><b>Q:</b> In `multiprocess.py`, what is the role of `initializer=set_global_session`, and how many worker processes are there?

```python
def download_all_sites(sites):
    with multiprocessing.Pool(initializer=set_global_session) as pool:
        pool.map(download_site, sites)
```
</summary>

- `initializer` выполняется **один раз в каждом процессе-воркере** при его старте и создаёт глобальную `session` этого процесса. Так у каждого процесса своя сессия (аналог `threading.local` для потоков).
- Число процессов по умолчанию **равно числу процессоров** (`os.cpu_count()`).

</details>

<details>
<summary><b>Q:</b> Do processes in `multiprocessing` share memory? Does `global` help?</summary>

**Нет**, по умолчанию процессы память **не разделяют**, переменные независимы. `global` этого **не меняет**: это глобальная переменная модуля в своём процессе.

Лучше проектировать код без общей памяти. Если нужно: `multiprocessing.shared_memory` ([доп.] также `Value`, `Array`, `Queue`, `Pipe`), а **Managers** позволяют разделять объекты даже **по сети**.

</details>

<details>
<summary><b>Q:</b> If a worker process increments a global counter, what does the parent process see afterwards?</summary>

[доп.] Родитель видит **старое значение**: каждый процесс изменил свою копию переменной. Результаты нужно возвращать явно (возвращаемые значения `pool.map`, `Queue`) или использовать shared memory / Manager.

</details>

<details>
<summary><b>Q:</b> What does `fork` do? What does this C program print?

```c
int main()
{
   fork();
   printf("Hello world!\n");
   return 0;
}
```
</summary>

`fork` — системный вызов ОС, который создаёт **копию текущего процесса, включая память**. Всё, что было в памяти до fork, копируется. Родитель и потомок оба выполняют код после `fork()` (каждый отдельно).

Вывод: `Hello world!` **два раза**.

Multiprocessing в Python основан на fork ([доп.] на Linux; на Windows/macOS по умолчанию `spawn` — новый чистый интерпретатор).

</details>

<details>
<summary><b>Q:</b> Why must multiprocessing code be guarded by `if __name__ == "__main__":`?</summary>

[доп.] При start method `spawn` (Windows, macOS) дочерний процесс **заново импортирует** главный модуль. Без защиты он снова выполнил бы код верхнего уровня и начал бы создавать новый пул/процессы (рекурсивно, ошибка). Код внутри `if __name__ == "__main__":` выполняется только в главном процессе.

</details>

<details>
<summary><b>Q:</b> threading vs multiprocessing: summarize the trade-offs.</summary>

| | threading | multiprocessing |
|---|---|---|
| единица | потоки | процессы |
| параллельно? | нет (GIL) | да |
| память | общая (нужны locks) | раздельная (по умолчанию) |
| overhead | малый | большой (новый интерпретатор, pickle данных) |
| подходит для | I/O-bound | CPU-bound |

Оба модуля имеют похожий API, есть `ThreadPoolExecutor`/`ProcessPoolExecutor` и `ThreadPool`/`Pool`.

</details>

<details>
<summary><b>Q:</b> Is the GIL a feature of the Python language? Is it going away?</summary>

[доп.] Нет, это деталь реализации **CPython** (в Jython, IronPython его нет). С **Python 3.13** есть экспериментальная **free-threaded** сборка без GIL (PEP 703, `python3.13t`), в 3.14 она официально поддерживается, но не является сборкой по умолчанию. Кроме того, C-расширения (NumPy и т.п.) могут отпускать GIL во время тяжёлых вычислений.

</details>
