# Лекция 12: Python II — Introduction of Asyncio in Python

Слайды: session15.pdf

(На слайдах заголовок «Introduction of Asyncio in Python», курс Concurrent Programming Languages / Paralleelprogrammeerimise keeled, LTAT.06.022.)

Пометка **[доп.]** означает короткое уточнение из общих знаний об asyncio, которого нет на слайдах или которое там неточно.

---

## 1. Определения

- **Asyncio** позволяет использовать **asynchronous programming** с **coroutine-based concurrency** в Python.
- **Coroutines** — общая управляющая конструкция, при которой управление **кооперативно** (cooperatively) передаётся между двумя разными routines **без возврата** из них.
- **Synchronous programming** — модель, где операции выполняются **последовательно**: одна за другой (не одновременно). Программа переходит к следующей фазе, только когда предыдущая завершилась и вернула результат.
- **[доп.]** В asynchronous модели операция, которая ждёт (например, I/O), не блокирует программу: пока она ждёт, выполняется другая работа.

## 2. Зачем нужен asyncio

Асинхронное программирование нужно:
- в приложениях, которые **слишком долго выполняются**;
- в приложениях с **задержками на input/output**, где ожидание, а не вычисление (no computation);
- для задач с **множеством I/O-операций**, которые нужно выполнить одновременно.

Примеры: **Web Scraping**, **Network Services**.

**[доп.]** asyncio подходит для **I/O-bound** задач. Для **CPU-bound** задач он не ускоряет работу: всё выполняется в одном потоке, и долгое вычисление блокирует остальные coroutines (здесь нужен multiprocessing).

## 3. Parallelism vs. Concurrency

- **Parallelism** — выполнение **нескольких операций одновременно** (at a time).
- **Concurrency** — несколько задач выполняются **с перекрытием во времени** (overlapping manner).
- **Async** — **single-process** дизайн с **cooperative multitasking**. Это разновидность concurrency, хотя используется **один поток в одном процессе**.
- Диаграмма на слайде (вложенные круги): **Concurrency** (Threading, Async IO) — внешний круг, **Parallelism** (Multiprocessing) — внутренний. То есть parallelism — частный случай concurrency.
- **[доп.]** Cooperative multitasking: задача **сама** отдаёт управление (в точке `await`). В отличие от preemptive multitasking потоков ОС, где планировщик прерывает поток в любой момент. Поэтому между двумя `await` код coroutine выполняется без вмешательства других coroutines.

## 4. Subroutine vs. Coroutine

- «Routine» и «subroutine» в современном программировании часто означают одно и то же. На слайде: **routine** — программа, **subroutine** — функция в программе. Routine содержит subroutines.
- **Subroutine** — набор инструкций, который выполняется по требованию, может принимать аргументы и возвращать значение (function, procedure).
- **Coroutine** — функция, которую можно **приостановить (suspend) и возобновить (resume)**.
- **Coroutines — обобщение subroutines**: в них можно входить, выходить и возобновляться **во многих точках**.
- **Subroutines** входят в одной точке и выходят в другой.

## 5. Coroutine в asyncio

### Определение и coroutine object
- Coroutine определяется через **`async def`**. Может принимать аргументы и возвращать значение, как функция.
  ```python
  # define a coroutine
  async def custom_coro():
      # ...
  ```
- **Вызов coroutine-функции создаёт coroutine object**, но **не выполняет** её тело.
  ```python
  # create a coroutine object
  coro = custom_coro()
  ```
- **[доп.]** Если coroutine object так и не передать в `await`/task, тело не выполнится, и Python выдаст `RuntimeWarning: coroutine ... was never awaited`.

### await
- Coroutine может выполнить другую coroutine через **`await`**. Это **приостанавливает вызывающую** coroutine и планирует выполнение цели.
  ```python
  # suspend and schedule the target
  await custom_coro()
  ```
- **[доп.]** `await` можно писать только внутри `async def`. Объекты, которые можно ждать (**awaitables**): coroutines, Tasks, Futures.

### async for
- Asynchronous iterator обходят через **`async for`**:
  ```python
  # traverse an asynchronous iterator
  async for item in async_iterator:
      print(item)
  ```
- **[доп.]** Получение каждого следующего элемента может включать `await` (например, чтение из сети), и пока элемент не готов, работают другие coroutines.

### sleep
- Текущую задачу приостанавливают через **`asyncio.sleep`**, позволяя выполняться другим задачам:
  ```python
  # define a coroutine
  async def custom_coro():
      # await another coroutine
      await asyncio.sleep(1)
  ```
- **[доп.]** `time.sleep(1)` внутри coroutine **блокирует весь event loop** (и все остальные coroutines), потому что не отдаёт управление. Нужно `await asyncio.sleep(1)`.

### Пример 0: Hello world
```python
import asyncio

async def main():
    print('Hello ...')
    await asyncio.sleep(1)
    print('... World!')

loop = asyncio.get_event_loop()
loop.run_until_complete(main())
```
Печатает `Hello ...`, через 1 секунду `... World!`. `run_until_complete` запускает event loop, пока `main()` не завершится.

### Пример 1: Run a coroutine
```python
import asyncio
import time


async def custom_coro(delay, what):
    await asyncio.sleep(delay)
    print(what)

async def main():
    print(f"started at {time.strftime('%X')}")

    await asyncio.gather(custom_coro(1, ' ===> First Call '), custom_coro(2, ' ===> Second Call'))

    print(f"finished at {time.strftime('%X')}")



loop = asyncio.get_event_loop()
loop.run_until_complete(main())
```
- Две coroutines выполняются **конкурентно**: через 1 с печатается First Call, через 2 с Second Call.
- Между `started at` и `finished at` проходит **~2 секунды, а не 3**: ожидания перекрываются.
- **[доп.]** Если вместо `gather` написать `await custom_coro(1, ...)` и затем `await custom_coro(2, ...)`, получится последовательно, ~3 секунды.

## 6. Event Loop

- **Event loop** — среда выполнения coroutines **в одном потоке**.
- В event loop выполняются асинхронные **tasks**, **callbacks**, **network IO operations** и **subprocesses**.
- Стал популярен благодаря **JavaScript**.
- Создание event loop: функция **`asyncio.run()`**, или **`asyncio.get_event_loop()`** в старых версиях Python (на слайде: deprecated in Python 3.10).
  ```python
  # create and access a new asyncio event loop
  loop = asyncio.new_event_loop()
  ```
  ```python
  # get the current event loop
  loop = asyncio.get_event_loop()
  ```
- **[доп.]** Современный способ: `asyncio.run(main())` создаёт новый loop, выполняет `main()` до конца и закрывает loop. Все примеры лекции используют старый стиль `get_event_loop()` + `run_until_complete()`. Вызов `get_event_loop()` без запущенного loop в новых версиях даёт DeprecationWarning, а в Python 3.14 — ошибку.
- **[доп.]** Принцип работы: loop хранит очередь готовых задач, по очереди возобновляет их до следующего `await`, а когда ждать нечего, ждёт событий I/O или таймеров.

## 7. Task

### Что такое Task
- **Task** — объект, который **планирует и независимо выполняет** asyncio coroutine.
- Task создаётся **из coroutine** (нужен coroutine object).
- Task выполняется **независимо**: он запланирован в event loop и выполнится **независимо от того, что происходит в coroutine, которая его создала**.
- В этом отличие от прямого выполнения coroutine (`await coro`), завершения которой нужно дождаться.
- Task — **awaitable**: coroutine может дождаться его завершения через `await`:
  ```python
  # wait for a task to be done
  await task
  ```

### Создание Task
- Task можно создать и запланировать **только внутри coroutine** (`async def`). **[доп.]** Точнее, нужен уже запущенный event loop.
  ```python
  # define a coroutine
  async def task_coroutine():
      # ...
  ```
- Через **`asyncio.create_task()`**:
  ```python
  # create a task from a coroutine
  task = asyncio.create_task(task_coroutine())
  ```
- Или через текущий event loop и его метод **`create_task()`**:
  ```python
  # get the current event loop
  loop = asyncio.get_event_loop()
  # create and schedule the task
  task = loop.create_task(task_coroutine())
  ```
- **[доп.]** Task начинает выполняться не мгновенно, а когда создавшая его coroutine отдаст управление loop (дойдёт до `await`).

## 8. Исключения и отмена Task

### exception()
- Необработанное исключение coroutine внутри task получают методом **`exception()`**.
- Если task был **отменён**, `exception()` выбрасывает **`CancelledError`**:
  ```python
  try:
      # get the exception raised by a task
      exception = task.exception()
  except asyncio.CancelledError:
      # task was canceled
  ```
- Если task **ещё не завершён**, `exception()` выбрасывает **`InvalidStateError`**, его может понадобиться обработать:
  ```python
  try:
      # get the exception raised by a task
      exception = task.exception()
  except asyncio.InvalidStateError:
      # task is not yet done
  ```
- **[доп.]** Если task завершился нормально, `exception()` возвращает `None`. Результат получают через `task.result()` или `await task` (при `await` исключение задачи пробрасывается вызывающему).

### cancel()
- Запланированный task отменяют методом **`cancel()`**. Возвращает **True**, если task был отменён, и **False** иначе.
  ```python
  # cancel the task
  was_cancelled = task.cancel()
  ```
- **[доп.]** `cancel()` — это **запрос**: в coroutine в точке текущего `await` выбрасывается `CancelledError`. Coroutine может его перехватить (например, для очистки ресурсов). `False` возвращается, если task уже завершён.

### Пример 2: Event Loop, cancel and exceptions
```python
# example of how coroutines can intercept the cancellation request
import asyncio

async def cancel_me():
    print('cancel_me(): before sleep')

    try:
        # Wait for 1 hour
        await asyncio.sleep(3600)
    except asyncio.CancelledError:
        print('cancel_me(): cancel sleep')
        raise
    finally:
        print('cancel_me(): after sleep')

async def main():
    # Create a "cancel_me" Task
    task = asyncio.create_task(cancel_me())

    # Wait for 1 second
    await asyncio.sleep(1)

    print(task.cancel())
    try:
        await task
    except asyncio.CancelledError:
        print("main(): cancel_me is cancelled now")


# start the asyncio program
loop = asyncio.get_event_loop()
loop.run_until_complete(main())
```
Вывод:
```
cancel_me(): before sleep
True
cancel_me(): cancel sleep
cancel_me(): after sleep
main(): cancel_me is cancelled now
```
- `main` создаёт task и засыпает на 1 с. Task успевает начать работу и заснуть на «час».
- `task.cancel()` возвращает `True` и **сразу** печатается: отмена только запрошена.
- На `await task` управление переходит к task: в его `await asyncio.sleep(3600)` выбрасывается `CancelledError`, срабатывают `except` и `finally`.
- `raise` пробрасывает `CancelledError` дальше, поэтому `await task` в `main` тоже получает `CancelledError`. **[доп.]** Если бы `cancel_me` «проглотил» исключение (без `raise`), task завершился бы нормально и `main` не получил бы исключения.

## 9. Несколько coroutines конкурентно: gather

- Главное преимущество asyncio — можно **выполнять много coroutines конкурентно**.
- Coroutines можно создать группой, сохранить и затем выполнить все одновременно. Для этого **`asyncio.gather()`**: функция **группирует несколько awaitables**.
- `gather()` принимает **несколько tasks**, **несколько coroutines** или **смесь** tasks и coroutines:
  ```python
  # execute multiple coroutines
  asyncio.gather(coro1(), coro2())
  ```
- Список **нельзя** передать в `gather` как один аргумент. Его **распаковывают оператором `*`**:
  ```python
  # gather with an unpacked list of awaitables
  asyncio.gather(*[coro1(), coro2()])
  ```
- `gather()` возвращает **Future**. Созданный Future **автоматически планируется** в event loop. Если вызывающий больше ничего не сделает, группа всё равно выполнится, то есть **не обязательно делать `await`** на Future из `gather()`:
  ```python
  # get a future that represents multiple awaitables
  group = asyncio.gather(coro1(), coro2())
  # suspend and wait a while, the group may be executing..
  await asyncio.sleep(10)
  ```
  **[доп.]** Группа выполняется, только пока вызывающий отдаёт управление loop (здесь `await asyncio.sleep(10)`). Без `await` результаты и исключения теряются, поэтому обычно Future всё же ждут.
- **`await` на Future из `gather()` возвращает список результатов** awaitables (**[доп.]** в том же порядке, в каком они переданы, независимо от порядка завершения):
  ```python
  # run tasks and get results on one line
  results = await asyncio.gather(coro1(), coro2())
  ```
- Много coroutines собирают в список вручную или через **list comprehension**:
  ```python
  # create many coroutines
  coros = [task_coro(i) for i in range(10)]
  ```

### Future **[доп.: на слайдах только упоминается как результат gather()]**
- **Future** — объект, представляющий **результат, который появится в будущем** (eventual result) асинхронной операции. Пока операция не завершена, Future «не готов». Когда завершена, в нём лежит результат или исключение.
- Общая цель: **отделить запуск операции от получения её результата**. Код может запустить работу сейчас, продолжить делать другое и позже дождаться результата через `await future`.
- **Task — подкласс Future**, который выполняет coroutine. `gather()` возвращает Future, объединяющий несколько awaitables.
- Аналог из Java: `Future` / `CompletableFuture` (там результат ждут через `get()`, блокируя поток; в asyncio через `await`, приостанавливая только coroutine).

### Пример 3: Multiple coroutines in a list
```python
# example of gather for many coroutines in a list
import asyncio

import asyncio


# coroutine used for a task
async def task_coro(value):
    # report a message
    print(f'     >task {value} executing')
    # sleep for a moment
    await asyncio.sleep(1)


# coroutine used for the entry point
async def main():
    # report a message
    print(' ===> main starting')
    # create many coroutines
    coros = [task_coro(i) for i in range(20)]
    # run the tasks
    await asyncio.gather(*coros)
    # report a message
    print(' ===> main done')


# start the asyncio program
loop = asyncio.get_event_loop()
loop.run_until_complete(main())
```
- Печатается `main starting`, затем сразу 20 строк `>task i executing` (i = 0…19), затем примерно через **1 секунду** `main done`.
- Все 20 coroutines спят **одновременно**, поэтому общее время ~1 с, а не 20 с.

## 10. Summary

- asyncio даёт **concurrency в одном потоке** через **cooperative multitasking**: coroutine отдаёт управление на `await`.
- **Coroutine** (`async def`) можно приостанавливать и возобновлять. Вызов создаёт coroutine object, но не выполняет его.
- **Event loop** выполняет coroutines, tasks, callbacks и I/O в одном потоке.
- **Task** независимо выполняет coroutine в event loop. Его можно ждать, отменять (`cancel()`), получать исключение (`exception()`).
- **`gather()`** запускает несколько awaitables конкурентно и возвращает **Future**, `await` на котором даёт список результатов.
- Подходит для **I/O-bound** задач (web scraping, network services).

### Шпаргалка
| Конструкция | Суть |
|---|---|
| `async def f():` | определить coroutine |
| `f()` | создать coroutine object (не выполняет) |
| `await x` | приостановить текущую coroutine до завершения awaitable `x` |
| `async for item in it:` | обойти asynchronous iterator |
| `await asyncio.sleep(t)` | приостановить и отдать управление другим задачам |
| `asyncio.run(main())` | создать loop, выполнить `main`, закрыть loop |
| `asyncio.get_event_loop()` / `new_event_loop()` | получить текущий / создать новый loop (старый стиль) |
| `loop.run_until_complete(main())` | выполнять loop до завершения `main` |
| `asyncio.create_task(coro)` / `loop.create_task(coro)` | обернуть coroutine в Task и запланировать |
| `task.cancel()` | запросить отмену, True/False |
| `task.exception()` | исключение задачи; `InvalidStateError`, если не завершена; `CancelledError`, если отменена |
| `asyncio.gather(*aws)` | выполнить awaitables конкурентно, вернуть Future со списком результатов |
