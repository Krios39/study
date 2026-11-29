# Карточки — Лекция 04: Concurrency in Java — Basics, processes, threads, object monitors, memory model

<details>
<summary><b>Q:</b> Process vs thread?</summary>

- **Process** — запущенная программа; своя память и ресурсы, изолирован, управляется ОС.
- **Thread** — внутри процесса; потоки **делят память (heap)**, но у каждого свой program counter, stack и локальные переменные.

**EN:** Every computer program is run as a process; a process has memory and other resources assigned, processes are isolated from each other, and this is all managed by the operating system. Within a process there can be separate threads acting in parallel: threads share memory, but have separate program counter, program stack, and local variables.

</details>

<details>
<summary><b>Q:</b> Что такое pre-emptive multi-tasking? / *What is pre-emptive multi-tasking?*</summary>

ОС сама назначает процессы ядрам и выделяет им time slices, может прервать выполнение в любой момент.

**EN:** In a multi-tasking system, the OS controls assignment of processes to processors/cores, and the time slices they execute; this is pre-emptive multi-tasking, so the OS can suspend a running process at any time.

</details>

<details>
<summary><b>Q:</b> Сколько потоков у простейшей Java-программы, печатающей имя текущего потока? / *How many threads does a minimal Java program printing the current thread's name have?*</summary>

Наш код работает в потоке **main**, но JVM создаёт **много** служебных потоков (видно через `ps -eLf`).

**EN:** Our code runs in one thread called main, but `ps -eLf` shows that we actually have many threads: the JVM creates them.

</details>

<details>
<summary><b>Q:</b> Два способа создать поток в Java? Преимущество второго? / *Two ways to create a thread in Java? Advantage of the second?*</summary>

1. `class MyThread extends Thread { public void run(){...} }` → `new MyThread().start()`
2. `class R implements Runnable { public void run(){...} }` → `new Thread(new R()).start()`

Runnable: класс может наследовать **свой** класс (в Java одно наследование). Также anonymous class и lambda: `new Thread(() -> ...).start()`.

**EN:** Threads can be created in Java by using Thread or Runnable: either a class inherits from Thread and overrides `run()`, or we implement Runnable instead of extending Thread and pass it to a Thread instance. The advantage of Runnable is that you can still extend your own class if wished; in Java 8 we can also use a lambda expression.

</details>

<details>
<summary><b>Q:</b> Чем `t.start()` отличается от `t.run()`? / *How does `t.start()` differ from `t.run()`?*</summary>

- `start()` создаёт новый поток и делает его готовым к запуску; когда выполнится `run()` — решает ОС.
- `run()` — обычный вызов метода **в текущем потоке**, никакого параллелизма.

**EN:** `start()` makes the thread ready to start, and when it will actually start, when `run()` will be executed, is decided by the OS. Calling `run()` directly is just an ordinary method call in the current thread, so no new thread runs.

</details>

<details>
<summary><b>Q:</b> Что делает `join()`? / *What does `join()` do?*</summary>

Вызывающий поток (напр. main) переходит в waiting, пока поток t не завершится. Есть `join(timeout)`.

**EN:** `join()` makes the main thread halt (it goes into waiting state) till the other thread has finished.

</details>

<details>
<summary><b>Q:</b> Почему нельзя сделать join для `new Thread(){ public void run(){...} }.start();`? / *Why can't we join this thread?*</summary>

Нет ссылки на объект потока (anonymous class создан и сразу запущен) — не на чем вызывать `join()`.

**EN:** This is called an anonymous class, and join is not possible since there is no reference to the thread object.

</details>

<details>
<summary><b>Q:</b> Перечислите состояния Java-потока. / *List the states of a Java thread.*</summary>

New → (start) → Runnable (Ready ⇄ Running) → Terminated; плюс Non-runnable: **Blocked** (ждёт monitor), **Waiting** (`wait()`, `join()`, `park()`), **Timed Waiting** (`sleep(t)`, `wait(t)`, `join(t)`, `parkNanos`, `parkUntil`).

**EN:** A thread goes from New via `start()` to Runnable, where it switches between ready to run and running, and finally to Terminated. In between it can be Blocked while waiting for a monitor, Waiting after `wait()` or `join()`, or Timed Waiting after `sleep(time)` or `wait(timeout)`. **[доп.]**

</details>

<details>
<summary><b>Q:</b> В каком состоянии поток, который ждёт входа в synchronized-блок? А после `wait()`? А в `sleep(100)`? / *Which state is a thread in while waiting to enter a synchronized block, after `wait()`, and in `sleep(100)`?*</summary>

- synchronized: **Blocked**.
- `wait()`: **Waiting** (до notify/notifyAll).
- `sleep(100)`: **Timed Waiting**.

**EN:** If a thread cannot obtain a monitor, it goes into blocked state; `wait()` puts a thread into Waiting state until it is woken up using `notify()`; and `sleep(100)` puts it into Timed Waiting.

</details>

<details>
<summary><b>Q:</b> main и поток печатают "main 1..4" и "thread in run 1..4" с `sleep(100)` между строками. Каков вывод? / *main and a thread print "main 1..4" and "thread in run 1..4" with `sleep(100)` in between. What is the output?*</summary>

**Non-deterministic**: строки каждого потока идут по порядку, но их чередование меняется от запуска к запуску. Это важный "побочный эффект" concurrency.

**EN:** It's non-deterministic: each thread's lines stay in order, but the interleaving changes from run to run. Non-determinism is an important "side effect" of concurrency, and it makes programming a lot harder.

</details>

<details>
<summary><b>Q:</b> 4 потока по 10 000 раз делают `++count` на общем счётчике без синхронизации. Что напечатается? / *Four threads each do `++count` 10,000 times on a shared counter without synchronization. What is printed?*</summary>

Обычно **меньше 40000** (напр. 37014): `++count` не атомарен (read → +1 → write, т.е. `newvar = count+1; count = newvar;`), выполнения перекрываются, инкременты теряются. Race condition.

**EN:** Something like total count = 37014 vs. expected = 40000. The `++count` is not atomic, so executions can "overlap"; this is more obvious if we write `newvar=count+1; count=newvar;`, and it is a race condition.

</details>

<details>
<summary><b>Q:</b> Определение race condition (по слайдам). / *Definition of a race condition (from the slides).*</summary>

Результат программы зависит от порядка (расписания) выполнения инструкций, который мы не контролируем.

**EN:** A race condition means the result of a program depends on the execution schedule of the statements, which we do not control.

</details>

<details>
<summary><b>Q:</b> Что такое atomic операция и critical section? / *What are an atomic operation and a critical section?*</summary>

- **Atomic** — выполняется целиком, другие потоки не видят промежуточного состояния.
- **Critical section** — код с доступом к общим данным, который одновременно может выполнять только один поток (mutual exclusion).

**EN:** An atomic operation executes as a whole, so other threads never see an intermediate state. A critical section is code accessing shared data that only one thread at a time may execute, which is guaranteed by mutual exclusion. **[доп.]**

</details>

<details>
<summary><b>Q:</b> Как исправить счётчик? Два варианта с synchronized. / *How can the counter be fixed? Two variants with synchronized.*</summary>

```java
public synchronized void incrementCount() { ++count; }
// или
public void incrementCount() { synchronized (this) { ++count; } }
```
Ещё вариант — `AtomicInteger.incrementAndGet()`.

**EN:** Make `incrementCount` synchronized, or use a synchronized code block with a monitor object (`this`); both give total count = 40000 vs. expected = 40000. Atomic variables are another option, since they offer atomic operations.

</details>

<details>
<summary><b>Q:</b> Что гарантирует synchronized? Какой monitor у synchronized-метода? / *What does synchronized guarantee? What is the monitor of a synchronized method?*</summary>

Только **один поток на monitor object** выполняет блок + видимость изменений. У instance-метода monitor — `this` (у static — объект класса). Не получивший monitor поток — **Blocked**.

**EN:** Only one thread per monitor object can execute the block, and synchronized also ensures visibility and deals with mutual exclusion. In case of a synchronized method, `this` is implicitly used as monitor object, and if a thread cannot obtain a monitor, it goes into blocked state.

</details>

<details>
<summary><b>Q:</b> Два потока вызывают synchronized-методы `m1()` и `m2()` одного объекта. Могут ли они выполняться одновременно? А на разных объектах? / *Two threads call synchronized methods `m1()` and `m2()` of one object. Can they run at the same time? And on different objects?*</summary>

На **одном** объекте — нет (общий monitor `this`). На **разных** объектах — да (разные мониторы).

**EN:** On the same object no, because only one thread per monitor object can execute, and both methods use `this` as monitor. On different objects yes, because they have different monitors.

</details>

<details>
<summary><b>Q:</b> Стоит ли использовать synchronized, если не уверен, что он нужен? / *Should synchronized be used if you are not sure it is needed?*</summary>

По слайдам — да: overhead небольшой, а проблемы бывают совсем неочевидны (напр. code reordering).

**EN:** Yes: synchronized has a slight overhead in execution, but it is still advisable to use it if in doubt, because there are cases where problems are not obvious at all, such as thread reordering.

</details>

<details>
<summary><b>Q:</b> a=2, flg=false. T1: `a = 1; flg = true;` T2: `if (flg) println(a);`. Что может напечатать T2? / *What can T2 print?*</summary>

Ничего, `1` или даже **`2`** — без синхронизации записи могут быть переупорядочены (code reordering) и/или не видны другому потоку. Решение: synchronized или `volatile flg`.

**EN:** Nothing, 1, or even 2: without synchronization the writes can be reordered or not be visible to the other thread. Synchronized or a volatile flag fixes this. **[доп.]**

</details>

<details>
<summary><b>Q:</b> ReentrantLock: как использовать и чем лучше synchronized? / *ReentrantLock: how is it used and what are its advantages over synchronized?*</summary>

```java
Lock lock = new ReentrantLock();
lock.lock();
try { ... } finally { lock.unlock(); }
```
Преимущества: настраиваемая **fairness policy** (`new ReentrantLock(true)`), `tryLock` с таймаутом. Но synchronized используется гораздо чаще.

**EN:** An alternative to synchronized is the use of explicit locking: `myLock.lock()`, do the work, `myLock.unlock()`. It has some advantages, e.g. it supports configuration of a fairness policy, but generally synchronized is used a lot more.

</details>

<details>
<summary><b>Q:</b> Что не так с `myLock.lock(); doWork(); myLock.unlock();`? / *What is wrong with this code?*</summary>

Если `doWork()` бросит исключение, `unlock()` не выполнится и lock останется захваченным навсегда. Нужно `try { ... } finally { unlock(); }`.

**EN:** If `doWork()` throws an exception, `unlock()` is never executed and the lock stays held forever, so the unlock belongs in a `finally` block. **[доп.]**

</details>

<details>
<summary><b>Q:</b> Являются ли стандартные коллекции thread-safe? / *Are the standard collections thread safe?*</summary>

Нет (ArrayList, HashMap и т.д.). Исключения — старые **Vector** и **Hashtable**.

**EN:** No, the standard implementations are not thread safe, i.e. they can get into inconsistent states in multi-threaded environments; exceptions are the older Vector and Hashtable classes.

</details>

<details>
<summary><b>Q:</b> Два потока добавляют по 100 чисел в общий ArrayList. Будет ли в конце 200 элементов? / *Two threads each add 100 numbers to a shared ArrayList. Will there be 200 elements at the end?*</summary>

Не обязательно: возможны меньший размер, null-элементы, `ArrayIndexOutOfBoundsException`. `add` не атомарен — при переполнении создаётся новый массив, копируется содержимое, потом добавляется элемент.

**EN:** In reality, there are all sorts of unexpected outcomes. ArrayList keeps an array as the internal data structure; if the array is too small, a new array is created, the old content copied into it, then the element is added, so the operation is not atomic, even though it may look like it is.

</details>

<details>
<summary><b>Q:</b> Как сделать список безопасным для многопоточности? / *How can a list be made safe for multi-threading?*</summary>

- `Collections.synchronizedList(new ArrayList<>())` — synchronized wrapper (обычно менее эффективен).
- Thread-safe коллекции из `java.util.concurrent` (напр. CopyOnWriteArrayList, ConcurrentHashMap).

**EN:** Use a synchronized wrapper, `Collections.synchronizedList(new ArrayList<>())`, or use a thread safe collection from the package `java.util.concurrent`, where there are different implementations with their own advantages. The synchronized wrapper is generally less efficient.

</details>

<details>
<summary><b>Q:</b> Что такое busy waiting и почему это плохо? Альтернатива? / *What is busy waiting, why is it bad, and what is the alternative?*</summary>

Цикл, крутящийся в ожидании другого потока (`while (producer.isBusy()) {...}`) — тратит CPU без пользы. Альтернатива: `wait()` (поток в состоянии Waiting) + `notify()/notifyAll()` из другого потока.

**EN:** Busy waiting is a loop waiting for another thread, and it can use CPU capacity with no gain, so avoid loops if waiting for another thread. Instead, `wait()` puts a thread into Waiting state and it can be "woken up" using `notify()`, which is much more resource-friendly.

</details>

<details>
<summary><b>Q:</b> `sleep()` vs `wait()`?</summary>

- `sleep()` — пауза, **не освобождает lock**; метод Thread.
- `wait()` — **освобождает monitor** и ждёт `notify()`; метод Object, вызывается только внутри synchronized на том же объекте (иначе IllegalMonitorStateException).

**EN:** `wait()` puts a thread into Waiting state until it is woken up using `notify()`, and it releases the monitor; `sleep()` is similar, but it does not release a lock.

</details>

<details>
<summary><b>Q:</b> Почему `wait()` принято вызывать в цикле `while`, а не в `if`? / *Why is `wait()` called in a `while` loop rather than an `if`?*</summary>

После пробуждения условие может быть снова ложным (другой поток успел изменить состояние, notifyAll разбудил нескольких, spurious wakeup) ⇒ нужно перепроверить: `while (!cond) wait();`.

**EN:** After waking up, the condition may be false again, because another thread changed the state, `notifyAll()` woke several threads, or there was a spurious wakeup, so the condition must be checked again with `while (!cond) wait();`. **[доп.]**

</details>

<details>
<summary><b>Q:</b> Java memory model: что лежит в stack, что в heap? / *Java memory model: what is on the stack and what is on the heap?*</summary>

- **Stack** (свой у каждого потока): информация о выполняемом коде, локальные примитивы, локальные ссылки.
- **Heap**: все объекты, включая их примитивные поля. Любой поток со ссылкой может обращаться к объекту.

**EN:** The stack includes information about code executed and local primitive variables, and references to objects are always local. Objects are all in the heap, primitive variables inside objects are on the heap as well, and as long as it has a reference, a thread can access any object.

</details>

<details>
<summary><b>Q:</b> Почему в shared memory системе может возникнуть проблема видимости? / *Why can a visibility problem arise in a shared memory system?*</summary>

Переменная может жить в регистре/кэше одного CPU: поток обновил её в кэше, а поток на другом CPU читает старое значение из RAM. Доступ к памяти ≠ видимость переменной.

**EN:** Memory access and visibility of variables are not the same: in hardware, data can be in registers, cache(s), or main RAM. Say a variable is in the cache of a CPU, updated there, then read by another thread on another CPU from RAM, so that thread sees the old value.

</details>

<details>
<summary><b>Q:</b> Что гарантирует volatile и чего не гарантирует? / *What does volatile guarantee and what not?*</summary>

- Гарантирует **visibility**: всегда читается/пишется из/в основную память.
- **Не** даёт mutual exclusion / атомарности: `volatile int c; c++;` — всё ещё race condition.

**EN:** The volatile keyword in Java ensures variables are always taken from RAM, so they are consistent. Synchronized also includes this, but also deals with mutual exclusion, which volatile does not, so `c++` on a volatile variable is still a race condition.

</details>

<details>
<summary><b>Q:</b> volatile vs synchronized vs atomic variables?</summary>

- volatile — только visibility.
- synchronized — visibility + mutual exclusion.
- Atomic (`AtomicInteger`...) — visibility + атомарные операции (`incrementAndGet`, `compareAndSet`) без блокировок.

**EN:** Volatile ensures variables are always taken from RAM, so they are consistent; synchronized also includes this, but also deals with mutual exclusion. Atomic variables also have that property, and in addition they offer atomic operations such as `incrementAndGet()`.

</details>

<details>
<summary><b>Q:</b> Зачем `private volatile boolean isBusy` в Producer (BusyWaitingApp)? / *Why is `isBusy` volatile in Producer (BusyWaitingApp)?*</summary>

Consumer в цикле читает `isBusy`, Producer в другом потоке ставит его в false. Без volatile Consumer может никогда не увидеть изменение (значение закэшировано) и крутиться вечно.

**EN:** The Consumer reads `isBusy` in a loop while the Producer sets it in another thread; volatile ensures the variable is always taken from RAM, so it is consistent, and without it the Consumer might never see the change.

</details>

<details>
<summary><b>Q:</b> Что такое happens-before (кратко)? / *What is happens-before (briefly)?*</summary>

Отношение Java Memory Model: если A happens-before B, то эффекты A видны в B. Примеры: unlock монитора → последующий lock того же монитора; запись volatile → её последующее чтение; `start()` → действия нового потока; все действия потока → успешный `join()` на нём.

**EN:** Happens-before is the Java Memory Model relation: if A happens-before B, the effects of A are visible to B. Examples are an unlock of a monitor before a later lock of the same monitor, a volatile write before a later read, `start()` before the new thread's actions, and a thread's actions before a successful `join()` on it. **[доп.]**

</details>

<details>
<summary><b>Q:</b> Как передать данные в поток и получить результат (по слайдам)? / *How do you pass data into a thread and get the result back (from the slides)?*</summary>

- Вход — через конструктор (примитивы по значению).
- Результат — поле + getter, который вызывается после `join()`:
```java
Foo foo = new Foo(); Thread t = new Thread(foo);
t.start(); t.join(); int v = foo.getValue();
```
Элегантнее — futures/promises.

**EN:** Pass in data via constructors, keeping in mind primitives are by value, and have a method in your class which returns a result, which is then called by the thread starter after the thread has finished. There are ways to do this more elegantly using promises etc.

</details>

<details>
<summary><b>Q:</b> В CounterMain `getCount()` не synchronized, а `incrementCount()` — synchronized. Корректен ли итог? / *In CounterMain `getCount()` is not synchronized but `incrementCount()` is. Is the final result correct?*</summary>

Да: `getCount()` вызывается в main **после join()** всех потоков, а join гарантирует видимость их изменений. Если бы читали во время работы потоков — значение могло бы быть устаревшим.

**EN:** Yes, because `getCount()` is called in main after `join()` on all threads, and join guarantees that their changes are visible. Reading while the threads still run could return a stale value. **[доп.]**

</details>

<details>
<summary><b>Q:</b> Что такое "green threads" и с какой версии Java использует потоки ОС? / *What are "green threads", and since which version does Java use OS threads?*</summary>

Green threads — потоки, реализованные самой JVM (до Java 1.2). С Java 1.2 используются потоки ОС.

**EN:** An OS can support threads, and Java makes use of that support from Java 1.2; before that "green threads", implemented by the JVM itself, were used.

</details>
