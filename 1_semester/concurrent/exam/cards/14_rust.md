# Карточки — Лекция 14: Rust

<details>
<summary><b>Q:</b> What is Rust, and how does it achieve memory safety without a garbage collector?</summary>

**Rust** — компилируемый язык системного программирования с упором на **safety, speed и concurrency**. Он **memory safe**, но **без garbage collection**.

Как: через **ownership**. У каждого значения в куче ровно **один владелец** (переменная). Когда владелец выходит из scope, значение сразу удаляется (`drop`). Поэтому сборщик мусора не нужен: компилятор заранее знает, где освободить память.

Все правила владения проверяются **при компиляции**, так что ошибки вроде использования уже отданной памяти ловятся до запуска программы.

**EN:** Rust is a modern systems programming language focusing on safety, speed, and concurrency; it accomplishes these goals by being memory safe without using garbage collection. Rust defines a strict distinction between a value and a variable, and their relationship, called ownership: that is a major part of the security concept and avoids the need for garbage collection. When the owner goes out of scope, the value is deleted, and many errors are checked at compile time.

</details>

<details>
<summary><b>Q:</b> Explain ownership in Rust: what is the difference between assigning an integer and assigning a String?</summary>

- **Integer (примитив, стек):** при присваивании **копируется**. `let y = x;` — обе переменные работают.
- **String (куча):** при присваивании **владение переходит** (move). `let s2 = s1;` — теперь владеет `s2`, а `s1` **недействительна**. Обращение к `s1` — **ошибка компиляции**.

Зачем: у значения в куче всегда один владелец, и только он освобождает память, когда выходит из scope. Не бывает двух владельцев, которые оба удалят одни данные. Если нужна настоящая копия, вызывают `clone()`.

**EN:** Primitives go on the stack, scope applies as normal, and everything is copied when assigned: `x` is copied into `y`, not moved. Data on the heap (smart pointers, collections, dynamic strings like String) behave differently: s owns the value, and when s goes out of scope the value is deleted. If we do an assignment, the ownership changes and the original reference becomes invalid; accessing s1 produces an error at compile time. A clone() gives a copy.

</details>

<details>
<summary><b>Q:</b> What happens to ownership when a value is passed to a function or returned from it?</summary>

Действуют те же правила, что при присваивании.

- **Передача в функцию:** `String` **перемещается** в параметр. После вызова переменная в вызывающем коде недействительна. В конце функции параметр выходит из scope, вызывается `drop`, память освобождается.
- Примитив (`i32`) **копируется**, его можно использовать и после вызова.
- **Возврат:** возвращаемое значение **перемещается** к вызывающему (`let s3 = takes_and_gives_back(s2);` — `s2` недействительна, владелец теперь `s3`).

Так компилятор всегда знает, кто владеет данными и когда их удалить.

**EN:** For function parameters, the same applies: s's value moves into the function and is no longer valid, while x (an i32) does not move, so x is available afterward. When some_string goes out of scope at the end of the function, drop is called and the backing memory is freed. Returning a value also changes ownership: s2 is moved into takes_and_gives_back, which also moves its return value into s3.

</details>

<details>
<summary><b>Q:</b> Why does a closure passed to <code>thread::spawn</code> need the <code>move</code> keyword?</summary>

Новый поток может жить **дольше**, чем код, который его создал. Если замыкание только **ссылается** на `v` из `main`, то `main` может удалить `v` (`drop(v)`), пока поток ещё её читает. Получилась бы ссылка на уже освобождённую память.

Компилятор такое **не пропускает**. Решение — `thread::spawn(move || ...)`: замыкание **забирает владение** `v`, данные принадлежат потоку и живут, пока он работает. Цена: `main` больше не может пользоваться `v` (fix работает, только если нет `drop`).

Дождаться окончания потока — `handle.join()`.

**EN:** Variable scope and ownership comes in: if the spawned thread's closure accesses v while main may call drop(v), there is a problem accessing v, and the code is rejected at compile time. The fix is thread::spawn(move || ...), which moves ownership of v into the thread; it only works if main does not drop v. handle.join() waits for the thread to finish.

</details>

<details>
<summary><b>Q:</b> How do threads communicate through channels in Rust, and how does ownership prevent errors there?</summary>

**Channel** из `std::sync::mpsc` (**multiple producer, single consumer**): `mpsc::channel()` даёт пару `tx` (отправитель) и `rx` (получатель). Поток делает `tx.send(val)`, другой ждёт `rx.recv()`. Отправителей может быть много, получатель один.

Роль ownership: `send(val)` **перемещает** `val` в канал. Если отправитель после этого снова обратится к `val` (например, напечатает), это **ошибка компиляции**. Значит, два потока не могут одновременно работать с одними данными: после отправки они принадлежат только получателю.

Так обмен сообщениями заменяет общую память и безопасен по построению.

**EN:** Threads can send messages through channels; mpsc means multiple producer, single consumer. mpsc::channel() returns a transmitter tx and a receiver rx: the spawned thread calls tx.send(val), and the main thread waits with rx.recv(). Ownership rules are useful to prevent problems: send moves val into the channel, so using val after sending it off is a compile-time error.

</details>

<details>
<summary><b>Q:</b> How can several threads share mutable state in Rust? Explain why <code>Rc&lt;Mutex&lt;T&gt;&gt;</code> does not compile while <code>Arc&lt;Mutex&lt;T&gt;&gt;</code> works.</summary>

Нужны две вещи:
- **Mutex** — даёт доступ к данным только через `lock()`, в каждый момент один поток. Так `*num += 1` не перемешивается между потоками.
- **Общий владелец** для мьютекса: у значения обычно один владелец, а здесь им пользуются 10 потоков. Для этого указатель с **подсчётом ссылок**: каждый поток получает свою копию указателя (`clone`), а данные одни.

`Rc` считает ссылки **неатомарно**, поэтому с ним код **не компилируется**: компилятор не даёт отправить его в другой поток. **`Arc`** (atomic reference counting) считает **атомарно**, поэтому его можно делить между потоками. Итог примера: `Result: 10`.

**EN:** There are mutexes and atomic values. A counter shared by ten threads is created as Arc::new(Mutex::new(0)); each thread gets Arc::clone(&counter), moves it into its closure and increments the value through counter.lock().unwrap(). The same code with Rc::new(Mutex::new(0)) will not compile, because Rc is not atomic; Arc is the atomic version, so it can be shared between threads.

</details>

<details>
<summary><b>Q:</b> What is a data race, and why are data races impossible in Safe Rust? Does this remove all concurrency problems?</summary>

**Data race** — когда одновременно выполнены три условия:
- два или более потока **одновременно** обращаются к одной ячейке памяти;
- хотя бы один **пишет**;
- хотя бы один **не синхронизирован**.

Data race даёт **Undefined Behavior**. Safe Rust проверяет это при компиляции: из-за ownership изменяемые данные либо принадлежат одному потоку (move, каналы), либо делятся только через синхронизацию (`Mutex`, atomics). Код с гонкой данных **не компилируется**.

Но не всё: на слайде сказано, что проблемы из-за **scheduling** всё же возможны. Порядок потоков по-прежнему недетерминирован, поэтому логические race conditions и deadlocks остаются.

**EN:** Safe Rust guarantees an absence of data races, which are defined as two or more threads concurrently accessing a location of memory, one or more of them is a write, and one or more of them is unsynchronized. A data race has Undefined Behavior, and is therefore impossible to perform in Safe Rust; ownership lets the compiler check this at compile time. Still, there are possibilities for problems due to scheduling.

</details>

<details>
<summary><b>Q:</b> Threads vs futures (async/await) in Rust: what is the difference, and when would you use each?</summary>

- **Threads** (`thread::spawn`): настоящие потоки ОС, работают **параллельно**, порядок задаёт **scheduler**. Подходят, когда нужно много вычислять одновременно. Общие данные — через каналы или `Arc<Mutex>`.
- **Futures** (`async` / `.await`): `async`-блок даёт **Future**, `.await` ждёт его результат. Это **конкурентность без потоков**: пока одна задача ждёт (`sleep(...).await`, сетевой запрос), выполняется другая. Подходят для **I/O-bound** задач, например загрузки веб-страницы.

Переключение в async происходит только на `.await` (на слайде: «the sleep enables concurrency»). Модель очень похожа на futures в Scala.

**EN:** Rust offers threads and futures. thread::spawn creates a thread, and handle.join() waits for it to finish. Futures, streams, and the async and await syntax are very similar to what we have seen in Scala: fetching a page title is an IO bound task done with no threads, and two async blocks joined with trpl::join run concurrently because the awaited sleep enables concurrency.

</details>
