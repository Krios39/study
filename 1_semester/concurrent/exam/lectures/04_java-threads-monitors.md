# Лекция 04: Параллелизм в Java (concurrency) — основы, процессы, потоки, мониторы объектов, модель памяти

Слайды: session4.pdf; код: code\session4lecturecode\lecture4\src\concurrent4\ (Thread1–4, CounterMain, TestList, BusyWaitingApp/Producer/Consumer)

## Модель

- Java поддерживает **параллелизм** (concurrency) с самого начала. Модель **общей памяти** (shared memory): Java-процесс запускает несколько **потоков** (threads), которые разделяют память процесса (но не других процессов).
  - EN: *Java had concurrency support from start. We are in a shared memory model, where each Java process can start several threads which all share the memory of the process (but not that of other processes).*

## Процесс и поток (process vs thread)

- **Процесс** (process) — запущенная программа (одна программа может быть запущена несколько раз). Имеет свою память и ресурсы, процессы **изолированы** друг от друга, ими управляет ОС. В **многозадачной** (multi-tasking) системе ОС распределяет процессы по ядрам и выделяет им **кванты времени** (time slices) — это **вытесняющая многозадачность** (pre-emptive multi-tasking).
  - EN: *Every computer program is run as a process (a program can be run more than once). A process has memory and other resources assigned. They are isolated from each other. This is all managed by the operating system.*
  - EN: *In a multi-tasking system, the OS also controls assignment of processes to processors/cores, and the time slices they execute (pre-emptive multi-tasking).*
- **Поток** (thread) — поток выполнения внутри процесса. Потоки **разделяют память (кучу, heap)**, но у каждого свой **счётчик команд (program counter), стек (stack) и локальные переменные**. Пример пользы: текстовый редактор не блокируется во время подготовки к печати.
  - EN: *Within a process, there can be separate threads acting in parallel. Threads share memory, but have separate program counter, program stack, and local variables.*

<svg class="bd" viewBox="0 0 600 210" width="600" role="img" aria-label="Процессы и потоки: общая куча, свои стеки"><rect class="dash" x="10" y="10" width="380" height="190" rx="8"/><text class="tb" x="20" y="31">Процесс A (своя память)</text><rect class="box2" x="25" y="42" width="350" height="36" rx="4"/><text class="t tc" x="200" y="65">Куча (heap) — общая для потоков</text><rect class="box3" x="25" y="95" width="110" height="95" rx="4"/><text class="tb tc" x="80" y="115">Поток 1</text><text class="ts tc" x="80" y="140">PC</text><text class="ts tc" x="80" y="158">стек</text><text class="ts tc" x="80" y="176">лок. переменные</text><rect class="box3" x="145" y="95" width="110" height="95" rx="4"/><text class="tb tc" x="200" y="115">Поток 2</text><text class="ts tc" x="200" y="140">PC</text><text class="ts tc" x="200" y="158">стек</text><text class="ts tc" x="200" y="176">лок. переменные</text><rect class="box3" x="265" y="95" width="110" height="95" rx="4"/><text class="tb tc" x="320" y="115">Поток 3</text><text class="ts tc" x="320" y="140">PC</text><text class="ts tc" x="320" y="158">стек</text><text class="ts tc" x="320" y="176">лок. переменные</text><rect class="dash" x="410" y="10" width="180" height="190" rx="8"/><text class="tb" x="420" y="31">Процесс B</text><rect class="box2" x="425" y="42" width="150" height="36" rx="4"/><text class="t tc" x="500" y="65">своя куча</text><rect class="box3" x="425" y="95" width="150" height="95" rx="4"/><text class="tb tc" x="500" y="115">Поток main</text><text class="ts tc" x="500" y="140">PC</text><text class="ts tc" x="500" y="158">стек</text><text class="ts tc" x="500" y="176">лок. переменные</text></svg>

*Рис.: внутри процесса потоки делят кучу, но у каждого свои PC и стек; процессы друг от друга изолированы. Источник: своя схема*

- Java использует потоки ОС (с Java 1.2; до этого — «зелёные потоки», green threads).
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
- `join()` — вызывающий поток переходит в состояние ожидания, пока другой поток не завершится.
  - EN: *Join() makes the main thread halt (it goes into waiting state) till the other thread has finished.*
- `Thread.sleep(ms)` бросает проверяемое исключение `InterruptedException` — его надо ловить или пробрасывать дальше.

## Состояния потока (thread states, диаграмма Baeldung)

- **New** (новый) → `start()` → **Runnable** (готов к выполнению; внутри: Ready to Run ⇄ Running — поток планируется на ядро или снимается с него) → выход из `run()` → **Terminated** (завершён).
  - EN: *A thread is New before `start()`, Runnable while it is ready to run or running, and Terminated after `run()` exits.* **[доп.]**
- **Timed Waiting** (ожидание с таймаутом): `sleep(time)`, `wait(timeout)`, `join(timeout)`, `parkNanos`, `parkUntil` → возврат по истечении времени или по `notify()/notifyAll()`.
- **Waiting** (ожидание): `wait()`, `join()`, `park()` → возврат по `notify()/notifyAll()` (или по завершению потока в случае join).
  - EN: *wait() puts a thread into Waiting state. It can be "woken up" using notify().*
- **Blocked** (заблокирован): ожидание **монитора объекта** (object monitor), т.е. входа в synchronized → возврат, когда блокировка монитора получена.
  - EN: *If a thread cannot obtain a monitor, it goes into blocked state.*

![Диаграмма состояний потока Java](img/04/thread-states.png)

*Рис.: New → Runnable → Terminated; из Runnable поток уходит в Timed Waiting, Waiting или Blocked и возвращается обратно. Источник: слайды session4.pdf, с. 14 (Baeldung)*


## Недетерминированность (non-determinism)

- Thread3: main и поток печатают по 4 строки с `sleep(100)` — порядок **разный от запуска к запуску**. **Недетерминированность** (non-determinism) — важный «побочный эффект» параллелизма, она сильно усложняет программирование.
  - EN: *Non-determinism is important "side effect" of concurrency. It makes programming a lot harder.*

## Состояние гонки (race condition) и synchronized

CounterMain: 4 потока × 10 000 `++count` на общем `Counter` ⇒ результат, например, **37014 вместо 40000**.
- `++count` **не атомарна**: это чтение–изменение–запись, т.е. `newvar = count + 1; count = newvar;` — выполнения потоков «перекрываются», и инкременты теряются (**потерянное обновление**, lost update).
  - EN: *The ++count is not atomic - executions can "overlap". More obvious if we write newvar=count+1;count=newvar;*

<svg class="bd" viewBox="0 0 520 250" width="520" role="img" aria-label="Потерянное обновление при ++count"><text class="tb tc" x="110" y="30">Поток 1</text><text class="tb tc" x="260" y="30">count</text><text class="tb tc" x="410" y="30">Поток 2</text><line class="arr" x1="14" y1="45" x2="14" y2="195"/><text class="ts" x="6" y="215">время</text><rect class="box" x="30" y="45" width="160" height="28" rx="4"/><text class="t tc" x="110" y="64">read: 5</text><text class="t tc" x="260" y="64">5</text><rect class="box" x="330" y="85" width="160" height="28" rx="4"/><text class="t tc" x="410" y="104">read: 5</text><text class="t tc" x="260" y="104">5</text><rect class="box2" x="30" y="125" width="160" height="28" rx="4"/><text class="t tc" x="110" y="144">write 5+1 = 6</text><text class="t tc" x="260" y="144">6</text><rect class="box2" x="330" y="165" width="160" height="28" rx="4"/><text class="t tc" x="410" y="184">write 5+1 = 6</text><text class="tr tc" x="260" y="184">6</text><text class="tr tc" x="280" y="235">ожидали 7, получили 6: инкремент потерян</text></svg>

*Рис.: оба потока прочитали 5 до того, как кто-то записал результат, поэтому одна запись затирает другую (lost update). Источник: своя схема*

- **Состояние гонки** (race condition) — результат программы зависит от порядка выполнения инструкций (расписания), который мы не контролируем.
  - EN: *Race condition: The result of a program depends on the execution schedule of the statements (which we do not control).*
- (Общие термины, кратко) **Атомарная** (atomic) операция выполняется целиком, другие потоки не видят промежуточного состояния. **Критическая секция** (critical section) — участок кода с доступом к общим данным, который одновременно может выполнять только один поток. **Взаимное исключение** (mutual exclusion) — гарантия этого (synchronized, Lock).
  - EN: *An atomic operation executes as a whole, so other threads never see an intermediate state. A critical section is code accessing shared data that only one thread at a time may execute, and mutual exclusion is the guarantee of that.* **[доп.]**

```java
public synchronized void incrementCount() { ++count; }   // 40000
// или блок с явным monitor object:
public void incrementCount() { synchronized (this) { ++count; } }
```
- `synchronized`: блок может выполнять только **один поток на один объект-монитор** (monitor object). Метод с synchronized неявно использует `this` (для static — объект класса).
  - EN: *Synchronized ensure that only one thread can execute the synchronized method at a time.*
  - EN: *Here, we need to provide a monitor object (this) for synchronization. Only one thread per monitor object can execute this block. In case of a synchronized method, this is implicitly used as monitor object.*
- Поток, не получивший монитор, переходит в состояние **Blocked**.

<svg class="bd" viewBox="0 0 560 150" width="560" role="img" aria-label="synchronized: второй поток ждёт монитор в состоянии Blocked"><text class="tb" x="10" y="45">Поток 1</text><rect class="box3" x="80" y="28" width="200" height="26" rx="4"/><text class="ts tc" x="180" y="46">держит монитор: ++count</text><line class="ln" x1="280" y1="41" x2="530" y2="41"/><text class="tb" x="10" y="100">Поток 2</text><rect class="hl" x="80" y="83" width="200" height="26" rx="4"/><text class="ts tc" x="180" y="101">Blocked: ждёт монитор</text><rect class="box3" x="280" y="83" width="200" height="26" rx="4"/><text class="ts tc" x="380" y="101">держит монитор: ++count</text><line class="arr" x1="285" y1="56" x2="285" y2="80"/><text class="ts" x="292" y="72">unlock → lock</text><line class="arr" x1="80" y1="135" x2="545" y2="135"/><text class="ts" x="500" y="128">время</text></svg>

*Рис.: пока поток 1 внутри synchronized, поток 2 стоит в Blocked и входит только после освобождения монитора. Источник: своя схема*

- У synchronized есть небольшие накладные расходы, но **при сомнениях лучше его использовать** — проблемы бывают совсем неочевидными.
  - EN: *Synchronized has a slight overhead in execution. It is still advisable to use it if in doubt, there are cases where problems are not obvious at all.*
- **Переупорядочивание кода** (code reordering, слайд 21): `a=2, flg=false`; Thread1: `a = 1; flg = true;` Thread2: `if (flg) println(a);` — может напечатать **a = 2**: компилятор или процессор могут переставить записи, а без синхронизации нет гарантии видимости.
  - EN: *Thread reordering: the compiler or CPU may reorder independent writes, so without synchronization another thread can see them in a different order.* **[доп.]**

![Пример переупорядочивания кода](img/04/code-reordering.png)

*Рис.: Thread1 пишет a и flg, Thread2 читает их; из-за перестановки записей возможен вывод a = 2. Источник: слайды session4.pdf, с. 21 (logicbig.com)*

- Замечание (код): в CounterMain `getCount()` не synchronized — это работает, т.к. значение читается после `join()` (join обеспечивает видимость).

## Явная блокировка (explicit locking)

```java
private Lock myLock = new ReentrantLock();
public void methodToSynchronize() {
    myLock.lock();
    try { /* work */ } finally { myLock.unlock(); }   // на слайде без try/finally; finally — хорошая практика
}
```
EN: *An alternative to synchronized is the use of explicit locking.*

- Преимущества: можно настроить **политику справедливости** (fairness policy, `new ReentrantLock(true)`), есть `tryLock` (с таймаутом — лекция 06). Но `synchronized` используется намного чаще.
  - EN: *It has some advantages (e. g. it support configuration of a fairness policy), but generally synchronized is used a lot more.*

## Потокобезопасность коллекций (thread safety)

- Стандартные коллекции (ArrayList, HashMap...) **не потокобезопасны** (not thread-safe) — они могут прийти в несогласованное состояние. Исключения: старые **Vector** и **Hashtable**.
  - EN: *The standard implementations are not thread safe, i.e. they can get into inconsistent states in multi-threaded environments (exceptions are the older Vector and Hashtable classes).*
- TestList: 2 потока добавляют по 100 элементов в общий ArrayList ⇒ «всякие неожиданные результаты» (размер < 200, элементы null, ArrayIndexOutOfBoundsException). Причина: при переполнении внутреннего массива создаётся новый, содержимое копируется, затем добавляется элемент — **операция не атомарна**.
  - EN: *If the array is too small, a new array is created, the old content copied into that, then the element is added. So again, the operation is not atomic, even though it may look like it is.*
- Решения:
  - синхронизированная обёртка: `List<String> safeList = Collections.synchronizedList(new ArrayList<>());`
    - EN: *Use a synchronized wrapper.*
  - потокобезопасные коллекции из `java.util.concurrent` (разные реализации со своими плюсами; напр. ConcurrentHashMap, CopyOnWriteArrayList). Обёртка обычно **менее эффективна**.
    - EN: *Use a thread safe collection: They are in the package java.util.concurrent. There are different implementations with their own advantages. The synchronized wrapper is generally less efficient.*

## Активное ожидание (busy waiting), wait/notify

- **Активное ожидание** (busy waiting) тратит процессорное время без пользы. BusyWaitingApp: Consumer крутит `while (producer.isBusy()) print(...)`, пока Producer генерирует UUID; поле `isBusy` — **volatile** (иначе Consumer мог бы не увидеть изменение).
  - EN: *Busy waiting can use CPU capacity with no gain. Avoid loops if waiting for another thread.*
- Следует избегать циклов, ожидающих другой поток. `wait()` переводит поток в состояние **Waiting**, его будит `notify()` / `notifyAll()` — это гораздо экономнее.
  - EN: *wait() puts a thread into Waiting state. It can be "woken up" using notify(). This is much more resource-friendly.*

<svg class="bd" viewBox="0 0 560 140" width="560" role="img" aria-label="Активное ожидание против wait/notify"><text class="tb" x="10" y="42">busy waiting</text><rect class="hl" x="150" y="25" width="380" height="24" rx="4"/><text class="ts tc" x="340" y="42">цикл while (isBusy()): CPU занят впустую</text><text class="tb" x="10" y="97">wait/notify</text><rect class="box3" x="150" y="80" width="40" height="24" rx="4"/><rect class="box" x="190" y="80" width="300" height="24" rx="4"/><text class="ts tc" x="340" y="97">Waiting: CPU свободен</text><rect class="box3" x="490" y="80" width="40" height="24" rx="4"/><text class="ts tc" x="190" y="74">wait()</text><text class="ts tc" x="490" y="74">notify()</text><line class="arr" x1="150" y1="125" x2="545" y2="125"/><text class="ts" x="80" y="129">время</text></svg>

*Рис.: при активном ожидании ядро крутит цикл, а при wait() поток спит до notify() и не тратит CPU. Источник: своя схема*

- `sleep()` похож, но **не освобождает блокировку**; `wait()` освобождает монитор.
  - EN: *sleep() is similar, but it does not release a lock.*
- (Уточнение API) `wait/notify` вызываются только внутри `synchronized` на том же объекте, иначе `IllegalMonitorStateException`; `wait()` принято вызывать в цикле `while (!condition) wait();` (из-за **ложных пробуждений**, spurious wakeups).

```java
synchronized (lock) { while (!ready) lock.wait(); /* use */ }
synchronized (lock) { ready = true; lock.notifyAll(); }
```

## Модель памяти Java (Java Memory Model)

- Память процесса общая для процесса, но **у потоков есть свои области** — доступ к памяти и **видимость** (visibility) переменных — не одно и то же.
  - EN: *Java internally isn't shared memory - the memory of a process is shared for the process, but not for the threads. Remember: Memory access and visibility of variables are not the same.*
- **Стек** (stack, у каждого потока свой): информация о выполняемом коде и **локальные примитивные переменные**; ссылки на объекты тоже локальны.
  - EN: *Stack includes information about code executed and local primitive variables. References to objects are always local.*
- **Куча** (heap): **все объекты**, включая примитивные поля объектов. Любой поток, у которого есть ссылка, может обратиться к объекту. Программа не управляет кучей и стеком.
  - EN: *Objects are all in the heap. Primitive variables inside objects are on the heap as well. As long as it has a reference, a thread can access any object. Heap and stack cannot be controlled by the program.*

![Стеки потоков и общая куча в JVM](img/04/stack-heap.png)

*Рис.: локальные переменные лежат в стеке своего потока, объекты в общей куче; две ссылки из разных стеков могут указывать на один объект. Источник: слайды session4.pdf, с. 30 (jenkov.com)*

- В железе данные могут лежать в регистрах, кэшах, RAM ⇒ проблема: переменная обновлена в кэше одного процессора, а другой поток на другом процессоре читает старое значение из RAM.
  - EN: *This is different from hardware, where data can in registers, cache(s), or main RAM. That can lead to problems: Say a variable is in the cache of a CPU, updated there, then read by another thread on another CPU from RAM.*

![Модель памяти JVM и железо](img/04/jvm-hardware-memory.png)

*Рис.: стеки и куча JVM на деле лежат в регистрах, кэшах CPU и RAM, поэтому разные ядра могут видеть разные значения. Источник: слайды session4.pdf, с. 31 (medium.com/javarevisited)*

- **volatile** — переменная всегда читается из RAM и пишется в RAM ⇒ согласованность (**видимость**). **Не даёт взаимного исключения** (`volatile int count; count++` — всё ещё гонка).
  - EN: *The volatile keyword in Java ensure variables are always taken from RAM, so they are consistent.*
- **synchronized** — даёт и видимость, и **взаимное исключение** (mutual exclusion).
  - EN: *Synchronized also includes this, but also deals with mutual exclusion, which volatile does not.*
- **Атомарные переменные** (atomic variables: `AtomicInteger` и др., `java.util.concurrent.atomic`) — видимость + **атомарные операции** (`incrementAndGet()`, `compareAndSet()`).
  - EN: *Atomic variables also have that property, in addition, the offer atomic operations.*
- (Уточнение, не на слайдах) формально это описывается отношением **«происходит-до»** (happens-before): освобождение монитора → последующий захват того же монитора; запись volatile → последующее чтение; `start()` → действия потока; действия потока → успешный `join()`.
  - EN: *If action A happens-before action B, the effects of A are visible to B, e.g. an unlock of a monitor happens-before every later lock of the same monitor.* **[доп.]**

## Обмен данными между потоками

- Передать данные через **конструктор** (примитивы передаются **по значению**).
  - EN: *How do threads share data? Pass in data via constructors (keep in mind primitives are by value).*
- Метод, возвращающий результат, который вызывает запустивший поток **после завершения** потока:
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
- Элегантнее — **фьючерсы и промисы** (futures/promises, лекции 05–06).
  - EN: *There are ways to do this more elegantly using promises etc., which we will look at later.*

## Итоги (conclusion)
- Потоки создаются через Thread или Runnable. Состояния гонки контролируются синхронизацией. В многопоточных программах нужны потокобезопасные классы. Модель памяти может приводить к несогласованности — здесь помогает volatile.
  - EN: *Thread can be created in Java by using Thread or Runnable. Race conditions need to be controlled using synchronization. For multi-threaded program, thread-safe classes must be used. The memory model can lead to inconsistencies, volatile can help here.*
