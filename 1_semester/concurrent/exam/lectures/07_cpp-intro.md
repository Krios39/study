# Лекция 07: Введение в C++ (Introduction to C++)

Слайды: нет (живая демонстрация); код: code\cpp1, code\cpp2, code\cpp3

Конспект составлен **только по примерам кода** из демонстрации.

## Базовая программа (cpp1/hello.cpp)
```cpp
#include <iostream>   // ввод/вывод
#include <cstdlib>    // EXIT_SUCCESS / EXIT_FAILURE
using namespace std;  // иначе std::cout, std::string
int main() {
    string x = "...";
    cout << "Hello, world!" << x << endl;
    return EXIT_SUCCESS;
}
```
- Компилируется в **машинный код** (native code), в отличие от байт-кода Java для JVM; например, `g++ hello.cpp -o hello`.
  - EN: *C++ is compiled to native machine code, not to bytecode for a virtual machine as in Java* **[доп.]**
- `cout <<` — вывод, `cerr <<` — поток ошибок, `endl` — перевод строки и сброс буфера (flush).
  - EN: *cout is the standard output stream, cerr the standard error stream, and endl writes a newline and flushes the stream* **[доп.]**

<svg class="bd" viewBox="0 0 600 140" width="600" role="img" aria-label="Компиляция C++ и Java"><text class="tb" x="10" y="16">C++</text><rect class="box" x="10" y="22" width="110" height="36"/><text class="t tc" x="65" y="45">hello.cpp</text><line class="arr" x1="120" y1="40" x2="158" y2="40"/><rect class="box2" x="160" y="22" width="90" height="36"/><text class="t tc" x="205" y="45">g++</text><line class="arr" x1="250" y1="40" x2="288" y2="40"/><rect class="box3" x="290" y="22" width="170" height="36"/><text class="t tc" x="375" y="45">машинный код</text><line class="arr" x1="460" y1="40" x2="498" y2="40"/><rect class="box3" x="500" y="22" width="90" height="36"/><text class="t tc" x="545" y="45">CPU</text><text class="tb" x="10" y="86">Java</text><rect class="box" x="10" y="92" width="110" height="36"/><text class="t tc" x="65" y="115">Hello.java</text><line class="arr" x1="120" y1="110" x2="158" y2="110"/><rect class="box2" x="160" y="92" width="90" height="36"/><text class="t tc" x="205" y="115">javac</text><line class="arr" x1="250" y1="110" x2="288" y2="110"/><rect class="box" x="290" y="92" width="170" height="36"/><text class="t tc" x="375" y="115">байт-код .class</text><line class="arr" x1="460" y1="110" x2="498" y2="110"/><rect class="box2" x="500" y="92" width="90" height="36"/><text class="t tc" x="545" y="115">JVM → CPU</text></svg>

*Рис.: g++ сразу выдаёт машинный код для процессора, а Java сначала компилируется в байт-код, который исполняет JVM. Источник: своя схема*

## Заголовочный и исходный файлы (header и source, cpp1/functions.h, functions.cpp)
- `.h` — **объявление** (declaration): `long minimum(long a, long b);`
  - EN: *A header file (.h) contains declarations: the function signature without the body* **[доп.]**
- `.cpp` — **определение**, тело функции (definition). `#include "functions.h"` — свои заголовки подключаются в кавычках, системные — в `<>`.
  - EN: *The source file (.cpp) contains the definition (the body). Own headers are included with quotes, system headers with angle brackets* **[доп.]**
- Функция должна быть **объявлена до использования**.
  - EN: *A function must be declared before it is used* **[доп.]**
- В params.cpp `minimum` определена прямо в файле и внутри делает `a = 6;` — параметры передаются **по значению** (pass by value), и изменение копии не влияет на вызывающий код.
  - EN: *Parameters are passed by value: the function works on a copy, so changing it does not affect the caller* **[доп.]**

<svg class="bd" viewBox="0 0 560 200" width="560" role="img" aria-label="Заголовочный и исходные файлы"><rect class="box2" x="200" y="10" width="160" height="44"/><text class="t tc" x="280" y="30">functions.h</text><text class="ts tc" x="280" y="46">объявление</text><line class="arr dash" x1="250" y1="54" x2="140" y2="88"/><line class="arr dash" x1="310" y1="54" x2="420" y2="88"/><text class="ts" x="110" y="68">#include</text><text class="ts" x="380" y="68">#include</text><rect class="box" x="40" y="90" width="170" height="44"/><text class="t tc" x="125" y="110">functions.cpp</text><text class="ts tc" x="125" y="126">определение (тело)</text><rect class="box" x="350" y="90" width="170" height="44"/><text class="t tc" x="435" y="110">main.cpp</text><text class="ts tc" x="435" y="126">вызов minimum()</text><line class="arr" x1="125" y1="134" x2="238" y2="152"/><line class="arr" x1="435" y1="134" x2="322" y2="152"/><rect class="box3" x="200" y="154" width="160" height="40"/><text class="t tc" x="280" y="179">программа</text><text class="ts" x="370" y="182">компоновка (link)</text></svg>

*Рис.: заголовок с объявлением подключают и файл с определением, и файл с вызовом; после компиляции их собирает компоновщик. Источник: своя схема*

## Аргументы командной строки (command-line arguments) (cpp1/params.cpp)
```cpp
int main(int argc, char *argv[]) {
    if (argc != 4) { cerr << "Error: ..." << endl; return EXIT_FAILURE; }
    long a = atol(argv[1]);                        // текст → число
    if (strcmp(argv[3], "minimum") == 0) ...       // сравнение C-строк (<cstring>)
}
```
- `argv[0]` — имя программы ⇒ 3 пользовательских аргумента дают `argc == 4`.
  - EN: *argc is the number of arguments and argv[0] is the program name, so three user arguments give argc == 4* **[доп.]**

<svg class="bd" viewBox="0 0 600 120" width="600" role="img" aria-label="Массив argv"><text class="ts" x="10" y="16">./params 5 3 minimum  ⇒  argc = 4</text><rect class="box" x="10" y="24" width="80" height="30"/><text class="t tc" x="50" y="44">argv[0]</text><rect class="box" x="100" y="24" width="80" height="30"/><text class="t tc" x="140" y="44">argv[1]</text><rect class="box" x="190" y="24" width="80" height="30"/><text class="t tc" x="230" y="44">argv[2]</text><rect class="box" x="280" y="24" width="80" height="30"/><text class="t tc" x="320" y="44">argv[3]</text><line class="arr" x1="50" y1="54" x2="50" y2="78"/><line class="arr" x1="140" y1="54" x2="140" y2="78"/><line class="arr" x1="230" y1="54" x2="230" y2="78"/><line class="arr" x1="320" y1="54" x2="320" y2="78"/><rect class="box2" x="10" y="80" width="80" height="30"/><text class="t tc" x="50" y="100">./params</text><rect class="box2" x="100" y="80" width="80" height="30"/><text class="t tc" x="140" y="100">"5"</text><rect class="box2" x="190" y="80" width="80" height="30"/><text class="t tc" x="230" y="100">"3"</text><rect class="box2" x="280" y="80" width="80" height="30"/><text class="t tc" x="320" y="100">minimum</text><text class="ts" x="380" y="44">argv[0] — имя программы</text><text class="ts" x="380" y="70">atol(argv[1]) — число 5</text><text class="ts" x="380" y="96">strcmp(argv[3], ...) == 0</text></svg>

*Рис.: argv — массив C-строк, нулевой элемент которого — имя программы; числа приходят текстом и переводятся через atol. Источник: своя схема*

## Классы, указатели, new/delete (cpp2/demo4.cpp)
```cpp
class Rectangle {
  private: int x; int privatemethod() { return x; }
  public:  int width, height;
           int surface() { return width * height; }
};                                   // ; после класса обязательна
Rectangle rect1;                     // объект на стеке (без new)
rect1.width = 5;
Rectangle* rect3 = new Rectangle();  // объект в heap, указатель
rect3->width = 3;                    // -> для доступа через указатель
int* p = &rect1.width;  *p;          // & — адрес, * — разыменование
delete rect3;                        // ручное освобождение памяти (нет GC)
rect3 = new Rectangle();             // снова new...
int* p2 = new int;                   // ...и не освобождено ⇒ memory leak
```
EN: *& takes the address of a variable, * dereferences a pointer, and -> accesses a member through a pointer* **[доп.]**

EN: *Memory allocated with new must be freed with delete; there is no garbage collector, so memory that is never deleted is a memory leak* **[доп.]**

- **Модификаторы доступа** (access specifiers) записываются секциями `private:` / `public:`.
  - EN: *Access specifiers are written as sections: private: and public:* **[доп.]**
- Объекты могут жить **на стеке** (stack; уничтожаются автоматически) или **в куче** (heap) через `new` (тогда нужен `delete`).
  - EN: *Objects can live on the stack, where they are destroyed automatically at the end of the scope, or on the heap via new, where they need delete* **[доп.]**

<svg class="bd" viewBox="0 0 620 230" width="620" role="img" aria-label="Стек и куча в demo4.cpp"><text class="tb" x="10" y="16">Стек (stack)</text><text class="tb" x="360" y="16">Куча (heap)</text><rect class="box" x="10" y="30" width="200" height="50"/><text class="t" x="20" y="50">rect1 (Rectangle)</text><text class="ts" x="20" y="70">width = 5 | height</text><rect class="box" x="10" y="105" width="200" height="30"/><text class="t" x="20" y="125">p (int*)</text><line class="arr" x1="60" y1="105" x2="60" y2="83"/><rect class="box" x="10" y="150" width="200" height="30"/><text class="t" x="20" y="170">rect3 (Rectangle*)</text><rect class="box" x="10" y="190" width="200" height="30"/><text class="t" x="20" y="210">p2 (int*)</text><rect class="dash" x="360" y="40" width="230" height="36"/><text class="ts" x="370" y="63">Rectangle #1 — delete, свободно</text><line class="arr dash" x1="210" y1="158" x2="358" y2="72"/><rect class="box3" x="360" y="130" width="230" height="36"/><text class="t" x="370" y="153">Rectangle #2 (new)</text><line class="arr" x1="210" y1="165" x2="358" y2="150"/><rect class="hl" x="360" y="185" width="230" height="36"/><text class="tr" x="370" y="208">int: нет delete ⇒ leak</text><line class="arr" x1="210" y1="205" x2="358" y2="203"/></svg>

*Рис.: rect1 целиком лежит на стеке, а rect3 и p2 — лишь указатели на объекты в куче; первый Rectangle освобождён delete, int так и не освобождён — утечка памяти. Источник: своя схема*

## Указатели и ссылки (pointers vs references) (cpp3/functions.cpp)
```cpp
void change(int* y) { *y = 6; }      // через указатель
void swap(int &x, int &y) { int t = x; x = y; y = t; }   // по ссылке
int* x = new int; *x = 5; change(x); // *x == 6
int a = 6, b = 7; swap(a, b);        // печатает "76"
```
- Передача **по значению** (копия), **по указателю** (`int*`, для доступа нужен `*`), **по ссылке** (`int&`, синтаксис как у обычной переменной, изменяет оригинал).
  - EN: *Pass by value copies the argument; pass by pointer passes an address that must be dereferenced; pass by reference makes the parameter an alias of the original, used like a normal variable* **[доп.]**

<svg class="bd" viewBox="0 0 620 150" width="620" role="img" aria-label="Передача по значению, указателю и ссылке"><text class="tb" x="10" y="16">по значению</text><text class="ts" x="10" y="36">main</text><rect class="box" x="10" y="42" width="80" height="36"/><text class="t tc" x="50" y="65">a = 5</text><text class="ts" x="110" y="36">minimum</text><rect class="box2" x="110" y="42" width="80" height="36"/><text class="t tc" x="150" y="65">a = 6</text><line class="arr" x1="90" y1="60" x2="108" y2="60"/><text class="ts" x="10" y="100">копия при вызове</text><text class="ts" x="10" y="120">оригинал не меняется</text><text class="tb" x="220" y="16">по указателю (int*)</text><text class="ts" x="220" y="36">int в heap</text><rect class="box" x="220" y="42" width="80" height="36"/><text class="t tc" x="260" y="65">6</text><text class="ts" x="320" y="36">y в change</text><rect class="box2" x="320" y="42" width="80" height="36"/><text class="t tc" x="360" y="65">адрес</text><line class="arr" x1="320" y1="60" x2="302" y2="60"/><text class="ts" x="220" y="100">*y = 6 пишет</text><text class="ts" x="220" y="120">по адресу оригинала</text><text class="tb" x="430" y="16">по ссылке (int&amp;)</text><text class="ts" x="430" y="36">a (main) = x (swap)</text><rect class="box3" x="430" y="42" width="170" height="36"/><text class="t tc" x="515" y="65">7</text><text class="ts" x="430" y="100">одна ячейка, два имени</text><text class="ts" x="430" y="120">x = ... меняет a</text></svg>

*Рис.: по значению функция получает копию, по указателю — адрес ячейки (нужно разыменование), по ссылке — второе имя той же ячейки. Источник: своя схема*

## Шаблоны (templates) (cpp3/demo1.cpp, demo3.cpp)
```cpp
template <typename T>
T getMin(T a, T b) { return (a < b) ? a : b; }
getMin(5, 3);                         // T = int, выводится компилятором
getMin(string("a"), string("b"));     // T = string

template <class T>
class Line {
public:
    T p1, p2;
    Line() = default;
    Line(T np1, T np2) : p1(np1), p2(np2) {}   // member initializer list
    float length() { return p1.distanceFrom(p2); }   // T обязан иметь distanceFrom
};
```
- **Шаблоны** — обобщённый код (generic), который компилятор конкретизирует (инстанцирует) на этапе компиляции для конкретного типа; требования к T проверяются при инстанцировании («утиная типизация», duck typing, во время компиляции).
  - EN: *Templates are generic code that the compiler instantiates at compile time for each concrete type; the requirements on T are checked at instantiation* **[доп.]**

<svg class="bd" viewBox="0 0 560 150" width="560" role="img" aria-label="Инстанцирование шаблона"><rect class="box2" x="10" y="48" width="180" height="44"/><text class="t tc" x="100" y="66">template&lt;typename T&gt;</text><text class="ts tc" x="100" y="84">T getMin(T a, T b)</text><line class="arr" x1="190" y1="62" x2="298" y2="32"/><line class="arr" x1="190" y1="78" x2="298" y2="108"/><text class="ts" x="215" y="36">T = int</text><text class="ts" x="215" y="118">T = string</text><rect class="box3" x="300" y="10" width="240" height="40"/><text class="t tc" x="420" y="35">getMin(int, int)</text><rect class="box3" x="300" y="90" width="240" height="40"/><text class="t tc" x="420" y="115">getMin(string, string)</text><text class="ts" x="10" y="146">отдельная версия для каждого T, создаётся при компиляции</text></svg>

*Рис.: из одного шаблона компилятор порождает отдельные функции для каждого использованного типа T (во время компиляции, а не выполнения). Источник: своя схема*

## Контейнеры STL (cpp3/demo2.cpp, demo4.cpp)
```cpp
vector<string> v; v.push_back(la); string s = v[0];
stack<int> st; st.push(7); int top = st.top();
vector<float> c; c.push_back(1.7);
for (float k : c) cout << k;                 // range-based for (C++11)
auto it = c.begin();                          // auto — вывод типа
while (it != c.end()) { float k = *it; it++; }   // итераторы
```
EN: *The STL provides containers such as vector and stack; they can be traversed with a range-based for loop or with iterators from begin() to end()* **[доп.]**

<svg class="bd" viewBox="0 0 520 130" width="520" role="img" aria-label="Итераторы begin и end"><text class="ts tc" x="95" y="16">begin()</text><line class="arr" x1="95" y1="22" x2="95" y2="38"/><text class="ts tc" x="305" y="16">end()</text><line class="arr" x1="305" y1="22" x2="305" y2="38"/><rect class="box" x="60" y="40" width="70" height="36"/><text class="t tc" x="95" y="63">1.7</text><rect class="box" x="130" y="40" width="70" height="36"/><text class="t tc" x="165" y="63">2.5</text><rect class="box" x="200" y="40" width="70" height="36"/><text class="t tc" x="235" y="63">3.1</text><rect class="dash" x="270" y="40" width="70" height="36"/><text class="ts tc" x="305" y="63">—</text><path class="arr" d="M95 80 Q130 104 165 80"/><path class="arr" d="M165 80 Q200 104 235 80"/><text class="ts tc" x="130" y="120">it++</text><text class="ts tc" x="200" y="120">it++</text><text class="ts" x="360" y="55">*it — текущий элемент</text><text class="ts" x="360" y="75">end() — за последним</text></svg>

*Рис.: итератор идёт от begin() шагами it++, а end() указывает на позицию после последнего элемента, поэтому цикл while (it != c.end()). Источник: своя схема*

## Отличия от Java (по примерам)
- Нет JVM, нет **сборщика мусора** (garbage collector) — `new`/`delete` вручную; есть указатели (в Java их нет).
  - EN: *C++ has no JVM and no garbage collector: memory is managed manually with new and delete, and there are pointers* **[доп.]**
- Объекты могут быть значениями на стеке; в Java объекты всегда лежат в куче, и к ним обращаются через ссылки.
  - EN: *In C++ objects can be values on the stack, while in Java objects are always on the heap and accessed through references* **[доп.]**
- Разделение на заголовочные и исходные файлы; **шаблоны** (templates) вместо **обобщений** (generics).
  - EN: *C++ separates headers and source files and uses templates instead of generics* **[доп.]**
