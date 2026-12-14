# Лекция 14: Rust

Слайды: session-rust.pdf

(На слайдах заголовок «Concurrent programming languages — Week 16: Rust», лектор Stefan Kuhn, курс Concurrent Programming Languages / Paralleelprogrammeerimise keeled, LTAT.06.022.)

Пометка **[доп.]** означает короткое уточнение из общих знаний о Rust, которого нет на слайдах или которое там неточно.

---

## 1. Что такое Rust

- **Rust** — современный **язык системного программирования** (systems programming language). Его цели: **безопасность** (safety), **скорость** (speed) и **конкурентность** (concurrency). Главное: он **безопасен по памяти** (memory safe), но **без сборщика мусора** (garbage collection).
  - EN: *"Rust is a modern systems programming language focusing on safety, speed, and concurrency. It accomplishes these goals by being memory safe without using garbage collection."* (Rust by Example)
- Rust — **компилируемый язык** (compiled language). Он вобрал идеи из **многих парадигм** программирования.
  - EN: *It is a compiled language. It incorporates influences from many programming paradigms.*
  - **[доп.]** На слайде опечатка «Scala is a compiled language», по смыслу речь о Rust.
- Сайт — rust-lang.org. Компилятор есть на rust-lang.org и в составе **GCC**. Документация — doc.rust-lang.org.
  - EN: *A compiler is available from rust-lang.org and as part of GCC.*

## 2. Базовые элементы языка

На слайдах: «мы найдём многие элементы языка программирования, которые ожидаем».

EN: *We will find many of the elements of a programming language we expect.*

### Переменные (variables)
- Переменные объявляют через **`let`**. Тип можно указать явно, суффиксом у литерала, или он **выводится** (type inference). По умолчанию: целое — `i32`, дробное — `f64`.
- Главное: переменные **по умолчанию неизменяемые** (immutable). Чтобы значение можно было менять, нужно **`let mut`**.
  - EN: *By default immutable. A mutable variable's value can be changed.*
```rust
let logical: bool = true;
let an_integer = 5i32;    // суффикс
let default_float = 3.0;  // f64
let mut mutable = 12;     // изменяемая i32
mutable = 21;
```

### Массивы (arrays)
- Массив фиксированного размера: `[i32; 5]`. Индексы с 0, длина через `len()`. Массивы лежат **на стеке** (stack allocated).
- Rust старается выдавать **ошибки во время компиляции** (compile-time errors), где это возможно.
  - EN: *Compile-time errors when possible. Arrays are stack allocated.*
```rust
let xs: [i32; 5] = [1, 2, 3, 4, 5];
let ys: [i32; 500] = [0; 500];   // 500 нулей
println!("First element of the array: {}", xs[0]);
```

### Функции (functions)
- Функции объявляют через **`fn`**. Они **не обязаны быть частью объекта** (как в Java). Тип результата пишут после `->`. Последнее выражение без `;` — это возвращаемое значение.
  - EN: *Not part of an object.*
```rust
fn another_function(x: i32) {
    println!("The value of x is: {x}");
}

fn five() -> i32 {
    5
}
```
- **[доп.]** Перегрузки функций в Rust нет, поэтому на слайде две `another_function` с одним именем — это просто два примера, вместе они не скомпилируются.

### Управление (control flow)
- `if`, `while` и `for` работают как обычно. Есть ещё **`loop`** — бесконечный цикл, и **`break` может вернуть значение** из цикла.
  - EN: *Ifs as expected. While and for loops. Loop keyword, returned value, break.*
```rust
let mut counter = 0;
let result = loop {
    counter += 1;
    if counter == 10 {
        break counter * 2;   // result = 20
    }
};
```

## 3. Структуры и трейты (struct, trait)

- **`struct`** хранит **данные**. **`trait`** задаёт **поведение** (набор сигнатур методов). **`impl`** добавляет поведение к данным. `impl Animal for Sheep` делает овцу животным.
- Вместе с `enum` они дают **ООП** (OO), но без классов и наследования.
  - EN: *Struct holds data. A trait defines behaviour. impl adds behaviour to the data. "impl Animal for Sheep" makes the sheep an animal. Traits, enum, struct: they form OO.*
```rust
struct Sheep { naked: bool, name: &'static str }

trait Animal {
    fn name(&self) -> &'static str;
    fn noise(&self) -> &'static str;
}

impl Sheep {
    fn is_naked(&self) -> bool { self.naked }
}

impl Animal for Sheep {
    fn name(&self) -> &'static str { self.name }
}
```
- **[доп.]** Трейт похож на интерфейс в Java. `&self` — ссылка на сам объект (метод его только читает).

## 4. Владение (ownership): идея

- Rust строго различает **значение** (value) и **переменную** (variable) и их связь. Эта связь называется **владением** (ownership).
  - EN: *Rust defines a strict distinction between a value and a variable, and their relationship, called ownership.*
- Владение — **главная часть концепции безопасности**. Благодаря ему **не нужен сборщик мусора**.
  - EN: *That is a major part of the security concept and avoids the need for garbage collection.*
- Как в C++, есть **стек** (stack) и **куча** (heap). **Примитивы лежат на стеке**. Для них **область видимости** (scope) работает как обычно, границы задают `{}`.
  - EN: *Remember stack and heap from the C++ session — the same is true in Rust, primitives go on the stack. For them scope applies as normal (basically ruled by {}).*
- Примитивы **копируются** при присваивании, передаче параметром и т. д.
  - EN: *Everything is copied when assigned, passed as param etc.*
```rust
let x = 10;
let y = x; // `x` is copied into `y`, not moved
```

## 5. Владение в куче: move и clone

- В куче лежат **умные указатели** (smart pointers), **коллекции** и **динамические строки** вроде `String`. Для них владение работает **иначе**.
  - EN: *Data can be on the heap if they are smart pointers, collections or dynamic strings, like String. On the heap, ownership becomes different.*
- `String` можно менять, при этом меняется размер памяти. **Переменная `s` владеет значением**. Когда `s` выходит из области видимости, **значение удаляется**.
  - EN: *s owns the value — when s goes out of scope, the value is deleted.*
```rust
{
    let mut s = String::from("hello");
    s.push_str(", world!");
    println!("{s}"); // hello, world!
}   // здесь s выходит из scope, память освобождается
```
- При **присваивании владение переходит** (move) к новой переменной, а **старая становится недействительной**. Обращение к ней — **ошибка компиляции**.
  - EN: *If we do an assignment here, the ownership changes and the original reference becomes invalid. Accessing s1 produces an error at compile time.*
```rust
let s1 = String::from("hello");
let s2 = s1;
println!("{s1}, world!");   // ошибка компиляции: s1 перемещена
```
- Если нужна настоящая копия, вызывают **`clone()`**.
  - EN: *A clone() gives a copy.*
- **[доп.]** Почему так: у каждого значения в куче ровно **один владелец**, и только он освобождает память. Так не бывает двойного освобождения (double free) и висячих указателей (dangling pointers), и всё это проверяется при компиляции.

<svg class="bd" viewBox="0 0 640 200" width="640" role="img" aria-label="copy on stack vs move on heap"><text x="10" y="20" class="tb">Копия (стек): let y = x;</text><rect x="20" y="40" width="90" height="34" class="box"/><text x="65" y="62" class="t tc">x = 10</text><rect x="140" y="40" width="90" height="34" class="box"/><text x="185" y="62" class="t tc">y = 10</text><text x="125" y="100" class="ts tc">два независимых значения,</text><text x="125" y="116" class="ts tc">обе переменные работают</text><text x="330" y="20" class="tb">Move (куча): let s2 = s1;</text><text x="330" y="45" class="ts">стек</text><rect x="330" y="55" width="80" height="34" class="hl"/><text x="370" y="77" class="tr tc">s1</text><line x1="335" y1="58" x2="405" y2="86" class="ln"/><rect x="330" y="120" width="80" height="34" class="box"/><text x="370" y="142" class="t tc">s2</text><text x="540" y="45" class="ts">куча</text><rect x="500" y="90" width="120" height="34" class="box2"/><text x="560" y="112" class="t tc">"hello"</text><line x1="410" y1="72" x2="496" y2="100" class="dash"/><line x1="410" y1="137" x2="496" y2="116" class="arr"/><text x="330" y="185" class="ts">s1 недействительна: ошибка компиляции</text></svg>

*Рис.: примитив копируется, а String в куче переходит к s2 — владелец у значения всегда один. Источник: своя схема*

## 6. Владение и функции

- С **параметрами функций** то же самое: `String`, переданная в функцию, **перемещается** в неё и после вызова недействительна. Примитив (`i32`) **копируется** и остаётся доступен.
  - EN: *For function parameters, the same applies: s's value moves into the function, no longer valid. x does NOT move, so x is available afterward.*
- Когда параметр-владелец выходит из области видимости в конце функции, вызывается **`drop`** и память освобождается.
  - EN: *Here, some_string goes out of scope and `drop` is called. The backing memory is freed.*
```rust
fn main() {
    let s = String::from("hello");
    takes_ownership(s);   // s перемещена в функцию
    let x = 5;
    makes_copy(x);        // x скопирован, им можно пользоваться дальше
}

fn takes_ownership(some_string: String) {
    println!("{some_string}");
}   // drop: память освобождена

fn makes_copy(some_integer: i32) {
    println!("{some_integer}");
}
```
- **Возврат значения тоже передаёт владение**: результат перемещается к вызывающему.
  - EN: *Returning a value also changes ownership. s2 is moved into takes_and_gives_back, which also moves its return value into s3.*
```rust
let s3 = takes_and_gives_back(s2);

fn takes_and_gives_back(a_string: String) -> String {
    a_string   // перемещается к вызывающему
}
```
- **[доп.]** Чтобы не передавать владение туда и обратно, в Rust есть **ссылки** (references, заимствование, borrowing): `&s` даёт доступ на чтение, `&mut s` — на изменение. Правило компилятора: в один момент либо **много ссылок `&`**, либо **одна `&mut`**. На слайдах ссылки встречаются только мимоходом (`&self`, `&xs`, `&counter`).

<svg class="bd" viewBox="0 0 640 170" width="640" role="img" aria-label="move into function and back"><rect x="20" y="20" width="110" height="34" class="box"/><text x="75" y="42" class="t tc">main: s</text><rect x="240" y="20" width="170" height="34" class="box2"/><text x="325" y="42" class="t tc">takes_ownership</text><rect x="500" y="20" width="120" height="34" class="hl"/><text x="560" y="42" class="t tc">drop</text><line x1="130" y1="37" x2="236" y2="37" class="arr"/><text x="183" y="30" class="ts tc">move</text><line x1="410" y1="37" x2="496" y2="37" class="arr"/><text x="453" y="30" class="ts tc">конец</text><rect x="20" y="105" width="110" height="34" class="box"/><text x="75" y="127" class="t tc">s2</text><rect x="240" y="105" width="170" height="34" class="box2"/><text x="325" y="127" class="ts tc">takes_and_gives_back</text><rect x="500" y="105" width="120" height="34" class="box3"/><text x="560" y="127" class="t tc">s3</text><line x1="130" y1="122" x2="236" y2="122" class="arr"/><text x="183" y="115" class="ts tc">move</text><line x1="410" y1="122" x2="496" y2="122" class="arr"/><text x="453" y="115" class="ts tc">return = move</text><text x="320" y="165" class="ts tc">после вызова s и s2 недействительны</text></svg>

*Рис.: значение уходит в функцию и либо удаляется в её конце (drop), либо возвращается новому владельцу. Источник: своя схема*

## 7. Потоки (threads)

- Поток создают через **`thread::spawn`** с замыканием (closure) `|| { ... }`. Функция возвращает **дескриптор** (handle). **`handle.join()`** ждёт, пока поток закончится.
  - EN: *Threads: thread::spawn. handle.join(): wait for thread to finish.*
```rust
use std::thread;
use std::time::Duration;

fn main() {
    let handle = thread::spawn(|| {
        for i in 1..10 {
            println!("hi number {i} from the spawned thread!");
            thread::sleep(Duration::from_millis(1));
        }
    });

    for i in 1..5 {
        println!("hi number {i} from the main thread!");
        thread::sleep(Duration::from_millis(1));
    }

    handle.join().unwrap();
}
```
- Строки главного и созданного потоков **перемешиваются**, порядок зависит от планировщика.
- **[доп.]** Без `join()` программа закончится вместе с `main`, и созданный поток не успеет допечатать. `unwrap()` достаёт результат и падает (panic), если поток завершился с ошибкой.

## 8. Каналы (channels, mpsc)

- Потоки могут **обмениваться сообщениями** через **канал** (channel). **`mpsc`** = **multiple producer, single consumer**: отправителей может быть много, получатель один.
  - EN: *Sending messages between channels. mpsc = multiple producer, single consumer.*
- `mpsc::channel()` возвращает пару: **`tx`** (передатчик) и **`rx`** (приёмник). `tx.send(val)` отправляет, `rx.recv()` **ждёт** и получает.
```rust
use std::sync::mpsc;
use std::thread;

fn main() {
    let (tx, rx) = mpsc::channel();

    thread::spawn(move || {
        let val = String::from("hi");
        tx.send(val).unwrap();
    });

    let received = rx.recv().unwrap();
    println!("Got: {received}");
}
```
- **Владение защищает от ошибок**: `send(val)` **перемещает** `val` в канал. Если после отправки снова обратиться к `val`, будет ошибка компиляции.
  - EN: *Ownership rules are useful to prevent problems. Problem: using val after sending it off.*
```rust
tx.send(val).unwrap();
println!("val is {val}");   // ошибка компиляции: val уже отправлена
```
- **[доп.]** Иначе получатель мог бы менять строку, пока отправитель её читает. Перемещение гарантирует, что значением владеет ровно один поток.

<svg class="bd" viewBox="0 0 640 150" width="640" role="img" aria-label="mpsc channel ownership"><rect x="20" y="20" width="150" height="40" class="box3"/><text x="95" y="45" class="t tc">поток 1: tx</text><rect x="20" y="90" width="150" height="40" class="box3"/><text x="95" y="115" class="t tc">поток 2: tx.clone</text><rect x="250" y="55" width="160" height="40" class="box2"/><text x="330" y="80" class="t tc">канал mpsc</text><rect x="480" y="55" width="140" height="40" class="box"/><text x="550" y="80" class="t tc">main: rx.recv()</text><line x1="170" y1="40" x2="246" y2="68" class="arr"/><line x1="170" y1="110" x2="246" y2="84" class="arr"/><text x="205" y="38" class="ts">send(val)</text><line x1="410" y1="75" x2="476" y2="75" class="arr"/><text x="443" y="68" class="ts tc">val</text><text x="320" y="140" class="ts tc">val перемещается: после send отправитель её не видит</text></svg>

*Рис.: много отправителей, один получатель; значение переходит через канал вместе с владением. Источник: своя схема (вариант с tx.clone — [доп.])*

## 9. Замыкание move и потоки

- Здесь вступают в игру **область видимости и владение**. Если замыкание потока просто **использует** `v` из `main`, то `main` может удалить `v` (`drop(v)`), пока поток ещё работает. Компилятор это **не пропускает**.
  - EN: *Variable scope and ownership comes in. Problem accessing v.*
```rust
let v = vec![1, 2, 3];
let handle = thread::spawn(|| {
    println!("Here's a vector: {v:?}");
});
drop(v); // oh no!
handle.join().unwrap();
```
- Исправление: **`move`** перед замыканием. Тогда поток **забирает владение** `v`. Это работает, только если `main` больше не трогает `v` (никакого `drop`).
  - EN: *A fix (only works if no drop): thread::spawn(move || { ... }).*
```rust
let v = vec![1, 2, 3];
let handle = thread::spawn(move || {
    println!("Here's a vector: {v:?}");
});
handle.join().unwrap();
```
- **[доп.]** Компилятор не знает, сколько проживёт поток, поэтому не даёт ему ссылку на данные, которые могут исчезнуть раньше. С `move` данные принадлежат потоку и живут столько же, сколько он.

<svg class="bd" viewBox="0 0 640 170" width="640" role="img" aria-label="closure borrow vs move"><text x="10" y="20" class="tb">без move</text><rect x="20" y="35" width="120" height="34" class="box"/><text x="80" y="57" class="t tc">main: v</text><rect x="200" y="35" width="130" height="34" class="box3"/><text x="265" y="57" class="t tc">поток читает v</text><line x1="200" y1="52" x2="144" y2="52" class="arr-r"/><text x="80" y="92" class="tr tc">drop(v)?</text><text x="265" y="92" class="ts tc">ссылка повиснет</text><text x="80" y="110" class="ts tc">ошибка компиляции</text><text x="360" y="20" class="tb">с move</text><rect x="370" y="35" width="100" height="34" class="hl"/><text x="420" y="57" class="ts tc">main: нет v</text><rect x="500" y="35" width="130" height="34" class="box3"/><text x="565" y="57" class="t tc">поток: v</text><line x1="470" y1="52" x2="496" y2="52" class="arr"/><text x="500" y="92" class="ts tc">поток владеет v</text><text x="500" y="110" class="ts tc">и удалит её сам</text><text x="320" y="155" class="ts tc">с move значение переходит в поток вместе с владением</text></svg>

*Рис.: без move поток только ссылается на v, и main мог бы удалить её; с move v принадлежит потоку. Источник: своя схема*

## 10. Общее состояние: Mutex, Rc и Arc

- Есть **мьютексы** (mutexes) и **атомарные значения** (atomic values).
  - EN: *There are mutexes and atomic values.*
- `Mutex::new(0)` оборачивает данные. Доступ только через **`lock()`**: он ждёт мьютекс и возвращает доступ к значению. **[доп.]** Мьютекс освобождается автоматически, когда `num` выходит из области видимости.
- Чтобы 10 потоков владели **одним** мьютексом, нужен указатель **с подсчётом ссылок** (reference counting). Вариант с **`Rc`** **не компилируется**:
  - EN: *Rc::new(Mutex::new(0)) — will not compile.*
- Рабочий вариант — **`Arc`** (на слайде помечено «Atomic!»):
  - EN: *Arc::new(Mutex::new(0)) — Atomic!*
```rust
use std::sync::{Arc, Mutex};
use std::thread;

fn main() {
    let counter = Arc::new(Mutex::new(0));
    let mut handles = vec![];

    for _ in 0..10 {
        let counter = Arc::clone(&counter);
        let handle = thread::spawn(move || {
            let mut num = counter.lock().unwrap();
            *num += 1;
        });
        handles.push(handle);
    }

    for handle in handles {
        handle.join().unwrap();
    }

    println!("Result: {}", *counter.lock().unwrap());   // Result: 10
}
```
- **[доп.]** `Arc` = atomically reference counted. `Rc` считает ссылки обычными (неатомарными) операциями, и при работе из нескольких потоков счётчик мог бы испортиться. Поэтому компилятор не даёт передать `Rc` в другой поток (Rc не помечен как `Send`). `Arc` считает ссылки атомарно, его можно делить между потоками. `Arc::clone` не копирует данные, а только увеличивает счётчик.

<svg class="bd" viewBox="0 0 640 190" width="640" role="img" aria-label="Arc Mutex shared counter"><rect x="20" y="20" width="110" height="34" class="box3"/><text x="75" y="42" class="t tc">поток 1</text><rect x="20" y="78" width="110" height="34" class="box3"/><text x="75" y="100" class="t tc">поток 2</text><rect x="20" y="136" width="110" height="34" class="box3"/><text x="75" y="158" class="t tc">поток 10</text><text x="75" y="126" class="ts tc">...</text><rect x="190" y="20" width="110" height="34" class="box"/><text x="245" y="42" class="ts tc">Arc::clone</text><rect x="190" y="78" width="110" height="34" class="box"/><text x="245" y="100" class="ts tc">Arc::clone</text><rect x="190" y="136" width="110" height="34" class="box"/><text x="245" y="158" class="ts tc">Arc::clone</text><line x1="130" y1="37" x2="186" y2="37" class="ln"/><line x1="130" y1="95" x2="186" y2="95" class="ln"/><line x1="130" y1="153" x2="186" y2="153" class="ln"/><line x1="300" y1="37" x2="376" y2="85" class="arr"/><line x1="300" y1="95" x2="376" y2="95" class="arr"/><line x1="300" y1="153" x2="376" y2="105" class="arr"/><rect x="380" y="60" width="240" height="70" class="box2"/><text x="500" y="82" class="tb tc">Arc: счётчик ссылок (атомарно)</text><rect x="420" y="92" width="160" height="30" class="hl"/><text x="500" y="112" class="t tc">Mutex: 0 → 10</text><text x="500" y="160" class="ts tc">lock(): в каждый момент меняет один поток</text></svg>

*Рис.: каждый поток получает свою копию Arc, но все они указывают на один Mutex с общим счётчиком. Источник: своя схема*

## 11. Futures и async/await

- Есть **futures**, **потоки данных** (streams) и синтаксис **`async`** / **`await`**. Всё **очень похоже на то, что мы видели в Scala**.
  - EN: *Futures, streams, and the async and await syntax. Very similar to what we have seen in Scala.*
- `async` блок или `async fn` даёт **Future** — значение, которое будет готово позже. `.await` ждёт его. Пример: загрузить страницу и достать заголовок. Это **задача, ограниченная вводом-выводом** (I/O bound), и **потоки для неё не нужны**.
  - EN: *No threads, but IO bound task.*
```rust
fn page_title(url: &str) -> impl Future<Output = Option<String>> {
    async move {
        let text = trpl::get(url).await.text().await;
        Html::parse(&text)
            .select_first("title")
            .map(|title| title.inner_html())
    }
}

async fn main() {
    let args: Vec<String> = std::env::args().collect();
    let url = &args[1];
    match page_title(url).await {
        Some(title) => println!("{url}, {title}"),
        None => println!("{url} had no title"),
    }
}
```
- Можно писать **свои future-функции**. Два `async` блока запускают вместе через `trpl::join(fut1, fut2).await`. Их строки чередуются: **`sleep(...).await` даёт конкурентность**, потому что в этот момент выполняется другая задача.
  - EN: *We can write our own futures functions. The sleep enables concurrency.*
```rust
let fut1 = async {
    for i in 1..10 {
        println!("hi number {i} from the first task!");
        trpl::sleep(Duration::from_millis(500)).await;
    }
};
let fut2 = async {
    for i in 1..5 {
        println!("hi number {i} from the second task!");
        trpl::sleep(Duration::from_millis(500)).await;
    }
};
trpl::join(fut1, fut2).await;
```
- **[доп.]** `trpl` — вспомогательная библиотека из книги «The Rust Programming Language». Как в asyncio, переключение идёт только на `.await`: future без `.await` сам по себе ничего не делает.

<svg class="bd" viewBox="0 0 600 140" width="600" role="img" aria-label="two futures interleaving on sleep"><text x="10" y="40" class="tb">fut1</text><text x="10" y="90" class="tb">fut2</text><rect x="70" y="25" width="40" height="24" class="box"/><rect x="110" y="25" width="70" height="24" class="box2"/><rect x="220" y="25" width="40" height="24" class="box"/><rect x="260" y="25" width="70" height="24" class="box2"/><rect x="370" y="25" width="40" height="24" class="box"/><rect x="410" y="25" width="70" height="24" class="box2"/><rect x="110" y="75" width="40" height="24" class="box3"/><rect x="150" y="75" width="70" height="24" class="box2"/><rect x="260" y="75" width="40" height="24" class="box3"/><rect x="300" y="75" width="70" height="24" class="box2"/><rect x="410" y="75" width="40" height="24" class="box3"/><rect x="450" y="75" width="70" height="24" class="box2"/><text x="145" y="41" class="ts tc">sleep</text><text x="185" y="91" class="ts tc">sleep</text><line x1="70" y1="118" x2="580" y2="118" class="arr"/><text x="540" y="134" class="ts">время</text><text x="300" y="134" class="ts tc">print — работа, жёлтое — await sleep</text></svg>

*Рис.: пока одна задача ждёт на sleep(...).await, печатает другая; потоков при этом не создаётся. Источник: своя схема*

## 12. Гонки данных невозможны (data races)

- Цитата на слайде: **Safe Rust гарантирует отсутствие гонок данных** (data races). Гонка данных — это когда одновременно выполняются три условия:
  - два или более потока **одновременно обращаются** к одной ячейке памяти;
  - хотя бы один из них **пишет**;
  - хотя бы один из них **не синхронизирован**.
  - EN: *"Safe Rust guarantees an absence of data races, which are defined as: two or more threads concurrently accessing a location of memory; one or more of them is a write; one or more of them is unsynchronized."*
- Гонка данных даёт **неопределённое поведение** (Undefined Behavior), поэтому **в Safe Rust её невозможно получить**.
  - EN: *"A data race has Undefined Behavior, and is therefore impossible to perform in Safe Rust."*
- Но: **из-за планирования** (scheduling) проблемы всё же возможны.
  - EN: *There are possibilities for data races due to scheduling.*
  - **[доп.]** Точнее, остаются **состояния гонки** (race conditions) в широком смысле: результат зависит от порядка потоков (например, проверка, а затем действие под разными `lock()`). Также возможны **взаимоблокировки** (deadlocks). Rust убирает только гонки данных на уровне памяти.
- **[доп.]** Как этого добиваются: владение и правило «много `&` или одна `&mut`» не дают двум потокам одновременно иметь доступ на запись без синхронизации. Общие изменяемые данные бывают только через `Mutex`, атомарные типы или каналы.

<svg class="bd" viewBox="0 0 620 160" width="620" role="img" aria-label="data race conditions"><rect x="10" y="20" width="170" height="40" class="box"/><text x="95" y="45" class="ts tc">≥2 потока, одна ячейка</text><rect x="10" y="70" width="170" height="40" class="box"/><text x="95" y="95" class="ts tc">≥1 из них пишет</text><rect x="10" y="120" width="170" height="36" class="box"/><text x="95" y="143" class="ts tc">≥1 без синхронизации</text><line x1="180" y1="40" x2="256" y2="80" class="arr"/><line x1="180" y1="90" x2="256" y2="90" class="arr"/><line x1="180" y1="138" x2="256" y2="100" class="arr"/><text x="215" y="70" class="tb">И</text><rect x="260" y="70" width="140" height="40" class="hl"/><text x="330" y="95" class="tr tc">data race = UB</text><line x1="400" y1="90" x2="456" y2="90" class="arr-r"/><rect x="460" y="70" width="150" height="40" class="box3"/><text x="535" y="88" class="ts tc">Safe Rust:</text><text x="535" y="103" class="ts tc">не компилируется</text></svg>

*Рис.: гонка данных требует всех трёх условий сразу; Safe Rust отвергает такой код ещё при компиляции. Источник: своя схема по определению со слайда 22*

## 13. Итоги (summary)

- Rust — **компилируемый язык**, вдохновлённый многими направлениями.
  - EN: *Rust is a compiled language which takes inspirations from many directions.*
- Он делает упор на **безопасность** (security).
  - EN: *It emphasizes security.*
- Ключевой элемент — **строгая концепция владения данными** (ownership).
  - EN: *The strict concept of ownership of data is a key element for this.*
- Многие ошибки ловятся **во время компиляции**.
  - EN: *It allows to check many errors during compile time.*
- В Rust есть **потоки** (threads) и **futures**.
  - EN: *Rust offers threads and futures.*
- **Гонки данных невозможны**.
  - EN: *Data races are impossible.*

### Шпаргалка
| Конструкция | Суть |
|---|---|
| `let x = 5;` / `let mut x = 5;` | неизменяемая (по умолчанию) / изменяемая переменная |
| `let s2 = s1;` (String) | move: владение переходит, s1 недействительна |
| `let y = x;` (i32) | копия, обе переменные работают |
| `s1.clone()` | явная копия данных в куче |
| `drop(v)` / конец `{}` | значение удаляется, память освобождается |
| `struct` / `trait` / `impl T for S` | данные / поведение / реализация поведения для данных |
| `thread::spawn(move \|\| ...)` | новый поток, замыкание забирает владение |
| `handle.join().unwrap()` | дождаться окончания потока |
| `let (tx, rx) = mpsc::channel();` | канал: много отправителей, один получатель |
| `tx.send(val)` / `rx.recv()` | отправить (с передачей владения) / ждать и получить |
| `Arc::new(Mutex::new(0))` | общий изменяемый счётчик для нескольких потоков |
| `Arc::clone(&counter)` | ещё одна ссылка на те же данные (атомарный подсчёт) |
| `counter.lock().unwrap()` | захватить мьютекс и получить доступ к значению |
| `async { ... }` / `x.await` | создать future / ждать его результат |
| `trpl::join(f1, f2).await` | выполнить два future конкурентно |
