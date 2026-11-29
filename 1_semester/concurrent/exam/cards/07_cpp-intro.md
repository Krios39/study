# Карточки — Лекция 07: Introduction to C++

<details>
<summary><b>Q:</b> Зачем разделять код на .h и .cpp? / *Why split code into .h and .cpp files?*</summary>

`.h` — **объявление** функции (`long minimum(long a, long b);`), `.cpp` — её тело (definition). Заголовок подключается `#include "functions.h"`; функция должна быть объявлена до использования.

**EN:** The header file contains the declaration of a function, the .cpp file contains its definition, the body. Other files include the header with #include "functions.h", because a function must be declared before it is used. **[доп.]**

</details>

<details>
<summary><b>Q:</b> `#include <iostream>` vs `#include "functions.h"`?</summary>

`<...>` — системные/стандартные заголовки; `"..."` — свои файлы проекта.

**EN:** Angle brackets are used for system and standard library headers, quotes for the project's own header files. **[доп.]**

</details>

<details>
<summary><b>Q:</b> Программа ожидает 3 аргумента командной строки. Какое значение argc проверять? / *A program expects 3 command-line arguments. Which value of argc should be checked?*</summary>

`argc == 4` — `argv[0]` содержит имя программы. Числа из текста: `atol(argv[1])`; сравнение C-строк: `strcmp(a, b) == 0`.

**EN:** argc must be 4, because argv[0] holds the program name. Numbers are converted from text with atol(), and C strings are compared with strcmp(a, b) == 0. **[доп.]**

</details>

<details>
<summary><b>Q:</b> Внутри `long minimum(long a, long b)` написано `a = 6;`. Изменится ли переменная вызывающего? / *Inside minimum there is `a = 6;`. Does the caller's variable change?*</summary>

Нет — параметры передаются **по значению** (копия). Но результат функции будет считаться уже с a = 6.

**EN:** No, parameters are passed by value, so the function only changes its copy; the result of the function is however computed with a = 6. **[доп.]**

</details>

<details>
<summary><b>Q:</b> `Rectangle r;` vs `Rectangle* r = new Rectangle();` — разница? / *What is the difference?*</summary>

- Первое — объект на **стеке**, уничтожается автоматически при выходе из области видимости; доступ через `.`.
- Второе — объект в **heap**, указатель; доступ через `->`; нужно вручную `delete r;`.

**EN:** The first creates an object on the stack, destroyed automatically at the end of the scope and accessed with a dot. The second creates an object on the heap and returns a pointer, members are accessed with ->, and it must be freed manually with delete. **[доп.]**

</details>

<details>
<summary><b>Q:</b> Что не так в конце demo4.cpp: `rect3 = new Rectangle(); int* p2 = new int; return EXIT_SUCCESS;`? / *What is wrong at the end of demo4.cpp?*</summary>

Память, выделенная `new`, не освобождается `delete` ⇒ **memory leak** (в C++ нет garbage collector).

**EN:** Memory allocated with new is never released with delete, so this is a memory leak; C++ has no garbage collector. **[доп.]**

</details>

<details>
<summary><b>Q:</b> Что делают операторы `&` и `*` в `int* p = &rect1.width; cout << *p;`? / *What do the `&` and `*` operators do here?*</summary>

`&` берёт адрес переменной, `*` разыменовывает указатель (читает значение по адресу) ⇒ печатает 5.

**EN:** & takes the address of the variable and * dereferences the pointer, reading the value at that address, so it prints 5. **[доп.]**

</details>

<details>
<summary><b>Q:</b> Указатель vs ссылка при передаче в функцию (`change(int* y)` vs `swap(int &x, int &y)`)? / *Pointer vs reference as a function parameter?*</summary>

Оба позволяют менять оригинал. Указатель: передаётся адрес, внутри нужно `*y = 6`, может быть null. Ссылка: синтаксис как у обычной переменной, псевдоним оригинала. `int a=6,b=7; swap(a,b);` ⇒ печатает `76`.

**EN:** Both let the function change the original. A pointer passes an address that must be dereferenced and can be null; a reference is an alias of the original and is used like a normal variable, so swap(a, b) with 6 and 7 prints 76. **[доп.]**

</details>

<details>
<summary><b>Q:</b> Что такое template в C++? Пример. / *What is a template in C++? Give an example.*</summary>

Обобщённый код, инстанцируемый компилятором для конкретного типа:
```cpp
template <typename T> T getMin(T a, T b) { return (a < b) ? a : b; }
getMin(5, 3);          // int
getMin(sa, sb);        // string
```
Требования к T (напр. `operator<`, `distanceFrom` в `Line<T>`) проверяются при инстанцировании.

**EN:** A template is generic code that the compiler instantiates for a concrete type, for example getMin<T> works for int and string. The requirements on T, such as operator< or distanceFrom in Line<T>, are checked at instantiation. **[доп.]**

</details>

<details>
<summary><b>Q:</b> Какие STL-контейнеры и способы обхода использовались в примерах? / *Which STL containers and traversal methods were used in the examples?*</summary>

`vector<T>` (`push_back`, `v[0]`), `stack<T>` (`push`, `top`). Обход: range-based for `for (float k : v)` (C++11) и итераторы `auto it = v.begin(); while (it != v.end()) { *it; it++; }`.

**EN:** vector<T> with push_back and indexing, and stack<T> with push and top. They are traversed with a range-based for loop (C++11) or with iterators from begin() to end(). **[доп.]**

</details>

<details>
<summary><b>Q:</b> Главные отличия C++ от Java по примерам демо? / *Main differences between C++ and Java from the demo examples?*</summary>

Компиляция в нативный код (нет JVM); нет garbage collector — `new/delete` вручную; есть указатели; объекты могут быть значениями на стеке; header/source; templates вместо generics.

**EN:** C++ is compiled to native code with no JVM, has no garbage collector so memory is managed with new and delete, has pointers, allows objects as values on the stack, separates header and source files, and uses templates instead of generics. **[доп.]**

</details>
