# Parallel Computing 2026 — экзаменационные темы

Официальный список тем: [Parallel Computing 2026 exam topics.txt](Parallel%20Computing%202026%20exam%20topics.txt). Процедура: [exam procedure](Parallel%20Computing%202026%20exam%20procedure.md) — устно у доски, оценивают Knowledge, Understanding, Presentation и **Written content on board** (keywords, formulas, drawings/diagrams).

В каждой теме: **Доска** — схема того, что написать/нарисовать, пример с числами, порядок рассказа и вероятные вопросы из зала; **Ответ** — текст на английском и ключевые пункты. Номера слайдов = страницы `slides/lecture-slides.pdf`, ссылки открывают PDF на нужной странице; «Выжимка» и «Карточки» ведут в раздел [parallel_exam.html](parallel_exam.html). **[доп.]** — не со слайдов.

## 1. Parallel/Concurrent/Distributed Computing - motivation; History of Computing; Experts' predictions; Moore's Law.

**Слайды:** [lecture-slides.pdf, 4–11](slides/lecture-slides.pdf#page=4) · **Выжимка:** [01 · Concurrency vs parallelism vs distributed](parallel_exam.html#l01-h2), [01 · History of computing](parallel_exam.html#l01-h3), [01 · Moore's law](parallel_exam.html#l01-h5), [01 · Thought experiment](parallel_exam.html#l01-h6) · **Карточки:** [01](parallel_exam.html#l01-cards)

<details>
<summary>Доска</summary>

<div class="board">

<div class="board-head">Why Parallel? · History · Predictions · Moore's Law</div>

<div class="board-kw"><b>Keywords:</b> concurrent · parallel · distributed · Babbage · Lovelace · Menabrea 1842 · Richardson 1922 "forecast factory" · ENIAC 1945 · eras · Aiken · Cray-1 · Moore's law = density, NOT clock · power / memory / communication limits</div>

$$\text{Moore: transistors} \times 2 \text{ every year (1965)} \;\to\; \times 2 \text{ every 2 years (1975)}$$

$$r \le \frac{c}{3\cdot10^{12}\ \text{accesses/s}} = \frac{3\cdot10^{8}}{3\cdot10^{12}} = 10^{-4}\ \text{m}$$

<div class="board-sub">Concurrent ⊃ parallel; distributed overlaps both</div>

<svg class="bd" viewBox="0 0 600 200" width="600" role="img" aria-label="Concurrent contains parallel, distributed overlaps both"><rect class="box" x="10" y="10" width="420" height="176" rx="6"/><text class="tb" x="24" y="34">concurrent</text><text class="ts" x="24" y="52">overlapping progress, 1 core is enough</text><text class="ts" x="24" y="70">e.g. async web server</text><rect class="box3" x="30" y="86" width="250" height="86" rx="6"/><text class="tb" x="44" y="110">parallel</text><text class="ts" x="44" y="128">simultaneous execution</text><text class="ts" x="44" y="146">e.g. GPU kernel</text><rect class="dash" x="230" y="62" width="360" height="130" rx="6"/><text class="tb" x="446" y="86">distributed</text><text class="ts" x="446" y="104">networked nodes</text><text class="ts" x="446" y="120">+ messages</text></svg>

<div class="board-sub">History: parallelism is older than computers</div>

| step | what | idea |
|---|---|---|
| abacus | first tool | |
| Babbage | Difference / Analytical engine (1837) | mechanical computer |
| Lovelace | first program | |
| Menabrea 1842 | parallel extension of the Analytical engine | independent commands at the same time |
| Richardson 1922 | "forecast factory", 64 000 human computers | each computes one weather region |
| ENIAC 1945 | electronic computer | |

**Eras:** mainframes → minis → PCs → parallel computers → clusters / grids → cloud → quantum?

<div class="board-sub">Experts' predictions</div>

| who | prediction |
|---|---|
| Aiken 1947 | USA needs ~6 computers |
| Cray 1977 | ~100 customers for Cray-1 (160 MFLOPS) |
| IBM 1980 | ~50 Cray per year |

<div class="board-sub">Conclusion</div>

memory cell ~ size of an atom ⇒ **power + memory + communication limits ⇒ go parallel**

</div>

**Пример на доске:** мысленный эксперимент (слайд 11), по шагам. Цикл `z[i] = x[i] + y[i]`, $10^{12}$ итераций за 1 с:

| step | computation | result |
|---|---|---|
| accesses | $10^{12}$ iterations × (2 loads + 1 store) | $3\cdot10^{12}$ accesses in 1 s |
| time per access | $1/(3\cdot10^{12})$ s | each access ≤ $3.3\cdot10^{-13}$ s |
| light distance | $3\cdot10^{8}\ \text{m/s} \cdot \frac{1}{3\cdot10^{12}}\ \text{s}$ | $10^{-4}$ m (max distance) |
| traffic | $10^{12} \cdot 24$ B (FP64) | $24\cdot10^{12}$ B = 24 TB |
| mesh | ~$10^{12}$ cells, $10^{6}$ per edge | $10^{-4}/10^{6} = 10^{-10}$ m = atom |

Плюс к закону Мура: удвоение каждые 2 года ⇒ за 20 лет $2^{10} = 1024$ раза больше транзисторов, но частота при этом не обязана расти.

**Порядок рассказа:**
1. пишу три слова и рисую вложенные области → говорю определения concurrency / parallelism / distributed и примеры (web server, GPU kernel).
2. пишу цепочку истории → говорю, что параллелизм старше компьютеров: Menabrea, «forecast factory» Richardson.
3. пишу эпохи и предсказания Aiken / Cray → говорю, что эксперты сильно ошибались.
4. пишу Moore 1965 / 1975 → подчёркиваю: integration density, не clock speed.
5. считаю мысленный эксперимент → вывод: ячейка памяти размером с атом ⇒ нужно идти в параллелизм.

**Вероятные вопросы:**
- *Is every concurrent program parallel?* — No: concurrency only needs overlapping progress, e.g. time-slicing on one core; parallelism needs simultaneous execution on several units.
- *If Moore's law still holds, why did clock speed stop growing?* — Moore's law is about transistor density; frequency hit the power wall around the mid-2000s, so the extra transistors went into more cores (topic 4).
- *What does the thought experiment say about the memory wall?* — Even at light speed data cannot reach one processor fast enough, so data must be spread across many processors near their memory (links to topic 9 and topic 13).

</details>

<details>
<summary>Ответ</summary>

**EN (to say at the exam):** Concurrency means that several tasks make progress during overlapping periods of time; simultaneous execution is not required. Parallelism means that several operations execute simultaneously, and distributed computing means that components on networked computers coordinate, usually through messages; for example, an asynchronous web server is concurrent but not necessarily parallel, and a GPU kernel is parallel but not distributed. Parallel computing is older than electronic computers: Menabrea described a parallel extension of Babbage's analytical engine where independent commands could be executed simultaneously, and in 1922 Lewis Fry Richardson proposed a "forecast factory" of 64,000 human computers calculating different regions of the weather in parallel. Computing went through the mainframe era, minis, PCs, parallel computers, clusters and grids, and the cloud computing era, with quantum computers as a possible next step. Experts' predictions were badly wrong: Aiken allegedly said the USA would need about six computers, and Cray expected only about 100 customers for the Cray-1, which had a peak of 160 megaflops, while today we carry more power in our pocket. Moore's law says that the number of switches on a chip doubles approximately every year (1965), refined in 1975 to every second year; it concerns integration density, not clock speed or application performance. The thought experiment shows why we must go parallel: adding 10^12 pairs of numbers in one second at the speed of light means each memory cell must be within 10^-4 m, so a memory cell would have the size of an atom. Power, memory and communication constraints are the major reasons computing became increasingly parallel.

**Ключевые пункты:**
- Concurrency — прогресс в перекрывающиеся периоды (можно на одном ядре); parallelism — одновременное выполнение; distributed — узлы в сети + messages.
- Concurrent ⊃ Parallel; distributed пересекается с ними. Async web server — concurrent, не обязательно parallel; GPU kernel — parallel, не distributed.
- История: abacus → Babbage (Difference engine, Analytical engine 1837) → Ada Lovelace (первая программа) → Menabrea 1842 (параллельное расширение) → Richardson 1922 (64 000 human computers) → ENIAC 1945.
- Эпохи: mainframes → minis → PCs → parallel computers → clusters/grids → cloud → quantum?
- Предсказания: Aiken 1947 (6 компьютеров), Cray 1977 (~100 клиентов), IBM 1980 (~50 Cray в год). Cray-1 160 MFLOPS, Cray-2 1.9 GFLOPS.
- Moore 1965: удвоение числа switches каждый год; 1975: каждые 2 года. Про integration density, не про clock speed.
- Thought experiment: $3\cdot10^{12}$ обращений, ~24 TB трафика; $r = 3\cdot10^8 / 3\cdot10^{12} = 10^{-4}$ м, ребро ячейки ~$10^{-10}$ м — размер атома.
- Вывод: power, memory, communication constraints ⇒ параллелизм.

</details>

## 2. The main reasons why computer simulation is needed.

**Слайды:** [lecture-slides.pdf, 13–15](slides/lecture-slides.pdf#page=13) · **Выжимка:** [02 · Computer simulation](parallel_exam.html#l02-h2) · **Карточки:** [02](parallel_exam.html#l02-cards)

<details>
<summary>Доска</summary>

<div class="board">

<div class="board-head">Why Simulate? · Why Simulation Needs HPC</div>

<div class="board-kw"><b>Keywords:</b> cannot be reproduced · dangerous / destructive · ethically constrained · HIGH COST · TIME FACTOR · SCALE OF THE PROBLEM · LIGO · deadline · ensembles · optimisation · data volume · multiphysics / multiscale</div>

$$36\,M_\odot + 29\,M_\odot \;\to\; \approx 62\,M_\odot + \approx 3\,M_\odot \text{ in gravitational waves}$$

<div class="board-sub">Why simulate instead of a real experiment</div>

| reason | example |
|---|---|
| cannot be reproduced | black holes (LIGO), Earth core |
| dangerous / destructive | crash tests, explosions, reactor accidents |
| ethically constrained | patients, ecosystems |
| HIGH COST | aircraft, ships, oil platforms |
| TIME FACTOR (too slow / too fast) | geology, climate / molecules |
| SCALE OF THE PROBLEM | fjords, heart, brain, economy |

<div class="board-sub">Why simulation needs HPC</div>

| need | meaning |
|---|---|
| scale & resolution | $10^{9}$ cells / particles / unknowns |
| deadline | forecast must come before the weather |
| ensembles & uncertainty | 10 … 1000s of runs |
| optimisation | many candidate designs |
| data volume & velocity | huge input / output streams |
| multiphysics / multiscale | coupled models, e.g. the fjord |

<div class="board-sub">Multiphysics coupling: fish in a fjord</div>

<svg class="bd" viewBox="0 0 640 60" width="640" role="img" aria-label="Fjord model chain: sediments, salinity, currents, plankton, fish"><rect class="box" x="10" y="12" width="100" height="34" rx="4"/><text class="t tc" x="60" y="34">sediments</text><rect class="box" x="140" y="12" width="100" height="34" rx="4"/><text class="t tc" x="190" y="34">salinity</text><rect class="box" x="270" y="12" width="100" height="34" rx="4"/><text class="t tc" x="320" y="34">currents</text><rect class="box" x="400" y="12" width="100" height="34" rx="4"/><text class="t tc" x="450" y="34">plankton</text><rect class="box3" x="530" y="12" width="100" height="34" rx="4"/><text class="t tc" x="580" y="34">fish</text><line class="arr" x1="110" y1="29" x2="138" y2="29"/><line class="arr" x1="240" y1="29" x2="268" y2="29"/><line class="arr" x1="370" y1="29" x2="398" y2="29"/><line class="arr" x1="500" y1="29" x2="528" y2="29"/></svg>

</div>

**Пример на доске:** LIGO (слайды 13–15):

- «36 M☉ + 29 M☉ → ~62 M☉, ~3 M☉ ушло в gravitational waves».
- Эксперимент повторить нельзя ⇒ сигнал сравнивают с численными решениями для разных масс и спинов ⇒ нужен ensemble симуляций.

Для «deadline» — отсылка к цифрам из темы 4 (погода на 48 ч, $1.152\cdot10^{16}$ flop):

| machine | time | verdict |
|---|---|---|
| 1 GFLOP/s | 133 days | useless |
| 1 TFLOP/s | 3.2 hours | in time |

**Порядок рассказа:**
1. пишу таблицу «why simulate» → говорю пять причин с примером на каждую.
2. обвожу категории слайда (cannot be reproduced, HIGH COST, TIME FACTOR, SCALE) → говорю, что это та же классификация.
3. пишу LIGO-числа → говорю, что Вселенную не перезапустить, нужны численные методы.
4. пишу список «why HPC» → говорю, что симуляция сама по себе требует HPC.
5. рисую цепочку фьорда → говорю про multiphysics coupling; заканчиваю цифрами погоды (deadline).

**Вероятные вопросы:**
- *Why is an ensemble of runs naturally parallel?* — The runs are independent, so they are embarrassingly parallel with coarse granularity and almost no communication (topic 6).
- *Can't we just wait longer for the simulation?* — Not when there is a deadline: a forecast or a risk assessment is worthless after the event (topic 4).
- *Why does multiphysics make parallelisation harder?* — Coupled models exchange data every step and have different costs per region, so communication and load balancing become the bottleneck (topic 19, topic 31).

</details>

<details>
<summary>Ответ</summary>

**EN (to say at the exam):** One of the driving forces for HPC is computer simulation. We simulate rather than perform a real experiment when the experiment is inaccessible or non-repeatable, like black-hole mergers or the Earth's interior; dangerous or destructive, like crashes, explosions or severe reactor accidents; ethically constrained, like treatments on patients or interventions in ecosystems; too expensive, like aircraft, ships and offshore structures; or too slow or too fast to observe directly, like geology, climate or molecular motion. For example, LIGO heard one black-hole merger, but we cannot rerun the universe with different masses and spins, so observations must be interpreted using numerical methods. Simulation in turn needs HPC because of scale and resolution, with billions of cells, particles or unknowns; because of deadlines, since a weather forecast is useful only if delivered in time; because of ensembles and uncertainty, with tens or thousands of related runs; because of optimisation over many candidate designs; because of data volume and velocity; and because of multiphysics and multiscale coupling. A typical scale example is fish in Norwegian fjords: sediments, fresh water and salinity, currents, plankton and fish all have to be coupled.

**Ключевые пункты:**
- Почему симуляция: inaccessible/non-repeatable (чёрные дыры, недра Земли); dangerous/destructive (crash, взрывы, реакторы); ethically constrained; too expensive (самолёты, корабли, нефтяные платформы); too slow / too fast (геология, климат, молекулы).
- Категории на слайдах: cannot be reproduced; HIGH COST; TIME FACTOR; SCALE OF THE PROBLEM.
- LIGO: слияние ~36 и ~29 солнечных масс, ~3 массы Солнца в гравитационные волны.
- Почему симуляции нужен HPC: scale and resolution, deadline, ensembles and uncertainty, optimisation, data volume and velocity, multiphysics/multiscale coupling.
- Примеры scale: фьорды (осадки → солёность → течения → планктон → рыба), модели сердца, мозга, экономики.

</details>

## 3. Examples of HPC Applications

**Слайды:** [lecture-slides.pdf, 16, 12](slides/lecture-slides.pdf#page=16) · **Выжимка:** [02 · HPC applications (in-class 1)](parallel_exam.html#l02-h1), [02 · HPC beyond scientific simulation](parallel_exam.html#l02-h3), [02 · Weather forecast example](parallel_exam.html#l02-h5) · **Карточки:** [02](parallel_exam.html#l02-cards)

<details>
<summary>Доска</summary>

<div class="board">

<div class="board-head">HPC Applications · In-class #1 Template</div>

<div class="board-kw"><b>Keywords:</b> modelling · simulation · design · signal processing · geology · oil reservoir · Monte Carlo risk / option pricing · crash tests · LLMs · security · cryptography · "data, security, AI" · units of work · domain decomposition · ECMWF</div>

$$4\cdot10^{9}\ \text{points} \times 2880\ \text{steps} \times 10^{3}\ \text{flop} \approx 1.15\cdot10^{16}\ \text{flop}$$

<div class="board-sub">Application areas</div>

| group | examples |
|---|---|
| science | modelling, simulation, design, signal processing, engineering, geology, tectonics |
| commercial | oil reservoir simulation, Monte Carlo risk / option pricing, global economy, car crash tests, aircraft |
| computer systems | LLMs, security (network attacks), cryptography, autonomous / embedded systems ⇒ **"data, security, AI"** |

<div class="board-sub">In-class #1: weather forecast, Europe 48 h</div>

| question | answer |
|---|---|
| 1. problem? | PDE over 3-D space + time |
| 2. units of work? | mesh regions (domain decomposition) |
| 3. quantitative scale? | $4\cdot10^{9}$ points × 2880 steps × $10^{3}$ flop = $1.15\cdot10^{16}$ flop |
| 4. why not 1 computer? | 1 GFLOP/s: 133 days; 1 TFLOP/s: 3.2 h |
| 5. source | ECMWF (IFS + AIFS) |

<div class="board-sub">Units of work = mesh regions</div>

<svg class="bd" viewBox="0 0 520 200" width="520" role="img" aria-label="Weather mesh split into four subdomains P0 to P3"><rect class="box" x="20" y="20" width="120" height="80"/><rect class="box2" x="140" y="20" width="120" height="80"/><rect class="box3" x="20" y="100" width="120" height="80"/><rect class="hl" x="140" y="100" width="120" height="80"/><line class="dash" x1="60" y1="20" x2="60" y2="180"/><line class="dash" x1="100" y1="20" x2="100" y2="180"/><line class="dash" x1="180" y1="20" x2="180" y2="180"/><line class="dash" x1="220" y1="20" x2="220" y2="180"/><line class="dash" x1="20" y1="60" x2="260" y2="60"/><line class="dash" x1="20" y1="140" x2="260" y2="140"/><text class="tb tc" x="80" y="45">P0</text><text class="tb tc" x="200" y="45">P1</text><text class="tb tc" x="80" y="125">P2</text><text class="tb tc" x="200" y="125">P3</text><text class="tb" x="284" y="50">domain decomposition</text><text class="ts" x="284" y="72">1 subdomain = 1 unit of work</text><text class="ts" x="284" y="94">neighbours exchange boundaries</text><text class="ts" x="284" y="130">Richardson 1922: 64 000 human</text><text class="ts" x="284" y="148">computers, one region each</text><text class="ts" x="284" y="166">→ same idea as today</text></svg>

</div>

**Пример на доске:** заполненный шаблон in-class #1 (слайд 12) для прогноза погоды, с проверкой арифметики:

- $4\cdot10^{9} \cdot 2880 \cdot 10^{3} = 1.152\cdot10^{16}$ flop
- 1 GFLOP/s: $1.152\cdot10^{16} / 10^{9} = 1.152\cdot10^{7}$ s; $/\,86\,400$ ⇒ **133 days**
- 1 TFLOP/s: $1.152\cdot10^{16} / 10^{12} = 1.152\cdot10^{4}$ s; $/\,3600$ ⇒ **3.2 h**

**Порядок рассказа:**
1. пишу три группы приложений → говорю примеры (наука, бизнес, computer systems).
2. обвожу «data, security, AI» → говорю, что HPC уже не только научные симуляции.
3. пишу пять вопросов in-class #1 → говорю, что ответ на каждый нужен для любого приложения.
4. заполняю шаблон погодой и считаю 133 дня / 3.2 ч → вывод: deadline требует параллельной машины.
5. связываю с Richardson: регионы сетки = units of work.

**Вероятные вопросы:**
- *Which of these applications is embarrassingly parallel?* — Monte Carlo risk analysis and option pricing: independent samples, one reduction at the end (topic 6).
- *How are mesh regions mapped to processors in the weather code?* — By data/domain decomposition: each process owns a subdomain and exchanges boundary values with neighbours (topic 25, topic 31).
- *Why are LLMs an HPC application?* — Training is dense linear algebra over huge data, run on thousands of GPUs with high-bandwidth interconnects, i.e. exactly the hybrid architecture of topic 13.

</details>

<details>
<summary>Ответ</summary>

**EN (to say at the exam):** HPC applications include modelling, simulation, design, signal processing, engineering, geology and tectonics. Beyond traditional scientific simulation there are commercial applications: in the oil industry reservoir simulation, Monte Carlo risk analysis and option pricing, global economy modelling, crash tests in the car industry, and the design of modern aircraft. In computer systems HPC is used for large language models, computer security such as discovery of network attacks, cryptography, and HPC-assisted design, training and verification of autonomous and embedded systems; the slide summarises this as "data, security and AI". In-class exercise 1 asked us to choose one HPC application and say what problem is solved, what units of work run in parallel, give one quantitative result, and explain why one ordinary computer is insufficient. Take weather forecasting for Europe: we solve a PDE over 3-D space advanced through time; the units of work are the regions of the mesh, as in Richardson's forecast factory. The scale is about 4·10^9 mesh points, 2880 timesteps and about 10^16 flops, which takes 133 days on a gigaflop computer but about 3.2 hours on a teraflop machine. So one ordinary computer is insufficient because the result is needed before the deadline.

**Ключевые пункты:**
- Области: modeling, simulation, design, signal processing, engineering, geology, tectonics.
- Commercial: oil reservoir simulation, Monte Carlo risk analysis / option pricing, global economy, car crash-tests, aviation.
- Computer systems: LLMs, computer security, cryptography, design/training/verification автономных систем ⇒ «data, security and AI».
- **In-class #1 (вопрос):** выбрать HPC-приложение: 1) какая задача; 2) какие units of work параллельны; 3) количественный масштаб; 4) почему одного компьютера мало; 5) источник.
- **In-class #1 (ответ, пример):** прогноз погоды для Европы на 48 ч: PDE в 3D; параллельно — области сетки (domain decomposition); $4\cdot10^9$ точек × 2880 шагов × $10^3$ flop ≈ $1.15\cdot10^{16}$ flop; 1 GFLOP/s → 133 дня, 1 TFLOP/s → 3.2 ч; нужен deadline ⇒ один компьютер не годится. Источник — ECMWF (оперирует IFS и AIFS).

</details>

## 4. FLOPS and goals, and how parallel computers help to achieve these? Computer hardware developments.

**Слайды:** [lecture-slides.pdf, 17–21](slides/lecture-slides.pdf#page=17) · **Выжимка:** [02 · FLOPS scale](parallel_exam.html#l02-h4), [02 · Weather forecast example](parallel_exam.html#l02-h5), [02 · AI and weather forecast](parallel_exam.html#l02-h6), [02 · Every computer is parallel](parallel_exam.html#l02-h7) · **Карточки:** [02](parallel_exam.html#l02-cards)

<details>
<summary>Доска</summary>

<div class="board">

<div class="board-head">FLOPS · Weather Forecast · Hardware Trends</div>

<div class="board-kw"><b>Keywords:</b> FLOPS = floating-point operations per second · Giga · Tera · Peta · Exa (TOP500 #1) · Zetta · Yotta · mesh step h · time step τ · GraphCast · AIFS / IFS · K. Rupp 50-year plot · frequency / power plateau ~2005 · parallelism, not clock</div>

$$\text{work} = \underbrace{4\cdot10^{9}}_{\text{points}} \times \underbrace{2880}_{\text{steps}} \times \underbrace{10^{3}}_{\text{flop/point}} = 1.152\cdot10^{16}\ \text{flop}$$

<div class="board-sub">FLOPS scale</div>

| prefix | FLOP/s | where |
|---|---|---|
| — | $10^{2}$ | first computers |
| Giga | $10^{9}$ | desktop |
| Tera | $10^{12}$ | old supercomputers, GPU |
| Peta | $10^{15}$ | clusters |
| Exa | $10^{18}$ | TOP500 #1 (now) |
| Zetta | $10^{21}$ | goal |
| Yotta | $10^{24}$ | goal |

<div class="board-sub">Weather Europe 48 h, 0–20 km</div>

| quantity | value |
|---|---|
| volume | $5000 \times 4000 \times 20 = 4\cdot10^{8}$ km³ |
| mesh | $h_{xy} = 1$ km, $h_z = 0.1$ km ⇒ 10 points / km³ |
| points | $4\cdot10^{8} \cdot 10 = 4\cdot10^{9}$ |
| steps | $48 \cdot 60 = 2880$ ($\tau = 1$ min) |
| 1 GFLOP/s | $1.152\cdot10^{7}$ s = **133 days** |
| 1 TFLOP/s | $1.152\cdot10^{4}$ s = **3.2 h** |

<div class="board-sub">Hardware trend, 50 years (K. Rupp), log scale</div>

<svg class="bd" viewBox="0 0 520 240" width="520" role="img" aria-label="Transistors grow exponentially, frequency and power plateau around 2005, cores rise"><line class="ln" x1="50" y1="20" x2="50" y2="210"/><line class="ln" x1="50" y1="210" x2="400" y2="210"/><text class="ts" x="10" y="24">log</text><text class="ts tc" x="50" y="228">1970</text><text class="ts tc" x="295" y="228">~2005</text><text class="ts tc" x="400" y="228">2020</text><line class="dash" x1="295" y1="20" x2="295" y2="210"/><polyline class="arr" points="50,195 400,30"/><text class="t" x="408" y="34">transistors</text><polyline class="ln" points="50,170 295,82 400,80"/><text class="t" x="408" y="84">frequency</text><polyline class="dash" points="50,185 295,102 400,100"/><text class="ts" x="408" y="104">power</text><polyline class="arr-r" points="50,204 295,204 400,130"/><text class="tr" x="408" y="134">cores</text></svg>

⇒ performance now comes from **PARALLELISM**, not clock

</div>

**Пример на доске:** уточнение сетки (слайд 19), по шагам:

| change | effect |
|---|---|
| $h_{xy}$: 1 km → 0.1 km | points × 10 × 10 = **×100** |
| $\tau$: 60 s → 10 s | steps **×6** |
| total | work **×600**: 3.2 h · 600 = 1920 h = **80 days** (on 1 TFLOP/s) |

Вывод слайда: «change $\tau$ and $h$ and you are unsatisfied again».

**Порядок рассказа:**
1. пишу шкалу FLOPS → говорю, где мы сейчас (Exa) и цели (Zetta, Yotta).
2. считаю погоду: точки × шаги × flop → 133 дня против 3.2 ч.
3. уточняю $h$ и $\tau$ → ×600, 80 дней: потребности растут быстрее возможностей.
4. упоминаю AI (GraphCast, AIFS рядом с IFS) → HPC всё равно нужен.
5. рисую график Rupp → transistors растут, частота и мощность на плато ⇒ параллелизм.

**Вероятные вопросы:**
- *Why did frequency stop growing while transistors did not?* — Power grows with frequency, so above ~4 GHz chips overheat; the extra transistors are spent on more cores and wider SIMD (topic 5, topic 11).
- *Does 1000x more FLOPS mean 1000x faster forecast?* — Only if the code scales; serial parts and communication limit speedup (Amdahl, topic 17), and weather codes are often memory-bound (topic 9).
- *Has AI removed the need for HPC in forecasting?* — No: models like GraphCast are trained on HPC-produced reanalysis data, and ECMWF runs AIFS alongside the physics-based IFS.

</details>

<details>
<summary>Ответ</summary>

**EN (to say at the exam):** FLOPS means floating-point operations per second. The first computers did about a hundred flops, a desktop does gigaflops, past supercomputers and modern desktop GPUs do teraflops, the fastest clusters petaflops, and the TOP500 leader is in the exaflops range; the next goals are zettaflops and yottaflops. Parallel computers help reach these goals, as the weather-forecast example shows: a 48-hour forecast for Europe from sea level up to 20 km needs a PDE solved over about 4·10^9 mesh points and 2880 one-minute timesteps, which is about 1.15·10^16 flops. On a gigaflop computer this takes 1.15·10^7 seconds, about 133 days, which is useless for a forecast, but with teraflops it takes about 3.2 hours. If we reduce the mesh step to 0.1 km and the timestep to 10 seconds, the time grows from 3.2 hours to 80 days, so the needs of science grow faster than the available possibilities: we only need to change tau and h to be unsatisfied again. A different approach is AI forecasting: GraphCast performs learned message passing on a multiresolution spherical graph and complements the PDE calculation, and ECMWF runs its AIFS model alongside the physics-based IFS. The hardware trend plot of 50 years of microprocessor data shows that transistor counts keep growing exponentially, but frequency and typical power have flattened since the mid-2000s, single-thread performance grows slowly, and the number of logical cores rises. So further performance comes from parallelism, not from clock speed.

**Ключевые пункты:**
- Шкала: $10^2$ первые компьютеры → Giga (desktop) → Tera (старые суперкомпьютеры / GPU) → Peta (кластеры) → Exa (лидер TOP500) → Zetta → Yotta.
- Погода: $5000\times4000\times20$ км³, шаг 1 км (xy) / 0.1 км (z) ⇒ $4\cdot10^9$ точек; 2880 шагов; $10^3$ flop на точку ⇒ $1.152\cdot10^{16}$ flop.
- 1 GFLOP/s → ~133 дня; 1 TFLOP/s → ~3.2 ч; шаг 0.1 км и 10 с ⇒ ×600 ⇒ 80 дней.
- Мораль: потребности растут быстрее возможностей (меняем $\tau$ и $h$).
- AI: GraphCast (learned message passing) дополняет PDE; ECMWF — AIFS рядом с IFS; HPC всё равно нужен.
- Hardware developments (слайд 21, график K. Rupp): transistors растут экспоненциально; frequency и power — плато с ~2005; single-thread performance растёт медленно; число logical cores растёт.
- Вывод: рост производительности — через параллелизм (power-limited frequency scaling).

</details>

## 5. Parallel Computers & Supercomputers; Top500.

**Слайды:** [lecture-slides.pdf, 22–31](slides/lecture-slides.pdf#page=22) · **Выжимка:** [02 · Every computer is parallel](parallel_exam.html#l02-h7), [02 · HPC systems](parallel_exam.html#l02-h8), [02 · Supercomputers and clusters](parallel_exam.html#l02-h9), [02 · TOP500](parallel_exam.html#l02-h10) · **Карточки:** [02](parallel_exam.html#l02-cards)

<details>
<summary>Доска</summary>

<div class="board">

<div class="board-head">Every Computer Is Parallel · Clusters · TOP500</div>

<div class="board-kw"><b>Keywords:</b> power wall · performance per watt · ILP → SIMD → cores → nodes · Fugaku (48 + 2 cores, 512-bit SVE) · HPC definition · cluster · fast interconnect · Beowulf (NASA 1993–94) · LUMI · TOP500 · HPL / Linpack · Rmax · Rpeak · power (MW)</div>

$$\text{HPL efficiency} = \frac{R_{\max}\ (\text{measured})}{R_{\text{peak}}\ (\text{theoretical})}$$

**HPC** = parallel algorithms + system software + hardware, within constraints of **time, energy or cost**.

<div class="board-sub">Why every computer is parallel · 4 levels</div>

| level | what runs in parallel | example |
|---|---|---|
| ILP | instructions in the pipeline | superscalar core |
| SIMD | one instruction, many data | Fugaku 512-bit SVE |
| cores | threads on a chip | Fugaku 48 + 2 assistant cores |
| nodes | processes over the network | cluster, LUMI |

Why: frequency can't grow · power grows with frequency · parallelism gives throughput and perf/watt.

<div class="board-sub">Cluster = similar nodes + fast network</div>

<svg class="bd" viewBox="0 0 600 190" width="600" role="img" aria-label="Cluster: four nodes on a fast interconnect with storage, scheduler and libraries"><rect class="box" x="20" y="12" width="110" height="50" rx="4"/><text class="tb tc" x="75" y="34">node</text><text class="ts tc" x="75" y="52">CPU + GPU + RAM</text><rect class="box" x="165" y="12" width="110" height="50" rx="4"/><text class="tb tc" x="220" y="34">node</text><text class="ts tc" x="220" y="52">CPU + GPU + RAM</text><rect class="box" x="310" y="12" width="110" height="50" rx="4"/><text class="tb tc" x="365" y="34">node</text><text class="ts tc" x="365" y="52">CPU + GPU + RAM</text><rect class="box" x="455" y="12" width="110" height="50" rx="4"/><text class="tb tc" x="510" y="34">node</text><text class="ts tc" x="510" y="52">CPU + GPU + RAM</text><line class="ln" x1="75" y1="62" x2="75" y2="90"/><line class="ln" x1="220" y1="62" x2="220" y2="90"/><line class="ln" x1="365" y1="62" x2="365" y2="90"/><line class="ln" x1="510" y1="62" x2="510" y2="90"/><rect class="box2" x="20" y="90" width="545" height="34" rx="4"/><text class="t tc" x="292" y="112">fast low-latency interconnect</text><line class="ln" x1="100" y1="124" x2="100" y2="146"/><line class="ln" x1="290" y1="124" x2="290" y2="146"/><line class="ln" x1="492" y1="124" x2="492" y2="146"/><rect class="box3" x="20" y="146" width="160" height="34" rx="4"/><text class="t tc" x="100" y="168">parallel storage</text><rect class="box3" x="210" y="146" width="160" height="34" rx="4"/><text class="t tc" x="290" y="168">scheduler</text><rect class="box3" x="400" y="146" width="185" height="34" rx="4"/><text class="t tc" x="492" y="168">libraries (BLAS, MPI)</text></svg>

Beowulf (NASA 1993–94) … LUMI (Estonia in the consortium)

<div class="board-sub">TOP500 metrics</div>

| metric | meaning |
|---|---|
| benchmark | HPL (Linpack): dense $Ax = b$ |
| Rmax | measured HPL performance |
| Rpeak | theoretical peak |
| Power | MW, gives GFLOPS/W |
| caveat | HPL rank ≠ every app: HPL is compute-bound, real apps are memory / communication-bound |

</div>

**Пример на доске:** in-class #2 для El Capitan (**[доп.]**, данные списков 2024–2025, приблизительно):

| quantity | computation | value |
|---|---|---|
| Rmax | | ~1.74 EFLOP/s |
| Rpeak | | ~2.75 EFLOP/s |
| HPL efficiency | $1.74 / 2.75$ | ≈ 0.63 |
| energy efficiency | $1.74\cdot10^{18} / (3\cdot10^{7}\ \text{W})$, power ~30 MW | ≈ 58 GFLOPS/W |
| Fugaku SVE | 512 bit / 64 bit | 8 FP64 numbers per instruction |

**Порядок рассказа:**
1. пишу «every computer is parallel» и причины → говорю про power wall.
2. пишу 4 уровня параллелизма → пример Fugaku (ядра + SVE).
3. пишу определение HPC и рисую кластер → говорю про Beowulf и LUMI.
4. пишу Rmax / Rpeak / power → объясняю HPL и TOP500.
5. считаю Rmax/Rpeak для El Capitan → вывод: HPL rank не предсказывает производительность любого приложения.

**Вероятные вопросы:**
- *Why is Rmax/Rpeak far below 1 for GPU systems?* — Peak assumes every unit does an FMA every cycle; real HPL loses time on communication, memory traffic and panel factorisation, and GPU systems have huge peak relative to bandwidth (topic 9).
- *Which benchmark better reflects memory-bound applications?* — HPCG (sparse, memory-bound) or Graph500; HPL is just one benchmark (topic 32).
- *Which architecture class is a cluster like LUMI?* — Hybrid distributed-shared memory: shared memory inside a node, message passing between nodes (topic 13).

</details>

<details>
<summary>Ответ</summary>

**EN (to say at the exam):** Every computer today is a parallel computer: parallelism is present in the deep processor microarchitecture, in multiple cores, in several multicore processors and in graphics processors. The reasons are that it is impossible to further increase processor and memory frequencies, power consumption rises with frequency while energy efficiency decreases, and parallelism provides greater throughput and performance per watt when frequency scaling is power-limited. We distinguish four levels of parallelism: instruction-level, SIMD or data-level, core-level and node-level; for example, a Fugaku chip has 48 plus 2 assistant cores with 512-bit SVE vectors. High-performance computing is the use of parallel algorithms, system software and computing hardware to solve computationally or data-intensive problems within constraints of time, energy or cost. Typical HPC systems combine many CPU and GPU units, high-bandwidth memory, low-latency interconnects, parallel storage, schedulers and optimised numerical libraries. A computer cluster is a set of similar computing nodes connected with a fast network; the first were Beowulf clusters, after a NASA project in 1993–94. A modern example is LUMI, of which Estonia is a consortium member. The TOP500 list ranks supercomputers by the HPL (Linpack) benchmark and reports Rmax, Rpeak and power. In in-class exercise 2 the key point is that the HPL rank does not predict performance for every application, because HPL is dense, compute-bound linear algebra, while many real applications are memory-bound or communication-bound.

**Ключевые пункты:**
- Every computer is parallel: microarchitecture, cores, multicore processors, GPU; multiple functional units, execution units, hardware threads.
- Причины: частоты не растут; power растёт с частотой; parallelism ⇒ throughput и performance per watt.
- 4 уровня: instruction-level, SIMD/data-level, core-level, node-level (пример Fugaku).
- HPC — определение «within constraints of time, energy or cost»; дорого, cutting edge, со временем commodity.
- Cluster: похожие узлы + быстрая сеть; Beowulf (NASA 1993–94). IBM Blue Gene (Mira): #3 в 2012. LUMI — Эстония в консорциуме, №11 в списке июня 2026.
- TOP500: HPL/Linpack, Rmax (измеренная), Rpeak (теоретическая), power; статистика perfdevel / overtime / treemaps.
- **In-class #2 (вопрос):** система из TOP10: rank/site/application; CPU/GPU и interconnect; cores, Rmax, Rpeak, power; Rmax/Rpeak; trade-off; почему HPL rank не предсказывает всё.
- **In-class #2 (ответ, пример):** **[доп.]** El Capitan (LLNL, США, ядерное оружие / stockpile simulation): AMD MI300A APU (CPU+GPU в одном пакете, общая HBM), HPE Slingshot-11; по спискам 2024–2025 Rmax ≈ 1.74 EFLOP/s, Rpeak ≈ 2.75 EFLOP/s ⇒ Rmax/Rpeak ≈ 0.63, ~30 MW. Trade-off: GPU/APU дают много flops на ватт, но код надо портировать. HPL — dense, compute-bound; реальные приложения — memory/communication-bound ⇒ rank ≠ производительность любого приложения.

</details>

## 6. Factors that are to be considered to be able to parallelise computations. Granularity.

**Слайды:** [lecture-slides.pdf, 32–35](slides/lecture-slides.pdf#page=32) · **Выжимка:** [03 · Serial vs parallel computing](parallel_exam.html#l03-h1), [03 · Conditions for parallelisation](parallel_exam.html#l03-h2), [03 · Granularity](parallel_exam.html#l03-h3) · **Карточки:** [03](parallel_exam.html#l03-cards)

<details>
<summary>Доска</summary>

<div class="board">

<div class="board-head">Conditions for Parallelisation · Granularity</div>

<div class="board-kw"><b>Keywords:</b> serial = one instruction stream · is the order of instructions fixed? · discrete parts · simultaneous execution · control / coordination · less time than 1 resource · granularity · synchronisation points · fine / coarse grain · computation-to-communication ratio · load balance · embarrassingly parallel</div>

$$\text{granularity} \sim \frac{T_{\text{computation}}}{T_{\text{communication}}} \quad \text{between synchronisation points}$$

**Serial:** A → B → C → D — one instruction stream, 1 CPU. **Key question:** is the order of instructions fixed?

<div class="board-sub">Parallel: problem → parts → instructions → CPUs + coordination</div>

<svg class="bd" viewBox="0 0 610 160" width="610" role="img" aria-label="Problem split into three parts, each on its own CPU, with coordination"><rect class="box2" x="10" y="62" width="90" height="36" rx="4"/><text class="tb tc" x="55" y="85">problem</text><rect class="box" x="150" y="12" width="200" height="36" rx="4"/><text class="t tc" x="250" y="35">part 1: a1 a2 a3</text><rect class="box" x="150" y="62" width="200" height="36" rx="4"/><text class="t tc" x="250" y="85">part 2: b1 b2 b3</text><rect class="box" x="150" y="112" width="200" height="36" rx="4"/><text class="t tc" x="250" y="135">part 3: c1 c2 c3</text><line class="arr" x1="100" y1="72" x2="148" y2="34"/><line class="arr" x1="100" y1="80" x2="148" y2="80"/><line class="arr" x1="100" y1="88" x2="148" y2="126"/><rect class="box3" x="390" y="12" width="80" height="36" rx="4"/><text class="t tc" x="430" y="35">CPU 1</text><rect class="box3" x="390" y="62" width="80" height="36" rx="4"/><text class="t tc" x="430" y="85">CPU 2</text><rect class="box3" x="390" y="112" width="80" height="36" rx="4"/><text class="t tc" x="430" y="135">CPU 3</text><line class="arr" x1="350" y1="30" x2="388" y2="30"/><line class="arr" x1="350" y1="80" x2="388" y2="80"/><line class="arr" x1="350" y1="130" x2="388" y2="130"/><rect class="box2" x="495" y="12" width="100" height="136" rx="4"/><text class="ts tc" x="545" y="76">control /</text><text class="ts tc" x="545" y="92">coordination</text><line class="dash" x1="470" y1="30" x2="495" y2="30"/><line class="dash" x1="470" y1="80" x2="495" y2="80"/><line class="dash" x1="470" y1="130" x2="495" y2="130"/></svg>

**Conditions:** split into discrete pieces · many instructions at once · goal = less time than with 1 resource. Automatic parallelisation is hard: no universal strategy.

<div class="board-sub">Granularity: work between synchronisation points</div>

<svg class="bd" viewBox="0 0 600 125" width="600" role="img" aria-label="Fine grain: many short compute blocks with frequent communication; coarse grain: long compute blocks, rare communication"><text class="tb" x="10" y="40">fine</text><rect class="box" x="80" y="22" width="56" height="26"/><rect class="hl" x="136" y="22" width="14" height="26"/><rect class="box" x="150" y="22" width="56" height="26"/><rect class="hl" x="206" y="22" width="14" height="26"/><rect class="box" x="220" y="22" width="56" height="26"/><rect class="hl" x="276" y="22" width="14" height="26"/><rect class="box" x="290" y="22" width="56" height="26"/><rect class="hl" x="346" y="22" width="14" height="26"/><rect class="box" x="360" y="22" width="56" height="26"/><rect class="hl" x="416" y="22" width="14" height="26"/><rect class="box" x="430" y="22" width="56" height="26"/><rect class="hl" x="486" y="22" width="14" height="26"/><rect class="box" x="500" y="22" width="56" height="26"/><rect class="hl" x="556" y="22" width="14" height="26"/><text class="tb" x="10" y="90">coarse</text><rect class="box" x="80" y="72" width="231" height="26"/><text class="t tc" x="195" y="90">compute</text><rect class="hl" x="311" y="72" width="14" height="26"/><rect class="box" x="325" y="72" width="231" height="26"/><text class="t tc" x="440" y="90">compute</text><rect class="hl" x="556" y="72" width="14" height="26"/><text class="ts" x="80" y="118">blue = computation, red = communication / synchronisation, time →</text></svg>

| | fine grain | coarse grain |
|---|---|---|
| comp / comm ratio | low | high |
| load balancing | easy | harder |
| automation | easy (ILP) | harder |
| overhead | more | less |

**Scale:** instruction → SIMD → loop iteration → task → job. Extreme: **EMBARRASSINGLY PARALLEL** (Monte Carlo, many images).

</div>

**Пример на доске:** Monte Carlo для π (как в HW 12, Spark pi) — крайний coarse-grain случай:

- $N = 10^{8}$ random points, $p = 4$ workers.
- Each worker: $2.5\cdot10^{7}$ points, counts hits with $x^2 + y^2 \le 1$ — no communication.
- Then 1 reduce of 4 numbers: $\pi \approx 4 \cdot \text{hits} / N$.
- comp / comm ~ $2.5\cdot10^{7}$ points : 1 message ⇒ very coarse.

Против fine-grain: сумма 16 чисел деревом — на каждом из 4 уровней 1 сложение и 1 обмен ⇒ ratio ~1 (тема 15).

**Порядок рассказа:**
1. рисую serial-цепочку → говорю «single instruction stream», главный вопрос — можно ли менять порядок.
2. рисую разбиение задачи на части → определение parallel computing и условия.
3. пишу «automatic parallelisation is hard» → универсальной стратегии нет.
4. рисую две временные полоски → определение granularity, fine vs coarse, трейд-офф.
5. пишу пример Monte Carlo → embarrassingly parallel.

**Вероятные вопросы:**
- *Why is fine grain easier to load-balance?* — Many small tasks can be redistributed evenly; with few big tasks one slow task leaves others idle (topic 19, topic 28).
- *How does granularity relate to the overheads of topic 14?* — Each synchronisation point costs communication and idling, so finer grain means more overhead per unit of useful work.
- *Is Monte Carlo always perfectly parallel?* — Almost: the only issue is independent random streams, solved by broadcasting a seed and generating in parallel (topic 18).

</details>

<details>
<summary>Ответ</summary>

**EN (to say at the exam):** In serial computing a problem is broken into a series of instructions executed one by one on a single processor, so the program has a single sequential instruction stream. One of the key questions is whether the order of execution of these instructions is fixed, or whether it can be changed so that the end result is the same. Parallel computing is the simultaneous use of multiple compute resources: the problem is broken into discrete parts solved concurrently, each part is a series of instructions, instructions from each part execute simultaneously on different processors, and an overall control and coordination mechanism is employed. To be parallelised, the problem should be able to be broken apart into discrete pieces of work that can be solved simultaneously and to execute multiple instructions at any moment; the objective is to solve it in less time than with a single resource. Parallelisation is sometimes easy but usually not, and it is extremely difficult to develop a universal automatic parallelisation strategy. One of the key factors is granularity: the size of parallelisable, independent parts of the program between synchronisation points. Fine-grain parallelism does little work between communication events, has a low computation-to-communication ratio, is easier to load-balance and to automate, for example ILP. Coarse-grain parallelism does a lot of work between synchronisations, has a high computation-to-communication ratio, is harder to load-balance and to automate, but gives more to gain in the trade-off between available parallelism and overhead. The extreme case is embarrassingly parallel work, like the Monte Carlo method or processing a huge set of images.

**Ключевые пункты:**
- Serial: single sequential instruction stream; цепочка зависимостей A → B → C.
- Ключевой вопрос: фиксирован ли порядок инструкций или его можно менять без изменения результата.
- Parallel computing: части решаются concurrently, инструкции частей — одновременно на разных процессорах, нужен control/coordination.
- Условия: разбиение на discrete pieces of work; несколько инструкций в каждый момент; цель — less time.
- Автоматизация: иногда легко, обычно трудно; универсальной стратегии нет.
- Granularity — размер независимых частей между synchronization points.
- Fine-grain: low computation/communication, легче load balancing и автоматизация (ILP). Coarse-grain: high ratio, труднее балансировать.
- Embarrassingly parallel: Monte Carlo, обработка множества изображений. Шкала: instruction → SIMD → loop iteration → task.

</details>

## 7. Instruction-Level Parallelism (ILP); Overview. Instruction pipelining: structural, data, and control hazard problems.

**Слайды:** [lecture-slides.pdf, 36–45](slides/lecture-slides.pdf#page=36) · **Выжимка:** [03 · Instruction Level Parallelism](parallel_exam.html#l03-h5), [03 · Instruction pipelining](parallel_exam.html#l03-h6), [03 · Pipeline hazards](parallel_exam.html#l03-h7), [03 · Superscalar](parallel_exam.html#l03-h8) · **Карточки:** [03](parallel_exam.html#l03-cards)

<details>
<summary>Доска</summary>

<div class="board">

<div class="board-head">Instruction-Level Parallelism · Pipelining · Hazards</div>

<div class="board-kw"><b>Keywords:</b> ILP · bit → ILP → SIMD → loop → thread → distributed · 5 stages IF ID EX MEM WB · throughput · structural / data / control hazard · stall (bubble) · forwarding · RAW (true) vs WAR, WAW (name) dependences</div>

$$T_{\text{pipelined}} = k + (n-1) \qquad T_{\text{unpipelined}} = k \cdot n$$

<div class="board-sub">k = stages, n = instructions</div>

<div class="board-sub">5-stage pipeline</div>

| cycle | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 |
|---|---|---|---|---|---|---|---|---|
| I1 | IF | ID | EX | MEM | WB | | | |
| I2 | | IF | ID | EX | MEM | WB | | |
| I3 | | | IF | ID | EX | MEM | WB | |
| I4 | | | | IF | ID | EX | MEM | WB |

<div class="board-sub">Hazards</div>

| hazard | question on the board | fix |
|---|---|---|
| structural | "who gets the machine?" | more resources (separate I-cache / D-cache) |
| data (RAW) | "where is my data?" | stall, **forwarding** |
| control | "where do I go next?" | wait, or predict + flush |

</div>

**Пример на доске:** RAW и load-use (слайды 40–43).

<svg class="bd" viewBox="0 0 570 130" width="570" role="img" aria-label="RAW hazard solved by forwarding"><text class="ts tc" x="89" y="16">1</text><text class="ts tc" x="154" y="16">2</text><text class="ts tc" x="219" y="16">3</text><text class="ts tc" x="284" y="16">4</text><text class="ts tc" x="349" y="16">5</text><text class="ts tc" x="414" y="16">6</text><text class="tb" x="14" y="44">I1</text><rect class="box" x="60" y="24" width="58" height="30" rx="4"/><text class="t tc" x="89" y="44">IF</text><rect class="box" x="125" y="24" width="58" height="30" rx="4"/><text class="t tc" x="154" y="44">ID</text><rect class="box2" x="190" y="24" width="58" height="30" rx="4"/><text class="t tc" x="219" y="44">EX</text><rect class="box" x="255" y="24" width="58" height="30" rx="4"/><text class="t tc" x="284" y="44">MEM</text><rect class="box" x="320" y="24" width="58" height="30" rx="4"/><text class="t tc" x="349" y="44">WB</text><text class="ts" x="389" y="44">R1 = R2 + R3</text><text class="tb" x="14" y="108">I2</text><rect class="box" x="125" y="88" width="58" height="30" rx="4"/><text class="t tc" x="154" y="108">IF</text><rect class="box" x="190" y="88" width="58" height="30" rx="4"/><text class="t tc" x="219" y="108">ID</text><rect class="box2" x="255" y="88" width="58" height="30" rx="4"/><text class="t tc" x="284" y="108">EX</text><rect class="box" x="320" y="88" width="58" height="30" rx="4"/><text class="t tc" x="349" y="108">MEM</text><rect class="box" x="385" y="88" width="58" height="30" rx="4"/><text class="t tc" x="414" y="108">WB</text><text class="ts" x="454" y="108">R4 = R1 * R5</text><path class="arr-r" d="M 244 55 C 250 74, 258 72, 266 86"/><text class="tr" x="280" y="76">forwarding EX → EX: no stall</text></svg>

- Без forwarding I2 ждёт WB у I1 → stall (bubble).
- Load-use: `I1: R1 = mem[addr]`, `I2: R2 = R1 + R3` → R1 готов только после MEM ⇒ **1 stall даже с forwarding**.
- Счёт: 4 инструкции, 5 стадий: $5 + 3 = 8$ тактов против $4 \cdot 5 = 20$ без конвейера.


**Порядок рассказа:**
1. пишу уровни параллелизма → ILP — самая мелкая granularity; пример e, f, g.
2. рисую таблицу конвейера → аналогия с конвейером; формула $k + n - 1$.
3. пишу три hazard'а с вопросами-подписями → structural и его решение.
4. рисую RAW со stall и forwarding, затем load-use → «тип инструкции важен, не только зависимость».
5. control hazard: wait vs guess + flush → мост к branch prediction (тема 8).

**Вероятные вопросы:**
- *Why doesn't a deeper pipeline always give more speed?* — More stages mean more instructions in flight, so a misprediction flushes more work and data hazards cost more stall cycles.
- *How does the compiler help with hazards?* — It reorders independent instructions into the stall slots and unrolls loops to expose more independent work.
- *How is pipelining related to pipelining between processes?* — Same idea at a coarser grain: stages work on different items concurrently, throughput set by the slowest stage (topic 22).

</details>

<details>
<summary>Ответ</summary>

**EN (to say at the exam):** Levels of parallelism range from bit-level, through instruction-level, SIMD, loop-level and thread-level, to distributed parallelism. ILP is parallelism with the smallest granularity: a measure of how many instructions of a program can be executed simultaneously; for example, in e = a + b, f = c + d, g = e * f, the first two are independent, so it takes two units of time instead of three. ILP is a challenge for processor designers, with pipelining, register renaming, out-of-order and speculative execution and branch prediction, and for compilers, with reordering, loop unrolling and vectorisation. Instruction pipelining is like a car assembly line: the classic RISC pipeline has five stages, instruction fetch, decode, execute, memory access and write back, so several instructions are in different stages at the same time. A superscalar CPU additionally issues more than one instruction per clock cycle to redundant functional units. An instruction may have to wait because of hazards. A structural hazard means two instructions need the same hardware resource, for example one memory port; it is solved by adding resources such as separate instruction and data caches. A data hazard means an instruction needs a result that is not ready yet, a read-after-write dependency; the processor inserts a bubble, or uses forwarding to send the result directly from one execution unit to the next, although a load-use hazard still needs one stall. A control hazard means the CPU does not yet know which instruction comes next after a branch; it can wait, or guess with branch prediction and flush the pipeline if the guess was wrong. The processor architecture is largely about finding ways to avoid waiting.

**Ключевые пункты:**
- Levels: bit-level → ILP → SIMD/DLP → loop-level → thread/task-level → distributed.
- ILP — наименьшая granularity; пример `e=a+b; f=c+d; g=e*f` ⇒ 2 такта вместо 3.
- CPU: pipelining, register renaming, OoO, speculative execution, branch prediction; compiler: reorder, loop unrolling, vectorisation.
- 5-stage RISC pipeline: IF, ID, EX, MEM, WB (аналогия — сборочный конвейер). Superscalar — >1 инструкции за такт.
- Structural hazard — «Who gets the machine?»: общий ресурс ⇒ добавить ресурсы (раздельные I/D caches, несколько портов).
- Data hazard — «Where is my data?»: RAW (`R1=R2+R3; R4=R1*R5`) ⇒ bubble/stall; forwarding/bypassing; load-use hazard — 1 stall даже с forwarding.
- Зависимости: RAW — true; WAR, WAW — false/name (важны при OoO).
- Control hazard — «Where do I go next?»: wait / guess (branch prediction) / flush при ошибке.

</details>

## 8. Instruction-Level Parallelism (ILP); Branch prediction, Out-of-Order execution, Register renaming, Speculative execution.

**Слайды:** [lecture-slides.pdf, 46–49](slides/lecture-slides.pdf#page=46) · **Выжимка:** [03 · Branch prediction](parallel_exam.html#l03-h9), [03 · Out-of-Order execution](parallel_exam.html#l03-h10), [03 · Register renaming](parallel_exam.html#l03-h11), [03 · Speculative execution](parallel_exam.html#l03-h12) · **Карточки:** [03](parallel_exam.html#l03-cards)

<details>
<summary>Доска</summary>

<div class="board">

<div class="board-head">Branch Prediction · Out-of-Order · Renaming · Speculation</div>

<div class="board-kw"><b>Keywords:</b> goal: keep execution units busy, never wait · static / dynamic / 1-level / 2-level predictor · Pattern History Table · instruction queue · functional unit · re-order buffer · in-order write back · critical path · logical → physical registers · WAR / WAW removed · control-flow / value / memory-dependence / cache-latency speculation · eager vs predictive · flush</div>

$$\text{accuracy}_{\text{loop}} = 1 - \frac{1}{10^{6}} = 99.9999\,\%$$

<div class="board-sub">Branch prediction (fix for the control hazard)</div>

| predictor | idea |
|---|---|
| static | fixed guess, e.g. "taken" |
| dynamic | learns from history |
| 1-level / 2-level | history bits, Pattern History Table |

Loop of $10^{6}$ iterations: the branch is "taken" almost always ⇒ easy to predict.

<div class="board-sub">Out-of-order pipeline</div>

<svg class="bd" viewBox="0 0 520 124" width="520" role="img" aria-label="Out-of-order flow: fetch, dispatch to queue, wait for operands, issue to functional unit, re-order buffer, write back in order"><rect class="box" x="10" y="10" width="80" height="34" rx="4"/><text class="t tc" x="50" y="32">fetch</text><rect class="box" x="120" y="10" width="150" height="34" rx="4"/><text class="t tc" x="195" y="32">dispatch → queue</text><rect class="box" x="300" y="10" width="160" height="34" rx="4"/><text class="t tc" x="380" y="32">wait for operands</text><line class="arr" x1="90" y1="27" x2="118" y2="27"/><line class="arr" x1="270" y1="27" x2="298" y2="27"/><line class="arr" x1="380" y1="44" x2="70" y2="78"/><rect class="box2" x="10" y="80" width="110" height="34" rx="4"/><text class="t tc" x="65" y="102">issue to FU</text><rect class="box" x="150" y="80" width="150" height="34" rx="4"/><text class="t tc" x="225" y="102">re-order buffer</text><rect class="box3" x="330" y="80" width="180" height="34" rx="4"/><text class="t tc" x="420" y="102">write back in order</text><line class="arr" x1="120" y1="97" x2="148" y2="97"/><line class="arr" x1="300" y1="97" x2="328" y2="97"/></svg>

<div class="board-sub">OoO example: a = b + c; d = e + f; g = a * d; h = x + y</div>

<svg class="bd" viewBox="0 0 440 160" width="440" role="img" aria-label="Dependency graph: a and d feed g, h independent; critical path 2"><circle class="box" cx="60" cy="40" r="22"/><text class="t tc" x="60" y="45">a</text><circle class="box" cx="140" cy="40" r="22"/><text class="t tc" x="140" y="45">d</text><circle class="box" cx="220" cy="40" r="22"/><text class="t tc" x="220" y="45">h</text><circle class="box2" cx="100" cy="115" r="22"/><text class="t tc" x="100" y="120">g</text><line class="arr" x1="70" y1="59" x2="89" y2="94"/><line class="arr" x1="130" y1="59" x2="111" y2="94"/><text class="ts" x="270" y="45">cycle 1: a, d, h</text><text class="ts" x="270" y="120">cycle 2: g</text><text class="tr" x="270" y="150">critical path = 2</text></svg>

<div class="board-sub">Register renaming: logical → physical, kills WAR / WAW</div>

| | block 1 | block 2 |
|---|---|---|
| before | `r1 = m[1024]; r1 = r1 + 2; m[1032] = r1` | `r1 = m[2048]; r1 = r1 + 4; m[2056] = r1` |
| after | unchanged | `r2 = m[2048]; r2 = r2 + 4; m[2056] = r2` |

⇒ 2 independent blocks.

<div class="board-sub">Speculative execution</div>

| kind | what is guessed |
|---|---|
| control flow | branch direction |
| value | result of an instruction |
| memory dependence | load does not depend on an earlier store |
| cache latency | hit or miss |

**eager** = execute all paths · **predictive** = most likely path · wrong guess ⇒ **FLUSH**

</div>

**Пример на доске:** OoO + renaming (слайды 47–48):

| schedule | cycles |
|---|---|
| in-order, 1 issue: a, d, g, h | 4 |
| OoO, 3 ALUs: cycle 1 — a, d, h; cycle 2 — g | **2** |

- Renaming: второй блок использует `r2` вместо `r1` ⇒ блоки 1 и 2 идут параллельно: 6 инструкций за ~3 шага.
- Branch: цикл на $10^{6}$ итераций, предсказатель «always taken» ⇒ 1 промах на $10^{6}$ = 99.9999 % верно.

**Порядок рассказа:**
1. пишу общую цель «не ждать» → связь с hazards из темы 7.
2. branch prediction: виды предсказателей и пример цикла.
3. OoO: пишу шаги конвейера OoO и пример a, d, h, g → critical path 2.
4. register renaming: пишу пример r1 → r2 → убираем false dependencies.
5. speculative execution: виды, eager vs predictive, flush при ошибке.

**Вероятные вопросы:**
- *Why are results written back in order if execution is out of order?* — To keep precise exceptions and the program's sequential semantics; the re-order buffer commits only when all earlier instructions have finished.
- *Why can renaming not remove a RAW dependency?* — RAW is a true data dependency: the value really must be produced first; only name dependencies (WAR, WAW) disappear.
- *What is the risk of speculative execution?* — Wasted work and energy on wrong paths, and side channels through the cache (Spectre) **[доп.]**.

</details>

<details>
<summary>Ответ</summary>

**EN (to say at the exam):** These are micro-architectural techniques of ILP whose common goal is to keep the execution units busy rather than waiting. Branch prediction is used to avoid stalling while control dependencies are resolved and is used together with speculative execution; predictors can be static, dynamic, one-level or two-level, using a pattern history table. For example, the branch at the end of a loop with a million iterations is taken almost every time, so it is easy to predict. Out-of-order execution, used in most high-performance CPUs, avoids delays caused by unavailable operands: instructions are fetched, dispatched to an instruction queue, wait until their operands are available, are issued to a functional unit, their results are queued in a re-order buffer and finally written back to registers in order. In a = b + c, d = e + f, g = a * d, h = x + y the critical path has length two, and a, d and h can execute at the same time. Register renaming avoids unnecessary serialisation caused by the reuse of registers, that is the false WAR and WAW dependencies, by abstracting logical registers from physical ones, which enables out-of-order execution. Speculative execution executes complete instructions or parts of them before it is certain that they should be executed; it includes control-flow speculation, value prediction, memory dependence prediction and cache latency prediction. Eager execution executes all possible paths, while predictive execution executes only the most likely one.

**Ключевые пункты:**
- Общая цель: не ждать, держать execution units занятыми.
- Branch prediction: против stall на control dependencies; static, dynamic, random, one-level, two-level; Pattern History Table; цикл на $10^6$ итераций — легко предсказать.
- OoO: fetch → dispatch в instruction queue → ждать операнды → issue на functional unit → re-order buffer → write back.
- Пример OoO: `a=b+c; d=e+f; g=a*d; h=x+y` — critical path 2, параллельно a, d, h.
- Register renaming: убирает false dependencies (WAR, WAW); logical vs physical registers; пример с `r1` → `r2` делает два блока независимыми.
- Speculative execution: control flow, value prediction, memory dependence, cache latency prediction.
- Eager execution — все ветки; predictive — наиболее вероятная. При ошибке — flush.

</details>

## 9. Memory Performance; BLAS; Memory latency hiding using cache.

**Слайды:** [lecture-slides.pdf, 50–55](slides/lecture-slides.pdf#page=50) · **Выжимка:** [03 · Memory performance](parallel_exam.html#l03-h13), [03 · q = f/m (BLAS motivation)](parallel_exam.html#l03-h14), [03 · BLAS implementations](parallel_exam.html#l03-h16), [03 · Cache — hiding memory latency](parallel_exam.html#l03-h17) · **Карточки:** [03](parallel_exam.html#l03-cards) · **Домашка:** [HW 1](parallel_exam.html#hw1), [HW 2](parallel_exam.html#hw2)

<details>
<summary>Доска</summary>

<div class="board">

<div class="board-head">Memory Performance · BLAS · Cache</div>

<div class="board-kw"><b>Keywords:</b> memory is the bottleneck · latency = time request → data · bandwidth = data per unit of time · memory hierarchy · f = flops · m = memory references · q = f / m · BLAS 1 / 2 / 3 · saxpy · rank-one update · matmul · memory-bound · netlib · ATLAS · OpenBLAS · temporal locality · hit ratio</div>

$$q = \frac{f}{m}, \qquad T = f\,t_f\left(1 + \frac{1}{q}\cdot\frac{t_m}{t_f}\right), \qquad t_m \gg t_f \;\Rightarrow\; \text{need large } q$$

<div class="board-sub">Memory hierarchy</div>

<svg class="bd" viewBox="0 0 540 194" width="540" role="img" aria-label="Memory hierarchy: registers, cache, RAM, storage, network; lower levels slower and bigger"><rect class="box3" x="140" y="10" width="120" height="30" rx="3"/><text class="t tc" x="200" y="30">registers</text><rect class="box" x="110" y="46" width="180" height="30" rx="3"/><text class="t tc" x="200" y="66">cache (~1 ns)</text><rect class="box" x="80" y="82" width="240" height="30" rx="3"/><text class="t tc" x="200" y="102">RAM (~100 ns)</text><rect class="box" x="50" y="118" width="300" height="30" rx="3"/><text class="t tc" x="200" y="138">storage</text><rect class="box2" x="20" y="154" width="360" height="30" rx="3"/><text class="t tc" x="200" y="174">network</text><line class="arr" x1="410" y1="14" x2="410" y2="180"/><text class="ts" x="424" y="28">faster, smaller</text><text class="ts" x="424" y="178">slower, bigger</text></svg>

<div class="board-sub">BLAS levels</div>

| level | operation | f | m | q |
|---|---|---|---|---|
| BLAS1 | saxpy $y = ax + y$ | $2n$ | $3n + 1$ | $\to 2/3$ |
| BLAS2 | rank-one update $A = A - vw^{T}$ | $2n^2$ | $2n^2 + 2n$ | $\to 1$ |
| BLAS3 | matmul $C = AB + C$ | $2n^3$ | $4n^2$ | $n/2$ |

Gauss = BLAS1 + BLAS2 (memory-bound); blocked LU → BLAS3. Libraries: netlib, vendor, ATLAS (self-optimising), OpenBLAS.

<div class="board-sub">Cache hides latency</div>

Needs data reuse (**temporal locality**); **hit ratio** = main performance factor.

</div>

**Пример на доске:** упрощённая машина (слайды 50 и 55):

- 1 GHz, 2 multiply-add units ⇒ peak **4 GFLOP/s**.
- Без кэша, 100 ns на обращение, dot product: 1 flop / 100 ns ⇒ **10 MFLOP/s** (0.25 % от peak).

С кэшем 32 KB, 1 ns; $C = A \cdot B$, 32×32:

| step | computation | time |
|---|---|---|
| load | 2K words: $2048 \cdot 100$ ns | ~200 µs |
| compute | $2 \cdot 32^3 = 64$K flop / 4 GFLOP/s | ~16 µs |
| result | 64K flop / 216 µs | **~303 MFLOP/s** ($q = 32/2 = 16$) |

**Порядок рассказа:**
1. пишу latency vs bandwidth и иерархию памяти → говорю, что bottleneck чаще память.
2. считаю пример 4 GFLOPS → 10 MFLOPS для dot product.
3. пишу $q = f/m$ и формулу времени → нужна большая q.
4. пишу три уровня BLAS с q → Gauss memory-bound, matmul может работать около peak; библиотеки.
5. считаю кэш-пример 303 MFLOPS → temporal locality, hit ratio; HW 2 cache blocking.

**Вероятные вопросы:**
- *Why did HW 2's recursive matmul beat the naive loop even serially?* — Cache blocking keeps sub-blocks in cache, so each element is reused many times: higher effective q (1.75–2.74x in HW 2).
- *Why does matrix-vector scale worse than matrix-matrix?* — Matvec is BLAS2 with q ≈ 1, so processes compete for memory bandwidth; matmul has q = n/2 (HW 4 plateau 1.95x vs HW 7 18.6x).
- *How does this relate to superlinear speedup?* — With more processors each one's data fits in cache, so the hit ratio rises (topic 15).

</details>

<details>
<summary>Ответ</summary>

**EN (to say at the exam):** Often the bottleneck is the memory system, not processor speed. Latency is the time from a request to delivery of the data, and bandwidth is the amount of data flowing between processor and memory per unit of time. Example: a 1 GHz processor with two multiply-add units has a peak of 4 gigaflops, but if each memory access takes 100 ns without cache, a dot product achieves only about 10 megaflops. To analyse this, let f be the number of flops, m the number of memory references and q = f/m; the time is f·t_f·(1 + (1/q)(t_m/t_f)), and since t_m is much larger than t_f, the time reflects processor speed only if q is large. For first-order BLAS operations like saxpy, y = ax + y, and second-order operations like the rank-one update A = A − vw^T, q = O(1), so they are memory-bound; Gauss elimination is built from these. For third-order operations like matrix multiplication, there are O(n^3) flops on O(n^2) data, q = n/2, so with good scheduling the processor can work near peak. BLAS is the standard library of these operations; vendors supply their own implementations, ATLAS is self-optimising and OpenBLAS supports x86, ARM and MIPS. A cache is a small but fast memory that hides latency: multiplying two 32×32 matrices with a 1 ns cache costs 200 µs to load the data and 16 µs to compute, giving about 303 megaflops instead of 10. This works only if there is enough data reuse, temporal locality, and the cache hit ratio is often the major factor for performance.

**Ключевые пункты:**
- Bottleneck — memory, не CPU. Latency vs bandwidth.
- Пример: 1 GHz, 2 multiply-add ⇒ peak 4 GFLOPS; память 100 ns без кэша ⇒ dot product ~10 MFLOPS.
- $q = f/m$; время $f t_f (1 + \frac{1}{q}\frac{t_m}{t_f})$; $t_m \gg t_f$ ⇒ нужно большое $q$.
- BLAS1 saxpy: $q \to 2/3$; BLAS2 rank-one update: $q \to 1$; BLAS3 matmul: $f = 2n^3$, $m = 4n^2$, $q = n/2$.
- Gauss elimination = saxpy + rank-one update (memory-bound); LU через BLAS3 быстрее.
- BLAS: netlib, vendor-версии, ATLAS (self-optimising), OpenBLAS.
- Cache: 32×32 matmul ⇒ 200 µs + 16 µs ⇒ ~303 MFLOPS (против 10).
- Temporal locality, data reuse, cache hit ratio. HW1: OpenBLAS threads; HW2: cache blocking.

</details>

## 10. Processing in and near memory.

**Слайды:** [lecture-slides.pdf, 68, 56](slides/lecture-slides.pdf#page=68) · **Выжимка:** [04 · Processing in and near memory (PIM)](parallel_exam.html#l04-h7), [03 · Processing-in-Memory (in-class 3)](parallel_exam.html#l03-h18) · **Карточки:** [04](parallel_exam.html#l04-cards)

<details>
<summary>Доска</summary>

<div class="board">

<div class="board-head">Processing in / near Memory (PIM)</div>

<div class="board-kw"><b>Keywords:</b> memory wall · moving data costs more time & energy than arithmetic · compute next to data · bandwidth-bound · data-parallel · low q (BLAS1, BLAS2, scans, reductions) · HBM-PIM · UPMEM</div>

$$q = \frac{f}{m} \quad \text{low } q \;\Rightarrow\; \text{bandwidth-bound} \;\Rightarrow\; \text{PIM candidate}$$

<div class="board-sub">Classic vs PIM</div>

<svg class="bd" viewBox="0 0 620 180" width="620" role="img" aria-label="Classic CPU-DRAM traffic versus processing in memory"><text class="tb" x="10" y="55">classic</text><rect class="box" x="90" y="30" width="90" height="40" rx="4"/><text class="t tc" x="135" y="55">CPU</text><rect class="box" x="400" y="30" width="200" height="40" rx="4"/><text class="t tc" x="500" y="55">DRAM</text><path class="arr-r" d="M 182 44 L 396 44"/><path class="arr-r" d="M 398 58 L 184 58"/><text class="tr tc" x="290" y="22">off-chip bus: every byte travels</text><text class="tb" x="10" y="135">PIM</text><rect class="box" x="90" y="110" width="90" height="40" rx="4"/><text class="t tc" x="135" y="135">CPU</text><rect class="box2" x="400" y="110" width="200" height="40" rx="4"/><text class="t tc" x="500" y="135">DRAM + compute units</text><path class="arr" d="M 398 130 L 184 130"/><text class="ts tc" x="290" y="122">small results only</text><text class="ts tc" x="500" y="170">ops run next to the data</text></svg>

<div class="board-sub">Pros and cons</div>

| + | − |
|---|---|
| less off-chip traffic | restricted operations |
| higher internal bandwidth | data placement, programmability |
| less energy per result | coherence, portability |

<div class="board-sub">New Flynn class?</div>

**No** — a different axis: *where* compute happens relative to data, not the number of instruction / data streams.

</div>

**Пример на доске:** почему saxpy — кандидат для PIM (**[доп.: условные цифры]** машины с 100 GB/s и 1 TFLOP/s):

- saxpy, $n = 10^9$ doubles: $q = \frac{2n}{3n} = \frac{2}{3}$

| | amount | time |
|---|---|---|
| traffic | $3 \cdot 10^9 \cdot 8$ B $= 24$ GB | $24 / 100 = 0.24$ s |
| compute | $2 \cdot 10^9$ flop | $2 \cdot 10^9 / 10^{12} = 0.002$ s |

- Перенос данных в **120 раз** дольше арифметики ⇒ выгодно считать внутри памяти.

**Порядок рассказа:**
1. пишу проблему «перенос данных дороже арифметики» → связь с memory wall из темы 9.
2. рисую две схемы (классика vs PIM) → идея: считать рядом с данными.
3. считаю saxpy → ясно, какие операции выигрывают (низкое q).
4. пишу плюсы/минусы и примеры HBM-PIM, UPMEM.
5. отвечаю на вопрос слайда про Flynn → другое измерение; заканчиваю ответом на in-class #3.

**Вероятные вопросы:**
- *Would PIM help matrix-matrix multiplication?* — Little: matmul is BLAS3 with q = n/2, already compute-bound with caches; PIM helps low-q operations (topic 9).
- *Why is programmability a problem?* — The programmer must place data so that each memory bank holds what its units need and must split code between host and PIM units, like GPU offloading (topic 37).
- *How does PIM relate to the "move computation to the data" idea in MapReduce?* — Same principle at a different scale: Hadoop schedules map tasks on the nodes that store the HDFS blocks (topic 42).

</details>

<details>
<summary>Ответ</summary>

**EN (to say at the exam):** Processing in and near memory is one of the possible solutions to the memory–CPU bottleneck discussed in lecture 3. The motivation is that transferring data can cost more time and energy than the arithmetic itself. The idea is to move selected operations closer to the stored data, inside or next to the memory chips. Good candidates are bandwidth-bound operations with substantial data parallelism, for example first- and second-order BLAS operations with low q. The benefits are less off-chip traffic and greater internal memory bandwidth. The challenges are restricted operations, data placement, programmability, coherence and portability. Notable examples are Samsung's HBM-PIM and UPMEM's RISC-V-based processing units embedded within DRAM. The slide asks whether PIM creates a new Flynn category: I would say it describes a different architectural dimension, namely where computation happens relative to the data, not the number of instruction and data streams. In-class exercise 3 asked about the motivation, applications and future of PIM; the applications are bandwidth-bound data-parallel workloads, and its future depends on solving programmability and portability.

**Ключевые пункты:**
- Мотивация: перенос данных дороже арифметики (время и энергия); memory–CPU bottleneck.
- Идея: перенести избранные операции ближе к данным.
- Кандидаты: bandwidth-bound, data-parallel (низкое $q = f/m$).
- Плюсы: меньше off-chip traffic, выше internal memory bandwidth.
- Проблемы: restricted operations, data placement, programmability, coherence, portability.
- Примеры: Samsung HBM-PIM, UPMEM (RISC-V в DRAM).
- Вопрос слайда: новая Flynn-категория? — нет, другое измерение (где считать относительно данных).
- **In-class #3 (вопрос):** motivation; potential applications; future. **Ответ:** мотивация — memory wall; приложения — bandwidth-bound операции с data parallelism; будущее — зависит от programmability/portability **[доп.: ориентировочная оценка]**.

</details>

## 11. Parallel Computer Architectures; Flynn's taxonomy; SISD, SIMD, MISD.

**Слайды:** [lecture-slides.pdf, 57–59](slides/lecture-slides.pdf#page=57) · **Выжимка:** [04 · Flynn's taxonomy](parallel_exam.html#l04-h1), [04 · Taxonomy summary](parallel_exam.html#l04-h6) · **Карточки:** [04](parallel_exam.html#l04-cards)

<details>
<summary>Доска</summary>

<div class="board">

<div class="board-head">Flynn's Taxonomy · SISD · SIMD · MISD</div>

<div class="board-kw"><b>Keywords:</b> instruction streams × data streams · SISD serial · SIMD lock-step, regular problems · processor arrays (CM-2, MasPar) · vector pipelines (Cray X-MP, NEC SX) · GPU (SIMT over SIMD), AVX2, SVE · MISD rare (C.mmp)</div>

<div class="board-sub">Two axes</div>

| | single data | multiple data |
|---|---|---|
| **single instruction** | SISD | SIMD |
| **multiple instruction** | MISD | MIMD (topic 12) |

<svg class="bd" viewBox="0 0 660 160" width="660" role="img" aria-label="SIMD control unit driving four processing elements; MISD one signal into three filters"><text class="tb" x="10" y="32">SIMD</text><rect class="box2" x="90" y="10" width="160" height="36" rx="4"/><text class="t tc" x="170" y="33">control unit: ADD</text><path class="arr" d="M 170 46 L 45 88"/><path class="arr" d="M 170 46 L 125 88"/><path class="arr" d="M 170 46 L 205 88"/><path class="arr" d="M 170 46 L 285 88"/><rect class="box" x="10" y="90" width="70" height="44" rx="4"/><text class="t tc" x="45" y="108">PE0</text><text class="ts tc" x="45" y="126">a0+b0</text><rect class="box" x="90" y="90" width="70" height="44" rx="4"/><text class="t tc" x="125" y="108">PE1</text><text class="ts tc" x="125" y="126">a1+b1</text><rect class="box" x="170" y="90" width="70" height="44" rx="4"/><text class="t tc" x="205" y="108">PE2</text><text class="ts tc" x="205" y="126">a2+b2</text><rect class="box" x="250" y="90" width="70" height="44" rx="4"/><text class="t tc" x="285" y="108">PE3</text><text class="ts tc" x="285" y="126">a3+b3</text><text class="ts" x="10" y="152">one instruction, each PE its own data element</text><text class="tb" x="380" y="32">MISD</text><rect class="box3" x="380" y="62" width="90" height="36" rx="4"/><text class="t tc" x="425" y="85">signal</text><path class="arr" d="M 470 80 L 538 31"/><path class="arr" d="M 470 80 L 538 80"/><path class="arr" d="M 470 80 L 538 129"/><rect class="box" x="540" y="14" width="110" height="34" rx="4"/><text class="t tc" x="595" y="36">filter 1</text><rect class="box" x="540" y="63" width="110" height="34" rx="4"/><text class="t tc" x="595" y="85">filter 2</text><rect class="box" x="540" y="112" width="110" height="34" rx="4"/><text class="t tc" x="595" y="134">filter 3</text></svg>

<div class="board-sub">Classes</div>

| class | idea | examples |
|---|---|---|
| SISD | 1 instruction + 1 data per clock | old mainframes, PCs |
| SIMD | one instruction, many data, lock-step | CM-2, MasPar · Cray X-MP, NEC SX · GPU, AVX2, SVE |
| MISD | one data stream, several instruction streams | C.mmp · fault tolerance · crypto on one message |

</div>

**Пример на доске:** `c[i] = a[i] + b[i]` для 16 double **[доп.: ширина регистров]**:

| | doubles per instruction | instructions |
|---|---|---|
| SISD | 1 | 16 scalar ADD |
| SIMD AVX2 | $256 / 64 = 4$ | $16 / 4 = 4$ |
| SIMD SVE-512 | $512 / 64 = 8$ | $16 / 8 = 2$ |

- Одна и та же инструкция над разными элементами данных, в lock-step.

**Порядок рассказа:**
1. рисую таблицу 2×2 → объясняю две оси.
2. SISD: определение и примеры.
3. рисую SIMD-схему с control unit → regular problems; две разновидности; GPU и AVX/SVE; считаю пример с 16 элементами.
4. рисую MISD-схему → редкая категория, C.mmp, примеры применений.
5. говорю, что MIMD — следующая тема и что современные машины смешивают классы.

**Вероятные вопросы:**
- *Why is SIMD bad for code with many branches?* — All lanes execute the same instruction; divergent branches are executed one after another with lanes masked off, wasting throughput (GPU warp divergence, topic 37).
- *Is a GPU SIMD or MIMD?* — Each warp is SIMT over SIMD hardware, but many warps and multiprocessors run independently, so the whole GPU is MIMD with SIMD sub-components (topic 12).
- *Is a pipelined processor MISD?* — It is sometimes interpreted so, but usually not: different stages work on different instructions and data; MISD is interpretation-dependent.

</details>

<details>
<summary>Ответ</summary>

**EN (to say at the exam):** Flynn's taxonomy classifies parallel computers by the number of instruction streams and data streams: single or multiple instruction stream times single or multiple data stream gives SISD, SIMD, MISD and MIMD. SISD is a serial, non-parallel computer: during any one clock cycle only one instruction stream is acted on by the CPU and only one data stream is used as input; examples are old mainframes, minicomputers, workstations and early laptops. SIMD means one control instruction applies an operation to multiple data elements, and each processing unit can operate on a different data element. It is best suited for specialised problems with a high degree of regularity, such as graphics and image processing. There are two varieties: processor arrays, like Connection Machine CM-2 and MasPar, and vector pipelines, like Cray X-MP or NEC SX; modern GPUs and vector instructions like AVX and SVE are also SIMD. MISD is a rare and interpretation-dependent conceptual category: a single data stream is fed into multiple processing units, each operating on it independently via a separate instruction stream. An example machine is the Carnegie-Mellon C.mmp; possible uses are multiple filters on a single signal stream, diverse redundant computations for fault tolerance, or several cryptographic algorithms attacking one message.

**Ключевые пункты:**
- Две оси: instruction streams × data streams ⇒ SISD, SIMD, MISD, MIMD.
- SISD — serial computer: один поток инструкций и один поток данных за такт.
- SIMD — одна инструкция, много данных; регулярные задачи (graphics/image processing).
- SIMD: Processor Arrays (CM-2, MasPar MP-1/MP-2: 128×128 процессоров) и Vector Pipelines (Cray X-MP/Y-MP/C90, NEC SX-2, Fujitsu VP); GPU; AVX2, SVE.
- MISD — редкая, концептуальная: один поток данных, несколько потоков инструкций; C.mmp.
- MISD-примеры: фильтры над одним сигналом, redundant computations для fault tolerance, криптоалгоритмы против одного сообщения.
- Summary по уровням: scalar thread — SISD-like, vector instruction — SIMD, GPU warp — SIMT over SIMD.

</details>

## 12. Flynn's taxonomy MIMD; Flynn-Johnson classification; Shared-memory multiprocessors, UMA architectures.

**Слайды:** [lecture-slides.pdf, 60–63](slides/lecture-slides.pdf#page=60) · **Выжимка:** [04 · Flynn's taxonomy](parallel_exam.html#l04-h1), [04 · Flynn-Johnson refinement of MIMD](parallel_exam.html#l04-h2), [04 · Shared-memory multiprocessors (GMSV)](parallel_exam.html#l04-h3) · **Карточки:** [04](parallel_exam.html#l04-cards) · **Домашка:** [HW 2](parallel_exam.html#hw2)

<details>
<summary>Доска</summary>

<div class="board">

<div class="board-head">MIMD · Flynn–Johnson · Shared Memory, UMA</div>

<div class="board-kw"><b>Keywords:</b> MIMD = own instruction + own data per CPU · asynchronous, nondeterministic · most common today · SIMD inside · GMSV / GMMP / DMSV / DMMP · shared address space · UMA = SMP = CC-UMA · coherence in HW · memory model · synchronisation</div>

<div class="board-sub">Flynn–Johnson (refines MIMD)</div>

| memory \ communication | shared variables | message passing |
|---|---|---|
| **global** | GMSV — shared-memory multiprocessors | GMMP — rarely used |
| **distributed** | DMSV — distributed shared memory | DMMP — multicomputers |

<div class="board-sub">UMA / SMP</div>

<svg class="bd" viewBox="0 0 520 176" width="520" role="img" aria-label="UMA: four CPUs with caches on a bus to one shared memory"><rect class="box" x="10" y="10" width="100" height="36" rx="4"/><text class="t tc" x="60" y="33">CPU + cache</text><rect class="box" x="140" y="10" width="100" height="36" rx="4"/><text class="t tc" x="190" y="33">CPU + cache</text><rect class="box" x="270" y="10" width="100" height="36" rx="4"/><text class="t tc" x="320" y="33">CPU + cache</text><rect class="box" x="400" y="10" width="100" height="36" rx="4"/><text class="t tc" x="450" y="33">CPU + cache</text><path class="ln" d="M 60 46 L 60 80"/><path class="ln" d="M 190 46 L 190 80"/><path class="ln" d="M 320 46 L 320 80"/><path class="ln" d="M 450 46 L 450 80"/><rect class="box2" x="10" y="80" width="490" height="26" rx="4"/><text class="t tc" x="255" y="98">bus / switch</text><path class="ln" d="M 255 106 L 255 130"/><rect class="box3" x="155" y="130" width="200" height="36" rx="4"/><text class="t tc" x="255" y="153">shared memory</text><text class="ts" x="365" y="153">equal access time</text></svg>

| + | − |
|---|---|
| global address space, easy to program | poor scalability CPUs ↔ memory |
| fast, uniform data sharing | coherence traffic grows |
| coherence in hardware | **when** a write is visible: sync + memory model = programmer's job |

</div>

**Пример на доске:** OpenMP matmul N = 500 на shared memory (HW 2, задача 2.2):

| p | speedup | efficiency $= S/p$ |
|---|---|---|
| 2 | 1.96 | 98 % |
| 4 | 2.75 | 69 % |
| 6 | 3.24 | 54 % |

- Причины: короткий запуск (< 50 ms), общая пропускная способность памяти, доступ к B по столбцам → cache misses.

**Порядок рассказа:**
1. пишу определение MIMD → самый распространённый класс, внутри SIMD.
2. рисую таблицу Flynn–Johnson 2×2 → две оси, четыре класса.
3. рисую UMA-схему → shared address space, равное время доступа, SMP, CC-UMA.
4. говорю про cache coherence vs memory model → видимость записи определяется синхронизацией.
5. пишу плюсы/минусы и пример HW 2 → эффективность падает из-за общей шины/памяти.

**Вероятные вопросы:**
- *What is false sharing?* — Two threads write different variables on the same cache line, so the coherence protocol bounces the line between caches although no data is really shared (topic 14 overheads).
- *Why does UMA not scale to hundreds of CPUs?* — All CPUs share one bus or switch to memory; bandwidth and coherence traffic grow with CPU count, so larger machines become NUMA (topic 13).
- *Which programming model fits GMSV?* — Shared-memory threads such as OpenMP; DMMP fits MPI (topic 34, topic 36).

</details>

<details>
<summary>Ответ</summary>

**EN (to say at the exam):** In MIMD, every processor may be executing a different instruction stream and working with a different data stream; execution is asynchronous and nondeterministic. It is currently the most common type of parallel computer: most supercomputers, clusters, SMPs and multi-core and multisocket servers, and MIMD architectures usually include SIMD execution sub-components. The Flynn-Johnson classification refines MIMD along two axes: physical memory organisation, global or distributed, and the communication and synchronisation mechanism, shared variables or message passing. This gives GMSV, shared-memory multiprocessors; GMMP, which is rarely used; DMSV, distributed shared memory; and DMMP, distributed-memory multicomputers. In shared-memory multiprocessors there is a shared address space: processors operate independently but share the same memory, and changes in memory state affect all processors. They are historically classified as UMA and NUMA according to memory access times. UMA, uniform memory access, has identical processors with equal access and access times to memory, typically an SMP; it is sometimes called CC-UMA, cache-coherent UMA. Cache coherence is implemented in hardware and keeps cached copies of each memory location coherent, but synchronisation and the language memory model determine when another thread may safely observe a write. The advantages are a user-friendly global address space and fast, uniform data sharing; the disadvantages are lack of scalability between memory and CPUs, growing cache-coherence traffic, and the programmer's responsibility for synchronisation.

**Ключевые пункты:**
- MIMD: разные инструкции и данные на каждом процессоре; asynchronous, nondeterministic; самый распространённый тип; содержит SIMD-подкомпоненты.
- Flynn-Johnson: memory (global/distributed) × communication (shared variables/message passing).
- GMSV — shared-memory multiprocessors; GMMP — rarely used; DMSV — distributed shared memory; DMMP — distributed-memory multicomputers.
- Shared memory: общее address space, изменения видны всем; UMA vs NUMA по времени доступа.
- UMA: одинаковые процессоры, равное время доступа; SMP; CC-UMA.
- Cache coherence — в hardware; когда запись видна другому потоку — решают synchronization и memory model.
- Плюсы: удобная модель, быстрый обмен. Минусы: плохая масштабируемость, coherence traffic, синхронизация на программисте. Практика: OpenMP (HW2).

</details>

## 13. Flynn-Johnson classification; Distributed shared-memory, NUMA, Hybrid Distributed-Shared Memory Architectures.

**Слайды:** [lecture-slides.pdf, 64–67](slides/lecture-slides.pdf#page=64) · **Выжимка:** [04 · Shared memory, UMA/NUMA](parallel_exam.html#l04-h3), [04 · Distributed memory (DMMP)](parallel_exam.html#l04-h4), [04 · Hybrid distributed-shared memory](parallel_exam.html#l04-h5), [04 · Taxonomy summary](parallel_exam.html#l04-h6) · **Карточки:** [04](parallel_exam.html#l04-cards)

<details>
<summary>Доска</summary>

<div class="board">

<div class="board-head">NUMA · Distributed Memory · Hybrid</div>

<div class="board-kw"><b>Keywords:</b> NUMA = linked SMPs · remote access slower · CC-NUMA = DMSV (distributed shared memory) · DMMP: private memories, no global address space, explicit messages · hybrid: shared node + distributed nodes · LUMI-G · MPI + OpenMP / HIP</div>

<div class="board-sub">NUMA (CC-NUMA if coherent)</div>

<svg class="bd" viewBox="0 0 460 130" width="460" role="img" aria-label="NUMA: two SMP nodes, local access fast, remote access over link slower"><rect class="box" x="10" y="10" width="120" height="36" rx="4"/><text class="t tc" x="70" y="33">CPU  CPU</text><rect class="box3" x="10" y="80" width="120" height="36" rx="4"/><text class="t tc" x="70" y="103">mem A</text><path class="ln" d="M 70 46 L 70 80"/><text class="ts" x="78" y="68">fast local</text><rect class="box" x="330" y="10" width="120" height="36" rx="4"/><text class="t tc" x="390" y="33">CPU  CPU</text><rect class="box3" x="330" y="80" width="120" height="36" rx="4"/><text class="t tc" x="390" y="103">mem B</text><path class="ln" d="M 390 46 L 390 80"/><text class="ts" x="398" y="68">fast local</text><path class="arr-r" d="M 130 32 L 326 92"/><text class="tr tc" x="250" y="40">remote: slower link</text></svg>

Physically distributed, programmed through shared variables ⇒ DMSV.

<div class="board-sub">DMMP (distributed memory)</div>

<svg class="bd" viewBox="0 0 520 116" width="520" role="img" aria-label="DMMP: four nodes with private memory connected by a network"><rect class="box" x="10" y="10" width="100" height="36" rx="4"/><text class="t tc" x="60" y="33">CPU | mem</text><rect class="box" x="140" y="10" width="100" height="36" rx="4"/><text class="t tc" x="190" y="33">CPU | mem</text><rect class="box" x="270" y="10" width="100" height="36" rx="4"/><text class="t tc" x="320" y="33">CPU | mem</text><rect class="box" x="400" y="10" width="100" height="36" rx="4"/><text class="t tc" x="450" y="33">CPU | mem</text><path class="ln" d="M 60 46 L 60 76"/><path class="ln" d="M 190 46 L 190 76"/><path class="ln" d="M 320 46 L 320 76"/><path class="ln" d="M 450 46 L 450 76"/><rect class="box2" x="10" y="76" width="490" height="30" rx="4"/><text class="t tc" x="255" y="96">network: explicit messages</text></svg>

| + | − |
|---|---|
| memory scales with p | programmer orchestrates communication |
| no coherence cost for local memory | hard data mapping |
| off-the-shelf components | latency / bandwidth depend on size, topology, contention |

<div class="board-sub">Hybrid (most HPC today)</div>

| level | memory | programming |
|---|---|---|
| inside node (CPU + GPU) | shared | OpenMP / HIP |
| between nodes | distributed | MPI |

LUMI-G node: 64-core EPYC, 512 GiB in 4 NUMA domains, 4 × MI250X (2 dies each).

</div>

**Пример на доске:** память в узле vs сеть — HW 10 bonus (ring matmul N = 7200, K = 16 процессов):

| placement | time |
|---|---|
| 16 ranks on 1 node | 1.235 s |
| 16 nodes × 1 rank | 2.206 s |

- $2.206 / 1.235 = 1.79$ ⇒ **+79 %**: каждый шаг кольца идёт через сеть, а не через общую память.
- LUMI-G: $512 / 4 = 128$ GiB и 16 ядер на NUMA domain.

**Порядок рассказа:**
1. рисую два связанных SMP → NUMA, CC-NUMA, это DMSV в Flynn–Johnson.
2. рисую DMMP → private memory, нет global address space, message passing; плюсы/минусы.
3. рисую hybrid → узел shared, между узлами distributed; доминирует в HPC.
4. пишу LUMI-G → MPI между узлами, HIP/OpenMP внутри.
5. пишу числа HW 10 → вывод: коммуникацию держать внутри узла, если возможно.

**Вероятные вопросы:**
- *Why does placement of processes matter on NUMA?* — Data on a remote NUMA domain costs more latency and less bandwidth, so threads should be pinned near their memory (first-touch) **[доп.]**.
- *Why is DMMP harder to program but easier to scale?* — Each process sees only its memory, so the programmer must partition data and send messages; but there is no coherence traffic, so memory and bandwidth grow with nodes (topic 36, topic 29).
- *How does Spark relate to DMMP?* — Spark runs on a distributed-memory cluster too, but hides message passing behind partitioned data structures (RDDs) and a shuffle (topic 43).

</details>

<details>
<summary>Ответ</summary>

**EN (to say at the exam):** NUMA, non-uniform memory access, is often made by physically linking two or more SMPs; one SMP can directly access the memory of another, but not all processors have equal access time to all memories, and memory access across the link is slower. If cache coherency is maintained, it is called CC-NUMA, which is the distributed shared memory case of the Flynn-Johnson classification: memory is physically distributed but programmed through shared variables. In distributed-memory architectures, DMMP, networked processors have their own private memories, there is no global address space, and communication happens via explicit message passing. The advantages are that memory scales with the number of processors, there is no overhead for accessing local memory, and off-the-shelf components can be used. The disadvantages are that communication must be orchestrated by the programmer, mapping data structures to the system can be complicated, and latency and bandwidth depend on message size, topology, contention and placement. Hybrid distributed-shared memory combines both: each node is a shared-memory machine, with memory shared between CPUs and GPUs, and the nodes are connected as a distributed-memory machine, so network communication is required between nodes. This is used in most high-end systems and will be the prevailing architecture for the foreseeable future. For example, a LUMI-G node has a 64-core AMD EPYC with 512 GiB memory in four NUMA domains and four MI250X GPU packages, and is programmed with MPI between nodes and HIP or OpenMP within a node.

**Ключевые пункты:**
- NUMA: связанные SMP, доступ к чужой памяти через link — медленнее; CC-NUMA при cache coherency.
- DSM (DMSV): физически распределённая память, логически shared variables.
- DMMP: private memories, нет global address space, explicit message passing.
- DMMP плюсы: память масштабируется, нет overhead на локальную память (нет coherence), off-the-shelf. Минусы: коммуникацию пишет программист, сложный mapping, latency/bandwidth зависят от размера сообщения, топологии, contention.
- Hybrid: узел — shared memory (CPU+GPU), узлы — distributed; доминирующая архитектура.
- LUMI-G: 64-core EPYC, 512 GiB в 4 NUMA domains, 4×MI250X (по 2 GPU die, 64 GiB HBM); MPI между узлами, HIP/OpenMP внутри.
- Summary: CPU node — MIMD shared memory; cluster — MIMD distributed memory; LUMI — hybrid.

</details>

## 14. Basics of analytical modelling of parallel algorithms; Sources of overhead in parallel programs.

**Слайды:** [lecture-slides.pdf, 69–72](slides/lecture-slides.pdf#page=69) · **Выжимка:** [04 · Analytical modelling basics](parallel_exam.html#l04-h8), [04 · Sources of overhead](parallel_exam.html#l04-h9) · **Карточки:** [04](parallel_exam.html#l04-cards) · **Домашка:** [HW 2](parallel_exam.html#hw2)

<details>
<summary>Доска</summary>

<div class="board">

<div class="board-head">Analytical Modelling · Sources of Overhead</div>

<div class="board-kw"><b>Keywords:</b> serial T(n), O / Ω / Θ, platform-independent · parallel T_P(n, p, comm. parameters) · parallel system = algorithm + platform · wall clock: first start → last stop · baseline = BEST serial · overheads</div>

$$T_o = p\,T_P - T_S$$

<div class="board-sub">Why not 2× on 2 processors?</div>

<svg class="bd" viewBox="0 0 640 145" width="640" role="img" aria-label="Timeline of two processes showing computation, communication, idling and excess computation"><text class="tb" x="10" y="40">P0</text><rect class="box" x="50" y="20" width="200" height="30"/><text class="t tc" x="150" y="40">computation</text><rect class="box2" x="250" y="20" width="90" height="30"/><text class="t tc" x="295" y="40">comm</text><rect class="hl" x="340" y="20" width="110" height="30"/><text class="t tc" x="395" y="40">idle</text><rect class="box3" x="450" y="20" width="150" height="30"/><text class="t tc" x="525" y="40">excess comp.</text><text class="tb" x="10" y="90">P1</text><rect class="box" x="50" y="70" width="140" height="30"/><text class="t tc" x="120" y="90">computation</text><rect class="hl" x="190" y="70" width="260" height="30"/><text class="t tc" x="320" y="90">idle (imbalance)</text><rect class="box2" x="450" y="70" width="150" height="30"/><text class="t tc" x="525" y="90">comm</text><path class="arr" d="M 50 120 L 610 120"/><text class="ts" x="580" y="138">time</text></svg>

<div class="board-sub">Five sources</div>

| # | source | examples |
|---|---|---|
| 1 | communication & synchronisation | processors must talk |
| 2 | dependencies | task creation, scheduling, contention, false sharing, serial sections |
| 3 | idling | load imbalance, sync, serial parts |
| 4 | load imbalance | caused by algorithm or system |
| 5 | excess computation | hard-to-parallelise algorithm, recompute to avoid communication |

</div>

**Пример на доске:** overhead из реального замера — HW 10, ring matmul N = 7200 на rocket:

- $T_1 = 14.781$ s; при $P = 36$: $T_{36} = 1.067$ s; идеал $T_1 / 36 = 0.411$ s.
- $T_o = 36 \cdot 1.067 - 14.781 = 38.41 - 14.78 = 23.6$ s.
- Подгонка: $T_P \approx T_1 / P + c$, $c \approx 0.4…0.7$ s (передача ~$N^2$ данных + Gather).

Теоретически: сумма 16 чисел на 16 PE — $T_o = 16\cdot4 - 15 = 49$ (тема 15).

**Порядок рассказа:**
1. пишу serial vs parallel анализ → параллельный алгоритм оценивается вместе с платформой.
2. пишу parallel system, wall clock time, правило baseline.
3. рисую временные полоски двух процессов → видно comm, idle, excess.
4. перечисляю пять источников overhead с примерами.
5. пишу $T_o = pT_P - T_S$ и считаю HW 10 → мост к speedup/efficiency (темы 15, 17).

**Вероятные вопросы:**
- *Why is excess computation sometimes worth it?* — Recomputing a value locally can be cheaper than waiting for a message, e.g. generating random numbers from a broadcast seed (topic 18).
- *How do you reduce idling caused by load imbalance?* — Better mapping: cyclic distribution or dynamic scheduling / work pools (topic 28, topic 29).
- *Why must the baseline be the best serial program?* — Otherwise speedup measures how bad the serial code is, not the gain from parallelism (bubble vs quicksort, topic 15).

</details>

<details>
<summary>Ответ</summary>

**EN (to say at the exam):** A sequential algorithm is evaluated by its runtime, in general the asymptotic runtime T(n) as a function of input size, using O, Omega and Theta notation; the asymptotic runtime is independent of the platform, since the analysis is "at a constant factor". A parallel algorithm, however, is evaluated by its runtime as a function of the input size, the number of processors and the communication parameters of the machine, so it must be analysed in the context of the underlying platform. A parallel system is the combination of a parallel algorithm and an underlying platform. Wall clock time is the time from the start of the first processor to the stopping time of the last processor. We must also ask which serial baseline we compare with: we cannot use a suboptimal serial program to make the parallel one look better, and raw flop counts are useless if they do not solve the problem. If I use two processors, my program does not run twice as fast, because of overheads. The sources of overhead are communication and synchronisation, since processors must talk to each other; dependencies such as task creation and scheduling, contention, cache coherence or false sharing, and serial sections; idling, caused by load imbalance, synchronisation or serial components; load imbalance due to the algorithm or the system; and excess computation, which the serial version does not perform, either because the serial algorithm is hard to parallelise or because computations are repeated to reduce communication.

**Ключевые пункты:**
- Serial: asymptotic runtime $T(n)$; $O$, $\Omega$, $\Theta$; не зависит от платформы.
- Parallel: функция от $n$, $p$ и коммуникационных параметров ⇒ анализ в контексте платформы.
- Parallel system = algorithm + platform. Wall clock time: от старта первого до остановки последнего процессора.
- Baseline: нельзя брать субоптимальную serial-версию; raw FLOP count не показатель.
- Overheads: communication & synchronization; dependencies (task creation, contention, false sharing, serial sections); idling; load imbalance; excess computation.
- Excess computation — дублирование вычислений ради меньшей коммуникации.
- Total overhead далее формализуется как $T_o = p T_P - T_S$.

</details>

## 15. Performance metrics of parallel systems: Speedup, its bounds; Superlinear speedup.

**Слайды:** [lecture-slides.pdf, 73–80](slides/lecture-slides.pdf#page=73) · **Выжимка:** [04 · Performance metrics](parallel_exam.html#l04-h10), [04 · Example: adding n numbers](parallel_exam.html#l04-h11), [04 · Speedup bounds](parallel_exam.html#l04-h12), [04 · Superlinear speedup](parallel_exam.html#l04-h13) · **Карточки:** [04](parallel_exam.html#l04-cards) · **Домашка:** [HW 4](parallel_exam.html#hw4), [HW 7](parallel_exam.html#hw7)

<details>
<summary>Доска</summary>

<div class="board">

<div class="board-head">Speedup · Bounds · Superlinear Speedup</div>

<div class="board-kw"><b>Keywords:</b> T_S serial · T_P first start → last stop · total p·T_P · overhead T_o · speedup · strong scaling test · best serial baseline · 0 ≤ S ≤ p · time-slicing · superlinear: less work (parallel DFS), more cache</div>

$$S = \frac{T_S}{T_P} \qquad T_o = p\,T_P - T_S \qquad 0 \le S \le p$$

<div class="board-sub">Baseline = best serial</div>

| comparison | speedup |
|---|---|
| bubble 52 s / odd-even 14 s | 3.71 |
| quicksort 12 s / odd-even 14 s | **0.86** |

<div class="board-sub">Adding n numbers on n PEs (binary tree)</div>

| level | operation | adds |
|---|---|---|
| 1 | 0+1, 2+3, …, 14+15 | 8 |
| 2 | (0..3), (4..7), … | 4 |
| 3 | (0..7), (8..15) | 2 |
| 4 | (0..15) | 1 |

$$T_P = \Theta(\log n) \qquad S = \Theta\!\left(\frac{n}{\log n}\right)$$

<div class="board-sub">Speedup curves</div>

<svg class="bd" viewBox="0 0 440 230" width="440" role="img" aria-label="Speedup versus p: linear, superlinear above, real below"><path class="arr" d="M 50 210 L 410 210"/><path class="arr" d="M 50 210 L 50 12"/><text class="tb" x="404" y="226">p</text><text class="tb" x="30" y="22">S</text><path class="dash" d="M 50 210 L 380 40"/><text class="t" x="386" y="44">S = p</text><path class="ln" d="M 50 210 Q 180 150 290 20"/><text class="tr" x="300" y="24">superlinear</text><path class="ln" d="M 50 210 C 150 140 260 115 390 110"/><text class="t" x="394" y="114">real</text></svg>

S > p contradicts "best serial": one processor could time-slice the p parts.

</div>

**Пример на доске:** два расчёта (слайды 74–75 и 80):

- $n = 16$: $T_S = 15$ сложений, $T_P = \log_2 16 = 4$ ⇒ $S = 15/4 = 3.75$.
- Cache example: cache 2 ns, local 100 ns, remote 400 ns:

| | average access time |
|---|---|
| 1 PE | $0.8\cdot2 + 0.2\cdot100 = 1.6 + 20 = 21.6$ ns |
| 2 PE | $0.9\cdot2 + 0.08\cdot100 + 0.02\cdot400 = 1.8 + 8 + 8 = 17.8$ ns |

- $S = 2 \cdot 21.6 / 17.8 = 2.43 > 2$ — superlinear.

Практика: HW 7, N = 8192, P = 4 — 5.26x (cache/TLB).

**Порядок рассказа:**
1. пишу $T_S$, $T_P$, $T_o$, $S$ → strong scaling test.
2. пишу пример с сортировками → baseline должен быть лучшим serial.
3. рисую дерево сложения 16 чисел → $S = 3.75$, асимптотика $n/\log n$.
4. рисую график S(p) и пишу границы → почему $S \le p$ (time-slicing).
5. superlinear: DFS (меньше работы) и кэш — считаю 2.43; упоминаю HW 7.

**Вероятные вопросы:**
- *Does superlinear speedup contradict the bound S ≤ p?* — No: the bound assumes the same work and the same memory per processor; parallel DFS does less work and more processors bring more total cache.
- *Why does speedup flatten as p grows?* — Serial parts and overheads stay constant or grow (Amdahl, topic 17; overheads, topic 14).
- *What is the efficiency of the tree sum?* — E = 3.75/16 ≈ 0.23, Θ(1/log n); it is not cost-optimal (topic 18).

</details>

<details>
<summary>Ответ</summary>

**EN (to say at the exam):** Serial execution time T_S is the time between the beginning and end of execution on a sequential computer, and parallel time T_P is from the start on the first processor to the end on the last. The total time of all processors is p·T_P, and the overhead function is T_o = p·T_P − T_S, the total time spent in non-useful work. Speedup S = T_S / T_P is the ratio of the time on a single processor to the time on p identical processing elements; checking speedup for a fixed problem size is called the strong scaling test. We always use the best sequential program as the baseline: a parallel odd-even sort taking 14 s seems 3.71 times faster than a 52 s bubble sort, but against a 12 s quicksort the real speedup is only 0.86. Example: adding n numbers on n processors with a binary tree takes log n steps, so S = Θ(n / log n); for n = 16, S = 15/4 = 3.75. Speedup can be as low as zero, if the parallel program never terminates, and in theory it is bounded by p, because if each processor spent less than T_S/p, one processor could time-slice their work and get a faster serial program. In practice superlinear speedup, S > p, happens for two reasons. First, the parallel version may do less work, as in a parallel depth-first search where one processor finds the solution in its subtree quickly. Second, resource-based superlinearity: higher aggregate cache and memory bandwidth gives better cache hit ratios; in the slide example the access time drops from 21.6 ns to 17.8 ns, giving speedup 2.43 on two processors.

**Ключевые пункты:**
- $T_S$, $T_P$; $T_{all} = p T_P$; overhead $T_o = p T_P - T_S$.
- Speedup $S = T_S / T_P$; fixed problem size ⇒ STRONG SCALING TEST.
- Baseline — лучший serial: bubble 52 s / odd-even 14 s = 3.71, но quicksort 12 s ⇒ 0.86.
- Сложение $n$ чисел деревом: $T_P = \Theta(\log n)$, $S = \Theta(n/\log n)$; $n=16$: $S = 15/4 = 3.75$.
- Bounds: $0 \le S \le p$; $S > p$ противоречит выбору лучшего serial (time-slicing).
- Superlinear 1: параллельная версия делает меньше работы (DFS по поддеревьям).
- Superlinear 2: resource-based — кэш. 1 PE: $0.8\cdot2 + 0.2\cdot100 = 21.6$ ns; 2 PE: $0.9\cdot2 + 0.08\cdot100 + 0.02\cdot400 = 17.8$ ns ⇒ $S = 2\cdot21.6/17.8 \approx 2.43$.
- Практика: HW7 — superlinear 5.26x на P = 4 (cache/TLB).

</details>

## 16. Discussion on Quantum Computers.

**Слайды:** [lecture-slides.pdf, 81](slides/lecture-slides.pdf#page=81) · **Выжимка:** [01 · History of computing (quantum era?)](parallel_exam.html#l01-h3), [01 · Moore's law (atomic level)](parallel_exam.html#l01-h5) · **Карточки:** [01](parallel_exam.html#l01-cards)

<details>
<summary>Доска</summary>

<div class="board">

<div class="board-head">Quantum Computers (in-class #4)</div>

<div class="board-kw"><b>Keywords:</b> clusters → cloud → quantum? (lecture 1) · Moore: ~2030 atomic level (slide 10) · modality · physical vs logical qubits · error correction · classical baseline · deployed / demonstrated / simulated / planned · accelerator next to HPC</div>

<div class="board-sub">8-point template for one 2025–26 result</div>

| # | point | # | point |
|---|---|---|---|
| 1 | modality & organisation | 5 | classical baseline |
| 2 | physical vs logical qubits | 6 | deployed / demonstrated / simulated / planned |
| 3 | experiment / workload | 7 | main limitation |
| 4 | accuracy / error metric | 8 | role of classical HPC |

<div class="board-sub">[доп.] Physical → logical</div>

Modalities: superconducting · trapped ions · neutral atoms. Noisy physical qubits → error correction → logical qubit (surface code, distance d):

$$n_{\text{phys}} \approx d^2 \text{ data} + (d^2 - 1) \text{ measure} = 2d^2 - 1$$

<div class="board-sub">Workflow with HPC</div>

<svg class="bd" viewBox="0 0 600 130" width="600" role="img" aria-label="Classical HPC sends circuit to QPU, syndromes go to HPC decoder, results verified by classical simulation"><rect class="box" x="10" y="30" width="120" height="40" rx="4"/><text class="t tc" x="70" y="55">classical HPC</text><rect class="box2" x="240" y="30" width="120" height="40" rx="4"/><text class="t tc" x="300" y="55">QPU</text><rect class="box" x="470" y="30" width="120" height="40" rx="4"/><text class="t tc" x="530" y="55">HPC decoder</text><path class="arr" d="M 130 50 L 236 50"/><text class="ts tc" x="185" y="42">circuit</text><path class="arr" d="M 360 50 L 466 50"/><text class="ts tc" x="415" y="42">syndromes</text><path class="arr" d="M 530 70 L 530 100 L 70 100 L 70 74"/><text class="ts tc" x="300" y="118">verify by classical simulation</text></svg>

**Quantum = accelerator next to HPC, not a replacement.**

</div>

**Пример на доске:** **[доп.]** два расчёта, которые связывают тему с HPC:

- Google Willow: 105 physical qubits, surface code $d = 3, 5, 7$.
- $d = 7$: $2 \cdot 7^2 - 1 = 97$ physical qubits → 1 logical qubit; logical error падает с ростом d («below threshold»).
- Classical state-vector simulation: $2^n$ amplitudes × 16 B:

| n qubits | memory | |
|---|---|---|
| 40 | $2^{40} \cdot 16$ B ≈ 17.6 TB | big HPC node set |
| 50 | $2^{50} \cdot 16$ B ≈ 18 PB | beyond any machine |

**Порядок рассказа:**
1. пишу место квантовых компьютеров в истории и слайд Мура → откуда тема в курсе.
2. пишу 8 пунктов in-class #4 → говорю, что это шаблон ответа.
3. пишу physical vs logical и считаю d = 7 → почему кубитов «мало».
4. рисую workflow с HPC → decoding, проверка, baseline.
5. считаю $2^n \cdot 16$ байт → почему классическая проверка упирается в память; вывод — accelerator.

**Вероятные вопросы:**
- *Will quantum computers replace supercomputers?* — No: they accelerate specific tasks (simulation of quantum systems, some algorithms) and need classical HPC for control, decoding and verification.
- *Why is the number of logical qubits what matters?* — Physical qubits are noisy; only error-corrected logical qubits can run long algorithms, and each costs ~100 physical qubits at d = 7.
- *How is this similar to GPUs?* — Both are accelerators in a hybrid system: the host prepares work, offloads it and post-processes results (topic 37, topic 13).

</details>

<details>
<summary>Ответ</summary>

**EN (to say at the exam):** Slide 81 is in-class exercise 4: find the current state of the art of quantum computers, choose one result or announced system from 2025–2026, and report its hardware modality and organisation, physical versus logical qubit count, the demonstrated experiment or workload, the reported accuracy or error metric, the classical baseline, whether it is deployed, demonstrated, simulated or only planned, the principal remaining limitation, and where classical HPC participates in the workflow. In the course timeline quantum computers appear as the possible next era after cloud computing, and the Moore's law slide says that by around 2030 we would reach the atomic level or the quantum computer. [доп.] Current machines use modalities such as superconducting qubits or trapped ions; the key distinction is between noisy physical qubits and error-corrected logical qubits, each built from many physical ones. For example, Google's Willow superconducting chip with 105 physical qubits demonstrated error correction below threshold, where the logical error rate decreases as the code grows, and later a physics-simulation algorithm claimed to run much faster than on the classical Frontier supercomputer. The main remaining limitation is error rates and the small number of logical qubits, so useful fault-tolerant quantum computing is still mostly planned. Classical HPC participates in the workflow by real-time decoding of error-correction data, by simulating quantum circuits to verify results, and by providing the classical baseline, so quantum computers are expected to work as accelerators alongside HPC rather than replace it.

**Ключевые пункты:**
- **In-class #4 (вопрос):** результат/система 2025–2026: 1) модальность и организация; 2) physical vs logical qubits; 3) что продемонстрировано; 4) accuracy/fidelity/error; 5) classical baseline; 6) deployed / demonstrated / simulated / planned; 7) главное ограничение; 8) роль classical HPC.
- Из слайдов: эпоха «202x — quantum computers?»; Moore's law → к ~2030 атомарный уровень / quantum computer.
- **[доп.]** Модальности: superconducting qubits (Google, IBM), trapped ions (Quantinuum, IonQ), neutral atoms.
- **[доп.]** Physical qubit — шумный; logical qubit — закодирован error correction из многих физических.
- **[доп.]** Пример ответа: Google Willow (105 physical qubits, superconducting) — error correction below threshold; позже алгоритм Quantum Echoes заявлен как намного быстрее, чем на Frontier; статус — demonstrated, не deployed.
- **[доп.]** Ограничение: error rates, мало logical qubits, масштабирование.
- **[доп.]** Роль HPC: decoding ошибок в реальном времени, симуляция схем для проверки, classical baseline ⇒ quantum как accelerator рядом с HPC.

</details>

## 17. Performance metrics of parallel systems: Efficiency; Amdahl's law.

**Слайды:** [lecture-slides.pdf, 82–84](slides/lecture-slides.pdf#page=82) · **Выжимка:** [04 · Efficiency](parallel_exam.html#l04-h14), [04 · Example: adding n numbers](parallel_exam.html#l04-h11), [04 · Amdahl's law](parallel_exam.html#l04-h15) · **Карточки:** [04](parallel_exam.html#l04-cards) · **Домашка:** [HW 4](parallel_exam.html#hw4), [HW 10](parallel_exam.html#hw10)

<details>
<summary>Доска</summary>

<div class="board">

<div class="board-head">Efficiency · Amdahl's Law</div>

<div class="board-kw"><b>Keywords:</b> strong-scaling efficiency · 0 &lt; E ≤ 1 · measured E &gt; 1: cache, aggregate bandwidth, less work, weak baseline · 100 % CPU ≠ good E · fixed workload · serial fraction σ · S ≤ 1/σ</div>

$$E_p(N) = \frac{S_p(N)}{p} = \frac{T_1(N)}{p\,T_p(N)}$$

Tree sum of 16 numbers: $S = 3.75$, $E = 3.75/16 = 0.23$, $E = \Theta(1/\log n)$.

<div class="board-sub">Amdahl (fixed workload)</div>

$$T_p = T_s\left(\sigma + \frac{1-\sigma}{p}\right) + T_{\text{overhead}}(p)$$

$$S = \frac{1}{\sigma + \frac{1-\sigma}{p}} \le \frac{1}{\sigma}$$

<svg class="bd" viewBox="0 0 470 250" width="470" role="img" aria-label="Amdahl speedup curves saturating at 2, 4, 10 and 20 for 50, 75, 90 and 95 percent parallel"><path class="arr" d="M 50 220 L 400 220"/><path class="arr" d="M 50 220 L 50 10"/><text class="tb" x="404" y="224">p</text><text class="tb" x="30" y="16">S</text><text class="ts" x="26" y="224">0</text><text class="ts" x="22" y="124">10</text><text class="ts" x="22" y="24">20</text><path class="dash" d="M 50 120 L 380 120"/><path class="dash" d="M 50 20 L 380 20"/><text class="ts tc" x="50" y="238">1</text><text class="ts tc" x="160" y="238">10</text><text class="ts tc" x="270" y="238">100</text><text class="ts tc" x="380" y="238">1000</text><path class="ln" d="M 50 210 L 83 207 L 116 204 L 160 202 L 193 201 L 237 200 L 270 200 L 380 200"/><path class="ln" d="M 50 210 L 83 204 L 116 197 L 160 189 L 193 185 L 237 182 L 270 181 L 303 181 L 380 180"/><path class="ln" d="M 50 210 L 83 202 L 116 189 L 160 167 L 193 151 L 237 135 L 270 128 L 303 124 L 380 121"/><path class="ln" d="M 50 210 L 83 201 L 116 185 L 160 151 L 193 117 L 237 75 L 270 52 L 303 37 L 380 24"/><text class="tr" x="388" y="34">95 % → 20</text><text class="t" x="388" y="124">90 % → 10</text><text class="t" x="388" y="182">75 % → 4</text><text class="t" x="388" y="204">50 % → 2</text></svg>

<div class="board-sub">p on log scale · serial part limits STRONG scaling</div>

</div>

**Пример на доске:** таблица Amdahl для σ = 0.05 (слайд 84) с вычислением:

- $p = 10$: $S = \frac{1}{0.05 + 0.95/10} = \frac{1}{0.145} = 6.9$, $E = 69\,\%$.

| p | 2 | 4 | 10 | 20 | 100 | ∞ |
|---|---|---|---|---|---|---|
| S | 1.9 | 3.5 | 6.9 | 10.3 | 16.8 | 20 |
| E | 95 % | 87 % | 69 % | 51 % | 17 % | 0 |

- $\sigma = 0.67$, $p = 10$: $S = \frac{1}{0.67 + 0.033} = 1.42$.

Практика: HW 10 — $T_P \approx T_1/P + c$, при $P = 36$ $S = 13.85$, $E = 0.38$.

**Порядок рассказа:**
1. пишу формулу efficiency и границы → когда измеренная E > 1.
2. считаю пример дерева 16 чисел → E ≈ 0.23; 100% загрузки ≠ эффективность.
3. пишу закон Амдала с σ, вывожу $S \le 1/\sigma$.
4. считаю таблицу σ = 0.05 → speedup насыщается, efficiency падает.
5. рисую график для 50/75/90/95% → вывод: serial part ограничивает strong scaling; HW 10.

**Вероятные вопросы:**
- *Why is Amdahl's law too pessimistic in practice?* — It assumes σ is constant, but for bigger problems the serial fraction usually shrinks; this is Gustafson's view (topic 18).
- *Where does σ come from in a real program?* — I/O, initialisation, sequential reductions, and data that one rank must gather, e.g. the Gather of C on rank 0 in HW 10.
- *How does load imbalance show up in Amdahl's model?* — As extra T_overhead(p): processors wait for the slowest one, so measured S is below the Amdahl curve (topic 14, topic 19).

</details>

<details>
<summary>Ответ</summary>

**EN (to say at the exam):** Strong-scaling efficiency measures the achieved speedup relative to the ideal p-fold speedup on p identical processing elements: E_p(N) = S_p(N)/p = T_1(N) / (p·T_p(N)). Under the usual work-preserving model 0 < E ≤ 1, but a measured E > 1 is possible because of cache effects, additional aggregate memory bandwidth, reduced work or a weak baseline. Example: computing the global sum of 16 partial sums with 16 processing elements takes 4 steps instead of 15, so S = 3.75 and E ≈ 0.23, and asymptotically E = Θ(1/log n). Note that all cores can show 100% utilisation while efficiency is poor, because they may be busy waiting, recomputing, contending or performing overhead. Amdahl's law is for a fixed workload: let σ be the fraction of the reference execution time that remains serial, and assume the rest 1 − σ is parallelised optimally. Then T_p = T_s(σ + (1 − σ)/p) plus overhead, and the speedup S = 1 / (σ + (1 − σ)/p) is bounded by 1/σ. For example, with σ = 0.67 and P = 10 the speedup is only 1.42, and with σ = 0.05 the maximum speedup is 6.9 on 10 processors, 16.8 on 100, and never more than 20, while efficiency drops from 95% on 2 processors to 17% on 100. So the serial part limits strong scaling: on the Amdahl plot, 50, 75, 90 and 95% parallel portions saturate at speedups 2, 4, 10 and 20.

**Ключевые пункты:**
- $E_p(N) = \frac{S_p(N)}{p} = \frac{T_1(N)}{p\,T_p(N)}$; $0 < E \le 1$ в work-preserving модели.
- $E > 1$ при измерениях: cache, aggregate bandwidth, reduced work, weak baseline.
- Пример: 16 частичных сумм на 16 PE: $T_s = 15$, $T_p = 4$ ⇒ $S = 3.75$, $E \approx 0.234$; $E = \Theta(1/\log n)$.
- 100% utilisation ≠ хорошая efficiency (busy waiting, recomputing, contention).
- Amdahl (fixed workload): $T_p = T_s(\sigma + \frac{1-\sigma}{p}) + T_{overhead}(p)$.
- $S = \frac{1}{\sigma + (1-\sigma)/p} \le \frac{1}{\sigma}$.
- Примеры: $\sigma = 0.67$, $P = 10$ ⇒ 1.42; $\sigma = 0.05$: P=10 → 6.9 (69%), P=100 → 16.8 (17%), ∞ → 20.
- Практика: HW10 — strong scaling упирается в часть, не уменьшающуюся с P ($T_P = T_1/P + c$).

</details>

## 18. Gustafson-Barsis' law; Scaled efficiency; Methods to increase parallel efficiency; Cost of Parallel Algorithm.

**Слайды:** [lecture-slides.pdf, 85–89](slides/lecture-slides.pdf#page=85) · **Выжимка:** [04 · Gustafson-Barsis' law](parallel_exam.html#l04-h16), [04 · Scaled efficiency](parallel_exam.html#l04-h17), [04 · Methods to increase efficiency](parallel_exam.html#l04-h18), [04 · Cost of a parallel algorithm](parallel_exam.html#l04-h19) · **Карточки:** [04](parallel_exam.html#l04-cards) · **Домашка:** [HW 9](parallel_exam.html#hw9), [HW 10](parallel_exam.html#hw10), [HW 7](parallel_exam.html#hw7)

<details>
<summary>Доска</summary>

<div class="board">

<div class="board-head">Gustafson–Barsis · Scaled Efficiency · Cost</div>

<div class="board-kw"><b>Keywords:</b> Amdahl: same problem faster · Gustafson: bigger problem, same time · σ = σ(N) decreases with N · Sandia 1988, nCUBE 1024 · weak scaling test · overlap comm + comp · extra computation instead of comm · profiling · cost = processor-time product · cost-optimal</div>

$$S_G(p) = \sigma + p(1-\sigma) = p - (p-1)\,\sigma$$

<div class="board-sub">σ = serial fraction of the PARALLEL run</div>

Sandia 1988, nCUBE p = 1024: scaled S ≈ 1016–1020 at σ ≈ 0.004–0.008, while Amdahl's bound $1/\sigma$ = 125–250.

<div class="board-sub">Scaled efficiency = weak scaling test</div>

$$E_S(N, P) = \frac{t_{\text{seq}}(N)}{t_{\text{par}}(P N, P)}$$

<svg class="bd" viewBox="0 0 440 195" width="440" role="img" aria-label="Runtime versus P: ideal weak scaling stays constant, strong scaling falls then flattens"><path class="arr" d="M 50 170 L 420 170"/><path class="arr" d="M 50 170 L 50 15"/><text class="tb" x="410" y="188">P</text><text class="tb" x="32" y="24">t</text><path class="dash" d="M 60 50 L 400 50"/><text class="ts" x="220" y="42">weak (ideal): t = const</text><path class="ln" d="M 60 50 C 120 130 200 150 400 155"/><text class="ts" x="240" y="125">strong: falls, flattens</text></svg>

<div class="board-sub">Methods to increase E</div>

| method | example |
|---|---|
| overlap comm + comp | non-blocking sparse Ax in DD: send boundary, compute interior, wait |
| extra computation instead of comm | broadcast only the random seed |
| profiling | gprof `-pg`, mpiP, Vampir, HPCToolkit |

<div class="board-sub">Cost (work, processor-time product)</div>

$$C = p\,T_P \qquad \text{cost-optimal: } p\,T_P = \Theta(T_S) \iff E = \Theta(1)$$

</div>

**Пример на доске:** два расчёта — Gustafson против Amdahl и cost-оптимальная сумма (слайды 85, 89):

| σ = 0.05 | Amdahl | Gustafson |
|---|---|---|
| p = 10 | 6.9 | $10 - 9\cdot0.05 = 9.55$ |
| p = 100 | 16.8 | $100 - 99\cdot0.05 = 95.05$ |

- nCUBE: $1024 - 1023\cdot0.004 = 1019.9$; $1024 - 1023\cdot0.008 = 1015.8$.

Сумма $n = 16$:

| p | $T_P$ | cost $p\,T_P$ | vs $T_S = 15$ |
|---|---|---|---|
| 16 | 4 | $16\cdot4 = 64$ | not cost-optimal |
| 4 | 3 local adds + 2 tree = 5 | $4\cdot5 = 20$ | $E = 15/20 = 0.75$ |

**Порядок рассказа:**
1. пишу «does Amdahl hold?» → σ зависит от N; эксперимент Sandia на nCUBE.
2. пишу формулу Густафсона и считаю против Амдала для σ = 0.05.
3. пишу scaled efficiency → weak scaling test; HW 10: при $N = nP$ работа matmul растёт как $P^2$.
4. пишу методы повышения эффективности → overlap (HW 7, Isend/Irecv), seed вместо данных, profiling.
5. пишу cost и считаю сумму 16 чисел → p = 16 не оптимально, p = 4 с локальными суммами — cost-optimal.

**Вероятные вопросы:**
- *Do Amdahl and Gustafson contradict each other?* — No: they answer different questions (fixed size vs fixed time) and use σ measured on different runs (serial reference vs parallel run) (topic 17).
- *Why did HW 10's weak scaling efficiency look terrible?* — With N = nP matmul work per process grows as P², so E_S ≈ 1/P² even for a perfect code; one must keep work per process constant, N ∝ P^(1/3).
- *Why did overlap in HW 7 give only a few percent?* — Computation per ring step was much larger than transfer, and MPI progress happened mostly inside Waitall (topic 36).

</details>

<details>
<summary>Ответ</summary>

**EN (to say at the exam):** Does Amdahl's law hold? Mathematically yes, but in general σ = σ(N) is not constant, and usually σ decreases as N grows. Gustafson and Barsis at Sandia in 1988 obtained on a 1024-processor nCUBE a scaled speedup of about 1016–1020 with σ ≈ 0.004–0.008, where Amdahl's law would predict only 125–250. The scaled speedup is S_G(p) = σ + p(1 − σ) = p − (p − 1)σ, where σ is the serial fraction of the parallel run. Amdahl asks how quickly we can solve the same problem, while Gustafson asks how much larger a problem we can solve in approximately the same time; an algorithm is effectively parallel if σ → 0 as N → ∞. Scaled efficiency E_S(N, P) = t_seq(N) / t_par(P·N, P) is checked by the weak scaling test: the problem size grows with the number of processors, and we ask whether the time stays the same; ideal weak scaling means constant runtime. Efficiency is influenced by communication time, waiting time, additional computations and the algorithm itself. Methods to increase it are overlapping communication and computation, for example starting non-blocking communication in a sparse Ax in domain decomposition and computing the interior meanwhile, and doing extra computation instead of communication, for example broadcasting only a random seed and generating numbers in parallel; profiling tools help find the bottlenecks. Finally, the cost of a parallel algorithm is p·T_P, also called work or processor-time product, and a system is cost-optimal if its cost is asymptotically equal to the serial cost, so E = Θ(1). Adding n numbers on n processors costs n log n versus Θ(n) serial, so it is not cost-optimal; if each processor first sums a local block and then does a tree reduction, with p = Θ(n / log n) we get T_p = Θ(log n) and cost Θ(n), which is cost-optimal.

**Ключевые пункты:**
- Amdahl математически верен, но $\sigma = \sigma(N)$, обычно убывает с ростом N.
- Gustafson-Barsis 1988, nCUBE 1024: scaled speedup ~1016–1020 при $\sigma \approx 0.004…0.008$ (Amdahl: 125–250).
- $S_G(p) = \sigma + p(1-\sigma) = p - (p-1)\sigma$; Amdahl — та же задача быстрее; Gustafson — бо́льшая задача за то же время. Effectively parallel: $\sigma \to 0$ при $N \to \infty$.
- Scaled efficiency $E_S(N,P) = \frac{t_{seq}(N)}{t_{par}(P N, P)}$ — WEAK SCALING TEST; идеал — постоянное время.
- Методы: overlap communication/computation (non-blocking Ax в DD); extra computations instead of communication (broadcast seed); profiling (gprof `-pg`, mpiP, Vampir, HPCToolkit…).
- Cost $= p T_P$ (work, processor-time product); cost-optimal: $p T_P = \Theta(T_S)$ ⇒ $E = \Theta(1)$.
- Сложение n чисел на n PE: cost $n\log n$ ⇒ не cost-optimal; локальные суммы + tree: $T_p = \Theta(n/p + \log p)$, при $p = \Theta(n/\log n)$ cost $\Theta(n)$.
- Практика: HW9/HW10 — weak scaling; HW7 — overlap через Isend/Irecv.

</details>
## 19. General parallel algorithm design principles; load balancing

**Слайды:** [lecture-slides.pdf, 90–94](slides/lecture-slides.pdf#page=90) · **Выжимка:** [06 · Parallel algorithm](parallel_exam.html#l06-h1), [06 · What design includes](parallel_exam.html#l06-h2), [06 · Two key steps](parallel_exam.html#l06-h3), [06 · Manager–worker model](parallel_exam.html#l06-h4) · **Карточки:** [06](parallel_exam.html#l06-cards) · **Домашка:** [HW 9](parallel_exam.html#hw9)

<details>
<summary>Доска</summary>

<div class="board">

<div class="board-head">Parallel algorithm design · Load balancing</div>

<div class="board-kw"><b>Keywords:</b> sequential = recipe · parallel = recipe + concurrency · identify concurrency · map to processes · distribute data · manage shared access · synchronize · decomposition · mapping · load balancing (no idle, no overloaded) · manager–worker = dynamic balancing</div>

$$T_{\text{parallel}} = \max_i \, T_i \qquad (\text{set by the slowest process})$$

<div class="board-sub">Two key steps</div>

<svg class="bd" viewBox="0 0 550 90" width="550" role="img" aria-label="Problem to tasks by decomposition, tasks to processes by mapping, with load balancing"><rect class="box" x="10" y="10" width="110" height="34" rx="4"/><text class="t tc" x="65" y="32">PROBLEM</text><path class="arr" d="M 122 27 L 218 27"/><text class="ts tc" x="170" y="20">decomposition</text><rect class="box" x="220" y="10" width="90" height="34" rx="4"/><text class="t tc" x="265" y="32">TASKS</text><path class="arr" d="M 312 27 L 418 27"/><text class="ts tc" x="365" y="20">mapping</text><rect class="box" x="420" y="10" width="120" height="34" rx="4"/><text class="t tc" x="480" y="32">PROCESSES</text><path class="dash" d="M 365 30 L 365 52"/><rect class="box2" x="300" y="52" width="130" height="30" rx="4"/><text class="t tc" x="365" y="72">load balancing</text></svg>

<div class="board-sub">Manager–worker model (HW 9)</div>

<svg class="bd" viewBox="0 0 560 202" width="560" role="img" aria-label="Manager-worker model: manager sends tasks, workers send requests and results"><rect class="box2" x="200" y="10" width="140" height="36" rx="4"/><text class="tb tc" x="270" y="33">MANAGER</text><rect class="box" x="40" y="120" width="100" height="34" rx="4"/><text class="t tc" x="90" y="142">W1</text><rect class="box3" x="220" y="120" width="100" height="34" rx="4"/><text class="t tc" x="270" y="142">W2 (fast)</text><rect class="box" x="400" y="120" width="100" height="34" rx="4"/><text class="t tc" x="450" y="142">W3</text><path class="arr" d="M 215 46 L 95 118"/><path class="arr-r" d="M 112 118 L 232 46"/><path class="arr" d="M 260 46 L 260 118"/><path class="arr-r" d="M 280 118 L 280 46"/><path class="arr" d="M 325 46 L 445 118"/><path class="arr-r" d="M 428 118 L 308 46"/><text class="tb" x="45" y="82">TASK / STOP</text><text class="tr" x="395" y="82">REQUEST / RESULT</text><text class="ts tc" x="280" y="176">free worker asks for the next task → faster worker gets more tasks</text><text class="ts tc" x="280" y="194">tasks too small → manager = BOTTLENECK</text></svg>

| tag | direction | meaning |
|---|---|---|
| REQUEST | worker → manager | I am free |
| TASK | manager → worker | next block $A_{ik}B_{kj}$ |
| RESULT | worker → manager | computed block |
| STOP | manager → worker | no tasks left |

</div>

**Пример на доске:** 6 одинаковых задач, 2 workers: W1 делает задачу за 1, W2 — за 0.5 **[доп.]**.

<svg class="bd" viewBox="0 0 540 200" width="540" role="img" aria-label="Static versus dynamic schedule of six tasks on two workers"><text class="ts" x="100" y="14">static 3 + 3</text><text class="tb" x="14" y="40">W1</text><text class="tb" x="14" y="70">W2</text><rect class="box" x="100" y="22" width="118" height="26" rx="3"/><text class="t tc" x="159" y="40">t1</text><rect class="box" x="220" y="22" width="118" height="26" rx="3"/><text class="t tc" x="279" y="40">t2</text><rect class="box" x="340" y="22" width="118" height="26" rx="3"/><text class="t tc" x="399" y="40">t3</text><rect class="box3" x="100" y="52" width="58" height="26" rx="3"/><text class="t tc" x="129" y="70">t4</text><rect class="box3" x="160" y="52" width="58" height="26" rx="3"/><text class="t tc" x="189" y="70">t5</text><rect class="box3" x="220" y="52" width="58" height="26" rx="3"/><text class="t tc" x="249" y="70">t6</text><text class="tr" x="470" y="40">T = 3.0</text><text class="ts" x="100" y="104">dynamic (manager–worker, ask when free)</text><text class="tb" x="14" y="130">W1</text><text class="tb" x="14" y="160">W2</text><rect class="box" x="100" y="112" width="118" height="26" rx="3"/><text class="t tc" x="159" y="130">t1</text><rect class="box" x="220" y="112" width="118" height="26" rx="3"/><text class="t tc" x="279" y="130">t5</text><rect class="box3" x="100" y="142" width="58" height="26" rx="3"/><text class="t tc" x="129" y="160">t2</text><rect class="box3" x="160" y="142" width="58" height="26" rx="3"/><text class="t tc" x="189" y="160">t3</text><rect class="box3" x="220" y="142" width="58" height="26" rx="3"/><text class="t tc" x="249" y="160">t4</text><rect class="box3" x="280" y="142" width="58" height="26" rx="3"/><text class="t tc" x="309" y="160">t6</text><text class="tb" x="470" y="145">T = 2.0</text><path class="ln" d="M 100 176 L 460 176"/><text class="ts tc" x="100" y="192">0</text><text class="ts tc" x="160" y="192">0.5</text><text class="ts tc" x="220" y="192">1</text><text class="ts tc" x="280" y="192">1.5</text><text class="ts tc" x="340" y="192">2</text><text class="ts tc" x="400" y="192">2.5</text><text class="ts tc" x="460" y="192">3</text></svg>

- Static 3 + 3: W1 заканчивает в 3.0, W2 — в 1.5 и простаивает ⇒ $T = 3.0$.
- Dynamic: $t=0$ W1←t1, W2←t2; $t=0.5$ W2←t3; $t=1$ W1←t5, W2←t4; $t=1.5$ W2←t6; всё готово в $t=2$: W1 сделал 2 задачи, W2 — 4 ⇒ $T = 2.0$.

HW 9: задача = блок $A_{ik}B_{kj}$, задач $m^3$: $m = 4$ → 64 задачи (sweet spot при $P = 5$), $m = 64$ → 262144 задачи, 6–12.6 s — manager bottleneck.

**Порядок рассказа:**
1. Пишу «sequential = recipe, parallel = recipe + concurrency» → говорю определение.
2. Пишу список design-шагов → коротко про каждый.
3. Рисую цепочку decomposition → mapping, вписываю load balancing → объясняю, что балансирует.
4. Рисую manager-worker → как работает request/task, почему это dynamic load balancing.
5. Пример static vs dynamic (3.0 vs 2.0) → быстрый worker берёт больше.
6. HW 9: granularity $m$ и bottleneck менеджера.

**Вероятные вопросы:**
- *How does load imbalance relate to efficiency and Amdahl's law?* — Idle time is overhead: parallel time is set by the slowest process, so efficiency drops even if the serial fraction is zero (topics 14, 17).
- *When is manager-worker a bad choice?* — When tasks are tiny relative to messages: the single manager becomes a bottleneck (HW 9, m = 64); also the manager itself does no computing.
- *What are the alternatives to dynamic balancing?* — Static mappings: block, cyclic, block-cyclic, graph partitioning (topics 28–30) — no runtime overhead but need known task sizes.

</details>

<details>
<summary>Ответ</summary>

**EN (to say at the exam):** A sequential algorithm is essentially a recipe, a sequence of basic steps for solving a problem on a serial computer. A parallel algorithm is a recipe that tells us how to solve the problem using multiple processors, and it involves more than just specifying the steps: it adds the dimension of concurrency, i.e. sets of steps that can be executed simultaneously. Parallel algorithm design may include some or all of the following: identifying portions of the work that can be performed concurrently; mapping the concurrent pieces of work onto multiple processes running in parallel; distributing the input, output and intermediate data; managing accesses to data shared by multiple processors; and synchronizing the processors at various stages of the execution. The two key steps are decomposition — dividing a computation into smaller computations — and mapping, or assignment — assigning computations to different processors for parallel execution. Between the computations and the available processors stands load balancing: the work should be assigned so that no processor idles while others are overloaded. One way to do the computation and the load balancing simultaneously, in a dynamic way that takes each processor's load and speed into account, is the manager–worker model: the manager hands out tasks, and a worker that finishes asks for the next one, so a faster worker simply gets more tasks. We implemented this in MPI for block matrix multiplication; the manager becomes a bottleneck when the tasks are too small.

**Ключевые пункты:**
- Sequential algorithm = recipe for a serial computer; parallel algorithm = recipe for multiple processors + **dimension of concurrency** (sets of steps executed simultaneously).
- Примеры лекции: matrix-vector multiplication, database query processing.
- Design включает: **identifying** concurrent work, **mapping** на processes, **distributing** input/output/intermediate data, **managing accesses** к shared data, **synchronizing**.
- Два ключевых шага: **decomposition** (разбить вычисление на меньшие) и **mapping/assignment** (назначить процессорам).
- Между computations и available processors — **load balancing**: никто не простаивает, никто не перегружен.
- **Manager–worker model**: dynamic load balancing с учётом **load** и **speed** каждого процессора; worker, освободившись, получает следующую задачу.
- HW 9: manager-worker matmul на mpi4py (`Probe(ANY_SOURCE)`, tags REQUEST/TASK/RESULT/STOP); manager — единая точка и bottleneck при мелких задачах.

</details>

## 20. What can go wrong when performing parallel computations? Fault-tolerant parallel programming

**Слайды:** [lecture-slides.pdf, 95–101](slides/lecture-slides.pdf#page=95) · **Выжимка:** [06 · Race condition, deadlock, livelock](parallel_exam.html#l06-h7), [06 · Other problems](parallel_exam.html#l06-h9), [06 · Taxonomy of causes](parallel_exam.html#l06-h10), [06 · Fault-tolerant programming (in-class 6)](parallel_exam.html#l06-h11) · **Карточки:** [06](parallel_exam.html#l06-cards) · **Домашка:** [HW 7](parallel_exam.html#hw7)

<details>
<summary>Доска</summary>

<div class="board">

<div class="board-head">What can go wrong · Fault tolerance</div>

<div class="board-kw"><b>Keywords:</b> race condition · data race · lock / critical section / atomic / reduction · deadlock · livelock · starvation · circular wait · dining philosophers · FP non-reproducibility · taxonomy of causes · resilience · checkpointing · replication · recovery (Spark: lineage)</div>

$$(10^{16} - 10^{16}) + 1 = 1 \qquad \text{vs} \qquad 10^{16} + (-10^{16} + 1) = 0$$

<div class="board-sub">FP addition is not associative → parallel order changes the result</div>

<div class="board-sub">Problems</div>

| problem | what happens | fix |
|---|---|---|
| race | shared data, ≥ 1 write, no sync → result depends on timing | lock, critical section, atomic, reduction |
| deadlock | no state change, no progress (circular wait) | resource ordering |
| livelock | states change, no progress | ordering, fairness |
| starvation | others progress, one never | fairness |

<div class="board-sub">Dining philosophers</div>

<svg class="bd" viewBox="0 0 340 240" width="340" role="img" aria-label="Five philosophers around a round table with a fork between each pair"><circle class="dash" cx="170" cy="130" r="42"/><text class="ts tc" x="170" y="134">table</text><circle class="box" cx="170" cy="35" r="20"/><text class="t tc" x="170" y="40">P0</text><circle class="box" cx="260" cy="101" r="20"/><text class="t tc" x="260" y="106">P1</text><circle class="box" cx="226" cy="207" r="20"/><text class="t tc" x="226" y="212">P2</text><circle class="box" cx="114" cy="207" r="20"/><text class="t tc" x="114" y="212">P3</text><circle class="box" cx="80" cy="101" r="20"/><text class="t tc" x="80" y="106">P4</text><text class="tr tc" x="206" y="85">f1</text><text class="tr tc" x="229" y="154">f2</text><text class="tr tc" x="170" y="197">f3</text><text class="tr tc" x="111" y="154">f4</text><text class="tr tc" x="134" y="85">f5</text></svg>

| all philosophers… | result |
|---|---|
| take LEFT fork, wait for the right one | DEADLOCK |
| put down and retry together | LIVELOCK |
| one is always beaten to the forks | STARVATION |
| fix: number the forks, take the LOWER number first | no circular wait |

<div class="board-sub">Taxonomy → fault tolerance</div>

| cause | response |
|---|---|
| safety | locks, atomics, reduction |
| liveness | ordering, fairness |
| communication / API | protocol checks |
| numerical | reproducible reduction |
| performance | profiling |
| **resilience** | **checkpointing · replication · recovery (Spark: lineage)** |

<div class="board-sub">FT = continue or correctly resume when components fail</div>

</div>

**Пример на доске:** race на банковском счёте, balance = 100, T1: deposit +50, T2: withdraw −30 **[доп.]** (числа свои, сценарий со слайда).

| step | T1 (+50) | T2 (−30) | balance |
|---|---|---|---|
| 1 | read 100 | | 100 |
| 2 | | read 100 | 100 |
| 3 | write 100 + 50 = 150 | | 150 |
| 4 | | write 100 − 30 = 70 | **70** |

- Итог 70, ожидали $100 + 50 - 30 = 120$ — обновление T1 потеряно.
- С lock: T1 read 100 → write 150; T2 read 150 → write 120.

HW 7: ring, каждый rank делает `Send` вправо, потом `Recv` слева → на больших сообщениях все висят в `Send` (deadlock); решение — `Sendrecv` или `Isend`/`Irecv` + `Waitall`.

**Порядок рассказа:**
1. Пишу RACE + пример счёта → показываю потерянное обновление 70 vs 120, fix — lock.
2. Пишу deadlock / livelock / starvation → различие по «state change / progress».
3. Рисую dining philosophers → три проблемы, fork numbering ломает circular wait.
4. Пишу FP-пример → non-reproducibility из-за неассоциативности.
5. Taxonomy → resilience → определение FT, checkpointing / replication / recovery.
6. HW 7 deadlock в кольце MPI.

**Вероятные вопросы:**
- *What is the cost of checkpointing?* — Periodic state writes to storage reduce efficiency even without failures and the work since the last checkpoint is lost; this is why IO500 matters (topic 32) and why Spark uses lineage instead (topic 44).
- *Why does MPI not give fault tolerance?* — If one rank dies the whole job usually fails; the slide says do not use MPI when fault tolerance is required (topic 36), MapReduce/Spark re-execute tasks instead (topics 39, 44).
- *Is a race the same as a data race?* — A data race is a specific case: conflicting accesses to the same location, at least one write, no synchronization; a race condition is any timing-dependent outcome.

</details>

<details>
<summary>Ответ</summary>

**EN (to say at the exam):** The classic example is a bank account balance updated by two threads, one doing deposits and one doing withdrawals: without synchronization the read-modify-write updates get lost and the final balance is wrong; the fix is a lock-protected critical section. This is a race condition: two or more threads access shared data at the same time and the outcome depends on the unpredictable timing; simultaneous reads are safe, while a data race requires conflicting accesses to the same location, at least one being a write, without adequate synchronization. A deadlock happens when processes wait for each other to release resources and are stuck forever; a livelock is similar, but the states keep changing and nobody progresses; starvation means one specific process never progresses while others do. The dining philosophers problem shows all three: if all pick up the left fork we get deadlock, if all release and retry together a livelock, and one philosopher always beaten to the forks starves; numbering the forks and always taking the lower-numbered one first breaks the circular wait. Other problems are data corruption, synchronization and communication errors, resource contention, load imbalance, time-dependent errors and floating-point non-reproducibility, because floating-point addition is not associative and the parallel order of operations differs. The slides classify the causes as safety/correctness, liveness, communication/API, numerical, performance and resilience problems. For resilience — a rank crash, node loss or silent bit flip — the typical responses are checkpointing, replication and recovery; this is fault tolerance: the ability of the program to continue or correctly resume when some components fail.

**Ключевые пункты:**
- **Race condition** (bank account, read-modify-write) → fix: lock-protected **critical section**; **data race** = conflicting accesses, хотя бы одна запись, без синхронизации.
- **Deadlock** (no state change, no progress) / **livelock** (state changes, no progress; special case of starvation) / **starvation** (others progress, one never).
- **Dining philosophers**: all take left fork → deadlock; all release & retry → livelock; one always beaten → starvation; fork numbering, lower first → breaks **circular wait**.
- Другие: data corruption, synchronization errors, fault tolerance issues, load balancing errors, communication errors, resource contention, FP non-reproducibility, dead code, time-dependent errors.
- FP: $(10^{16}-10^{16})+1 = 1$, но $10^{16}+(-10^{16}+1) \approx 0$ в double.
- Taxonomy: safety → locks/atomics/reduction; liveness → ordering/fairness; communication/API → protocol checks; numerical → reproducible reduction; performance (imbalance, **false sharing**) → profiling; **resilience** → **checkpointing, replication, recovery**.
- Средства: mutexes, semaphores, barriers, design patterns, testing, safe programming languages.
- HW 7: наивный `Send`→`Recv` в кольце → deadlock на больших сообщениях; решение `Sendrecv` или non-blocking.

**In-class #6:** *How to achieve fault tolerance in parallel programming? Give your definition of FT, choose one failure (process or node crash, corrupted checkpoint, silent data corruption, lost GPU, hanging worker) and post five bullets: failure model and lost state, detection, recovery mechanism, overhead, one limitation.*
- Определение: FT — способность параллельной программы продолжить или корректно возобновить выполнение при отказе части компонентов (processes, nodes, accelerators, data). **[доп.]**
- Пример — process/node crash: теряется память упавшего rank; обнаружение — timeout/heartbeat или ошибка MPI **[доп.]**; восстановление — restart с последнего **checkpoint** (все процессы откатываются); overhead — периодическая запись состояния на диск (поэтому IO500 важен для checkpoint-heavy приложений), снижает эффективность даже без сбоев; ограничение — теряется работа после последнего checkpoint, сам checkpoint может быть испорчен.
- Альтернативы из курса: **replication**; **lineage** в Spark (пересчёт только потерянных partitions, нет затрат без сбоев); MPI сам по себе FT не даёт («when not to use MPI: require fault tolerance»).

</details>

## 21. Decomposition, tasks and dependency graphs

**Слайды:** [lecture-slides.pdf, 102–107](slides/lecture-slides.pdf#page=102) · **Выжимка:** [07 · Decomposition and tasks](parallel_exam.html#l07-h1), [07 · Task dependency graph](parallel_exam.html#l07-h2) · **Карточки:** [07](parallel_exam.html#l07-cards)

<details>
<summary>Доска</summary>

<div class="board">

<div class="board-head">Decomposition · Tasks · Task-dependency graph</div>

<div class="board-kw"><b>Keywords:</b> decomposition · task = programmer-defined unit of computation (sizes may differ) · task-dependency graph = DAG · node = task · edge = dependency · graph may be disconnected · alternative decomposition</div>

$$y = Ab: \qquad T_i:\; y[i] = A[i,:] \cdot b, \quad i = 1, \dots, n$$

<div class="board-sub">y = Ab: n independent tasks, no edges</div>

<svg class="bd" viewBox="0 0 600 70" width="600" role="img" aria-label="Four independent matrix-vector tasks without edges"><rect class="box" x="10" y="8" width="130" height="34" rx="4"/><text class="t tc" x="75" y="30">T1 → y[1]</text><rect class="box" x="160" y="8" width="130" height="34" rx="4"/><text class="t tc" x="225" y="30">T2 → y[2]</text><rect class="box" x="310" y="8" width="130" height="34" rx="4"/><text class="t tc" x="375" y="30">T3 → y[3]</text><rect class="box" x="460" y="8" width="130" height="34" rx="4"/><text class="t tc" x="525" y="30">T4 → y[4]</text><text class="ts tc" x="300" y="62">no edges → the graph is disconnected, all tasks independent</text></svg>

<div class="board-sub">Query: MODEL = "Civic" AND YEAR = "2001" AND (COLOR = "Green" OR COLOR = "White")</div>

<svg class="bd" viewBox="0 0 630 195" width="630" role="img" aria-label="Task-dependency graph of the database query"><rect class="box" x="20" y="150" width="90" height="32" rx="4"/><text class="t tc" x="65" y="171">Civic</text><rect class="box" x="130" y="150" width="90" height="32" rx="4"/><text class="t tc" x="175" y="171">2001</text><rect class="box" x="330" y="150" width="90" height="32" rx="4"/><text class="t tc" x="375" y="171">White</text><rect class="box" x="440" y="150" width="90" height="32" rx="4"/><text class="t tc" x="485" y="171">Green</text><rect class="box" x="50" y="85" width="140" height="32" rx="4"/><text class="t tc" x="120" y="106">Civic AND 2001</text><rect class="box" x="360" y="85" width="140" height="32" rx="4"/><text class="t tc" x="430" y="106">White OR Green</text><rect class="box2" x="205" y="20" width="150" height="32" rx="4"/><text class="t tc" x="280" y="41">AND → ID 6734</text><path class="arr" d="M 65 150 L 105 117"/><path class="arr" d="M 175 150 L 140 117"/><path class="arr" d="M 375 150 L 410 117"/><path class="arr" d="M 485 150 L 450 117"/><path class="arr" d="M 150 85 L 250 52"/><path class="arr" d="M 400 85 L 310 52"/><text class="ts" x="545" y="41">1 task</text><text class="ts" x="545" y="106">2 tasks</text><text class="ts" x="545" y="171">4 leaf tasks</text></svg>

<div class="board-sub">Alternative decomposition: chain of ANDs → more sequential</div>

</div>

**Пример на доске:** считаю граф запроса (слайды 105–107) при единичных весах **[доп.]**.

| graph | tasks | max ready at once | critical path | avg concurrency |
|---|---|---|---|---|
| query, good DAG | 7 | 4 | 3 | $7/3 = 2.33$ |
| query, alternative | 7 | less | longer | less |
| $y = Ab$, $n = 4$ | 4 | 4 | 1 | 4 |

Та же задача, другой DAG ⇒ другой параллелизм.

**Порядок рассказа:**
1. Пишу определения decomposition и task → task может быть любого размера.
2. Пишу matvec → $n$ независимых tasks, граф без рёбер (disconnected).
3. Рисую DAG запроса снизу вверх → 4 листа, 2 промежуточных, итог.
4. Говорю про alternative decomposition → тот же запрос, граф последовательнее.
5. Считаю 7 / 3 → мост к granularity / critical path (тема 22).

**Вероятные вопросы:**
- *Why must the graph be acyclic?* — A cycle would mean a task waits for its own result; the DAG gives an order of execution.
- *How does the dependency graph limit speedup?* — Even with infinite processors time is at least the critical path; work / span bounds the average concurrency (topic 22, Brent topic 34).
- *Who decides the decomposition?* — The programmer; techniques are recursive, data, exploratory, speculative (topics 24–26).

</details>

<details>
<summary>Ответ</summary>

**EN (to say at the exam):** Decomposition is the process of dividing a computation into smaller parts, some or all of which may potentially be executed in parallel. Tasks are programmer-defined units of computation into which the main computation is subdivided by decomposition, and they need not all be of the same size. For example, dense matrix-vector multiplication y = Ab can be decomposed into n tasks, where task i computes y[i] as row i of A times b; these tasks are independent. In general some tasks use data produced by other tasks and must wait for them to finish. This is captured by a task-dependency graph: a directed acyclic graph whose nodes are tasks and whose directed edges are the dependencies; it can be disconnected — the matrix-vector example has no edges at all. The database query example, MODEL = "Civic" AND YEAR = "2001" AND (COLOR = "Green" OR COLOR = "White"), can be decomposed so that the four leaf tasks build tables for Civic, 2001, White and Green, then two tasks compute Civic AND 2001 and White OR Green, and the last task joins them. An alternative decomposition of the same query gives a more sequential graph, so the same problem admits different decompositions with different amounts of parallelism.

**Ключевые пункты:**
- **Decomposition** — разбиение вычисления на части, некоторые/все из которых могут выполняться параллельно.
- **Task** — programmer-defined unit of computation; tasks могут быть разного размера.
- Matrix-vector $y = Ab$: task $i$ считает $y[i]$, tasks независимы.
- **Task-dependency graph** = **DAG**: nodes — tasks, directed edges — dependencies; может быть **disconnected**.
- Database query (Civic AND 2001 AND (Green OR White)): листья → (Civic AND 2001), (White OR Green) → итог (ID 6734).
- Alternate decomposition того же запроса — более последовательный граф ⇒ разная степень параллелизма.

</details>

## 22. Granularity, Concurrency, and Task-Interaction

**Слайды:** [lecture-slides.pdf, 108–113](slides/lecture-slides.pdf#page=108) · **Выжимка:** [07 · Granularity, concurrency](parallel_exam.html#l07-h3), [07 · Critical path, average concurrency](parallel_exam.html#l07-h4), [07 · Task-interaction graph](parallel_exam.html#l07-h5) · **Карточки:** [07](parallel_exam.html#l07-cards) · **Домашка:** [HW 9](parallel_exam.html#hw9)

<details>
<summary>Доска</summary>

<div class="board">

<div class="board-head">Granularity · Concurrency · Task interaction</div>

<div class="board-kw"><b>Keywords:</b> granularity = number and size of tasks · fine-grained vs coarse-grained · max degree of concurrency · critical path · span T∞ · average degree of concurrency · task-interaction graph · overhead</div>

$$\text{average degree of concurrency} = \frac{W}{T_\infty}, \qquad W = \sum \text{task weights}, \quad T_\infty = \text{weight of the critical path}$$

<div class="board-sub">Granularity</div>

| | fine-grained | coarse-grained |
|---|---|---|
| tasks | many small | few large |
| matvec | 1 row per task | 4 tasks × block of rows |
| effect | more parallelism, more overhead | less overhead |

<div class="board-sub">Slide 111: same 7 tasks, different parallelism (number = weight, red = critical path)</div>

<svg class="bd" viewBox="0 0 640 335" width="640" role="img" aria-label="Two weighted task-dependency graphs from slide 111 with their critical paths"><text class="ts tc" x="40" y="14">t1</text><text class="ts tc" x="110" y="14">t2</text><text class="ts tc" x="190" y="14">t3</text><text class="ts tc" x="260" y="14">t4</text><circle class="box" cx="40" cy="40" r="20"/><text class="t tc" x="40" y="45">10</text><circle class="box" cx="110" cy="40" r="20"/><text class="t tc" x="110" y="45">10</text><circle class="box2" cx="190" cy="40" r="20"/><text class="t tc" x="190" y="45">10</text><circle class="box" cx="260" cy="40" r="20"/><text class="t tc" x="260" y="45">10</text><circle class="box" cx="75" cy="120" r="20"/><text class="t tc" x="75" y="125">6</text><text class="ts" x="101" y="124">t5</text><circle class="box2" cx="225" cy="120" r="20"/><text class="t tc" x="225" y="125">9</text><text class="ts" x="251" y="124">t6</text><circle class="box2" cx="150" cy="200" r="20"/><text class="t tc" x="150" y="205">8</text><text class="ts" x="176" y="204">t7</text><path class="arr" d="M 48 58.3 L 66.6 100.8"/><path class="arr" d="M 102 58.3 L 83.4 100.8"/><path class="arr-r" d="M 198 58.3 L 216.6 100.8"/><path class="arr" d="M 252 58.3 L 233.4 100.8"/><path class="arr" d="M 88.7 134.6 L 135.6 184.7"/><path class="arr-r" d="M 211.3 134.6 L 164.4 184.7"/><text class="tb tc" x="150" y="300">W = 63 · span = 27</text><text class="t tc" x="150" y="322">63 / 27 = 2.33</text><text class="ts tc" x="380" y="14">t1</text><text class="ts tc" x="450" y="14">t2</text><text class="ts tc" x="530" y="14">t3</text><text class="ts tc" x="600" y="14">t4</text><circle class="box2" cx="380" cy="40" r="20"/><text class="t tc" x="380" y="45">10</text><circle class="box" cx="450" cy="40" r="20"/><text class="t tc" x="450" y="45">10</text><circle class="box" cx="530" cy="40" r="20"/><text class="t tc" x="530" y="45">10</text><circle class="box" cx="600" cy="40" r="20"/><text class="t tc" x="600" y="45">10</text><circle class="box2" cx="415" cy="110" r="20"/><text class="t tc" x="415" y="115">6</text><text class="ts" x="441" y="114">t5</text><circle class="box2" cx="510" cy="180" r="20"/><text class="t tc" x="510" y="185">11</text><text class="ts" x="536" y="184">t6</text><circle class="box2" cx="580" cy="250" r="20"/><text class="t tc" x="580" y="255">7</text><text class="ts" x="606" y="254">t7</text><path class="arr-r" d="M 388.9 57.9 L 405.6 91.2"/><path class="arr" d="M 441.1 57.9 L 424.4 91.2"/><path class="arr" d="M 527.2 59.8 L 513 159.2"/><path class="arr-r" d="M 431.1 121.9 L 493.1 167.5"/><path class="arr" d="M 598.1 59.9 L 582 229.1"/><path class="arr-r" d="M 524.1 194.1 L 565.2 235.2"/><text class="tb tc" x="490" y="300">W = 64 · span = 34</text><text class="t tc" x="490" y="322">64 / 34 = 1.88</text></svg>

<div class="board-sub">Dependency vs interaction graph</div>

| graph | nodes | edges |
|---|---|---|
| task-dependency | tasks | ordering (DAG) |
| task-interaction | tasks | data exchange, may be undirected with cycles; sparse $y = Ax$: edge $i$–$j$ if $A[i,j] \ne 0$ |

<div class="board-sub">finer tasks → more parallelism BUT more overhead</div>

</div>

**Пример на доске:** оба графа слайда 111 (веса со слайда 111: tasks 1–4 = 10, task 6 = 9, task 5 = 6, task 7 = 8; правый граф: 10×4, task 5 = 6, task 6 = 11, task 7 = 7).

| | left graph | right graph |
|---|---|---|
| edges | t1, t2 → t5; t3, t4 → t6; t5, t6 → t7 | t1, t2 → t5; t3, t5 → t6; t4, t6 → t7 |
| $W$ | $4 \cdot 10 + 6 + 9 + 8 = 63$ | $4 \cdot 10 + 6 + 11 + 7 = 64$ |
| critical path | t3 → t6 → t7: $10 + 9 + 8 = 27$ | t1 → t5 → t6 → t7: $10 + 6 + 11 + 7 = 34$ |
| average concurrency | $63/27 = 2.33$ | $64/34 = 1.88$ |
| max concurrency | 4 | 4 |

Те же 7 tasks, но правый граф менее параллельный.

HW 9 bonus A: $m^3$ задач; $m = 4$ (64 задачи) — 0.266 s при $P = 5$, $m = 64$ (262144) — 6–12.6 s.

**Порядок рассказа:**
1. Пишу granularity, fine vs coarse → пример matvec.
2. Пишу max degree of concurrency → ограничена зависимостями, не числом tasks.
3. Рисую DAG с весами → critical path, span.
4. Считаю $W/T_\infty$ = 2.33 vs 1.88 → один размер, разный параллелизм.
5. Task-interaction graph, sparse matvec → коммуникация.
6. HW 9: слишком мелко — overhead доминирует.

**Вероятные вопросы:**
- *How is this related to Brent's theorem?* — W is T1 and the span is T_inf; Brent gives T1/p ≤ Tp ≤ T1/p + T_inf, so with p well above W/T_inf extra processors do not help (topic 34).
- *Is finer always better?* — No: more tasks mean more scheduling and communication overhead (HW 9, topics 6, 14).
- *Difference between dependency and interaction graph?* — Dependency graph is a DAG of ordering; interaction graph shows data exchange, can be undirected and have cycles.

</details>

<details>
<summary>Ответ</summary>

**EN (to say at the exam):** The number and size of tasks into which a problem is decomposed determines the granularity of the decomposition: many small tasks give a fine-grained decomposition, a few large tasks a coarse-grained one — for matrix-vector multiplication one row per task versus four tasks with a block of rows each. The maximum degree of concurrency is the largest number of tasks that can be ready at the same time; it is limited by dependencies and resources, not simply by the total number of tasks. The critical path is the longest weighted path from an entry task to an exit task; its weight is the span, the execution time even with arbitrarily many processors. The average degree of concurrency is W divided by the span, where W is the total work. On the slides two graphs with seven tasks give 63/27 ≈ 2.33 and 64/34 ≈ 1.88, so decompositions with the same number of tasks can expose very different parallelism. Finer tasks may expose more parallelism, but they also increase scheduling and communication overhead. Besides granularity and concurrency, speedup is limited by the interaction among tasks on different processors, described by a task-interaction graph whose edges connect tasks that exchange data; for sparse matrix-vector multiplication task i needs x[j] whenever A[i,j] is nonzero.

**Ключевые пункты:**
- **Granularity** = число и размер tasks: **fine-grained** (много мелких) vs **coarse-grained** (мало крупных).
- **Maximum degree of concurrency** — max число одновременно готовых tasks; ограничено dependencies и ресурсами.
- **Critical path** — longest weighted path entry→exit; его вес — span $T_\infty$.
- **Average degree of concurrency** $= W / T_\infty$; примеры: $63/27 = 2.33$, $64/34 = 1.88$.
- Свойство алгоритма; реальный speedup зависит ещё от mapping и overhead.
- Мелкие tasks: больше параллелизма, но больше scheduling/communication overhead.
- **Task-interaction graph**: nodes — tasks, edges — interacting tasks (может быть undirected, с циклами); sparse matvec: ребро $i$–$j$, если $A[i,j] \ne 0$.
- HW 9 bonus A: granularity в manager-worker — sweet spot $m = 4$ ($P = 5$); $m = 64$ (262144 задачи) в разы медленнее.

</details>

## 23. Process mapping

**Слайды:** [lecture-slides.pdf, 114–116](slides/lecture-slides.pdf#page=114) · **Выжимка:** [07 · Processes and mapping](parallel_exam.html#l07-h6) · **Карточки:** [07](parallel_exam.html#l07-cards)

<details>
<summary>Доска</summary>

<div class="board">

<div class="board-head">Processes · Mapping</div>

<div class="board-kw"><b>Keywords:</b> process = abstract entity: code + data of a task → output · may synchronize / communicate · mapping = assigning tasks to processes · decomposition → degree of concurrency · mapping → how much of it is used, how efficiently · processes ≠ processors</div>

$$S = \frac{W}{T_p}, \qquad E = \frac{S}{p}$$

<div class="board-sub">Mapping the slide-111 graph onto P0–P3</div>

<svg class="bd" viewBox="0 0 600 235" width="600" role="img" aria-label="Task-dependency graph with tasks mapped to processes P0 to P3"><text class="ts tc" x="40" y="14">P0</text><text class="ts tc" x="110" y="14">P1</text><text class="ts tc" x="190" y="14">P2</text><text class="ts tc" x="260" y="14">P3</text><circle class="box2" cx="40" cy="40" r="20"/><text class="t tc" x="40" y="45">T1</text><circle class="box" cx="110" cy="40" r="20"/><text class="t tc" x="110" y="45">T2</text><circle class="box" cx="190" cy="40" r="20"/><text class="t tc" x="190" y="45">T3</text><circle class="box" cx="260" cy="40" r="20"/><text class="t tc" x="260" y="45">T4</text><circle class="box2" cx="75" cy="120" r="20"/><text class="t tc" x="75" y="125">T5</text><text class="ts" x="101" y="124">P0</text><circle class="box" cx="225" cy="120" r="20"/><text class="t tc" x="225" y="125">T6</text><text class="ts" x="251" y="124">P2</text><circle class="box2" cx="150" cy="200" r="20"/><text class="t tc" x="150" y="205">T7</text><text class="ts" x="176" y="204">P0</text><path class="arr" d="M 48 58.3 L 66.6 100.8"/><path class="arr" d="M 102 58.3 L 83.4 100.8"/><path class="arr" d="M 198 58.3 L 216.6 100.8"/><path class="arr" d="M 252 58.3 L 233.4 100.8"/><path class="arr" d="M 88.7 134.6 L 135.6 184.7"/><path class="arr" d="M 211.3 134.6 L 164.4 184.7"/><text class="tb" x="310" y="45">leaves: one per process</text><text class="t" x="310" y="115">T5, T6, T7 → on a parent's process</text><text class="ts" x="310" y="135">one input is already local → less data movement</text><text class="ts" x="310" y="205">amber = tasks on P0</text></svg>

| processes | processors |
|---|---|
| logical computing agents | hardware units |
| perform tasks | physically perform the computation |

</div>

**Пример на доске:** тот же левый граф слайда 111 (тема 22: T1–T4 = 10, T5 = 6, T6 = 9, T7 = 8) на P0–P3 **[доп.]**.

<svg class="bd" viewBox="0 0 520 180" width="520" role="img" aria-label="Timeline of the mapping on four processes, finishing at time 27"><text class="tb" x="10" y="38">P0</text><text class="tb" x="10" y="70">P1</text><text class="tb" x="10" y="102">P2</text><text class="tb" x="10" y="134">P3</text><rect class="box" x="50" y="20" width="138" height="26" rx="3"/><text class="t tc" x="119" y="38">T1 (10)</text><rect class="box" x="190" y="20" width="82" height="26" rx="3"/><text class="t tc" x="231" y="38">T5 (6)</text><text class="ts tc" x="295" y="38">idle</text><rect class="box2" x="316" y="20" width="110" height="26" rx="3"/><text class="t tc" x="371" y="38">T7 (8)</text><rect class="box" x="50" y="52" width="138" height="26" rx="3"/><text class="t tc" x="119" y="70">T2 (10)</text><text class="ts tc" x="250" y="70">idle</text><rect class="box2" x="50" y="84" width="138" height="26" rx="3"/><text class="t tc" x="119" y="102">T3 (10)</text><rect class="box2" x="190" y="84" width="124" height="26" rx="3"/><text class="t tc" x="252" y="102">T6 (9)</text><text class="ts tc" x="371" y="102">idle</text><rect class="box" x="50" y="116" width="138" height="26" rx="3"/><text class="t tc" x="119" y="134">T4 (10)</text><text class="ts tc" x="300" y="134">idle</text><path class="arr-r" d="M 306 84 L 330 48"/><text class="tr" x="440" y="38">Tp = 27</text><path class="ln" d="M 50 154 L 428 154"/><text class="ts tc" x="50" y="170">0</text><text class="ts tc" x="190" y="170">10</text><text class="ts tc" x="274" y="170">16</text><text class="ts tc" x="316" y="170">19</text><text class="ts tc" x="428" y="170">27</text></svg>

- Amber = critical path T3 → T6 → T7; красная стрелка — результат T6 переходит с P2 на P0.
- $T_p = 27$ = span, $S = 63/27 = 2.33$, $E = 2.33/4 = 0.58$.
- P1 и P3 простаивают после $t = 10$, P0 ждёт T6 с 16 до 19.

**Порядок рассказа:**
1. Пишу определение process → чем отличается от task.
2. Пишу mapping, «decomposition задаёт, mapping использует».
3. Рисую граф с подписями P0–P3 → правило «на процесс родителя».
4. Рисую timeline → $S = 2.33$, $E = 0.58$, почему P1, P3 простаивают.
5. Processes vs processors → гибридное железо.

**Вероятные вопросы:**
- *Why put T5 on P0 and not on P1?* — Either parent works; choosing a parent's process means one of the two inputs is already local, so less communication.
- *Could more processes make this faster?* — No: time is already equal to the critical path 27; only a different decomposition helps (topics 22, 34).
- *What makes a mapping good?* — Balance the load and minimize interaction; these goals compete (topic 28).

</details>

<details>
<summary>Ответ</summary>

**EN (to say at the exam):** A process is an abstract entity that uses the code and data corresponding to a task to produce the output of that task within a finite amount of time after the task is activated by the parallel program; besides computing, a process may synchronize and communicate with other processes. Mapping is the mechanism by which tasks are assigned to processes for execution. Even though the degree of concurrency is determined by the decomposition, it is the mapping that determines how much of that concurrency is actually utilized and how efficiently. In the slide example the two seven-task dependency graphs are mapped onto four processes P0–P3: the four leaf tasks go one per process, and each intermediate task is placed on a process that executed one of its parents, so that data does not have to be moved. It is useful to distinguish processes from processors: processes are logical computing agents that perform tasks, while processors are the hardware units that physically perform the computations. This separation is convenient on hybrid hardware where several programming paradigms are used.

**Ключевые пункты:**
- **Process** — abstract entity: code + data of a task → output за конечное время; может синхронизироваться и обмениваться данными.
- **Mapping** — механизм назначения tasks процессам.
- Decomposition задаёт degree of concurrency, **mapping** определяет, сколько её реально используется и насколько эффективно.
- Пример: листья по одному на P0–P3; промежуточные tasks — на процесс одного из «родителей» (меньше коммуникации).
- **Processes** (logical agents) vs **processors** (hardware units); полезно для гибридного hardware.

</details>

## 24. Decompositon Techniques: Recursive Decomposition

**Слайды:** [lecture-slides.pdf, 115–121](slides/lecture-slides.pdf#page=115) · **Выжимка:** [07 · Decomposition techniques](parallel_exam.html#l07-h7), [07 · Recursive decomposition](parallel_exam.html#l07-h8) · **Карточки:** [07](parallel_exam.html#l07-cards) · **Домашка:** [HW 2](parallel_exam.html#hw2)

<details>
<summary>Доска</summary>

<div class="board">

<div class="board-head">Decomposition techniques · Recursive decomposition</div>

<div class="board-kw"><b>Keywords:</b> recursive · data · exploratory · speculative · hybrid · divide-and-conquer · divide → solve subproblems recursively → combine · quicksort (pivot) · minimum of a list · recursive matmul (2×2 blocks)</div>

$$C_{11} = A_{11}B_{11} + A_{12}B_{21}, \;\dots \qquad 8 \text{ products in parallel, then } 4 \text{ sums in parallel}$$

<div class="board-sub">Recursive = divide-and-conquer</div>

| problem | divide | combine | graph |
|---|---|---|---|
| quicksort | pivot → [ < pivot ], [ ≥ pivot ] | concatenate | tree |
| min of a list | split into halves | min of two | tree, depth $\log_2 n$ |
| matmul | 2×2 blocks | 8 products → 4 sums | 2 levels |

<div class="board-sub">Min {4, 9, 1, 7, 8, 11, 2, 12}</div>

<svg class="bd" viewBox="0 0 650 225" width="650" role="img" aria-label="Tree of pairwise minima for eight numbers"><circle class="box" cx="40" cy="200" r="18"/><text class="t tc" x="40" y="205">4</text><circle class="box" cx="110" cy="200" r="18"/><text class="t tc" x="110" y="205">9</text><circle class="box2" cx="180" cy="200" r="18"/><text class="t tc" x="180" y="205">1</text><circle class="box" cx="250" cy="200" r="18"/><text class="t tc" x="250" y="205">7</text><circle class="box" cx="320" cy="200" r="18"/><text class="t tc" x="320" y="205">8</text><circle class="box" cx="390" cy="200" r="18"/><text class="t tc" x="390" y="205">11</text><circle class="box" cx="460" cy="200" r="18"/><text class="t tc" x="460" y="205">2</text><circle class="box" cx="530" cy="200" r="18"/><text class="t tc" x="530" y="205">12</text><circle class="box" cx="75" cy="145" r="18"/><text class="t tc" x="75" y="150">4</text><circle class="box2" cx="215" cy="145" r="18"/><text class="t tc" x="215" y="150">1</text><circle class="box" cx="355" cy="145" r="18"/><text class="t tc" x="355" y="150">8</text><circle class="box" cx="495" cy="145" r="18"/><text class="t tc" x="495" y="150">2</text><circle class="box2" cx="145" cy="90" r="18"/><text class="t tc" x="145" y="95">1</text><circle class="box" cx="425" cy="90" r="18"/><text class="t tc" x="425" y="95">2</text><circle class="box2" cx="285" cy="35" r="18"/><text class="t tc" x="285" y="40">1</text><path class="arr" d="M 49.7 184.8 L 64.8 161"/><path class="arr" d="M 100.3 184.8 L 85.2 161"/><path class="arr-r" d="M 189.7 184.8 L 204.8 161"/><path class="arr" d="M 240.3 184.8 L 225.2 161"/><path class="arr" d="M 329.7 184.8 L 344.8 161"/><path class="arr" d="M 380.3 184.8 L 365.2 161"/><path class="arr" d="M 469.7 184.8 L 484.8 161"/><path class="arr" d="M 520.3 184.8 L 505.2 161"/><path class="arr" d="M 89.2 133.9 L 130.1 101.7"/><path class="arr-r" d="M 200.8 133.9 L 159.9 101.7"/><path class="arr" d="M 369.2 133.9 L 410.1 101.7"/><path class="arr" d="M 480.8 133.9 L 439.9 101.7"/><path class="arr-r" d="M 161.8 83.4 L 267.3 42"/><path class="arr" d="M 408.2 83.4 L 302.7 42"/><text class="ts" x="570" y="40">1 task</text><text class="ts" x="570" y="95">2 tasks</text><text class="ts" x="570" y="150">4 tasks</text><text class="ts" x="570" y="205">8 numbers</text></svg>

</div>

**Пример на доске:** минимум 8 чисел (слайды 119–120) + quicksort маленького массива **[доп.]**.

- Дерево минимума: 7 сравнений ($= n - 1$), глубина 3 ($= \log_2 8$).
- Serial: 7 шагов; дерево на 4 процессах: 3 шага.

<svg class="bd" viewBox="0 0 600 215" width="600" role="img" aria-label="Quicksort recursion tree for 5 3 8 1 9 2"><rect class="box" x="235" y="10" width="130" height="30" rx="4"/><text class="t tc" x="300" y="30">5 3 8 1 9 2</text><text class="ts" x="375" y="30">pivot 5</text><rect class="box" x="130" y="75" width="80" height="30" rx="4"/><text class="t tc" x="170" y="95">3 1 2</text><text class="ts" x="218" y="95">pivot 3</text><rect class="box" x="390" y="75" width="80" height="30" rx="4"/><text class="t tc" x="430" y="95">5 8 9</text><text class="ts" x="478" y="95">pivot 8</text><rect class="box3" x="70" y="140" width="60" height="30" rx="4"/><text class="t tc" x="100" y="160">1 2</text><rect class="box3" x="200" y="140" width="40" height="30" rx="4"/><text class="t tc" x="220" y="160">3</text><rect class="box3" x="360" y="140" width="40" height="30" rx="4"/><text class="t tc" x="380" y="160">5</text><rect class="box3" x="450" y="140" width="60" height="30" rx="4"/><text class="t tc" x="480" y="160">8 9</text><path class="arr" d="M 270 40 L 185 75"/><path class="arr" d="M 330 40 L 415 75"/><path class="arr" d="M 160 105 L 110 140"/><path class="arr" d="M 180 105 L 215 140"/><path class="arr" d="M 420 105 L 385 140"/><path class="arr" d="M 440 105 L 470 140"/><text class="tb tc" x="300" y="203">→ 1 2 3 5 8 9</text></svg>

HW 2: OpenMP `parallel` + `single` + `task` + `taskwait`, 8 подзадач в 2 раунда по 4 (иначе data race на C), 3.44x на 6 потоках.

**Порядок рассказа:**
1. Пишу список техник → recursive первая.
2. Пишу divide → recursive → combine.
3. Рисую quicksort → дерево растёт динамически.
4. Рисую min-дерево → 7 сравнений, глубина 3.
5. Recursive matmul + HW 2 → 2 раунда по 4 из-за race.

**Вероятные вопросы:**
- *Why is quicksort's tree badly balanced at the top?* — The first partition is a single serial task of O(n), so the top levels have little concurrency; a bad pivot makes subtrees unequal (topic 27, non-uniform tasks).
- *Why two rounds of 4 tasks in HW 2?* — A11B11 and A12B21 both add into C11; running them at the same time is a data race (topic 20).
- *How does depth relate to Brent?* — Depth is T_inf; for min of n numbers T1 = n−1, T_inf = log2 n (topic 34).

</details>

<details>
<summary>Ответ</summary>

**EN (to say at the exam):** The commonly used decomposition techniques are recursive, data, exploratory and speculative decomposition, plus hybrids; a given decomposition is not guaranteed to give the best parallel algorithm, but the techniques are a good starting point and can be combined. Recursive decomposition is a method for inducing concurrency in problems that can be solved using the divide-and-conquer strategy: the problem is divided into independent subproblems, these are divided recursively, and the results are combined. In quicksort we choose a pivot, partition the sequence into elements smaller than the pivot and the rest, sort both parts recursively and concatenate; the task-dependency graph is a tree, shown on the slides for 12 numbers. Finding the minimum of {4, 9, 1, 7, 8, 11, 2, 12} becomes a tree of pairwise minima: four tasks at the bottom, then two, then the final minimum 1. Matrix multiplication can be decomposed recursively by splitting the matrices into 2×2 blocks: the eight block products are computed in parallel and then the four sums for the blocks of C, also in parallel. In homework 2 we parallelized exactly this recursive matrix multiplication with OpenMP tasks.

**Ключевые пункты:**
- Techniques: **recursive, data, exploratory, speculative** (+ **hybrid**); не гарантируют лучший алгоритм, но хорошая отправная точка.
- **Recursive decomposition** — для **divide-and-conquer**: divide → recursive subproblems → combine.
- **Quicksort**: pivot → partition (< pivot, ≥ pivot) → recursive sort → concatenation; dependency graph — дерево.
- **Minimum** {4, 9, 1, 7, 8, 11, 2, 12}: дерево попарных min → 1.
- **Recursive matmul**: 2×2 блоки, 8 произведений параллельно, затем 4 суммы параллельно.
- HW 2: `parallel` + `single` + `task` + `taskwait` (8 подзадач в 2 раунда по 4, иначе data race на C); 3.44x на 6 потоках.

</details>

## 25. Decompositon Techniques: Data Decomposition

**Слайды:** [lecture-slides.pdf, 122–129](slides/lecture-slides.pdf#page=122) · **Выжимка:** [07 · Data decomposition](parallel_exam.html#l07-h9) · **Карточки:** [07](parallel_exam.html#l07-cards) · **Домашка:** [HW 6](parallel_exam.html#hw6)

<details>
<summary>Доска</summary>

<div class="board">

<div class="board-head">Data decomposition</div>

<div class="board-kw"><b>Keywords:</b> 1) partition the data · 2) data partition → partition of tasks · output · input · input + output · intermediate · partial results must be summed · more concurrency</div>

$$D_{k,i,j} = A_{i,k}\,B_{k,j}, \qquad C_{i,j} = D_{1,i,j} + D_{2,i,j}$$

<div class="board-sub">Output partitioning: C = AB, 2×2 blocks → 4 tasks</div>

| task | computes |
|---|---|
| 1 | $C_{11} = A_{11}B_{11} + A_{12}B_{21}$ |
| 2 | $C_{12} = A_{11}B_{12} + A_{12}B_{22}$ |
| 3 | $C_{21} = A_{21}B_{11} + A_{22}B_{21}$ |
| 4 | $C_{22} = A_{21}B_{12} + A_{22}B_{22}$ |

<div class="board-sub">Input partitioning: item-set counts</div>

<svg class="bd" viewBox="0 0 590 100" width="590" role="img" aria-label="Two halves of the transactions give partial counts that are summed"><rect class="box" x="10" y="10" width="170" height="30" rx="4"/><text class="t tc" x="95" y="30">transactions, half 1</text><rect class="box" x="10" y="60" width="170" height="30" rx="4"/><text class="t tc" x="95" y="80">transactions, half 2</text><rect class="box" x="230" y="10" width="100" height="30" rx="4"/><text class="t tc" x="280" y="30">counts 1</text><rect class="box" x="230" y="60" width="100" height="30" rx="4"/><text class="t tc" x="280" y="80">counts 2</text><circle class="box2" cx="400" cy="50" r="16"/><text class="tb tc" x="400" y="55">+</text><rect class="box3" x="450" y="35" width="130" height="30" rx="4"/><text class="t tc" x="515" y="55">total counts</text><path class="arr" d="M 180 25 L 228 25"/><path class="arr" d="M 180 75 L 228 75"/><path class="arr" d="M 330 25 L 386 42"/><path class="arr" d="M 330 75 L 386 58"/><path class="arr" d="M 416 50 L 448 50"/></svg>

<div class="board-sub">Intermediate partitioning: 8 + 4 = 12 tasks, more concurrency</div>

<svg class="bd" viewBox="0 0 640 160" width="640" role="img" aria-label="Stage one computes eight products D, stage two sums pairs into four blocks of C"><text class="ts" x="20" y="16">stage I: 8 products D(k,i,j)</text><rect class="box" x="20" y="26" width="62" height="30" rx="4"/><text class="t tc" x="51" y="46">D111</text><rect class="box" x="98" y="26" width="62" height="30" rx="4"/><text class="t tc" x="129" y="46">D211</text><rect class="box" x="176" y="26" width="62" height="30" rx="4"/><text class="t tc" x="207" y="46">D112</text><rect class="box" x="254" y="26" width="62" height="30" rx="4"/><text class="t tc" x="285" y="46">D212</text><rect class="box" x="332" y="26" width="62" height="30" rx="4"/><text class="t tc" x="363" y="46">D121</text><rect class="box" x="410" y="26" width="62" height="30" rx="4"/><text class="t tc" x="441" y="46">D221</text><rect class="box" x="488" y="26" width="62" height="30" rx="4"/><text class="t tc" x="519" y="46">D122</text><rect class="box" x="566" y="26" width="62" height="30" rx="4"/><text class="t tc" x="597" y="46">D222</text><rect class="box3" x="55" y="100" width="70" height="30" rx="4"/><text class="t tc" x="90" y="120">C11</text><rect class="box3" x="211" y="100" width="70" height="30" rx="4"/><text class="t tc" x="246" y="120">C12</text><rect class="box3" x="367" y="100" width="70" height="30" rx="4"/><text class="t tc" x="402" y="120">C21</text><rect class="box3" x="523" y="100" width="70" height="30" rx="4"/><text class="t tc" x="558" y="120">C22</text><path class="arr" d="M 51 56 L 78 98"/><path class="arr" d="M 129 56 L 102 98"/><path class="arr" d="M 207 56 L 234 98"/><path class="arr" d="M 285 56 L 258 98"/><path class="arr" d="M 363 56 L 390 98"/><path class="arr" d="M 441 56 L 414 98"/><path class="arr" d="M 519 56 L 546 98"/><path class="arr" d="M 597 56 L 570 98"/><text class="ts" x="20" y="150">stage II: 4 sums C(i,j)</text></svg>

</div>

**Пример на доске:** блоки размером 1×1 **[доп.]**: $A = \begin{pmatrix}1&2\\3&4\end{pmatrix}$, $B = \begin{pmatrix}5&6\\7&8\end{pmatrix}$.

| block | stage I, $k = 1$ | stage I, $k = 2$ | stage II |
|---|---|---|---|
| $C_{11}$ | $D_{111} = 1 \cdot 5 = 5$ | $D_{211} = 2 \cdot 7 = 14$ | $5 + 14 = 19$ |
| $C_{12}$ | $D_{112} = 1 \cdot 6 = 6$ | $D_{212} = 2 \cdot 8 = 16$ | $6 + 16 = 22$ |
| $C_{21}$ | $D_{121} = 3 \cdot 5 = 15$ | $D_{221} = 4 \cdot 7 = 28$ | $15 + 28 = 43$ |
| $C_{22}$ | $D_{122} = 3 \cdot 6 = 18$ | $D_{222} = 4 \cdot 8 = 32$ | $18 + 32 = 50$ |

Output partitioning: 4 tasks; intermediate: 8, затем 4 tasks.

HW 6: row-block — разбит выход, части конкатенируются (`Allgather`); column-block — разбита внутренняя сумма, частичные суммы складываются (`Allreduce`).

**Порядок рассказа:**
1. Пишу два шага data decomposition → четыре варианта.
2. Output partitioning matmul → 4 tasks, формула $C_{11}$.
3. Input partitioning на item-sets → нужен шаг суммирования.
4. Intermediate $D_{k,i,j}$ → считаю пример 19, 22, 43, 50 → 8 + 4 tasks.
5. HW 6: row-block = output, column-block = intermediate/input → Allgather vs Allreduce.

**Вероятные вопросы:**
- *Why does intermediate partitioning give more concurrency?* — Stage I has 8 independent tasks instead of 4, at the price of extra memory for D and a summation stage.
- *Which partition needs a reduction?* — Input or intermediate: partial results must be summed, like column-block with Allreduce (topic 36) or the reduce step in MapReduce (topic 39).
- *How is this related to domain decomposition?* — Domain decomposition is data decomposition of a mesh into subdomains (topic 31).

</details>

<details>
<summary>Ответ</summary>

**EN (to say at the exam):** Data decomposition is a powerful and commonly used method for deriving concurrency in algorithms that operate on large data structures. It has two steps: first the data on which the computations are performed is partitioned, and then this data partitioning is used to induce a partitioning of the computations into tasks. We can partition the output data, the input data, both, or the intermediate data. Partitioning the output for matrix multiplication splits A, B and C into 2×2 blocks and gives four tasks, each computing one block of C, for example C11 = A11·B11 + A12·B21. Data decomposition is distinct from the decomposition into tasks: the same data partitioning can give different sets of eight tasks. For item-set frequencies in a transaction database, output partitioning lets each task count its own item sets over all transactions; input partitioning gives each task a part of the transactions, and the partial counts must then be summed; partitioning both gives four tasks. Partitioning intermediate data can sometimes lead to higher concurrency: for matrix multiplication we form D(k,i,j) = A(i,k)·B(k,j) with eight tasks in stage one and four tasks summing C(i,j) = D(1,i,j) + D(2,i,j) in stage two.

**Ключевые пункты:**
- Data decomposition: (1) partition data; (2) data partitioning → partitioning вычислений на tasks.
- Варианты: **output**, **input**, **input + output**, **intermediate** data.
- Output partitioning matmul: 4 tasks, $C_{1,1} = A_{1,1}B_{1,1} + A_{1,2}B_{2,1}$ и т.д.
- Data decomposition ≠ task decomposition: одна data partition → разные разбиения на 8 tasks.
- Item-set frequencies: output — свои itemsets по всей базе; input — свои транзакции, потом **суммировать** счётчики; both — 4 tasks.
- **Intermediate**: $D_{k,i,j} = A_{i,k}B_{k,j}$ — stage I 8 tasks, stage II 4 tasks ⇒ больше concurrency; граф из 12 tasks.
- HW 6: row-block (разбит выход → конкатенация, `Allgather`) vs column-block (разбита внутренняя сумма → сложение, `Allreduce`).

</details>

## 26. Decompositon Techniques: Explorative, Speculative and Hybrid Decomposition

**Слайды:** [lecture-slides.pdf, 130–133](slides/lecture-slides.pdf#page=130) · **Выжимка:** [07 · Exploratory decomposition](parallel_exam.html#l07-h10), [07 · Speculative decomposition](parallel_exam.html#l07-h11), [07 · Hybrid decomposition](parallel_exam.html#l07-h12) · **Карточки:** [07](parallel_exam.html#l07-cards)

<details>
<summary>Доска</summary>

<div class="board">

<div class="board-head">Exploratory · Speculative · Hybrid decomposition</div>

<div class="board-kw"><b>Keywords:</b> search space · 15-puzzle · unfinished tasks terminated · parallel work &lt; or &gt; serial · super- / sub-linear speedup · speculative: compute branches before the condition is known · extra work + energy → lower latency · branch prediction · speculative execution · hedged requests · hybrid = data + recursive</div>

$$S = \frac{T_{\text{serial}}}{T_{\text{parallel}}} > p \quad \text{is possible: the parallel search may do less work}$$

<div class="board-sub">Exploratory: partition the search space (15-puzzle)</div>

<svg class="bd" viewBox="0 0 600 145" width="600" role="img" aria-label="Search tree split into four branches; one finds the solution, the others are terminated"><rect class="box" x="250" y="10" width="100" height="30" rx="4"/><text class="t tc" x="300" y="30">start</text><text class="ts" x="360" y="30">first moves → branches = tasks</text><rect class="box" x="30" y="80" width="90" height="30" rx="4"/><text class="t tc" x="75" y="100">b1</text><rect class="box" x="180" y="80" width="90" height="30" rx="4"/><text class="t tc" x="225" y="100">b2</text><rect class="box3" x="330" y="80" width="90" height="30" rx="4"/><text class="t tc" x="375" y="100">b3</text><rect class="box" x="480" y="80" width="90" height="30" rx="4"/><text class="t tc" x="525" y="100">b4</text><path class="arr" d="M 280 40 L 85 80"/><path class="arr" d="M 295 40 L 230 80"/><path class="arr" d="M 305 40 L 370 80"/><path class="arr" d="M 320 40 L 515 80"/><text class="ts tc" x="75" y="130">terminated</text><text class="ts tc" x="225" y="130">terminated</text><text class="tb tc" x="375" y="130">solution found</text><text class="ts tc" x="525" y="130">terminated</text></svg>

| | data decomposition | exploratory |
|---|---|---|
| tasks | all run to the end, all useful | unfinished tasks are TERMINATED |
| parallel work | = serial | &lt; or &gt; serial → super- / sub-linear speedup |

<div class="board-sub">Speculative</div>

| idea | details |
|---|---|
| `if (cond) A else B` | run A and B before cond is known; keep one, discard the other |
| trade-off | extra work + energy → lower latency |
| examples | branch prediction, speculative execution, hedged requests |

<div class="board-sub">Hybrid: min of 16 numbers on 4 tasks</div>

<svg class="bd" viewBox="0 0 660 210" width="660" role="img" aria-label="Hybrid decomposition: four data blocks give local minima 2 4 6 1, then a tree gives 1"><rect class="box" x="15" y="170" width="110" height="30" rx="4"/><text class="t tc" x="70" y="190">4 numbers</text><rect class="box" x="155" y="170" width="110" height="30" rx="4"/><text class="t tc" x="210" y="190">4 numbers</text><rect class="box" x="295" y="170" width="110" height="30" rx="4"/><text class="t tc" x="350" y="190">4 numbers</text><rect class="box" x="435" y="170" width="110" height="30" rx="4"/><text class="t tc" x="490" y="190">4 numbers</text><path class="arr" d="M 70 170 L 70 138"/><path class="arr" d="M 210 170 L 210 138"/><path class="arr" d="M 350 170 L 350 138"/><path class="arr" d="M 490 170 L 490 138"/><circle class="box" cx="70" cy="120" r="16"/><text class="t tc" x="70" y="125">2</text><circle class="box" cx="210" cy="120" r="16"/><text class="t tc" x="210" y="125">4</text><circle class="box" cx="350" cy="120" r="16"/><text class="t tc" x="350" y="125">6</text><circle class="box" cx="490" cy="120" r="16"/><text class="t tc" x="490" y="125">1</text><circle class="box" cx="140" cy="70" r="16"/><text class="t tc" x="140" y="75">2</text><circle class="box" cx="420" cy="70" r="16"/><text class="t tc" x="420" y="75">1</text><circle class="box2" cx="280" cy="25" r="16"/><text class="t tc" x="280" y="30">1</text><path class="arr" d="M 83 110.7 L 126.2 79.9"/><path class="arr" d="M 197 110.7 L 153.8 79.9"/><path class="arr" d="M 363 110.7 L 406.2 79.9"/><path class="arr" d="M 477 110.7 L 433.8 79.9"/><path class="arr" d="M 155.2 65.1 L 263.8 30.2"/><path class="arr" d="M 404.8 65.1 L 296.2 30.2"/><text class="ts" x="565" y="50">recursive</text><text class="ts" x="565" y="124">local min</text><text class="ts" x="565" y="190">data: 4 blocks</text></svg>

</div>

**Пример на доске:** 4 ветки по 100 узлов, обход DFS ветка за веткой, 4 процесса **[доп.]**.

| solution | serial work | parallel | speedup |
|---|---|---|---|
| node 10 of branch 3 | $100 + 100 + 10 = 210$ | each process 1 branch, found at step 10 | $S = 210/10 = 21 > p = 4$ — superlinear |
| node 100 of branch 1 | 100 | 100 steps, work $4 \cdot 100 = 400$ | $S = 1$, $E = 0.25$ — sublinear, wasted work |

**Порядок рассказа:**
1. Рисую дерево 15-puzzle → exploratory.
2. Почему не data decomposition → terminate, работа больше/меньше serial.
3. Считаю пример 21 vs 1 → superlinear / sublinear.
4. Speculative → if/else, обмен энергии на latency.
5. Hybrid: min 16 чисел → 2, 4, 6, 1 → дерево → 1.

**Вероятные вопросы:**
- *How can speedup be superlinear here?* — The parallel version does less total work than the serial search order; this is one of the causes of superlinear speedup (topic 15).
- *Where is speculation used in hardware?* — Branch prediction and speculative execution in the CPU pipeline (topic 8); results of a wrong path are discarded.
- *Why is exploratory mapping usually dynamic?* — Tasks are generated dynamically and sizes are unknown (topics 27, 28).

</details>

<details>
<summary>Ответ</summary>

**EN (to say at the exam):** In exploratory decomposition we partition the search space into smaller parts and search each part concurrently until the desired solutions are found; the slide example is the 15-puzzle, where different first moves give different branches of the state tree and each branch becomes a task. It may look like data decomposition, but it is fundamentally different: tasks induced by data decomposition are performed in their entirety and all do useful work, while in exploratory decomposition unfinished tasks can be terminated as soon as an overall solution is found. Therefore the work done by the parallel version can be either smaller or greater than that of the serial algorithm, which may give superlinear or sublinear speedup. Speculative decomposition evaluates several possible branches before the deciding condition is known; when the condition resolves, one result is kept and the other work is discarded. It trades extra work and energy for lower latency; examples are branch prediction, speculative execution and hedged requests when free resources exist. Hybrid decomposition combines techniques: to find the minimum of 16 numbers with four tasks we first use data decomposition into four blocks of four with local minima 2, 4, 6 and 1, and then recursive decomposition — a tree of pairwise minima giving 1.

**Ключевые пункты:**
- **Exploratory**: partition **search space**, искать параллельно до решения; пример **15-puzzle**.
- Отличие от data decomposition: незавершённые tasks **terminate**, как только найдено решение ⇒ работа может быть **меньше или больше** serial ⇒ superlinear / sublinear speedup.
- **Speculative**: считать несколько ветвей **до** того, как известно условие; один результат оставить, остальное выбросить.
- Trades **extra work and energy for lower latency**; примеры: branch prediction, speculative execution, hedged requests.
- **Hybrid**: min 16 чисел на 4 tasks — data decomposition (локальные min 2, 4, 6, 1) + recursive (дерево) → 1.

</details>

## 27. Characteristics of Tasks and Interactions

**Слайды:** [lecture-slides.pdf, 134–139](slides/lecture-slides.pdf#page=134) · **Выжимка:** [07 · Characteristics of tasks](parallel_exam.html#l07-h13), [07 · Characteristics of interactions](parallel_exam.html#l07-h14) · **Карточки:** [07](parallel_exam.html#l07-cards)

<details>
<summary>Доска</summary>

<div class="board">

<div class="board-head">Characteristics of tasks and interactions</div>

<div class="board-kw"><b>Keywords:</b> properties of tasks and interactions → choice of mapping · task generation static / dynamic · task sizes uniform / non-uniform · sizes known / unknown · size of data per task · interactions: static / dynamic · regular / irregular · read-only / read-write · one-way / two-way</div>

<div class="board-sub">Characteristics of tasks</div>

| characteristic | one end | other end |
|---|---|---|
| 1. task generation | STATIC: all tasks known in advance | DYNAMIC: only the rules are known |
| example: avg age in a city | Venice: houses fixed | floating village |
| 2. task sizes | UNIFORM | NON-UNIFORM |
| 3. sizes known? | KNOWN → use in mapping | UNKNOWN |
| 4. data size per task | where is the data? | how much must move? |

<div class="board-sub">Characteristics of interactions</div>

| axis | | |
|---|---|---|
| time | static | dynamic |
| pattern | regular | irregular |
| access | read-only | read-write |
| direction | one-way | two-way |

</div>

**Пример на доске:** таблица по примерам из лекции (слайды 134–138).

| task | generation | sizes | sizes known? | mapping |
|---|---|---|---|---|
| matmul | static | uniform | known | static mapping OK |
| min of a list | static | uniform | known | — |
| quicksort | dynamic | non-uniform | — | — |
| 15-puzzle | dynamic | — | unknown | dynamic mapping needed (topic 28) |

Interactions **[доп.]**: dense matvec — static, regular, read-only $b$; sparse matvec — static, **irregular** ($A[i,j] \ne 0$).

**Порядок рассказа:**
1. Пишу «properties → mapping» → зачем это всё.
2. Task generation static/dynamic → matmul vs quicksort, пример города.
3. Task sizes и knowledge of sizes → matmul vs 15-puzzle.
4. Size of data → лишний data movement.
5. Четыре оси interactions → примеры matvec.

**Вероятные вопросы:**
- *Which characteristics force dynamic mapping?* — Dynamic task generation always; unknown or non-uniform sizes usually make dynamic mapping more effective (topic 28, manager-worker topic 19).
- *Why does data size matter?* — If data per task is large relative to computation, moving it in dynamic mapping costs more than the imbalance, so static mapping can win.
- *Example of irregular interaction?* — Sparse matrix-vector or an unstructured mesh, handled by graph partitioning (topic 30).

</details>

<details>
<summary>Ответ</summary>

**EN (to say at the exam):** Properties of tasks and of inter-task interactions affect the choice of a good mapping. The first is task generation: with static task generation all tasks are known before the algorithm starts, as in data decomposition for matrix multiplication or recursive minimum of a list; with dynamic task generation the actual tasks and the dependency graph are not known in advance, only the rules that generate them, as in quicksort or the 15-puzzle. The slides illustrate this with finding the average age of people in a city: fixed houses, like Venice, versus a floating village whose structure changes. The second is task size, the relative amount of time needed to complete a task: tasks can be uniform, as in matrix multiplication, or non-uniform, as in quicksort, and the complexity of mapping depends on that. Third, knowledge of task sizes: if sizes are known, as in matrix multiplication, they can be used in mapping, while in the 15-puzzle we do not know how many moves lead to a solution. Fourth, the size of data associated with tasks: the size and location of the data may decide which process can perform a task without excessive data movement. Interactions are described along four dimensions: static versus dynamic, regular versus irregular, read-only versus read-write, and one-way versus two-way.

**Ключевые пункты:**
- **Task generation**: **static** (все tasks известны заранее: matmul, minimum) vs **dynamic** (известны лишь правила: quicksort, 15-puzzle); пример — средний возраст жителей (Venice vs floating village).
- **Task sizes**: **uniform** (matmul) vs **non-uniform** (quicksort) — сложность mapping.
- **Knowledge of task sizes**: известны (matmul) → используем в mapping; неизвестны (15-puzzle).
- **Size of data associated with tasks**: размер и расположение данных определяют процесс без лишнего data movement.
- Interactions: **static vs dynamic**, **regular vs irregular**, **read-only vs read-write**, **one-way vs two-way**.

</details>

## 28. Mapping Techniques for Load Balancing

**Слайды:** [lecture-slides.pdf, 140–144](slides/lecture-slides.pdf#page=140) · **Выжимка:** [07 · Mapping for load balancing](parallel_exam.html#l07-h15), [07 · Static vs dynamic mapping](parallel_exam.html#l07-h16), [07 · Schemes for static mapping](parallel_exam.html#l07-h17) · **Карточки:** [07](parallel_exam.html#l07-cards) · **Домашка:** [HW 9](parallel_exam.html#hw9)

<details>
<summary>Доска</summary>

<div class="board">

<div class="board-head">Mapping Techniques for Load Balancing</div>

<div class="board-kw"><b>Keywords:</b> two competing costs · communication + synchronization · idle time (load imbalance) · heterogeneous speeds · changing load · memory · topology · congestion · static vs dynamic mapping · data partitioning · task partitioning</div>

<div class="board-sub">Goal: minimize two competing costs</div>

| cost | caused by | pushes the mapping towards |
|---|---|---|
| communication + synchronization | interacting tasks on different processes | put interacting tasks together |
| idle time | load imbalance | spread work evenly |

<div class="board-sub">Static vs dynamic</div>

| | static (before the run) | dynamic (during the run) |
|---|---|---|
| when | task sizes known | tasks generated dynamically, sizes unknown |
| pro | easier to design and program | adapts to imbalance |
| con | unknown sizes → serious imbalance | must move task data (bad if data is large) |
| schemes | data partitioning: block, cyclic, block-cyclic, randomized, graph partitioning; task partitioning: hierarchical | manager-worker (HW 9) |

<div class="board-sub">12 unit tasks, 4 processes, sync after tasks 1–8 (slide 141)</div>

<svg class="bd" viewBox="0 0 600 332" width="600" role="img" aria-label="Gantt charts of mapping 1 finishing at t 3 and mapping 2 finishing at t 6"><text class="tb" x="10" y="16">Mapping 1</text><text class="tr" x="226" y="16">sync</text><path class="dash" d="M 220 20 L 220 136"/><text class="t" x="20" y="41">P1</text><text class="t" x="20" y="69">P2</text><text class="t" x="20" y="97">P3</text><text class="t" x="20" y="125">P4</text><rect class="box" x="62" y="24" width="76" height="24" rx="3"/><text class="t tc" x="100" y="41">1</text><rect class="box" x="142" y="24" width="76" height="24" rx="3"/><text class="t tc" x="180" y="41">5</text><rect class="box3" x="222" y="24" width="76" height="24" rx="3"/><text class="t tc" x="260" y="41">9</text><rect class="box" x="62" y="52" width="76" height="24" rx="3"/><text class="t tc" x="100" y="69">2</text><rect class="box" x="142" y="52" width="76" height="24" rx="3"/><text class="t tc" x="180" y="69">6</text><rect class="box3" x="222" y="52" width="76" height="24" rx="3"/><text class="t tc" x="260" y="69">10</text><rect class="box" x="62" y="80" width="76" height="24" rx="3"/><text class="t tc" x="100" y="97">3</text><rect class="box" x="142" y="80" width="76" height="24" rx="3"/><text class="t tc" x="180" y="97">7</text><rect class="box3" x="222" y="80" width="76" height="24" rx="3"/><text class="t tc" x="260" y="97">11</text><rect class="box" x="62" y="108" width="76" height="24" rx="3"/><text class="t tc" x="100" y="125">4</text><rect class="box" x="142" y="108" width="76" height="24" rx="3"/><text class="t tc" x="180" y="125">8</text><rect class="box3" x="222" y="108" width="76" height="24" rx="3"/><text class="t tc" x="260" y="125">12</text><text class="tr" x="320" y="83">finish t = 3</text><path class="ln" d="M 60 136 L 540 136"/><text class="ts tc" x="60" y="150">0</text><text class="ts tc" x="140" y="150">1</text><text class="ts tc" x="220" y="150">2</text><text class="ts tc" x="300" y="150">3</text><text class="ts tc" x="380" y="150">4</text><text class="ts tc" x="460" y="150">5</text><text class="ts tc" x="540" y="150">6</text><text class="tb" x="10" y="186">Mapping 2</text><text class="tr" x="306" y="186">sync</text><path class="dash" d="M 300 190 L 300 306"/><text class="t" x="20" y="211">P1</text><text class="t" x="20" y="239">P2</text><text class="t" x="20" y="267">P3</text><text class="t" x="20" y="295">P4</text><rect class="box" x="62" y="194" width="76" height="24" rx="3"/><text class="t tc" x="100" y="211">1</text><rect class="box" x="142" y="194" width="76" height="24" rx="3"/><text class="t tc" x="180" y="211">2</text><rect class="box" x="222" y="194" width="76" height="24" rx="3"/><text class="t tc" x="260" y="211">3</text><rect class="box" x="62" y="222" width="76" height="24" rx="3"/><text class="t tc" x="100" y="239">4</text><rect class="box" x="142" y="222" width="76" height="24" rx="3"/><text class="t tc" x="180" y="239">5</text><rect class="box" x="222" y="222" width="76" height="24" rx="3"/><text class="t tc" x="260" y="239">6</text><rect class="box" x="62" y="250" width="76" height="24" rx="3"/><text class="t tc" x="100" y="267">7</text><rect class="box" x="142" y="250" width="76" height="24" rx="3"/><text class="t tc" x="180" y="267">8</text><rect class="box3" x="302" y="250" width="76" height="24" rx="3"/><text class="t tc" x="340" y="267">9</text><text class="ts tc" x="180" y="295">idle</text><rect class="box2" x="302" y="278" width="76" height="24" rx="3"/><text class="t tc" x="340" y="295">10</text><rect class="box2" x="382" y="278" width="76" height="24" rx="3"/><text class="t tc" x="420" y="295">11</text><rect class="box2" x="462" y="278" width="76" height="24" rx="3"/><text class="t tc" x="500" y="295">12</text><text class="tr" x="420" y="211">finish t = 6</text><text class="ts" x="420" y="239">others wait for P4</text><path class="ln" d="M 60 306 L 540 306"/><text class="ts tc" x="60" y="320">0</text><text class="ts tc" x="140" y="320">1</text><text class="ts tc" x="220" y="320">2</text><text class="ts tc" x="300" y="320">3</text><text class="ts tc" x="380" y="320">4</text><text class="ts tc" x="460" y="320">5</text><text class="ts tc" x="540" y="320">6</text></svg>

</div>

**Пример на доске:** единичные задачи, слайд 141.

| | before sync | sync at | after sync | finish |
|---|---|---|---|---|
| Mapping 1 | P1 {1,5}, P2 {2,6}, P3 {3,7}, P4 {4,8} | $t = 2$ | 9, 10, 11, 12 — по одной на процесс | $t = 3$ |
| Mapping 2 | P1 {1,2,3}, P2 {4,5,6}, P3 {7,8}, P4 — idle | $t = 3$ | P3: 9; P4: 10, 11, 12 подряд | $t = 6$ |

- Mapping 1: фаза 1 = $8 / 4 = 2$ задачи на процесс → sync при $t = 2$; фаза 2 = $4 / 4 = 1$ → $t = 3$.
- Mapping 2: работа та же (12 задач), но время удваивается: P4 простаивает до sync, после sync ждут его.
- Вывод: балансировать **каждую фазу** между синхронизациями, а не только общий объём.

HW 9: manager-worker = dynamic mapping, быстрый worker чаще просит работу.

**Порядок рассказа:**
1. Пишу две конкурирующие цели → trade-off.
2. Рисую Mapping 1 vs Mapping 2 → $t = 3$ vs $t = 6$, балансировать каждую фазу.
3. Static vs dynamic → когда что.
4. Перечисляю static schemes → мост к темам 29–30.
5. HW 9 как пример dynamic.

**Вероятные вопросы:**
- *Why not always use dynamic mapping?* — It has runtime overhead (messages to the manager) and must move task data; for known uniform tasks static is cheaper (HW 9 bonus A).
- *Why can't all tasks go to one process to avoid communication?* — Then the others idle; the two costs compete, so the best mapping is a trade-off.
- *How does idle time show up in metrics?* — It increases total overhead T_o = pT_p − T_s and lowers efficiency (topics 14, 17).

</details>

<details>
<summary>Ответ</summary>

**EN (to say at the exam):** A good mapping minimizes two competing costs: communication and synchronization time, and idle time caused by load imbalance. Other constraints are heterogeneous processor speeds, changing system load, memory capacity, network topology and congestion, so the best mapping is a trade-off: keep interacting tasks close without overloading a few processes. The slide example has twelve tasks on four processes with a synchronization after tasks one to eight: if every process gets one task from each phase, synchronization happens at time 2 and everything finishes at time 3; if process P4 gets tasks 10 to 12, the others wait for it and the run finishes at time 6 — the load must be balanced in every phase between synchronizations, not only in total. Mapping techniques are static or dynamic. Static mapping distributes the tasks before execution and is easier to design and program; dynamic mapping distributes the work during execution, and if tasks are generated dynamically they must be mapped dynamically too. If task sizes are unknown, a static mapping can lead to serious load imbalance, so dynamic mapping is usually more effective; but if the data associated with tasks is large compared to the computation, dynamic mapping must move this data and static mapping may be better. Static schemes are based on data partitioning — array distributions and graph partitioning — or on task partitioning, i.e. hierarchical mappings.

**Ключевые пункты:**
- Минимизировать две **competing** costs: communication + synchronization time и **idle time** (load imbalance).
- Ограничения: heterogeneous speeds, changing load, memory, topology, congestion ⇒ trade-off: interacting tasks рядом, без перегрузки.
- Пример 12 tasks / 4 процесса: Mapping 1 → finish $t = 3$; Mapping 2 → $t = 6$; балансировать **в каждой фазе**.
- **Static** mapping — до выполнения, проще; **dynamic** — во время выполнения, обязателен для dynamic task generation.
- Unknown task sizes → dynamic лучше; много данных на task → static лучше (перемещение данных дорого).
- Static schemes: data partitioning (block, cyclic/block-cyclic, randomized block, graph partitioning) и task partitioning (hierarchical).
- HW 9: manager-worker = dynamic mapping; быстрый worker чаще просит работу.

</details>

## 29. Array Distribution Schemes

**Слайды:** [lecture-slides.pdf, 145–152](slides/lecture-slides.pdf#page=145) · **Выжимка:** [07 · Block distributions](parallel_exam.html#l07-h18), [07 · Block-cyclic distributions](parallel_exam.html#l07-h19), [07 · Randomized block distributions](parallel_exam.html#l07-h20) · **Карточки:** [07](parallel_exam.html#l07-cards) · **Домашка:** [HW 4](parallel_exam.html#hw4), [HW 6](parallel_exam.html#hw6)

<details>
<summary>Доска</summary>

<div class="board">

<div class="board-head">Array Distribution Schemes</div>

<div class="board-kw"><b>Keywords:</b> static mapping · data partitioning · block = contiguous portions · locality of interaction · 1D / 2D partitioning · block-cyclic · cyclic = blocks of 1 · load imbalance, idling · randomized block · sparse matrix</div>

<div class="board-sub">16 elements, 4 processes (cell = owner)</div>

<svg class="bd" viewBox="0 0 620 136" width="620" role="img" aria-label="Block, cyclic and block-cyclic distribution of 16 elements over 4 processes"><text class="ts tc" x="145" y="16">0</text><text class="ts tc" x="175" y="16">1</text><text class="ts tc" x="205" y="16">2</text><text class="ts tc" x="235" y="16">3</text><text class="ts tc" x="265" y="16">4</text><text class="ts tc" x="295" y="16">5</text><text class="ts tc" x="325" y="16">6</text><text class="ts tc" x="355" y="16">7</text><text class="ts tc" x="385" y="16">8</text><text class="ts tc" x="415" y="16">9</text><text class="ts tc" x="445" y="16">10</text><text class="ts tc" x="475" y="16">11</text><text class="ts tc" x="505" y="16">12</text><text class="ts tc" x="535" y="16">13</text><text class="ts tc" x="565" y="16">14</text><text class="ts tc" x="595" y="16">15</text><text class="tb" x="10" y="45">block</text><rect class="box" x="131" y="26" width="28" height="28" rx="3"/><text class="t tc" x="145" y="45">0</text><rect class="box" x="161" y="26" width="28" height="28" rx="3"/><text class="t tc" x="175" y="45">0</text><rect class="box" x="191" y="26" width="28" height="28" rx="3"/><text class="t tc" x="205" y="45">0</text><rect class="box" x="221" y="26" width="28" height="28" rx="3"/><text class="t tc" x="235" y="45">0</text><rect class="box2" x="251" y="26" width="28" height="28" rx="3"/><text class="t tc" x="265" y="45">1</text><rect class="box2" x="281" y="26" width="28" height="28" rx="3"/><text class="t tc" x="295" y="45">1</text><rect class="box2" x="311" y="26" width="28" height="28" rx="3"/><text class="t tc" x="325" y="45">1</text><rect class="box2" x="341" y="26" width="28" height="28" rx="3"/><text class="t tc" x="355" y="45">1</text><rect class="box3" x="371" y="26" width="28" height="28" rx="3"/><text class="t tc" x="385" y="45">2</text><rect class="box3" x="401" y="26" width="28" height="28" rx="3"/><text class="t tc" x="415" y="45">2</text><rect class="box3" x="431" y="26" width="28" height="28" rx="3"/><text class="t tc" x="445" y="45">2</text><rect class="box3" x="461" y="26" width="28" height="28" rx="3"/><text class="t tc" x="475" y="45">2</text><rect class="hl" x="491" y="26" width="28" height="28" rx="3"/><text class="t tc" x="505" y="45">3</text><rect class="hl" x="521" y="26" width="28" height="28" rx="3"/><text class="t tc" x="535" y="45">3</text><rect class="hl" x="551" y="26" width="28" height="28" rx="3"/><text class="t tc" x="565" y="45">3</text><rect class="hl" x="581" y="26" width="28" height="28" rx="3"/><text class="t tc" x="595" y="45">3</text><text class="tb" x="10" y="81">cyclic</text><rect class="box" x="131" y="62" width="28" height="28" rx="3"/><text class="t tc" x="145" y="81">0</text><rect class="box2" x="161" y="62" width="28" height="28" rx="3"/><text class="t tc" x="175" y="81">1</text><rect class="box3" x="191" y="62" width="28" height="28" rx="3"/><text class="t tc" x="205" y="81">2</text><rect class="hl" x="221" y="62" width="28" height="28" rx="3"/><text class="t tc" x="235" y="81">3</text><rect class="box" x="251" y="62" width="28" height="28" rx="3"/><text class="t tc" x="265" y="81">0</text><rect class="box2" x="281" y="62" width="28" height="28" rx="3"/><text class="t tc" x="295" y="81">1</text><rect class="box3" x="311" y="62" width="28" height="28" rx="3"/><text class="t tc" x="325" y="81">2</text><rect class="hl" x="341" y="62" width="28" height="28" rx="3"/><text class="t tc" x="355" y="81">3</text><rect class="box" x="371" y="62" width="28" height="28" rx="3"/><text class="t tc" x="385" y="81">0</text><rect class="box2" x="401" y="62" width="28" height="28" rx="3"/><text class="t tc" x="415" y="81">1</text><rect class="box3" x="431" y="62" width="28" height="28" rx="3"/><text class="t tc" x="445" y="81">2</text><rect class="hl" x="461" y="62" width="28" height="28" rx="3"/><text class="t tc" x="475" y="81">3</text><rect class="box" x="491" y="62" width="28" height="28" rx="3"/><text class="t tc" x="505" y="81">0</text><rect class="box2" x="521" y="62" width="28" height="28" rx="3"/><text class="t tc" x="535" y="81">1</text><rect class="box3" x="551" y="62" width="28" height="28" rx="3"/><text class="t tc" x="565" y="81">2</text><rect class="hl" x="581" y="62" width="28" height="28" rx="3"/><text class="t tc" x="595" y="81">3</text><text class="tb" x="10" y="117">block-cyclic</text><rect class="box" x="131" y="98" width="28" height="28" rx="3"/><text class="t tc" x="145" y="117">0</text><rect class="box" x="161" y="98" width="28" height="28" rx="3"/><text class="t tc" x="175" y="117">0</text><rect class="box2" x="191" y="98" width="28" height="28" rx="3"/><text class="t tc" x="205" y="117">1</text><rect class="box2" x="221" y="98" width="28" height="28" rx="3"/><text class="t tc" x="235" y="117">1</text><rect class="box3" x="251" y="98" width="28" height="28" rx="3"/><text class="t tc" x="265" y="117">2</text><rect class="box3" x="281" y="98" width="28" height="28" rx="3"/><text class="t tc" x="295" y="117">2</text><rect class="hl" x="311" y="98" width="28" height="28" rx="3"/><text class="t tc" x="325" y="117">3</text><rect class="hl" x="341" y="98" width="28" height="28" rx="3"/><text class="t tc" x="355" y="117">3</text><rect class="box" x="371" y="98" width="28" height="28" rx="3"/><text class="t tc" x="385" y="117">0</text><rect class="box" x="401" y="98" width="28" height="28" rx="3"/><text class="t tc" x="415" y="117">0</text><rect class="box2" x="431" y="98" width="28" height="28" rx="3"/><text class="t tc" x="445" y="117">1</text><rect class="box2" x="461" y="98" width="28" height="28" rx="3"/><text class="t tc" x="475" y="117">1</text><rect class="box3" x="491" y="98" width="28" height="28" rx="3"/><text class="t tc" x="505" y="117">2</text><rect class="box3" x="521" y="98" width="28" height="28" rx="3"/><text class="t tc" x="535" y="117">2</text><rect class="hl" x="551" y="98" width="28" height="28" rx="3"/><text class="t tc" x="565" y="117">3</text><rect class="hl" x="581" y="98" width="28" height="28" rx="3"/><text class="t tc" x="595" y="117">3</text></svg>

<div class="board-sub">Randomized block (1D, 12 blocks)</div>

| random permutation | P0 | P1 | … |
|---|---|---|---|
| [8, 2, 6, 0, 3, 7, …] | blocks 8, 2, 6 | blocks 0, 3, 7 | … |

<div class="board-sub">2D block on a 4×4 process grid</div>

| P0 | P1 | P2 | P3 |
|---|---|---|---|
| P4 | P5 | P6 | P7 |
| P8 | P9 | P10 | P11 |
| P12 | P13 | P14 | P15 |

<div class="board-sub">Matrix multiplication C = A B: what one process needs</div>

| partitioning of C | data needed |
|---|---|
| 1D (rows) | band of rows of A + **all of B** |
| 2D (blocks) | band of rows of A + band of columns of B → less shared data |

<div class="board-sub">Which one when</div>

| distribution | use when |
|---|---|
| block | locality of interaction (element needs its neighbours) |
| block-cyclic / cyclic | uneven work, e.g. LU: active part shrinks |
| randomized block | even block-cyclic is unbalanced (sparse, nonzeros near the diagonal) |

</div>

**Пример на доске:** LU-подобная нагрузка, активны только элементы 8–15 **[доп.]**.

<svg class="bd" viewBox="0 0 620 100" width="620" role="img" aria-label="Only elements 8 to 15 active: block gives work to P2 and P3 only, block-cyclic to all four"><text class="ts tc" x="145" y="16">0</text><text class="ts tc" x="175" y="16">1</text><text class="ts tc" x="205" y="16">2</text><text class="ts tc" x="235" y="16">3</text><text class="ts tc" x="265" y="16">4</text><text class="ts tc" x="295" y="16">5</text><text class="ts tc" x="325" y="16">6</text><text class="ts tc" x="355" y="16">7</text><text class="ts tc" x="385" y="16">8</text><text class="ts tc" x="415" y="16">9</text><text class="ts tc" x="445" y="16">10</text><text class="ts tc" x="475" y="16">11</text><text class="ts tc" x="505" y="16">12</text><text class="ts tc" x="535" y="16">13</text><text class="ts tc" x="565" y="16">14</text><text class="ts tc" x="595" y="16">15</text><text class="tb" x="10" y="45">block</text><rect class="dash" x="131" y="26" width="28" height="28" rx="3"/><text class="ts tc" x="145" y="45">0</text><rect class="dash" x="161" y="26" width="28" height="28" rx="3"/><text class="ts tc" x="175" y="45">0</text><rect class="dash" x="191" y="26" width="28" height="28" rx="3"/><text class="ts tc" x="205" y="45">0</text><rect class="dash" x="221" y="26" width="28" height="28" rx="3"/><text class="ts tc" x="235" y="45">0</text><rect class="dash" x="251" y="26" width="28" height="28" rx="3"/><text class="ts tc" x="265" y="45">1</text><rect class="dash" x="281" y="26" width="28" height="28" rx="3"/><text class="ts tc" x="295" y="45">1</text><rect class="dash" x="311" y="26" width="28" height="28" rx="3"/><text class="ts tc" x="325" y="45">1</text><rect class="dash" x="341" y="26" width="28" height="28" rx="3"/><text class="ts tc" x="355" y="45">1</text><rect class="box3" x="371" y="26" width="28" height="28" rx="3"/><text class="t tc" x="385" y="45">2</text><rect class="box3" x="401" y="26" width="28" height="28" rx="3"/><text class="t tc" x="415" y="45">2</text><rect class="box3" x="431" y="26" width="28" height="28" rx="3"/><text class="t tc" x="445" y="45">2</text><rect class="box3" x="461" y="26" width="28" height="28" rx="3"/><text class="t tc" x="475" y="45">2</text><rect class="hl" x="491" y="26" width="28" height="28" rx="3"/><text class="t tc" x="505" y="45">3</text><rect class="hl" x="521" y="26" width="28" height="28" rx="3"/><text class="t tc" x="535" y="45">3</text><rect class="hl" x="551" y="26" width="28" height="28" rx="3"/><text class="t tc" x="565" y="45">3</text><rect class="hl" x="581" y="26" width="28" height="28" rx="3"/><text class="t tc" x="595" y="45">3</text><text class="tb" x="10" y="81">block-cyclic</text><rect class="dash" x="131" y="62" width="28" height="28" rx="3"/><text class="ts tc" x="145" y="81">0</text><rect class="dash" x="161" y="62" width="28" height="28" rx="3"/><text class="ts tc" x="175" y="81">0</text><rect class="dash" x="191" y="62" width="28" height="28" rx="3"/><text class="ts tc" x="205" y="81">1</text><rect class="dash" x="221" y="62" width="28" height="28" rx="3"/><text class="ts tc" x="235" y="81">1</text><rect class="dash" x="251" y="62" width="28" height="28" rx="3"/><text class="ts tc" x="265" y="81">2</text><rect class="dash" x="281" y="62" width="28" height="28" rx="3"/><text class="ts tc" x="295" y="81">2</text><rect class="dash" x="311" y="62" width="28" height="28" rx="3"/><text class="ts tc" x="325" y="81">3</text><rect class="dash" x="341" y="62" width="28" height="28" rx="3"/><text class="ts tc" x="355" y="81">3</text><rect class="box" x="371" y="62" width="28" height="28" rx="3"/><text class="t tc" x="385" y="81">0</text><rect class="box" x="401" y="62" width="28" height="28" rx="3"/><text class="t tc" x="415" y="81">0</text><rect class="box2" x="431" y="62" width="28" height="28" rx="3"/><text class="t tc" x="445" y="81">1</text><rect class="box2" x="461" y="62" width="28" height="28" rx="3"/><text class="t tc" x="475" y="81">1</text><rect class="box3" x="491" y="62" width="28" height="28" rx="3"/><text class="t tc" x="505" y="81">2</text><rect class="box3" x="521" y="62" width="28" height="28" rx="3"/><text class="t tc" x="535" y="81">2</text><rect class="hl" x="551" y="62" width="28" height="28" rx="3"/><text class="t tc" x="565" y="81">3</text><rect class="hl" x="581" y="62" width="28" height="28" rx="3"/><text class="t tc" x="595" y="81">3</text></svg>

| | P0 | P1 | P2 | P3 | |
|---|---|---|---|---|---|
| block: active elements | 0 | 0 | 4 | 4 | P0, P1 idle |
| block-cyclic: active elements | 2 (8, 9) | 2 (10, 11) | 2 (12, 13) | 2 (14, 15) | balanced |

- HW 4: $N = 65$, $P = 4$ → 17 / 16 / 16 / 16 строк (`Scatterv`).

HW 4: row-cyclic для dense matvec проиграл row-block (распределение 0.028 vs 0.015 s) — упаковка строк, перестановка вектора; HW 6: 2D cell-block через `Create_cart`.

**Порядок рассказа:**
1. Рисую 16 элементов: block, cyclic, block-cyclic → кто чем владеет.
2. Block → locality of interaction; 1D vs 2D сетки.
3. Matmul: 1D нужна вся B, 2D — полосы → меньше данных.
4. Пример LU: 0,0,4,4 vs 2,2,2,2 → зачем block-cyclic.
5. Randomized block → sparse, ненули у диагонали.
6. HW 4/6 → на dense cyclic не выигрывает.

**Вероятные вопросы:**
- *Why did row-cyclic lose in HW 4?* — For dense rows all costs are equal, so there is nothing to balance, but packing scattered rows and reordering the vector cost extra time.
- *Price of cyclic distribution?* — Locality is lost: neighbours are on different processes, so stencil-like interactions need more communication.
- *What if even block-cyclic is unbalanced?* — Randomized blocks, or graph partitioning for irregular meshes (topic 30).

</details>

<details>
<summary>Ответ</summary>

**EN (to say at the exam):** Array distribution schemes are static mappings based on data partitioning. Block distributions assign uniform contiguous portions of the array to different processes; they are particularly suitable when there is locality of interaction, i.e. computing an element requires other nearby elements. A matrix can be distributed in 1D, row-wise or column-wise, for example over eight processes, or in 2D over a 4×4 or 2×8 process grid. For matrix multiplication with 1D partitioning of C by rows, each process needs a band of rows of A and the whole of B, while with 2D partitioning it needs only a band of rows of A and a band of columns of B, so 2D partitioning shares less data. The block-cyclic distribution is a variation that alleviates load imbalance and idling: the array is split into more blocks than processes and the blocks are dealt out round-robin; cyclic distribution is the special case with blocks of one element. This helps when the work is uneven across the array, for example in LU factorization where the active part of the matrix shrinks. When even block-cyclic gives imbalance, for example for a sparse matrix with nonzeros concentrated near the diagonal, randomized block distribution assigns blocks by a random permutation: twelve blocks permuted as [8, 2, 6, 0, …] give P0 blocks 8, 2 and 6, and so on; in 2D the block rows and columns are permuted randomly.

**Ключевые пункты:**
- **Block**: uniform **contiguous** portions; хорошо при **locality of interaction**; 1D (rows/columns) или 2D (4×4, 2×8 grid).
- Matmul: 1D — нужна вся $B$; 2D — полоса строк $A$ + полоса столбцов $B$ ⇒ меньше shared data.
- **Block-cyclic**: блоков больше, чем процессов, раздаются по кругу; против load imbalance и idling; **cyclic** = блок из 1 элемента.
- Пример: LU/Gauss — активная часть матрицы сужается.
- **Randomized block**: случайная перестановка блоков, если даже block-cyclic несбалансирован (sparse, ненули у диагонали); 1D пример: 12 блоков → P0: {8, 2, 6}, P1: {0, 3, 7}, …
- HW 4: row-block vs row-cyclic matvec — для dense cyclic не выигрывает (лишняя упаковка/перестановка); HW 6: column-block и 2D cell-block (`Create_cart`).

</details>

## 30. Mappings based on Graph Partitioning; Mappings based on task partitioning

**Слайды:** [lecture-slides.pdf, 153–157](slides/lecture-slides.pdf#page=153) · **Выжимка:** [07 · Graph partitioning](parallel_exam.html#l07-h21), [07 · Hierarchical mappings](parallel_exam.html#l07-h22), [07 · Schemes for static mapping](parallel_exam.html#l07-h17) · **Карточки:** [07](parallel_exam.html#l07-cards)

<details>
<summary>Доска</summary>

<div class="board">

<div class="board-head">Graph Partitioning · Task Partitioning (Hierarchical Mappings)</div>

<div class="board-kw"><b>Keywords:</b> sparse data structures · data-dependent, irregular interaction · physical domain → mesh · node needs its neighbours · array distributions do not work well · Lake Superior mesh · equal number of elements · minimum edges cut · hierarchical mapping · MPI / OpenMP / GPU</div>

<div class="board-sub">Lake Superior mesh on 8 processes</div>

| assignment | result |
|---|---|
| random | most neighbours on other processes → huge communication |
| graph partitioning | (1) **equal number of elements** per part → load balance; (2) **minimum edges between parts** → minimum communication |

<div class="board-sub">Hierarchical mapping: one decomposition, several hardware levels</div>

<svg class="bd" viewBox="0 0 600 164" width="600" role="img" aria-label="Two cluster nodes connected by MPI, each with CPU cores running OpenMP and a GPU running CUDA or OpenCL"><text class="ts" x="20" y="18">cluster</text><rect class="box" x="20" y="30" width="250" height="120" rx="8"/><text class="tb" x="36" y="52">node 1</text><rect class="box3" x="36" y="64" width="104" height="70" rx="6"/><text class="t tc" x="88" y="94">CPU cores</text><text class="ts tc" x="88" y="116">OpenMP / tasks</text><rect class="box2" x="152" y="64" width="104" height="70" rx="6"/><text class="t tc" x="204" y="94">GPU</text><text class="ts tc" x="204" y="116">CUDA / OpenCL</text><rect class="box" x="330" y="30" width="250" height="120" rx="8"/><text class="tb" x="346" y="52">node 2</text><rect class="box3" x="346" y="64" width="104" height="70" rx="6"/><text class="t tc" x="398" y="94">CPU cores</text><text class="ts tc" x="398" y="116">OpenMP / tasks</text><rect class="box2" x="462" y="64" width="104" height="70" rx="6"/><text class="t tc" x="514" y="94">GPU</text><text class="ts tc" x="514" y="116">CUDA / OpenCL</text><path class="arr" d="M 272 100 L 326 100"/><path class="arr" d="M 328 112 L 274 112"/><text class="tb tc" x="300" y="90">MPI</text></svg>

</div>

**Пример на доске:** сетка 2×4 (8 узлов, 10 рёбер: 3 + 3 горизонтальных + 4 вертикальных) на 2 процесса по 4 узла **[доп.]**.

<svg class="bd" viewBox="0 0 580 172" width="580" role="img" aria-label="2 by 4 grid graph split into left and right halves, cutting 2 edges"><path class="ln" d="M 76 40 L 144 40 M 176 40 L 244 40 M 276 40 L 344 40 M 76 120 L 144 120 M 176 120 L 244 120 M 276 120 L 344 120 M 60 56 L 60 104 M 160 56 L 160 104 M 260 56 L 260 104 M 360 56 L 360 104"/><path class="dash" d="M 210 12 L 210 150"/><text class="tr tc" x="210" y="164">cut</text><circle class="box" cx="60" cy="40" r="16"/><text class="t tc" x="60" y="45">a</text><circle class="box" cx="160" cy="40" r="16"/><text class="t tc" x="160" y="45">b</text><circle class="box3" cx="260" cy="40" r="16"/><text class="t tc" x="260" y="45">c</text><circle class="box3" cx="360" cy="40" r="16"/><text class="t tc" x="360" y="45">d</text><circle class="box" cx="60" cy="120" r="16"/><text class="t tc" x="60" y="125">e</text><circle class="box" cx="160" cy="120" r="16"/><text class="t tc" x="160" y="125">f</text><circle class="box3" cx="260" cy="120" r="16"/><text class="t tc" x="260" y="125">g</text><circle class="box3" cx="360" cy="120" r="16"/><text class="t tc" x="360" y="125">h</text><text class="t" x="390" y="60">part 1 = {a, b, e, f}</text><text class="t" x="390" y="84">part 2 = {c, d, g, h}</text><text class="tr" x="390" y="112">cut: b–c, f–g = 2</text></svg>

| partition (4 / 4, все сбалансированы) | разрезанные рёбра | коммуникация |
|---|---|---|
| left / right: {a,b,e,f} + {c,d,g,h} | b–c, f–g | **2** |
| top / bottom: {a,b,c,d} + {e,f,g,h} | 4 вертикальных | 4 |
| checkerboard: {a,c,f,h} + {b,d,e,g} | все | 10 |

**Порядок рассказа:**
1. Пишу, для каких задач: sparse, irregular, mesh → почему array distributions не годятся.
2. Lake Superior: random → огромная коммуникация.
3. Две цели graph partitioning → пример 2 / 4 / 10 разрезанных рёбер.
4. Рисую иерархию MPI → OpenMP → GPU → hierarchical mapping.
5. Мост к domain decomposition (тема 31).

**Вероятные вопросы:**
- *Why is graph partitioning hard?* — Balanced minimum cut is NP-hard in general, so heuristic partitioners are used **[доп.]**.
- *How does this relate to the task-interaction graph?* — The mesh graph is the interaction graph; cut edges are the messages between processes (topic 22).
- *Where did we use hierarchical ideas?* — HW 9 subdomains per MPI rank; hybrid CPU–GPU follows the same pattern (topics 31, 37).

</details>

<details>
<summary>Ответ</summary>

**EN (to say at the exam):** There are many algorithms that operate on sparse data structures where the pattern of interaction among data elements is data-dependent and highly irregular; typical are numerical simulations of physical phenomena, where the physical domain is discretized and represented by a mesh of elements and computing at a node needs data from its neighbours. Array distributions do not work well here. The slide example is an irregular mesh used to model Lake Superior. If the mesh elements are distributed randomly over eight processes, each process needs many points belonging to other processes, so communication is huge. A graph-partitioning algorithm instead splits the mesh into parts with an equal number of elements, which balances the load, and with a minimal number of edges crossing between parts, which minimizes communication. Mappings based on task partitioning are hierarchical mappings: one decomposition is mapped across several hardware levels — MPI across nodes, OpenMP or tasks within a node, and OpenCL, CUDA or HIP on the GPU — as in a hybrid CPU–GPU application.

**Ключевые пункты:**
- **Graph partitioning** — для **sparse** структур с data-dependent, **irregular** interaction; физическая область → **mesh**.
- Пример: mesh **Lake Superior**; random distribution на 8 процессов ⇒ огромная коммуникация.
- Graph partitioning: **равное число элементов** (balance) + **минимум рёбер между частями** (communication).
- **Task partitioning → hierarchical mappings**: MPI между узлами, OpenMP/tasks внутри узла, OpenCL/CUDA/HIP на GPU.
- Связь с domain decomposition (лекция 09): mesh делится на subdomains.

</details>

## 31. The idea behind Domain Decomposition Methods

**Слайды:** [lecture-slides.pdf, 160–175](slides/lecture-slides.pdf#page=160) · **Выжимка:** [09 · Sparse linear systems](parallel_exam.html#l09-h2), [09 · Alternating Schwarz](parallel_exam.html#l09-h3), [09 · One-level Additive Schwarz](parallel_exam.html#l09-h10), [09 · Two-level methods, coarse grid](parallel_exam.html#l09-h11) · **Карточки:** [09](parallel_exam.html#l09-cards) · **Домашка:** [HW 9](parallel_exam.html#hw9)

<details>
<summary>Доска</summary>

<div class="board">

<div class="board-head">Domain Decomposition Methods</div>

<div class="board-kw"><b>Keywords:</b> data decomposition of a mesh · domain → subdomains → processors · sparse Ax = b · iterative methods (memory, sparsity) · convergence depends on the spectrum · preconditioner · Schwarz 1870 · overlap · multiplicative vs additive · PCG · neighbour exchange · global reduction · coarse grid</div>

<div class="board-sub">Preconditioner</div>

$$M^{-1} A x = M^{-1} b, \qquad M z = r \ \text{easy}, \qquad \kappa_2(M^{-1}A) < \kappa_2(A), \qquad \kappa_2 = \frac{\lambda_{\max}}{\lambda_{\min}}$$

| extreme | result |
|---|---|
| $M = I$ | easy, but nothing gained |
| $M = A$ | perfect conditioning, but as hard as the original problem |

<div class="board-sub">Schwarz 1870: overlapping subdomains, solved in turn = multiplicative Schwarz</div>

<svg class="bd" viewBox="0 0 640 150" width="640" role="img" aria-label="Rectangle and circle overlapping, and 1D domain split into overlapping intervals 0 to 0.6 and 0.4 to 1"><circle class="box3" cx="230" cy="75" r="60"/><rect class="box" x="30" y="30" width="180" height="90" rx="4"/><circle class="dash" cx="230" cy="75" r="60"/><text class="t tc" x="90" y="80">rectangle</text><text class="t tc" x="252" y="80">circle</text><text class="ts tc" x="190" y="146">overlap</text><rect class="box" x="340" y="30" width="168" height="18" rx="3"/><text class="ts" x="348" y="44">Ω1</text><rect class="box3" x="452" y="56" width="168" height="18" rx="3"/><text class="ts" x="596" y="70">Ω2</text><path class="dash" d="M 452 24 L 452 90 M 508 24 L 508 90"/><path class="ln" d="M 340 90 L 620 90"/><text class="ts tc" x="340" y="106">0</text><text class="ts tc" x="452" y="106">0.4</text><text class="ts tc" x="508" y="106">0.6</text><text class="ts tc" x="620" y="106">1</text><text class="tr tc" x="480" y="130">overlap [0.4, 0.6]</text></svg>

<div class="board-sub">PCG in parallel</div>

| operation | communication |
|---|---|
| matrix-vector product | exchange boundary values with neighbouring subdomains |
| dot product | **global** reduction |
| preconditioner | must be symmetric, parallel, easy to solve |

<div class="board-sub">One-level additive Schwarz (all subdomains in parallel) and two-level (coarse grid)</div>

$$M_{1AS}^{-1} = \sum_{i=1}^{P} R_i^T \left(R_i A R_i^T\right)^{-1} R_i \qquad M_{2AS}^{-1} = M_{1AS}^{-1} + R_0^T A_0^{-1} R_0$$

<div class="board-sub">coarse grid → global exchange of information</div>

</div>

**Пример на доске:** HW 9 (DD Schwarz Lab, weak scaling 1 → 64 subdomains, 64×64 точек на subdomain).

| iterations | 1 subdomain | 64 subdomains | |
|---|---|---|---|
| one-level ASM | 52 | 579 | растёт ~ $P_x$ (информация: 1 subdomain за итерацию) |
| coarse $C = 2P_x$ | 39 | 135 | почти flat |
| coarse $C = 4$ | 29 | 356 | фиксированный coarse помогает слабо |

- Время setup + solve на 64 subdomains: **4.02 s** (растущий coarse) против **9.32 s** (one-level).

**Порядок рассказа:**
1. Пишу DD = data decomposition mesh → subdomains.
2. Почему iterative + preconditioner → формула $M^{-1}A$, условия на $M$.
3. Рисую Schwarz 1870 → overlap, по очереди = multiplicative.
4. PCG в параллели → соседи и global reduction.
5. Формула additive Schwarz → параллельные subdomain solves.
6. HW 9 таблица → без coarse grid итерации растут → two-level.

**Вероятные вопросы:**
- *Why do iterations grow with the number of subdomains in one-level ASM?* — Information travels only to neighbouring subdomains per iteration, so crossing P_x subdomains takes about P_x iterations; the coarse grid gives global exchange.
- *Multiplicative vs additive Schwarz?* — Multiplicative solves subdomains in turn with the latest values (sequential); additive solves all at once and sums — parallel.
- *Does better convergence always mean less time?* — No: in HW 9 the coarse space adds setup and work per iteration; on 1 subdomain coarse was slower (0.318 vs 0.305 s). Weak scaling, topic 18.

</details>

<details>
<summary>Ответ</summary>

**EN (to say at the exam):** Domain decomposition is data decomposition of large scientific and engineering problems: the physical domain, discretized by a mesh, is split into subdomains, and each subdomain goes to its own processor; it is used for solving linear systems with sparse matrices. For large sparse systems iterative methods are best because of memory restrictions and sparsity, but their convergence rate depends on the spectrum of the matrix; with N = 10^6 unknowns the number of iterations would be of order N, so we need a preconditioner: instead of Ax = b we solve M⁻¹Ax = M⁻¹b, where Mz = r must be easy to solve and M⁻¹A must be better conditioned than A. The idea goes back to Schwarz in 1870: the spectral method works only on regular domains, so he split a complex domain into an overlapping circle and rectangle and solved them alternately, each using the latest boundary values from the other — the multiplicative overlapping Schwarz method. In parallel we use the Preconditioned Conjugate Gradient method: the matrix-vector product needs only exchange of boundary values between neighbouring subdomains, the dot product needs a global reduction, and the preconditioner must be symmetric, parallelizable and easy to solve. Block-Jacobi takes the diagonal blocks as preconditioner, but the conditioning hardly improves. The one-level additive Schwarz preconditioner uses overlapping subdomains: with the restriction operator R_i, M⁻¹ is the sum of R_iᵀ(R_i A R_iᵀ)⁻¹R_i, so all subdomains are solved simultaneously, exactly or inexactly, and the values on overlaps are added up. Because a one-level method exchanges information only between neighbours, convergence degrades as the number of subdomains grows, so two-level methods add a coarse-grid term R_0ᵀA_0⁻¹R_0 that provides global exchange of information.

**Ключевые пункты:**
- DD = data decomposition: mesh → **subdomains** → процессоры; для **sparse** $Ax = b$.
- Iterative методы (memory, sparsity), но сходимость зависит от **spectrum**; $N = 10^6$ ⇒ ~$N$ итераций ⇒ **preconditioner**: $M^{-1}Ax = M^{-1}b$, $Mz = r$ легко, $\kappa_2(M^{-1}A) < \kappa_2(A)$ ($\kappa_2 = \lambda_{max}/\lambda_{min}$); крайние случаи $M = I$, $M = A$.
- **Schwarz 1870**: overlapping круг + прямоугольник, решаются по очереди — **multiplicative overlapping Schwarz**.
- **PCG**: matvec — обмен границами соседей; dot product — global (all-to-all) reduction; preconditioner — symmetric, parallel, easy.
- **Block-Jacobi**: $M = \mathrm{diag}(A_{11}^{-1}, A_{22}^{-1})$, но $\kappa_2(B) \sim \kappa_2(A)$.
- **One-level Additive Schwarz**: $M_{1AS}^{-1} = \sum_{i=1}^{P} R_i^T (R_i A R_i^T)^{-1} R_i$; subdomain solves параллельно, суммирование на overlaps; inexact solvers: symmetric Gauss-Seidel, ILU; для CG $M^{-1}$ symmetric.
- **Two-level**: coarse grid, $M_{2AS}^{-1} = \sum_{i=0}^{P} M_i^{-1}$, $A_0 = R_0 A R_0^T$; coarse grid покрывает все fine nodes.

**In-class #9:** *Go through the interactive “DD Schwarz Lab” (domain decomposition learning explorer), write comments on the learning experience (what was interesting, what was difficult, suggestions), then export the comments as JSON and upload them.*
- Это оценка учебного приложения, «правильного» ответа нет; по сути лаба показывает главную идею DD (данные из HW 9):
- One-level ASM: итерации 52 → 579 при 1 → 64 subdomains (≈ ∝ $P_x$) — информация уходит на ~1 subdomain за итерацию.
- Coarse correction, растущая с числом subdomains ($C = 2P_x$): 39 → 135 итераций, почти flat; fixed $C = 4$ помогает слабо (29 → 356).
- Лучшая сходимость ≠ меньшее время: coarse space добавляет setup и работу на итерацию.

</details>

## 32. Computer Benchmarks

**Слайды:** [lecture-slides.pdf, 176–183](slides/lecture-slides.pdf#page=176) · **Выжимка:** [10 · Overview and evolution](parallel_exam.html#l10-h1), [10 · Linpack / HPL](parallel_exam.html#l10-h2), [10 · HPCG](parallel_exam.html#l10-h4), [10 · Benchmarks summary](parallel_exam.html#l10-h8) · **Карточки:** [10](parallel_exam.html#l10-cards)

<details>
<summary>Доска</summary>

<div class="board">

<div class="board-head">Computer Benchmarks</div>

<div class="board-kw"><b>Keywords:</b> HPL · NPB · HPCG · Graph500 · Green500 · IO500 · MLPerf HPC · HPL-AI / HPL-MxP · TOP500 · Rpeak · Rmax · N · NB · GFLOPS/Watt · memory-bound · mixed precision · data movement · energy</div>

<div class="board-sub">Evolution: why new benchmarks appeared</div>

| 1990s | 2000s | 2010s | 2020s |
|---|---|---|---|
| HPL, NPB | HPCG, Graph500 | Green500 | HPL-AI, MLPerf HPC, IO500 |

<div class="board-sub">reason: mixed precision, AI workloads, data movement, energy efficiency</div>

<div class="board-sub">HPL (Dongarra, MPI + BLAS): dense Ax = b, ~80% of memory → TOP500</div>

| parameter | meaning |
|---|---|
| Rpeak | theoretical peak performance |
| Rmax | maximal achieved performance (Gflops) |
| N | matrix size giving Rmax |
| NB | block size, usually 32…256 |

<div class="board-sub">The other benchmarks</div>

| benchmark | measures | stresses |
|---|---|---|
| HPL | dense linear system, FP64 | compute |
| HPCG | sparse matrix computations | **memory** + communication (real workloads) |
| Green500 | GFLOPS / Watt (Frontier ~62) | energy |
| IO500 | I/O bandwidth + metadata | storage (checkpoint-heavy apps) |
| Graph500 | BFS, SSSP | irregular memory access |
| MLPerf HPC | DL training + inference | AI workloads |
| HPL-MxP | FP16/FP32 + iterative refinement → FP64 | mixed precision |

</div>

**Пример на доске:** подбор N для HPL на узле с 64 GB **[доп.]**.

- Матрица $N \times N$ из double занимает $8N^2$ байт, берём 80% памяти:

$$8N^2 \le 0.8 \cdot 64 \cdot 10^9 = 51.2 \cdot 10^9 \;\Rightarrow\; N^2 = 6.4 \cdot 10^9 \;\Rightarrow\; N = 80\,000$$

- Работа: $\frac{2}{3}N^3 = \frac{2}{3} \cdot 5.12 \cdot 10^{14} = 3.41 \cdot 10^{14}$ flop.
- При $R_{max} = 1$ TFLOPS: $3.41 \cdot 10^{14} / 10^{12} = 341$ s.
- Efficiency $= R_{max} / R_{peak}$.

**Порядок рассказа:**
1. Пишу timeline эволюции → почему появились новые (AI, energy, data movement).
2. HPL: что решает, 80% памяти, Rpeak/Rmax/N/NB, TOP500.
3. Пример $N = 80000$.
4. HPCG, Green500, IO500, Graph500, MLPerf, HPL-MxP → по строке.
5. Нижняя строка: что каждый стрессирует.

**Вероятные вопросы:**
- *Why is HPL not enough?* — It is compute-bound dense FP64; real sparse codes are memory-bound, so HPCG gives much lower fraction of peak (memory wall, topic 9).
- *Why does HPL use ~80% of memory?* — Work grows as N^3 and communication/memory as N^2, so a bigger N gives a better computation-to-communication ratio and higher Rmax (isoefficiency idea, topic 18).
- *How are benchmarks related to TOP500?* — TOP500 ranks by HPL Rmax, Green500 re-ranks by GFLOPS/W (topic 5).

</details>

<details>
<summary>Ответ</summary>

**EN (to say at the exam):** Some HPC benchmarks are HPL (High Performance Linpack), NPB (NAS Parallel Benchmarks), HINT, Perf and IOzone, and benchmarking has evolved from HPL and NPB in the 1990s to HPCG and Graph500, Green500, and in the 2020s HPL-AI, MLPerf HPC and IO500; the reason is the need to capture mixed precision, AI workloads, data movement and energy efficiency. HPL by Jack Dongarra uses MPI and BLAS to solve a system of linear equations with a dense matrix; the aim is to fit a problem of maximal size, using about 80% of memory, and it is used for the TOP500 list. Its parameters and results are Rpeak, the peak performance, Rmax, the maximal achieved performance in Gflops, N, the matrix size giving the peak, and NB, the block size, usually 32 to 256. Green500 measures energy efficiency in GFLOPS per watt and complements TOP500. HPCG complements HPL by stressing memory and communication: it focuses on sparse matrix computations and memory-bound performance, represents real scientific workloads better and is now reported alongside HPL. IO500 evaluates I/O and storage performance, combining bandwidth and metadata tests, which is critical for data-intensive and checkpoint-heavy applications. Graph500 measures large-scale graph performance with BFS and SSSP and tests irregular memory access; MLPerf HPC benchmarks deep-learning training and inference; and HPL-MxP, or HPL-AI, extends HPL to mixed precision, FP16/FP32, with iterative refinement to FP64 accuracy.

**Ключевые пункты:**
- Benchmarks: HPL, NPB, HINT, Perf, IOzone; эволюция 1990s HPL/NPB → 2000s HPCG, Graph500 → 2010s Green500 → 2020s HPL-AI, MLPerf HPC, IO500 (mixed precision, AI, data movement, energy).
- **HPL** (Dongarra; MPI + BLAS): dense $Ax = b$, ~80% памяти, **TOP500**; **Rpeak**, **Rmax**, **N**, **NB** (32…256).
- **Green500**: **GFLOPS/Watt** (Frontier ~62).
- **HPCG**: sparse, **memory-bound**, memory + communication; ближе к реальным задачам.
- **IO500** (2017): I/O bandwidth + metadata; checkpoint-heavy приложения.
- **Graph500**: BFS, SSSP, irregular access, integer; **MLPerf HPC**: AI training + inference (MLCommons).
- **HPL-MxP / HPL-AI**: FP16/FP32 + iterative refinement до FP64.
- Summary: HPL — compute-bound FP64; HPCG — memory-bound; Graph500 — irregular; IO500 — storage.

</details>

## 33. Parallel programming models: Overview

**Слайды:** [lecture-slides.pdf, 184–187](slides/lecture-slides.pdf#page=184) · **Выжимка:** [10 · How computations are structured](parallel_exam.html#l10-h9), [10 · Models and languages](parallel_exam.html#l10-h10) · **Карточки:** [10](parallel_exam.html#l10-cards)

<details>
<summary>Доска</summary>

<div class="board">

<div class="board-head">Parallel Programming Models: Overview</div>

<div class="board-kw"><b>Keywords:</b> how are computations structured · by data / by tasks / by data flow · geometric decomposition · recursive data · task parallelism · divide and conquer · pipeline · event-based coordination · message passing · shared memory · PGAS · MapReduce · GPU</div>

<div class="board-sub">How are computations structured?</div>

<svg class="bd" viewBox="0 0 680 200" width="680" role="img" aria-label="Tree: by data, by tasks, by data flow, each splitting into two patterns"><rect class="box2" x="190" y="8" width="300" height="32" rx="6"/><text class="tb tc" x="340" y="29">How are computations structured?</text><path class="arr" d="M 300 40 L 130 68"/><path class="arr" d="M 340 40 L 340 68"/><path class="arr" d="M 380 40 L 550 68"/><rect class="box" x="41" y="70" width="150" height="30" rx="6"/><text class="tb tc" x="116" y="90">by data</text><rect class="box" x="265" y="70" width="150" height="30" rx="6"/><text class="tb tc" x="340" y="90">by tasks</text><rect class="box" x="489" y="70" width="150" height="30" rx="6"/><text class="tb tc" x="564" y="90">by data flow</text><path class="arr" d="M 100 100 L 66 128"/><path class="arr" d="M 132 100 L 166 128"/><path class="arr" d="M 324 100 L 290 128"/><path class="arr" d="M 356 100 L 390 128"/><path class="arr" d="M 548 100 L 514 128"/><path class="arr" d="M 580 100 L 614 128"/><rect class="box3" x="7" y="130" width="106" height="62" rx="6"/><text class="ts tc" x="60" y="146">linear</text><text class="t tc" x="60" y="166">Geometric</text><text class="t tc" x="60" y="182">Decomposition</text><rect class="box3" x="119" y="130" width="106" height="62" rx="6"/><text class="ts tc" x="172" y="146">recursive</text><text class="t tc" x="172" y="166">Recursive</text><text class="t tc" x="172" y="182">Data</text><rect class="box3" x="231" y="130" width="106" height="62" rx="6"/><text class="ts tc" x="284" y="146">linear</text><text class="t tc" x="284" y="166">Task</text><text class="t tc" x="284" y="182">Parallelism</text><rect class="box3" x="343" y="130" width="106" height="62" rx="6"/><text class="ts tc" x="396" y="146">recursive</text><text class="t tc" x="396" y="166">Divide and</text><text class="t tc" x="396" y="182">Conquer</text><rect class="box3" x="455" y="130" width="106" height="62" rx="6"/><text class="ts tc" x="508" y="146">regular</text><text class="t tc" x="508" y="174">Pipeline</text><rect class="box3" x="567" y="130" width="106" height="62" rx="6"/><text class="ts tc" x="620" y="146">irregular</text><text class="t tc" x="620" y="166">Event-based</text><text class="t tc" x="620" y="182">Coordination</text></svg>

<div class="board-sub">Models and languages</div>

| model | examples | model | examples |
|---|---|---|---|
| message passing | MPI, PVM | shared memory | PRAM |
| multi-threaded | OpenMP, Clojure | PGAS | HPF, Fortran coarrays |
| object-oriented | Charm++, Smalltalk | MapReduce | Hadoop, Spark (RDD) |
| coordination | Linda | GPU | CUDA, OpenCL, OpenACC, OpenHMPP |
| actor | Erlang, Elixir, Scala | dataflow | SISAL |
| CSP | Occam, FortranM | HDL | Verilog (FPGA) |
| functional | Concurrent Haskell | distributed | Sequoia, Bloom |

</div>

**Пример на доске:** раскладываю свои домашки по дереву **[доп.]** (классификация моя).

| homework | structured by | pattern |
|---|---|---|
| HW 6 row-block matvec (MPI) | data, linear | Geometric Decomposition |
| HW 2 recursive matmul (OpenMP tasks) | tasks, recursive | Divide and Conquer |
| HW 9 manager-worker (MPI) | tasks, linear | Task Parallelism |
| HW 7 ring: блоки B идут P0 → P1 → … | data flow, regular | Pipeline |

**Порядок рассказа:**
1. Рисую дерево «by data / tasks / data flow» → 6 паттернов.
2. Раскладываю домашки по листьям.
3. Пишу таблицу моделей → по одному примеру на строку.
4. Подчёркиваю три главные для курса: MPI, OpenMP/PRAM, MapReduce/Spark → мост к темам 34–36, 39.

**Вероятные вопросы:**
- *Difference between shared memory and PGAS?* — PGAS has one global address space but each part has an owner (local vs remote access cost), like HPF and coarrays (topic 35).
- *Which model fits a cluster without shared memory?* — Message passing (MPI, topic 36) or MapReduce/Spark (topics 39, 43), which add fault tolerance.
- *How do the models match hardware classes?* — Shared memory and threads fit UMA/NUMA multiprocessors, message passing fits distributed memory (topics 12, 13).

</details>

<details>
<summary>Ответ</summary>

**EN (to say at the exam):** A simplified view of parallel programming models starts from the question how the computations are structured. If they are organized by data, a linear structure leads to geometric decomposition and a recursive one to recursive data; if they are organized by tasks, a linear structure gives task parallelism and a recursive one divide and conquer; if they are organized by data flow, a regular flow gives a pipeline and an irregular one event-based coordination. There are many models for expressing parallelism in programming languages. Message passing is represented by MPI and PVM; the shared memory model by the PRAM model; multi-threaded programming by OpenMP and Clojure; the partitioned global address space model, PGAS, by High Performance Fortran and Fortran coarrays; object-oriented models by Charm++ and Smalltalk. MapReduce covers persistent-storage batch processing in Hadoop and Spark with resilient distributed datasets. Further groups are coordination languages like Linda, GPU languages — CUDA, OpenCL, OpenACC and OpenHMPP — distributed languages like Sequoia and Bloom, hardware description languages like Verilog for FPGAs, the actor model in Erlang, Elixir and Scala, dataflow languages like SISAL, CSP-based languages like FortranM and Occam, functional ones like Concurrent Haskell, and concurrent languages like Pargo.

**Ключевые пункты:**
- How are computations structured? **by data**: linear → Geometric Decomposition, recursive → Recursive Data; **by tasks**: linear → Task Parallelism, recursive → Divide and Conquer; **by data flow**: regular → Pipeline, irregular → Event-based Coordination.
- **Message-passing**: MPI, PVM. **Shared memory**: PRAM. **Multi-threaded**: OpenMP, Clojure.
- **PGAS**: HPF, Fortran coarrays (global address space, разделённое на локальные части **[доп.]**).
- **Object-oriented**: Charm++, Smalltalk. **MapReduce**: Hadoop (batch), Spark (RDD).
- **Coordination**: Linda. **GPU**: CUDA, OpenCL, OpenACC, OpenHMPP.
- **Distributed**: Sequoia, Bloom. **HDL**: Verilog (FPGA). **Actor**: Erlang, Elixir, Scala.
- **Dataflow**: SISAL. **CSP**: FortranM, Occam. **Functional**: Concurrent Haskell. **Concurrent**: Pargo.

</details>

## 34. Parallel programming models: Shared memory programming model, Brent’s theorem

**Слайды:** [lecture-slides.pdf, 188–190](slides/lecture-slides.pdf#page=188) · **Выжимка:** [10 · PRAM model](parallel_exam.html#l10-h11), [10 · Brent's theorem](parallel_exam.html#l10-h12) · **Карточки:** [10](parallel_exam.html#l10-cards)

<details>
<summary>Доска</summary>

<div class="board">

<div class="board-head">Shared Memory Model (PRAM) · Brent's Theorem</div>

<div class="board-kw"><b>Keywords:</b> PRAM · P deterministic RAM (von Neumann) processors · P unlimited · communicate + synchronize through shared memory · EREW · CREW · CRCW: common / arbitrary / priority · algorithm = DAG · work T₁ · depth T∞ · Brent's theorem</div>

<svg class="bd" viewBox="0 0 450 132" width="450" role="img" aria-label="PRAM: processors P1 to Pp connected to one shared memory"><path class="ln" d="M 60 42 L 60 90 M 150 42 L 150 90 M 240 42 L 240 90 M 390 42 L 390 90"/><rect class="box" x="30" y="10" width="60" height="32" rx="4"/><text class="t tc" x="60" y="31">P1</text><rect class="box" x="120" y="10" width="60" height="32" rx="4"/><text class="t tc" x="150" y="31">P2</text><rect class="box" x="210" y="10" width="60" height="32" rx="4"/><text class="t tc" x="240" y="31">P3</text><text class="tb tc" x="315" y="31">…</text><rect class="box" x="360" y="10" width="60" height="32" rx="4"/><text class="t tc" x="390" y="31">Pp</text><rect class="box3" x="30" y="90" width="390" height="32" rx="4"/><text class="tb tc" x="225" y="111">shared memory</text></svg>

<div class="board-sub">PRAM variants: conflicting accesses</div>

| variant | read | write |
|---|---|---|
| EREW | exclusive | exclusive |
| CREW | concurrent | exclusive |
| CRCW | concurrent | concurrent: **common** (all write the same value) · **arbitrary** (any one succeeds) · **priority** (predefined priorities) |

<div class="board-sub">Algorithm = DAG (nodes = calculations, edges = dependencies)</div>

| | meaning |
|---|---|
| $T_1$ | number of nodes = work (time on 1 processor) |
| $T_\infty$ | depth = number of levels |
| $T_p$ | time on $p$ processors |

<div class="board-sub">Brent's theorem</div>

$$\frac{T_1}{p} \le T_p \le \frac{T_1}{p} + T_\infty$$

<div class="board-sub">Proof: level i has m_i operations</div>

$$T_1 = \sum_{i=1}^{T_\infty} m_i, \qquad T_p = \sum_{i=1}^{T_\infty} \left\lceil \frac{m_i}{p} \right\rceil \le \sum_{i=1}^{T_\infty} \left( \frac{m_i}{p} + 1 \right) = \frac{T_1}{p} + T_\infty$$

</div>

**Пример на доске:** сумма 8 чисел деревом, $p = 2$ **[доп.]** + DAG со слайда 189.

<svg class="bd" viewBox="0 0 660 200" width="660" role="img" aria-label="Binary tree summing 8 numbers: 4 additions, then 2, then 1"><path class="ln" d="M 40 176 L 75 146 M 110 176 L 75 146 M 180 176 L 215 146 M 250 176 L 215 146 M 320 176 L 355 146 M 390 176 L 355 146 M 460 176 L 495 146 M 530 176 L 495 146 M 75 114 L 145 96 M 215 114 L 145 96 M 355 114 L 425 96 M 495 114 L 425 96 M 145 64 L 285 46 M 425 64 L 285 46"/><circle class="box" cx="75" cy="130" r="16"/><text class="t tc" x="75" y="135">+</text><circle class="box" cx="215" cy="130" r="16"/><text class="t tc" x="215" y="135">+</text><circle class="box" cx="355" cy="130" r="16"/><text class="t tc" x="355" y="135">+</text><circle class="box" cx="495" cy="130" r="16"/><text class="t tc" x="495" y="135">+</text><circle class="box3" cx="145" cy="80" r="16"/><text class="t tc" x="145" y="85">+</text><circle class="box3" cx="425" cy="80" r="16"/><text class="t tc" x="425" y="85">+</text><circle class="box2" cx="285" cy="30" r="16"/><text class="t tc" x="285" y="35">+</text><text class="t tc" x="40" y="192">x1</text><text class="t tc" x="110" y="192">x2</text><text class="t tc" x="180" y="192">x3</text><text class="t tc" x="250" y="192">x4</text><text class="t tc" x="320" y="192">x5</text><text class="t tc" x="390" y="192">x6</text><text class="t tc" x="460" y="192">x7</text><text class="t tc" x="530" y="192">x8</text><text class="ts" x="560" y="134">level 1: m = 4</text><text class="ts" x="560" y="84">level 2: m = 2</text><text class="ts" x="560" y="34">level 3: m = 1</text></svg>

| level | $m_i$ | шагов при $p = 2$: $\lceil m_i/2 \rceil$ |
|---|---|---|
| 1 | 4 | 2 |
| 2 | 2 | 1 |
| 3 | 1 | 1 |
| итого | $T_1 = 7$, $T_\infty = 3$ | $T_2 = 4$ |

- Проверка: $7/2 = 3.5 \le 4 \le 3.5 + 3 = 6.5$ — OK.
- DAG со слайда: $T_1 = 14$, $T_\infty = 4$, $p = 2$: $7 \le T_2 \le 11$.

**Порядок рассказа:**
1. Рисую PRAM → P процессоров над общей памятью, P unlimited.
2. EREW / CREW / CRCW + три варианта CRCW.
3. Пишу DAG, $T_1$, $T_\infty$ → нижняя граница $T_1/p$.
4. Brent's theorem + доказательство через уровни и потолок.
5. Пример суммы 8 чисел: 4 между 3.5 и 6.5.

**Вероятные вопросы:**
- *What does Brent tell about the useful number of processors?* — When p ≈ T1/T_inf the two terms are equal and Tp ≤ 2·T1/p; more processors cannot go below T_inf (average concurrency, topic 22).
- *Why is PRAM unrealistic?* — It ignores memory latency, contention and communication cost and assumes unlimited processors (topics 9, 12).
- *Which PRAM variant matches OpenMP with a reduction?* — Concurrent reads are fine, concurrent writes to one variable are a race, so a reduction or atomic is used — closer to CREW (topic 20) **[доп.]**.

</details>

<details>
<summary>Ответ</summary>

**EN (to say at the exam):** The shared memory programming model is the PRAM, the Parallel Random Access Machine: it consists of P deterministic RAM processors, von Neumann machines, working in parallel, and they communicate and synchronize through shared memory; in the model P is unlimited. PRAM variants differ in how conflicting accesses are handled: EREW is exclusive read, exclusive write; CREW is concurrent read, exclusive write; and CRCW is concurrent read, concurrent write, with sub-variants — common CRCW, where a write succeeds only if all processors write the same value, arbitrary CRCW, where an arbitrary process succeeds, and priority CRCW with predefined priorities. Real machines do not have unlimited processors, so we want bounds on execution time. In PRAM an algorithm is a directed acyclic graph whose nodes are calculations and edges are dependencies; T1, the time on one processor, is the number of nodes, and T∞ is the depth of the DAG, the number of dependency levels. The lower bound is T1/p ≤ Tp, and Brent's theorem gives the upper bound: T1/p ≤ Tp ≤ T1/p + T∞. Proof: if level i has m_i operations, then T1 is the sum of m_i and T∞ = n levels; on level i, p processors need ⌈m_i/p⌉ ≤ m_i/p + 1 steps, and summing over all levels gives Tp ≤ T1/p + T∞.

**Ключевые пункты:**
- **PRAM**: $P$ deterministic RAM (von Neumann) processors, parallel, communication + synchronisation через **shared memory**; $P$ unlimited.
- **EREW**, **CREW**, **CRCW**: common (все пишут одно значение), arbitrary (произвольный процесс), priority (заданные приоритеты).
- Алгоритм = **DAG**: nodes — calculations, edges — dependencies.
- $T_1$ = число узлов (work), $T_\infty$ = глубина DAG (levels), $T_p$ — на $p$ процессорах.
- **Brent's theorem**: $\dfrac{T_1}{p} \le T_p \le \dfrac{T_1}{p} + T_\infty$.
- Proof: level $i$ — $m_i$ операций, $T_p^i = \lceil m_i/p \rceil \le m_i/p + 1$, $\sum$ ⇒ $T_p \le T_1/p + T_\infty$.
- Пример DAG: 14 узлов, 4 уровня ⇒ $T_1 = 14$, $T_\infty = 4$.

</details>

## 35. HPF, Fortran coarrays, OpenMP

**Слайды:** [lecture-slides.pdf, 191–193](slides/lecture-slides.pdf#page=191), слайдов практики (Computer class 2, OpenMP) нет в папке · **Выжимка:** [10 · HPF](parallel_exam.html#l10-h13), [10 · Fortran coarrays](parallel_exam.html#l10-h14) · **Карточки:** [10](parallel_exam.html#l10-cards), [домашки](parallel_exam.html#hw-cards) · **Домашка:** [HW 2](parallel_exam.html#hw2)

<details>
<summary>Доска</summary>

<div class="board">

<div class="board-head">HPF · Fortran Coarrays · OpenMP</div>

<div class="board-kw"><b>Keywords:</b> PGAS · HPF = Fortran90 extension · SPMD · directives <code>!HPF$</code> (comments) · owner calculates rule · easy to write, hard to get efficiency · coarrays (Fortran 2008, 2018) · one-sided communication · codimension = image · OpenMP · fork-join · shared / private · schedule · tasks</div>

<div class="board-sub">Three models side by side</div>

| | HPF | Fortran coarrays | OpenMP |
|---|---|---|---|
| model | PGAS, SPMD | PGAS | shared memory, multi-threaded |
| how | directives distribute data, owner calculates | `[ ]` = codimension (image), one-sided access | fork-join, directives on loops / tasks |
| note | easy to write, hard to get efficiency | simpler than MPI, `sync all` | `schedule(static)` or `schedule(dynamic)`, `shared` / `private` |

<div class="board-sub">HPF matrix multiplication: all work local</div>

```fortran
!HPF$ PROCESSORS square(2,2)
!HPF$ DISTRIBUTE (BLOCK,BLOCK) ONTO square :: C
!HPF$ ALIGN A(i,*) WITH C(i,*)
!HPF$ ALIGN B(*,j) WITH C(*,j)
```

<div class="board-sub">Coarrays: one-sided communication</div>

```fortran
real :: r(n,n)[*]
i[5] = i
r(:,:) = r(:,:)[3,3]
```

<div class="board-sub">remote write to image 5 · remote read from image [3,3] · then sync all</div>

<div class="board-sub">OpenMP fork-join</div>

<svg class="bd" viewBox="0 0 560 160" width="560" role="img" aria-label="OpenMP fork-join: master forks four threads, which join back into master"><rect class="box" x="10" y="62" width="90" height="30" rx="4"/><text class="t tc" x="55" y="82">master</text><path class="arr" d="M 100 77 L 198 21 M 100 77 L 198 55 M 100 77 L 198 89 M 100 77 L 198 123"/><rect class="box3" x="200" y="8" width="120" height="26" rx="4"/><text class="t tc" x="260" y="26">thread T0</text><rect class="box3" x="200" y="42" width="120" height="26" rx="4"/><text class="t tc" x="260" y="60">thread T1</text><rect class="box3" x="200" y="76" width="120" height="26" rx="4"/><text class="t tc" x="260" y="94">thread T2</text><rect class="box3" x="200" y="110" width="120" height="26" rx="4"/><text class="t tc" x="260" y="128">thread T3</text><path class="arr" d="M 320 21 L 438 77 M 320 55 L 438 77 M 320 89 L 438 77 M 320 123 L 438 77"/><rect class="box" x="440" y="62" width="100" height="30" rx="4"/><text class="t tc" x="490" y="82">master</text><text class="ts tc" x="150" y="154">fork</text><text class="ts tc" x="380" y="154">join</text></svg>

<div class="board-sub">#pragma omp parallel for · task / taskwait / single</div>

</div>

**Пример на доске:** HPF раскладка $C$ 4×4 на сетку 2×2 и HW 2 speedup.

`(BLOCK,BLOCK)`, $C$ 4×4 на `square(2,2)`:

| | columns 1:2 | columns 3:4 |
|---|---|---|
| rows 1:2 | P(1,1) | P(1,2) |
| rows 3:4 | P(2,1) | P(2,2) |

HW 2:

| run | threads | speedup $S$ | efficiency $E$ |
|---|---|---|---|
| `parallel for`, $N = 500$ | 2 | 1.96 | 0.98 |
| `parallel for`, $N = 500$ | 6 | 3.24 | 0.54 |
| recursive tasks, $N = 1000$ | 6 | 3.44 | 0.57 |

**Порядок рассказа:**
1. Пишу HPF: PGAS, SPMD, owner calculates.
2. Пишу 4 директивы matmul → раскладка блоков C, почему всё локально.
3. Coarrays: квадратные скобки, one-sided, remote write/read.
4. Рисую fork-join OpenMP → `parallel for`, schedule, shared/private, tasks.
5. HW 2 цифры → эффективность падает с ростом потоков.

**Вероятные вопросы:**
- *What does one-sided communication mean?* — Image A reads or writes B's memory without a matching call in B, unlike MPI send/recv (topic 36).
- *Why does efficiency drop from 0.98 to 0.54 on 6 threads?* — Memory bandwidth and the serial part limit speedup (Amdahl, topic 17); the laptop also has P- and E-cores **[доп.]**.
- *static vs dynamic schedule?* — Static splits iterations in equal chunks before the loop; dynamic hands out chunks at runtime, like manager-worker load balancing (topics 19, 28).

</details>

<details>
<summary>Ответ</summary>

**EN (to say at the exam):** High Performance Fortran uses the partitioned global address space model; it is a Fortran90 extension following the SPMD model, single program multiple data, where each process works with its own part of the data. HPF directives, written as comments `!HPF$ <directive>`, specify which processor gets which part of the data, and work is assigned by the owner-calculates rule. In the matrix multiplication example C is distributed (BLOCK, BLOCK) onto a 2×2 processor grid, and ALIGN directives replicate row i of A and column j of B onto the processors computing C(i,j), so all the work is local. One must balance concurrency and communication — the more processes, the more communication — and in practice it is easy to write an HPF program but difficult to get good efficiency; the technique is to write a correct serial program first and then add distribution directives that introduce as little communication as possible. Fortran coarrays are part of the Fortran 2008 standard, extended in Fortran 2018, also a PGAS model: communication is one-sided, so a remote access from image A to image B needs no matching call in image B. Any ordinary variable can be made a coarray; square brackets give the codimension, the image number — `i[5] = i` is a remote write — and programming is simpler than MPI, with synchronization intrinsics; a standard-conforming program should never deadlock or have race conditions. OpenMP is the multi-threaded shared-memory model we used in the computer class and homework 2: it follows a fork-join model, where `#pragma omp parallel for` splits loop iterations among threads with a static or dynamic schedule, variables are shared or private, and `task`, `taskwait` and `single` express recursive task parallelism, as in our recursive matrix multiplication.

**Ключевые пункты:**
- **HPF**: PGAS, расширение Fortran90, **SPMD**; директивы `!HPF$ ...` (как комментарии) распределяют данные; **owner calculates rule**.
- Matmul: `PROCESSORS square(2,2)`, `DISTRIBUTE (BLOCK,BLOCK) ONTO square :: C`, `ALIGN A(i,*) WITH C(i,*)`, `ALIGN B(*,j) WITH C(*,j)` ⇒ вся работа локальна.
- Баланс concurrency vs communication; **легко написать, трудно получить efficiency**; сначала serial, потом директивы.
- **Coarrays**: Fortran 2008 (2010), Fortran 2018; PGAS; **one-sided** communication; `coarray[ ]` — codimension (image); `i[5] = i` remote write, `r(:,:) = r(:,:)[3,3]` remote read.
- Проще MPI, synchronization intrinsics, без deadlock/race в standard-conforming программе; allocatable coarrays, `do concurrent`, teams of images.
- **OpenMP** (из HW 2, слайдов нет): **fork-join**, `parallel for` + `schedule(static|dynamic)`, `shared`/`private`, `task`/`taskwait`/`single`, `omp_get_wtime()`.
- HW 2 результаты: `parallel for` matmul N = 500 — 1.96x на 2, 3.24x на 6 потоках; recursive tasks — 3.44x на 6 потоках.
- OpenMP — директивы компилятору над последовательным C/C++/Fortran кодом, потоки в общей памяти одного узла **[доп.]**.

</details>

## 36. Parallel programming models: Message-passing, MPI

**Слайды:** [lecture-slides.pdf, 194](slides/lecture-slides.pdf#page=194), слайдов практики (Computer class 4, MPI) нет в папке · **Выжимка:** [10 · Message passing model (MPI)](parallel_exam.html#l10-h15), [11 · MPI vs MapReduce](parallel_exam.html#l11-h6) · **Карточки:** [10](parallel_exam.html#l10-cards), [домашки](parallel_exam.html#hw-cards) · **Домашка:** [HW 3](parallel_exam.html#hw3), [HW 4](parallel_exam.html#hw4), [HW 6](parallel_exam.html#hw6), [HW 7](parallel_exam.html#hw7)

<details>
<summary>Доска</summary>

<div class="board">

<div class="board-head">Message Passing Model · MPI</div>

<div class="board-kw"><b>Keywords:</b> processes with private memory · data only via explicit messages · point-to-point · blocking send / recv · non-blocking isend / irecv + wait · collectives (every rank must call) · v-versions · user manages partitioning, distribution, synchronization, fault recovery · deadlock</div>

<svg class="bd" viewBox="0 0 600 90" width="600" role="img" aria-label="Three processes with private memory exchanging messages"><rect class="box" x="20" y="24" width="140" height="56" rx="6"/><text class="tb tc" x="90" y="46">P0</text><text class="ts tc" x="90" y="66">private memory</text><rect class="box" x="230" y="24" width="140" height="56" rx="6"/><text class="tb tc" x="300" y="46">P1</text><text class="ts tc" x="300" y="66">private memory</text><rect class="box" x="440" y="24" width="140" height="56" rx="6"/><text class="tb tc" x="510" y="46">P2</text><text class="ts tc" x="510" y="66">private memory</text><path class="arr" d="M 160 42 L 228 42 M 228 62 L 162 62 M 370 42 L 438 42 M 438 62 L 372 62"/><text class="ts tc" x="195" y="16">msg</text><text class="ts tc" x="405" y="16">msg</text></svg>

<div class="board-sub">Communication</div>

| kind | operations | note |
|---|---|---|
| point-to-point | `send` / `recv` (blocking), `isend` / `irecv` → `wait` | data ready only after `wait` |
| collectives | `Barrier`, `Bcast`, `Scatter`, `Gather`, `Reduce`, `Allgather`, `Allreduce`; `Scatterv`, `Allgatherv` | **all** ranks must call, else deadlock |

<div class="board-sub">When to use MPI</div>

| use | do not use |
|---|---|
| portability + performance | regular computation → HPF / OpenMP |
| irregular data structures | a library already exists |
| tools / libraries for others | **fault tolerance** required |
| memory managed per processor | distributed computing → CORBA, DCOM |

<div class="board-sub">user manages: partitioning, distribution, synchronization, fault recovery</div>

<div class="board-sub">Matrix-vector product</div>

| distribution | each rank has | collective |
|---|---|---|
| row-block | its part $y_i$ of the result | `Allgather` → full $y$ |
| column-block | partial sums $z$ for all of $y$ | `Allreduce(SUM)` → $y$ |

</div>

**Пример на доске:** HW 7, ring matmul, $P = 4$: на шаге $s$ rank $p$ считает $C_{p,q}$, $q = (p - s) \bmod P$, затем `Sendrecv` блока B.

<svg class="bd" viewBox="0 0 320 180" width="320" role="img" aria-label="Ring of four ranks: blocks of B move from each rank to the next"><circle class="box" cx="80" cy="40" r="22"/><text class="tb tc" x="80" y="45">P0</text><circle class="box2" cx="240" cy="40" r="22"/><text class="tb tc" x="240" y="45">P1</text><circle class="box" cx="240" cy="140" r="22"/><text class="tb tc" x="240" y="145">P2</text><circle class="box" cx="80" cy="140" r="22"/><text class="tb tc" x="80" y="145">P3</text><path class="arr" d="M 102 40 L 216 40 M 240 62 L 240 116 M 218 140 L 104 140 M 80 118 L 80 64"/><text class="ts tc" x="160" y="32">B block</text><text class="ts tc" x="160" y="86">send right,</text><text class="ts tc" x="160" y="102">receive left</text></svg>

| rank 1 | $s = 0$ | $s = 1$ | $s = 2$ | $s = 3$ |
|---|---|---|---|---|
| $q = (1 - s) \bmod 4$ | 1 | 0 | 3 | 2 |

→ за 4 шага rank 1 посчитал все 4 блока своей строки $C$.

| | что происходит |
|---|---|
| naive | все ranks сначала `Send` вправо, потом `Recv`; большое сообщение → каждый `Send` ждёт `Recv` → **deadlock** |
| fix 1 | `comm.Sendrecv(B, dest=right, source=left)` |
| fix 2 | `Isend` + `Irecv` + `Waitall` (double buffering, overlap) |

HW 6: Allreduce быстрее Reduce + Bcast — 1.2–2.4x на малых сообщениях, 2x при $10^6$ элементов и $P = 4$.

**Порядок рассказа:**
1. Рисую процессы с private memory и сообщения.
2. Point-to-point, blocking vs non-blocking.
3. Collectives → все rank обязаны вызвать.
4. When to use / not → особенно fault tolerance.
5. Matvec row-block vs column-block → Allgather vs Allreduce (HW 4/6).
6. HW 7 кольцо: формула $q$, deadlock и `Sendrecv`.

**Вероятные вопросы:**
- *Why is Allreduce faster than Reduce + Bcast?* — Fewer latency steps and bandwidth-optimal algorithms (reduce-scatter + allgather, ring) with no bottleneck at the root (HW 6).
- *MPI vs MapReduce/Spark?* — MPI gives performance and control but the user handles distribution and failures; MapReduce/Spark handle partitioning and fault recovery automatically (topics 39, 44).
- *What did non-blocking communication give in HW 7?* — Overlap of computation and communication: up to 20% faster at N = 4096, P = 32, but small gain because computation per step dominates.

</details>

<details>
<summary>Ответ</summary>

**EN (to say at the exam):** In the message-passing model, implemented by MPI, a program runs as separate processes, each with its own private memory, and they exchange data only by explicit messages; the output order of processes is nondeterministic without synchronization. Point-to-point communication uses blocking `send`/`recv` or non-blocking `isend`/`irecv`, which return a request, and the data is ready only after `wait`. Collective operations involve all processes of a communicator: `Barrier`, `Bcast`, `Scatter`, `Gather`, `Reduce`, `Allgather` and `Allreduce`, with `v` versions for unequal pieces; a collective must be called by every process, otherwise the program deadlocks. According to the slide, MPI should be used when we need portability and performance, have irregular data structures, build tools or libraries for others, or need to manage memory on a per-processor basis. It should not be used when a regular computation matches HPF or OpenMP, when a solution such as a library already exists, when fault tolerance is required, or for distributed computing, where CORBA or DCOM fit. The user explicitly manages data partitioning, distribution, synchronization, fault recovery and avoids race conditions and deadlocks, which is why frameworks like MapReduce appeared. In our homework we did matrix-vector multiplication with row-block, column-block and 2D distributions, and ring matrix multiplication where `Sendrecv` or non-blocking communication avoids the deadlock of naive send-then-receive.

**Ключевые пункты:**
- MPI: отдельные processes, **своя память**, обмен только сообщениями; порядок вывода недетерминирован.
- Point-to-point: `send`/`recv`, non-blocking `isend`/`irecv` + `wait`; mpi4py lowercase (pickle) vs Uppercase (buffers, быстрее).
- Collectives: `Barrier`, `Bcast`, `Scatter`, `Gather`, `Reduce`, `Allgather`, `Allreduce`, `Scatterv`/`Allgatherv`; вызывать на **всех** rank.
- **When to use MPI**: portability & performance, irregular data structures, libraries for others, memory per processor.
- **When not**: regular computation (HPF/OpenMP), library exists, **fault tolerance** required, distributed computing (CORBA, DCOM).
- Пользователь сам управляет partitioning, distribution, synchronization, fault recovery, race conditions, deadlocks (лекция MapReduce).
- HW 4/6: row-block → `Allgather`, column-block → `Allreduce`; Allreduce быстрее Reduce + Bcast. HW 7: ring, `Sendrecv` против deadlock, `Isend`/`Irecv` + double buffering для overlap.

</details>
## 37. General Purpose GPU Programming

**Слайды:** [gpgpu-npu-guest.pdf, 3–43](slides/gpgpu-npu-guest.pdf#page=3), [lecture-slides.pdf, 159 (In-class #8)](slides/lecture-slides.pdf#page=159) · **Выжимка:** [08 · GPGPU, CPU vs GPU](parallel_exam.html#l08-h1), [08 · CUDA vs OpenCL](parallel_exam.html#l08-h6), [08 · NDRange, work-groups](parallel_exam.html#l08-h16), [08 · Memory model](parallel_exam.html#l08-h18) · **Карточки:** [08](parallel_exam.html#l08-cards) · **Домашка:** [HW 8](parallel_exam.html#hw8)

<details>
<summary>Доска</summary>

<div class="board">

<div class="board-head">GPGPU · OpenCL / CUDA · NDRange · Memory model</div>

<div class="board-kw"><b>Keywords:</b> GPGPU · host (CPU, serial) + kernel (GPU, data-parallel) · CUDA (NVIDIA, proprietary) vs OpenCL (Khronos, open) · NDRange → work-group → work-item · global / constant / local / private · barrier() · loop → kernel · NPU</div>

$$\text{global\_size} = \text{num\_groups} \cdot \text{local\_size} \qquad \text{global\_id} = \text{group\_id} \cdot \text{local\_size} + \text{local\_id}$$

<div class="board-sub">CPU vs GPU vs NPU</div>

| | CPU | GPU | NPU |
|---|---|---|---|
| cores | few, big, high clock | 1000s of small cores | AI accelerator |
| good at | serial, branching | data-parallel iterations | inference, INT8 / f16 |
| efficiency | ~0.3 TOPS/W | ~1.2 TOPS/W | ~8 TOPS/W |

<div class="board-sub">CUDA ↔ OpenCL</div>

| CUDA (NVIDIA only) | OpenCL (CPU / GPU / FPGA) |
|---|---|
| Grid | NDRange |
| Block | work-group |
| Thread | work-item |
| Shared memory | local memory |
| Registers | private memory |

<div class="board-sub">Memory model</div>

<svg class="bd" viewBox="0 0 600 232" width="600" role="img" aria-label="OpenCL memory model: host, global, local per work-group, private per work-item"><rect class="box" x="20" y="8" width="560" height="32" rx="4"/><text class="t tc" x="300" y="29">Host memory (CPU)</text><path class="arr" d="M 290 40 L 290 70"/><path class="arr" d="M 310 70 L 310 42"/><text class="ts" x="322" y="60">PCIe / shared RAM</text><rect class="box2" x="20" y="72" width="560" height="32" rx="4"/><text class="t tc" x="300" y="93">__global / __constant: all work-items</text><rect class="box3" x="20" y="116" width="270" height="108" rx="4"/><text class="tb" x="32" y="136">work-group 0</text><rect class="box" x="32" y="146" width="246" height="28" rx="4"/><text class="t tc" x="155" y="165">__local + barrier()</text><rect class="box" x="32" y="184" width="74" height="30" rx="4"/><text class="ts tc" x="69" y="203">__private</text><rect class="box" x="118" y="184" width="74" height="30" rx="4"/><text class="ts tc" x="155" y="203">__private</text><rect class="box" x="204" y="184" width="74" height="30" rx="4"/><text class="ts tc" x="241" y="203">__private</text><rect class="box3" x="310" y="116" width="270" height="108" rx="4"/><text class="tb" x="322" y="136">work-group 1</text><rect class="box" x="322" y="146" width="246" height="28" rx="4"/><text class="t tc" x="445" y="165">__local + barrier()</text><rect class="box" x="322" y="184" width="74" height="30" rx="4"/><text class="ts tc" x="359" y="203">__private</text><rect class="box" x="408" y="184" width="74" height="30" rx="4"/><text class="ts tc" x="445" y="203">__private</text><rect class="box" x="494" y="184" width="74" height="30" rx="4"/><text class="ts tc" x="531" y="203">__private</text></svg>

<div class="board-sub">Loop → kernel</div>

| serial loop | OpenCL kernel (one work-item per iteration) |
|---|---|
| `for (i = 0; i < n; i++) c[i] = a[i] * b[i];` | `i = get_global_id(0); c[i] = a[i] * b[i];` |

<div class="board-sub">Host program</div>

platform → device → context → command queue → buffers → write → build program → kernel → setArg → enqueueNDRange → read

</div>

**Пример на доске:** kernel `vector_add` (слайды 40–41) на N = 1024 элементах, `local_size = 64` (числа — иллюстрация):

<svg class="bd" viewBox="0 0 600 160" width="600" role="img" aria-label="NDRange of 1024 work-items split into 16 work-groups, work-item 5 of group 3 has global id 197"><text class="ts" x="20" y="14">NDRange: 1024 work-items = 16 work-groups × 64</text><rect class="box" x="20" y="22" width="34" height="28" rx="3"/><text class="ts tc" x="37" y="41">0</text><rect class="box" x="56" y="22" width="34" height="28" rx="3"/><text class="ts tc" x="73" y="41">1</text><rect class="box" x="92" y="22" width="34" height="28" rx="3"/><text class="ts tc" x="109" y="41">2</text><rect class="box2" x="128" y="22" width="34" height="28" rx="3"/><text class="tb tc" x="145" y="41">3</text><rect class="box" x="164" y="22" width="34" height="28" rx="3"/><text class="ts tc" x="181" y="41">4</text><rect class="box" x="200" y="22" width="34" height="28" rx="3"/><text class="ts tc" x="217" y="41">5</text><rect class="box" x="236" y="22" width="34" height="28" rx="3"/><text class="ts tc" x="253" y="41">6</text><rect class="box" x="272" y="22" width="34" height="28" rx="3"/><text class="ts tc" x="289" y="41">7</text><rect class="box" x="308" y="22" width="34" height="28" rx="3"/><text class="ts tc" x="325" y="41">8</text><rect class="box" x="344" y="22" width="34" height="28" rx="3"/><text class="ts tc" x="361" y="41">9</text><rect class="box" x="380" y="22" width="34" height="28" rx="3"/><text class="ts tc" x="397" y="41">10</text><rect class="box" x="416" y="22" width="34" height="28" rx="3"/><text class="ts tc" x="433" y="41">11</text><rect class="box" x="452" y="22" width="34" height="28" rx="3"/><text class="ts tc" x="469" y="41">12</text><rect class="box" x="488" y="22" width="34" height="28" rx="3"/><text class="ts tc" x="505" y="41">13</text><rect class="box" x="524" y="22" width="34" height="28" rx="3"/><text class="ts tc" x="541" y="41">14</text><rect class="box" x="560" y="22" width="34" height="28" rx="3"/><text class="ts tc" x="577" y="41">15</text><path class="dash" d="M 128 50 L 140 96"/><path class="dash" d="M 162 50 L 556 96"/><text class="tb" x="20" y="115">work-group 3</text><rect class="box3" x="140" y="96" width="40" height="28" rx="3"/><text class="ts tc" x="160" y="115">0</text><rect class="box3" x="182" y="96" width="40" height="28" rx="3"/><text class="ts tc" x="202" y="115">1</text><rect class="box3" x="224" y="96" width="40" height="28" rx="3"/><text class="ts tc" x="244" y="115">2</text><rect class="box3" x="266" y="96" width="40" height="28" rx="3"/><text class="ts tc" x="286" y="115">3</text><rect class="box3" x="308" y="96" width="40" height="28" rx="3"/><text class="ts tc" x="328" y="115">4</text><rect class="box2" x="350" y="96" width="40" height="28" rx="3"/><text class="tb tc" x="370" y="115">5</text><rect class="box3" x="392" y="96" width="40" height="28" rx="3"/><text class="ts tc" x="412" y="115">6</text><rect class="box3" x="434" y="96" width="40" height="28" rx="3"/><text class="ts tc" x="454" y="115">7</text><text class="t tc" x="495" y="115">…</text><rect class="box3" x="516" y="96" width="40" height="28" rx="3"/><text class="ts tc" x="536" y="115">63</text><text class="tr" x="20" y="150">global_id = 3 · 64 + 5 = 197  →  C[197] = A[197] + B[197]</text></svg>

- `num_groups` $= 1024 / 64 = 16$ work-groups; work-item с `group_id = 3`, `local_id = 5` → `global_id` $= 3 \cdot 64 + 5 = 197$.

HW 8, tiled matmul, TS = 16, N = 2048:

| | value |
|---|---|
| reads of each element from global | $N / 16 = 128$ instead of $2048$ |
| data, $O(N^2)$ | $3 \cdot 2048^2 \cdot 4\ \text{B} \approx 50$ MB |
| work, $O(N^3)$ | $2 \cdot 2048^3 \approx 17.2$ GFLOP |
| result | OpenCL kernel 20.6x vs sequential; ~67–69 GFLOP/s (HW 8) |

**Порядок рассказа:**
1. Пишу «GPGPU = host + kernel», рисую CPU (few cores) vs GPU (many cores) → говорю, зачем GPU для non-graphics задач.
2. Пишу CUDA vs OpenCL в одну строку → vendor lock-in vs portability.
3. Рисую NDRange → work-group → work-item и две формулы → объясняю индексацию на примере global_id = 197.
4. Рисую memory model столбиком → global/local/private и что barrier работает только внутри work-group.
5. Пишу цепочку host-шагов и «loop → kernel» → каждая итерация цикла становится work-item.
6. В конце HW 8 (tiling в `__local`, transfers O(N²) vs compute O(N³)) и строка про NPU.

**Вероятные вопросы:**
- *Why can't work-items from different work-groups synchronize inside a kernel?* — `barrier()` only covers one work-group; global sync needs ending the kernel and launching a new one (**[доп.]**), like a BSP superstep boundary (topic 46).
- *When does offloading to the GPU not pay off?* — When the work per byte transferred is small: transfers are O(N²) for matmul while compute is O(N³), so small N loses (HW 8: N = 512 OpenCL total 6.9x vs kernel 9.8x); this is the communication-to-computation ratio from the design topics.
- *How does this relate to shaders (topic 38)?* — A fragment shader is the same data-parallel model: one program per pixel, `gl_FragCoord` plays the role of `get_global_id`; GPGPU started by disguising computations as rendering.

</details>

<details>
<summary>Ответ</summary>

**EN (to say at the exam):** A general-purpose GPU (GPGPU) is a GPU that performs non-specialized calculations that are typically conducted by the CPU, such as physics calculations, encryption, scientific computations or image processing. CPUs consist of a few cores optimized for serial processing with a higher clock speed, while GPUs consist of thousands of smaller, more efficient cores, so the GPU is better in large-scale parallel computing iterations. A program therefore has two parts: the serial host code runs on the CPU and the parallel kernel code runs on the GPU. CUDA is NVIDIA's proprietary platform that runs only on NVIDIA hardware; OpenCL is an open standard of the Khronos Group for heterogeneous computing on CPUs, GPUs, DSPs and FPGAs from many vendors. In OpenCL the NDRange specifies the number of work-items, work-items are divided into work-groups, and work-groups into wavefronts. The memory model has global and constant memory for all work-items, local memory shared within a work-group and private memory of one work-item; a barrier synchronizes only the work-items of one work-group. The host program creates a context, command queue, buffers, builds the program, sets kernel arguments, enqueues the NDRange kernel and reads the result back. A traditional loop becomes a data-parallel kernel: each iteration is executed by its own work-item using get_global_id. Modern alternatives include oneAPI, SYCL, HIP, Numba and Triton, and NPUs are specialised processors for AI inference with much higher TOPS per watt.

**Ключевые пункты:**
- GPGPU = GPU для non-specialized вычислений; host code (CPU, serial) + kernel code (GPU, parallel).
- CPU: few cores, высокий clock, small-scale iterative; GPU: thousands of cores, large-scale parallel iterations.
- CUDA — NVIDIA, proprietary, больше библиотек и community; OpenCL — Khronos, open standard, CPUs/GPUs/DSPs/FPGAs; kernel: no recursion, no function pointers, no dynamic allocation.
- Терминология: Grid → NDRange, Block → work-group, Thread → work-item, Shared memory → local memory, Registers → private memory.
- `global_size = num_groups * local_size`, `global_id = group_id * local_size + local_id`.
- Memory: global/constant (все) → local (`__local`, одна work-group) → private (`__private`, один work-item); host memory отдельно.
- Synchronization: внутри work-group — `barrier(CLK_LOCAL_MEM_FENCE)`; между command queues в context; глобальная — через отдельные kernel launches **[доп.]**.
- Host steps: platform → device → context → command queue → buffers → write → program build → kernel → `clSetKernelArg` → `clEnqueueNDRangeKernel` → read → release.
- Modern models: oneAPI (Intel), SYCL (Khronos, single-source), HIP (AMD, AMD+NVIDIA), Numba (JIT Python), Triton (OpenAI); PyTorch — high-level, автоматический GPU control.
- NPU — specialist для AI inference (OpenVINO), 2–10 W, ~8 TOPS/W против ~1.2 у iGPU и ~0.3 у CPU.
- HW 8: tiled matmul в `__local` (16×16) — 19–22x к sequential; OpenVINO NPU f16 ≈ GPU f16.
- **In-class #8 (slide 159):** A — какие приложения выигрывают от GPGPU и какие от NPU, требования к задаче, пример с метриками; B — альтернативы OpenCL/CUDA и отличия.
- Ответ A: GPU — data-parallel задачи с большим числом независимых однотипных операций (physics, graphics, custom math kernels, matmul), нужны массовый параллелизм, мало ветвлений и обмена, вычисления должны окупать transfers host↔device (у transfers O(N²), у matmul O(N³)); NPU — AI inference (image recognition, voice), низкая точность (INT8/f16), continuous local AI при малом энергопотреблении. Пример — HW 8: OpenCL tiled matmul 67–69 GFLOP/s, OpenVINO NPU f16 1041 GFLOP/s (N = 2048).
- Ответ B: oneAPI/DPC++ (единая модель для CPU, GPU, FPGA), SYCL (portable single-source C++, вместо отдельного kernel-файла и host API), HIP (CUDA-подобный C++, работает на AMD и NVIDIA), Numba и Triton (kernels на Python, Triton — для deep learning); CUDA по-прежнему лидирует по производительности на NVIDIA.

</details>

## 38. The Shady Side of Parallel Computing (An Introduction to Shaders)

**Слайды:** [parcomp-slides-shaders.pdf, 4–11](slides/parcomp-slides-shaders.pdf#page=4) · **Выжимка:** [05 · A Word on GPUs](parallel_exam.html#l05-h2), [05 · Что такое shader](parallel_exam.html#l05-h10), [05 · Почему это параллельное программирование](parallel_exam.html#l05-h11), [05 · Связь с параллельными вычислениями](parallel_exam.html#l05-h14) · **Карточки:** [05](parallel_exam.html#l05-cards) · **Домашка:** [HW 5](parallel_exam.html#hw5)

<details>
<summary>Доска</summary>

<div class="board">

<div class="board-head">Shaders · Graphics pipeline · Data parallelism</div>

<div class="board-kw"><b>Keywords:</b> shader = small GPU program · vertex shader (per vertex) · fragment shader (per pixel) · SIMD / data parallelism · gl_FragCoord · uniforms (u_time, u_resolution, u_mouse) · gl_FragColor · no shared state · step()</div>

$$\text{fragment shader:}\quad f(\text{gl\_FragCoord},\ \text{uniforms}) \to \text{gl\_FragColor}$$

<div class="board-sub">Graphics pipeline</div>

<svg class="bd" viewBox="0 0 680 84" width="680" role="img" aria-label="Graphics pipeline: vertices, vertex shader, rasterize, fragment shader, pixels"><rect class="box" x="10" y="20" width="90" height="36" rx="4"/><text class="t tc" x="55" y="43">vertices</text><rect class="box2" x="130" y="20" width="130" height="36" rx="4"/><text class="t tc" x="195" y="43">vertex shader</text><rect class="box" x="290" y="20" width="100" height="36" rx="4"/><text class="t tc" x="340" y="43">rasterize</text><rect class="box2" x="420" y="20" width="140" height="36" rx="4"/><text class="t tc" x="490" y="43">fragment shader</text><rect class="box3" x="590" y="20" width="80" height="36" rx="4"/><text class="t tc" x="630" y="43">pixels</text><path class="arr" d="M 100 38 L 128 38"/><path class="arr" d="M 260 38 L 288 38"/><path class="arr" d="M 390 38 L 418 38"/><path class="arr" d="M 560 38 L 588 38"/><text class="ts tc" x="195" y="74">once per vertex</text><text class="ts tc" x="490" y="74">once per pixel</text></svg>

| CPU | GPU |
|---|---|
| paints point by point (serial) | all pixels at once (SIMD) |

<div class="board-sub">Shader ↔ GPGPU (topic 37)</div>

| shader | OpenCL |
|---|---|
| pixel | work-item |
| gl_FragCoord | get_global_id |
| uniform | kernel argument |
| output image | output buffer |
| shader | kernel over a 2D grid |

<div class="board-sub">Good for / issues</div>

| good for | issues |
|---|---|
| embarrassingly parallel | branch divergence |
| data-parallel | dependencies between elements |
| stencils | CPU ↔ GPU transfer |
| | debugging only through colour, float precision |

Lab: Mondrian with `step()`; port Shadertoy → Godot.

</div>

**Пример на доске:** прямоугольник из `step` (Book of Shaders гл. 7, лаба Mondrian; координаты — иллюстрация). $\text{step}(e, x) = 0$ при $x < e$, иначе $1$:

$$c = \text{step}(0.2, x) \cdot \text{step}(0.3, y) \cdot \text{step}(x, 0.6) \cdot \text{step}(y, 0.8)$$

<svg class="bd" viewBox="0 0 640 236" width="640" role="img" aria-label="Rectangle 0.2 to 0.6 by 0.3 to 0.8 built from step, one pixel inside and one outside"><rect class="box" x="40" y="10" width="200" height="200"/><rect class="box2" x="80" y="50" width="80" height="100"/><text class="ts tc" x="120" y="70">c = 1</text><circle class="box3" cx="120" cy="110" r="6"/><circle class="hl" cx="180" cy="110" r="6"/><text class="ts tc" x="40" y="226">0</text><text class="ts tc" x="80" y="226">0.2</text><text class="ts tc" x="160" y="226">0.6</text><text class="ts tc" x="240" y="226">1</text><text class="ts" x="24" y="14">1</text><text class="ts" x="8" y="54">0.8</text><text class="ts" x="8" y="154">0.3</text><text class="ts" x="270" y="60">GLSL: origin bottom-left, x, y in [0, 1]</text><circle class="box3" cx="276" cy="96" r="6"/><text class="t" x="290" y="101">(0.4, 0.5): 1·1·1·1 = 1 → inside</text><circle class="hl" cx="276" cy="136" r="6"/><text class="t" x="290" y="141">(0.7, 0.5): step(0.7, 0.6) = 0 → outside</text></svg>

- Canvas $800 \times 600$ → $480\,000$ запусков shader за кадр, $\times 60$ fps $= 28.8$ M/s.
- HW 5 Gray-Scott $512^2$, 100 шагов: 1 worker 781 ms, GPU 96 ms → **8.1x**.

**Порядок рассказа:**
1. Пишу определение shader и рисую pipeline vertex → fragment → говорю, где выполняется код.
2. Рисую CPU «по точке» vs GPU «все сразу» (смысл видео) → это SIMD/data parallelism.
3. Пишу сигнатуру fragment shader → пиксель знает только свою координату и uniforms.
4. Пишу пример со `step` и считаю два пикселя → вся картинка = одна функция от координаты.
5. Пишу таблицу соответствий pixel ↔ work-item → мост к GPGPU/OpenCL (тема 37).
6. Список good/issues и HW 5 (ping-pong textures, 8.1x).

**Вероятные вопросы:**
- *Why is branching expensive in a shader?* — Neighbouring pixels execute in lockstep on SIMD lanes; if they take different branches both paths are executed with lanes masked (**[доп.]**), so divergence wastes throughput.
- *How do you implement an iterative simulation like Gray-Scott if a pixel cannot see neighbours' new values?* — Keep the state in a texture and ping-pong two textures: read the old one, write the new one, swap each step (HW 5); this is the same double buffering as halo-exchange stencils in domain decomposition (topic on domain decomposition).
- *What problems are bad for a GPU?* — Problems with dependencies between elements, little arithmetic per transferred byte, or heavy branching; the CPU–GPU transfer cost is the GPU analogue of communication overhead in Amdahl/efficiency analysis.

</details>

<details>
<summary>Ответ</summary>

**EN (to say at the exam):** The guest lecture was interactive: a video on GPUs, live coding with The Book of Shaders and the Godot 4 engine, and lab tasks. The point of the video is that a CPU paints a picture point by point, sequentially, while a GPU executes the same simple operation on a huge number of elements at once. A shader is a small program that runs on the GPU as a stage of the graphics pipeline; a vertex shader runs once per vertex, a fragment shader runs once per pixel and computes its colour. The same shader code runs simultaneously for every pixel, so this is a SIMD, data-parallel model, essentially a kernel over a 2D grid of pixels. Each pixel instance only knows its own coordinate, gl_FragCoord, and shared uniform values such as time, resolution and mouse position, and it cannot see what its neighbours computed. Therefore GPUs suit data-parallel, embarrassingly parallel problems; the issues are branch divergence, dependencies between elements, CPU–GPU data transfer and debugging only through colour. The lab task was to draw a Piet Mondrian composition with rectangles built from step functions (Book of Shaders chapter 7) and to port a Shadertoy shader into Godot. This is where GPGPU came from: computations were first disguised as texture rendering, and later CUDA and OpenCL appeared.

**Ключевые пункты:**
- На слайдах мало фактов: видео, обсуждение, live coding (thebookofshaders.com, Godot 4), Lab Tasks; объяснения в выжимке — **[доп.]**.
- Discussion: *What type of parallel problems can be solved on a GPU, and what might be the issues?*
- Shader — программа на GPU в graphics pipeline: vertex shader (позиция вершины), fragment/pixel shader (цвет пикселя), compute shader **[доп.]**.
- Модель: один код для всех пикселей параллельно — SIMD / data parallelism, «kernel над 2D-сеткой» **[доп.]**.
- GLSL: `uniform` (u_time, u_resolution, u_mouse — одинаковы для всех), `gl_FragCoord` (свой у каждого пикселя ≈ `get_global_id`), `gl_FragColor` (результат) **[доп.]**.
- Shaping functions: `step`, `smoothstep`, `mix`, `fract`; прямоугольник = произведение `step` по 4 границам.
- «Why people hate it»: нет общего состояния, всё — функция от координаты, отладка цветом, дорогие ветвления, float precision **[доп.]**.
- Lab: Mondrian (Chapter 7), port Shadertoy → Godot (`fragment()`, `UV`, `TIME`, `COLOR`).
- Соответствие: pixel ↔ work-item, uniform ↔ kernel argument, output image ↔ output buffer.
- HW 5: Gray-Scott на GPU — состояние в float texture, ping-pong двух textures; GPU 8.1x к 1 Web Worker (512², 100 шагов).

</details>

## 39. Distributed computing model: MapReduce.

**Слайды:** [mapreduce2026.pdf, 15–34, 40–48](slides/mapreduce2026.pdf#page=15) · **Выжимка:** [11 · MapReduce model](parallel_exam.html#l11-h7), [11 · Mapper и Reducer](parallel_exam.html#l11-h11), [11 · MapReduce runtime](parallel_exam.html#l11-h13), [11 · Hadoop processing model](parallel_exam.html#l11-h16) · **Карточки:** [11](parallel_exam.html#l11-cards) · **Домашка:** [HW 11](parallel_exam.html#hw11)

<details>
<summary>Доска</summary>

<div class="board">

<div class="board-head">MapReduce · Map → Shuffle &amp; sort → Reduce</div>

<div class="board-kw"><b>Keywords:</b> Google 2004 · Hadoop 2008 · functional programming + distributed · map / fold · mapper · reducer · shuffle &amp; sort · barrier · move code to data · fault recovery · speculative execution</div>

$$\text{map } f: (a \to b) \to [a] \to [b] \qquad \text{fold: aggregate a list}$$

$$\text{mapper}: (k, v) \to (k', v')^{*} \qquad \text{reducer}: (k', [v']) \to (k'', v'')^{*}$$

<div class="board-sub">Data flow</div>

<svg class="bd" viewBox="0 0 680 200" width="680" role="img" aria-label="MapReduce data flow: HDFS splits, map tasks, shuffle and sort with barrier, reduce tasks, output files"><text class="ts tc" x="50" y="14">HDFS splits</text><text class="ts tc" x="170" y="14">map tasks</text><text class="ts tc" x="510" y="14">reduce tasks</text><text class="ts tc" x="627" y="14">output</text><rect class="box" x="10" y="24" width="80" height="34" rx="4"/><text class="t tc" x="50" y="46">split 1</text><rect class="box" x="10" y="74" width="80" height="34" rx="4"/><text class="t tc" x="50" y="96">split 2</text><rect class="box" x="10" y="124" width="80" height="34" rx="4"/><text class="t tc" x="50" y="146">split 3</text><rect class="box3" x="130" y="24" width="80" height="34" rx="4"/><text class="t tc" x="170" y="46">map</text><rect class="box3" x="130" y="74" width="80" height="34" rx="4"/><text class="t tc" x="170" y="96">map</text><rect class="box3" x="130" y="124" width="80" height="34" rx="4"/><text class="t tc" x="170" y="146">map</text><path class="arr" d="M 90 41 L 128 41"/><path class="arr" d="M 90 91 L 128 91"/><path class="arr" d="M 90 141 L 128 141"/><rect class="box2" x="260" y="20" width="160" height="156" rx="4"/><text class="tb tc" x="340" y="64">shuffle &amp; sort</text><text class="ts tc" x="340" y="88">group by key</text><text class="ts tc" x="340" y="106">partition, copy, merge</text><text class="tr tc" x="340" y="150">BARRIER</text><path class="arr" d="M 210 41 L 258 41"/><path class="arr" d="M 210 91 L 258 91"/><path class="arr" d="M 210 141 L 258 141"/><rect class="box3" x="465" y="44" width="90" height="34" rx="4"/><text class="t tc" x="510" y="66">reduce</text><rect class="box3" x="465" y="104" width="90" height="34" rx="4"/><text class="t tc" x="510" y="126">reduce</text><path class="arr" d="M 420 61 L 463 61"/><path class="arr" d="M 420 121 L 463 121"/><rect class="box" x="585" y="44" width="85" height="34" rx="4"/><text class="t tc" x="627" y="66">part-r-0</text><rect class="box" x="585" y="104" width="85" height="34" rx="4"/><text class="t tc" x="627" y="126">part-r-1</text><path class="arr" d="M 555 61 L 583 61"/><path class="arr" d="M 555 121 L 583 121"/><text class="ts tc" x="170" y="192">local disk</text><text class="ts tc" x="440" y="192">remote read</text></svg>

<div class="board-sub">Runtime vs MPI</div>

| MapReduce runtime does | MPI: the user does |
|---|---|
| data distribution (move code to data) | partitioning, distribution |
| scheduling, synchronization | synchronization, avoiding deadlocks |
| fault recovery (restart task), speculative execution | fault recovery (checkpoint / restart) |

Weak point: iterative jobs → disk between jobs (→ Spark).

</div>

**Пример на доске:** WordCount, 4 splits (mapreduce2026, с. 30):

| split | "a b a" | "c b c" | "b c" | "a a c" |
|---|---|---|---|---|
| map | (a,1) (b,1) (a,1) | (c,1) (b,1) (c,1) | (b,1) (c,1) | (a,1) (a,1) (c,1) |

Итого **11 пар** после map.

| key | shuffle | reduce |
|---|---|---|
| a | (a, [1,1,1,1]) | (a, 4) |
| b | (b, [1,1,1]) | (b, 3) |
| c | (c, [1,1,1,1]) | (c, 4) |

**Порядок рассказа:**
1. Пишу заголовок и две сигнатуры mapper/reducer → говорю «пользователь пишет только две функции».
2. Пишу map/fold → откуда implicit parallelism (независимый map, ассоциативный fold).
3. Рисую dataflow splits → map → shuffle → reduce → объясняю barrier и local disk.
4. Пишу пример WordCount и прогоняю его по фазам.
5. Пишу список «runtime does» и сравнение с MPI.
6. Заканчиваю ограничением: iterative задачи → Spark (тема 43).

**Вероятные вопросы:**
- *Why is MapReduce slow for iterative algorithms?* — Every iteration is a separate job that reads input from HDFS and writes output back to disk, with a full shuffle; Spark keeps RDDs in memory (topic 43) and BSP keeps state in memory (topic 46).
- *How does MapReduce achieve fault tolerance compared to MPI?* — Input is replicated in HDFS (topic 42) and tasks are deterministic and independent, so a failed task is simply re-executed; in MPI the user must checkpoint and restart the whole application.
- *What is the MPI equivalent of shuffle?* — An all-to-all exchange: the map key works like the destination partition/process ID (topic 40).

</details>

<details>
<summary>Ответ</summary>

**EN (to say at the exam):** MapReduce was published by Google in 2004, and Hadoop MapReduce is its open-source version; it is designed for processing very large-scale data on clusters and is horizontally scalable. With MPI, users have to explicitly manage data partitioning, distribution, synchronization, fault recovery and avoid deadlocks; in MapReduce users write only two functions, Map and Reduce, and the framework handles everything else. The model is inspired by functional programming: map applies a function to every element and fold aggregates a list; operations inside map are independent, and if the function is associative, fold can also be computed on partitions independently — this is the implicit parallelism MapReduce exploits. Input is a list of key-value pairs; the mapper is applied to every pair and outputs zero or more pairs, then all pairs are grouped by key in the shuffle and sort phase, and the reducer receives a unique key with the list of its values and usually applies an aggregation. In WordCount the mapper emits (word, 1) and the reducer sums the counts. The runtime handles data distribution and moves processes to the data, scheduling, synchronization, fault recovery by restarting tasks, and speculative execution of slow workers. Map output is written to local disk, reducers read it remotely, and there is a barrier between the map and reduce phases. MapReduce scales to petabytes, but it is not suitable for iterative CPU-intensive applications, because data must be stored on disk between jobs.

**Ключевые пункты:**
- Google 2004, Hadoop 2008; «functional programming meets distributed processing»; horizontally scalable.
- MPI vs MapReduce: в MPI всё явно (partitioning, synchronization, fault recovery), в MapReduce — только Map и Reduce.
- `map f: (a->b) -> [a] -> [b]`, `fold f x: (a->b->a) -> a -> [b] -> a`; при ассоциативной f: `fold f x [1,2,3,4] = f(fold f x [1,2], fold f x [3,4])`.
- `mapper (k, v) → (k', v')*`, `reducer (k', [v']) → (k'', v'')*`; mapper даёт 0 или более пар (в FP map — ровно одну).
- Data flow: splits → Map tasks → shuffle & sort (группировка по ключу) → Reduce tasks → output files.
- Runtime: data distribution (HDFS, move processes to data), scheduling, synchronization, fault recovery, speculative execution.
- Barrier между map и reduce (копирование можно начать раньше); данные упорядочены по ключу внутри reducer, по значениям — никогда.
- Аналогия с MPI: map key ≈ partition ID, shuffle ≈ all-to-all scatter/gather.
- Architecture: v1 — jobtracker + tasktracker; YARN — ResourceManager, NodeManager, ApplicationMaster, Container.
- Issues: нет кэша между jobs ⇒ плохо для iterative, graph, ML; низкоуровневый Java-код ⇒ Hive, Pig, Spark.

</details>

## 40. The role of the Partitioner function in MapReduce.

**Слайды:** [mapreduce2026.pdf, 34–36](slides/mapreduce2026.pdf#page=34) · **Выжимка:** [11 · Partitioner и Combiner](parallel_exam.html#l11-h14), [11 · Ещё две важные детали](parallel_exam.html#l11-h15), [11 · От MapReduce к MPI](parallel_exam.html#l11-h17) · **Карточки:** [11](parallel_exam.html#l11-cards) · **Домашка:** [HW 11](parallel_exam.html#hw11)

<details>
<summary>Доска</summary>

<div class="board">

<div class="board-head">Partitioner · which reducer gets key k</div>

<div class="board-kw"><b>Keywords:</b> Partition(key, R) · R = number of reducers · hash mod R · same key → same reducer · custom partitioner · range partitioner · ordering only inside a reducer · skew · MPI: key ≈ destination process</div>

$$\text{Partition}(k, R) = \text{hash}(k) \bmod R \;\in\; [0, R)$$

<svg class="bd" viewBox="0 0 680 184" width="680" role="img" aria-label="Map output goes through the partitioner to three reducers and three output files"><rect class="box3" x="10" y="70" width="100" height="40" rx="4"/><text class="t tc" x="60" y="95">map output</text><path class="arr" d="M 110 90 L 148 90"/><rect class="box2" x="150" y="58" width="150" height="64" rx="4"/><text class="tb tc" x="225" y="84">Partitioner</text><text class="ts tc" x="225" y="104">hash(k) mod 3</text><path class="arr" d="M 300 80 L 358 36"/><path class="arr" d="M 300 90 L 358 90"/><path class="arr" d="M 300 100 L 358 144"/><text class="ts" x="330" y="44">p0</text><text class="ts" x="326" y="84">p1</text><text class="ts" x="330" y="140">p2</text><rect class="box" x="360" y="14" width="110" height="40" rx="4"/><text class="t tc" x="415" y="39">reducer 0</text><rect class="box" x="360" y="70" width="110" height="40" rx="4"/><text class="t tc" x="415" y="95">reducer 1</text><rect class="box" x="360" y="126" width="110" height="40" rx="4"/><text class="t tc" x="415" y="151">reducer 2</text><path class="arr" d="M 470 34 L 518 34"/><path class="arr" d="M 470 90 L 518 90"/><path class="arr" d="M 470 146 L 518 146"/><rect class="box3" x="520" y="14" width="140" height="40" rx="4"/><text class="t tc" x="590" y="39">part-r-00000</text><rect class="box3" x="520" y="70" width="140" height="40" rx="4"/><text class="t tc" x="590" y="95">part-r-00001</text><rect class="box3" x="520" y="126" width="140" height="40" rx="4"/><text class="t tc" x="590" y="151">part-r-00002</text></svg>

<div class="board-sub">Kinds and properties</div>

| partitioner | effect |
|---|---|
| default: hash mod R | same key → always same reducer (correct grouping) |
| custom | force keys together (e.g. neighbouring matrix blocks) |
| range: a–m → r0, n–z → r1 | globally sorted output |
| any | sorted inside each reducer, NO order across reducers by default |
| bad hash / skewed keys | one overloaded reducer |

MPI analogy: key ≈ destination process ID, shuffle ≈ all-to-all.

</div>

**Пример на доске:** ключи WordCount со слайда (a ×4, b ×3, c ×4); игрушечный hash = ASCII-код буквы (**[доп.]**, иллюстрация):

| key | pairs | hash | mod 3 | mod 2 |
|---|---|---|---|---|
| a | 4 | 97 | 1 | 1 |
| b | 3 | 98 | 2 | 0 |
| c | 4 | 99 | 0 | 1 |

| R | r0 | r1 | r2 | load |
|---|---|---|---|---|
| 3 | c (4 pairs) | a (4) | b (3) | balanced |
| 2 | b (3 pairs) | a, c (8) | — | skew 8 vs 3 |

- HW 11: `mapreduce.job.reduces=3` → 3 файла `part-r-*`; исходный WordMedian читал только `part-r-00000` (баг).

**Порядок рассказа:**
1. Пишу определение `Partition(key, R)` и default hash mod R → говорю, почему одинаковый ключ обязан попасть в один reducer.
2. Рисую место partitioner в pipeline и R выходных файлов.
3. Считаю пример для R = 3 и R = 2 → показываю load balance vs skew.
4. Пишу custom/range partitioner → глобальная сортировка и группировка нужных ключей.
5. Говорю MPI-аналогию и баг из HW 11.

**Вероятные вопросы:**
- *What happens if one key is very frequent (data skew)?* — All its pairs go to one reducer, which becomes the straggler; the job waits for it (load imbalance, like in the mapping/load balancing topics); a combiner (topic 41) or key salting (**[доп.]**) helps.
- *How would you get one globally sorted output with several reducers?* — Use a range partitioner so reducer i gets a contiguous key range; then concatenating part-r-00000, 00001, … is globally sorted.
- *What is the Spark counterpart?* — Spark also hash-partitions the key space for ByKey operations and allows a custom partitioner to keep related keys (e.g. neighbouring matrix blocks) together (topic 43, slide 46 of spark2026).

</details>

<details>
<summary>Ответ</summary>

**EN (to say at the exam):** Users can change the behaviour of the MapReduce framework by overwriting certain components, such as the Partitioner and the Combiner. The Partitioner controls how the key space is distributed into different partitions, that is, how the intermediate keys are distributed between Reduce tasks. It takes a key and the number of partitions and returns the partition for that key. The default partitioner is a simple hash: Partition(key, 100) = hashFun(key) mod 100, so all pairs with the same key always end up in the same reducer, which is required for correct grouping. In the Hadoop pipeline it sits after the map function: map output goes through the partitioner, then shuffling exchanges intermediate pairs between nodes, then they are sorted and reduced. The partitioner function can be overwritten to force specific keys to be located in the same partition. Data is locally ordered by keys before reduce, but there is no enforced ordering across reducers unless a specially designed partitioner is used. In MPI terms, the map key works like a partition ID, defining which "process" receives the map output.

**Ключевые пункты:**
- `Partition(key, number of partitions) → partition for key`; одна partition = один Reduce task.
- Default: `hashFun(Key) mod R` — одинаковые ключи → один reducer.
- Место в pipeline: map → intermediate (k,v) → **Partitioner** → shuffling → sort → reduce.
- Custom partitioner: собрать нужные ключи в одной partition (напр. соседние блоки матрицы).
- Порядок: внутри reducer ключи отсортированы, между reducers порядка нет без специального partitioner (напр. range partitioner для глобальной сортировки **[доп.]**).
- Хороший partitioner балансирует нагрузку reducers; плохой hash/skew ключей — один перегруженный reducer **[доп.]**.
- MPI-аналогия: map key ≈ process ID / partition ID; shuffle ≈ all-to-all.
- HW 11: при `mapreduce.job.reduces=3` выход WordMedian — 3 файла `part-r-*`, исходный код читал только `part-r-00000` (баг).

</details>

## 41. The role of the Combiner function in MapReduce.

**Слайды:** [mapreduce2026.pdf, 37–39](slides/mapreduce2026.pdf#page=37) · **Выжимка:** [11 · Partitioner и Combiner](parallel_exam.html#l11-h14), [11 · Пример: WordCount](parallel_exam.html#l11-h12) · **Карточки:** [11](parallel_exam.html#l11-cards) · **Домашка:** [HW 11](parallel_exam.html#hw11)

<details>
<summary>Доска</summary>

<div class="board">

<div class="board-head">Combiner · mini-reducer on the mapper side</div>

<div class="board-kw"><b>Keywords:</b> combiner · mini-reducer · in memory · mapper side · smaller shuffle · called 0, 1 or many times · associative + commutative · output type = reducer input type · (sum, count) · reduceByKey vs groupByKey</div>

$$\text{combine}: (k', [v']) \to (k'', v'')^{*}$$

<svg class="bd" viewBox="0 0 680 76" width="680" role="img" aria-label="Pipeline: map, combine, partition, shuffle, sort, reduce; combine runs locally before the network"><rect class="box3" x="10" y="10" width="90" height="36" rx="4"/><text class="t tc" x="55" y="33">map</text><rect class="box2" x="122" y="10" width="90" height="36" rx="4"/><text class="t tc" x="167" y="33">combine</text><rect class="box" x="234" y="10" width="90" height="36" rx="4"/><text class="t tc" x="279" y="33">partition</text><rect class="hl" x="346" y="10" width="90" height="36" rx="4"/><text class="t tc" x="391" y="33">shuffle</text><rect class="box" x="458" y="10" width="90" height="36" rx="4"/><text class="t tc" x="503" y="33">sort</text><rect class="box3" x="570" y="10" width="90" height="36" rx="4"/><text class="t tc" x="615" y="33">reduce</text><path class="arr" d="M 100 28 L 120 28"/><path class="arr" d="M 212 28 L 232 28"/><path class="arr" d="M 324 28 L 344 28"/><path class="arr" d="M 436 28 L 456 28"/><path class="arr" d="M 548 28 L 568 28"/><text class="ts tc" x="111" y="66">mapper node, in memory</text><text class="tr tc" x="391" y="66">network: fewer pairs</text><text class="ts tc" x="559" y="66">reducer node</text></svg>

<div class="board-sub">When can it be used</div>

| OK as combiner | NOT as combiner |
|---|---|
| sum, count, max, min | average, median |
| | → pass (sum, count) instead |

- "Reduce can often be used as combiner — but not always!"
- Helps only if keys repeat inside one map task.
- Spark: `reduceByKey` pre-aggregates, `groupByKey` does not.

</div>

**Пример на доске:** WordCount с combiner (mapreduce2026, с. 38–39) и HW 11:

| map task | map output | after combine |
|---|---|---|
| 1 | (a,1) (b,1) (a,1) | (a,2) (b,1) |
| 2 | (c,1) (b,1) (c,1) | (c,2) (b,1) |
| 3 | (b,1) (c,1) | (b,1) (c,1) |
| 4 | (a,1) (a,1) (c,1) | (a,2) (c,1) |
| pairs | 11 | **8** cross the network |

- Shuffle: (a, [2,2]), (b, [1,1,1]), (c, [2,1,1]) → (a,4) (b,3) (c,4) — результат тот же.
- Ловушка среднего (HW 11): $\text{avg}(1,2) = 1.5$, $\text{avg}(3) = 3$ → $\frac{1.5 + 3}{2} = 2.25$, а верно $\text{avg}(1,2,3) = 2$.
- Правильно — передавать (sum, count): $(3,2) + (3,1) = (6,3) \to 6/3 = 2$.
- HW 11 books: 337 321 → 60 321 records (5.6x), 3.25 MB → 0.87 MB.

**Порядок рассказа:**
1. Пишу проблему: «пара на каждое слово → огромный shuffle».
2. Пишу определение combiner и рисую его место до сети.
3. Прогоняю пример 11 → 8 пар, результат тот же.
4. Пишу условия (0/1/many раз, ассоциативность) и контрпример со средним 2.25 vs 2.
5. Привожу числа HW 11 и связь со Spark `reduceByKey`.

**Вероятные вопросы:**
- *Why can't the reducer for "average" be used as a combiner?* — The average of partial averages is wrong when partitions have different sizes (2.25 vs 2); emit (sum, count) pairs, which are associative, and divide only in the final reducer.
- *When does a combiner give no benefit?* — When keys do not repeat within one map task, e.g. matrix-vector in HW 11 where each row gives one unique key (combine input = output).
- *How does this relate to MPI and Spark?* — It is the same idea as a local reduction before a collective (each process sums locally, then `MPI_Reduce`) and as `reduceByKey` vs `groupByKey` in Spark (topic 43): reduce communication by aggregating locally first.

</details>

<details>
<summary>Ответ</summary>

**EN (to say at the exam):** In many cases the Map stage produces too many key-value pairs: WordCount emits one pair for every word, and large datasets can produce trillions of pairs that all have to be shuffled over the network. The Combiner can be used as a mini-reducer stage that runs in memory after the map phase, on the mapper side: combine (k', [v']) → (k'', v'')*. It is an optimization used to reduce network traffic. Often the Reduce function can be used directly as a combiner, but not always. The combiner may be called zero, one or many times on partial data, so it must be associative and commutative and its output types must match the reducer input; sum, count and max work, but average does not, because an average of averages is not the overall average — one should pass (sum, count) pairs instead. In the WordCount example with a combiner, each mapper sends (a, 2) instead of two (a, 1) pairs, so only 8 pairs instead of 11 cross the network, and the final result (a, 4), (b, 3), (c, 4) is the same. In my homework the combiner reduced 337 thousand map output records to 60 thousand, and shuffle bytes from 3.25 MB to 0.87 MB.

**Ключевые пункты:**
- Проблема: слишком много пар после map (пара на каждое слово) → большой shuffle.
- Combiner = mini-reducer, in memory после map, на стороне mapper: `combine (k', [v']) → (k'', v'')*`.
- Цель — reduce network traffic; результат не меняется.
- Reduce часто годится как combiner — «but not always!».
- Условия **[доп.]**: вызывается 0/1/много раз ⇒ ассоциативность + коммутативность, типы выход = вход reducer; sum/count/max — да, average/median — нет (передавать (sum, count)).
- Пример слайдов: 11 пар → 8 пар после combiner, ответ (a,4) (b,3) (c,4).
- Помогает только при повторе ключей внутри одного map task (в MatrixVector из HW 11 — нет эффекта).
- HW 11: 337 321 → 60 321 records (5.6x); после нормализации слов 340 196 → 33 128 (10x).
- Spark-аналог: `reduceByKey` делает частичную агрегацию до shuffle, `groupByKey` — нет.

</details>

## 42. Distributed file systems (HDFS, GFS) and their role in distributed computing frameworks.

**Слайды:** [mapreduce2026.pdf, 8–14](slides/mapreduce2026.pdf#page=8) · **Выжимка:** [11 · Move workers to the data](parallel_exam.html#l11-h3), [11 · DFS design decisions](parallel_exam.html#l11-h4), [11 · HDFS architecture](parallel_exam.html#l11-h5), [11 · Hadoop MapReduce v1 architecture](parallel_exam.html#l11-h18) · **Карточки:** [11](parallel_exam.html#l11-cards) · **Домашка:** [HW 11](parallel_exam.html#hw11)

<details>
<summary>Доска</summary>

<div class="board">

<div class="board-head">Distributed file systems · GFS / HDFS</div>

<div class="board-kw"><b>Keywords:</b> GFS (Google MR) · HDFS (Hadoop) · "move workers to the data" · 64 MB chunks · replication ×3 · single master (NameNode) · DataNodes · write-once / append · throughput &gt; latency · data locality · fault tolerance</div>

<div class="board-sub">Problem → design</div>

| peta-scale problem | design decision |
|---|---|
| network bandwidth limited | don't move data to workers, move workers to the data |
| not enough RAM | data on local disks of the nodes |
| disk latency slow, throughput OK | large streaming reads, 64 MB chunks |
| nodes fail | replication ×3+ |
| metadata | single master; no caching; write-once / append |

<div class="board-sub">HDFS architecture and read</div>

<svg class="bd" viewBox="0 0 680 236" width="680" role="img" aria-label="HDFS read: client asks the NameNode for block locations, then reads data directly from a DataNode"><rect class="box" x="20" y="95" width="100" height="40" rx="4"/><text class="t tc" x="70" y="120">client</text><rect class="box2" x="300" y="10" width="260" height="56" rx="4"/><text class="tb tc" x="430" y="32">NameNode</text><text class="ts tc" x="430" y="52">namespace · file → blocks · replicas</text><path class="arr" d="M 70 95 L 70 28 L 298 28"/><text class="ts" x="84" y="22">1. (file, block id)</text><path class="arr" d="M 300 50 L 100 50 L 100 93"/><text class="ts" x="112" y="68">2. (block id, location)</text><path class="dash" d="M 430 66 L 255 160"/><path class="dash" d="M 430 66 L 420 160"/><path class="dash" d="M 430 66 L 585 160"/><rect class="box3" x="180" y="160" width="150" height="50" rx="4"/><text class="tb tc" x="255" y="182">DataNode 1</text><text class="ts tc" x="255" y="200">blocks in Linux FS</text><rect class="box3" x="345" y="160" width="150" height="50" rx="4"/><text class="tb tc" x="420" y="182">DataNode 2</text><text class="ts tc" x="420" y="200">blocks in Linux FS</text><rect class="box3" x="510" y="160" width="150" height="50" rx="4"/><text class="tb tc" x="585" y="182">DataNode 3</text><text class="ts tc" x="585" y="200">blocks in Linux FS</text><path class="arr" d="M 70 135 L 70 185 L 178 185"/><text class="ts" x="14" y="228">3. (block id, byte range) → block data</text><text class="tr" x="420" y="228">no data through the NameNode</text></svg>

<div class="board-sub">Role in MapReduce / Spark</div>

| role | how |
|---|---|
| data distribution | input already split into blocks on nodes |
| data locality | map task runs where its block is |
| fault tolerance | replicas → just re-run the task |

</div>

**Пример на доске:** файл 1 GB в HDFS на 4 datanodes (числа — иллюстрация; chunk 64 MB и replication 3 — со слайда 11 mapreduce2026):

- $1024 / 64 = 16$ blocks; $\times 3 = 48$ block copies $= 3$ GB on disk; 4 datanodes → ~12 copies each.
- 200 MB file → $64 + 64 + 64 + 8$ = 4 blocks.

| block | replicas |
|---|---|
| b0 | DN1, DN2, DN4 |
| b1 | DN2, DN3, DN1 |
| … | … |

- MapReduce: 16 splits → 16 map tasks; task for b0 runs on DN1 / DN2 / DN4.
- DN2 dies → its blocks still have 2 copies; namenode re-replicates, its map tasks are re-run on another replica holder.

**Порядок рассказа:**
1. Рисую классику compute nodes + NAS/SAN → говорю, что не так (сеть узкое место).
2. Пишу «move workers to the data» и design decisions.
3. Рисую архитектуру namenode/datanodes и протокол чтения → данные идут мимо namenode.
4. Считаю пример: 16 блоков, 48 реплик, падение узла.
5. Заканчиваю ролью DFS в MapReduce и Spark (locality, fault tolerance).

**Вероятные вопросы:**
- *Why such large blocks (64 MB)?* — Large streaming reads and less metadata for the single master; seek time is amortized over a long sequential read, and one block maps naturally to one map task.
- *Is the namenode a bottleneck or single point of failure?* — It handles only metadata, so it is not a data bottleneck, but a single namenode is a potential single point of failure (**[доп.]**: later HDFS versions add standby namenodes).
- *How is fault recovery in Spark different?* — In Spark only the initial input is replicated in HDFS; intermediate RDDs in memory are rebuilt by lineage or restored from checkpoints (topic 44).

</details>

<details>
<summary>Ответ</summary>

**EN (to say at the exam):** With peta-scale data, the classical design of compute nodes plus separate network storage (NAS or SAN) fails: network bandwidth is limited, there is not enough RAM to hold all data, and disk access is slow but disk throughput is reasonable. The solution is: don't move data to workers, move workers to the data — store data on the local disks of cluster nodes and start the workers on the nodes where the data is stored. A distributed file system is the answer: GFS for Google's MapReduce and HDFS for Hadoop. Files are stored as fixed-size chunks of 64 MB, and reliability is achieved through replication of each chunk across 3 or more nodes. A single master coordinates access and keeps metadata; there is no data caching, files are write-once and mostly appended, and the system is optimized for large streaming reads, with high sustained throughput over low latency. In HDFS the namenode manages the namespace and the file-to-block mapping, directs clients to datanodes and maintains health through re-replication and rebalancing, but no data is moved through the namenode; datanodes store blocks as files in the local Linux file system. For MapReduce and Spark, the DFS provides data distribution, data locality for scheduling map tasks, and fault tolerance, because replicated input is always available and failed tasks can simply be re-executed.

**Ключевые пункты:**
- Проблемы peta-scale: network bandwidth, RAM, disk latency (но throughput ок) ⇒ «move workers to the data».
- GFS — Google MapReduce, HDFS — Hadoop.
- Design: chunks 64 MB, replication 3+, single master + metadata, no caching, write-once/append, large streaming reads, throughput > latency.
- Namenode: namespace, file-to-block mapping, permissions; направляет клиентов к datanodes; re-replication, rebalancing, garbage collection.
- Datanode: блоки как файлы в обычной Linux FS.
- Чтение: client → namenode (file, block id) → (block location) → client ↔ datanode (byte range → data).
- Данные не идут через namenode; single namenode — потенциальная единая точка отказа **[доп.]**.
- Роль во frameworks: data distribution и replication (HDFS), data locality (tasktracker + datanode на одном узле), fault recovery повтором task.
- Spark: в HDFS реплицирован только исходный input, остальное — lineage/checkpointing.

</details>

## 43. Resilient distributed datasets (RDD) parallel data structure and main operations.

**Слайды:** [spark2026.pdf, 13–46](slides/spark2026.pdf#page=13) · **Выжимка:** [12 · RDD](parallel_exam.html#l12-h4), [12 · Actions vs Transformations](parallel_exam.html#l12-h7), [12 · RDD Transformations](parallel_exam.html#l12-h9), [12 · Spark partitions](parallel_exam.html#l12-h11) · **Карточки:** [12](parallel_exam.html#l12-cards) · **Домашка:** [HW 12](parallel_exam.html#hw12)

<details>
<summary>Доска</summary>

<div class="board">

<div class="board-head">RDD · Resilient Distributed Dataset</div>

<div class="board-kw"><b>Keywords:</b> collection · distributed · RAM / disk · IMMUTABLE · lazy · partitions → nodes · rows = tuples, (K, V) · transformations (narrow / wide) · actions · DAG · shuffle · reduceByKey vs groupByKey · 2–4 partitions per CPU</div>

<div class="board-sub">Transformations vs actions</div>

| | operations | what happens |
|---|---|---|
| narrow transformation | map (1→1), flatMap (1→n), filter, union | lazy, no shuffle, builds DAG |
| wide transformation | groupByKey, reduceByKey, join, cogroup | lazy, shuffle between partitions |
| action: create | parallelize, textFile | |
| action: store | saveAsTextFile | |
| action: extract | collect, first, take(n), reduce, count, countByKey | runs the job |

<div class="board-sub">Narrow vs wide dependencies</div>

<svg class="bd" viewBox="0 0 520 172" width="520" role="img" aria-label="Narrow dependency: each partition feeds one partition; wide dependency: every partition feeds every partition"><text class="tb" x="20" y="16">narrow: map, filter</text><text class="tb" x="290" y="16">wide: reduceByKey</text><rect class="box" x="20" y="30" width="70" height="30" rx="4"/><text class="t tc" x="55" y="50">p0</text><rect class="box" x="20" y="75" width="70" height="30" rx="4"/><text class="t tc" x="55" y="95">p1</text><rect class="box" x="20" y="120" width="70" height="30" rx="4"/><text class="t tc" x="55" y="140">p2</text><rect class="box3" x="150" y="30" width="70" height="30" rx="4"/><text class="t tc" x="185" y="50">p0</text><rect class="box3" x="150" y="75" width="70" height="30" rx="4"/><text class="t tc" x="185" y="95">p1</text><rect class="box3" x="150" y="120" width="70" height="30" rx="4"/><text class="t tc" x="185" y="140">p2</text><path class="arr" d="M 90 45 L 148 45"/><path class="arr" d="M 90 90 L 148 90"/><path class="arr" d="M 90 135 L 148 135"/><rect class="box" x="290" y="30" width="70" height="30" rx="4"/><text class="t tc" x="325" y="50">p0</text><rect class="box" x="290" y="75" width="70" height="30" rx="4"/><text class="t tc" x="325" y="95">p1</text><rect class="box" x="290" y="120" width="70" height="30" rx="4"/><text class="t tc" x="325" y="140">p2</text><rect class="box2" x="420" y="30" width="70" height="30" rx="4"/><text class="t tc" x="455" y="50">p0</text><rect class="box2" x="420" y="75" width="70" height="30" rx="4"/><text class="t tc" x="455" y="95">p1</text><rect class="box2" x="420" y="120" width="70" height="30" rx="4"/><text class="t tc" x="455" y="140">p2</text><path class="arr" d="M 360 45 L 418 45"/><path class="arr" d="M 360 45 L 418 88"/><path class="arr" d="M 360 45 L 418 131"/><path class="arr" d="M 360 90 L 418 49"/><path class="arr" d="M 360 90 L 418 90"/><path class="arr" d="M 360 90 L 418 131"/><path class="arr" d="M 360 135 L 418 49"/><path class="arr" d="M 360 135 L 418 92"/><path class="arr" d="M 360 135 L 418 135"/><text class="ts" x="20" y="168">no shuffle, one stage</text><text class="ts" x="290" y="168">shuffle → new stage</text></svg>

- `groupByKey`: all values over the network → avoid; `reduceByKey`: partial aggregation first (like a combiner).
- partitions ≈ MPI processes; 2–4 per CPU; 1 partition = no parallelism.

</div>

**Пример на доске:** WordCount на 2 строках, 2 partitions (код со слайда 21 spark2026):

| step | p0 | p1 |
|---|---|---|
| `lines = textFile(...)` | "to be or" | "not to be" |
| `words = flatMap(split)` | to, be, or | not, to, be |
| `pairs = map((w, 1))` | (to,1) (be,1) (or,1) | (not,1) (to,1) (be,1) |
| `counts = reduceByKey(+)` | shuffle by key → (to,2) (be,2) (or,1) (not,1) | |

- `counts.collect()` — **ACTION**: только сейчас DAG выполняется; до этого всё lazy.
- HW 12: `parallelize` + `collect` в driver = serial часть → 4.97x на 16 cores.

**Порядок рассказа:**
1. Пишу расшифровку RDD и свойства → почему immutable важно (lineage, тема 44).
2. Рисую RDD как набор partitions по узлам.
3. Пишу две колонки transformations/actions → lazy evaluation и DAG.
4. Прогоняю WordCount по partitions → где narrow, где shuffle.
5. Говорю groupByKey vs reduceByKey и правило 2–4 partitions на CPU; HW 12 и Amdahl.

**Вероятные вопросы:**
- *Why is Spark faster than Hadoop MapReduce for iterative jobs?* — RDDs stay in memory between steps (`persist`/cache) and the DAG engine pipelines narrow transformations, while MapReduce writes to HDFS between jobs (topic 39).
- *Why did your HW 12 speedup stop at ~5x on 16 cores?* — The driver serializes the matrix in `parallelize` and receives results in `collect`: a serial fraction of ~15% for 32000×1000, so Amdahl limits the speedup (topic on Amdahl's law).
- *What is the relation between partitions and MPI processes?* — A partition is the unit of parallel work like an MPI process' local data block; neighbouring data that must be processed together gets the same key or a custom partitioner (topic 40).

</details>

<details>
<summary>Ответ</summary>

**EN (to say at the exam):** Apache Spark is a MapReduce-like in-memory data processing framework with a DAG task execution engine, and its core abstraction is the Resilient Distributed Dataset. An RDD is a collection of data objects, distributed across the cluster, stored in RAM or on disk, immutable and read-only, built through parallel transformations and automatically rebuilt on failures. It contains rows that are divided into partitions, partitions are distributed between nodes, and each row is a tuple; a two-element tuple is a (key, value) pair, which operations like groupByKey require. There are two types of operations: actions create, store and extract RDDs — for example textFile, parallelize, saveAsTextFile, collect, take, count, reduce and countByKey — and transformations restructure or transform RDDs into new RDDs by applying user defined functions. Map applies a function to every tuple with exactly one output; flatMap can produce several output tuples; filter, distinct, union and sample are other map-like operations; join and cogroup combine two key-value RDDs. GroupByKey groups all values by key into a nested RDD, which is inefficient; reduceByKey groups by key and applies an aggregation, outputting one tuple per group. Transformations like map and flatMap run locally in each partition, while ByKey operations shuffle data between partitions. Two to four partitions per CPU are suggested; with one partition there is no parallelism.

**Ключевые пункты:**
- RDD: collection, distributed, RAM/disk, immutable/read-only, parallel transformations, auto rebuilt on failures.
- Структура: rows → partitions → nodes; row = tuple; 2-tuple = (Key, Value).
- Actions: create (`parallelize`, `textFile`), store (`saveAsTextFile`), extract (`collect`, `first`, `take(n)`), `reduce`, `count`, `countByKey`; `broadcast` для общих данных (> 1 MB, torrent).
- Transformations: `map` (1→1), `flatMap` (1→список), `filter`, `distinct`, `union`, `sample`, `groupByKey`, `reduceByKey`, `join` ((K,V),(K,W)→(K,(V,W))), `cogroup`.
- Lazy evaluation: transformations строят DAG, action запускает вычисление.
- `groupByKey` неэффективен ⇒ `reduceByKey`/`aggregateByKey` (= groupByKey + nested reduce; частичная агрегация до shuffle **[доп.]**).
- WordCount: `textFile → flatMap → map(word,1) → reduceByKey → saveAsTextFile`; shuffle только в reduceByKey.
- Partitions ≈ MPI processes; 2–4 partitions на CPU; одинаковый key ⇒ одна partition; custom partitioner.
- Execution: DAGScheduler делит граф на stages, TaskScheduler запускает tasks и повторяет failed/straggling.
- HW 12: `parallelize` + `collect` в driver — serial часть ⇒ Amdahl (speedup 4.97 на 16 cores для 32000×1000).

</details>

## 44. Fault recovery in Spark: Checkpointing vs Lineage approaches

**Слайды:** [spark2026.pdf, 47–52](slides/spark2026.pdf#page=47) · **Выжимка:** [12 · Fault tolerance: Checkpointing и Lineage](parallel_exam.html#l12-h14), [12 · Persistence / Caching](parallel_exam.html#l12-h13), [12 · Disk-based vs In-Memory](parallel_exam.html#l12-h2) · **Карточки:** [12](parallel_exam.html#l12-cards)

<details>
<summary>Доска</summary>

<div class="board">

<div class="board-head">Fault recovery in Spark · Checkpointing vs Lineage</div>

<div class="board-kw"><b>Keywords:</b> Hadoop MR: everything in HDFS → repeat one task · Spark: only input in HDFS, RDDs in RAM · checkpointing · consistent snapshot · lineage = history of each partition · rebuild only lost partitions · immutable + coarse-grained · persist ≠ recovery</div>

<div class="board-sub">Checkpointing vs lineage</div>

| | checkpointing | lineage |
|---|---|---|
| idea | periodically save memory to disk | history of each RDD partition: which functions, which input partitions |
| on failure | (usually all) processes restore last checkpoint | rebuild only lost partitions |
| cost without faults | **yes** (consistent snapshot) | none |
| weak point | overhead every period | long chain → long recompute |

**BEST: both** → recompute only since the last checkpoint. Lineage works because RDDs are immutable and transformations are coarse-grained. `persist(MEMORY_ONLY / MEMORY_ONLY_2 …)` = speed, not recovery.

<div class="board-sub">Lineage of WordCount: p1 of R3 lost</div>

<svg class="bd" viewBox="0 0 680 200" width="680" role="img" aria-label="Lineage DAG HDFS, R1, R2, R3, R4; partition p1 of R3 is lost and only its chain is recomputed"><text class="tb tc" x="55" y="22">HDFS</text><text class="tb tc" x="195" y="22">R1</text><text class="tb tc" x="335" y="22">R2</text><text class="tb tc" x="475" y="22">R3</text><text class="tb tc" x="615" y="22">R4</text><rect class="box" x="10" y="32" width="90" height="30" rx="4"/><text class="t tc" x="55" y="52">p0</text><rect class="box2" x="10" y="82" width="90" height="30" rx="4"/><text class="t tc" x="55" y="102">p1</text><rect class="box" x="10" y="132" width="90" height="30" rx="4"/><text class="t tc" x="55" y="152">p2</text><rect class="box" x="150" y="32" width="90" height="30" rx="4"/><text class="t tc" x="195" y="52">p0</text><rect class="box2" x="150" y="82" width="90" height="30" rx="4"/><text class="t tc" x="195" y="102">p1</text><rect class="box" x="150" y="132" width="90" height="30" rx="4"/><text class="t tc" x="195" y="152">p2</text><rect class="box" x="290" y="32" width="90" height="30" rx="4"/><text class="t tc" x="335" y="52">p0</text><rect class="box2" x="290" y="82" width="90" height="30" rx="4"/><text class="t tc" x="335" y="102">p1</text><rect class="box" x="290" y="132" width="90" height="30" rx="4"/><text class="t tc" x="335" y="152">p2</text><rect class="box" x="430" y="32" width="90" height="30" rx="4"/><text class="t tc" x="475" y="52">p0</text><rect class="hl" x="430" y="82" width="90" height="30" rx="4"/><text class="tr tc" x="475" y="102">p1 lost</text><rect class="box" x="430" y="132" width="90" height="30" rx="4"/><text class="t tc" x="475" y="152">p2</text><rect class="box3" x="570" y="32" width="90" height="30" rx="4"/><text class="t tc" x="615" y="52">p0</text><rect class="box3" x="570" y="82" width="90" height="30" rx="4"/><text class="t tc" x="615" y="102">p1</text><rect class="box3" x="570" y="132" width="90" height="30" rx="4"/><text class="t tc" x="615" y="152">p2</text><path class="arr" d="M 100 47 L 148 47"/><path class="arr-r" d="M 100 97 L 148 97"/><path class="arr" d="M 100 147 L 148 147"/><path class="arr" d="M 240 47 L 288 47"/><path class="arr-r" d="M 240 97 L 288 97"/><path class="arr" d="M 240 147 L 288 147"/><path class="arr" d="M 380 47 L 428 47"/><path class="arr-r" d="M 380 97 L 428 97"/><path class="arr" d="M 380 147 L 428 147"/><path class="arr" d="M 520 47 L 568 47"/><path class="arr" d="M 520 47 L 568 95"/><path class="arr" d="M 520 47 L 568 143"/><path class="arr" d="M 520 97 L 568 51"/><path class="arr" d="M 520 97 L 568 97"/><path class="arr" d="M 520 97 L 568 143"/><path class="arr" d="M 520 147 L 568 51"/><path class="arr" d="M 520 147 L 568 99"/><path class="arr" d="M 520 147 L 568 147"/><text class="ts tc" x="125" y="188">textFile</text><text class="ts tc" x="265" y="188">flatMap</text><text class="ts tc" x="405" y="188">map</text><text class="ts tc" x="545" y="188">reduceByKey</text></svg>

</div>

**Пример на доске:** что пересчитывается (цепочка WordCount, слайды 49–52 spark2026; числа итераций — иллюстрация):

- Потеряна partition p1 у R3 (узел умер), по 3 partitions на RDD.
- Lineage: заново прочитать p1 из HDFS → flatMap p1 → map p1 = пересчитана **1 из 3** цепочек, p0 и p2 не трогаем (жёлтые клетки на схеме).

Итеративная задача, checkpoint каждые 10 итераций, сбой на итерации 47:

| strategy | what is recomputed | iterations |
|---|---|---|
| checkpointing only | all processes roll back to 40 | 7 |
| lineage only | lost partitions from iteration 0 | 47 |
| both | lost partitions from checkpoint 40 | 7 |

**Порядок рассказа:**
1. Пишу, почему in-memory сложнее (Hadoop vs Spark: что лежит в HDFS).
2. Пишу две колонки checkpointing / lineage с плюсами и минусами.
3. Рисую lineage DAG WordCount и вычёркиваю потерянную partition → пересчитывается только её цепочка.
4. Считаю пример с итерацией 47 → три варианта, вывод «лучше вместе».
5. Говорю, почему lineage возможен (immutable, coarse-grained) и что cache ≠ fault tolerance.

**Вероятные вопросы:**
- *What if a partition after reduceByKey is lost?* — It has a wide dependency on all parent partitions, so its recomputation needs the shuffle outputs of every parent; if they are gone, much more must be recomputed — this is why long iterative lineages are cut with checkpoints (**[доп.]**).
- *How does this compare with MPI and BSP?* — MPI and BSP/Pregel (topic 46) rely on periodic checkpoint/restart of all processes, which costs time even without failures; MapReduce simply re-runs the failed task because its data is in HDFS (topic 42).
- *Is `persist(MEMORY_ONLY_2)` a replacement for checkpointing?* — It replicates the cached RDD on 2 executors, which speeds up reuse and can survive one executor loss (**[доп.]**), but it is still in memory and not persistent storage; checkpointing writes to disk.

</details>

<details>
<summary>Ответ</summary>

**EN (to say at the exam):** Faults are inevitable when running distributed applications in large clusters, and repeating long-running tasks can be costly. Fault recovery is more complicated for in-memory frameworks: in Hadoop MapReduce data is replicated in HDFS and only the last Map or Reduce task is affected, but in Spark only the initial input data is replicated on HDFS, and data kept only in memory is lost with the node. Spark uses two approaches, checkpointing and lineage, which are especially critical in streaming applications. Checkpointing is typically used for long-running in-memory applications: processes periodically store their memory into persistent disk storage, and if something fails, processes, usually all of them, restore their state from the previous checkpoint; it affects efficiency even if no fault occurs, because it requires consistent snapshotting. Lineage is the history of RDDs: for each RDD partition Spark keeps track of what functions were applied to produce it and which input partitions were involved. Lost partitions are rebuilt according to the lineage using the latest still available partitions, so only the dependency chain of the lost block is recomputed, and there is no performance cost if nothing fails. The best result is achieved by combining both: only the blocks since the last checkpoint must be recomputed. Lineage works because RDDs are immutable and transformations are coarse-grained.

**Ключевые пункты:**
- In-memory ⇒ fault recovery сложнее: в Spark в HDFS только input; в Hadoop всё в HDFS, повторяется одна task.
- Checkpointing: периодически сохранять память на persistent disk; overhead даже без сбоев (consistent snapshot); при сбое откат (обычно всех) к последнему checkpoint.
- Lineage: история RDD — какие функции и какие input partitions; пересчитать только потерянные partitions по цепочке.
- Lineage: no cost if nothing fails; но длинная цепочка ⇒ долгий пересчёт.
- Лучше всего — вместе: пересчёт только после последнего checkpoint.
- Основа lineage: immutable RDD + coarse-grained operations (храним граф операций, не данные).
- Caching (`persist(MEMORY_ONLY)` и др. levels) — про производительность при многократном использовании RDD, `MEMORY_ONLY_2` реплицирует на 2 executors.
- Сравнение: BSP/Pregel тоже требует checkpointing (overhead), MapReduce — повтор task.
- В GraphFrames-цикле `AM.getCachedDataFrame` кэширует DF и обрезает lineage на каждой итерации **[доп.]**.

</details>

## 45. Spark Dataframes parallel data structure and its main operations.

**Слайды:** [sparkDataframesandgraphs2026.pdf, 2–30](slides/sparkDataframesandgraphs2026.pdf#page=2) · **Выжимка:** [13 · Spark DataFrames](parallel_exam.html#l13-h2), [13 · Манипуляции с DataFrames](parallel_exam.html#l13-h4), [13 · Window functions](parallel_exam.html#l13-h5), [13 · RDD vs DataFrames](parallel_exam.html#l13-h9) · **Карточки:** [13](parallel_exam.html#l13-cards) · **Домашка:** [HW 13](parallel_exam.html#hw13)

<details>
<summary>Доска</summary>

<div class="board">

<div class="board-head">Spark DataFrames · column-focused API · Catalyst</div>

<div class="board-kw"><b>Keywords:</b> table: rows + labelled columns · fixed column types · stored in RDDs → inherently parallel · partial aggregates → combine · select · withColumn · groupBy().agg() · join / broadcast · pivot · window functions · UDF · Catalyst · AQE</div>

<div class="board-sub">RDD → DataFrame (column-focused)</div>

| RDD | DataFrame |
|---|---|
| map | select / withColumn |
| reduceByKey | groupBy().agg / sum / count |
| raw / unstructured, low-level | tabular, schema → optimizer |

<div class="board-sub">Main operations</div>

| group | operations |
|---|---|
| create | spark.read.json / csv (inferSchema), from RDD + StructType, from Pandas |
| save | df.coalesce(N).write.csv(...) |
| transform | select, alias, cast, withColumn, filter |
| aggregate / combine | groupBy().agg(), join (key / expr, broadcast), crosstab, pivot |
| per row | window: `F.sum(x).over(Window.partitionBy(g))` |
| custom | UDF (needs output schema!) |

<div class="board-sub">Query optimization</div>

<svg class="bd" viewBox="0 0 660 84" width="660" role="img" aria-label="Query goes through Catalyst: logical plan, optimized plan, physical plan, then Adaptive Query Execution at runtime"><text class="ts tc" x="330" y="14">Catalyst optimizer</text><rect class="box" x="10" y="24" width="112" height="44" rx="4"/><text class="t tc" x="66" y="42">query</text><text class="ts tc" x="66" y="60">DF API / SQL</text><rect class="box" x="142" y="24" width="112" height="44" rx="4"/><text class="t tc" x="198" y="42">logical</text><text class="t tc" x="198" y="60">plan</text><rect class="box" x="274" y="24" width="112" height="44" rx="4"/><text class="t tc" x="330" y="42">optimized</text><text class="t tc" x="330" y="60">plan</text><rect class="box" x="406" y="24" width="112" height="44" rx="4"/><text class="t tc" x="462" y="42">physical</text><text class="t tc" x="462" y="60">plan</text><rect class="box2" x="538" y="24" width="112" height="44" rx="4"/><text class="t tc" x="594" y="42">AQE</text><text class="ts tc" x="594" y="60">runtime stats</text><path class="arr" d="M 122 46 L 140 46"/><path class="arr" d="M 254 46 L 272 46"/><path class="arr" d="M 386 46 L 404 46"/><path class="arr" d="M 518 46 L 536 46"/></svg>

AQE at runtime: coalesce post-shuffle partitions · sort-merge join → broadcast join · split skewed partitions.

</div>

**Пример на доске:** groupBy vs window на данных банковских счетов (sparkDataframesandgraphs2026, с. 19):

| City | bank | Balance | groupBy(City).sum | window city_sums |
|---|---|---|---|---|
| AIRDRIE AB | BMO | 397.79 | AIRDRIE 432.14 | 432.14 |
| AIRDRIE AB | TD | 34.35 | | 432.14 |
| HONG KONG | HSBC | 82.67 | HONG KONG 1147.46 | 1147.46 |
| HONG KONG | RBC | 1064.79 | | 1147.46 |

- groupBy: 4 rows → **2** rows; window: 4 rows → **4** rows (сумма группы приписана каждой строке).

WordCount на DataFrame (с. 12):

```python
df.select(explode(split(df.value, " ")).alias("word")) \
  .groupBy("word").count()
```

**Порядок рассказа:**
1. Пишу определение DataFrame и «stored in RDDs» → почему операции параллельны.
2. Пишу соответствия map → select, reduceByKey → agg (column-focused).
3. Перечисляю создание/сохранение и основные операции.
4. Рисую таблицу groupBy vs window на четырёх строках → в чём разница.
5. Рисую Catalyst/AQE → почему DataFrame быстрее RDD с lambda; заканчиваю RDD vs DF.

**Вероятные вопросы:**
- *Why are DataFrames usually faster than RDDs in PySpark?* — The schema lets Catalyst optimize the plan and built-in column functions run in the JVM, while RDD lambdas and Python UDFs are black boxes that need serialization to Python workers (HW 13).
- *What is a broadcast join and when is it used?* — The smaller table is fully loaded into memory on every executor, so the large table is joined locally without a shuffle; AQE can switch a sort-merge join to it at runtime — same idea as `MPI_Bcast` of a small operand.
- *What does `coalesce(N)` change?* — It restructures the DF into N partitions, i.e. N output files and N parallel tasks; too few partitions lose parallelism (topic 43: 2–4 partitions per CPU) and each partition must fit into memory.

</details>

<details>
<summary>Ответ</summary>

**EN (to say at the exam):** A DataFrame is a tabular format of data: data objects are divided into rows and labelled columns, and column data types are fixed, as in Pandas or R DataFrames. Spark DataFrames are stored in Resilient Distributed Datasets, so operations on them are inherently parallel: the table is split into partitions on workers, each worker computes a partial aggregate and the results are combined. The DataFrame API is column focused — functions are applied on columns rather than row tuples: map becomes select or withColumn, and reduceByKey becomes agg, sum or count. DataFrames can be loaded from json or csv files with an automatically inferred schema, created from an RDD with an explicitly specified schema, or from Pandas, and saved in csv, json and other formats, where coalesce(N) controls the number of output partitions. The main operations are select, withColumn, alias and cast, groupBy with agg, joins by expression or key, including broadcast join, crosstab and pivot, window functions that compute aggregations over groups while still returning a value for every input row, and user defined functions with a declared output schema. DataFrames are optimized under the hood: the Catalyst optimizer turns the query into an optimized logical plan, and Adaptive Query Execution uses runtime metrics to coalesce post-shuffle partitions, convert sort-merge joins to broadcast joins and split skewed partitions. RDDs are better for raw unstructured data and low-level control, DataFrames for structured tabular data, where the schema gives more opportunity for automatic optimization.

**Ключевые пункты:**
- DataFrame: rows + labelled columns, фиксированные типы; Spark DF хранится в RDD ⇒ inherently parallel.
- Column-focused API: `map` → `select`/`withColumn`; `reduceByKey` → `agg`/`sum`/`count`.
- Создание: `spark.read.option("inferSchema", True).json/csv(...)`; из RDD — `StructType` schema; из Pandas — `createDataFrame`.
- Сохранение: `df.write.format("csv").save(...)`; `coalesce(N)` ≈ N файлов, каждая partition должна помещаться в память.
- Операции: `printSchema`, `show`, `select`, `alias`, `cast`, `withColumn` (перезаписывает), `withColumnRenamed`, `groupBy().agg()`, `join`, `broadcast(df).join(...)`.
- Column functions как в SQL: `split`, `explode` (WordCount: `explode(split(value," "))` → `groupBy("word").count()`).
- Window functions: `F.sum(...).over(Window.partitionBy(...))`, значение для каждой строки; `rowsBetween` (по числу строк), `rangeBetween` (по значениям).
- `crosstab` (частоты), `pivot(col, [fields])` + aggregation; `collect_list`, `corr`, `ngrams`.
- UDF: `F.udf(func, DoubleType())` — нужна output schema; для Catalyst — black box **[доп.]**.
- Optimizations: Catalyst (logical → optimized plan), AQE (coalescing partitions, sort-merge → broadcast join, skew join).
- HW 13: Yelp — top users по 5★, pivot city × month, sentiment UDF + window `row_number()`.

</details>

## 46. Bulk Synchronous Parallel (BSP) computing model and Pregel for parallel graph processing.

**Слайды:** [sparkDataframesandgraphs2026.pdf, 31–36, 65–66](slides/sparkDataframesandgraphs2026.pdf#page=31) · **Выжимка:** [13 · Зачем отдельные модели для графов](parallel_exam.html#l13-h10), [13 · BSP model](parallel_exam.html#l13-h11), [13 · Pregel model](parallel_exam.html#l13-h12), [13 · BSP/Pregel advantages и disadvantages](parallel_exam.html#l13-h21) · **Карточки:** [13](parallel_exam.html#l13-cards) · **Домашка:** [HW 13](parallel_exam.html#hw13)

<details>
<summary>Доска</summary>

<div class="board">

<div class="board-head">Bulk Synchronous Parallel · Pregel</div>

<div class="board-kw"><b>Keywords:</b> BSP · superstep = local computation + communication + barrier · messages of S visible in S+1 · state in memory · many light iterations · Pregel · vertex-centric · vertex = ID + state + outgoing edges · sendMessage · halt when no messages · checkpointing</div>

$$\text{superstep} = \text{local computation} + \text{communication} + \text{barrier}$$

<div class="board-sub">[доп.] Valiant cost: w = max local work, h = max messages per process, g = cost per message, l = barrier</div>

$$T_{\text{superstep}} = w + h \cdot g + l$$

<svg class="bd" viewBox="0 0 620 172" width="620" role="img" aria-label="Three processes compute, send messages and wait at a barrier; superstep S+1 reads the messages of S"><text class="tr tc" x="270" y="14">barrier</text><text class="tr tc" x="480" y="14">barrier</text><text class="tb" x="10" y="45">P0</text><text class="tb" x="10" y="85">P1</text><text class="tb" x="10" y="125">P2</text><rect class="box" x="40" y="30" width="150" height="20" rx="3"/><rect class="box" x="40" y="70" width="110" height="20" rx="3"/><rect class="box" x="40" y="110" width="190" height="20" rx="3"/><path class="arr" d="M 190 46 L 262 74"/><path class="arr" d="M 150 86 L 262 112"/><path class="arr" d="M 230 112 L 262 92"/><path class="dash" d="M 270 20 L 270 140"/><rect class="box3" x="290" y="30" width="160" height="20" rx="3"/><rect class="box3" x="290" y="70" width="130" height="20" rx="3"/><rect class="box3" x="290" y="110" width="170" height="20" rx="3"/><path class="dash" d="M 480 20 L 480 140"/><text class="t" x="500" y="85">…</text><text class="ts tc" x="155" y="160">superstep S: compute → send</text><text class="ts tc" x="375" y="160">superstep S+1: reads msgs of S</text></svg>

<div class="board-sub">BSP vs MapReduce</div>

| MapReduce | BSP |
|---|---|
| iteration = job, disk between jobs | state stays in memory |
| whole data shuffled | only updates synchronized |
| few heavy iterations | many light iterations |

<div class="board-sub">Pregel superstep S, for each vertex V</div>

1. read messages from S−1
2. `V.state = compute(V.state, msgs)`
3. `sendMessage(edge.dst, msg)` along outgoing edges
4. barrier; stop when no messages are sent

| + | − |
|---|---|
| iterative, traversal | graph must fit in cluster RAM |
| in-memory, data locality | checkpointing overhead |
| only messages move | barrier cost grows with p |

</div>

**Пример на доске:** BFS из n0 (sparkDataframesandgraphs2026, с. 36):

| superstep | active vertices (frontier) | dist | messages |
|---|---|---|---|
| SS0 | n0 | 0 | → its neighbours |
| SS1 | n1, n2, n3 | 1 | → their neighbours |
| SS2 | n4, n5, n6, n7 | 2 | → their neighbours |
| SS3 | n8, n9 | 3 | nobody new → none |
| SS4 | — | — | no messages → **halt** |

- Активен только frontier.
- MapReduce: 1 job на уровень, весь граф читается и пишется каждый раз.
- Pregel: 4 supersteps, граф остаётся в памяти, двигаются только сообщения.

**Порядок рассказа:**
1. Пишу, почему MapReduce плох для графов (итерации = jobs с диском).
2. Пишу три стадии superstep и рисую диаграмму процессов с barrier → независимость внутри шага.
3. Пишу отличия BSP от MapReduce.
4. Пишу модель Pregel и псевдокод superstep.
5. Прогоняю BFS по supersteps → активен только frontier, остановка без сообщений.
6. Плюсы/минусы, мостик к GraphX/GraphFrames (тема 47).

**Вероятные вопросы:**
- *How is fault tolerance done in BSP/Pregel?* — By periodic checkpointing of vertex state at superstep boundaries; on failure all workers roll back to the last checkpoint, which costs time even without faults (compare lineage in Spark, topic 44).
- *Why does the barrier limit scalability?* — Each superstep waits for the slowest process, so load imbalance and the global barrier cost grow with the number of cores; this adds a per-iteration overhead term like in the performance models (**[доп.]**: Valiant's cost model w + h·g + l).
- *How is Pregel done in Spark GraphFrames?* — There is no direct Pregel API; one iterates `aggregateMessages` (messages from vertex/edge state, aggregated at the target) and joins the result into the vertex DataFrame each superstep (topic 47).

</details>

<details>
<summary>Ответ</summary>

**EN (to say at the exam):** We could use Hadoop MapReduce to process huge graphs, but it is not efficient for iterative algorithms and often requires redesigning algorithms that use graph traversal, so we use models suited for iterative graph algorithms, such as Bulk Synchronous Parallel, with in-memory data structures. BSP is a distributed computing model for high-performance iterative computations: a computation consists of a sequence of super-steps, and each super-step has three stages — concurrent local computation, communication between threads, and barrier synchronisation. Compared to MapReduce, the current state is kept in memory between iterations and only updates to the state are synchronized, so it supports a large number of computationally light iterations; thanks to the barrier, each computation inside a super-step is 100% independent. The Pregel model is based on BSP and is vertex-centric: vertices and edges are stored in memory, and each vertex has an ID, a modifiable state and outgoing edges. In each super-step a user-defined function is applied to every vertex, each vertex reads the messages from the previous step, updates its own state and sends messages to its neighbours, followed by a global barrier. Only messages are shuffled between processes, and the computation terminates when no more messages are sent. For example, in BFS from n0 the vertices at distance 1 get their value in super-step 1, distance 2 in step 2, and so on. The disadvantages are that the graph must fit in the distributed memory, fault tolerance needs periodic checkpointing, and the global barrier overhead grows with the number of cores.

**Ключевые пункты:**
- MapReduce для графов: каждая итерация — job с диском и shuffle всего графа ⇒ неэффективно.
- BSP (Valiant **[доп.]**): super-steps = (1) concurrent local computation, (2) communication (message passing), (3) barrier synchronisation.
- BSP vs MapReduce: state в памяти, синхронизируются только обновления, много лёгких итераций, bulk communication легче оптимизировать.
- Barrier ⇒ вычисления внутри super-step на 100% независимы (сообщения видны на следующем шаге).
- Pregel (Google **[доп.]**): vertex-centric; vertex = ID + modifiable state + outgoing edges.
- Super-step S для каждой V: прочитать сообщения S−1 → `V.state = compute(V.state, messages)` → `sendMessage(edge.dst, msg)` → barrier.
- Вершина меняет только своё состояние и свои исходящие рёбра; shuffle-ятся только сообщения; стоп — нет сообщений.
- BFS (слайд 36): n0 → {n1,n2,n3} шаг 1 → {n4,n5,n6,n7} шаг 2 → {n8,n9} шаг 3; активен только frontier.
- Advantages: много итераций, лёгкие итерации, traversal (меняются немногие вершины), in-memory, good data locality.
- Disadvantages: граф в RAM кластера, checkpointing overhead, global barrier overhead растёт с числом ядер, нет real-time querying (Neo4J, Neptune, SparQL), неудобно менять структуру графа (→ GraphX/GraphFrames).
- Pregel = iterative neighbourhood aggregation; в Spark — `aggregateMessages()` в цикле.

</details>

## 47. Role of Property graphs in SparkX and Graphframes

**Слайды:** [sparkDataframesandgraphs2026.pdf, 37–46, 56–63](slides/sparkDataframesandgraphs2026.pdf#page=37) (в списке тем «SparkX», на слайдах — **Spark GraphX**) · **Выжимка:** [13 · Spark GraphX](parallel_exam.html#l13-h14), [13 · Spark GraphFrames](parallel_exam.html#l13-h15), [13 · Пример GraphFrames: YELP](parallel_exam.html#l13-h16), [13 · aggregateMessages()](parallel_exam.html#l13-h19) · **Карточки:** [13](parallel_exam.html#l13-cards) · **Домашка:** [HW 13](parallel_exam.html#hw13)

<details>
<summary>Доска</summary>

<div class="board">

<div class="board-head">Property graphs · GraphX · GraphFrames</div>

<div class="board-kw"><b>Keywords:</b> property graph = directed multigraph + properties on every vertex and edge · "SparkX" in list = Spark GraphX on slides · VertexRDD + EdgeRDD · vertices DF + edges DF · bfs · motifs · aggregateMessages · no Pregel API in GraphFrames</div>

<div class="board-sub">GraphX vs GraphFrames</div>

| | GraphX | GraphFrames |
|---|---|---|
| based on | RDDs: Graph = VertexRDD + EdgeRDD | DataFrames: `GraphFrame(vertices, edges)` |
| languages | Scala | Scala + Python |
| vertices / edges | RDDs with properties | vertices DF: id, attr1..attrN; edges DF: src, dst, attr1..attrN |
| ops | subgraph, joinVertices, aggregateMessages, Pregel API | bfs, find (motifs), aggregateMessages + join |
| algorithms | PageRank, connected comp., LPA, SVD++, triangle count | connectedComponents, labelPropagation, shortestPaths, triangleCount |

<div class="board-sub">Role of properties</div>

- different vertex / edge types in one graph (`type`, `relationship`)
- arbitrary state attached to vertices / edges
- filter and query by attribute values (bfs filters, motifs)
- free DataFrame ops: filter, join, union

<div class="board-sub">Queries by property</div>

```python
g.bfs(fromExpr, toExpr, edgeFilter, maxPathLength)
g.find("(a)-[e]->(b)").filter("e.relationship = 'follow'")
```

No Pregel API → loop over `aggregateMessages` + join to vertices.

</div>

**Пример на доске:** property graph со слайда 38 (sparkDataframesandgraphs2026) и один шаг `aggregateMessages`:

<svg class="bd" viewBox="0 0 620 244" width="620" role="img" aria-label="Property graph: rxin student, jgonzal postdoc, franklin prof, istoica prof with edges Collaborator, Advisor, PI, Colleague and in-degrees"><rect class="box" x="20" y="20" width="170" height="64" rx="4"/><text class="tb tc" x="105" y="42">3 · rxin</text><text class="ts tc" x="105" y="60">role: student</text><text class="tr tc" x="105" y="76">in-degree 1</text><rect class="box" x="430" y="20" width="170" height="64" rx="4"/><text class="tb tc" x="515" y="42">7 · jgonzal</text><text class="ts tc" x="515" y="60">role: postdoc</text><text class="tr tc" x="515" y="76">in-degree 2</text><rect class="box2" x="20" y="170" width="170" height="64" rx="4"/><text class="tb tc" x="105" y="192">5 · franklin</text><text class="ts tc" x="105" y="210">role: prof</text><text class="tr tc" x="105" y="226">in-degree 1</text><rect class="box2" x="430" y="170" width="170" height="64" rx="4"/><text class="tb tc" x="515" y="192">2 · istoica</text><text class="ts tc" x="515" y="210">role: prof</text><text class="tr tc" x="515" y="226">in-degree 0</text><path class="arr" d="M 190 46 L 428 46"/><text class="ts tc" x="310" y="38">Collaborator</text><path class="arr" d="M 105 170 L 105 86"/><text class="ts" x="114" y="132">Advisor</text><path class="arr" d="M 190 180 L 428 81"/><text class="ts" x="290" y="118">PI</text><path class="arr" d="M 430 214 L 192 214"/><text class="ts tc" x="310" y="234">Colleague</text></svg>

| vertices DF: id | name | role |
|---|---|---|
| 3 | rxin | student |
| 7 | jgonzal | postdoc |
| 5 | franklin | prof |
| 2 | istoica | prof |

| edges DF: src | dst | relationship |
|---|---|---|
| 3 | 7 | Collaborator |
| 5 | 3 | Advisor |
| 2 | 5 | Colleague |
| 5 | 7 | PI |

- Запрос по свойству: `edges.filter(rel = 'Advisor')` → 5→3; `vertices.filter(role = 'prof')` → 5, 2 (жёлтые).
- `aggregateMessages`: послать 1 в dst, просуммировать ⇒ in-degree: 7: 2 (от 3 и 5), 3: 1, 5: 1, 2: 0.
- HW 13 Yelp: 2935 vertices, 130 985 edges; bfs Eva → friend → business (stars = 5): shortest length 2, 9 paths.

**Порядок рассказа:**
1. Пишу определение property graph и уточняю «SparkX = GraphX».
2. Пишу GraphX: два RDD, операторы, алгоритмы.
3. Пишу GraphFrames: vertices/edges DataFrames со столбцами атрибутов.
4. Рисую пример с rxin/franklin → показываю запросы по свойствам и in-degree через aggregateMessages.
5. Список «роль properties», bfs/motifs на Yelp (HW 13); Pregel через aggregateMessages.

**Вероятные вопросы:**
- *Why use GraphFrames instead of GraphX?* — GraphFrames is DataFrame-based and available in Python, so graph data can be manipulated with DataFrame operations and benefits from the Catalyst optimizer (topic 45); GraphX is RDD-based with an optimized Pregel API.
- *How would you run PageRank-like iterations in GraphFrames?* — Each iteration is a BSP superstep (topic 46): `aggregateMessages` computes messages from vertex and edge properties and aggregates them at the target, the result is joined into the vertex DataFrame, and a new GraphFrame is created (cache to cut lineage, topic 44).
- *Why must motif results be filtered by type?* — The motif pattern cannot specify vertex or edge types, so type/relationship properties are checked in a following `filter` (HW 13).

</details>

<details>
<summary>Ответ</summary>

**EN (to say at the exam):** (The topic list says "SparkX"; the slides call it Spark GraphX.) Spark GraphX is the Spark component for distributed graph processing; it introduces a graph abstraction over RDDs — a directed multigraph with properties attached to each vertex and edge, which is a property graph. In GraphX a graph is defined by two RDDs, Vertices and Edges, which are manipulated with RDD transformations; it offers fundamental operators such as subgraph, joinVertices and aggregateMessages, an optimized Pregel API, and algorithms like PageRank, connected components, label propagation, SVD++ and triangle count. In the slide example, the vertex table holds an ID and a property such as (rxin, student) or (franklin, professor), and the edge table holds source, destination and a property such as Advisor or Colleague. GraphFrames is the DataFrame-based extension: the graph is defined by a vertex DataFrame with an id column and an edge DataFrame with src and dst columns, plus any number of attribute columns. These attribute columns are the role of the property graph: they allow different vertex and edge types, attaching arbitrary state, and filtering and querying vertices and edges by attribute values, and the graph can be freely manipulated with DataFrame operations. In the Yelp example, users and companies are vertices with a type column, and "reviewed" and "friend" are edges with relationship and stars columns, combined with union. BFS takes filters on these properties — for example source name, destination city, and edges with five stars or friendship — and motif finding filters patterns by vertex and edge attributes. GraphFrames has no direct Pregel method; Pregel-like execution is done by iterating aggregateMessages, where messages are computed from vertex and edge state and joined back into the vertex state.

**Ключевые пункты:**
- «SparkX» в списке тем = **Spark GraphX** на слайдах.
- Property graph: directed multigraph со свойствами (properties) на каждой вершине и ребре.
- GraphX: graph abstraction over RDDs; два RDD — Vertices и Edges; операторы subgraph, joinVertices, aggregateMessages; optimized Pregel API; PageRank, connected components, LPA, SVD++, triangle count.
- Пример: vertices 3 (rxin, student), 7 (jgonzal, postdoc), 5 (franklin, professor), 2 (istoica, professor); edges 3→7 Collaborator, 5→3 Advisor, 2→5 Colleague, 5→7 PI.
- GraphFrames: DataFrame-based (Scala, Python); vertices DF (`id`, attributes), edges DF (`src`, `dst`, attributes).
- Роль properties: разные типы вершин/рёбер, произвольное state, фильтрация и запросы по значениям атрибутов, свободные DataFrame-операции (filter, join, union).
- Yelp: vertices users + companies (`id, name, type, city`), edges reviewed + friend (`src, dst, relationship, stars`), `GraphFrame(all_vertices, all_edges)`.
- Запросы по properties: `g.bfs("name = 'Shobeir'", "city = 'Las Vegas'", edgeFilter="stars = 5 or relationship = 'friend'", maxPathLength=4)`; motifs `(a)-[e]->(b)` + `filter("e.relationship = 'follow'")`.
- Алгоритмы GraphFrames: connectedComponents, stronglyConnectedComponents, labelPropagation, shortestPaths, triangleCount.
- Нет прямого Pregel API ⇒ `aggregateMessages(aggCol, sendToSrc, sendToDst)` по `AM.src`, `AM.dst`, `AM.msg` → join в vertices → новый GraphFrame (super-step).
- HW 13: в паттерне motif тип вершины/ребра не задать ⇒ всегда filter по `type`/`relationship`.

</details>
