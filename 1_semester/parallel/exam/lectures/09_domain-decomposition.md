# Лекция 09: Метод декомпозиции области (domain decomposition method)

Слайды: lecture-slides.pdf, стр. 160–175

## Контекст
- **Декомпозиция области** (domain decomposition) — декомпозиция по данным (data decomposition) больших научных и инженерных задач: физическая область (сетка, mesh) делится на подобласти (subdomains), каждая — на свой процессор. Применяется как метод решения линейных систем с **разреженными матрицами** (sparse matrices; примеры: вычислительная гидродинамика (CFD), нефтяные пласты, обтекание самолёта и т.п.).
  - EN: *Data decomposition of large scientific and engineering problems: Domain Decomposition Method for solving linear systems with sparse matrices.*

## Решение больших разреженных линейных систем (sparse linear systems) $Ax = b$
**Последовательные прямые методы** (serial direct solvers; относительная стоимость этапов):
- анализ для лучшего упорядочивания неизвестных (ordering) — ~100 единиц времени;
- разреженное **LU-разложение** (LU-factorisation) — ~10 единиц времени;
- решение треугольных систем — ~1 единица времени.
  - EN: *Serial solvers: direct solvers — analysis for best ordering of unknowns (typically 100 time units), sparse LU-factorisation (10 time units), solving corresponding triangular systems (1 time unit).*

**Последовательные итерационные методы** (serial iterative methods): метод Гаусса — Зейделя (Gauss-Seidel); **метод сопряжённых градиентов** (Conjugate Gradient, CG); **GMRES** (обобщённый метод минимальных невязок, General Minimal RESidual).

EN: *Serial solvers: iterative methods, e.g. Gauss-Seidel method, Conjugate Gradient (CG) method, General Minimal RESidual (GMRES) method.*

**Параллельные методы решения** (parallel solvers):
- прямые — например, **MUMPS**;
- итерационные — самые эффективные основаны на **методах подпространств Крылова** (Krylov subspace methods): **PCG** (CG с предобуславливанием, Preconditioned CG), **PGMRES**, **FGMRES** (гибкий PGMRES, Flexible PGMRES).
  - EN: *Iterative parallel solvers — most efficient ones based on Krylov subspace methods: Preconditioned CG (PCG) method, Preconditioned GMRES (PGMRES), Flexible PGMRES (FGMRES).*
- Для больших задач нужны **хорошие предобуславливатели** (preconditioners) и распараллеливание ⇒ **методы предобуславливания на основе декомпозиции области** (domain decomposition preconditioner techniques).
  - EN: *For large problems good preconditioners are needed; Parallelisation! — Domain Decomposition preconditioner techniques.*

## Классический альтернирующий метод Шварца (classical alternating Schwarz method)
- **Hermann Amandus Schwarz, 1870**. Решал уравнение Пуассона (Poisson equation) спектральным методом (spectral method), который применим только на **регулярных** областях (regular domains: круг, прямоугольник), поэтому сложную область представил как объединение двух **перекрывающихся** (overlapping) регулярных: $\Omega_1$ (круг) и $\Omega_2$ (прямоугольник); $\Gamma_1$ — часть границы $\Omega_1$ внутри $\Omega_2$, $\Gamma_2$ — часть границы $\Omega_2$ внутри $\Omega_1$.
  - EN: *Classical Alternating Schwarz method: Hermann Amandus Schwarz, 1870, solving Poisson equation using spectral method — available only on regular domains.*
- **Альтернирующий итерационный процесс** (alternating iterative process; также **мультипликативный метод Шварца с перекрытием**, multiplicative overlapping Schwarz method), итерация $n$:
  $$-\nabla^2 u_1^n = f_1 \text{ в } \Omega_1,\quad u_1^n = g \text{ на } \partial\Omega_1\setminus\Gamma_1,\quad u_1^n = u_2^{n-1}|_{\Gamma_1} \text{ на } \Gamma_1$$
  $$-\nabla^2 u_2^n = f_2 \text{ в } \Omega_2,\quad u_2^n = g \text{ на } \partial\Omega_2\setminus\Gamma_2,\quad u_2^n = u_1^{n}|_{\Gamma_2} \text{ на } \Gamma_2$$
  - EN: *Alternating iterative process, called also multiplicative overlapping Schwarz method.*
- Подобласти решаются **по очереди** (мультипликативно) — каждая использует свежее граничное значение от другой.

## Почему итерационные методы и зачем предобуславливатель
- Для больших разреженных систем итерационные методы (iterative methods) лучше из-за **ограничений по памяти** (memory restrictions) и **разреженности** (sparsity).
  - EN: *Solving large systems with sparse matrices: iterative methods are the best due to memory restrictions and sparsity of the matrices.*
- Но скорость сходимости (convergence rate) зависит от **спектра** матрицы (spectrum — распределения собственных значений, eigenvalues).
  - EN: *But iterative methods' convergence rate depends on spectrum (eigenvalue distribution) of the matrices.*
- Пример: $N = 10^6$ ⇒ число итераций порядка $N$ — 1 миллион итераций, слишком много ⇒ решение: **предобуславливатель** (preconditioner).
  - EN: *If, e.g. the system dimension is N = 10^6, the number of iterations would be of order N — 1 million iterations, way too many! Solution: to use a preconditioner.*
- **Собственные значения**: скаляры $\lambda$, для которых $\exists x \ne 0$: $Ax = \lambda x$ (A лишь масштабирует собственный вектор, eigenvector); корни характеристического уравнения (characteristic equation) $\det(A - \lambda I) = 0$ ($A - \lambda I$ вырождена, singular).
  - EN: *Eigenvalues of a square matrix A are the special scalars λ for which there exists a nonzero vector x (called an eigenvector) satisfying Ax = λx; applying A to x simply scales the vector by λ without changing its direction.*
  - EN: *Equivalently, eigenvalues are the roots of the characteristic equation det(A − λI) = 0, which ensures that A − λI is singular (non-invertible).*

## Предобуславливатели (preconditioners)
- Вместо $Ax = b$ решаем $M^{-1}Ax = M^{-1}b$.
  - EN: *Instead of solving Ax = b, solve M⁻¹Ax = M⁻¹b.*
- Как выбрать $M$:
  - A. задача $Mz = r$ должна **легко решаться**;
  - B. $B = M^{-1}A$ должна быть **лучше обусловлена** (better conditioned), чем $A$: $\kappa_2(B) < \kappa_2(A)$, где **число обусловленности** (condition number) $\kappa_2$ = {наибольшее собственное значение}/{наименьшее собственное значение}.
  - EN: *How to choose a preconditioner? A. Problem Mz = r being easy to solve; B. Matrix B = M⁻¹A being better conditioned than A, meaning that κ₂(B) < κ₂(A), where κ₂ — condition number = {largest eigenvalue}/{smallest eigenvalue}.*
- Крайние случаи: $M = I$ (решать легко, но улучшения нет) и $M = A$ (идеальная обусловленность, но решать $Mz=r$ так же трудно, как исходную задачу). Хороший предобуславливатель — компромисс.
  - EN: *In extreme cases: M = I, M = A.*
  - EN: *M = I is trivial to apply but does not improve conditioning; M = A gives perfect conditioning but Mz = r is as hard as the original problem, so a good preconditioner is a compromise.* **[доп.]**

## Пример: метод конечных элементов (FEM) для уравнения Пуассона
- **Уравнение Пуассона** (Poisson equation): $-\Delta u(\mathbf{x}) = f(\mathbf{x})\ \forall \mathbf{x}\in\Omega$, $u(\mathbf{x}) = g(\mathbf{x})\ \forall \mathbf{x}\in\Gamma$; $\Delta u = \frac{\partial^2 u}{\partial x^2} + \frac{\partial^2 u}{\partial y^2}$.
- $u$ — например, температура, электромагнитный потенциал, прогиб упругой мембраны, закреплённой на границе, под поперечной нагрузкой.
  - EN: *u can be for example temperature, electro-magnetic potential, displacement of an elastic membrane fixed at the boundary under a transversal load of intensity f.*
- На единичном квадрате (unit square): $-u_{xx} - u_{yy} = f$, $0 \le x, y \le 1$.
- **Вариационная постановка** (variational formulation): $V_h$ — пространство кусочно-линейных функций на $\Omega$, нулевых на $\Gamma$, со значениями во внутренних узлах. Найти $u_h \in V_h$:
  $$a(u_h, v) = (f, v)\quad \forall v \in V_h,\qquad a(u,v) = \int_\Omega \nabla u\cdot\nabla v\,dx$$
  - EN: *Variational formulation: Vh — space of piecewise linear functions on Ω with zero on Γ and values defined on inner nodes. Discretised problem: find uh ∈ Vh such that a(uh, v) = (f, v) for all v ∈ Vh.*
- Тестовые функции — **функции-«шапочки»** (hat-functions) $\varphi_i$: $\varphi_i(x_i) = 1$, $\varphi_i(x_j) = 0$ при $j \ne i$; требуем выполнения (1) для каждого $v = \varphi_i$, $i = 1..N$ ⇒ линейная система.
  - EN: *In FEM the equation (1) needs to be satisfied on a set of testfunctions (called also hat-functions) φi, and it is demanded that (1) is satisfied with each v = φi (i = 1, ..., N); as a result, a matrix of the linear equations is obtained.*
- Для регулярной сетки — **матрица Лапласа** (Laplace matrix) размера $n^2\times n^2$ (блочно-трёхдиагональная):
  $$A = \begin{bmatrix} B & -I & & \\ -I & B & \ddots & \\ & \ddots & \ddots & -I \\ & & -I & B\end{bmatrix},\quad B = \begin{bmatrix} 4 & -1 & & \\ -1 & 4 & \ddots & \\ & \ddots & \ddots & -1 \\ & & -1 & 4\end{bmatrix}$$
  (пятиточечный шаблон, 5-point stencil: 4 на диагонали, −1 для соседей.)
  - EN: *In regular domain case the n²×n² Laplace's matrix has form A = tridiag(−I, B, −I), B = tridiag(−1, 4, −1).*

## Метод сопряжённых градиентов с предобуславливанием (preconditioned conjugate gradient, PCG)
```
r(0) = b - A x(0)                     # начальная невязка
for i = 1, 2, ...
    solve M z(i-1) = r(i-1)           # preconditioner solve (M^-1 — preconditioner)
    rho(i-1) = r(i-1)^T z(i-1)        # dot product
    if i == 1: p(1) = z(0)
    else:
        beta(i-1) = rho(i-1) / rho(i-2)
        p(i) = z(i-1) + beta(i-1) p(i-1)
    q(i) = A p(i)                     # matrix-vector
    alpha(i) = rho(i-1) / (p(i)^T q(i))   # dot product
    x(i) = x(i-1) + alpha(i) p(i)
    r(i) = r(i-1) - alpha(i) q(i)
    check convergence
```
- $M = I$ ⇒ обычный **CG**; CG сходится только для **симметричной** (symmetric) $A$ (точнее, симметричной положительно определённой).
  - EN: *If M = I ⇒ CG (without preconditioning), converges only in case of symmetric matrix A.*
- В **PCG** применение $M^{-1}$ тоже должно быть **симметричным**.
  - EN: *Preconditioned CG method (PCG): application of M⁻¹ needs to be symmetric as well.*

### Распараллеливание PCG
| Операция | Распараллеливание |
|---|---|
| **умножение матрицы на вектор** (matrix-vector) $q = Ap$ | параллельная версия операции (обмен граничными значениями между соседними подобластями) |
| **скалярное произведение** (dot product) | распараллеливается (локальные суммы), но требует **обмена «все со всеми»** (all-to-all communication, глобальная редукция) |
| **решение с предобуславливателем** (preconditioner solve) $Mz = r$ | нужен подходящий $M$: **симметричный**, **допускающий распараллеливание**, **легко решаемый** |
| обновления вида axpy для $x$, $r$, $p$ | локальные, без обмена данными |

EN: *Matrix-vector operation — parallel version of the operation; dot product — parallelizable, all-to-all communication; preconditioner solve — suitable M needed: symmetric, allowing parallelization, easy to solve.*

- Вопрос: какие операции можно реализовать со скрытием обмена данными за вычислениями? — умножение матрицы на вектор (неблокирующий (non-blocking) обмен границами, пока считаются внутренние точки; см. лекцию 4 «overlapping communication and computations»).
  - EN: *Which of the above operations can be implemented with hiding communication behind computations?*

## Блочный метод Якоби (block-Jacobi method)
- $A = \begin{bmatrix} A_{11} & A_{12} \\ A_{21} & A_{22}\end{bmatrix}$ (две подобласти $\Omega_1$, $\Omega_2$ без перекрытия).
- Предобуславливатель $M = \operatorname{diag}(M_1, M_2)$, например $M_1 = A_{11}^{-1}$, $M_2 = A_{22}^{-1}$ — блоки решаются независимо (параллельно).
  - EN: *Block-Jacobi method: take M1 and M2 as preconditioners for matrix A diagonal blocks A11 and A22, for example M1 = A11⁻¹, M2 = A22⁻¹.*
- **Но всё ещё $\kappa_2(B) \sim \kappa_2(A)$** — обусловленность почти не улучшается.
  - EN: *But still, κ₂(B) ~ κ₂(A).*

## Одноуровневый аддитивный предобуславливатель Шварца (one-level additive Schwarz preconditioner)
- $N$ (или $P$) **перекрывающихся** подобластей (overlapping subdomains; пример: 3×3 = 9 подобластей $\Omega_1..\Omega_9$).
  - EN: *Multiple subdomain case: N overlapping subdomains.*
- **Оператор сужения** (restriction operator) $R_i$ — матрица, которая из глобального вектора $\mathbf{x}$ выбирает компоненты подобласти $\Omega_i$: $\mathbf{x}_i = R_i\mathbf{x}$. $R_i^T$ — продолжение обратно (нулями).
  - EN: *Restriction operator Ri — matrix applied to global vector x returns components xi = Ri x belonging to subdomain i.*
- Локальная матрица $A_i = R_i A R_i^T$; $A_i^{-1}$ — **решение в $i$-й подобласти** (i-th subdomain solve).
  $$M_i^{-1} \stackrel{def}{=} R_i^T (R_i A R_i^T)^{-1} R_i,\quad i = 1..P$$
  $$M_{1AS}^{-1} \stackrel{def}{=} \sum_{i=1}^{P} M_i^{-1}$$
  - EN: *One-level Additive Schwarz preconditioner. Denote: Ri — restriction operator, Ai⁻¹ — i-th subdomain solve.*
- **Аддитивный** (additive) — все подобласти решаются **одновременно и независимо** (параллельно), затем результаты **складываются на перекрытиях** (в отличие от мультипликативного — последовательно).
  - EN: *Additive Schwarz method: subdomain solves; after the solves — adding up the values on overlaps!*
- Решатели в подобластях (subdomain solvers) — **точные** (exact) или **неточные** (inexact); типичные неточные: (симметричный) **метод Гаусса — Зейделя** (Gauss-Seidel), **ILU** (неполное LU-разложение, Incomplete LU-factorization).
  - EN: *Subdomain solvers — exact or inexact. Typical inexact solvers: (symmetric) Gauss-Seidel method, Incomplete LU-factorization (ILU).*
- Для CG **симметричность $M^{-1}$ — обязательное условие** (поэтому симметричный метод Гаусса — Зейделя).
  - EN: *In case of CG — symmetry of M⁻¹ — prerequisite!*
- Пример на слайде: регулярная двумерная сетка, $P = p^2$ подобластей; при $p = 3$ — 9 подобластей ($P_0..P_8$), каждая решает свою подзадачу, значения на перекрытиях суммируются.

## Многоуровневые (двухуровневые) методы — грубая сетка (multilevel / two-level methods, coarse grid)
- Одноуровневый метод передаёт информацию только между соседями ⇒ с ростом числа подобластей сходимость ухудшается; **грубая сетка** (coarse grid) обеспечивает глобальный обмен информацией.
  - EN: *A one-level method exchanges information only between neighbouring subdomains, so convergence degrades as the number of subdomains grows; the coarse grid provides global exchange of information.* **[доп.]**
- **Оператор интерполяции** (interpolation operator) $R_0^T$ — линейно (билинейно) интерполирует значения с грубой сетки на узлы мелкой сетки (fine grid); **оператор сужения** (restriction) $R_0$ — его транспонированный.
  - EN: *Restriction operator R0 is defined as transpose operator of interpolation operator R0ᵀ interpolating linearly (or bilinearly) values on coarse grid to fine grid nodes.*
- **Матрица грубой сетки** (coarse grid matrix) $A_0$: собирается аналитически или по формуле $A_0 = R_0 A R_0^T$.
  $$M_0^{-1} \stackrel{def}{=} R_0^T A_0^{-1} R_0 = R_0^T (R_0 A R_0^T)^{-1} R_0$$
  - EN: *Coarse grid matrix A0 assembled analytically or through formula A0 = R0 A R0ᵀ.*
- **Двухуровневый аддитивный метод Шварца** (two-level additive Schwarz):
  $$M_{2AS}^{-1} = \sum_{i=0}^{P} M_i^{-1}$$
  (сумма с $i=0$ — добавлено слагаемое грубой сетки.)
  - EN: *Two-level Additive Schwarz method defined as M⁻¹ = Σ_{i=0..P} Mi⁻¹.*
- **Требования к грубой сетке**:
  - покрывать все узлы мелкой сетки;
  - каждая ячейка грубой сетки должна содержать узлы мелкой сетки;
  - при неравномерной плотности мелкой сетки грубая сетка должна подстраиваться по числу узлов в ячейке.
  - EN: *Requirements to the coarse grid: coarse grid should cover all the fine grid nodes; each coarse grid cell must contain fine grid nodes; if fine grid is with uneven density, coarse grid must adapt according to the fine grid in terms of nodes numbers in each cell.*

## Упражнение на занятии 9 (in-class exercise 9)
- Интерактивное приложение «DD Schwarz Lab» (учебный исследователь декомпозиции области, domain decomposition learning explorer) — оценка учебного материала.
