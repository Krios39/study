# Лекция 12: Python II — введение в asyncio (Introduction of Asyncio in Python)

Слайды: session15.pdf

(На слайдах заголовок «Introduction of Asyncio in Python», курс Concurrent Programming Languages / Paralleelprogrammeerimise keeled, LTAT.06.022.)

Пометка **[доп.]** означает короткое уточнение из общих знаний об asyncio, которого нет на слайдах или которое там неточно.

---

## 1. Определения

- **Asyncio** позволяет использовать **асинхронное программирование** (asynchronous programming) с **конкурентностью на основе сопрограмм** (coroutine-based concurrency) в Python.
  - EN: *Asyncio allows us to use asynchronous programming with coroutine-based concurrency in Python.*
- **Сопрограммы** (coroutines) — общая управляющая конструкция, при которой управление **кооперативно** (cooperatively) передаётся между двумя разными процедурами (routines) **без возврата** из них.
  - EN: *Coroutines are a general control structure whereby flow control is cooperatively passed between two different routines without returning.*
- **Синхронное программирование** (synchronous programming) — модель, где операции выполняются **последовательно**: одна за другой (не одновременно). Программа переходит к следующей фазе, только когда предыдущая завершилась и вернула результат.
  - EN: *Synchronous programming is a programming model where operations take place sequentially. Operations occur one after the other (not at the same time). Once a phase has been completed and an outcome has been returned, the program moves on to the next phase.*
- **[доп.]** В асинхронной модели операция, которая ждёт (например, ввода-вывода), не блокирует программу: пока она ждёт, выполняется другая работа.

## 2. Зачем нужен asyncio

**Асинхронное программирование** (asynchronous programming) нужно:
- в приложениях, которые **слишком долго выполняются**;
  - EN: *In the application, that takes too much time to execute.*
- в приложениях с **задержками на операциях ввода-вывода**, где основное время уходит на ожидание, а не на вычисления;
  - EN: *In an application that has a delay for input or output operations, no computation.*
- для задач с **множеством операций ввода-вывода**, которые нужно выполнить одновременно.
  - EN: *For the tasks that have multiple input or output operations to be executed at once.*

Примеры: **сбор данных с веб-сайтов** (web scraping), **сетевые сервисы** (network services).

EN: *Examples: Web Scraping, Network Services.*

**[доп.]** asyncio подходит для задач, **ограниченных вводом-выводом** (I/O-bound). Задачи, **ограниченные процессором** (CPU-bound), он не ускоряет: всё выполняется в одном потоке, и долгое вычисление блокирует остальные сопрограммы (здесь нужен multiprocessing).

## 3. Параллелизм и конкурентность (parallelism vs. concurrency)

- **Параллелизм** (parallelism) — выполнение **нескольких операций в один и тот же момент**.
  - EN: *Parallelism involves performing multiple operations at a time.*
- **Конкурентность** (concurrency) — несколько задач выполняются **с перекрытием во времени**.
  - EN: *Concurrency involves multiple tasks running in an overlapping manner.*
- **Асинхронный подход** (async) — **однопроцессный** дизайн с **кооперативной многозадачностью** (cooperative multitasking). Это разновидность конкурентности, хотя используется **один поток в одном процессе**.
  - EN: *Async is a single-process design that uses cooperative multitasking. It is somehow of concurrency despite using a single thread in a single process.*
- Диаграмма на слайде (вложенные круги): **Concurrency** (Threading, Async IO) — внешний круг, **Parallelism** (Multiprocessing) — внутренний. То есть параллелизм — частный случай конкурентности.
- **[доп.]** При кооперативной многозадачности задача **сама** отдаёт управление (в точке `await`). В отличие от вытесняющей многозадачности (preemptive multitasking) потоков ОС, где планировщик прерывает поток в любой момент. Поэтому между двумя `await` код сопрограммы выполняется без вмешательства других сопрограмм.

## 4. Подпрограмма и сопрограмма (subroutine vs. coroutine)

- «Процедура» (routine) и «подпрограмма» (subroutine) в современном программировании часто означают одно и то же. На слайде: **процедура** — это программа, **подпрограмма** — функция в программе. Процедура содержит подпрограммы.
  - EN: *A "routine" and "subroutine" often refer to the same thing in modern programming. Routine is a program, whereas a subroutine is a function in the program. Routine has subroutines.*
- **Подпрограмма** — набор инструкций, который выполняется по требованию, может принимать аргументы и возвращать значение (её также называют функцией или процедурой).
  - EN: *Subroutine is a module of instructions that can be executed on demand and may take arguments and return a value, also called a function or procedure.*
- **Сопрограмма** (coroutine) — функция, которую можно **приостановить и возобновить**.
  - EN: *Coroutine is a function that can be suspended and resumed.*
- **Сопрограммы — обобщение подпрограмм**: в них можно входить, выходить и возобновлять их **во многих точках**.
  - EN: *Coroutines are a more generalized form of subroutines. It can be entered, exited, and resumed at many different points.*
- В **подпрограмму** входят в одной точке, а выходят в другой.
  - EN: *Subroutines are entered at one point and exited at another point.*

## 5. Сопрограмма в asyncio (coroutine)

### Определение и объект сопрограммы (coroutine object)
- Сопрограмма определяется через **`async def`**. Она может принимать аргументы и возвращать значение, как функция.
  - EN: *It can be defined via the "async def" expression. It can take arguments and return a value, just like a function.*
  ```python
  # define a coroutine
  async def custom_coro():
      # ...
  ```
- **Вызов функции-сопрограммы создаёт объект сопрограммы** (coroutine object), но **не выполняет** её тело.
  - EN: *Calling a coroutine function will create a coroutine object. It does not execute the coroutine function.*
  ```python
  # create a coroutine object
  coro = custom_coro()
  ```
- **[доп.]** Если объект сопрограммы так и не передать в `await` или в задачу, тело не выполнится, и Python выдаст `RuntimeWarning: coroutine ... was never awaited`.

### await
- Сопрограмма может выполнить другую сопрограмму через **`await`**. Это **приостанавливает вызывающую** сопрограмму и планирует выполнение целевой.
  - EN: *A coroutine can execute another coroutine via the await expression. This suspends the caller and schedules the target for execution.*
  ```python
  # suspend and schedule the target
  await custom_coro()
  ```
- **[доп.]** `await` можно писать только внутри `async def`. Объекты, которые можно ждать (**ожидаемые объекты**, awaitables): сопрограммы, Task, Future.

### async for
- Асинхронный итератор (asynchronous iterator) обходят через **`async for`**:
  - EN: *An asynchronous iterator can be traversed using the "async for" expression.*
  ```python
  # traverse an asynchronous iterator
  async for item in async_iterator:
      print(item)
  ```
- **[доп.]** Получение каждого следующего элемента может включать `await` (например, чтение из сети), и пока элемент не готов, работают другие сопрограммы.

### sleep
- Текущую задачу приостанавливают через **`asyncio.sleep`**, давая выполняться другим задачам:
  - EN: *Suspending the current task is by using "sleep", allowing other tasks to run.*
  ```python
  # define a coroutine
  async def custom_coro():
      # await another coroutine
      await asyncio.sleep(1)
  ```
- **[доп.]** `time.sleep(1)` внутри сопрограммы **блокирует весь цикл событий** (event loop) и все остальные сопрограммы, потому что не отдаёт управление. Нужно `await asyncio.sleep(1)`.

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
Печатает `Hello ...`, через 1 секунду `... World!`. `run_until_complete` запускает цикл событий, пока `main()` не завершится.

### Пример 1: запуск сопрограммы (run a coroutine)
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
- Две сопрограммы выполняются **конкурентно**: через 1 с печатается First Call, через 2 с — Second Call.
- Между `started at` и `finished at` проходит **~2 секунды, а не 3**: ожидания перекрываются.
- **[доп.]** Если вместо `gather` написать `await custom_coro(1, ...)` и затем `await custom_coro(2, ...)`, получится последовательно, ~3 секунды.

## 6. Цикл событий (event loop)

- **Цикл событий** (event loop) — среда выполнения сопрограмм **в одном потоке**.
  - EN: *The event loop is an environment for executing coroutines in a single thread.*
- В цикле событий выполняются асинхронные **задачи** (tasks), **обратные вызовы** (callbacks), **сетевые операции ввода-вывода** и **подпроцессы** (subprocesses).
  - EN: *Asynchronous tasks, callbacks, network IO operations, and subprocesses are run in event loops.*
- Стал популярен благодаря **JavaScript**.
  - EN: *It has recently become very popular, given their use in JavaScript.*
- Цикл событий создают функцией **`asyncio.run()`** или **`asyncio.get_event_loop()`** в старых версиях Python (на слайде: устарело в Python 3.10, deprecated).
  - EN: *We create an event loop in asyncio applications via the asyncio.run() function, or asyncio.get_event_loop() in old version of python (deprecated in Python 3.10).*
  ```python
  # create and access a new asyncio event loop
  loop = asyncio.new_event_loop()
  ```
  ```python
  # get the current event loop
  loop = asyncio.get_event_loop()
  ```
- **[доп.]** Современный способ: `asyncio.run(main())` создаёт новый цикл, выполняет `main()` до конца и закрывает цикл. Все примеры лекции используют старый стиль `get_event_loop()` + `run_until_complete()`. Вызов `get_event_loop()` без запущенного цикла в новых версиях даёт DeprecationWarning, а в Python 3.14 — ошибку.
- **[доп.]** Принцип работы: цикл хранит очередь готовых задач, по очереди возобновляет их до следующего `await`, а когда выполнять нечего, ждёт событий ввода-вывода или таймеров.

## 7. Задача (Task)

### Что такое Task
- **Задача** (Task) — объект, который **планирует и независимо выполняет** сопрограмму asyncio.
  - EN: *A Task is an object that schedules and independently runs an asyncio coroutine.*
- Задача создаётся **из сопрограммы** (нужен объект сопрограммы).
  - EN: *A task is created from a coroutine. It requires a coroutine object.*
- Задача выполняется **независимо**: она запланирована в цикле событий и выполнится **независимо от того, что происходит в сопрограмме, которая её создала**.
  - EN: *A task is executed independently. Consequently, it is scheduled in the asyncio event loop and will execute regardless of what happens in the coroutine that created it.*
- В этом отличие от прямого выполнения сопрограммы (`await coro`), завершения которой нужно дождаться.
  - EN: *It differs from executing a coroutine directly, which must be waited for to complete.*
- Задача — **ожидаемый объект** (awaitable): сопрограмма может дождаться её завершения через `await`:
  - EN: *An awaitable task means that a coroutine can wait until it is completed using the await expression.*
  ```python
  # wait for a task to be done
  await task
  ```

### Создание Task
- Задачу можно создать и запланировать **только внутри сопрограммы** (`async def`). **[доп.]** Точнее, нужен уже запущенный цикл событий.
  - EN: *A Task can only be defined and scheduled within a coroutine using the async def expression.*
  ```python
  # define a coroutine
  async def task_coroutine():
      # ...
  ```
- Через **`asyncio.create_task()`**:
  - EN: *A task can be created using the asyncio.create_task() function.*
  ```python
  # create a task from a coroutine
  task = asyncio.create_task(task_coroutine())
  ```
- Или через текущий цикл событий и его метод **`create_task()`**:
  - EN: *We can acquire an instance to the current event loop via the asyncio.get_event_loop() function. The create_task() method can then be used to create a Task instance and schedule it for execution.*
  ```python
  # get the current event loop
  loop = asyncio.get_event_loop()
  # create and schedule the task
  task = loop.create_task(task_coroutine())
  ```
- **[доп.]** Задача начинает выполняться не мгновенно, а когда создавшая её сопрограмма отдаст управление циклу (дойдёт до `await`).

## 8. Исключения и отмена задачи (Task)

### exception()
- Необработанное исключение (unhandled exception) сопрограммы внутри задачи получают методом **`exception()`**.
  - EN: *We can retrieve an unhandled exception in the coroutine wrapped by a task via the exception() method.*
- Если задача была **отменена**, `exception()` выбрасывает **`CancelledError`**:
  ```python
  try:
      # get the exception raised by a task
      exception = task.exception()
  except asyncio.CancelledError:
      # task was canceled
  ```
- Если задача **ещё не завершена**, `exception()` выбрасывает **`InvalidStateError`**, и его может понадобиться обработать:
  - EN: *If the task is not yet done, then an InvalidStateError exception is raised when calling the exception() method and may need to be handled.*
  ```python
  try:
      # get the exception raised by a task
      exception = task.exception()
  except asyncio.InvalidStateError:
      # task is not yet done
  ```
- **[доп.]** Если задача завершилась нормально, `exception()` возвращает `None`. Результат получают через `task.result()` или `await task` (при `await` исключение задачи передаётся вызывающему).

### cancel()
- Запланированную задачу отменяют методом **`cancel()`**. Он возвращает **True**, если задача была отменена, и **False** в противном случае.
  - EN: *We can cancel a scheduled task via the cancel() method. The cancel method returns True if the task was canceled, or False otherwise.*
  ```python
  # cancel the task
  was_cancelled = task.cancel()
  ```
- **[доп.]** `cancel()` — это **запрос**: в сопрограмме в точке текущего `await` выбрасывается `CancelledError`. Сопрограмма может его перехватить (например, чтобы освободить ресурсы). `False` возвращается, если задача уже завершена.

### Пример 2: цикл событий, отмена и исключения (event loop, cancel and exceptions)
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
- `main` создаёт задачу и засыпает на 1 с. Задача успевает начать работу и заснуть на «час».
- `task.cancel()` возвращает `True`, и это **сразу** печатается: отмена только запрошена.
- На `await task` управление переходит к задаче: в её `await asyncio.sleep(3600)` выбрасывается `CancelledError`, срабатывают `except` и `finally`.
- `raise` передаёт `CancelledError` дальше, поэтому `await task` в `main` тоже получает `CancelledError`. **[доп.]** Если бы `cancel_me` «проглотил» исключение (без `raise`), задача завершилась бы нормально и `main` не получил бы исключения.

## 9. Несколько сопрограмм конкурентно: gather

- Главное преимущество asyncio — можно **выполнять много сопрограмм** (coroutines) **конкурентно**.
  - EN: *One of main benefit of asyncio is that we can run many coroutines concurrently.*
- Сопрограммы можно создать группой, сохранить и затем выполнить все одновременно. Для этого служит **`asyncio.gather()`**: функция **объединяет несколько ожидаемых объектов** (awaitables).
  - EN: *It is possible to create these coroutines in a group and then store them, then execute them all at the same time. This can be achieved using the asyncio.gather() function, which allows the caller to group multiple awaitables together.*
- `gather()` принимает **несколько задач**, **несколько сопрограмм** или **смесь** задач и сопрограмм:
  - EN: *gather() function can be used for multiple tasks, multiple coroutines, or a mixture of tasks and coroutines.*
  ```python
  # execute multiple coroutines
  asyncio.gather(coro1(), coro2())
  ```
- Список **нельзя** передать в `gather` одним аргументом. Его **распаковывают оператором `*`**:
  - EN: *We cannot create a list or collection of awaitables and provide it to gather. A list of awaitables can be provided by unpacking them into separate expressions using the star operator (*).*
  ```python
  # gather with an unpacked list of awaitables
  asyncio.gather(*[coro1(), coro2()])
  ```
- `gather()` возвращает **Future**. Созданный Future **автоматически планируется** в цикле событий. Если вызывающий больше ничего не сделает, группа всё равно выполнится, то есть **не обязательно делать `await`** на Future из `gather()`:
  - EN: *Once the Future object is created it is scheduled automatically within the event loop. If the caller did nothing else, the scheduled group of awaitables will run. In other words, do not have to await the Future that is returned from gather().*
  ```python
  # get a future that represents multiple awaitables
  group = asyncio.gather(coro1(), coro2())
  # suspend and wait a while, the group may be executing..
  await asyncio.sleep(10)
  ```
  **[доп.]** Группа выполняется, только пока вызывающий отдаёт управление циклу (здесь `await asyncio.sleep(10)`). Без `await` результаты и исключения теряются, поэтому обычно Future всё же ждут.
- **`await` на Future из `gather()` возвращает список результатов** ожидаемых объектов (**[доп.]** в том же порядке, в каком они переданы, независимо от порядка завершения):
  - EN: *Awaiting the Future returned from gather() will return a list of return values from the awaitables.*
  ```python
  # run tasks and get results on one line
  results = await asyncio.gather(coro1(), coro2())
  ```
- Много сопрограмм собирают в список вручную или через **генератор списка** (list comprehension):
  - EN: *We can collect many coroutines into a list manually or using a list comprehension.*
  ```python
  # create many coroutines
  coros = [task_coro(i) for i in range(10)]
  ```

### Future **[доп.: на слайдах только упоминается как результат gather()]**
- **Future** — объект, представляющий **результат, который появится в будущем** (eventual result) асинхронной операции. Пока операция не завершена, Future «не готов». Когда она завершена, в нём лежит результат или исключение.
  - EN: *A Future represents the eventual result of an asynchronous operation; when the operation is done it holds a result or an exception.* **[доп.]**
- Общая цель: **отделить запуск операции от получения её результата**. Код может запустить работу сейчас, заняться другим и позже дождаться результата через `await future`.
- **Task — подкласс Future**, который выполняет сопрограмму. `gather()` возвращает Future, объединяющий несколько ожидаемых объектов.
  - EN: *Task is a subclass of Future that runs a coroutine.* **[доп.]**
- Аналог в Java: `Future` / `CompletableFuture` (там результат ждут через `get()`, блокируя поток; в asyncio — через `await`, приостанавливая только сопрограмму).

### Пример 3: несколько сопрограмм в списке (multiple coroutines in a list)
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
- Все 20 сопрограмм спят **одновременно**, поэтому общее время ~1 с, а не 20 с.

## 10. Итоги (summary)

- asyncio даёт **конкурентность в одном потоке** через **кооперативную многозадачность** (cooperative multitasking): сопрограмма отдаёт управление на `await`.
- **Сопрограмму** (coroutine, `async def`) можно приостанавливать и возобновлять. Вызов создаёт объект сопрограммы, но не выполняет его.
- **Цикл событий** (event loop) выполняет сопрограммы, задачи, обратные вызовы и ввод-вывод в одном потоке.
- **Задача** (Task) независимо выполняет сопрограмму в цикле событий. Её можно ждать, отменять (`cancel()`), получать её исключение (`exception()`).
- **`gather()`** запускает несколько ожидаемых объектов (awaitables) конкурентно и возвращает **Future**; `await` на нём даёт список результатов.
- Подходит для задач, **ограниченных вводом-выводом** (I/O-bound): сбор данных с сайтов, сетевые сервисы.

### Шпаргалка
| Конструкция | Суть |
|---|---|
| `async def f():` | определить сопрограмму |
| `f()` | создать объект сопрограммы (не выполняет её) |
| `await x` | приостановить текущую сопрограмму до завершения ожидаемого объекта `x` |
| `async for item in it:` | обойти асинхронный итератор |
| `await asyncio.sleep(t)` | приостановиться и отдать управление другим задачам |
| `asyncio.run(main())` | создать цикл событий, выполнить `main`, закрыть цикл |
| `asyncio.get_event_loop()` / `new_event_loop()` | получить текущий / создать новый цикл событий (старый стиль) |
| `loop.run_until_complete(main())` | выполнять цикл событий до завершения `main` |
| `asyncio.create_task(coro)` / `loop.create_task(coro)` | обернуть сопрограмму в Task и запланировать |
| `task.cancel()` | запросить отмену, True/False |
| `task.exception()` | исключение задачи; `InvalidStateError`, если она не завершена; `CancelledError`, если отменена |
| `asyncio.gather(*aws)` | выполнить ожидаемые объекты конкурентно, вернуть Future со списком результатов |
