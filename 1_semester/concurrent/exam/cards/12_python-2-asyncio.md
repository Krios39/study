# Карточки — Лекция 12: Python II — Introduction of Asyncio in Python

<details>
<summary><b>Q:</b> What is asyncio, and for which kinds of applications do we need asynchronous programming?</summary>

**asyncio** — библиотека Python для **asynchronous programming** с **coroutine-based concurrency**. Все coroutines работают в **одном потоке** внутри **event loop** и сами отдают управление, когда чего-то ждут.

Зачем: когда программа в основном **ждёт**, а не считает. Пока одна задача ждёт ответа, другие работают.
- приложения, которые **слишком долго выполняются**;
- приложения с **задержками на input/output** (ожидание, а не вычисление);
- задачи с **множеством I/O-операций**, которые нужно выполнить одновременно.

Примеры: **Web Scraping**, **Network Services**.

**EN:** Asyncio allows us to use asynchronous programming with coroutine-based concurrency in Python; coroutines run in a single thread in the event loop. We need asynchronous programming in an application that takes too much time to execute, in an application that has a delay for input or output operations and no computation, and for tasks that have multiple input or output operations to be executed at once. Examples: Web Scraping, Network Services.

</details>

<details>
<summary><b>Q:</b> Synchronous vs asynchronous programming: what is the difference?</summary>

- **Synchronous:** операции идут **строго по очереди**. Следующая начинается, только когда предыдущая закончилась и вернула результат. Если операция ждёт I/O, ждёт вся программа.
- **Asynchronous:** операция, которая ждёт (сеть, диск, таймер), **не блокирует** программу. Пока она ждёт, выполняется другая работа, и ожидания **перекрываются**.

Пример из лекции: две coroutines спят 1 с и 2 с. Через `gather` всё занимает **~2 с**, а не 3. 20 coroutines по 1 с через `gather` — **~1 с**, а не 20.

**EN:** Synchronous programming is a programming model where operations take place sequentially: operations occur one after the other, not at the same time, and once a phase has been completed and an outcome has been returned, the program moves on to the next phase. In asynchronous programming a waiting operation does not block the program, so other work runs meanwhile and the waits overlap: two coroutines sleeping 1 s and 2 s, run with gather, finish after about 2 s instead of 3 s.

</details>

<details>
<summary><b>Q:</b> Is asyncio useful for CPU-bound tasks? Explain why.</summary>

**Нет.** asyncio выигрывает только за счёт того, что **ожидания перекрываются**. В CPU-bound задаче ждать нечего: она всё время считает.

- Всё работает в **одном потоке**, поэтому вычисления двух coroutines не могут идти одновременно.
- Coroutine отдаёт управление только на `await`. Долгое вычисление до `await` не доходит и **блокирует** все остальные coroutines.

Следствие: asyncio — для **I/O-bound** задач. Для CPU-bound нужен настоящий **parallelism** (multiprocessing).

**EN:** No. Asyncio is a single-process, single-thread design: it helps when tasks wait for input or output, because the waits overlap. A CPU-bound task never waits, and a coroutine gives up control only at await, so a long computation blocks all other coroutines and nothing is gained. For CPU-bound work we need parallelism, i.e. multiprocessing.

</details>

<details>
<summary><b>Q:</b> Concurrency vs parallelism: what is the difference, and where does async fit?</summary>

- **Parallelism:** несколько операций выполняются **в один и тот же момент** (на разных ядрах). В Python — **Multiprocessing**.
- **Concurrency:** несколько задач выполняются **с перекрытием во времени**, но не обязательно в один момент. В Python — **Threading** и **Async IO**.
- Parallelism — **частный случай** concurrency (на слайде внутренний круг внутри круга concurrency).

**Async** — single-process дизайн с **cooperative multitasking**. Это concurrency, хотя всё идёт в **одном потоке одного процесса**: задачи чередуются, а не работают одновременно.

**EN:** Parallelism involves performing multiple operations at a time, while concurrency involves multiple tasks running in an overlapping manner; parallelism (multiprocessing) is a special case of concurrency, which also includes threading and async IO. Async is a single-process design that uses cooperative multitasking: it is a kind of concurrency despite using a single thread in a single process.

</details>

<details>
<summary><b>Q:</b> Cooperative vs preemptive multitasking (asyncio vs threads): who decides when a task gives up control, and what are the consequences?</summary>

- **Cooperative (asyncio):** задача **сама** решает, когда отдать управление, — в точке `await`. Один поток, переключение дешёвое.
- **Preemptive (threads):** решает **scheduler ОС**, он может прервать поток **в любой момент**.

Последствия:
- В asyncio код **между двумя `await`** выполняется без вмешательства других coroutines, поэтому меньше проблем с общими данными. Но одна coroutine, которая не отдаёт управление (долгий счёт, блокирующий вызов), **останавливает всех**.
- С потоками нужна **синхронизация** (locks) для общих данных, зато блокирующий вызов останавливает только свой поток.

Оба варианта дают concurrency для I/O-bound задач.

**EN:** In cooperative multitasking, used by asyncio, the task itself gives up control at await, and everything runs in a single thread. In preemptive multitasking of threads the operating system scheduler decides and can interrupt a thread at any moment. Consequently, in asyncio code between two awaits runs without interference, but one coroutine that never yields blocks all others; threads need locks for shared data, but a blocking call stops only its own thread.

</details>

<details>
<summary><b>Q:</b> Subroutine vs coroutine: what is the difference, and what does <code>await</code> do?</summary>

- **Subroutine** (функция, процедура): **один вход, один выход**. Вызвали — она выполняется до конца и возвращает значение.
- **Coroutine:** функция, которую можно **приостановить и возобновить**. Обобщение subroutine: в неё можно входить, выходить и возвращаться **во многих точках**. Управление кооперативно передаётся между routines без возврата.

В Python coroutine объявляют через `async def`. Её вызов только **создаёт coroutine object**, тело не выполняется.

**`await`** запускает другую coroutine (или Task): **вызывающая приостанавливается**, цель планируется на выполнение. Пока вызывающая стоит, event loop выполняет другие задачи. Потом вызывающая продолжает с того же места и получает результат.

**EN:** A subroutine is a module of instructions executed on demand that may take arguments and return a value; it is entered at one point and exited at another point. A coroutine is a function that can be suspended and resumed; coroutines are a more generalized form of subroutines and can be entered, exited, and resumed at many different points. In Python it is defined with async def, and calling it only creates a coroutine object. A coroutine can execute another coroutine via the await expression: this suspends the caller and schedules the target for execution.

</details>

<details>
<summary><b>Q:</b> Why does a blocking call like <code>time.sleep()</code> break asynchronous code, and what should be used instead?</summary>

В asyncio переключение задач происходит **только на `await`**. `time.sleep(1)` — обычный **блокирующий** вызов: он не отдаёт управление, поэтому весь **event loop стоит**, и все остальные coroutines ждут вместе с ним. Асинхронность пропадает, программа снова становится последовательной.

Правильно: **`await asyncio.sleep(1)`**. Он приостанавливает **только текущую задачу** и даёт выполняться другим.

То же для любых блокирующих операций (I/O, долгий счёт): внутри coroutine они замораживают всех.

**EN:** Asyncio switches tasks only at await. Suspending the current task is done with await asyncio.sleep(), allowing other tasks to run. time.sleep() is a blocking call that does not give up control, so it blocks the whole event loop and all other coroutines, and the program effectively becomes sequential again.

</details>

<details>
<summary><b>Q:</b> What is the event loop, and what is its role in asyncio?</summary>

**Event loop** — **среда выполнения coroutines в одном потоке**, «диспетчер» asyncio. В нём выполняются асинхронные **tasks**, **callbacks**, **network IO operations** и **subprocesses**. Модель стала популярной благодаря **JavaScript**.

Как работает: берёт готовую задачу, выполняет её до ближайшего `await`. Когда задача ждёт I/O или таймер, переключается на другую готовую. Когда событие наступило, возвращает задачу в очередь.

Обычно его запускают через `asyncio.run(main())` (в старом стиле лекции — `get_event_loop()` + `run_until_complete()`).

**EN:** The event loop is an environment for executing coroutines in a single thread. Asynchronous tasks, callbacks, network IO operations, and subprocesses are run in event loops; this model has become very popular, given its use in JavaScript. It runs a ready task until it reaches await, then switches to another one, and resumes the waiting task when its event happens. We create it with asyncio.run().

</details>

<details>
<summary><b>Q:</b> What is an asyncio Task, and how do we run several coroutines concurrently?</summary>

**Task** — объект, который **планирует и независимо выполняет** coroutine в event loop. Создаётся из coroutine object (`asyncio.create_task(coro())`).

Разница с прямым `await coro()`:
- `await coro()` — вызывающий **ждёт**, пока coroutine закончится, и только потом идёт дальше (последовательно).
- Task выполняется **независимо** от создавшей его coroutine. Можно создать несколько задач, и они пойдут конкурентно. Task — awaitable, его можно дождаться позже (`await task`).

**`asyncio.gather()`** группирует несколько awaitables (coroutines и/или tasks) и выполняет их **конкурентно**. Он возвращает **Future** для всей группы, а `await` на нём даёт список результатов. Это главное преимущество asyncio.

**EN:** A Task is an object that schedules and independently runs an asyncio coroutine; it is created from a coroutine object and will execute regardless of what happens in the coroutine that created it. This differs from executing a coroutine directly with await, which must be waited for to complete. A task is awaitable, so a coroutine can wait until it is completed. One of the main benefits of asyncio is that we can run many coroutines concurrently with asyncio.gather(), which groups multiple awaitables together and returns a Future; awaiting it returns a list of their return values.

</details>

<details>
<summary><b>Q:</b> Explain how cancellation of a Task works in asyncio.</summary>

Запланированную задачу отменяют через **`task.cancel()`**. Это только **запрос**: задача не убивается мгновенно.

- Когда задача в следующий раз получает управление, в её текущем `await` выбрасывается **`CancelledError`**.
- Coroutine может его **перехватить**, чтобы освободить ресурсы (`except` / `finally`), и обычно **пробрасывает дальше**.
- Тот, кто ждёт задачу (`await task`), тоже получает `CancelledError` и так узнаёт, что задача отменена.

Следствие кооперативной модели: отмена срабатывает только в точке `await`, как и любое переключение.

**EN:** We can cancel a scheduled task via the cancel() method, which returns True if the task was canceled. Cancellation is only a request: a CancelledError is raised inside the coroutine at the await where it is suspended, the coroutine can intercept it to clean up, and if it re-raises it, the coroutine that awaits the task also gets CancelledError.

</details>
