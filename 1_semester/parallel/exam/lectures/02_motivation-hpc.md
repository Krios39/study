# Лекция 02: Зачем нужны параллельные вычисления и HPC (Motivation for parallel computing and HPC)

Слайды: lecture-slides.pdf, стр. 12–31

## Применения HPC (HPC applications), упражнение на занятии 1 (in-class exercise 1)
- Области: моделирование (modeling), симуляция (simulation), проектирование (design), обработка сигналов (signal processing), инженерия (engineering), геология, тектоника, …
- Схема разбора HPC-приложения: какую задачу оно решает; какие единицы работы (units of work) выполняются параллельно; один количественный показатель масштаба или результата; почему одного обычного компьютера недостаточно.
  - EN: *Choose one HPC application and identify: What problem is solved? What units of work can execute in parallel? Give one quantitative scale or performance result. Why is one ordinary computer insufficient?*

## Компьютерное моделирование (computer simulation) — главная движущая сила HPC
EN: *One of the driving forces for HPC: Computer Simulation.*

**Почему моделирование, а не реальный эксперимент:**
- **Недоступно или неповторимо** (inaccessible / non-repeatable) — слияние чёрных дыр, недра Земли.
  - EN: *Inaccessible or non-repeatable: black-hole mergers, Earth's interior.*
- **Опасно или разрушительно** (dangerous / destructive) — краш-тесты, взрывы, тяжёлые аварии реакторов.
  - EN: *Dangerous or destructive: crashes, explosions, severe reactor accidents.*
- **Есть этические ограничения** (ethically constrained) — лечение пациентов, вмешательства в экосистемы.
  - EN: *Ethically constrained: treatments on patients, interventions in ecosystems.*
- **Слишком дорого** (too expensive) — самолёты, корабли, морские (offshore) платформы.
  - EN: *Too expensive: aircraft, ships, offshore structures.*
- **Слишком медленно или слишком быстро, чтобы наблюдать** (too slow or too fast to observe) — геология, климат, движение молекул.
  - EN: *Too slow or too fast to observe directly: geology, climate, molecular motion.*

**Почему моделированию нужен HPC:**
- **Масштаб и разрешение** (scale and resolution) — миллиарды ячеек, частиц или неизвестных.
  - EN: *Scale and resolution: billions of cells, particles or unknowns.*
- **Срок** (deadline) — результат полезен, только если получен вовремя (прогноз погоды).
  - EN: *Deadline: the result is useful only if delivered in time.*
- **Ансамбли и неопределённость** (ensembles and uncertainty) — от десятков до тысяч связанных запусков.
  - EN: *Ensembles and uncertainty: tens or thousands of related simulations.*
- **Оптимизация** (optimisation) — перебор множества вариантов конструкции или параметров.
  - EN: *Optimisation: evaluate many candidate designs or parameters.*
- **Объём и скорость поступления данных** (data volume and velocity) — обработка потоков экспериментальных и наблюдательных данных.
  - EN: *Data volume and velocity: process experimental or observational streams.*
- **Связка нескольких физических моделей и масштабов** (multiphysics and multiscale coupling).

**Примеры по категориям (слайды):**
- Нельзя воспроизвести или контролировать: столкновение чёрных дыр (LIGO: слияние ~36 и ~29 солнечных масс, ~3 массы Солнца ушли в гравитационные волны — «нельзя перезапустить Вселенную с другими массами»).
  - EN: *Situation which cannot be reproduced or controlled experimentally; observations must be interpreted using numerical methods. "We can hear one merger, but we cannot rerun the universe with different masses and spins."*
- ВЫСОКАЯ СТОИМОСТЬ РЕАЛЬНОГО ЭКСПЕРИМЕНТА (high cost of the real experiment): краш-тесты автомобилей, взрывы газа, ядерные взрывы, корабли на океанских волнах, аэродинамика самолётов, прочность больших конструкций (нефтяные платформы).
- ФАКТОР ВРЕМЕНИ (time factor): изменение климата, геологическое развитие Земли (моделирование нефтяных месторождений, oil-field simulation), движение ледников (glacier flow), прогноз погоды (weather prediction).
- МАСШТАБ ЗАДАЧИ (scale of the problem): рыба в норвежских фьордах (осадки → пресная вода и солёность → течения → планктон → рыба), химические реакции на молекулярном уровне, экосистемы, модели сердца, мозга, мировой экономики.
  - EN: *Controlled experiments are unsafe, unethical, inaccessible, or impossible.*

## HPC за пределами научного моделирования (HPC beyond scientific simulation)
- Коммерция: нефтяная отрасль (моделирование пластов, reservoir simulation), анализ рисков и оценка опционов методом **Monte Carlo** (risk analysis, option pricing), мировая экономика, автопром (краш-тесты), авиация.
- Компьютерные системы: **большие языковые модели** (Large Language Models), компьютерная безопасность (обнаружение сетевых атак), криптография, проектирование, обучение и проверка автономных и встроенных (embedded) систем с помощью HPC. Итог: «данные, безопасность и ИИ» (data, security and AI).
  - EN: *Beyond traditional scientific simulation: data, security and AI.*

## FLOPS — шкала
| Приставка | Значение | Пример |
|---|---|---|
| — | $10^2$ FLOP/s | первые компьютеры |
| Гига (Giga) | $10^9$ (GFLOP/s) | настольный компьютер |
| Тера (Tera) | $10^{12}$ (TFLOP/s) | суперкомпьютеры прошлого / современные настольные GPU |
| Пета (Peta) | $10^{15}$ (PFLOP/s) | самые быстрые кластеры |
| Экса (Exa) | $10^{18}$ (EFLOP/s) | лидер TOP500 2026 |
| Зетта (Zetta) | $10^{21}$ | следующий шаг |
| Йотта (Yotta) | $10^{24}$ | дальняя цель |

EN: *First computers - hundred flops; Desktop computer - Gigaflops; [Past] supercomputers / modern desktop GPUs - Teraflops; Fastest clusters - Petaflops; TOP500 leader - Exaflops; Next step - Zettaflops; Further goal - Yottaflops.*

## Пример: прогноз погоды для Европы (как помогают параллельные компьютеры)
- 48 часов, от уровня моря до высоты 20 км; уравнение в частных производных (PDE) в 3D с шагами по времени.
  - EN: *Weather forecast in Europe for next 48 hours from sea level up to 20km - need to solve a PDE over 3-D space, advanced through time.*
- Объём: $5000\times4000\times20$ км³. Шаг сетки: 1 км по xy, 0.1 км по z ⇒ 10 ячеек на км³.
- Узлов сетки (meshpoints): $5000\cdot4000\cdot20\cdot10 = 4\cdot10^{9}$.
- Шагов по времени (timesteps): шаг 1 мин ⇒ $48\cdot60 = 2880$; ~$10^3$ flop на точку за шаг.
- Всего: $4\cdot10^9\cdot2880\cdot10^3 \approx 1.152\cdot10^{16}$ flop.
- На **1 GFLOP/s**: $1.152\cdot10^{7}$ с ≈ **133 дня** (для прогноза бесполезно!).
  - EN: *On a GFLOP/s computer: $1.152\cdot10^{16} / 10^9 = 1.152\cdot10^7$ seconds ≈ 133 days!*
- На **1 TFLOP/s**: $1.152\cdot10^{4}$ с ≈ **3.2 часа**.
  - EN: *But, with $10^{12}$ flops (TFLOP/s), $1.152\cdot10^4$ seconds ≈ 3.2 hours.*
- Уточнение: шаг 0.1 км по xy (×100 точек) и шаг по времени 10 с (×6) ⇒ ×600 ⇒ вместо 3.2 ч получается **80 дней**.
  - EN: *Reduce the mesh stepsize to 0.1km in xy-directions and timestep to 10 seconds - the total time would grow from 3.2 hours to 80 days!*
- Можно заменить Европу (~$2\cdot10^7$ км²) на весь мир (~$5\cdot10^8$ км²) и добавить модель океана.
- Мораль: потребности науки растут быстрее возможностей — достаточно уменьшить $\tau$ (шаг по времени) и $h$ (шаг сетки), и мощности снова не хватает.
  - EN: *The needs of science and technology grow faster than available possibilities, need only to change $\tau$ and $h$ to get unsatisfied again!*

## ИИ и прогноз погоды
- **GraphCast** (Lam et al., Science, 2023): обученная **передача сообщений** (learned message passing) на многомасштабном сферическом графе (multiresolution spherical graph); **дополняет** расчёт уравнений в частных производных, а не заменяет его.
  - EN: *GraphCast performs learned message passing on a multiresolution spherical graph. It complements the PDE calculation.*
- ECMWF с февраля 2025 года эксплуатирует ИИ-модель **AIFS** рядом с традиционной физической моделью **IFS**.
  - EN: *ECMWF has operated its AIFS model alongside the traditional physics-based IFS.*
- Вопрос «устранил ли ИИ потребность в HPC?» — нет: и обучение, и физическая модель по-прежнему требуют HPC.
  - EN: *AI has not eliminated the need for HPC in weather forecasting: training and the physics-based models still require HPC.* **[доп.]**

## Каждый компьютер — параллельный компьютер (every computer is a parallel computer): почему
- Параллелизм внутри: глубокая микроархитектура процессора, несколько ядер (multiple cores), несколько многоядерных процессоров, GPU.
  - EN: *Parallelism present in deep processor microarchitecture; multiple cores; several multicore processors; graphic processors.*
- Причины:
  - Невозможно и дальше повышать частоты (frequencies) процессора и памяти.
    - EN: *Impossible to increase frequencies of processor and memory.*
  - **Энергопотребление (power consumption) растёт с частотой**, а энергоэффективность (energy efficiency) падает.
    - EN: *Power consumption rises with processor frequency while energy efficiency decreases.*
  - Параллелизм даёт большую пропускную способность (throughput) и **производительность на ватт** (performance per watt), когда рост частоты (frequency scaling) упирается в энергопотребление.
    - EN: *Parallelism provides greater throughput and performance per watt when frequency scaling is power-limited.*
- Почти все компьютеры параллельны на уровне аппаратуры: несколько функциональных блоков (functional units: FP, GPU, целочисленные), несколько исполнительных блоков или ядер (execution units/cores), несколько аппаратных потоков (hardware threads).
  - EN: *Virtually all stand-alone computers today are parallel from a hardware perspective: multiple functional units, multiple execution units/cores, multiple hardware threads.*
- **Четыре уровня параллелизма**: 1) уровень инструкций (instruction-level); 2) SIMD, уровень данных (data-level); 3) уровень ядер (core-level); 4) уровень узлов (node-level).
  - EN: *Four levels of parallelism: 1. Instruction-level 2. SIMD/data-level 3. Core-level 4. node-level parallelism.*
- Пример Fugaku: Armv8.2-A SVE 512 бит, 48 (+2 вспомогательных) ядер, 4 блока кэша L2.

## Системы HPC (HPC systems)
- **Определение**: HPC — это использование параллельных алгоритмов (parallel algorithms), системного программного обеспечения (system software) и вычислительной аппаратуры (computing hardware) для решения задач с большим объёмом вычислений или данных (computationally or data-intensive) **с учётом ограничений по времени, энергии или стоимости**.
  - EN: *High-performance computing is the use of parallel algorithms, system software and computing hardware to solve computationally or data-intensive problems within constraints of time, energy or cost.*
- Свойства: всегда на переднем крае технологий; развитие идёт в конкуренции; обычно дорого; технологии рано или поздно становятся массовыми (commodity); требует много исследований; движется и наукой, и промышленностью; спрос на производительность постоянно растёт.
  - EN: *Always on cutting edge using the latest technology; competitive nature of development; usually fairly expensive; technology tends to become sooner or later commodity standard; research-intensive; science as well as industry driven; trying to satisfy ever-increasing demand for more and more performance.*
- Типичная система: много CPU и GPU, память с высокой пропускной способностью (high-bandwidth memory), **межсоединения с низкой задержкой** (low-latency interconnects), параллельное хранилище данных (parallel storage), планировщики (schedulers), оптимизированные численные библиотеки.
  - EN: *Typical systems combine many CPU/GPU compute units, high-bandwidth memory, low-latency interconnects, parallel storage, schedulers and optimised numerical libraries.*

## Примеры суперкомпьютеров и кластеров (clusters)
- IBM Blue Gene (Mira, Argonne): №3 в TOP500 (июнь 2012), №24 (июнь 2019).
- **Вычислительный кластер** (computer cluster) — набор однотипных вычислительных узлов, соединённых быстрой сетью. Первые такие системы — **кластеры Beowulf** (Beowulf clusters, проект NASA 1993–94; название взято из древнеанглийского эпоса).
  - EN: *Computer clusters: set of similar computing nodes connected with fast interconnecting network. First the systems were called Beowulf clusters - after a NASA project.*
- Современная архитектура: **LUMI** (Эстония — член консорциума; №11 в списке июня 2026).
  - EN: *Estonia is a LUMI consortium member.*

## TOP500
- Рейтинг суперкомпьютеров по тесту **HPL (Linpack)**: Rmax, Rpeak, энергопотребление (power); статистика (рост производительности, изменения во времени, диаграммы-карты (treemaps)).
  - EN: *TOP500 ranks supercomputers by the HPL (Linpack) benchmark and reports Rmax, Rpeak and power.* **[доп.]**
- Упражнение на занятии 2 (in-class exercise 2): для системы из TOP10 — место, площадка и применение (rank/site/application), CPU/GPU и межсоединение (interconnect), число ядер, Rmax, Rpeak, энергопотребление, **Rmax/Rpeak**, архитектурный компромисс (trade-off), **почему место в рейтинге HPL не предсказывает производительность для любого приложения** (HPL — плотная линейная алгебра, ограничена вычислениями (compute-bound); реальные приложения часто ограничены памятью или обменом данными (memory/communication-bound)).
  - EN: *Explain why its HPL rank may not predict performance for every application.*
  - EN: *HPL is dense linear algebra and compute-bound, while many real applications are memory-bound or communication-bound.* **[доп.]**
