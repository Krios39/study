# Лекция 03: Введение в Java (Introduction to Java)

Слайды: session3.pdf; код: code\session3lecturecode\javaintro\src\ (Car, Vehicle, Pushbike, VehicleInterface, MyFirstClass, Exerxise2)

Лекция в основном состоит из живой демонстрации (live demo); слайдов 4.

## Слайды

- Java — популярный многоцелевой язык: коммерция, наука, обучение; настольные приложения (desktop), серверы, встраиваемые системы (embedded), (исторически) апплеты (applets).
  - EN: *Java is a (still) popular multi-purpose language. It is used in commercial applications, in research, and teaching.*
- Новшества при создании: **виртуальная машина** (virtual machine, "write once, run everywhere"), **объектно-ориентированный дизайн с нуля** (object-oriented design from scratch), встроенные **средства безопасности** (security features: нет указателей и т.д.).
  - EN: *Java had a number of innovative features when it was designed, including: Virtual machine ("write once, run everywhere"), Object-oriented design from scratch, Security features built in (no pointers etc.)*
- Консервативен: синтаксис в стиле C, императивный внутри объектов, в основном последовательный; новые версии расширили **функциональные** возможности.
  - EN: *Java is/was a conservative language in some respects: Syntax is C-style, Imperative inside the objects, Largely sequential. Newer versions have extended functional capabilities.*
- Поддержка параллельного программирования есть с самого начала и расширялась (например, **fork/join в Java 7**).
  - EN: *Support for parallel programming exists. Support was extended with later versions (e. g. fork/join in Java 7).*
- Темы демонстрации: JVM и JDK; переменные, типы, операторы, управляющие конструкции; классы и объекты; методы, конструкторы, атрибуты; типы, приведение типов (casting), полиморфизм (polymorphism); полезные классы стандартной библиотеки.
  - EN: *The virtual machine and the JDK. Imperative programming in Java. Classes and objects. Methods, constructors, and attributes. Types, casting, polymorphism.*

## По коду

- **JVM/JDK**: `javac` компилирует в байт-код (bytecode), `java` запускает его на JVM.
  - EN: *The JDK compiler `javac` translates source code into bytecode, and the JVM executes the bytecode on any platform.* **[доп.]**

<svg class="bd" viewBox="0 0 640 210" width="640" role="img" aria-label="javac компилирует в байт-код, JVM исполняет его на любой ОС"><text class="ts tc" x="525" y="18">java Hello — запуск на JVM</text><rect class="box" x="10" y="80" width="120" height="48" rx="6"/><text class="tb tc" x="70" y="101">Hello.java</text><text class="ts tc" x="70" y="119">исходный код</text><line class="arr" x1="130" y1="104" x2="198" y2="104"/><text class="tb tc" x="164" y="96">javac</text><rect class="box2" x="200" y="80" width="130" height="48" rx="6"/><text class="tb tc" x="265" y="101">Hello.class</text><text class="ts tc" x="265" y="119">байт-код</text><line class="arr" x1="330" y1="104" x2="418" y2="50"/><line class="arr" x1="330" y1="104" x2="418" y2="104"/><line class="arr" x1="330" y1="104" x2="418" y2="158"/><rect class="box3" x="420" y="30" width="210" height="40" rx="6"/><text class="tb tc" x="525" y="55">JVM · Windows</text><rect class="box3" x="420" y="84" width="210" height="40" rx="6"/><text class="tb tc" x="525" y="109">JVM · Linux</text><rect class="box3" x="420" y="138" width="210" height="40" rx="6"/><text class="tb tc" x="525" y="163">JVM · macOS</text><text class="ts tc" x="320" y="200">один и тот же .class — без перекомпиляции</text></svg>

*Рис.: исходник компилируется один раз в байт-код, а запускается на JVM любой платформы ("write once, run everywhere"). Источник: своя схема*
- Точка входа: `public static void main(String[] args)`.
- Примитивные типы: `int, float, double, boolean, char`; `char` неявно приводится к `int` (`int a2 = 'd';`). `String` — объект; в `"Result is " + (ch + a)` сначала выполняется числовое сложение в скобках.
- Массивы: `int[] f = new int[5];` (заполнены нулями), `int[] arr = {1,2,3};`, `arr.length`. Циклы: `for (int i...)`, расширенный for (enhanced for) `for (int x : arr)`, `while`.

<svg class="bd" viewBox="0 0 460 90" width="460" role="img" aria-label="массив f из пяти нулей в куче"><rect class="box" x="10" y="25" width="44" height="34" rx="4"/><text class="tb tc" x="32" y="47">f</text><line class="arr" x1="54" y1="42" x2="108" y2="42"/><rect class="box3" x="110" y="25" width="50" height="34"/><text class="t tc" x="135" y="47">0</text><text class="ts tc" x="135" y="76">0</text><rect class="box3" x="160" y="25" width="50" height="34"/><text class="t tc" x="185" y="47">0</text><text class="ts tc" x="185" y="76">1</text><rect class="box3" x="210" y="25" width="50" height="34"/><text class="t tc" x="235" y="47">0</text><text class="ts tc" x="235" y="76">2</text><rect class="box3" x="260" y="25" width="50" height="34"/><text class="t tc" x="285" y="47">0</text><text class="ts tc" x="285" y="76">3</text><rect class="box3" x="310" y="25" width="50" height="34"/><text class="t tc" x="335" y="47">0</text><text class="ts tc" x="335" y="76">4</text><text class="ts" x="370" y="47">f.length = 5</text><text class="ts" x="370" y="76">индексы</text></svg>

*Рис.: `int[] f = new int[5]` — переменная f хранит ссылку на массив из 5 нулей, индексы от 0 до length−1. Источник: своя схема*
- Коллекции: `List<String> list = new ArrayList<>(); list.add(...)` (сырой `List` без обобщений (generics) компилируется, но с предупреждением).
- Классы: `private` поля + публичные геттеры и сеттеры (getters/setters) — инкапсуляция (encapsulation), `this.field`.
  - EN: *Encapsulation: fields are private and accessed only through public getter and setter methods, so the class controls changes to its state.* **[доп.]**
- **Наследование** (inheritance): `class Car extends Vehicle`, `class Pushbike extends Vehicle` (пустой — всё наследует). Car **переопределяет** `isPowered()` (override) — это полиморфизм (polymorphism): `Vehicle x = new Car(); x.isPowered()` вызовет версию Car.
  - EN: *Polymorphism: a subclass can override a method of its superclass, and a call through a superclass reference runs the version of the actual object's class.* **[доп.]**

<svg class="bd" viewBox="0 0 620 310" width="620" role="img" aria-label="иерархия Vehicle, Car, Pushbike и полиморфный вызов"><rect class="box" x="220" y="10" width="200" height="82" rx="6"/><text class="tb tc" x="320" y="30">Vehicle</text><line class="ln" x1="220" y1="38" x2="420" y2="38"/><text class="ts" x="230" y="57">- isPowered = false</text><text class="ts" x="230" y="77">+ isPowered(), setPowered()</text><rect class="box3" x="60" y="150" width="220" height="96" rx="6"/><text class="tb tc" x="170" y="170">Car</text><line class="ln" x1="60" y1="178" x2="280" y2="178"/><text class="ts" x="70" y="196">- speed, numberOfSeats</text><text class="ts" x="70" y="214">+ accelarate(), getSpeed()</text><text class="tr" x="70" y="235">+ isPowered() override</text><rect class="box3" x="360" y="150" width="200" height="60" rx="6"/><text class="tb tc" x="460" y="172">Pushbike</text><text class="ts tc" x="460" y="196">пусто — всё наследует</text><line class="arr" x1="170" y1="150" x2="280" y2="94"/><line class="arr" x1="460" y1="150" x2="360" y2="94"/><text class="ts" x="150" y="118">extends</text><text class="ts" x="420" y="118">extends</text><rect class="hl" x="60" y="262" width="500" height="40" rx="6"/><text class="t tc" x="310" y="287">Vehicle x = new Car();  x.isPowered()  → версия Car: true</text></svg>

*Рис.: Car и Pushbike наследуют Vehicle; Car переопределяет isPowered(), поэтому вызов через ссылку типа Vehicle идёт в версию Car. Источник: своя схема по коду лекции*
- **Интерфейс** (interface): `interface VehicleInterface { boolean isPowered(); }` — только объявление; класс реализует его через `implements`.
  - EN: *An interface only declares methods; a class provides their implementation with `implements`.* **[доп.]**

<svg class="bd" viewBox="0 0 520 175" width="520" role="img" aria-label="интерфейс и класс, который его реализует"><rect class="box2" x="150" y="10" width="220" height="70" rx="6"/><text class="ts tc" x="260" y="28">«interface»</text><text class="tb tc" x="260" y="46">VehicleInterface</text><text class="ts tc" x="260" y="66">boolean isPowered();</text><rect class="box" x="150" y="112" width="220" height="50" rx="6"/><text class="tb tc" x="260" y="132">class SomeVehicle</text><text class="ts tc" x="260" y="152">isPowered() { return true; }</text><line class="arr" x1="260" y1="112" x2="260" y2="82" style="stroke-dasharray:5 4"/><text class="ts" x="270" y="101">implements</text></svg>

*Рис.: интерфейс только объявляет метод, тело даёт класс через implements (SomeVehicle — условный пример, в коде лекции такого класса нет). Источник: своя схема*
- Ссылки: `Car car3 = null; if (a>0) car3 = car1;` — car3 и car1 указывают на **один объект**; если бы условие было ложно — `car3.accelarate(6)` ⇒ **NullPointerException**. Объекты лежат в куче (heap), переменные хранят ссылки (важно для лекции 04).
  - EN: *Objects are all in the heap (remember we have pointers to objects). As long as it has a reference, a thread can access any object.*

<svg class="bd" viewBox="0 0 560 210" width="560" role="img" aria-label="переменные car1, car2, car3 и объекты Car в куче"><text class="ts tc" x="90" y="20">переменные (ссылки)</text><text class="ts tc" x="440" y="20">куча (heap)</text><line class="dash" x1="250" y1="8" x2="250" y2="200"/><rect class="box" x="30" y="34" width="120" height="34" rx="4"/><text class="tb tc" x="90" y="56">car1</text><rect class="box" x="30" y="90" width="120" height="34" rx="4"/><text class="tb tc" x="90" y="112">car3</text><text class="ts tc" x="90" y="140">было null</text><rect class="box" x="30" y="150" width="120" height="34" rx="4"/><text class="tb tc" x="90" y="172">car2</text><rect class="box3" x="340" y="40" width="200" height="54" rx="6"/><text class="tb tc" x="440" y="62">Car #1</text><text class="ts tc" x="440" y="82">speed = 6 + 4 = 10</text><rect class="box3" x="340" y="130" width="200" height="54" rx="6"/><text class="tb tc" x="440" y="152">Car #2</text><text class="ts tc" x="440" y="172">speed = 0</text><line class="arr" x1="150" y1="51" x2="338" y2="60"/><line class="arr-r" x1="150" y1="107" x2="338" y2="80"/><line class="arr" x1="150" y1="167" x2="338" y2="157"/></svg>

*Рис.: после car3 = car1 обе переменные ссылаются на один объект в куче, поэтому оба accelarate меняют его speed; car2 — отдельный объект. Источник: своя схема по коду лекции*
- `car1` и `car2` — разные объекты с собственным состоянием (`speed`). В MyFirstClass `a` = 7 после while, car3 = car1, потом `accelarate(6)` и `accelarate(4)` на одном объекте ⇒ печатается `10  0`.
- Статические методы библиотеки: `Math.abs(-6)`.
