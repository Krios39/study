# Карточки — Лекция 07: Introduction to C++

<details>
<summary><b>Q:</b> Pass by value vs pass by pointer vs pass by reference in C++: what is the difference?</summary>

- **По значению** (pass by value): функция получает **копию** аргумента; изменения внутри не видны вызывающему (в `minimum` строка `a = 6;` не меняет переменную в `main`).
- **По указателю** (pass by pointer, `int* y`): передаётся **адрес**; чтобы изменить оригинал, нужно разыменовать: `*y = 6`. Указатель может быть null.
- **По ссылке** (pass by reference, `int& x`): параметр — **второе имя (alias)** той же переменной; пишем как с обычной переменной, а меняется оригинал (`swap(a, b)` действительно меняет местами a и b).

Итог: копия защищает оригинал, указатель и ссылка позволяют функции менять данные вызывающего без копирования.

**EN:** Pass by value gives the function a copy of the argument, so changes inside the function do not affect the caller. Pass by pointer passes the address of the variable; the function must dereference it (`*y = 6`) to change the original, and a pointer can be null. Pass by reference makes the parameter an alias of the original variable: it is used like a normal variable, but every change goes to the caller's variable, as in `swap(int& x, int& y)`.

</details>

<details>
<summary><b>Q:</b> Stack vs heap objects in C++: what is the difference, and what is a memory leak?</summary>

- **Стек** (stack): `Rectangle r;` — объект-значение, уничтожается **автоматически** при выходе из области видимости (scope); доступ через `.`.
- **Куча** (heap): `Rectangle* r = new Rectangle();` — получаем **указатель**, доступ через `->`; объект живёт, пока его явно не освободят `delete r;`.
- В C++ **нет сборщика мусора** (garbage collector), поэтому память из `new` программист освобождает сам.
- **Memory leak** (утечка памяти): память выделена `new`, но не освобождена `delete` (например, указатель перезаписали или вышли из функции) — она остаётся занятой до конца программы.

**EN:** An object declared as a local variable lives on the stack and is destroyed automatically at the end of its scope. An object created with `new` lives on the heap, is accessed through a pointer with `->`, and stays alive until it is freed with `delete`. C++ has no garbage collector, so memory management is manual: if memory allocated with `new` is never released with `delete`, for example because the pointer is overwritten, that memory is lost for the rest of the program. This is called a memory leak.

</details>

<details>
<summary><b>Q:</b> What is a template in C++ and why is it useful?</summary>

**Template** (шаблон) — обобщённый (generic) код, параметризованный типом `T`. Компилятор **инстанцирует** его во время компиляции: для каждого использованного типа создаётся отдельная версия функции или класса.

- Зачем: один код вместо копий для `int`, `string`, ... (`getMin(5, 3)` и `getMin(sa, sb)` из одного шаблона).
- Требования к `T` не объявляются заранее, а **проверяются при инстанцировании**: `getMin` требует `operator<`, класс `Line<T>` требует у `T` метод `distanceFrom` («утиная типизация» во время компиляции).

```cpp
template <typename T> T getMin(T a, T b) { return (a < b) ? a : b; }
```

**EN:** A template is generic code parameterised by a type T. The compiler instantiates it at compile time, creating a separate version of the function or class for each concrete type that is used, so the same `getMin` works for int and for string. This avoids writing the same code for every type. The requirements on T, such as having `operator<` or a `distanceFrom` method in `Line<T>`, are checked when the template is instantiated, so using an unsuitable type gives a compile-time error.

</details>

<details>
<summary><b>Q:</b> What are the main conceptual differences between C++ and Java?</summary>

- **Компиляция**: C++ компилируется в **машинный код** (native code) для процессора; Java — в байт-код, который исполняет **JVM**.
- **Память**: в C++ нет **garbage collector**, память из `new` освобождают вручную `delete` (иначе утечка).
- **Указатели**: в C++ есть указатели (`&` — адрес, `*` — разыменование, `->` — доступ к члену); в Java только ссылки на объекты.
- **Объекты**: в C++ объект может быть значением на стеке; в Java объекты всегда в куче и доступны через ссылки.
- **Обобщённый код**: в C++ **templates** (инстанцируются при компиляции), в Java **generics**.
- Код делится на заголовочные (`.h`, объявления) и исходные (`.cpp`, определения) файлы.

**EN:** C++ is compiled to native machine code, while Java is compiled to bytecode executed by the JVM. C++ has no garbage collector, so memory allocated with `new` must be freed manually with `delete`. C++ has pointers, and objects can be values on the stack, while in Java objects always live on the heap and are accessed through references. For generic code C++ uses templates, which the compiler instantiates at compile time, instead of Java generics. C++ code is also split into header files with declarations and source files with definitions.

</details>
