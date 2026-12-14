# Карточки — Лекция 04: Concurrency in Java — Basics, processes, threads, object monitors, memory model

<details>
<summary><b>Q:</b> Process vs thread: what is the difference?</summary>

- **Process** — запущенная программа. У него своя память и ресурсы, процессы **изолированы** друг от друга, всем управляет ОС (pre-emptive multi-tasking: ОС раздаёт ядра и time slices).
- **Thread** — поток выполнения **внутри** процесса. Потоки одного процесса **делят память (heap)**, но у каждого свой program counter, stack и локальные переменные.
- Следствие: потоки дешевле и легко обмениваются данными через общую память, но именно из-за общей памяти появляются race conditions и нужна синхронизация.
- Java — shared memory модель: Java-процесс запускает несколько потоков (это потоки ОС; даже простая программа с одним `main` имеет много служебных потоков JVM).

**EN:** Every program is run as a process; a process has memory and other resources assigned, processes are isolated from each other, and this is all managed by the operating system. Within a process there can be separate threads acting in parallel: threads share memory, but have separate program counter, program stack, and local variables. Java uses a shared memory model where each process can start several threads which share the memory of the process, and Java makes use of the OS thread support.

</details>

<details>
<summary><b>Q:</b> How is a thread created and started in Java, and why does calling `start()` differ from calling `run()`?</summary>

- Код потока пишется в `run()`: либо класс **extends Thread**, либо **implements Runnable** (или lambda) и передаётся в `new Thread(...)`. Runnable лучше: класс может ещё наследовать свой класс.
- `start()` создаёт новый поток и делает его **готовым** (ready); когда реально выполнится `run()`, решает **ОС**.
- Прямой вызов `run()` — обычный вызов метода **в текущем потоке**, никакого параллелизма.
- `join()` — вызывающий поток ждёт (Waiting), пока другой поток завершится; так main узнаёт, что работа сделана.

**EN:** Threads can be created by extending Thread and overriding `run()`, or by implementing Runnable (or a lambda) and passing it to a Thread; the advantage of Runnable is that you can still extend your own class. `start()` makes the thread ready to start, and when it will actually start, when `run()` will be executed, is decided by the OS; calling `run()` directly is just a method call in the current thread. `join()` makes the calling thread halt (waiting state) till the other thread has finished.

</details>

<details>
<summary><b>Q:</b> Explain the life cycle (states) of a Java thread and what moves a thread between them.</summary>

- **New** → после `start()` → **Runnable** (внутри: ready ⇄ running, переключает планировщик ОС) → после выхода из `run()` → **Terminated**.
- Из Runnable поток может временно уйти:
  - **Blocked** — ждёт **monitor** (не может войти в synchronized);
  - **Waiting** — `wait()`, `join()`, ждёт `notify()` или завершения другого потока;
  - **Timed Waiting** — `sleep(t)`, `wait(t)`, `join(t)`, возвращается по таймауту.
- Смысл: ожидающий поток не тратит CPU, а когда он снова побежит — решает не программа, а ОС.

**EN:** A thread is New before `start()`, Runnable while it is ready to run or running, and Terminated after `run()` exits. In between it can leave Runnable: if a thread cannot obtain a monitor, it goes into blocked state; `wait()` or `join()` put it into Waiting state until it is woken up using `notify()` or the other thread finishes; `sleep(time)` or `wait(timeout)` put it into Timed Waiting.

</details>

<details>
<summary><b>Q:</b> Explain non-determinism as a consequence of concurrency.</summary>

- **Non-determinism** — одна и та же программа при разных запусках даёт **разный порядок** (а иногда и разный результат).
- Причина: когда поток выполняется и когда его вытесняют, решает планировщик ОС, а не мы.
- Пример (Thread3): main и поток печатают по 4 строки — строки каждого потока идут по порядку, но **чередование** меняется от запуска к запуску.
- Последствия: ошибки трудно воспроизвести и отлаживать, нельзя полагаться на тайминг (`sleep`); при общих данных это ведёт к race conditions.

**EN:** Non-determinism is an important "side effect" of concurrency, and it makes programming a lot harder. Since the OS decides when threads run, two threads printing lines interleave differently on every run: each thread's lines stay in order, but the interleaving changes. When threads share data, this leads to race conditions.

</details>

<details>
<summary><b>Q:</b> What is a race condition? Explain it with the example of a shared counter.</summary>

- **Race condition** — результат программы зависит от **порядка выполнения** инструкций (расписания), который мы не контролируем.
- Пример CounterMain: 4 потока по 10 000 раз делают `++count` → получается, например, **37014 вместо 40000**.
- Почему: `++count` **не атомарна**, это read → +1 → write (`newvar = count+1; count = newvar;`). Два потока читают одно и то же 5, оба пишут 6 → инкремент потерян (**lost update**).
- Решение: синхронизация (synchronized, lock, atomic variables).

**EN:** A race condition means the result of a program depends on the execution schedule of the statements, which we do not control. With four threads each incrementing a shared counter 10,000 times we get something like 37014 instead of 40000: `++count` is not atomic, so executions can "overlap", which is more obvious if we write `newvar=count+1; count=newvar;`. Race conditions need to be controlled using synchronization.

</details>

<details>
<summary><b>Q:</b> Explain the terms atomic operation, critical section and mutual exclusion.</summary>

- **Atomic operation** — выполняется **целиком**, другие потоки никогда не видят промежуточного состояния. `++count` или `ArrayList.add` выглядят как одна операция, но атомарными **не** являются.
- **Critical section** — участок кода, работающий с общими данными, который одновременно может выполнять **только один** поток.
- **Mutual exclusion** — гарантия этого «только один»; в Java её дают `synchronized` и `Lock`.
- Связь: делаем критическую секцию взаимоисключающей → её действия становятся атомарными для других потоков → race condition исчезает.

**EN:** An atomic operation executes as a whole, so other threads never see an intermediate state. A critical section is code accessing shared data that only one thread at a time may execute, and mutual exclusion is the guarantee of that, provided in Java by `synchronized` or locks. Operations like `++count` look atomic but are not.

</details>

<details>
<summary><b>Q:</b> What does `synchronized` guarantee, and what is the role of the monitor object?</summary>

- У каждого объекта в Java есть **monitor**. Блок `synchronized (obj) {...}` может выполнять **только один поток на один monitor object**; остальные ждут в состоянии **Blocked**.
- У synchronized-метода monitor — неявно `this` (у static-метода — объект класса). Значит, два synchronized-метода **одного** объекта не идут одновременно, а на **разных** объектах — могут.
- synchronized даёт и **mutual exclusion**, и **visibility** (изменения видны следующему потоку, взявшему тот же monitor).
- Есть небольшой overhead, но **при сомнениях лучше синхронизировать**: проблемы бывают совсем неочевидны.

**EN:** Synchronized ensures that only one thread can execute the synchronized method at a time: we provide a monitor object, and only one thread per monitor object can execute the block; in case of a synchronized method, `this` is implicitly used as monitor object. If a thread cannot obtain a monitor, it goes into blocked state. Synchronized ensures visibility and also deals with mutual exclusion. It has a slight overhead in execution, but it is still advisable to use it if in doubt, because there are cases where problems are not obvious at all.

</details>

<details>
<summary><b>Q:</b> Explicit locks vs `synchronized`: what is the difference and when to use which?</summary>

- **Explicit locking**: объект `Lock` (например `ReentrantLock`), вручную `lock()` → работа → `unlock()` (хорошая практика — `unlock` в `finally`, иначе при исключении lock останется захваченным).
- Плюсы lock: больше контроля, например настраиваемая **fairness policy** (кто получит lock следующим).
- Минусы: всё делается вручную, легко забыть unlock.
- `synchronized` проще и безопаснее (monitor освобождается автоматически), поэтому используется **гораздо чаще**; Lock берут, когда нужны его дополнительные возможности.

**EN:** An alternative to synchronized is the use of explicit locking: `myLock.lock()`, do the work, `myLock.unlock()`, ideally with the unlock in a `finally` block. It has some advantages, e.g. it supports configuration of a fairness policy, but generally synchronized is used a lot more.

</details>

<details>
<summary><b>Q:</b> What does thread safety mean for collections, and how do you get a thread-safe collection in Java?</summary>

- **Thread-safe** класс остаётся в согласованном состоянии при одновременном использовании из нескольких потоков.
- Стандартные коллекции (ArrayList, HashMap) **не thread-safe** (исключения — старые Vector, Hashtable).
- Пример: 2 потока добавляют по 100 элементов в ArrayList → размер меньше 200, null-элементы, исключения. Причина: `add` **не атомарен** — при переполнении создаётся новый массив, копируется старое содержимое, потом добавляется элемент.
- Решения: **synchronized wrapper** (`Collections.synchronizedList(...)`) — проще, но обычно менее эффективен; или коллекции из **`java.util.concurrent`** (ConcurrentHashMap и др.).

**EN:** The standard implementations are not thread safe, i.e. they can get into inconsistent states in multi-threaded environments; exceptions are the older Vector and Hashtable classes. ArrayList keeps an internal array: if it is too small, a new array is created, the old content copied into it, then the element is added, so the operation is not atomic even though it may look like it is. Use a synchronized wrapper, or a thread safe collection from the package `java.util.concurrent`, where there are different implementations with their own advantages; the synchronized wrapper is generally less efficient. For multi-threaded programs, thread-safe classes must be used.

</details>

<details>
<summary><b>Q:</b> What is busy waiting, why should it be avoided, and what is the alternative?</summary>

- **Busy waiting** — поток крутит цикл, проверяя, не закончил ли другой поток (`while (producer.isBusy()) ...`).
- Плохо: занимает ядро CPU **без пользы**, пока ничего не происходит.
- Альтернатива: **`wait()` / `notify()`**. `wait()` переводит поток в состояние **Waiting** (CPU не тратится), другой поток будит его через `notify()` / `notifyAll()`.
- Важно: `wait/notify` вызываются внутри synchronized на том же объекте, а условие проверяют в цикле `while (!cond) wait();`, потому что после пробуждения оно может снова быть ложным.

**EN:** Busy waiting can use CPU capacity with no gain, so avoid loops if waiting for another thread. Instead, `wait()` puts a thread into Waiting state and it can be "woken up" using `notify()`; this is much more resource-friendly.

</details>

<details>
<summary><b>Q:</b> `sleep()` vs `wait()`: what is the difference?</summary>

- `sleep(t)` — просто пауза на время (Timed Waiting); **lock/monitor не освобождается**, другие потоки, ждущие этот monitor, продолжают стоять.
- `wait()` — поток **освобождает monitor** и ждёт (Waiting), пока другой поток не вызовет `notify()`; используется для **координации** потоков.
- Следствие: `sleep` для ожидания события не подходит (и опираться на тайминг нельзя), для этого нужен `wait/notify`.

**EN:** `wait()` puts a thread into Waiting state until it is woken up using `notify()`, and it releases the monitor so other threads can proceed; `sleep()` is similar, but it does not release a lock, it only pauses the thread for a given time.

</details>

<details>
<summary><b>Q:</b> Explain the Java memory model: stack vs heap, and why can a visibility problem arise?</summary>

- **Stack** — свой у каждого потока: информация о выполняемом коде, **локальные примитивы**, локальные ссылки.
- **Heap** — общий: **все объекты** вместе с их полями. Любой поток со ссылкой может обратиться к объекту.
- **Доступ к памяти ≠ видимость**: в железе данные лежат в регистрах, кэшах CPU и RAM. Поток на одном ядре обновил переменную в своём кэше, а поток на другом ядре читает **старое значение** из RAM.
- Плюс компилятор/CPU могут **переставлять** независимые записи (code reordering): другой поток увидит их в другом порядке.
- Поэтому без синхронизации нет гарантии, что изменения одного потока видны другому.

**EN:** Memory access and visibility of variables are not the same. The stack includes information about code executed and local primitive variables, and references to objects are always local; objects are all in the heap, primitive variables inside objects are on the heap as well, and as long as it has a reference, a thread can access any object. In hardware, data can be in registers, cache(s), or main RAM: say a variable is in the cache of a CPU, updated there, then read by another thread on another CPU from RAM, so it sees the old value. The memory model can lead to inconsistencies, and volatile can help here.

</details>

<details>
<summary><b>Q:</b> Explain code reordering and why it is a reason to synchronize even when the code looks correct.</summary>

- Компилятор или процессор могут **переставить** независимые инструкции ради скорости — внутри одного потока это незаметно.
- Пример: `a = 2, flg = false`; поток 1: `a = 1; flg = true;` поток 2: `if (flg) print(a);` — поток 2 может напечатать **2**: запись `flg` стала видна раньше записи `a`.
- Последствие: проблема не видна при чтении кода — отсюда совет «**если сомневаешься — используй synchronized**» (или `volatile` для флага).

**EN:** The compiler or CPU may reorder independent writes, so without synchronization another thread can see them in a different order: if thread 1 sets `a = 1` and then `flg = true`, thread 2 may see the flag set and still print the old value of `a`. This is one of the cases where problems are not obvious at all, which is why it is advisable to use synchronized if in doubt.

</details>

<details>
<summary><b>Q:</b> `volatile` vs `synchronized` vs atomic variables: what does each guarantee?</summary>

- **volatile** — только **visibility**: переменная всегда читается из RAM и пишется в RAM, все потоки видят актуальное значение. **Не** даёт mutual exclusion: `count++` на volatile всё ещё race condition. Подходит для флагов (например `isBusy` в BusyWaitingApp — иначе Consumer мог бы не увидеть изменение).
- **synchronized** — visibility **+ mutual exclusion** (только один поток в блоке).
- **Atomic variables** (`AtomicInteger` и др.) — visibility **+ атомарные операции** (`incrementAndGet`, `compareAndSet`) без явной блокировки; хороши для счётчиков.

**EN:** The volatile keyword ensures variables are always taken from RAM, so they are consistent. Synchronized also includes this, but also deals with mutual exclusion, which volatile does not, so `count++` on a volatile variable is still a race condition. Atomic variables also have the visibility property, and in addition they offer atomic operations such as `incrementAndGet()`.

</details>

<details>
<summary><b>Q:</b> How do threads share data: how is input passed to a thread and how is a result obtained?</summary>

- **Вход** — через **конструктор** объекта Runnable (примитивы копируются по значению, объекты — по ссылке, т.е. становятся общими).
- **Результат** — поле + метод-getter, который запустивший поток вызывает **после завершения** потока (`start()` → `join()` → `getValue()`); `join()` гарантирует, что изменения потока уже видны.
- Минус: много ручной работы. Элегантнее — **futures / promises** (следующие лекции).

**EN:** Pass in data via constructors, keeping in mind primitives are by value, and have a method in your class which returns a result; this is then called by the thread starter after the thread has finished, i.e. after `join()`. There are ways to do this more elegantly using futures and promises.

</details>
