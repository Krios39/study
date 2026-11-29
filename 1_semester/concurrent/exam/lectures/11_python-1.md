# Лекция 11: Python I — Concurrency in Python: threading, multiprocessing, GIL

Слайды: session11.pdf

(На слайдах заголовок «Week 11: Concurrency in Python», Stefan Kuhn.)

Пометка **[доп.]** означает короткое уточнение из общих знаний о Python, которого нет на слайдах или которое там неточно.

Код примеров лекции лежит в `code/python1/`: `sync.py`, `async.py`, `multiprocess.py`, `race.py`, `thread.py`, `manythreads.py`.

---

## 1. Обзор: concurrency в Python

- Python даёт concurrency, похожую на то, что мы видели в других языках, но **терминология немного другая**.
  - EN: *Python offers concurrency similar to what we have seen for other languages. The terminology is slightly different, though.*
- Три основных модуля:
  - EN: *The main modules are: Threading, Multiprocessing, Asyncio.*
  - **`threading`** — потоки (threads);
  - **`multiprocessing`** — процессы (processes);
  - **`asyncio`** — асинхронный код (в этой лекции только упомянут). **[доп.]** asyncio — однопоточная cooperative concurrency через event loop и `async`/`await`.
- Плюс `concurrent.futures` — высокоуровневый API с executors (`ThreadPoolExecutor`, `ProcessPoolExecutor`) и `Future`.

## 2. Threading и GIL

- Модуль `threading`.
- **Главная оговорка** (цитата из документации): в **CPython** из-за **Global Interpreter Lock (GIL)** **только один поток может выполнять Python-код в каждый момент** (некоторые performance-библиотеки обходят это ограничение).
  - EN: *In CPython, due to the Global Interpreter Lock, only one thread can execute Python code at once (even though certain performance-oriented libraries might overcome this limitation).*
- Для использования нескольких ядер документация советует **`multiprocessing`** или **`concurrent.futures.ProcessPoolExecutor`**.
  - EN: *If you want your application to make better use of the computational resources of multi-core machines, you are advised to use multiprocessing or concurrent.futures.ProcessPoolExecutor.*
- Но `threading` всё ещё подходит, чтобы **одновременно выполнять несколько I/O-bound задач**.
  - EN: *However, threading is still an appropriate model if you want to run multiple I/O-bound tasks simultaneously.*
- Важная формулировка: документация говорит «only one thread can **execute Python code** at once», а **не** «only one thread at a time can **run**». Поток, который ждёт I/O (сеть, диск, `time.sleep`), **отпускает GIL**, и в это время другой поток выполняет Python-код.
  - EN: *Notice the documentation says "only one thread can execute Python code at once", it doesn't say "only one thread at a time can run".*
- **[доп.]** GIL — это особенность реализации **CPython**, а не языка (в Jython, IronPython GIL нет). Начиная с **Python 3.13** есть экспериментальная **free-threaded** сборка без GIL (PEP 703, `python3.13t`), в 3.14 она официально поддерживается, но не является сборкой по умолчанию. Библиотеки на C (NumPy и др.) могут отпускать GIL во время тяжёлых вычислений.

## 3. CPU-bound vs I/O-bound

- **I/O-bound**: ограничивающий фактор — операция ввода-вывода (ожидание сети, диска). Примеры: browsing, searching, downloading, streaming. Такие задачи очень распространены.
  - EN: *I/O bound means an I/O operation is the limiting factor. They are fairly common, think about browsing, searching, downloading, streaming...*
- **CPU-bound**: ограничивает процессор (вычисления). До сих пор в курсе (Java, OpenMP) мы рассматривали в основном CPU-bound задачи. Для них **multi-threading на разных ядрах необходим**.
  - EN: *Notice that we discussed so far CPU-Bound tasks. For them, multi-threading on different cores/CPUs is essential.*
- **Диаграмма (слайд 4), последовательно:** CPU Processing → Request 1 (I/O Waiting) → CPU → Request 2 → CPU → Request 3 → CPU. CPU короткими кусками работает, а большую часть времени **простаивает, ожидая I/O**.
- **Диаграмма (слайд 5), с потоками:** Thread 1, 2, 3 по очереди коротко используют CPU и запускают свои запросы. **Ожидания Request 1/2/3 перекрываются во времени**, после ответа каждый поток коротко обрабатывает результат. Общее время ≈ одно ожидание, а не сумма. CPU-участки при этом **не** параллельны, они идут по очереди, но для I/O-bound это и не нужно.

## 4. Пример: загрузка сайтов последовательно и с потоками

### `sync.py` — последовательно (у лектора ≈ 18 s)
```python
import requests
import time


def download_site(url, session):
        with session.get(url) as response:
                    print(f"Read {len(response.content)} from {url}")


def download_all_sites(sites):
        with requests.Session() as session:
                   for url in sites:
                          download_site(url, session)


if __name__ == "__main__":
         sites = [
                    "https://www.jython.org",
                    "http://olympus.realpython.org/dice",
         ] * 80
         start_time = time.time()
         download_all_sites(sites)
         duration = time.time() - start_time
         print(f"Downloaded {len(sites)} in {duration} seconds")
```
- 160 запросов один за другим, одна общая `requests.Session`. Вывод: 160 строк `Read ... from ...` строго в порядке списка, затем `Downloaded 160 in ~18 seconds`.

### `async.py` — с `ThreadPoolExecutor` (у лектора ≈ 3 s)
Несмотря на имя файла, это **threading**, а не `asyncio`.
```python
import concurrent.futures
import requests
import threading
import time


thread_local = threading.local()


def get_session():
        if not hasattr(thread_local, "session"):
                    thread_local.session = requests.Session()
        return thread_local.session


def download_site(url):
         session = get_session()
         with session.get(url) as response:
                    print(f"Read {len(response.content)} from {url}")


def download_all_sites(sites):
         with concurrent.futures.ThreadPoolExecutor(max_workers=5) as executor:
                    executor.map(download_site, sites)


if __name__ == "__main__":
          sites = [
                    "https://www.jython.org",
                    "http://olympus.realpython.org/dice",
          ] * 80
          start_time = time.time()
          download_all_sites(sites)
          duration = time.time() - start_time
          print(f"Downloaded {len(sites)} in {duration} seconds")
```
Что изменилось:
- `download_all_sites` использует **`ThreadPoolExecutor(max_workers=5)`**: пул из 5 потоков **асинхронно** выполняет `download_site` для каждого URL через `executor.map`.
  - EN: *We changed download_all_sites to use a ThreadPoolExecutor to execute the download_site function asynchronously.*
- **Каждому потоку нужна своя session**: `requests.Session` **не thread-safe**. Поэтому `threading.local()` — **thread-local storage**: у каждого потока свой атрибут `thread_local.session`, создаётся лениво при первом вызове в этом потоке. Итого 5 сессий, а не 160 и не 1 общая.
  - EN: *We need a session for each call.*
- `with ... as executor:` — **context manager**: при выходе из блока ждёт завершения всех задач (`executor.shutdown(wait=True)`).
  - EN: *Here, we used a context manager to wait for all threads to finish.*
- Ожидаемое поведение: строки `Read ...` идут **не по порядку**, время ≈ 3 s вместо ≈ 18 s, хотя Python-код выполняется только одним потоком в каждый момент.

## 5. Executor: map, submit, futures

- Вместо ожидания через context manager можно смотреть на **результаты**:
  - EN: *Alternatively, we can also look at the results.*
  ```python
  results = pool.map(my_task, my_items) # does not block

  for result in executor.map(my_task, my_items, timeout=5):
        # wait for task to complete or timeout expires
        print(result)
  ```
- Вызов `map` **не блокирует**: сразу возвращает итератор. Блокирует **итерация**, которая ждёт очередной результат. Результаты приходят **в порядке входных данных**.
- `timeout` — сколько ждать результатов. Слайд говорит, что timeout «skips» результаты; **[доп.]** точнее, если результат не готов за `timeout` секунд (от вызова `map`), итератор бросает **`TimeoutError`**.
  - EN: *The timeout "skips" results.*
- «The returned results are **future objects similar to Java futures**.» **[доп.]** Точнее: `executor.submit(fn, *args)` возвращает **`Future`** (`result(timeout)`, `done()`, `cancel()`, `exception()`), а `map` внутри создаёт futures и отдаёт уже их значения.
  - EN: *The returned results are future objects similar to Java futures.*
- **`submit`** отправляет **одну** функцию (одну задачу) в пул.
  - EN: *With the submit function a single function can be submitted.*
- **[доп.]** `concurrent.futures.as_completed(futures)` выдаёт futures по мере готовности. Исключение из задачи в `map` всплывает только при чтении результата: если результаты не читать (как в `async.py`), ошибка **молча теряется**.

## 6. Race conditions всё ещё возможны

Раз Python-код выполняет только один поток, значит ли это, что race conditions не проблема? **Нет.** (Уже `Session` была не thread-safe.)

EN: *Since only one thread can run python code, does that mean race conditions are not an issue? No, it does not (we had the session object, this is essentially not thread-safe).*

### `race.py`
```python
import concurrent.futures


counter = 0


def increment_counter(fake_value):
        global counter
        for _ in range(100):
              counter += 1


if __name__ == "__main__":
        fake_data = [x for x in range(5000)]
        counter = 0
        with concurrent.futures.ThreadPoolExecutor(max_workers=5000) as executor:
                 executor.map(increment_counter, fake_data)
        print(counter)
```
- 5000 задач по 100 инкрементов, ожидаемо **500 000**.
- Обычно так и выходит, **но не всегда**: `counter += 1` **не атомарно**. **[доп.]** Это несколько bytecode-инструкций (load, add, store). GIL может переключиться на другой поток между load и store, тогда обновление теряется (lost update). GIL защищает внутренности интерпретатора, а **не** ваши составные операции.
  - EN: *This will mostly work (i. e. produce 500,000), but not always, since the increment is not atomic (it seems Python version plays a role). Race conditions can occur as in Java.*
- «It seems Python version plays a role»: **[доп.]** в новых версиях CPython (3.10+) поток переключается реже и только в определённых точках, поэтому гонка проявляется редко, но **гарантии нет**, а в free-threaded сборке она проявится заметно чаще.
- `global counter` нужен, чтобы присваивать глобальной переменной внутри функции.

### Решение: lock
```python
# acquire the lock
with lock:

      # add to the variable
      variable = variable + 10
# release the lock automatically
```
- `lock = threading.Lock()`. `with lock:` захватывает lock на входе и **автоматически освобождает** на выходе (даже при исключении), как `synchronized` в Java. **[доп.]** Эквивалент: `lock.acquire()` ... `try/finally: lock.release()`. Есть также `RLock`, `Semaphore`, `Condition`, `Event`, `queue.Queue` (thread-safe).
  - EN: *Solution similar to what we have seen before: acquire the lock with "with lock:", and it is released automatically.*

## 7. Явное создание потоков: `threading.Thread`

```python
x = threading.Thread(target=thread_function, args=(1,))
x.start()
```
- `target` — функция, `args` — **кортеж** аргументов (`(1,)` с запятой). `start()` запускает поток, **`join()`** ждёт его завершения (как в Java).
  - EN: *It is also possible to create threads explicitly. We can use join to wait for a thread.*
- **Daemon thread** завершается вместе с main thread:
  - EN: *If we make the thread a daemon thread, it will finish with the main thread.*
  ```python
  x = threading.Thread(target=thread_function, args=(1,), daemon=True)
  ```
  **[доп.]** При выходе программы интерпретатор **ждёт** все не-daemon потоки, а daemon-потоки просто обрываются (без cleanup).

### `thread.py`
```python
import logging
import threading
import time

def thread_function(name):
    logging.info("Thread %s: starting", name)
    time.sleep(2)
    logging.info("Thread %s: finishing", name)

if __name__ == "__main__":
    format = "%(asctime)s: %(message)s"
    logging.basicConfig(format=format, level=logging.INFO,
                        datefmt="%H:%M:%S")

    logging.info("Main    : before creating thread")
    x = threading.Thread(target=thread_function, args=(1,))
    logging.info("Main    : before running thread")
    x.start()
    logging.info("Main    : wait for the thread to finish")
    x.join()
    logging.info("Main    : all done")
```
Ожидаемый вывод (время в формате `HH:MM:SS`):
```
Main    : before creating thread
Main    : before running thread
Thread 1: starting
Main    : wait for the thread to finish
Thread 1: finishing        (через ~2 s)
Main    : all done
```
Порядок `Thread 1: starting` и `Main : wait ...` может поменяться. `all done` всегда последним благодаря `join()`. Если убрать `join()` и сделать поток daemon, `all done` выведется сразу, а `finishing` не выведется вовсе.

### `manythreads.py`
```python
import logging
import threading
import time

def thread_function(name):
    logging.info("Thread %s: starting", name)
    time.sleep(2)
    logging.info("Thread %s: finishing", name)

if __name__ == "__main__":
    format = "%(asctime)s: %(message)s"
    logging.basicConfig(format=format, level=logging.INFO,
                        datefmt="%H:%M:%S")

    threads = list()
    for index in range(3):
        logging.info("Main    : create and start thread %d.", index)
        x = threading.Thread(target=thread_function, args=(index,))
        threads.append(x)
        x.start()

    for index, thread in enumerate(threads):
        logging.info("Main    : before joining thread %d.", index)
        thread.join()
        logging.info("Main    : thread %d done", index)
```
- Создаются и стартуют 3 потока, потом main по очереди делает `join` для каждого.
- Все три спят **одновременно**, программа работает ≈ **2 s, а не 6 s**: `time.sleep` отпускает GIL (как I/O).
- Порядок `finishing` у потоков **недетерминирован**, а `thread k done` идёт по порядку 0, 1, 2, потому что join вызывается в этом порядке.
- Слайд: потоков много, но они **не параллельны** (concurrency, не parallelism).
  - EN: *Of course, multiple threads are possible, see manythreads.py (but these are not parallel).*

## 8. ThreadPool vs ThreadPoolExecutor

Есть `ThreadPool` (**[доп.]** `multiprocessing.pool.ThreadPool`, API как у `multiprocessing.Pool`) и `ThreadPoolExecutor` (`concurrent.futures`).

| | Executor | Pool |
|---|---|---|
| отменить отправленные задачи (`cancel`) | да | нет |
| коллекции **разнородных** задач (разные функции через `submit`) | да | нет |
| принудительно завершить все задачи (`terminate`) | нет | да |
| несколько параллельных версий `map()` (`map`, `imap`, `imap_unordered`, `starmap`, `map_async`...) | нет | да |
| доступ к исключению, брошенному в задаче | да | нет |

EN: *There is also a ThreadPool class as opposed to a ThreadPoolExecutor:*
- EN: *Executors provide the ability to cancel issued tasks, whereas the Pool does not.*
- EN: *Executors provide the ability to work with collections of heterogeneous tasks, whereas the Pool does not.*
- EN: *Executors do not provide the ability to forcefully terminate all tasks, whereas the Pool does.*
- EN: *Executors do not provide multiple parallel versions of the map() function, whereas the Pool does.*
- EN: *Executors provide the ability to access an exception raised in a task, whereas the Pool does not.*

## 9. Multiprocessing

- `threading` хорош для **I/O-bound**. Для **CPU-bound** задач (как в Java) вариант — **`multiprocessing`**.
  - EN: *Threading is good for I/O-bound problems. For CPU-bound problems (as we have seen them using e. g. Java), multiprocessing is an option.*
- Использует **несколько процессов**, которые выполняются **действительно параллельно**. Процессы, а не потоки.
  - EN: *It uses multiple processes which run in parallel. Uses processes, not threads.*
- Для **каждого процесса нужен новый интерпретатор Python** (**[доп.]** у каждого свой GIL, поэтому GIL не мешает).
  - EN: *Needs a new python interpreter for each process.*
- API **очень похож** на threading (`Process(target=..., args=...)`, `start`, `join`).
  - EN: *The API is very similar to threading.*

### `multiprocess.py` (у лектора ≈ 10 s)
```python
import requests
import multiprocessing
import time

session = None


def set_global_session():
    global session
    if not session:
        session = requests.Session()


def download_site(url):
    with session.get(url) as response:
        #name = multiprocessing.current_process().name
        print(f"Read {len(response.content)} from {url}")


def download_all_sites(sites):
    with multiprocessing.Pool(initializer=set_global_session) as pool:
        pool.map(download_site, sites)


if __name__ == "__main__":
    sites = [
        "https://www.jython.org",
        "http://olympus.realpython.org/dice",
    ] * 80
    start_time = time.time()
    download_all_sites(sites)
    duration = time.time() - start_time
    print(f"Downloaded {len(sites)} in {duration} seconds")
```
- **`multiprocessing.Pool`**: по умолчанию **число процессов = числу процессоров** (`os.cpu_count()`).
  - EN: *We use multiprocessor.Pool. Number of processes==number of processors by default.*
- **`initializer=set_global_session`** выполняется **один раз в каждом процессе-воркере** при его старте. Глобальная `session` своя в каждом процессе (память не общая), так что это фактически «session на процесс», аналог `threading.local`.
- На слайде в `download_site` выводится имя процесса `multiprocessing.current_process().name` (например `ForkPoolWorker-3:Read ...`). В файле эта строка закомментирована.
- Код очень похож на threading-версию, но **ускорение (speedup) меньше** (≈10 s против ≈3 s): **overhead на процессы** + задача **I/O-bound**.
  - EN: *The speedup is not as significant as with threading. Reason is the overhead for processes and the I/O-bound nature of the problem.*
- Для **CPU-bound** задач, где стоимость создания процессов окупается, это **подходящий инструмент**.
  - EN: *For CPU-bound problems, where the overhead costs for setting up processes are diminishing, it is the appropriate tool.*
- Как и в threading, есть **`ProcessPoolExecutor`** и **`Pool`**.
  - EN: *Similar to threading, there is ProcessPoolExecutor and Pool.*
- **[доп.]** `if __name__ == "__main__":` обязателен: при start method `spawn` (Windows, macOS) дочерний процесс заново импортирует модуль, и без этой защиты он снова начал бы создавать пул.

## 10. Память процессов: нет общей памяти

- Процессы **по умолчанию не разделяют память** (do not share memory). Переменные независимы, **`global` этого не меняет** (global — это глобальная переменная модуля в *своём* процессе).
  - EN: *Processes do not share memory by default. So variables are independent (the global keyword does not change that).*
- Лучше **проектировать код так, чтобы общая память не требовалась** (передавать данные аргументами и получать результаты из `map`).
  - EN: *It is often best to design code to avoid the need.*
- Если нельзя: **`multiprocessing.shared_memory`**. **[доп.]** Также `Value`, `Array`, `Queue`, `Pipe`.
  - EN: *If this is not possible, the module multiprocessing.shared_memory offers solutions.*
- **Managers** позволяют разделять объекты **даже по сети** (manager-процесс хранит объект, другие обращаются через proxy).
  - EN: *Managers allow sharing of objects even over the network.*
- **[доп.]** Аргументы и результаты передаются между процессами через **pickle** (сериализация), это часть overhead.

## 11. `fork`

- Multiprocessing основан на **`fork`** — системном вызове ОС, который **создаёт копию текущего процесса, включая память**. Всё, что было в памяти **до** fork, копируется.
  - EN: *Multiprocessing is based on the fork system. This is an OS-component which creates a copy of the current process, including memory. So everything in memory before the fork is copied.*
- C-пример:
  ```c
  #include <stdio.h>
  #include <sys/types.h>
  #include <unistd.h>
  int main()
  {
     fork(); /* fork a process */
     printf("Hello world!\n"); /* the child and parent will execute every line of code after the fork (each separately)*/
     return 0;
  }
  ```
  Вывод: `Hello world!` **дважды** — родитель и потомок независимо выполняют всё после `fork()`.
  - EN: *The child and parent will execute every line of code after the fork (each separately).*
- **[доп.]** `fork` — start method по умолчанию только на Linux (и в Python 3.14 там он заменён на `forkserver`). На Windows `fork` нет, а на macOS по умолчанию **`spawn`**: запускается чистый интерпретатор и импортирует модуль. После fork копии памяти независимы (copy-on-write), изменения в потомке родитель не видит.

## 12. Summary (со слайда)

- Модули `threading` и `multiprocessing` дают concurrency в Python.
  - EN: *The threading and the multiprocessing modules in Python enable concurrency.*
- **Threading не выполняется параллельно** (GIL) и подходит в основном для **I/O-bound** задач.
  - EN: *Threading does not run in parallel and is mainly suitable for I/O-bound processes.*
- **Multiprocessing использует процессы, а не потоки**, и даёт **параллелизм** (parallelism) (подходит для CPU-bound).
  - EN: *Multiprocessing uses processes, not threads, to enable parallelism.*

### Шпаргалка
| Инструмент | Суть |
|---|---|
| GIL | в CPython Python-код выполняет 1 поток в момент; отпускается на I/O и `sleep` |
| `threading.Thread(target, args, daemon)` | явный поток: `start()`, `join()` |
| `threading.local()` | свои данные у каждого потока (session на поток) |
| `threading.Lock` + `with lock:` | взаимное исключение, auto-release |
| `ThreadPoolExecutor(max_workers)` | пул потоков: `map` (результаты по порядку), `submit` → `Future` |
| `ThreadPool` | пул в стиле `multiprocessing.Pool`: `terminate`, много вариантов `map` |
| `multiprocessing.Pool(initializer=...)` | пул процессов, по умолчанию = числу CPU |
| `ProcessPoolExecutor` | executor на процессах |
| `shared_memory`, Managers | общие данные между процессами (Managers и по сети) |
| `fork` | копия процесса вместе с памятью |
| выбор | I/O-bound → threading (или asyncio); CPU-bound → multiprocessing |
