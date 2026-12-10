# Лекция 01: Введение в параллельные вычисления (Introduction to parallel computing)

Слайды: lecture-slides.pdf, стр. 1–11

## Организация курса
- Лектор: Eero Vainikko. Лекции — в четверг, практические занятия в компьютерном классе (computer classes) — в пятницу.
- Итоговая оценка: практические задания (practicals/assignments) **50%** + экзамен (exam) **50%**.
- Экзамен — **у доски** (blackboard exam), 11 и 18 декабря. Оцениваются знания (Knowledge), понимание (Understanding), изложение (Presentation) и письменная часть (Written content).
- Практические занятия: Python и numpy → OpenMP → шейдеры (shaders) → MPI (отправка и приём (send/receive), блокирующие и неблокирующие операции (blocking/non-blocking), коллективные операции (collectives), Ax, умножение матриц, схема «управляющий — рабочие» (manager-worker), MPI+OpenMP, параллельное решение систем (parallel solves)) → GPGPU → Spark (RDD, DataFrames, обработка графов (graph processing)).

## Терминология: конкурентность, параллелизм и распределённость (concurrency vs parallelism vs distributed)
- **Конкурентность** (concurrency) — несколько задач *продвигаются в перекрывающиеся промежутки времени*; одновременное выполнение **не требуется** (задачи можно чередовать на одном ядре).
  - EN: *Concurrency: several tasks make progress during overlapping periods; simultaneous execution is not required.*
- **Параллелизм** (parallelism) — несколько операций *выполняются одновременно* (физически в один и тот же момент времени).
  - EN: *Parallelism: several operations execute simultaneously.*
- **Распределённые вычисления** (distributed computing) — компоненты на компьютерах, соединённых сетью, согласуют свою работу, обычно с помощью **сообщений** (messages).
  - EN: *Distributed computing: components on networked computers coordinate, usually through messages.*
- Соотношение областей (диаграмма на слайде): конкурентные вычисления (Concurrent Computing) включают параллельные (Parallel Computing); распределённые вычисления (Distributed Computing) пересекаются с ними; рядом — языки конкурентного и параллельного программирования (Concurrent/Parallel Programming Languages) и сетевое программирование (Network Programming).
- Вопросы для обсуждения (типичные вопросы «на понимание»):
  - Обязательно ли асинхронный веб-сервер параллелен? — Нет: он конкурентен (много запросов одновременно «в процессе»), но может работать в одном потоке (цикл событий, event loop).
    - EN: *An asynchronous web server is concurrent, not necessarily parallel: many requests make progress during overlapping periods, but a single-threaded event loop can serve them.* **[доп.]**
  - Является ли ядро GPU (GPU kernel) распределённым? — Нет: оно массово-параллельно, но выполняется на одном устройстве с общей памятью, без обмена сообщениями по сети.
    - EN: *A GPU kernel is massively parallel but not distributed: it runs on one device with shared memory, without networked computers coordinating through messages.* **[доп.]**
  - Многополосный перекрёсток: машины на разных полосах едут одновременно (параллелизм); светофор по очереди пропускает потоки через общий перекрёсток (конкурентность).

## История вычислений
- ~3000 г. до н. э. — **абак** (abacus, Вавилон); китайский абак — ~200 г. до н. э.
- **Charles Babbage** (1791–1871), «отец компьютера» (father of computer): механическая **разностная машина** (Difference engine); 1837 — замысел программируемой **аналитической машины** (Analytical engine) — механического компьютера общего назначения (mechanical general purpose computer).
  - EN: *Charles Babbage, "Father of computer": invented first mechanical computer - Difference engine; concept of programmable computer called analytical engine - mechanical general purpose computer.*
- **Ada Lovelace** (1815–1852) — считается автором первой программы общего назначения (general-purpose) для аналитической машины.
  - EN: *Ada Lovelace: claimed to have written a very first general-purpose program for analytical engine.*
- **Luigi Federico Menabrea** (1809–1896) — в 1842 году описал аналитическую машину и **параллельное расширение** к ней: независимые команды выполняются одновременно → ускорение вычислений (speeding up).
  - EN: *Menabrea wrote down a description of the Babbage's analytical engine + parallel execution extension to it where independent commands could be executed simultaneously, speeding up the calculations.*
- Параллельные вычисления существовали ещё до электронных компьютеров:
  - EN: *Even before electronic computers were invented, parallel computing existed!*
  - **1922 — Lewis Fry Richardson, «фабрика прогнозов» (forecast factory)**: замысел, в котором 64 000 «человеческих вычислителей» (human computers) параллельно считают разные регионы для прогноза погоды. Его первый численный прогноз (считал один человек) занял больше 6 недель ради прогноза на 6 часов.
    - EN: *Lewis Fry Richardson's "forecast factory": a vision of 64,000 human computers calculating different regions in parallel.*
  - 1940 — параллельные вычисления в военной промышленности на механических устройствах (Felix).
  - 1940-е — первые электронные компьютеры на вакуумных лампах; 1945 — **ENIAC** и другие.
- Эпохи: 1960 — мейнфреймы (mainframes, IBM); 1970 — мини-компьютеры (minis); 1980 — персональные компьютеры (PCs); 1990 — параллельные компьютеры; 2000 — кластеры и гриды (clusters/grids); 2010… — облачные вычисления (cloud computing); 202x — квантовые компьютеры?
  - EN: *Mainframe era → Era of Minis → Era of PCs → Era of parallel computers → Clusters / Grids → Cloud computing era → Quantum computers?*

## Предсказания экспертов (и почему они ошибались)
- 1947, Howard Aiken (легенда): США понадобится не больше 6 компьютеров.
- 1977, Seymour Cray: у Cray-1 найдётся лишь ~100 покупателей во всём мире.
- 1980, IBM: в год можно продать не больше ~50 компьютеров класса Cray.
- Реальность: смартфон в кармане мощнее многих Cray. Cray-1: пиковая производительность **160 MFLOPS**, память 1 млн слов; Cray-2: **1.9 GFLOPS**, 256 млн слов.
  - EN: *Reality: How many Cray-\* processing power do we currently carry in our pocket? Cray-1 - peak performance: 160 megaflops; Cray-2 - peak performance of 1.9 gigaflops.*

## Закон Мура (Moore's law)
- **1965**, Gordon Moore (основатель Intel): число переключателей (switches), то есть транзисторов, на чипе удваивается примерно **каждый год**.
  - EN: *Gordon Moore's law: the number of switches doubles approximately every year.*
- **1975** — уточнение: удваивается **каждые два года**.
  - EN: *Refinement: the number of switches on a CPU doubles every second year.*
- Экстраполяция: к ~2030 году достигли бы атомарного уровня.
  - EN: *Until 2030 we would reach in such a way to the atomic level or quantum computer!*
- Важно: **закон Мура — про плотность интеграции (integration density), а не про тактовую частоту (clock speed) и не про производительность приложений (application performance)**.
  - EN: *Moore's law concerns integration density--not clock speed or application performance.*

## Мысленный эксперимент (thought experiment): почему всё стало параллельным
- Цикл `for i in range(10**12): z[i] = x[i] + y[i]` → $3\cdot10^{12}$ обращений к памяти (2 чтения (load) + 1 запись (store)).
- FP64: не меньше 24 байт на итерацию → ~24 ТБ трафика памяти (memory traffic).
  - EN: *With FP64 data, two loads and one store move at least 24 bytes per iteration: $10^{12}$ iterations imply approximately 24 TB of memory traffic.*
- Чтобы закончить за 1 с, если сигнал идёт со скоростью света $3\cdot10^8$ м/с, среднее расстояние до ячейки памяти должно быть:
  $$r = \frac{3\cdot10^8\,\text{м/с}\cdot 1\,\text{с}}{3\cdot10^{12}} = 10^{-4}\,\text{м}$$
  - EN: *Assuming that data is traveling with the speed of light, for finishing the operation in 1 second, the average distance of a memory cell must be $10^{-4}$ m.*
- Если память — квадратная сетка из $3\cdot10^{12}$ ячеек в круге радиуса $r$, то ребро ячейки:
  $$\frac{2\cdot10^{-4}\,\text{м}}{\sqrt{3\cdot10^{12}}} \approx 10^{-10}\,\text{м}$$
  — это размер атома ⇒ последовательный процессор так ускорить нельзя.
  - EN: *Typical computer memory - a rectangular mesh. The length of each edge would be - the size of a small atom!*
- Вывод слайда: **ограничения по энергопотреблению, памяти и обмену данными (power, memory and communication constraints)** — главные причины, по которым вычисления становились всё более параллельными.
  - EN: *Power, memory and communication constraints are major reasons computing became increasingly parallel.*
