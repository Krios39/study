# Карточки — Лекция 01: Introduction to parallel computing

<details>
<summary><b>Q:</b> Чем concurrency отличается от parallelism? / *How does concurrency differ from parallelism?*</summary>

- **Concurrency** — несколько задач делают прогресс в перекрывающиеся периоды времени; одновременное выполнение не требуется (можно чередовать на одном ядре).
- **Parallelism** — несколько операций выполняются физически одновременно.

**EN:** Concurrency: several tasks make progress during overlapping periods; simultaneous execution is not required. Parallelism: several operations execute simultaneously.

</details>

<details>
<summary><b>Q:</b> Дайте определение distributed computing. / *Define distributed computing.*</summary>

Компоненты на компьютерах, соединённых сетью, координируют работу, обычно путём обмена **messages**.

**EN:** Distributed computing: components on networked computers coordinate, usually through messages.

</details>

<details>
<summary><b>Q:</b> Обязательно ли асинхронный web-server является parallel? / *Is an asynchronous web server necessarily parallel?*</summary>

Нет. Он **concurrent** (много запросов обрабатываются в перекрывающиеся периоды), но может работать на одном потоке через event loop, без одновременного выполнения.

**EN:** No. It is concurrent: many requests make progress during overlapping periods, but a single-threaded event loop can serve them, so simultaneous execution is not required. **[доп.]**

</details>

<details>
<summary><b>Q:</b> Является ли GPU kernel distributed? / *Is a GPU kernel distributed?*</summary>

Нет. Он массивно **parallel**, но работает на одном устройстве (общая память GPU), без координации компьютеров через сеть сообщениями.

**EN:** No. A GPU kernel is massively parallel, but it runs on one device with shared GPU memory; distributed computing means components on networked computers coordinating through messages. **[доп.]**

</details>

<details>
<summary><b>Q:</b> Как распределяется итоговая оценка и какой формат экзамена? / *How is the final grade composed and what is the exam format?*</summary>

Practicals/assignments 50% + exam 50%. Экзамен — **blackboard exam** (11 и 18 декабря); оцениваются knowledge, understanding, presentation, written content.

**EN:** Final grade: practicals/assignments 50%, exam 50%. It is a blackboard exam that checks knowledge, understanding, presentation and written content.

</details>

<details>
<summary><b>Q:</b> Кто такой Charles Babbage и что он изобрёл? / *Who was Charles Babbage and what did he invent?*</summary>

«Father of computer» (1791–1871): механический **Difference engine**, а в 1837 — концепция программируемого **Analytical engine** (mechanical general purpose computer).

**EN:** Charles Babbage, the "Father of computer", invented the first mechanical computer - the Difference engine - and in 1837 the concept of a programmable computer called the analytical engine, a mechanical general purpose computer.

</details>

<details>
<summary><b>Q:</b> Какой вклад внесли Ada Lovelace и Luigi Menabrea? / *What did Ada Lovelace and Luigi Menabrea contribute?*</summary>

- **Ada Lovelace** — считается автором первой general-purpose программы для analytical engine.
- **Menabrea** (1842) — описал analytical engine и **параллельное расширение**: независимые команды выполняются одновременно, ускоряя вычисления.

**EN:** Ada Lovelace is claimed to have written a very first general-purpose program for the analytical engine. Menabrea wrote down a description of the analytical engine plus a parallel execution extension, where independent commands could be executed simultaneously, speeding up the calculations.

</details>

<details>
<summary><b>Q:</b> Что такое «forecast factory» Lewis Fry Richardson (1922)? / *What was Lewis Fry Richardson's "forecast factory"?*</summary>

Видение параллельного прогноза погоды «человеческими массивами»: ~64 000 human computers считают разные регионы параллельно. Его одиночный численный прогноз занял > 6 недель ради прогноза на 6 часов. Пример параллельных вычислений до электронных компьютеров.

**EN:** It was a vision of 64,000 human computers calculating different regions in parallel; his original numerical forecast by a single human took more than six weeks to calculate a six-hour prediction. It shows that even before electronic computers were invented, parallel computing existed.

</details>

<details>
<summary><b>Q:</b> Перечислите эпохи вычислений по десятилетиям (по слайдам). / *List the eras of computing by decade.*</summary>

1960 mainframes (IBM) → 1970 minis → 1980 PCs → 1990 parallel computers → 2000 clusters/grids → 2010+ cloud computing → 202x quantum computers?

**EN:** 1960 - Mainframe era, 1970 - Era of Minis, 1980 - Era of PCs, 1990 - Era of parallel computers, 2000 - Clusters / Grids, 2010 - Cloud computing era, and 202x - Quantum computers?

</details>

<details>
<summary><b>Q:</b> Приведите примеры неудачных экспертных прогнозов о компьютерах. / *Give examples of failed expert predictions about computers.*</summary>

- 1947 Howard Aiken (легенда): США понадобится максимум 6 компьютеров.
- 1977 Seymour Cray: у Cray-1 будет ~100 клиентов.
- 1980 IBM: максимум ~50 Cray-class компьютеров в год.
Реальность: в кармане мощность многих Cray (Cray-1 — 160 MFLOPS, Cray-2 — 1.9 GFLOPS).

**EN:** Howard Aiken said that the USA will need at most 6 computers; Seymour Cray said the Cray-1 will attract only 100 clients in the world; an IBM study said about 50 Cray-class computers could be sold at most in a year. Reality: how much Cray processing power do we currently carry in our pocket? Cray-1 had a peak performance of 160 megaflops, Cray-2 of 1.9 gigaflops.

</details>

<details>
<summary><b>Q:</b> Сформулируйте Moore's law (1965 и уточнение 1975). / *State Moore's law (1965 and the 1975 refinement).*</summary>

- 1965: число switches (транзисторов) на чипе удваивается примерно **каждый год**.
- 1975: удваивается **каждые два года**.

**EN:** 1965: the number of switches doubles approximately every year. 1975 refinement: the number of switches on a CPU doubles every second year.

</details>

<details>
<summary><b>Q:</b> Описывает ли Moore's law рост тактовой частоты или производительности приложений? / *Does Moore's law describe clock speed or application performance?*</summary>

Нет. Moore's law — про **плотность интеграции** (число транзисторов), а не про clock speed и не про application performance.

**EN:** No. Moore's law concerns integration density - not clock speed or application performance.

</details>

<details>
<summary><b>Q:</b> Thought experiment: цикл <code>z[i]=x[i]+y[i]</code> на $10^{12}$ итераций за 1 с. Каково допустимое среднее расстояние до ячейки памяти? / *Thought experiment: what average distance to a memory cell is allowed?*</summary>

$3\cdot10^{12}$ обращений к памяти; сигнал идёт со скоростью света:
$$r = \frac{3\cdot10^8 \cdot 1}{3\cdot10^{12}} = 10^{-4}\,\text{м}$$

**EN:** The loop makes $3\cdot10^{12}$ memory accesses. Assuming that data is traveling with the speed of light, for finishing the operation in 1 second the average distance of a memory cell must be $10^{-4}$ m.

</details>

<details>
<summary><b>Q:</b> Продолжение thought experiment: какой получается размер ячейки памяти и какой вывод? / *What memory cell size results, and what is the conclusion?*</summary>

Ребро ячейки $\approx \frac{2\cdot10^{-4}}{\sqrt{3\cdot10^{12}}} \approx 10^{-10}$ м — размер атома. Вывод: последовательный процессор так не ускорить; power, memory и communication constraints — главные причины перехода к параллельным вычислениям.

**EN:** With typical computer memory as a rectangular mesh, the length of each edge would be about $10^{-10}$ m - the size of a small atom. Power, memory and communication constraints are major reasons computing became increasingly parallel.

</details>

<details>
<summary><b>Q:</b> Сколько байт памяти перемещает одна итерация <code>z[i]=x[i]+y[i]</code> в FP64 и сколько всего для $10^{12}$ итераций? / *How many bytes does one FP64 iteration move, and how many in total?*</summary>

2 load + 1 store по 8 байт = **24 байта** на итерацию → ~**24 TB** memory traffic за $10^{12}$ итераций.

**EN:** With FP64 data, two loads and one store move at least 24 bytes per iteration: $10^{12}$ iterations imply approximately 24 TB of memory traffic.

</details>

<details>
<summary><b>Q:</b> Приведите пример concurrency и parallelism на многополосном перекрёстке. / *Give an example of concurrency and parallelism at a multi-lane crossroad.*</summary>

- Parallelism: машины на разных полосах в одном направлении едут одновременно.
- Concurrency: светофор по очереди пропускает конфликтующие потоки через общий ресурс (перекрёсток), и все потоки делают прогресс в перекрывающиеся периоды.

**EN:** Parallelism: cars in different lanes of the same direction move simultaneously. Concurrency: the traffic light lets conflicting flows take turns through the shared crossroad, so all flows make progress during overlapping periods. **[доп.]**

</details>
