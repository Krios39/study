# Карточки — Лекция 03: Introduction to Java

<details>
<summary><b>Q:</b> Explain the role of the Java virtual machine and bytecode. What does "write once, run everywhere" mean?</summary>

Java-программа не компилируется сразу в машинный код конкретного процессора:
- **JDK** (development kit) содержит компилятор `javac`, который переводит исходный код в **bytecode** (файл .class);
- **JVM** (virtual machine) исполняет этот bytecode на любой платформе (Windows, Linux, macOS).
- Зачем: один и тот же .class запускается везде **без перекомпиляции** — "write once, run everywhere".
- Это было одно из главных новшеств Java вместе с ООП "с нуля" и встроенной безопасностью (нет указателей).

**EN:** Java had a number of innovative features when it was designed, the first being the virtual machine: "write once, run everywhere". The JDK compiler `javac` translates source code into bytecode, and the JVM executes the bytecode on any platform, so the same compiled program runs on different systems without recompilation. Other innovations were object-oriented design from scratch and security features built in (no pointers etc.).

</details>

<details>
<summary><b>Q:</b> In which respects is Java a conservative language, and what support does it offer for parallel programming?</summary>

Java во многом **консервативна**:
- синтаксис в стиле C;
- **императивна** внутри объектов (команды выполняются по шагам, состояние меняется);
- в основном **последовательная** (sequential) — параллелизм не встроен в саму модель языка, а добавляется средствами библиотеки;
- функциональные возможности появились только в новых версиях.

При этом поддержка параллельного программирования есть **с самого начала** (потоки), и её расширяли в следующих версиях (например, **fork/join**). Поэтому Java — удобный язык для изучения потоков и синхронизации в следующих лекциях.

**EN:** Java is/was a conservative language in some respects: the syntax is C-style, it is imperative inside the objects, and it is largely sequential; newer versions have extended functional capabilities. Support for parallel programming exists, and the support was extended with later versions, e.g. fork/join.

</details>

<details>
<summary><b>Q:</b> Where are objects stored in Java, and what do variables of a class type hold? What are the consequences for concurrency?</summary>

Все объекты создаются через `new` и лежат в **куче (heap)**, а переменная хранит только **ссылку (reference)** на объект.
- Две переменные могут ссылаться на **один и тот же** объект: после `car3 = car1` изменение через car3 видно через car1 (aliasing).
- Переменная может быть `null` — вызов метода по ней даёт **NullPointerException**.
- Последствие для многопоточности: **любой поток, у которого есть ссылка, может обратиться к объекту** — объекты в heap фактически общие (shared), поэтому одновременный доступ к ним нужно контролировать.

**EN:** Objects are all in the heap (remember we have pointers to objects), and variables hold references to them. Two variables can refer to the same object, so a change through one is visible through the other, and a null reference causes a NullPointerException. As long as it has a reference, a thread can access any object, so objects are naturally shared between threads.

</details>

<details>
<summary><b>Q:</b> Explain encapsulation. Why are fields made private and accessed through methods?</summary>

**Encapsulation** — состояние объекта (поля) скрыто: поля `private`, а читать и менять их можно только через публичные методы (**getters/setters** и другие методы).
- Зачем: класс сам **контролирует все изменения** своего состояния и может проверять значения.
- Пример из лекции: `Car.accelarate` меняет `speed` только через метод, который проверяет допустимость нового значения.
- Следствие: снаружи нельзя испортить объект прямым присваиванием полю, вся логика изменения в одном месте.

**EN:** Encapsulation: fields are private and accessed only through public getter and setter methods, so the class controls changes to its state. For example, the speed of a Car is changed only through its `accelarate` method, which can check the new value.

</details>

<details>
<summary><b>Q:</b> Explain inheritance, polymorphism and interfaces in Java.</summary>

- **Inheritance**: `class Car extends Vehicle` — подкласс получает поля и методы суперкласса (пустой `Pushbike extends Vehicle` наследует всё).
- **Polymorphism**: подкласс может **переопределить (override)** метод; при вызове через ссылку суперкласса работает версия **фактического объекта**: `Vehicle x = new Car(); x.isPowered()` вызовет версию Car.
- **Interface**: только **объявляет** методы без реализации (`boolean isPowered();`), а класс даёт их тело через `implements`.
- Зачем: код может работать с общим типом (Vehicle, интерфейс), не зная конкретного класса.

**EN:** A subclass extends a superclass and inherits its attributes and methods. Polymorphism: a subclass can override a method of its superclass, and a call through a superclass reference runs the version of the actual object's class. An interface only declares methods; a class provides their implementation with `implements`.

</details>
