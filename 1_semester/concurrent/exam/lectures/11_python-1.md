# Лекция 11: Python I — конкурентность в Python (concurrency): threading, multiprocessing, GIL

Слайды: session11.pdf

(На слайдах заголовок «Week 11: Concurrency in Python», Stefan Kuhn.)

Пометка **[доп.]** означает короткое уточнение из общих знаний о Python, которого нет на слайдах или которое там неточно.

Код примеров лекции лежит в `code/python1/`: `sync.py`, `async.py`, `multiprocess.py`, `race.py`, `thread.py`, `manythreads.py`.

---

## 1. Обзор: конкурентность в Python (concurrency)

- Python даёт **конкурентность** (concurrency), похожую на то, что мы видели в других языках, но **терминология немного другая**.
  - EN: *Python offers concurrency similar to what we have seen for other languages. The terminology is slightly different, though.*
- Три основных модуля:
  - EN: *The main modules are: Threading, Multiprocessing, Asyncio.*
  - **`threading`** — потоки (threads);
  - **`multiprocessing`** — процессы (processes);
  - **`asyncio`** — асинхронный код (в этой лекции только упомянут). **[доп.]** asyncio — однопоточная кооперативная конкурентность через цикл событий (event loop) и `async`/`await`.
- Плюс `concurrent.futures` — высокоуровневый API с исполнителями (executors: `ThreadPoolExecutor`, `ProcessPoolExecutor`) и `Future`.

## 2. Потоки (threading) и GIL

- Модуль `threading`.
- **Главная оговорка** (цитата из документации): в **CPython** из-за **глобальной блокировки интерпретатора** (Global Interpreter Lock, GIL) **только один поток может выполнять Python-код в каждый момент** (некоторые библиотеки, ориентированные на производительность, обходят это ограничение).
  - EN: *In CPython, due to the Global Interpreter Lock, only one thread can execute Python code at once (even though certain performance-oriented libraries might overcome this limitation).*
- Чтобы использовать несколько ядер, документация советует **`multiprocessing`** или **`concurrent.futures.ProcessPoolExecutor`**.
  - EN: *If you want your application to make better use of the computational resources of multi-core machines, you are advised to use multiprocessing or concurrent.futures.ProcessPoolExecutor.*
- Но `threading` всё ещё подходит, чтобы **одновременно выполнять несколько задач, ограниченных вводом-выводом** (I/O-bound).
  - EN: *However, threading is still an appropriate model if you want to run multiple I/O-bound tasks simultaneously.*
- Важная формулировка: документация говорит «only one thread can **execute Python code** at once» (только один поток может *выполнять Python-код*), а **не** «only one thread at a time can **run**» (только один поток может *работать*). Поток, который ждёт ввода-вывода (сеть, диск, `time.sleep`), **отпускает GIL**, и в это время другой поток выполняет Python-код.
  - EN: *Notice the documentation says "only one thread can execute Python code at once", it doesn't say "only one thread at a time can run".*

<svg class="bd" viewBox="0 0 620 190" width="620" role="img" aria-label="GIL: потоки по очереди выполняют Python-код, ожидания I/O перекрываются"><text class="tb" x="10" y="57">T1</text><text class="tb" x="10" y="97">T2</text><text class="tb" x="10" y="137">T3</text><rect class="box" x="60" y="40" width="60" height="24"/><line class="dash" x1="120" y1="52" x2="280" y2="52"/><rect class="box" x="280" y="40" width="40" height="24"/><rect class="box" x="120" y="80" width="60" height="24"/><line class="dash" x1="180" y1="92" x2="340" y2="92"/><rect class="box" x="340" y="80" width="40" height="24"/><rect class="box" x="180" y="120" width="60" height="24"/><line class="dash" x1="240" y1="132" x2="400" y2="132"/><rect class="box" x="400" y="120" width="40" height="24"/><line class="arr" x1="60" y1="170" x2="450" y2="170"/><text class="ts" x="455" y="174">время</text><rect class="box" x="470" y="40" width="26" height="16"/><text class="ts" x="502" y="53">держит GIL</text><line class="dash" x1="470" y1="85" x2="496" y2="85"/><text class="ts" x="502" y="89">ждёт I/O,</text><text class="ts" x="502" y="105">GIL свободен</text><text class="ts" x="60" y="25">синие участки никогда не перекрываются</text></svg>

*Рис.: GIL отдаётся на время ожидания ввода-вывода, поэтому ожидания потоков перекрываются, а Python-код выполняется строго по очереди. Источник: своя схема*

- **[доп.]** GIL — это особенность реализации **CPython**, а не языка (в Jython, IronPython GIL нет). Начиная с **Python 3.13** есть экспериментальная **сборка без GIL** (free-threaded, PEP 703, `python3.13t`), в 3.14 она официально поддерживается, но не является сборкой по умолчанию. Библиотеки на C (NumPy и др.) могут отпускать GIL во время тяжёлых вычислений.

## 3. Задачи, ограниченные процессором и вводом-выводом (CPU-bound vs I/O-bound)

- **Ограниченные вводом-выводом** (I/O-bound): ограничивающий фактор — операция ввода-вывода (ожидание сети, диска). Примеры: просмотр сайтов, поиск, загрузка файлов, потоковое воспроизведение. Такие задачи очень распространены.
  - EN: *I/O bound means an I/O operation is the limiting factor. They are fairly common, think about browsing, searching, downloading, streaming...*
- **Ограниченные процессором** (CPU-bound): ограничивает процессор (вычисления). До сих пор в курсе (Java, OpenMP) мы рассматривали в основном такие задачи. Для них **многопоточность на разных ядрах необходима**.
  - EN: *Notice that we discussed so far CPU-Bound tasks. For them, multi-threading on different cores/CPUs is essential.*
- **Диаграмма (слайд 4), последовательно:** CPU Processing → Request 1 (I/O Waiting) → CPU → Request 2 → CPU → Request 3 → CPU. Процессор работает короткими кусками, а большую часть времени **простаивает в ожидании ввода-вывода**.

![Последовательные запросы: CPU простаивает во время ожидания](img/11/io-bound-sequential.png)

*Рис.: без потоков каждый запрос ждёт окончания предыдущего, процессор (синие) почти всё время простаивает. Источник: слайды session11.pdf, с. 4 (из realpython.com/python-concurrency)*

- **Диаграмма (слайд 5), с потоками:** потоки Thread 1, 2, 3 по очереди ненадолго занимают процессор и отправляют свои запросы. **Ожидания Request 1/2/3 перекрываются во времени**, после ответа каждый поток коротко обрабатывает результат. Общее время ≈ одно ожидание, а не сумма. Участки работы процессора при этом **не** параллельны, они идут по очереди, но для задач, ограниченных вводом-выводом, это и не нужно.

![Потоки: ожидания запросов перекрываются](img/11/io-bound-threads.png)

*Рис.: потоки по очереди отправляют запросы, ожидания (красные) идут одновременно, общее время сокращается. Источник: слайды session11.pdf, с. 5 (из realpython.com/python-concurrency)*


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
- 160 запросов один за другим, одна общая сессия `requests.Session`. Вывод: 160 строк `Read ... from ...` строго в порядке списка, затем `Downloaded 160 in ~18 seconds`.

### `async.py` — с `ThreadPoolExecutor` (у лектора ≈ 3 s)
Несмотря на имя файла, здесь используются **потоки** (`threading`), а не `asyncio`.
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

<svg class="bd" viewBox="0 0 600 170" width="600" role="img" aria-label="ThreadPoolExecutor: 160 задач раздаются 5 потокам"><rect class="box2" x="10" y="60" width="140" height="50"/><text class="tb tc" x="80" y="82">160 URL</text><text class="ts tc" x="80" y="100">задачи из map</text><line class="arr" x1="150" y1="85" x2="226" y2="22"/><rect class="box" x="230" y="10" width="140" height="24"/><text class="ts" x="238" y="26">поток 1 (Session)</text><line class="arr" x1="370" y1="22" x2="436" y2="85"/><line class="arr" x1="150" y1="85" x2="226" y2="53"/><rect class="box" x="230" y="41" width="140" height="24"/><text class="ts" x="238" y="57">поток 2 (Session)</text><line class="arr" x1="370" y1="53" x2="436" y2="85"/><line class="arr" x1="150" y1="85" x2="226" y2="84"/><rect class="box" x="230" y="72" width="140" height="24"/><text class="ts" x="238" y="88">поток 3 (Session)</text><line class="arr" x1="370" y1="84" x2="436" y2="85"/><line class="arr" x1="150" y1="85" x2="226" y2="115"/><rect class="box" x="230" y="103" width="140" height="24"/><text class="ts" x="238" y="119">поток 4 (Session)</text><line class="arr" x1="370" y1="115" x2="436" y2="85"/><line class="arr" x1="150" y1="85" x2="226" y2="146"/><rect class="box" x="230" y="134" width="140" height="24"/><text class="ts" x="238" y="150">поток 5 (Session)</text><line class="arr" x1="370" y1="146" x2="436" y2="85"/><rect class="box3" x="440" y="60" width="150" height="50"/><text class="tb tc" x="515" y="82">сайты</text><text class="ts tc" x="515" y="100">ожидания сети</text></svg>

*Рис.: executor.map раздаёт 160 URL пяти потокам пула, у каждого потока своя сессия через threading.local. Источник: своя схема*

- **Каждому потоку нужна своя сессия**: `requests.Session` **не потокобезопасна** (not thread-safe). Поэтому используется `threading.local()` — **локальное хранилище потока** (thread-local storage): у каждого потока свой атрибут `thread_local.session`, он создаётся лениво при первом вызове в этом потоке. Итого 5 сессий, а не 160 и не одна общая.
  - EN: *We need a session for each call.*
- `with ... as executor:` — **менеджер контекста** (context manager): при выходе из блока он ждёт завершения всех задач (`executor.shutdown(wait=True)`).
  - EN: *Here, we used a context manager to wait for all threads to finish.*
- Ожидаемое поведение: строки `Read ...` идут **не по порядку**, время ≈ 3 s вместо ≈ 18 s, хотя Python-код в каждый момент выполняет только один поток.

## 5. Исполнитель (executor): map, submit, futures

- Вместо ожидания через менеджер контекста можно смотреть на **результаты**:
  - EN: *Alternatively, we can also look at the results.*
  ```python
  results = pool.map(my_task, my_items) # does not block

  for result in executor.map(my_task, my_items, timeout=5):
        # wait for task to complete or timeout expires
        print(result)
  ```
- Вызов `map` **не блокирует**: он сразу возвращает итератор. Блокирует **перебор итератора**, который ждёт очередной результат. Результаты приходят **в порядке входных данных**.
- `timeout` — сколько ждать результатов. На слайде сказано, что тайм-аут «пропускает» (skips) результаты; **[доп.]** точнее, если результат не готов за `timeout` секунд (от вызова `map`), итератор бросает **`TimeoutError`**.
  - EN: *The timeout "skips" results.*
- «The returned results are **future objects similar to Java futures**» (возвращаемые результаты — объекты Future, похожие на Future в Java). **[доп.]** Точнее: `executor.submit(fn, *args)` возвращает **`Future`** (`result(timeout)`, `done()`, `cancel()`, `exception()`), а `map` внутри создаёт объекты Future и отдаёт уже их значения.
  - EN: *The returned results are future objects similar to Java futures.*
- **`submit`** отправляет в пул **одну** функцию (одну задачу).
  - EN: *With the submit function a single function can be submitted.*
- **[доп.]** `concurrent.futures.as_completed(futures)` выдаёт объекты Future по мере готовности. Исключение из задачи в `map` всплывает только при чтении результата: если результаты не читать (как в `async.py`), ошибка **молча теряется**.

## 6. Состояния гонки (race conditions) всё ещё возможны

Раз Python-код выполняет только один поток, значит ли это, что **состояния гонки** (race conditions) не проблема? **Нет.** (Уже `Session` была не потокобезопасной.)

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
- 5000 задач по 100 увеличений счётчика, ожидаемо **500 000**.
- Обычно так и выходит, **но не всегда**: `counter += 1` **не атомарно**. **[доп.]** Это несколько инструкций байт-кода (загрузка, сложение, сохранение). Интерпретатор может переключиться на другой поток между загрузкой и сохранением, и тогда обновление теряется (lost update). GIL защищает внутренности интерпретатора, а **не** ваши составные операции.
  - EN: *This will mostly work (i. e. produce 500,000), but not always, since the increment is not atomic (it seems Python version plays a role). Race conditions can occur as in Java.*

<svg class="bd" viewBox="0 0 560 270" width="560" role="img" aria-label="Потерянное обновление при counter += 1 в двух потоках"><text class="tb tc" x="110" y="22">Поток A</text><text class="tb tc" x="310" y="22">Поток B</text><text class="tb tc" x="480" y="22">counter</text><line class="arr" x1="8" y1="36" x2="8" y2="222"/><rect class="box" x="20" y="40" width="180" height="28"/><text class="t" x="30" y="59">LOAD counter → 5</text><text class="t tc" x="480" y="59">5</text><rect class="box2" x="220" y="76" width="180" height="28"/><text class="t" x="230" y="95">LOAD counter → 5</text><text class="t tc" x="480" y="95">5</text><rect class="box" x="20" y="112" width="180" height="28"/><text class="t" x="30" y="131">ADD → 6</text><rect class="box" x="20" y="148" width="180" height="28"/><text class="t" x="30" y="167">STORE 6</text><text class="t tc" x="480" y="167">6</text><rect class="box2" x="220" y="184" width="180" height="28"/><text class="t" x="230" y="203">ADD → 6, STORE 6</text><rect class="hl" x="455" y="184" width="50" height="28"/><text class="tr tc" x="480" y="203">6</text><text class="tr" x="20" y="252">два «+1», а counter вырос только на 1 (lost update)</text></svg>

*Рис.: переключение потоков между LOAD и STORE теряет одно увеличение счётчика. Источник: своя схема*

- «It seems Python version plays a role» (похоже, играет роль версия Python): **[доп.]** в новых версиях CPython (3.10+) поток переключается реже и только в определённых точках, поэтому гонка проявляется редко, но **гарантии нет**, а в сборке без GIL она проявится заметно чаще.
- `global counter` нужен, чтобы присваивать значение глобальной переменной внутри функции.

### Решение: блокировка (lock)
```python
# acquire the lock
with lock:

      # add to the variable
      variable = variable + 10
# release the lock automatically
```
- `lock = threading.Lock()`. `with lock:` захватывает блокировку на входе и **автоматически освобождает** её на выходе (даже при исключении), как `synchronized` в Java. **[доп.]** Эквивалент: `lock.acquire()` ... `try/finally: lock.release()`. Есть также `RLock`, `Semaphore`, `Condition`, `Event`, `queue.Queue` (потокобезопасная очередь).
  - EN: *Solution similar to what we have seen before: acquire the lock with "with lock:", and it is released automatically.*

## 7. Явное создание потоков: `threading.Thread`

```python
x = threading.Thread(target=thread_function, args=(1,))
x.start()
```
- `target` — функция, `args` — **кортеж** аргументов (`(1,)` с запятой). `start()` запускает поток, **`join()`** ждёт его завершения (как в Java).
  - EN: *It is also possible to create threads explicitly. We can use join to wait for a thread.*
- **Фоновый поток** (daemon thread) завершается вместе с главным потоком (main thread):
  - EN: *If we make the thread a daemon thread, it will finish with the main thread.*
  ```python
  x = threading.Thread(target=thread_function, args=(1,), daemon=True)
  ```
  **[доп.]** При выходе программы интерпретатор **ждёт** все обычные (не фоновые) потоки, а фоновые просто обрываются (без очистки ресурсов).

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
Порядок `Thread 1: starting` и `Main : wait ...` может поменяться. `all done` всегда выводится последним благодаря `join()`. Если убрать `join()` и сделать поток фоновым, `all done` выведется сразу, а `finishing` не выведется вовсе.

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
- Создаются и запускаются 3 потока, потом главный поток по очереди вызывает `join` для каждого.
- Все три спят **одновременно**, программа работает ≈ **2 s, а не 6 s**: `time.sleep` отпускает GIL (как ввод-вывод).
- Порядок строк `finishing` у потоков **недетерминирован**, а строки `thread k done` идут по порядку 0, 1, 2, потому что `join` вызывается в этом порядке.
- Слайд: потоков много, но они **не параллельны** (это конкурентность, а не параллелизм).
  - EN: *Of course, multiple threads are possible, see manythreads.py (but these are not parallel).*

## 8. ThreadPool и ThreadPoolExecutor (ThreadPool vs ThreadPoolExecutor)

Есть `ThreadPool` (**[доп.]** `multiprocessing.pool.ThreadPool`, API как у `multiprocessing.Pool`) и `ThreadPoolExecutor` (`concurrent.futures`).

| | Executor | Pool |
|---|---|---|
| отменить отправленные задачи (`cancel`) | да | нет |
| наборы **разнородных** задач (разные функции через `submit`) | да | нет |
| принудительно завершить все задачи (`terminate`) | нет | да |
| несколько параллельных версий `map()` (`map`, `imap`, `imap_unordered`, `starmap`, `map_async`...) | нет | да |
| доступ к исключению, брошенному в задаче | да | нет |

EN: *There is also a ThreadPool class as opposed to a ThreadPoolExecutor:*
- EN: *Executors provide the ability to cancel issued tasks, whereas the Pool does not.*
- EN: *Executors provide the ability to work with collections of heterogeneous tasks, whereas the Pool does not.*
- EN: *Executors do not provide the ability to forcefully terminate all tasks, whereas the Pool does.*
- EN: *Executors do not provide multiple parallel versions of the map() function, whereas the Pool does.*
- EN: *Executors provide the ability to access an exception raised in a task, whereas the Pool does not.*

## 9. Многопроцессность (multiprocessing)

- `threading` хорош для задач, **ограниченных вводом-выводом** (I/O-bound). Для задач, **ограниченных процессором** (CPU-bound, как в Java), подходит **`multiprocessing`**.
  - EN: *Threading is good for I/O-bound problems. For CPU-bound problems (as we have seen them using e. g. Java), multiprocessing is an option.*
- Используются **несколько процессов**, которые выполняются **действительно параллельно**. Процессы, а не потоки.
  - EN: *It uses multiple processes which run in parallel. Uses processes, not threads.*
- Для **каждого процесса нужен новый интерпретатор Python** (**[доп.]** у каждого свой GIL, поэтому GIL не мешает).
  - EN: *Needs a new python interpreter for each process.*

<svg class="bd" viewBox="0 0 620 225" width="620" role="img" aria-label="threading: один интерпретатор и один GIL; multiprocessing: у каждого процесса свой интерпретатор и GIL"><text class="tb" x="10" y="20">threading</text><rect class="box2" x="10" y="30" width="280" height="150"/><text class="ts" x="20" y="48">1 процесс, 1 интерпретатор</text><rect class="hl" x="120" y="60" width="60" height="26"/><text class="tb tc" x="150" y="78">GIL</text><rect class="box" x="30" y="110" width="70" height="30"/><text class="t tc" x="65" y="130">T1</text><rect class="box" x="115" y="110" width="70" height="30"/><text class="t tc" x="150" y="130">T2</text><rect class="box" x="200" y="110" width="70" height="30"/><text class="t tc" x="235" y="130">T3</text><text class="ts" x="20" y="170">общая память</text><text class="ts" x="10" y="205">Python-код: 1 поток за раз</text><text class="tb" x="320" y="20">multiprocessing</text><rect class="box3" x="320" y="30" width="90" height="150"/><text class="t tc" x="365" y="50">процесс 1</text><text class="ts tc" x="365" y="68">свой Python</text><rect class="hl" x="340" y="82" width="50" height="26"/><text class="tb tc" x="365" y="100">GIL</text><rect class="box" x="335" y="118" width="60" height="24"/><text class="ts tc" x="365" y="134">поток</text><text class="ts tc" x="365" y="170">своя память</text><rect class="box3" x="420" y="30" width="90" height="150"/><text class="t tc" x="465" y="50">процесс 2</text><text class="ts tc" x="465" y="68">свой Python</text><rect class="hl" x="440" y="82" width="50" height="26"/><text class="tb tc" x="465" y="100">GIL</text><rect class="box" x="435" y="118" width="60" height="24"/><text class="ts tc" x="465" y="134">поток</text><text class="ts tc" x="465" y="170">своя память</text><rect class="box3" x="520" y="30" width="90" height="150"/><text class="t tc" x="565" y="50">процесс 3</text><text class="ts tc" x="565" y="68">свой Python</text><rect class="hl" x="540" y="82" width="50" height="26"/><text class="tb tc" x="565" y="100">GIL</text><rect class="box" x="535" y="118" width="60" height="24"/><text class="ts tc" x="565" y="134">поток</text><text class="ts tc" x="565" y="170">своя память</text><text class="ts" x="320" y="205">настоящий параллелизм на разных ядрах</text></svg>

*Рис.: потоки делят один интерпретатор и один GIL, а процессы имеют каждый свой интерпретатор, GIL и память. Источник: своя схема*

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
- **`initializer=set_global_session`** выполняется **один раз в каждом рабочем процессе** (worker) при его запуске. Глобальная `session` своя в каждом процессе (память не общая), так что это фактически «сессия на процесс», аналог `threading.local`.
- На слайде в `download_site` выводится имя процесса `multiprocessing.current_process().name` (например `ForkPoolWorker-3:Read ...`). В файле эта строка закомментирована.
- Код очень похож на версию с потоками, но **ускорение** (speedup) **меньше** (≈10 s против ≈3 s): **накладные расходы на процессы** (overhead), к тому же задача ограничена вводом-выводом.
  - EN: *The speedup is not as significant as with threading. Reason is the overhead for processes and the I/O-bound nature of the problem.*
- Для задач, ограниченных процессором, где стоимость создания процессов окупается, это **подходящий инструмент**.
  - EN: *For CPU-bound problems, where the overhead costs for setting up processes are diminishing, it is the appropriate tool.*
- Как и для потоков, есть **`ProcessPoolExecutor`** и **`Pool`**.
  - EN: *Similar to threading, there is ProcessPoolExecutor and Pool.*
- **[доп.]** `if __name__ == "__main__":` обязателен: при способе запуска (start method) `spawn` (Windows, macOS) дочерний процесс заново импортирует модуль, и без этой защиты он снова начал бы создавать пул.

## 10. Память процессов: нет общей памяти

- Процессы **по умолчанию не разделяют память**. Переменные независимы, и **`global` этого не меняет** (`global` — это глобальная переменная модуля в *своём* процессе).
  - EN: *Processes do not share memory by default. So variables are independent (the global keyword does not change that).*
- Лучше **проектировать код так, чтобы общая память не требовалась** (передавать данные аргументами и получать результаты из `map`).
  - EN: *It is often best to design code to avoid the need.*
- Если это невозможно: **`multiprocessing.shared_memory`**. **[доп.]** Также `Value`, `Array`, `Queue`, `Pipe`.
  - EN: *If this is not possible, the module multiprocessing.shared_memory offers solutions.*
- **Менеджеры** (managers) позволяют разделять объекты **даже по сети** (процесс-менеджер хранит объект, другие обращаются к нему через прокси-объект).
  - EN: *Managers allow sharing of objects even over the network.*
- **[доп.]** Аргументы и результаты передаются между процессами через **pickle** (сериализацию), это часть накладных расходов.

## 11. `fork`

- Модуль multiprocessing основан на **`fork`** — системном вызове ОС, который **создаёт копию текущего процесса вместе с памятью**. Всё, что было в памяти **до** `fork`, копируется.
  - EN: *Multiprocessing is based on the fork system. This is an OS-component which creates a copy of the current process, including memory. So everything in memory before the fork is copied.*
- Пример на C:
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
  Вывод: `Hello world!` **дважды** — родительский и дочерний процессы независимо выполняют всё после `fork()`.
  - EN: *The child and parent will execute every line of code after the fork (each separately).*

<svg class="bd" viewBox="0 0 560 210" width="560" role="img" aria-label="fork создаёт копию процесса, обе копии выполняют код после fork"><rect class="box" x="10" y="80" width="130" height="40"/><text class="t tc" x="75" y="105">процесс</text><line class="ln" x1="140" y1="100" x2="210" y2="100"/><text class="tb tc" x="175" y="92">fork()</text><line class="arr" x1="210" y1="100" x2="296" y2="52"/><line class="arr" x1="210" y1="100" x2="296" y2="148"/><rect class="box" x="300" y="28" width="250" height="44"/><text class="tb" x="310" y="46">родитель</text><text class="ts" x="310" y="64">printf → Hello world!</text><rect class="box3" x="300" y="126" width="250" height="44"/><text class="tb" x="310" y="144">потомок (копия памяти)</text><text class="ts" x="310" y="162">printf → Hello world!</text><text class="ts" x="10" y="198">после fork память у копий независима (copy-on-write)</text></svg>

*Рис.: после fork() родитель и потомок независимо выполняют остаток программы, поэтому строка печатается дважды. Источник: своя схема*

- **[доп.]** `fork` — способ запуска (start method) по умолчанию только на Linux (и в Python 3.14 там его заменил `forkserver`). На Windows `fork` нет, а на macOS по умолчанию используется **`spawn`**: запускается чистый интерпретатор и импортирует модуль. После `fork` копии памяти независимы (копирование при записи, copy-on-write), изменения в дочернем процессе родитель не видит.

## 12. Итоги (summary, со слайда)

- Модули `threading` и `multiprocessing` дают конкурентность (concurrency) в Python.
  - EN: *The threading and the multiprocessing modules in Python enable concurrency.*
- **Потоки (threading) не выполняются параллельно** (из-за GIL) и подходят в основном для задач, **ограниченных вводом-выводом** (I/O-bound).
  - EN: *Threading does not run in parallel and is mainly suitable for I/O-bound processes.*
- **Multiprocessing использует процессы, а не потоки**, и даёт **параллелизм** (parallelism), то есть подходит для задач, ограниченных процессором (CPU-bound).
  - EN: *Multiprocessing uses processes, not threads, to enable parallelism.*

### Шпаргалка
| Инструмент | Суть |
|---|---|
| GIL | в CPython Python-код в каждый момент выполняет 1 поток; GIL отпускается на вводе-выводе и `sleep` |
| `threading.Thread(target, args, daemon)` | явно созданный поток: `start()`, `join()` |
| `threading.local()` | свои данные у каждого потока (сессия на поток) |
| `threading.Lock` + `with lock:` | взаимное исключение, автоматическое освобождение |
| `ThreadPoolExecutor(max_workers)` | пул потоков: `map` (результаты по порядку), `submit` → `Future` |
| `ThreadPool` | пул в стиле `multiprocessing.Pool`: `terminate`, много вариантов `map` |
| `multiprocessing.Pool(initializer=...)` | пул процессов, по умолчанию их число = числу CPU |
| `ProcessPoolExecutor` | исполнитель на процессах |
| `shared_memory`, менеджеры | общие данные между процессами (менеджеры — даже по сети) |
| `fork` | копия процесса вместе с памятью |
| выбор | ограничено вводом-выводом (I/O-bound) → threading (или asyncio); ограничено процессором (CPU-bound) → multiprocessing |
