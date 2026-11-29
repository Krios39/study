# Карточки — Лекция 03: Introduction to Java

<details>
<summary><b>Q:</b> Какие инновационные черты были у Java при создании? / *Which innovative features did Java have when it was designed?*</summary>

- Virtual machine — "write once, run everywhere".
- Объектно-ориентированный дизайн с нуля.
- Встроенная безопасность (нет указателей и т.д.).

**EN:** Java had a number of innovative features when it was designed: a virtual machine ("write once, run everywhere"), object-oriented design from scratch, and security features built in (no pointers etc.).

</details>

<details>
<summary><b>Q:</b> В чём Java консервативна? / *In which respects is Java conservative?*</summary>

C-style синтаксис, императивна внутри объектов, в основном последовательная; функциональные возможности добавлены в новых версиях.

**EN:** Java is/was a conservative language in some respects: the syntax is C-style, it is imperative inside the objects and largely sequential, and newer versions have extended functional capabilities.

</details>

<details>
<summary><b>Q:</b> Есть ли в Java поддержка параллельного программирования и как она развивалась? / *Does Java support parallel programming, and how did the support develop?*</summary>

Есть с самого начала (Thread), расширялась в новых версиях: напр. ExecutorService (Java 5), **fork/join в Java 7**, streams/CompletableFuture (Java 8).

**EN:** Support for parallel programming exists, Java had concurrency support from start, and the support was extended with later versions, e.g. fork/join in Java 7 and CompletableFuture in Java 8.

</details>

<details>
<summary><b>Q:</b> JVM vs JDK? / *JVM vs JDK?*</summary>

JDK — набор разработчика (компилятор `javac` и т.д.), компилирует исходники в bytecode. JVM — виртуальная машина, исполняющая bytecode (на любой платформе).

**EN:** The JDK is the development kit with the compiler `javac`, which translates source code into bytecode; the JVM is the virtual machine which executes that bytecode on any platform ("write once, run everywhere"). **[доп.]**

</details>

<details>
<summary><b>Q:</b> Что напечатает: `char ch='c'; int a=0; System.out.println("Result is "+(ch+a));` / *What does this print?*</summary>

`Result is 99` — в скобках char + int даёт числовое сложение (код 'c' = 99), затем конкатенация со строкой.

**EN:** It prints `Result is 99`: inside the parentheses char + int is a numeric addition ('c' has code 99), and only then the result is concatenated with the string. **[доп.]**

</details>

<details>
<summary><b>Q:</b> `Car car3 = null; if (a > 0) car3 = car1; car3.accelarate(6);` — что может пойти не так? / *What can go wrong here?*</summary>

Если `a <= 0`, car3 остаётся null ⇒ **NullPointerException**. Если a > 0, car3 и car1 — ссылки на **один и тот же** объект: изменение через car3 видно через car1.

**EN:** If `a <= 0`, car3 stays null and the call throws a NullPointerException. If `a > 0`, car3 and car1 are references to the same object, so a change through car3 is visible through car1. **[доп.]**

</details>

<details>
<summary><b>Q:</b> `Vehicle x = new Car(); x.isPowered();` — чья версия метода вызовется? / *Whose version of the method is called?*</summary>

Версия **Car** (override, dynamic dispatch) — polymorphism: тип ссылки Vehicle, фактический объект Car ⇒ вернёт true.

**EN:** The Car version is called: Car overrides `isPowered()`, and by polymorphism the actual object's class decides, not the reference type Vehicle, so it returns true. **[доп.]**

</details>

<details>
<summary><b>Q:</b> Чем interface отличается от class (по примеру VehicleInterface)? / *How does an interface differ from a class (VehicleInterface example)?*</summary>

Interface только объявляет методы (`boolean isPowered();`), без реализации и состояния; класс подключает его через `implements` (можно несколько), а наследует класс через `extends` (только один).

**EN:** An interface only declares methods such as `boolean isPowered();`, without implementation or state; a class implements it with `implements` (several are allowed), while it extends only one class with `extends`. **[доп.]**

</details>

<details>
<summary><b>Q:</b> Зачем делать поля private и давать getters/setters? / *Why make fields private and provide getters/setters?*</summary>

Encapsulation: доступ к состоянию только через методы, класс контролирует изменения (напр. Car.accelarate проверяет значение < 200).

**EN:** Encapsulation: the state is accessed only through methods, so the class controls every change, e.g. `Car.accelarate` checks that the value stays below 200. **[доп.]**

</details>

<details>
<summary><b>Q:</b> Где в Java хранятся объекты и что хранят переменные типа класса? / *Where are objects stored in Java, and what do class-type variables hold?*</summary>

Объекты — в heap (создаются через `new`), переменные хранят **ссылки** на них. Это важно для многопоточности: любой поток со ссылкой может обратиться к объекту.

**EN:** Objects are all in the heap (remember we have pointers to objects), and variables hold references to them. As long as it has a reference, a thread can access any object, which is why this matters for concurrency.

</details>
