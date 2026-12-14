# Лекция 06: Параллелизм в Java (concurrency) — взаимная блокировка, активная блокировка, подводные камни, функциональные элементы, параллельные потоки данных, фьючерсы и промисы

Слайды: session6.pdf; код: code\concurrent6\concurrent6\src\concurrent6\ (Deadlock, DeadlockMethod, LivelockWithLocks, Streams)

## Сложности параллелизма (concurrency)
- **Недетерминированное** (non-deterministic) выполнение — обычное дело.
  - EN: *Non-deterministic execution is common*
- Отладка может менять результат программы — **«гейзенбаг»** (Heisenbug).
  - EN: *Debugging can change the result of the program ("Heisenbug")*

## Взаимная блокировка (deadlock)

- **Взаимная блокировка** (deadlock) — поток **никогда не завершается** (заблокирован навсегда). На практике её трудно отличить от очень долго работающего потока. Обычно возникает при **взаимодействии двух и более потоков**.
  - EN: *A deadlock is when a thread never finishes. In practice, it may be hard to distinguish a real deadlock from a thread taking very long*
  - EN: *Typically, deadlocks come from interaction of threads - so there is a deadlock typically in two or more threads*
- (Уточнение, не на слайдах) Классические **условия Коффмана** — взаимная блокировка возможна, только если одновременно выполнены: (1) **взаимное исключение** (mutual exclusion), (2) **удержание и ожидание** (hold and wait: поток держит ресурс и ждёт другой), (3) **отсутствие вытеснения** (no preemption: ресурс нельзя отнять), (4) **циклическое ожидание** (circular wait). Нарушить любое из них ⇒ взаимная блокировка невозможна; единый порядок захвата нарушает циклическое ожидание.
  - EN: *Coffman conditions: a deadlock can only occur if mutual exclusion, hold and wait, no preemption and circular wait hold at the same time; breaking any one of them prevents deadlock* **[доп.]**

Классический пример («перекрёстные» блокировки):
```java
final String r1 = "deadlock", r2 = "example";
Thread t1 = new Thread() { public void run() {
    synchronized (r2) { System.out.println("Thread 1: Locked r2");
        try { Thread.sleep(100); } catch (InterruptedException e) {}
        synchronized (r1) { System.out.println("Thread 1: Locked r1"); } } } };
Thread t2 = new Thread() { public void run() {
    synchronized (r1) { System.out.println("Thread 2: Locked r1");
        try { Thread.sleep(100); } catch (InterruptedException e) {}
        synchronized (r2) { System.out.println("Thread 2: Locked r2"); } } } };
t1.start(); t2.start();
```
EN: *Classic example: Notice the locks are "crossed"*

<svg class="bd" viewBox="0 0 520 200" width="520" role="img" aria-label="Цикл ожидания: T1 держит r2 и ждёт r1, T2 держит r1 и ждёт r2"><rect class="box" x="20" y="80" width="110" height="40" rx="6"/><text class="tb tc" x="75" y="105">Thread 1</text><rect class="box" x="390" y="80" width="110" height="40" rx="6"/><text class="tb tc" x="445" y="105">Thread 2</text><rect class="box2" x="210" y="10" width="100" height="40" rx="6"/><text class="tb tc" x="260" y="35">r1</text><rect class="box2" x="210" y="150" width="100" height="40" rx="6"/><text class="tb tc" x="260" y="175">r2</text><line class="arr-r" x1="130" y1="88" x2="208" y2="38"/><line class="arr" x1="310" y1="38" x2="388" y2="88"/><line class="arr-r" x1="390" y1="112" x2="312" y2="162"/><line class="arr" x1="210" y1="162" x2="132" y2="112"/><text class="ts" x="112" y="50">ждёт r1</text><text class="ts" x="360" y="50">r1 у T2</text><text class="ts" x="362" y="160">ждёт r2</text><text class="ts" x="100" y="160">r2 у T1</text><text class="tr tc" x="260" y="105">цикл</text></svg>

*Рис.: граф ожидания для примера: красные стрелки «ждёт», чёрные «ресурс принадлежит»; замкнутый цикл и есть взаимная блокировка. Источник: своя схема*

- Обычно печатается "Thread 1: Locked r2", "Thread 2: Locked r1" (в любом порядке), и программа **зависает**.
- **Гарантирована ли взаимная блокировка? Нет** — если один поток успеет захватить оба монитора до старта второго, всё завершится. `sleep(100)` делает блокировку практически неизбежной, но не гарантирует её.
  - EN: *The deadlock is not guaranteed: if one thread acquires both locks before the other thread starts, both finish; sleep(100) only makes the deadlock very likely* **[доп.]**
- Если поменять порядок захвата так, чтобы оба потока брали мониторы в **одном порядке** (r1, потом r2), — взаимная блокировка **невозможна**.
- (Уточнение) синхронизация на строковых литералах — плохая практика: литералы интернируются (interned), и тот же объект может использоваться где угодно.

Рекомендации:
- Избегать **вложенной синхронизации** (nested synchronization; реальные случаи редки); лучше вообще избегать нескольких синхронизаций в одном потоке.
  - EN: *Avoid nested synchronization (real use cases are rare). Better, avoid multiple synchronizations in one thread*
- Если это нужно — потоки должны брать одни и те же блокировки **в одном порядке**.
  - EN: *If needed, make sure multiple threads using the same locks do them in the same order (notice in the example, a change in order makes the deadlock impossible)*
- Не выполнять долгие задачи в synchronized-методах, если самой задаче синхронизация не нужна.
  - EN: *Avoid doing long tasks in synchronized methods which do not need to be synchronized*
- **Таймауты** (timeouts): `join(timeout)`; `Lock.tryLock(time, unit)`; для `synchronized` **таймаута нет**. Но если просто игнорировать проблему, можно получить другие.
  - EN: *Sometimes, timeouts may help. If a join is the issue, it can be combined with a timeout. The Lock object has a tryLock with timeout. No timeout possible for synchronized keyword. Of course, just ignoring the issue may cause other problems*

<svg class="bd" viewBox="0 0 560 180" width="560" role="img" aria-label="Единый порядок захвата: T2 ждёт r1, ничего не удерживая"><text class="tb" x="10" y="52">T1</text><text class="tb" x="10" y="112">T2</text><rect class="box3" x="60" y="30" width="110" height="34" rx="6"/><text class="t tc" x="115" y="52">lock r1</text><rect class="box3" x="175" y="30" width="110" height="34" rx="6"/><text class="t tc" x="230" y="52">lock r2</text><rect class="box" x="290" y="30" width="110" height="34" rx="6"/><text class="ts tc" x="345" y="52">работа, unlock</text><rect class="hl" x="60" y="90" width="340" height="34" rx="6"/><text class="ts tc" x="230" y="112">ждёт r1, сам ничего не держит</text><rect class="box3" x="405" y="90" width="70" height="34" rx="6"/><text class="ts tc" x="440" y="112">lock r1</text><rect class="box3" x="480" y="90" width="70" height="34" rx="6"/><text class="ts tc" x="515" y="112">lock r2</text><line class="arr" x1="60" y1="150" x2="550" y2="150"/><text class="ts" x="60" y="170">время</text></svg>

*Рис.: оба потока берут r1, потом r2 — второй поток ждёт уже на первом мониторе и не держит ничего, поэтому цикла быть не может. Источник: своя схема*

**Взаимная блокировка через synchronized-методы** (DeadlockMethod) — обычно не возникает прямо из кода, но её можно сконструировать (довольно искусственно):
```java
class A { synchronized void methodA(B b) { b.last(); }  synchronized void last() {...} }
class B { synchronized void methodB(A a) { a.last(); }  synchronized void last() {...} }
// main thread: a.methodA(b)  — держит монитор a, ждёт монитор b (для b.last())
// new thread : b.methodB(a)  — держит монитор b, ждёт монитор a (для a.last())
```
EN: *Is it possible to get a deadlock from a synchronized method? Typically not from the code directly, but such code can be produced (see example DeadlockMethod). This is relatively artificial*

- Взаимная блокировка возможна (но не гарантирована — зависит от таймингов).

**Диагностика**: `jstack`, Java Mission Control (JMC), VisualVM, `jcmd`, `jconsole` (графические и консольные); на Linux `kill -3 <pid>` печатает дамп потоков (thread dump); есть сторонние и коммерческие инструменты. Ищем потоки, **заблокированные (BLOCKED) в течение долгого времени**.

EN: *Java offers the jstack, Java Mission Control (JMC), visualvm, jcmd, and jconsole tools. On Linux, kill -3 also produces thread information. We are looking for threads which are blocked over longer periods*

## Активная блокировка (livelock)

- **Активная блокировка** (livelock) — поток никогда не завершается, **хотя и не заблокирован** (активно работает, но без продвижения). Как и взаимная блокировка, возникает из-за неправильного взаимодействия потоков.
  - EN: *Livelock means that a thread never finishes, whilst it is not blocked. Similar to the deadlock, this can be the case if two threads interact in a wrong way*
- LivelockWithLocks: два `ReentrantLock(true)` (справедливые). T1: берёт lock1, спит 50 мс, вызывает `lock2.tryLock()`; если не удалось ⇒ отпускает lock1 и повторяет. T2 симметрично (lock2, затем lock1). Оба «вежливо» уступают и повторяют синхронно ⇒ бесконечно печатают "cannot acquire ..., releasing ...".
  - EN: *Each thread holds one lock, fails tryLock() on the other, releases its own lock and retries; both retry in the same rhythm, so they keep running without progress* **[доп.]**
  - (Замечание к коду) результат `lock1.tryLock(50, ms)` игнорируется — если захват не удался, последующий `unlock()` бросит `IllegalMonitorStateException`.
  - Лечение (в общем случае): случайная задержка перед повтором (random backoff), единый порядок захвата.
- Гораздо чаще на практике бывает так: ресурс снова и снова пытаются получить или ошибочное действие повторяется **бесконечно** (повторная отправка сообщения как единственный вариант, сбой доступа к диску). Это проблема **обработки ошибок** (error handling) — она бывает и в однопоточных программах.
  - EN: *A lot more common in practice are situations where some sort of resources are repeatedly tried or erroneous actions are repeated ad infinitum. This is a problem of error handling - it can also happen in non-multithreaded environments*
- Обнаружение: те же инструменты, что и для взаимной блокировки; искать потоки, **постоянно активные в одних и тех же строках кода**. Часто это очень сложно.
  - EN: *Same tools as for deadlocks, watch out for threads active in similar lines of code all the time. This is often very tricky*

<svg class="bd" viewBox="0 0 600 190" width="600" role="img" aria-label="Активная блокировка: потоки синхронно захватывают, не получают второй замок и отпускают"><text class="tb" x="10" y="50">T1</text><text class="tb" x="10" y="110">T2</text><rect class="box3" x="50" y="30" width="55" height="30" rx="6"/><text class="ts tc" x="77.5" y="50">lock1</text><rect class="hl" x="107" y="30" width="63" height="30" rx="6"/><text class="ts tc" x="138.5" y="50">try2 ✗</text><rect class="box2" x="172" y="30" width="48" height="30" rx="6"/><text class="ts tc" x="196" y="50">free1</text><rect class="box3" x="50" y="90" width="55" height="30" rx="6"/><text class="ts tc" x="77.5" y="110">lock2</text><rect class="hl" x="107" y="90" width="63" height="30" rx="6"/><text class="ts tc" x="138.5" y="110">try1 ✗</text><rect class="box2" x="172" y="90" width="48" height="30" rx="6"/><text class="ts tc" x="196" y="110">free2</text><rect class="box3" x="225" y="30" width="55" height="30" rx="6"/><text class="ts tc" x="252.5" y="50">lock1</text><rect class="hl" x="282" y="30" width="63" height="30" rx="6"/><text class="ts tc" x="313.5" y="50">try2 ✗</text><rect class="box2" x="347" y="30" width="48" height="30" rx="6"/><text class="ts tc" x="371" y="50">free1</text><rect class="box3" x="225" y="90" width="55" height="30" rx="6"/><text class="ts tc" x="252.5" y="110">lock2</text><rect class="hl" x="282" y="90" width="63" height="30" rx="6"/><text class="ts tc" x="313.5" y="110">try1 ✗</text><rect class="box2" x="347" y="90" width="48" height="30" rx="6"/><text class="ts tc" x="371" y="110">free2</text><rect class="box3" x="400" y="30" width="55" height="30" rx="6"/><text class="ts tc" x="427.5" y="50">lock1</text><rect class="hl" x="457" y="30" width="63" height="30" rx="6"/><text class="ts tc" x="488.5" y="50">try2 ✗</text><rect class="box2" x="522" y="30" width="48" height="30" rx="6"/><text class="ts tc" x="546" y="50">free1</text><rect class="box3" x="400" y="90" width="55" height="30" rx="6"/><text class="ts tc" x="427.5" y="110">lock2</text><rect class="hl" x="457" y="90" width="63" height="30" rx="6"/><text class="ts tc" x="488.5" y="110">try1 ✗</text><rect class="box2" x="522" y="90" width="48" height="30" rx="6"/><text class="ts tc" x="546" y="110">free2</text><text class="tb" x="576" y="50">…</text><text class="tb" x="576" y="110">…</text><line class="arr" x1="50" y1="140" x2="590" y2="140"/><text class="ts" x="50" y="158">время</text><text class="ts tc" x="320" y="180">потоки активны (не BLOCKED), но прогресса нет</text></svg>

*Рис.: livelock в LivelockWithLocks — каждый поток в том же ритме берёт свой замок, не получает чужой и отпускает свой, и так бесконечно. Источник: своя схема*

## Другие проблемы

- **Состояния гонки** (race conditions) — решение: синхронизация или **атомарные объекты** (atomic objects).
  - EN: *Race conditions - Synchronization or use of atomic objects is normally the solution here*
- Потокобезопасные объекты **решают не всё** — пример «проверить, затем действовать» (check-then-act):
  - EN: *Using thread-safe objects is also useful, but don't assume they solve every problem. Whilst list here is a thread-safe object, the if statement can be a problem*
```java
List<String> list = Collections.synchronizedList(new ArrayList<>());
if (!list.contains("foo")) {   // каждый вызов атомарен, но связка — нет:
    list.add("foo");           // два потока могут оба пройти проверку ⇒ дубликат
}
// исправление: synchronized (list) { if (!list.contains("foo")) list.add("foo"); }
```

<svg class="bd" viewBox="0 0 560 200" width="560" role="img" aria-label="Гонка check-then-act: оба потока проходят проверку и добавляют foo"><text class="tb tc" x="140" y="22">T1</text><text class="tb tc" x="420" y="22">T2</text><line class="arr" x1="20" y1="35" x2="20" y2="190"/><text class="ts" x="26" y="195">время</text><rect class="box" x="40" y="35" width="200" height="30" rx="6"/><text class="t tc" x="140" y="55">contains → false</text><rect class="box" x="320" y="75" width="200" height="30" rx="6"/><text class="t tc" x="420" y="95">contains → false</text><rect class="box3" x="40" y="115" width="200" height="30" rx="6"/><text class="t tc" x="140" y="135">add("foo")</text><rect class="hl" x="320" y="155" width="200" height="30" rx="6"/><text class="tr tc" x="420" y="175">add("foo") → дубликат</text></svg>

*Рис.: каждый вызов synchronizedList атомарен, но между проверкой и добавлением вклинивается другой поток. Источник: своя схема*

- Несколько synchronized-методов синхронизируются **на одном объекте (this)** — часто это нежелательно (независимые операции блокируют друг друга; лучше завести отдельные объекты блокировки).
  - EN: *Several synchronized methods all synchronize on the same object - that is often not desired*
- **Несогласованные состояния объектов** (inconsistent object states) — использовать `volatile`, если к переменной обращаются несколько потоков.
  - EN: *Inconsistent object states - use volatile if several threads access a variable*
- **Не менять объект, на котором синхронизируешься**:
  - EN: *Do not change the object you are synchronizing on*
```java
synchronized (foo) { foo = new Foo(); }   // другие потоки синхронизируются уже на другом объекте ⇒ нет взаимного исключения
```

## Функциональные элементы (functional elements)

- **Функциональное программирование** (functional programming): всё записывается чистыми математическими функциями, результат зависит **только от входных данных**; **нет состояния и побочных эффектов** (side effects). Чисто функциональный язык — Haskell; Scala — язык, производный от Java, с функциональными элементами (не чисто функциональный).
  - EN: *Functional programming is a programming style where everything is written in purely mathematical functions, where output is the result of input only. No state variables or side effects*
  - EN: *There are purely functional programming languages like Haskell. Scala is a Java-derived language with functional elements (but not purely functional)*
- В Java функции — **полноправные объекты** (first-class citizens: лямбды, ссылки на методы `Person::getAge`). Отсутствие общего изменяемого состояния упрощает параллельное программирование.
  - EN: *In functional programming, functions are first class citizens, i.e. they are a data type*
  - EN: *Java has functional elements as well nowadays. Here, we look at how we can use those elements to make concurrency easy*

## Потоки данных (streams, Stream API)

- **Поток данных** (stream) — **обёртка вокруг источника данных**; он не хранит и не изменяет данные, а делает их доступными для функциональных операций. Это не элемент ввода-вывода (но его можно использовать с файлами).
  - EN: *A stream is wrapper round a data source. It does not store data or manipulate them, but makes them available for functional-style operations*
  - EN: *Functional streams are not an I/O element (but they can be used with files)*
- Создание:
  - EN: *Streams can be created from Arrays or Lists. They can also be user-implemented via a Supplier<>*
```java
listOfNumbers.stream();
Arrays.stream(arr);
Stream.<String>builder().add("a").add("b").build();
IntStream.range(1, 3);          // 1,2
LongStream.rangeClosed(1, 3);   // 1,2,3
new Random().doubles(3);
Stream.iterate(2, i -> i * 2);  // бесконечный stream
// также через Supplier<> (Stream.generate)
```
- Вычисление **ленивое** (lazy) — делается только нужная работа (без терминальной операции ничего не выполняется).
  - EN: *There are also infinite streams. Evaluation is generally lazy, meaning only work needed is done*
- По умолчанию поток данных **не параллельный**; `list.parallelStream()` (или `.parallel()`) — параллельный (печать `Thread.currentThread().getName()` покажет `main` и `ForkJoinPool.commonPool-worker-N`).
  - EN: *A Stream by default is not parallel. But it can be made parallel (parallelStream())*

Операции:
- `forEach()` — применить функцию к каждому элементу (терминальная операция); в параллельном режиме — **случайный порядок**, для сохранения порядка — `forEachOrdered()`.
  - EN: *foreach() applies a function to each element (remember functions are data types, so we can supply a function as an argument)*
  - EN: *forEach() returns elements in random order in parallel, use forEachOrdered() if order is needed*
- `map()` — новый поток данных, функция применяется к каждому элементу.
  - EN: *map() produces a new stream after applying a function to each element of the original stream*
- `filter()` — оставляет элементы, для которых предикат (функция, возвращающая boolean) истинен.
  - EN: *filter() removes elements from the stream, it takes a function which return a boolean*
- `collect()` — собирает обратно в List и т.п. (`collect(Collectors.toList())`).
  - EN: *collect() puts a stream back into e. g. a List*
- `flatMap()` — убирает «слой» (`Stream<List<String>>` → `Stream<String>`); функция может вернуть несколько значений.
  - EN: *flatMap() removes a "layer" from a data structure like `Stream<List<String>>`. Can also take functions which return more than one value and produce a new flat stream*
- `peek()` — как forEach, но операция **не терминальная** (для отладки).
  - EN: *peek() is like foreach, but it doesn't terminate*
- Агрегатные функции: `sum(), average(), min(), max(), count()`.
  - EN: *Aggregate functions like sum(), average(), min(), max()*
- `skip()`, `limit()`; `allMatch`, `anyMatch`, `noneMatch`.
  - EN: *skip() and limit() can remove elements. allMatch, anyMatch, and noneMatch tells if elements are contained*
- `reduce()` — накопление (аккумуляция): `integers.stream().reduce(0, (a, b) -> a + b)`. Map + reduce дали имя парадигме MapReduce (но это немного другое).
  - EN: *reduce() performs an accumulator operation. Map and reduce gave the name to the MapReduce programming paradigm, but this is something slightly different*
- `sorted()` — сортировка с помощью компаратора — **не ленивая** (операция с состоянием: нужно увидеть все элементы).
  - EN: *Sorted() sort the stream using a comparator - this does not work lazy*

Примеры:
```java
double avg = roster.parallelStream().filter(p -> p.getGender() == Person.Sex.MALE)
        .mapToInt(Person::getAge).average().getAsDouble();
long n = roster.stream().filter(e -> e.getSalary() > 200000).count();
boolean all = roster.stream().map(p -> p.getName()).allMatch(s -> s.startsWith("A"));
IntStream nv = IntStream.of(1,2,3,4).flatMap(v -> Arrays.asList(v*v, v*v*v, v+1).stream().mapToInt(Integer::intValue));
// nv: 1,1,2, 4,8,3, 9,27,4, 16,64,5
```

<svg class="bd" viewBox="0 0 640 120" width="640" role="img" aria-label="Конвейер stream: источник, промежуточные операции, терминальная операция"><rect class="box2" x="10" y="40" width="90" height="40" rx="6"/><text class="t tc" x="55" y="65">roster</text><rect class="box" x="125" y="40" width="120" height="40" rx="6"/><text class="t tc" x="185" y="65">filter(MALE)</text><rect class="box" x="270" y="40" width="130" height="40" rx="6"/><text class="t tc" x="335" y="65">mapToInt(age)</text><rect class="box3" x="425" y="40" width="100" height="40" rx="6"/><text class="t tc" x="475" y="65">average()</text><rect class="box2" x="550" y="40" width="85" height="40" rx="6"/><text class="t tc" x="592.5" y="65">double</text><line class="arr" x1="100" y1="60" x2="123" y2="60"/><line class="arr" x1="245" y1="60" x2="268" y2="60"/><line class="arr" x1="400" y1="60" x2="423" y2="60"/><line class="arr" x1="525" y1="60" x2="548" y2="60"/><text class="ts tc" x="55" y="30">источник</text><text class="ts tc" x="262" y="30">промежуточные (ленивые)</text><text class="ts tc" x="475" y="30">терминальная</text><text class="ts tc" x="320" y="108">без терминальной операции ничего не вычисляется</text></svg>

*Рис.: первый пример как конвейер: источник → ленивые промежуточные операции → терминальная, которая запускает вычисление. Источник: своя схема*

- (Замечание к коду Streams.java) `roster` пуст ⇒ `average()` даёт пустой `OptionalDouble`, и `getAsDouble()` бросит `NoSuchElementException`.
- Параллельные потоки данных используют **фреймворк fork/join** (общий пул, common pool). Данные делит **Spliterator** (итератор по куску потока данных). Обычно явно он не нужен.
  - EN: *Streams use the fork/join framework for parallel execution. Something called a Spliterator is used for this - basically this is an iterator over a chunk of the stream. Normally, there is no need to use them explicitly*
- (Уточнение) лямбды в параллельном потоке данных не должны изменять общее состояние (напр. `list.add` в `forEach` на ArrayList — гонка); результат `reduce` корректен только при ассоциативной операции и нейтральном начальном значении (identity).
  - EN: *Lambdas in a parallel stream must not modify shared state, and reduce() gives a correct result only with an associative operation and a neutral identity value* **[доп.]**

<svg class="bd" viewBox="0 0 600 225" width="600" role="img" aria-label="Параллельный stream: Spliterator делит данные на куски для потоков common pool"><rect class="box2" x="200" y="10" width="200" height="34" rx="6"/><text class="t tc" x="300" y="32">источник [1..8]</text><rect class="box" x="90" y="70" width="160" height="30" rx="6"/><text class="t tc" x="170" y="90">[1..4]</text><rect class="box" x="350" y="70" width="160" height="30" rx="6"/><text class="t tc" x="430" y="90">[5..8]</text><line class="arr" x1="280" y1="44" x2="172" y2="68"/><line class="arr" x1="320" y1="44" x2="428" y2="68"/><text class="ts" x="10" y="62">trySplit()</text><rect class="box3" x="30" y="130" width="110" height="30" rx="6"/><text class="t tc" x="85" y="150">[1,2]</text><rect class="box3" x="170" y="130" width="110" height="30" rx="6"/><text class="t tc" x="225" y="150">[3,4]</text><rect class="box3" x="330" y="130" width="110" height="30" rx="6"/><text class="t tc" x="385" y="150">[5,6]</text><rect class="box3" x="470" y="130" width="110" height="30" rx="6"/><text class="t tc" x="525" y="150">[7,8]</text><line class="arr" x1="150" y1="100" x2="88" y2="128"/><line class="arr" x1="190" y1="100" x2="222" y2="128"/><line class="arr" x1="410" y1="100" x2="388" y2="128"/><line class="arr" x1="450" y1="100" x2="522" y2="128"/><text class="ts tc" x="85" y="178">worker-1</text><text class="ts tc" x="225" y="178">main</text><text class="ts tc" x="385" y="178">worker-2</text><text class="ts tc" x="525" y="178">worker-3</text><text class="ts tc" x="300" y="212">частичные результаты объединяются (combine) в общий итог</text></svg>

*Рис.: fork/join в parallelStream — Spliterator рекурсивно делит источник, куски обрабатывают main и потоки common pool, затем результаты сливаются. Источник: своя схема*

## Фьючерсы, промисы, отложенные значения (futures, promises, delays, deferreds)

- По сути одно и то же (точный смысл зависит от языка): объект — **заместитель (placeholder) для результата, который ещё не готов**. Используются в параллельном программировании, сетевых операциях и т.д.
  - EN: *Future, Promise, Delay or Deferred largely refers to the same thing. The exact meaning depends on context (programming language etc.)*
  - EN: *They mean a mechanism where an object serves as a placeholder for a result yet to arrive. Are often used with concurrency, but also network operations etc.*
- В Java (и Scala) их различают:
  - EN: *Java (and Scala and some other languages) have a distinction between a future and a promise*
  - **Future** (Java 5) — ссылка **только для чтения** на ещё не вычисленное значение; его можно прочитать, когда оно готово (`executor.submit(callable)`).
    - EN: *A Future (Java 5) is a read-only reference to a yet-to-be-computed value. The values can be read once ready*
  - **CompletableFuture** (Java 8) — по сути **промис** (Promise) в Java: его можно **завершить вручную** и строить цепочки; сложный, но мощный.
    - EN: *A CompletableFuture (Java 8, largely Java for a Promise) is a more complex framework allowing different scenarios*

```java
// как обычный Future, завершаемый вручную (promise)
CompletableFuture<String> cf = new CompletableFuture<>();
Executors.newCachedThreadPool().submit(() -> { Thread.sleep(500); cf.complete("Hello"); return null; });
cf.get();   // "Hello"

// асинхронное выполнение
CompletableFuture<String> f = CompletableFuture.supplyAsync(() -> "Hello");   // Supplier, common pool

// callback по завершению
f.thenApply(s -> s + " World");            // возвращает новый CompletableFuture с результатом
// thenAccept(Consumer) / thenRun(Runnable) — не возвращают значение (CompletableFuture<Void>)

// chaining: результат передаётся в следующий async-вызов (как flatMap)
CompletableFuture.supplyAsync(() -> "Hello")
    .thenCompose(s -> CompletableFuture.supplyAsync(() -> s + " World"));

// combine двух независимых
CompletableFuture.supplyAsync(() -> "Hello")
    .thenCombine(CompletableFuture.supplyAsync(() -> " World"), (s1, s2) -> s1 + s2);
// thenAcceptBoth — то же без результата

// много параллельных
CompletableFuture<Void> all = CompletableFuture.allOf(f1, f2, f3);
all.get();   // ждёт всех (результаты брать из f1..f3, напр. join())
```
EN: *A CompletableFuture can be used as a normal future (it implements the future interface)*

EN: *A CompletableFuture can also be used to execute a method asynchronously, potentially in parallel (supplyAsync)*

EN: *It is also possible to define a function which is executed when the CompletableFuture finished (this is similar to an event). thenApply returns a value (a new CompleteableFuture), thenRun and thenAccept don't*

EN: *We can chain executions (thenCompose): the result is supplied to another supplyAsync. We can also combine executions (thenCombine). thenAcceptBoth does the same without returning a result*

EN: *For more than two executions in parallel, allOf is helpful (combinedFuture.get() waits for all)*

<svg class="bd" viewBox="0 0 600 235" width="600" role="img" aria-label="thenCombine объединяет два future, allOf ждёт все"><rect class="box" x="10" y="15" width="110" height="28" rx="6"/><text class="ts tc" x="65" y="34">f1: Hello</text><rect class="box" x="10" y="55" width="110" height="28" rx="6"/><text class="ts tc" x="65" y="74">f2: World</text><line class="arr" x1="120" y1="29" x2="198" y2="45"/><line class="arr" x1="120" y1="69" x2="198" y2="57"/><rect class="box2" x="200" y="35" width="150" height="30" rx="6"/><text class="t tc" x="275" y="55">thenCombine</text><line class="arr" x1="350" y1="50" x2="398" y2="50"/><rect class="box3" x="400" y="35" width="180" height="30" rx="6"/><text class="t tc" x="490" y="55">Hello World</text><line class="dash" x1="10" y1="110" x2="590" y2="110"/><rect class="box" x="10" y="130" width="90" height="26" rx="6"/><text class="ts tc" x="55" y="148">f1</text><rect class="box" x="10" y="162" width="90" height="26" rx="6"/><text class="ts tc" x="55" y="180">f2</text><rect class="box" x="10" y="194" width="90" height="26" rx="6"/><text class="ts tc" x="55" y="212">f3</text><line class="arr" x1="100" y1="143" x2="198" y2="170"/><line class="arr" x1="100" y1="175" x2="198" y2="175"/><line class="arr" x1="100" y1="207" x2="198" y2="180"/><rect class="box2" x="200" y="160" width="110" height="30" rx="6"/><text class="t tc" x="255" y="180">allOf</text><line class="arr" x1="310" y1="175" x2="358" y2="175"/><rect class="box3" x="360" y="160" width="220" height="30" rx="6"/><text class="ts tc" x="470" y="180">get(): ждёт всех, Void</text></svg>

*Рис.: thenCombine сливает результаты двух независимых задач в один; allOf лишь сигнализирует, что все готовы, сами значения берут из f1..f3. Источник: своя схема*

- **thenApply или thenCompose**: thenApply(fn: T→U) ⇒ `CF<U>`; если fn сама возвращает CF, получится `CF<CF<U>>`; thenCompose(fn: T→`CF<U>`) «сплющивает» результат в `CF<U>`.
  - EN: *thenApply maps the result with a plain function, while thenCompose takes a function that itself returns a CompletableFuture and flattens it, so no nested `CompletableFuture<CompletableFuture<U>>` appears* **[доп.]**
- **Обработка ошибок** (error handling):
  - EN: *There are various options for error handling*
  - `handle((result, ex) -> ...)` — получает результат **или** исключение и **может вернуть новый результат**;
    - EN: *The handle() method gets either a result or an Exception and can return a new result*
  - `whenComplete((result, ex) -> ...)` — получает то же самое, но **ничего не возвращает** (например, только печатает);
    - EN: *whenComplete() gets either a result or an Exception, but cannot return anything (it can e.g. print)*
  - `exceptionally(ex -> ...)` — выполняется **только при исключении**.
    - EN: *exceptionally() is only executed when an Exception happens*

## Проект Loom (Project Loom)

- Попытка переработать поддержку параллелизма в Java. Центральное понятие — **виртуальные потоки** (virtual threads): лёгкие потоки внутри JVM, хорошо подходят для приложений **с большим объёмом ввода-вывода** (IO-heavy), хуже — для задач с интенсивными вычислениями.
  - EN: *There are attempts to overhaul concurrency support in Java. The is called Project Loom. Central are virtual threads. These are lightweight threads within the Java VM, very suitable for IO-heavy applications, less so for compute intense problems*
- **Структурированный параллелизм** (structured concurrency) упрощает зависимости между потоками и обработку ошибок.
  - EN: *Structured concurrency eases thread dependencies and error handling*

<svg class="bd" viewBox="0 0 560 170" width="560" role="img" aria-label="Виртуальные потоки монтируются на немногие потоки-носители"><text class="t" x="10" y="40">виртуальные</text><text class="t" x="10" y="100">носители</text><text class="t" x="10" y="150">ОС</text><rect class="box" x="120" y="22" width="36" height="28" rx="6"/><text class="ts tc" x="138" y="41">V</text><rect class="box3" x="162" y="22" width="36" height="28" rx="6"/><text class="ts tc" x="180" y="41">V</text><line class="ln" x1="180" y1="50" x2="195" y2="80"/><rect class="box" x="204" y="22" width="36" height="28" rx="6"/><text class="ts tc" x="222" y="41">V</text><rect class="box" x="246" y="22" width="36" height="28" rx="6"/><text class="ts tc" x="264" y="41">V</text><rect class="box3" x="288" y="22" width="36" height="28" rx="6"/><text class="ts tc" x="306" y="41">V</text><line class="ln" x1="306" y1="50" x2="330" y2="80"/><rect class="box" x="330" y="22" width="36" height="28" rx="6"/><text class="ts tc" x="348" y="41">V</text><rect class="box" x="372" y="22" width="36" height="28" rx="6"/><text class="ts tc" x="390" y="41">V</text><rect class="box" x="414" y="22" width="36" height="28" rx="6"/><text class="ts tc" x="432" y="41">V</text><rect class="box3" x="456" y="22" width="36" height="28" rx="6"/><text class="ts tc" x="474" y="41">V</text><line class="ln" x1="474" y1="50" x2="465" y2="80"/><rect class="box" x="498" y="22" width="36" height="28" rx="6"/><text class="ts tc" x="516" y="41">V</text><rect class="box" x="140" y="80" width="110" height="30" rx="6"/><text class="ts tc" x="195" y="100">carrier 1</text><rect class="box" x="275" y="80" width="110" height="30" rx="6"/><text class="ts tc" x="330" y="100">carrier 2</text><rect class="box" x="410" y="80" width="110" height="30" rx="6"/><text class="ts tc" x="465" y="100">carrier 3</text><line class="ln" x1="195" y1="110" x2="195" y2="132"/><line class="ln" x1="330" y1="110" x2="330" y2="132"/><line class="ln" x1="465" y1="110" x2="465" y2="132"/><rect class="box2" x="140" y="132" width="380" height="28" rx="6"/><text class="ts tc" x="330" y="151">ядро ОС планирует только носители</text></svg>

*Рис.: много виртуальных потоков (V) делят несколько потоков ОС-носителей; зелёные сейчас выполняются, синие ждут ввода-вывода и носитель не занимают. Источник: своя схема*

## Итоги (summary)
- Параллелизм добавляет сложности; взаимные и активные блокировки — частые проблемы; хорошие практики сводят их к минимуму, а при необходимости их ищут инструментами.
  - EN: *Concurrency introduces additional complexity. Deadlocks and livelocks are common problems. There is good practice to minimize them, but if necessary, they need to be spotted using tools*
- Потоки данных (streams) делают написание параллельного кода очень простым.
  - EN: *Streams can make writing of parallel code very easy*
- CompletableFuture — ещё один способ параллельного программирования в Java: мощный, но сложный.
  - EN: *CompletableFutures are yet another way to do concurrency in Java. They are very powerful, but also complicated*
