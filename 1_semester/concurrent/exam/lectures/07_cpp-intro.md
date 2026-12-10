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

## Заголовочный и исходный файлы (header и source, cpp1/functions.h, functions.cpp)
- `.h` — **объявление** (declaration): `long minimum(long a, long b);`
  - EN: *A header file (.h) contains declarations: the function signature without the body* **[доп.]**
- `.cpp` — **определение**, тело функции (definition). `#include "functions.h"` — свои заголовки подключаются в кавычках, системные — в `<>`.
  - EN: *The source file (.cpp) contains the definition (the body). Own headers are included with quotes, system headers with angle brackets* **[доп.]**
- Функция должна быть **объявлена до использования**.
  - EN: *A function must be declared before it is used* **[доп.]**
- В params.cpp `minimum` определена прямо в файле и внутри делает `a = 6;` — параметры передаются **по значению** (pass by value), и изменение копии не влияет на вызывающий код.
  - EN: *Parameters are passed by value: the function works on a copy, so changing it does not affect the caller* **[доп.]**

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

## Указатели и ссылки (pointers vs references) (cpp3/functions.cpp)
```cpp
void change(int* y) { *y = 6; }      // через указатель
void swap(int &x, int &y) { int t = x; x = y; y = t; }   // по ссылке
int* x = new int; *x = 5; change(x); // *x == 6
int a = 6, b = 7; swap(a, b);        // печатает "76"
```
- Передача **по значению** (копия), **по указателю** (`int*`, для доступа нужен `*`), **по ссылке** (`int&`, синтаксис как у обычной переменной, изменяет оригинал).
  - EN: *Pass by value copies the argument; pass by pointer passes an address that must be dereferenced; pass by reference makes the parameter an alias of the original, used like a normal variable* **[доп.]**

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

## Отличия от Java (по примерам)
- Нет JVM, нет **сборщика мусора** (garbage collector) — `new`/`delete` вручную; есть указатели (в Java их нет).
  - EN: *C++ has no JVM and no garbage collector: memory is managed manually with new and delete, and there are pointers* **[доп.]**
- Объекты могут быть значениями на стеке; в Java объекты всегда лежат в куче, и к ним обращаются через ссылки.
  - EN: *In C++ objects can be values on the stack, while in Java objects are always on the heap and accessed through references* **[доп.]**
- Разделение на заголовочные и исходные файлы; **шаблоны** (templates) вместо **обобщений** (generics).
  - EN: *C++ separates headers and source files and uses templates instead of generics* **[доп.]**
