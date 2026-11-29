# Карточки — Экзамен: примеры вопросов

<details>
<summary><b>Q:</b> Explain the general purpose of a Future.</summary>

**Future** — объект-заместитель (placeholder) для результата, который **ещё вычисляется** асинхронно. Задачу отдают на выполнение (`executor.submit(callable)` в Java, task/coroutine в asyncio) и сразу получают Future, а основной поток продолжает работу. Результат читают позже: `get()` блокирует, пока значение не готово, `isDone()` проверяет без блокировки; исключение из задачи передаётся при чтении результата.

Смысл: **отделить запуск вычисления от получения результата**, чтобы делать полезную работу в ожидании (I/O, долгие вычисления) без ручного управления потоками и синхронизацией.

Java `Future` — **read-only**. `CompletableFuture` (Java 8) — по сути **Promise**: его можно завершить вручную и строить цепочки (`thenApply`, `thenCompose`, `thenCombine`, `allOf`) без блокирующего `get()`.

</details>

<details>
<summary><b>Q:</b> Who decides if a thread runs or is suspended? Explain the consequences of your answer.</summary>

Решает **scheduler операционной системы** (в Java — через JVM, потоки Java отображаются на потоки ОС). `start()` только делает поток **Runnable**, а когда он реально получит ядро и когда будет вытеснен (Ready ⇄ Running) — программист не контролирует.

Последствия:
- **Non-determinism**: порядок чередования потоков разный от запуска к запуску (пример Thread3).
- **Race conditions**: неатомарные операции (`++count` = read–modify–write) перемежаются, обновления теряются (CounterMain: ~37014 вместо 40000).
- Поэтому нужна **синхронизация** (`synchronized`, locks, atomic, semaphores), нельзя полагаться на тайминг или `sleep`.
- Ошибки трудно воспроизвести и отлаживать: на другой машине/нагрузке другое расписание.
- Блокировки при неудачном порядке дают **deadlock / livelock / starvation**.

</details>

<details>
<summary><b>Q:</b> Foster's methodology: explain the communication step.</summary>

После **partitioning** (разбиения на primitive tasks) определяем, **какой обмен данными нужен между задачами**:
- **Local** communication — задача общается с немногими соседями (например, клетка сетки с соседними клетками);
- **Global** communication — участвуют все/многие задачи (например, reduction, broadcast).
- Ищем **паттерн** (структуру) коммуникаций.

Критерии хорошего дизайна:
- все задачи делают **примерно одинаковое** число коммуникаций (баланс);
- каждая задача общается с **малым числом соседей**;
- коммуникации могут идти **concurrently**;
- вычисления задач тоже могут идти concurrently.

Коммуникация — накладные расходы параллельного алгоритма; следующий шаг (**agglomeration**) объединяет задачи как раз чтобы её уменьшить.

</details>

<details>
<summary><b>Q:</b> Explain data parallelism.</summary>

**Data parallelism** — **одна и та же операция** параллельно применяется к **разным частям данных**. Данные делятся на куски (**domain decomposition**), каждый кусок обрабатывает свой поток/ядро/work-item.

- Противоположность — **functional (task) parallelism**: разные операции над одними данными или разные задачи.
- В Flynn's taxonomy соответствует **SIMD** (и SPMD на MIMD-машинах).
- Хорошо масштабируется с ростом данных (Gustafson), подходит для регулярных задач без зависимостей между элементами.
- Примеры в курсе: обработка 3D-объекта/изображения по пикселю, Java **parallel streams**, OpenMP `#pragma omp parallel for`, OpenCL kernel на каждый элемент (NDRange), GPU.

</details>
