# Карточки — Лекция 12: Python II — Introduction of Asyncio in Python

<details>
<summary><b>Q:</b> What is asyncio?</summary>

Библиотека Python для **asynchronous programming** с **coroutine-based concurrency**. Все coroutines выполняются в **одном потоке** в **event loop** и сами отдают управление в точках `await` (cooperative multitasking).

</details>

<details>
<summary><b>Q:</b> What is synchronous programming?</summary>

Модель, где операции выполняются **последовательно**, одна за другой, а не одновременно. К следующей фазе программа переходит, только когда предыдущая завершилась и вернула результат. Если операция ждёт I/O, вся программа ждёт вместе с ней.

</details>

<details>
<summary><b>Q:</b> For which kinds of applications do we need asynchronous programming? Give examples.</summary>

- Приложения, которые **слишком долго выполняются**.
- Приложения с **задержками на input/output** (ожидание, а не вычисление).
- Задачи с **множеством I/O-операций**, которые нужно выполнить одновременно.

Примеры: **Web Scraping**, **Network Services**.

</details>

<details>
<summary><b>Q:</b> Is asyncio useful for CPU-bound tasks? Why?</summary>

[доп.] Нет. asyncio работает в **одном потоке**, и coroutine отдаёт управление только на `await`. Долгое вычисление ничего не ждёт, поэтому не отдаёт управление и блокирует остальные coroutines. Ускорения нет. Для CPU-bound нужен multiprocessing (настоящий parallelism).

</details>

<details>
<summary><b>Q:</b> Parallelism vs. concurrency? Where does async fit?</summary>

- **Parallelism:** несколько операций выполняются **в один и тот же момент** (Multiprocessing).
- **Concurrency:** несколько задач выполняются **с перекрытием во времени** (Threading, Async IO).
- Parallelism — частный случай concurrency (на слайде внутренний круг в круге concurrency).

**Async** — single-process дизайн с **cooperative multitasking**: это concurrency, хотя используется **один поток в одном процессе**.

</details>

<details>
<summary><b>Q:</b> What is cooperative multitasking, and how does it differ from preemptive multitasking of threads?</summary>

- **Cooperative:** задача **сама** отдаёт управление (в asyncio — на `await`). Пока она не дошла до `await`, никто её не прервёт.
- [доп.] **Preemptive:** планировщик ОС может прервать поток **в любой момент**.

Следствие: в asyncio код между двумя `await` выполняется без вмешательства других coroutines. Но одна «невежливая» coroutine, которая не отдаёт управление, останавливает все.

</details>

<details>
<summary><b>Q:</b> Subroutine vs. coroutine?</summary>

- **Subroutine** (function, procedure): **вход в одной точке, выход в другой**. Выполняется по требованию, может принимать аргументы и возвращать значение.
- **Coroutine:** функция, которую можно **приостановить и возобновить**. Обобщение subroutine: можно входить, выходить и возобновляться **во многих точках**. Управление кооперативно передаётся между routines без возврата.

</details>

<details>
<summary><b>Q:</b> How do you define a coroutine in Python, and what happens when you call it?</summary>

Через **`async def`**:
```python
# define a coroutine
async def custom_coro():
    # ...
```
Вызов `coro = custom_coro()` **не выполняет** тело. Он создаёт **coroutine object**. Тело выполнится, только когда объект передадут в `await`, в task или в event loop.

[доп.] Если объект так и не запустить, Python предупредит: `coroutine ... was never awaited`.

</details>

<details>
<summary><b>Q:</b> What does `await` do?</summary>

`await custom_coro()` **приостанавливает вызывающую coroutine** и планирует выполнение целевой. Вызывающая продолжит работу, когда цель завершится, и получит её результат. Пока вызывающая приостановлена, event loop может выполнять другие задачи.

[доп.] `await` разрешён только внутри `async def`. Awaitables: coroutines, Tasks, Futures.

</details>

<details>
<summary><b>Q:</b> What is `async for` used for?</summary>

Для обхода **asynchronous iterator**:
```python
async for item in async_iterator:
    print(item)
```
[доп.] Получение следующего элемента может требовать ожидания (например, данные из сети). На это время управление отдаётся event loop.

</details>

<details>
<summary><b>Q:</b> Why use `await asyncio.sleep(1)` instead of `time.sleep(1)` inside a coroutine?</summary>

`await asyncio.sleep(1)` **приостанавливает только текущую задачу** и позволяет другим задачам выполняться.

[доп.] `time.sleep(1)` — обычный блокирующий вызов: он не отдаёт управление, поэтому **весь event loop** (и все coroutines) стоит 1 секунду.

</details>

<details>
<summary><b>Q:</b> What does this program print, and with what timing?

```python
async def main():
    print('Hello ...')
    await asyncio.sleep(1)
    print('... World!')

loop = asyncio.get_event_loop()
loop.run_until_complete(main())
```
</summary>

`Hello ...`, затем через **1 секунду** `... World!`. `run_until_complete` выполняет event loop, пока `main()` не завершится.

</details>

<details>
<summary><b>Q:</b> How long does `main` take here, and why?

```python
async def custom_coro(delay, what):
    await asyncio.sleep(delay)
    print(what)

async def main():
    print(f"started at {time.strftime('%X')}")

    await asyncio.gather(custom_coro(1, ' ===> First Call '), custom_coro(2, ' ===> Second Call'))

    print(f"finished at {time.strftime('%X')}")
```
</summary>

**~2 секунды, а не 3.** `gather` запускает обе coroutines **конкурентно**, их ожидания перекрываются. Через 1 с печатается `First Call`, через 2 с `Second Call`, затем `finished at`.

[доп.] Если вызвать их последовательно (`await custom_coro(1, ...)`, потом `await custom_coro(2, ...)`), было бы ~3 секунды.

</details>

<details>
<summary><b>Q:</b> What is the event loop?</summary>

**Среда выполнения coroutines в одном потоке.** В нём выполняются асинхронные **tasks**, **callbacks**, **network IO operations** и **subprocesses**. Модель стала популярна благодаря **JavaScript**.

[доп.] Loop по очереди возобновляет готовые задачи до их следующего `await`. Когда все ждут, он ждёт событий I/O или таймеров и будит соответствующие задачи.

</details>

<details>
<summary><b>Q:</b> How do you create/obtain an event loop in asyncio?</summary>

- **`asyncio.run(main())`** — современный способ: создаёт loop, выполняет `main()` и закрывает loop.
- `asyncio.new_event_loop()` — создать новый loop.
- `asyncio.get_event_loop()` — получить текущий loop (старый стиль, на слайде: deprecated in Python 3.10). Используется в примерах лекции вместе с `loop.run_until_complete(main())`.

</details>

<details>
<summary><b>Q:</b> What is an asyncio Task?</summary>

Объект, который **планирует и независимо выполняет** coroutine в event loop. Создаётся из coroutine object (`asyncio.create_task(coro)` или `loop.create_task(coro)`).

Task выполнится **независимо от того, что делает создавшая его coroutine**. Его можно дождаться через `await task`, отменить (`cancel()`), получить исключение (`exception()`).

</details>

<details>
<summary><b>Q:</b> What is the difference between `await coro()` and `asyncio.create_task(coro())`?</summary>

- **`await coro()`:** coroutine выполняется **напрямую**, вызывающий **ждёт её завершения** и только потом идёт дальше.
- **`create_task(coro())`:** coroutine **планируется в event loop как отдельная задача** и выполняется независимо. Вызывающий сразу продолжает работу и может дождаться task позже (`await task`) или не ждать вовсе.

[доп.] Task начнёт выполняться, когда вызывающий отдаст управление loop (на ближайшем `await`).

</details>

<details>
<summary><b>Q:</b> Where can a Task be created?</summary>

**Только внутри coroutine** (`async def`), например:
```python
task = asyncio.create_task(task_coroutine())
```
или через текущий loop:
```python
loop = asyncio.get_event_loop()
task = loop.create_task(task_coroutine())
```
[доп.] Причина: `create_task` требует **запущенного event loop**, а он работает, только пока выполняется какая-то coroutine.

</details>

<details>
<summary><b>Q:</b> How do you get an unhandled exception from a Task? What can go wrong?</summary>

Метод **`task.exception()`** возвращает необработанное исключение coroutine внутри task. Он сам может выбросить:
- **`InvalidStateError`**, если task **ещё не завершён**;
- **`CancelledError`**, если task был **отменён**.

[доп.] Если task завершился нормально, возвращается `None`.

</details>

<details>
<summary><b>Q:</b> How do you cancel a Task, and what does `cancel()` return?</summary>

`was_cancelled = task.cancel()`. Возвращает **True**, если task отменён, и **False** иначе ([доп.] например, если task уже завершён).

[доп.] `cancel()` — только **запрос**: в coroutine в точке текущего `await` выбрасывается `CancelledError`, и coroutine может его обработать.

</details>

<details>
<summary><b>Q:</b> What does this program print, and in what order?

```python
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
```
</summary>

```
cancel_me(): before sleep
True
cancel_me(): cancel sleep
cancel_me(): after sleep
main(): cancel_me is cancelled now
```
- Пока `main` спит 1 с, task начинает работу и засыпает на «час».
- `task.cancel()` сразу возвращает `True`: отмена только запрошена.
- На `await task` task возобновляется: в `sleep(3600)` выбрасывается `CancelledError`, срабатывают `except` и `finally`.
- `raise` пробрасывает `CancelledError`, поэтому `await task` в `main` тоже его получает.

</details>

<details>
<summary><b>Q:</b> In the `cancel_me` example, what changes if the `raise` in the `except` block is removed?</summary>

[доп.] Coroutine **«проглатывает»** `CancelledError`: печатаются `cancel sleep` и `after sleep`, после чего task **завершается нормально** (с результатом `None`). Тогда `await task` в `main` не выбросит исключение и строка `main(): cancel_me is cancelled now` **не напечатается**. Поэтому при перехвате `CancelledError` для очистки его обычно пробрасывают дальше.

</details>

<details>
<summary><b>Q:</b> What is `asyncio.gather()` for, and what can it take?</summary>

Запускает **несколько awaitables конкурентно**, группируя их вместе. Принимает:
- несколько **tasks**;
- несколько **coroutines**;
- **смесь** tasks и coroutines.

```python
asyncio.gather(coro1(), coro2())
```

</details>

<details>
<summary><b>Q:</b> How do you pass a list of coroutines to `gather()`?</summary>

Список **нельзя** передать одним аргументом. Его **распаковывают оператором `*`**:
```python
coros = [task_coro(i) for i in range(10)]
await asyncio.gather(*coros)
```
[доп.] `gather([c1, c2])` выдаст ошибку, потому что сам список не awaitable.

</details>

<details>
<summary><b>Q:</b> What does `gather()` return, and do you have to await it?</summary>

Возвращает **Future**, представляющий всю группу. Future **автоматически планируется** в event loop, поэтому группа выполнится, даже если его не ждать (пока вызывающий отдаёт управление, например `await asyncio.sleep(10)`).

`results = await asyncio.gather(coro1(), coro2())` возвращает **список результатов** awaitables ([доп.] в порядке передачи, а не завершения).

[доп.] Без `await` результаты и исключения теряются, поэтому обычно Future всё же ждут.

</details>

<details>
<summary><b>Q:</b> Explain the general purpose of a Future.</summary>

[доп., на слайдах только как результат `gather()`]
**Future** — объект-«заместитель» **результата, который появится позже** (eventual result) асинхронной операции. Пока операция идёт, Future не готов. Затем в нём оказывается результат или исключение.

Цель: **отделить запуск операции от получения её результата**. Можно запустить работу, заниматься другим и позже получить результат через `await future`.

В asyncio **Task — подкласс Future**, выполняющий coroutine. В Java аналог — `Future.get()`, но там ждёт (блокируется) весь поток, а в asyncio `await` приостанавливает только coroutine.

</details>

<details>
<summary><b>Q:</b> What does this program print, and how long does it take?

```python
async def task_coro(value):
    # report a message
    print(f'     >task {value} executing')
    # sleep for a moment
    await asyncio.sleep(1)


async def main():
    # report a message
    print(' ===> main starting')
    # create many coroutines
    coros = [task_coro(i) for i in range(20)]
    # run the tasks
    await asyncio.gather(*coros)
    # report a message
    print(' ===> main done')
```
</summary>

`main starting`, затем сразу 20 строк `>task 0 executing` … `>task 19 executing`, затем примерно через **1 секунду** `main done`.

Общее время **~1 с, а не 20 с**: все 20 coroutines спят **одновременно** (их ожидания перекрываются в одном потоке).

</details>

<details>
<summary><b>Q:</b> asyncio vs threads: what are the main differences?</summary>

[доп.]
- **asyncio:** один поток, **cooperative** переключение только на `await`. Переключение дешёвое, тысячи coroutines. Data races между `await` невозможны. Блокирующий вызов останавливает всех.
- **Threads:** несколько потоков ОС, **preemptive** переключение в любой момент. Нужна синхронизация (locks) для общих данных. Блокирующий вызов останавливает только свой поток.

Оба варианта — concurrency, для I/O-bound задач. Для CPU-bound в Python нужен multiprocessing.

</details>
