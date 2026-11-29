# Карточки — Лекция 02: Motivation for parallel computing and HPC

<details>
<summary><b>Q:</b> Дайте определение High-Performance Computing (HPC) по слайдам. / *Define High-Performance Computing (HPC).*</summary>

HPC — использование parallel algorithms, system software и computing hardware для решения computationally или data-intensive задач **в рамках ограничений по времени, энергии или стоимости**.

**EN:** High-performance computing is the use of parallel algorithms, system software and computing hardware to solve computationally or data-intensive problems within constraints of time, energy or cost.

</details>

<details>
<summary><b>Q:</b> Почему симулируют, а не проводят реальный эксперимент? (5 причин) / *Why simulate rather than perform a real experiment? (5 reasons)*</summary>

1. Inaccessible / non-repeatable (слияние чёрных дыр, недра Земли)
2. Dangerous / destructive (краш-тесты, взрывы, аварии реакторов)
3. Ethically constrained (пациенты, экосистемы)
4. Too expensive (самолёты, корабли, offshore-структуры)
5. Too slow / too fast to observe (геология, климат, молекулы)

**EN:** A real experiment may be inaccessible or non-repeatable (black-hole mergers, Earth's interior), dangerous or destructive (crashes, explosions, severe reactor accidents), ethically constrained (treatments on patients), too expensive (aircraft, ships, offshore structures), or too slow or too fast to observe directly (geology, climate, molecular motion).

</details>

<details>
<summary><b>Q:</b> Почему симуляции требуют HPC? (6 причин) / *Why does the simulation require HPC? (6 reasons)*</summary>

Scale and resolution (миллиарды неизвестных); deadline (результат нужен вовремя); ensembles and uncertainty (много прогонов); optimisation (много вариантов дизайна); data volume and velocity; multiphysics and multiscale coupling.

**EN:** Scale and resolution: billions of cells, particles or unknowns; deadline: the result is useful only if delivered in time; ensembles and uncertainty: tens or thousands of related simulations; optimisation: evaluate many candidate designs or parameters; data volume and velocity; multiphysics and multiscale coupling.

</details>

<details>
<summary><b>Q:</b> Назовите применения HPC за пределами научной симуляции. / *Name applications of HPC beyond scientific simulation.*</summary>

Oil industry (reservoir simulation), Monte Carlo risk analysis и option pricing, global economy, автопром, авиация; LLMs, computer security (сетевые атаки), cryptography, проектирование/обучение/верификация autonomous и embedded систем.

**EN:** Commercial applications: oil industry reservoir simulation, Monte Carlo risk analysis and option pricing, global economy modelling, car industry, aviation. In computer systems: Large Language Models, computer security (discovery of network attacks), cryptography, HPC-assisted design, training and verification of autonomous and embedded systems - data, security and AI.

</details>

<details>
<summary><b>Q:</b> Перечислите приставки FLOPS от Giga до Yotta с показателями степени. / *List the FLOPS prefixes from Giga to Yotta with their exponents.*</summary>

Giga $10^9$, Tera $10^{12}$, Peta $10^{15}$, Exa $10^{18}$, Zetta $10^{21}$, Yotta $10^{24}$ FLOP/s. Лидер TOP500 2026 — уровень Exa.

**EN:** Giga $10^9$ (desktop computer), Tera $10^{12}$ ([past] supercomputers / modern desktop GPUs), Peta $10^{15}$ (fastest clusters), Exa $10^{18}$ (TOP500 leader), Zetta $10^{21}$ (next step), Yotta $10^{24}$ (further goal).

</details>

<details>
<summary><b>Q:</b> Прогноз погоды для Европы: сколько meshpoints при объёме $5000\times4000\times20$ км³, шаге 1 км по xy и 0.1 км по z? / *Weather forecast for Europe: how many meshpoints?*</summary>

10 ячеек на км³ ⇒ $5000\cdot4000\cdot20\cdot10 = 4\cdot10^9$ meshpoints.

**EN:** With stepsize 1 km in the xy-plane and 0.1 km in the z-direction there are 10 grid cells per km³, so $5000\cdot4000\cdot20\cdot10 = 4\cdot10^9$ meshpoints.

</details>

<details>
<summary><b>Q:</b> Прогноз на 48 ч с шагом 1 мин, ~1000 flop на точку за шаг, $4\cdot10^9$ точек. Сколько всего flop и сколько времени на 1 GFLOP/s и на 1 TFLOP/s? / *How many flops in total, and how long on a GFLOP/s and a TFLOP/s computer?*</summary>

$4\cdot10^9\cdot(48\cdot60)\cdot10^3 = 1.152\cdot10^{16}$ flop.
- GFLOP/s: $1.152\cdot10^7$ с ≈ **133 дня**
- TFLOP/s: $1.152\cdot10^4$ с ≈ **3.2 часа**

**EN:** $4\cdot10^9$ meshpoints × 48·60 timesteps × $10^3$ flop = $1.152\cdot10^{16}$ flop. On a GFLOP/s computer this is $1.152\cdot10^7$ seconds ≈ 133 days, but with TFLOP/s it is $1.152\cdot10^4$ seconds ≈ 3.2 hours.

</details>

<details>
<summary><b>Q:</b> Как изменится время прогноза (3.2 ч на TFLOP/s), если шаг по xy уменьшить до 0.1 км, а шаг по времени — до 10 с? / *How does the time change if the xy stepsize is 0.1 km and the timestep 10 s?*</summary>

Точек ×100 (по x и y в 10 раз), шагов по времени ×6 ⇒ работа ×600 ⇒ $3.2\cdot600 = 1920$ ч ≈ **80 дней**.

**EN:** Reducing the mesh stepsize to 0.1 km in xy-directions and the timestep to 10 seconds makes the total time grow from 3.2 hours to 80 days. The needs of science and technology grow faster than available possibilities.

</details>

<details>
<summary><b>Q:</b> Что такое GraphCast и заменил ли AI HPC в прогнозе погоды? / *What is GraphCast, and has AI eliminated the need for HPC in weather forecasting?*</summary>

GraphCast (Lam et al., 2023) — learned message passing на multiresolution spherical graph. Он **дополняет** PDE-расчёт; ECMWF с 2025 запускает AI-модель AIFS параллельно с физической IFS. HPC по-прежнему нужен (обучение, физические модели).

**EN:** GraphCast performs learned message passing on a multiresolution spherical graph; it complements the PDE calculation. ECMWF has operated its AIFS model alongside the traditional physics-based IFS, so HPC is still needed.

</details>

<details>
<summary><b>Q:</b> Почему «every computer is a parallel computer»? Причины перехода к параллелизму. / *Every computer is a parallel computer - why?*</summary>

- Невозможно дальше поднимать частоты processor и memory.
- Power consumption растёт с частотой, energy efficiency падает.
- Параллелизм даёт больший throughput и performance per watt при power-limited frequency scaling.

**EN:** It is impossible to increase frequencies of processor and memory; power consumption rises with processor frequency while energy efficiency decreases; parallelism provides greater throughput and performance per watt when frequency scaling is power-limited.

</details>

<details>
<summary><b>Q:</b> Назовите четыре уровня параллелизма в современном компьютере. / *Name the four levels of parallelism.*</summary>

1. Instruction-level
2. SIMD / data-level
3. Core-level
4. Node-level

**EN:** Four levels of parallelism: instruction-level, SIMD/data-level, core-level and node-level parallelism.

</details>

<details>
<summary><b>Q:</b> Перечислите типичные компоненты HPC-системы. / *List the typical components of an HPC system.*</summary>

Много CPU/GPU compute units, high-bandwidth memory, low-latency interconnects, parallel storage, schedulers, оптимизированные численные библиотеки.

**EN:** Typical systems combine many CPU/GPU compute units, high-bandwidth memory, low-latency interconnects, parallel storage, schedulers and optimised numerical libraries.

</details>

<details>
<summary><b>Q:</b> Что такое computer cluster и Beowulf cluster? / *What is a computer cluster and a Beowulf cluster?*</summary>

Cluster — набор похожих вычислительных узлов, соединённых быстрой сетью. Beowulf clusters — первые такие системы из commodity-узлов (проект NASA, 1993–94).

**EN:** A computer cluster is a set of similar computing nodes connected with a fast interconnecting network. First the systems were called Beowulf clusters, after a NASA project.

</details>

<details>
<summary><b>Q:</b> Что такое TOP500 и по какому бенчмарку составляется? / *What is TOP500 and which benchmark is it based on?*</summary>

Рейтинг 500 самых быстрых суперкомпьютеров по **HPL (High Performance Linpack)**: Rmax (достигнутая), Rpeak (пиковая), энергопотребление.

**EN:** TOP500 is the list of the 500 fastest supercomputers, ranked by the HPL (High Performance Linpack) benchmark; it reports Rmax (achieved), Rpeak (theoretical peak) and power. **[доп.]**

</details>

<details>
<summary><b>Q:</b> Почему место системы в рейтинге HPL может не предсказывать её производительность на любом приложении? / *Why may the HPL rank not predict performance for every application?*</summary>

HPL — плотная линейная алгебра, compute-bound, с высоким переиспользованием данных. Многие реальные приложения memory-bound или communication-bound (sparse, irregular), поэтому Rmax для них не показателен (отсюда HPCG, Graph500 и др.).

**EN:** HPL is dense linear algebra: compute-bound with high data reuse. Many real applications are memory-bound or communication-bound (sparse, irregular), so Rmax does not represent their performance. **[доп.]**

</details>

<details>
<summary><b>Q:</b> Что показывает отношение Rmax/Rpeak? / *What does the ratio Rmax/Rpeak show?*</summary>

Долю пиковой теоретической производительности, реально достигнутую на HPL, то есть эффективность системы на этом бенчмарке.

**EN:** Rmax/Rpeak is the fraction of the theoretical peak performance actually achieved on HPL, i.e. the efficiency of the system on this benchmark. **[доп.]**

</details>

<details>
<summary><b>Q:</b> Какой суперкомпьютер связан с Эстонией и какое у него место? / *Which supercomputer is connected to Estonia, and what is its rank?*</summary>

**LUMI** — Эстония член консорциума LUMI; в списке TOP500 июня 2026 — №11.

**EN:** Estonia is a LUMI consortium member, and LUMI is currently No. 11 in the June 2026 list.

</details>
