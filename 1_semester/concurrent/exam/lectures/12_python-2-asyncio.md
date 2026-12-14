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

<svg class="bd" viewBox="0 0 620 195" width="620" role="img" aria-label="sync vs async timeline"><text x="10" y="49" class="tb">sync</text><rect x="100" y="30" width="40" height="28" class="box"/><text x="120" y="49" class="t tc">A</text><rect x="140" y="30" width="120" height="28" class="box2"/><text x="200" y="49" class="ts tc">A ждёт I/O</text><rect x="260" y="30" width="30" height="28" class="box"/><text x="275" y="49" class="t tc">A</text><rect x="290" y="30" width="40" height="28" class="box3"/><text x="310" y="49" class="t tc">B</text><rect x="330" y="30" width="120" height="28" class="box2"/><text x="390" y="49" class="ts tc">B ждёт I/O</text><rect x="450" y="30" width="30" height="28" class="box3"/><text x="465" y="49" class="t tc">B</text><text x="490" y="49" class="ts">конец</text><text x="10" y="119" class="tb">async</text><rect x="100" y="100" width="40" height="28" class="box"/><text x="120" y="119" class="t tc">A</text><rect x="140" y="100" width="40" height="28" class="box3"/><text x="160" y="119" class="t tc">B</text><line x1="180" y1="114" x2="260" y2="114" class="dash"/><rect x="260" y="100" width="30" height="28" class="box"/><text x="275" y="119" class="t tc">A</text><rect x="300" y="100" width="30" height="28" class="box3"/><text x="315" y="119" class="t tc">B</text><text x="340" y="119" class="ts">конец раньше</text><rect x="140" y="134" width="120" height="9" class="box2"/><rect x="180" y="147" width="120" height="9" class="box2"/><text x="310" y="152" class="ts">ожидания A и B перекрываются</text><line x1="100" y1="178" x2="600" y2="178" class="arr"/><text x="560" y="193" class="ts">время</text></svg>

*Рис.: синхронно B ждёт, пока A закончит вместе с ожиданием I/O; асинхронно B работает, пока A ждёт. Источник: своя схема*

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

![Конкурентность и параллелизм: вложенные круги](img/12/concurrency-parallelism.png)

*Рис.: параллелизм (multiprocessing) — частный случай конкурентности, куда входят threading и asyncio. Источник: слайды session15.pdf, с. 4*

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

<svg class="bd" viewBox="0 0 620 215" width="620" role="img" aria-label="subroutine vs coroutine control flow"><text x="10" y="18" class="tb">Подпрограмма: 1 вход, 1 выход</text><text x="10" y="48" class="ts">caller</text><text x="10" y="80" class="ts">f()</text><rect x="90" y="36" width="80" height="16" class="box"/><line x1="170" y1="52" x2="180" y2="68" class="arr"/><rect x="180" y="70" width="160" height="16" class="box2"/><line x1="340" y1="70" x2="350" y2="54" class="arr"/><text x="350" y="78" class="ts">return</text><rect x="350" y="36" width="120" height="16" class="box"/><text x="10" y="120" class="tb">Сопрограмма: вход, выход и возобновление в разных точках</text><text x="10" y="150" class="ts">caller</text><text x="10" y="182" class="ts">coro</text><rect x="90" y="138" width="60" height="16" class="box"/><line x1="150" y1="154" x2="160" y2="170" class="arr"/><rect x="160" y="172" width="70" height="16" class="box2"/><line x1="230" y1="172" x2="240" y2="156" class="arr"/><rect x="240" y="138" width="60" height="16" class="box"/><line x1="300" y1="154" x2="310" y2="170" class="arr"/><rect x="310" y="172" width="70" height="16" class="box2"/><line x1="380" y1="172" x2="390" y2="156" class="arr"/><rect x="390" y="138" width="60" height="16" class="box"/><line x1="450" y1="154" x2="460" y2="170" class="arr"/><rect x="460" y="172" width="70" height="16" class="box2"/><line x1="530" y1="172" x2="540" y2="156" class="arr"/><rect x="540" y="138" width="60" height="16" class="box"/><text x="195" y="205" class="ts tc">пауза</text><text x="345" y="205" class="ts tc">resume / пауза</text><text x="495" y="205" class="ts tc">return</text></svg>

*Рис.: подпрограмма выполняется целиком до return; сопрограмма много раз отдаёт управление и возобновляется с того же места. Источник: своя схема*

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

<svg class="bd" viewBox="0 0 560 220" width="560" role="img" aria-label="gather vs sequential await timeline"><text x="10" y="20" class="tb">gather: ~2 с</text><text x="10" y="45" class="ts">coro(1)</text><rect x="130" y="30" width="120" height="22" class="box2"/><text x="190" y="46" class="ts tc">sleep 1</text><text x="258" y="46" class="ts">First</text><text x="10" y="73" class="ts">coro(2)</text><rect x="130" y="58" width="240" height="22" class="box2"/><text x="250" y="74" class="ts tc">sleep 2</text><text x="378" y="74" class="ts">Second</text><text x="10" y="110" class="tb">два await подряд: ~3 с</text><text x="10" y="135" class="ts">coro(1)</text><rect x="130" y="120" width="120" height="22" class="box2"/><text x="190" y="136" class="ts tc">sleep 1</text><text x="10" y="163" class="ts">coro(2)</text><rect x="250" y="148" width="240" height="22" class="box2"/><text x="370" y="164" class="ts tc">sleep 2</text><line x1="130" y1="188" x2="545" y2="188" class="arr"/><line x1="130" y1="184" x2="130" y2="192" class="ln"/><line x1="250" y1="184" x2="250" y2="192" class="ln"/><line x1="370" y1="184" x2="370" y2="192" class="ln"/><line x1="490" y1="184" x2="490" y2="192" class="ln"/><text x="130" y="208" class="ts tc">0</text><text x="250" y="208" class="ts tc">1 с</text><text x="370" y="208" class="ts tc">2 с</text><text x="490" y="208" class="ts tc">3 с</text><line x1="370" y1="28" x2="370" y2="82" class="dash"/></svg>

*Рис.: с gather сон 1 с и сон 2 с идут одновременно (итого около 2 с), подряд — складываются (около 3 с). Источник: своя схема*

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

<svg class="bd" viewBox="0 0 600 220" width="600" role="img" aria-label="event loop cycle"><rect x="20" y="20" width="250" height="44" class="box"/><text x="145" y="47" class="t tc">очередь готовых задач</text><rect x="330" y="20" width="250" height="44" class="box3"/><text x="455" y="47" class="t tc">выполнить задачу до await</text><rect x="330" y="150" width="250" height="44" class="box2"/><text x="455" y="177" class="t tc">задача ждёт I/O или таймер</text><rect x="20" y="150" width="250" height="44" class="box"/><text x="145" y="177" class="t tc">событие наступило</text><line x1="270" y1="42" x2="326" y2="42" class="arr"/><line x1="455" y1="64" x2="455" y2="146" class="arr"/><text x="463" y="110" class="ts">await</text><line x1="330" y1="172" x2="274" y2="172" class="arr"/><line x1="145" y1="150" x2="145" y2="68" class="arr"/><text x="153" y="110" class="ts">снова в очередь</text><text x="300" y="214" class="ts tc">всё это крутится в одном потоке</text></svg>

*Рис.: цикл событий берёт готовую задачу, выполняет её до await, а когда событие наступает, возвращает задачу в очередь. Источник: своя схема*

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

<svg class="bd" viewBox="0 0 640 200" width="640" role="img" aria-label="task cancel timeline"><text x="10" y="58" class="tb">main</text><text x="10" y="138" class="tb">task</text><rect x="70" y="40" width="90" height="26" class="box"/><text x="115" y="58" class="ts tc">create_task</text><line x1="160" y1="53" x2="320" y2="53" class="dash"/><text x="240" y="45" class="ts tc">sleep(1)</text><rect x="320" y="40" width="110" height="26" class="box"/><text x="375" y="58" class="ts tc">cancel(): True</text><rect x="430" y="40" width="80" height="26" class="box"/><text x="470" y="58" class="ts tc">await task</text><rect x="560" y="40" width="75" height="26" class="hl"/><text x="597" y="58" class="ts tc">except</text><line x1="160" y1="66" x2="168" y2="116" class="arr"/><rect x="170" y="120" width="90" height="26" class="box3"/><text x="215" y="138" class="ts tc">before sleep</text><rect x="260" y="120" width="210" height="26" class="box2"/><text x="365" y="138" class="ts tc">sleep(3600)</text><line x1="505" y1="66" x2="478" y2="116" class="arr-r"/><rect x="470" y="120" width="90" height="26" class="hl"/><text x="515" y="138" class="ts tc">Cancelled</text><line x1="560" y1="120" x2="585" y2="70" class="arr-r"/><text x="590" y="100" class="ts">raise</text><text x="515" y="164" class="ts tc">except, finally</text><text x="320" y="192" class="ts tc">cancel() лишь запрос: ошибка возникает в задаче на её await</text></svg>

*Рис.: ход примера 2 — отмена запрошена в main, CancelledError выброшен в задаче на sleep и через raise вернулся в main. Источник: своя схема*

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

<svg class="bd" viewBox="0 0 580 160" width="580" role="img" aria-label="gather results order"><rect x="10" y="60" width="160" height="40" class="box"/><text x="90" y="85" class="t tc">gather(c1, c2, c3)</text><rect x="230" y="10" width="160" height="34" class="box2"/><text x="310" y="32" class="ts tc">c1: готова 2-й</text><rect x="230" y="63" width="160" height="34" class="box2"/><text x="310" y="85" class="ts tc">c2: готова 1-й</text><rect x="230" y="116" width="160" height="34" class="box2"/><text x="310" y="138" class="ts tc">c3: готова 3-й</text><line x1="170" y1="75" x2="226" y2="30" class="arr"/><line x1="170" y1="80" x2="226" y2="80" class="arr"/><line x1="170" y1="85" x2="226" y2="130" class="arr"/><line x1="390" y1="30" x2="446" y2="75" class="arr"/><line x1="390" y1="80" x2="446" y2="80" class="arr"/><line x1="390" y1="130" x2="446" y2="85" class="arr"/><rect x="450" y="60" width="120" height="40" class="box3"/><text x="510" y="85" class="t tc">[r1, r2, r3]</text></svg>

*Рис.: gather ждёт все ожидаемые объекты и возвращает результаты в порядке передачи, а не завершения. Источник: своя схема*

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
