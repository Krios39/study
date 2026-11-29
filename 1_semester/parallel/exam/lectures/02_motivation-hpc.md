# Лекция 02: Motivation for parallel computing and HPC

Слайды: lecture-slides.pdf, стр. 12–31

## HPC applications (in-class exercise 1)
- Области: modeling, simulation, design, signal processing, engineering, geology, tectonics, …
- Шаблон анализа HPC-приложения: какую задачу решает; какие units of work выполняются параллельно; количественный масштаб/результат; почему одного компьютера недостаточно.
  - EN: *Choose one HPC application and identify: What problem is solved? What units of work can execute in parallel? Give one quantitative scale or performance result. Why is one ordinary computer insufficient?*

## Computer simulation — главный драйвер HPC
EN: *One of the driving forces for HPC: Computer Simulation.*

**Почему симуляция, а не реальный эксперимент:**
- **Inaccessible / non-repeatable** — слияние чёрных дыр, недра Земли.
  - EN: *Inaccessible or non-repeatable: black-hole mergers, Earth's interior.*
- **Dangerous / destructive** — краш-тесты, взрывы, тяжёлые аварии реакторов.
  - EN: *Dangerous or destructive: crashes, explosions, severe reactor accidents.*
- **Ethically constrained** — лечение пациентов, вмешательства в экосистемы.
  - EN: *Ethically constrained: treatments on patients, interventions in ecosystems.*
- **Too expensive** — самолёты, корабли, offshore-платформы.
  - EN: *Too expensive: aircraft, ships, offshore structures.*
- **Too slow or too fast to observe** — геология, климат, движение молекул.
  - EN: *Too slow or too fast to observe directly: geology, climate, molecular motion.*

**Почему симуляции нужен HPC:**
- **Scale and resolution** — миллиарды ячеек/частиц/неизвестных.
  - EN: *Scale and resolution: billions of cells, particles or unknowns.*
- **Deadline** — результат полезен, только если получен вовремя (прогноз погоды).
  - EN: *Deadline: the result is useful only if delivered in time.*
- **Ensembles and uncertainty** — десятки–тысячи связанных прогонов.
  - EN: *Ensembles and uncertainty: tens or thousands of related simulations.*
- **Optimisation** — перебор множества вариантов дизайна/параметров.
  - EN: *Optimisation: evaluate many candidate designs or parameters.*
- **Data volume and velocity** — обработка экспериментальных/наблюдательных потоков.
  - EN: *Data volume and velocity: process experimental or observational streams.*
- **Multiphysics and multiscale coupling**.

**Примеры по категориям (слайды):**
- Нельзя воспроизвести/контролировать: столкновение чёрных дыр (LIGO: слияние ~36 и ~29 солнечных масс, ~3 массы Солнца ушли в гравитационные волны — «нельзя перезапустить Вселенную с другими массами»).
  - EN: *Situation which cannot be reproduced or controlled experimentally; observations must be interpreted using numerical methods. "We can hear one merger, but we cannot rerun the universe with different masses and spins."*
- HIGH COST OF THE REAL EXPERIMENT: car crash-tests, взрывы газа, ядерные взрывы, корабли в океанских волнах, аэродинамика самолётов, прочность больших конструкций (нефтяные платформы).
- TIME FACTOR: изменение климата, геологическое развитие Земли (oil-field simulation), glacier flow, weather prediction.
- SCALE OF THE PROBLEM: рыба в норвежских фьордах (осадки → пресная вода/солёность → течения → планктон → рыба), химические реакции на молекулярном уровне, экосистемы, модели сердца, мозга, глобальной экономики.
  - EN: *Controlled experiments are unsafe, unethical, inaccessible, or impossible.*

## HPC beyond scientific simulation
- Commercial: нефтяная индустрия (reservoir simulation), **Monte Carlo** risk analysis и option pricing, глобальная экономика, автопром (crash-tests), авиация.
- Computer systems: **Large Language Models**, computer security (обнаружение сетевых атак), cryptography, HPC-assisted design/training/verification автономных и embedded систем. Итог: «data, security and AI».
  - EN: *Beyond traditional scientific simulation: data, security and AI.*

## FLOPS — шкала
| Приставка | Значение | Пример |
|---|---|---|
| — | $10^2$ FLOP/s | первые компьютеры |
| Giga | $10^9$ (GFLOP/s) | desktop |
| Tera | $10^{12}$ (TFLOP/s) | прошлые суперкомпьютеры / современные desktop GPU |
| Peta | $10^{15}$ (PFLOP/s) | быстрые кластеры |
| Exa | $10^{18}$ (EFLOP/s) | лидер TOP500 2026 |
| Zetta | $10^{21}$ | следующий шаг |
| Yotta | $10^{24}$ | дальняя цель |

EN: *First computers - hundred flops; Desktop computer - Gigaflops; [Past] supercomputers / modern desktop GPUs - Teraflops; Fastest clusters - Petaflops; TOP500 leader - Exaflops; Next step - Zettaflops; Further goal - Yottaflops.*

## Пример: прогноз погоды для Европы (как параллельные компьютеры помогают)
- 48 часов, от уровня моря до 20 км; PDE в 3D, шаги по времени.
  - EN: *Weather forecast in Europe for next 48 hours from sea level up to 20km - need to solve a PDE over 3-D space, advanced through time.*
- Объём: $5000\times4000\times20$ км³. Шаг сетки: 1 км по xy, 0.1 км по z ⇒ 10 ячеек на км³.
- Meshpoints: $5000\cdot4000\cdot20\cdot10 = 4\cdot10^{9}$.
- Timesteps: шаг 1 мин ⇒ $48\cdot60 = 2880$; ~$10^3$ flop на точку за шаг.
- Всего: $4\cdot10^9\cdot2880\cdot10^3 \approx 1.152\cdot10^{16}$ flop.
- На **1 GFLOP/s**: $1.152\cdot10^{7}$ с ≈ **133 дня** (бесполезно для прогноза!).
  - EN: *On a GFLOP/s computer: $1.152\cdot10^{16} / 10^9 = 1.152\cdot10^7$ seconds ≈ 133 days!*
- На **1 TFLOP/s**: $1.152\cdot10^{4}$ с ≈ **3.2 часа**.
  - EN: *But, with $10^{12}$ flops (TFLOP/s), $1.152\cdot10^4$ seconds ≈ 3.2 hours.*
- Уточнение: шаг 0.1 км по xy (×100 точек) и шаг по времени 10 с (×6) ⇒ ×600 ⇒ с 3.2 ч до **80 дней**.
  - EN: *Reduce the mesh stepsize to 0.1km in xy-directions and timestep to 10 seconds - the total time would grow from 3.2 hours to 80 days!*
- Можно заменить Европу (~$2\cdot10^7$ км²) на весь мир (~$5\cdot10^8$ км²) и добавить модель океана.
- Мораль: потребности науки растут быстрее возможностей — достаточно уменьшить $\tau$ (шаг по времени) и $h$ (шаг сетки), и мощности снова не хватает.
  - EN: *The needs of science and technology grow faster than available possibilities, need only to change $\tau$ and $h$ to get unsatisfied again!*

## AI и прогноз погоды
- **GraphCast** (Lam et al., Science, 2023): learned **message passing** на multiresolution сферическом графе; **дополняет** PDE-расчёт, а не заменяет.
  - EN: *GraphCast performs learned message passing on a multiresolution spherical graph. It complements the PDE calculation.*
- ECMWF с февраля 2025 эксплуатирует AI-модель **AIFS** рядом с традиционной физической **IFS**.
  - EN: *ECMWF has operated its AIFS model alongside the traditional physics-based IFS.*
- Вопрос «устранил ли AI нужду в HPC?» — нет: обучение и физическая модель всё равно требуют HPC.
  - EN: *AI has not eliminated the need for HPC in weather forecasting: training and the physics-based models still require HPC.* **[доп.]**

## Every computer is a parallel computer — почему
- Параллелизм внутри: глубокая микроархитектура процессора, multiple cores, несколько multicore-процессоров, GPU.
  - EN: *Parallelism present in deep processor microarchitecture; multiple cores; several multicore processors; graphic processors.*
- Причины:
  - Невозможно дальше повышать частоты (frequencies) (processor, memory).
    - EN: *Impossible to increase frequencies of processor and memory.*
  - **Power consumption растёт с частотой**, а energy efficiency падает.
    - EN: *Power consumption rises with processor frequency while energy efficiency decreases.*
  - Параллелизм даёт больше throughput и **performance per watt**, когда frequency scaling ограничен мощностью.
    - EN: *Parallelism provides greater throughput and performance per watt when frequency scaling is power-limited.*
- Почти все компьютеры параллельны аппаратно: multiple functional units (FP, GPU, integer), multiple execution units/cores, multiple hardware threads.
  - EN: *Virtually all stand-alone computers today are parallel from a hardware perspective: multiple functional units, multiple execution units/cores, multiple hardware threads.*
- **Четыре уровня параллелизма**: 1) instruction-level; 2) SIMD/data-level; 3) core-level; 4) node-level.
  - EN: *Four levels of parallelism: 1. Instruction-level 2. SIMD/data-level 3. Core-level 4. node-level parallelism.*
- Пример Fugaku: Armv8.2-A SVE 512 bit, 48 (+2 assistant) cores, 4 L2 cache units.

## HPC systems
- **Определение**: HPC — использование parallel algorithms, system software и computing hardware для решения вычислительно- или data-intensive задач **в рамках ограничений по времени, энергии или стоимости**.
  - EN: *High-performance computing is the use of parallel algorithms, system software and computing hardware to solve computationally or data-intensive problems within constraints of time, energy or cost.*
- Свойства: всегда на передовой технологий; конкурентное развитие; дорого; технологии со временем становятся commodity; research-intensive; движимо наукой и индустрией; спрос на производительность постоянно растёт.
  - EN: *Always on cutting edge using the latest technology; competitive nature of development; usually fairly expensive; technology tends to become sooner or later commodity standard; research-intensive; science as well as industry driven; trying to satisfy ever-increasing demand for more and more performance.*
- Типичная система: много CPU/GPU, high-bandwidth memory, **low-latency interconnects**, parallel storage, schedulers, оптимизированные численные библиотеки.
  - EN: *Typical systems combine many CPU/GPU compute units, high-bandwidth memory, low-latency interconnects, parallel storage, schedulers and optimised numerical libraries.*

## Примеры суперкомпьютеров и clusters
- IBM Blue Gene (Mira, Argonne): #3 в TOP500 (июнь 2012), #24 (июнь 2019).
- **Computer cluster** — набор похожих вычислительных узлов, соединённых быстрой сетью. Первые — **Beowulf clusters** (проект NASA 1993–94; название от древнеанглийского эпоса).
  - EN: *Computer clusters: set of similar computing nodes connected with fast interconnecting network. First the systems were called Beowulf clusters - after a NASA project.*
- Современная архитектура: **LUMI** (Эстония — член консорциума; №11 в списке июня 2026).
  - EN: *Estonia is a LUMI consortium member.*

## TOP500
- Рейтинг суперкомпьютеров по **HPL (Linpack)**: Rmax, Rpeak, power; статистика (performance development, over time, treemaps).
  - EN: *TOP500 ranks supercomputers by the HPL (Linpack) benchmark and reports Rmax, Rpeak and power.* **[доп.]**
- In-class exercise 2: для системы из TOP10 — rank/site/application, CPU/GPU + interconnect, cores, Rmax, Rpeak, power, **Rmax/Rpeak**, архитектурный trade-off, **почему HPL rank не предсказывает производительность для любого приложения** (HPL — плотная линейная алгебра, compute-bound; реальные приложения часто memory/communication-bound).
  - EN: *Explain why its HPL rank may not predict performance for every application.*
  - EN: *HPL is dense linear algebra and compute-bound, while many real applications are memory-bound or communication-bound.* **[доп.]**
