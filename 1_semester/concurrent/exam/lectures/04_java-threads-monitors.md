# Лекция 04: Concurrency in Java — Basics, processes, threads, object monitors, memory model

Слайды: session4.pdf; код: code\session4lecturecode\lecture4\src\concurrent4\ (Thread1–4, CounterMain, TestList, BusyWaitingApp/Producer/Consumer)

## Модель

- Java поддерживает concurrency с самого начала. Модель **shared memory**: Java-процесс запускает несколько потоков (threads), которые разделяют память процесса (но не других процессов).
  - EN: *Java had concurrency support from start. We are in a shared memory model, where each Java process can start several threads which all share the memory of the process (but not that of other processes).*

## Process vs Thread

- **Process** — запущенная программа (одна программа может быть запущена несколько раз). Имеет свою память и ресурсы, процессы **изолированы**, управляет ОС. В multi-tasking ОС планирует процессы по ядрам и time slices (**pre-emptive multi-tasking**).
  - EN: *Every computer program is run as a process (a program can be run more than once). A process has memory and other resources assigned. They are isolated from each other. This is all managed by the operating system.*
  - EN: *In a multi-tasking system, the OS also controls assignment of processes to processors/cores, and the time slices they execute (pre-emptive multi-tasking).*
- **Thread** — поток внутри процесса. **Разделяют память (heap)**, но у каждого свой **program counter, stack, local variables**. Пример пользы: текстовый редактор не блокируется во время подготовки к печати.
  - EN: *Within a process, there can be separate threads acting in parallel. Threads share memory, but have separate program counter, program stack, and local variables.*
- Java использует потоки ОС (с Java 1.2; до этого — "green threads").
  - EN: *An OS can support threads, and Java makes use of that support (from Java 1.2, before that "green threads" were used).*
- Обычная программа: поток `main` (`Thread.currentThread().getName()` → `main`), но `ps -eLf` показывает **много потоков** — их создаёт JVM.
  - EN: *So we actually have many threads - the JVM creates them.*

## Создание потоков

```java
// 1) extends Thread, override run()
class MyThread extends Thread {
    @Override public void run() { System.out.println("thread in run"); }
}
Thread t = new MyThread();
t.start();   // НЕ run()!
t.join();    // main ждёт завершения t

// 2) implements Runnable — можно ещё наследовать свой класс
Thread t = new Thread(new MyRunnable()); t.start();

// 3) anonymous class (join невозможен — нет ссылки)
new Thread() { public void run() { ... } }.start();

// 4) lambda (Java 8)
Runnable r = () -> { ... };
new Thread(r).start();
new Thread(() -> doWork()).start();
```
EN: *We can also implement Runnable instead of extending Thread. Advantage: You can still extend your own class if wished.*

EN: *In Java 8, we can use a functional syntax, a lambda expression.*

- `start()` делает поток **готовым** к запуску; когда реально выполнится `run()` — решает ОС (на ПК обычно сразу на свободном ядре). Вызов `run()` напрямую выполнит код **в текущем потоке** — нового потока не будет.
  - EN: *Start() makes the thread ready to start. When it will actually start (when run() will be executed) is decided by the OS.*
- `join()` — вызывающий поток переходит в waiting до завершения другого потока.
  - EN: *Join() makes the main thread halt (it goes into waiting state) till the other thread has finished.*
- `Thread.sleep(ms)` бросает checked `InterruptedException` — надо ловить или пробрасывать.

## Thread states (диаграмма Baeldung)

- **New** → `start()` → **Runnable** (внутри: Ready to Run ⇄ Running — scheduled/suspended) → exit → **Terminated**.
  - EN: *A thread is New before `start()`, Runnable while it is ready to run or running, and Terminated after `run()` exits.* **[доп.]**
- **Timed Waiting**: `sleep(time)`, `wait(timeout)`, `join(timeout)`, `parkNanos`, `parkUntil` → назад по истечении времени или `notify()/notifyAll()`.
- **Waiting**: `wait()`, `join()`, `park()` → назад по `notify()/notifyAll()` (или завершению потока для join).
  - EN: *wait() puts a thread into Waiting state. It can be "woken up" using notify().*
- **Blocked**: ожидание **object monitor** (вход в synchronized) → назад, когда monitor lock получен.
  - EN: *If a thread cannot obtain a monitor, it goes into blocked state.*

## Non-determinism

- Thread3: main и поток печатают по 4 строки с `sleep(100)` — порядок **разный от запуска к запуску**. Non-determinism — важный "побочный эффект" concurrency, сильно усложняет программирование.
  - EN: *Non-determinism is important "side effect" of concurrency. It makes programming a lot harder.*

## Race condition и synchronized

CounterMain: 4 потока × 10 000 `++count` на общем `Counter` ⇒ результат например **37014 вместо 40000**.
- `++count` **не атомарен (not atomic)**: read–modify–write, т.е. `newvar = count + 1; count = newvar;` — выполнения потоков "перекрываются", инкременты теряются (lost update).
  - EN: *The ++count is not atomic - executions can "overlap". More obvious if we write newvar=count+1;count=newvar;*
- **Race condition** — результат программы зависит от порядка выполнения инструкций (расписания), который мы не контролируем.
  - EN: *Race condition: The result of a program depends on the execution schedule of the statements (which we do not control).*
- (Общие термины, кратко) **Atomic** операция — выполняется целиком, другие потоки не видят промежуточного состояния. **Critical section** — участок кода с доступом к общим данным, который одновременно должен выполнять только один поток. **Mutual exclusion** — гарантия этого (synchronized, Lock).
  - EN: *An atomic operation executes as a whole, so other threads never see an intermediate state. A critical section is code accessing shared data that only one thread at a time may execute, and mutual exclusion is the guarantee of that.* **[доп.]**

```java
public synchronized void incrementCount() { ++count; }   // 40000
// или блок с явным monitor object:
public void incrementCount() { synchronized (this) { ++count; } }
```
- `synchronized`: только **один поток на monitor object** может выполнять блок. Synchronized-метод неявно использует `this` (для static — объект класса).
  - EN: *Synchronized ensure that only one thread can execute the synchronized method at a time.*
  - EN: *Here, we need to provide a monitor object (this) for synchronization. Only one thread per monitor object can execute this block. In case of a synchronized method, this is implicitly used as monitor object.*
- Поток, не получивший monitor, переходит в состояние **Blocked**.
- synchronized имеет небольшой overhead, но **при сомнениях лучше использовать** — проблемы бывают совсем неочевидны.
  - EN: *Synchronized has a slight overhead in execution. It is still advisable to use it if in doubt, there are cases where problems are not obvious at all.*
- **Code reordering** (слайд 21): `a=2, flg=false`; Thread1: `a = 1; flg = true;` Thread2: `if (flg) println(a);` — может напечатать **a = 2**: компилятор/CPU могут переставить записи, а без синхронизации нет гарантии видимости.
  - EN: *Thread reordering: the compiler or CPU may reorder independent writes, so without synchronization another thread can see them in a different order.* **[доп.]**
- Замечание (код): в CounterMain `getCount()` не synchronized — работает, т.к. читается после `join()` (join даёт видимость).

## Explicit locking

```java
private Lock myLock = new ReentrantLock();
public void methodToSynchronize() {
    myLock.lock();
    try { /* work */ } finally { myLock.unlock(); }   // на слайде без try/finally; finally — хорошая практика
}
```
EN: *An alternative to synchronized is the use of explicit locking.*

- Преимущества: настройка **fairness policy** (`new ReentrantLock(true)`), `tryLock` (с таймаутом — лекция 06). Но `synchronized` используется намного чаще.
  - EN: *It has some advantages (e. g. it support configuration of a fairness policy), but generally synchronized is used a lot more.*

## Thread safety коллекций

- Стандартные коллекции (ArrayList, HashMap...) **не thread-safe** — могут прийти в несогласованное состояние. Исключения: старые **Vector** и **Hashtable**.
  - EN: *The standard implementations are not thread safe, i.e. they can get into inconsistent states in multi-threaded environments (exceptions are the older Vector and Hashtable classes).*
- TestList: 2 потока добавляют по 100 элементов в общий ArrayList ⇒ "всякие неожиданные результаты" (размер < 200, null-элементы, ArrayIndexOutOfBoundsException). Причина: при переполнении внутреннего массива создаётся новый, содержимое копируется, затем добавляется элемент — **операция не атомарна**.
  - EN: *If the array is too small, a new array is created, the old content copied into that, then the element is added. So again, the operation is not atomic, even though it may look like it is.*
- Решения:
  - synchronized wrapper: `List<String> safeList = Collections.synchronizedList(new ArrayList<>());`
    - EN: *Use a synchronized wrapper.*
  - thread-safe коллекции из `java.util.concurrent` (разные реализации со своими плюсами; напр. ConcurrentHashMap, CopyOnWriteArrayList). Wrapper обычно **менее эффективен**.
    - EN: *Use a thread safe collection: They are in the package java.util.concurrent. There are different implementations with their own advantages. The synchronized wrapper is generally less efficient.*

## Busy waiting, wait/notify

- **Busy waiting** тратит CPU без пользы. BusyWaitingApp: Consumer крутит `while (producer.isBusy()) print(...)` пока Producer генерирует UUID; `isBusy` — **volatile** (иначе Consumer мог бы не увидеть изменение).
  - EN: *Busy waiting can use CPU capacity with no gain. Avoid loops if waiting for another thread.*
- Избегать циклов ожидания другого потока. `wait()` переводит поток в **Waiting**, будится `notify()` / `notifyAll()` — гораздо экономнее.
  - EN: *wait() puts a thread into Waiting state. It can be "woken up" using notify(). This is much more resource-friendly.*
- `sleep()` похож, но **не освобождает lock**; `wait()` освобождает monitor.
  - EN: *sleep() is similar, but it does not release a lock.*
- (Уточнение API) `wait/notify` вызываются только внутри `synchronized` на том же объекте, иначе `IllegalMonitorStateException`; `wait()` принято вызывать в цикле `while (!condition) wait();` (spurious wakeups).

```java
synchronized (lock) { while (!ready) lock.wait(); /* use */ }
synchronized (lock) { ready = true; lock.notifyAll(); }
```

## Java Memory Model

- Память процесса общая для процесса, но **у потоков есть свои области** — память доступа и **visibility** переменных — не одно и то же.
  - EN: *Java internally isn't shared memory - the memory of a process is shared for the process, but not for the threads. Remember: Memory access and visibility of variables are not the same.*
- **Stack** (у каждого потока): информация о выполняемом коде и **локальные примитивные переменные**; ссылки на объекты — тоже локальны.
  - EN: *Stack includes information about code executed and local primitive variables. References to objects are always local.*
- **Heap**: **все объекты**, включая примитивные поля объектов. Любой поток, имеющий ссылку, может обратиться к объекту. Программа не управляет heap/stack.
  - EN: *Objects are all in the heap. Primitive variables inside objects are on the heap as well. As long as it has a reference, a thread can access any object. Heap and stack cannot be controlled by the program.*
- Hardware: данные могут быть в регистрах, кэшах, RAM ⇒ проблема: переменная обновлена в кэше одного CPU, а другой поток на другом CPU читает старое значение из RAM.
  - EN: *This is different from hardware, where data can in registers, cache(s), or main RAM. That can lead to problems: Say a variable is in the cache of a CPU, updated there, then read by another thread on another CPU from RAM.*
- **volatile** — переменная всегда читается/пишется из/в RAM ⇒ согласованность (**visibility**). **Не даёт mutual exclusion** (`volatile int count; count++` — всё ещё race).
  - EN: *The volatile keyword in Java ensure variables are always taken from RAM, so they are consistent.*
- **synchronized** — и visibility, и **mutual exclusion**.
  - EN: *Synchronized also includes this, but also deals with mutual exclusion, which volatile does not.*
- **Atomic variables** (`AtomicInteger` и др., `java.util.concurrent.atomic`) — visibility + **атомарные операции** (`incrementAndGet()`, `compareAndSet()`).
  - EN: *Atomic variables also have that property, in addition, the offer atomic operations.*
- (Уточнение, не на слайдах) формально это описывается отношением **happens-before**: unlock монитора → последующий lock того же монитора; запись volatile → последующее чтение; `start()` → действия потока; действия потока → успешный `join()`.
  - EN: *If action A happens-before action B, the effects of A are visible to B, e.g. an unlock of a monitor happens-before every later lock of the same monitor.* **[доп.]**

## Обмен данными между потоками

- Передать данные через **конструктор** (примитивы передаются **по значению**).
  - EN: *How do threads share data? Pass in data via constructors (keep in mind primitives are by value).*
- Метод, возвращающий результат, вызываемый стартером **после завершения** потока:
  - EN: *Have a method in your class which returns a result, this is then called by the thread starter after the thread has finished.*
```java
public class Foo implements Runnable {
    private volatile int value;
    public void run() { value = 2; }
    public int getValue() { return value; }
}
Foo foo = new Foo(); Thread th = new Thread(foo);
th.start(); th.join(); int v = foo.getValue();
```
- Элегантнее — futures/promises (лекции 05–06).
  - EN: *There are ways to do this more elegantly using promises etc., which we will look at later.*

## Conclusion
- Потоки: Thread или Runnable. Race conditions контролируются синхронизацией. В многопоточных программах — thread-safe классы. Memory model может давать несогласованность — помогает volatile.
  - EN: *Thread can be created in Java by using Thread or Runnable. Race conditions need to be controlled using synchronization. For multi-threaded program, thread-safe classes must be used. The memory model can lead to inconsistencies, volatile can help here.*
