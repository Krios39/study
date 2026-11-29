# Лекция 09: Domain Decomposition Method

Слайды: lecture-slides.pdf, стр. 160–175

## Контекст
- **Domain decomposition** — data decomposition больших научных и инженерных задач: физическая область (mesh) делится на подобласти (subdomains), каждая — на свой процессор. Применяется как метод решения линейных систем со **sparse matrices** (примеры: CFD, нефтяные пласты, обтекание самолёта и т.п.).
  - EN: *Data decomposition of large scientific and engineering problems: Domain Decomposition Method for solving linear systems with sparse matrices.*

## Решение больших разреженных (sparse) линейных систем $Ax = b$
**Serial direct solvers** (относительная стоимость этапов):
- анализ для лучшего упорядочивания неизвестных (ordering) — ~100 time units;
- sparse **LU-factorisation** — ~10 time units;
- решение треугольных систем — ~1 time unit.
  - EN: *Serial solvers: direct solvers — analysis for best ordering of unknowns (typically 100 time units), sparse LU-factorisation (10 time units), solving corresponding triangular systems (1 time unit).*

**Serial iterative methods**: Gauss-Seidel; **Conjugate Gradient (CG)**; **GMRES** (General Minimal RESidual).

EN: *Serial solvers: iterative methods, e.g. Gauss-Seidel method, Conjugate Gradient (CG) method, General Minimal RESidual (GMRES) method.*

**Parallel solvers**:
- direct — например, **MUMPS**;
- iterative — самые эффективные основаны на **Krylov subspace methods**: **PCG** (Preconditioned CG), **PGMRES**, **FGMRES** (Flexible PGMRES).
  - EN: *Iterative parallel solvers — most efficient ones based on Krylov subspace methods: Preconditioned CG (PCG) method, Preconditioned GMRES (PGMRES), Flexible PGMRES (FGMRES).*
- Для больших задач нужны **хорошие preconditioners** и параллелизация ⇒ **domain decomposition preconditioner techniques**.
  - EN: *For large problems good preconditioners are needed; Parallelisation! — Domain Decomposition preconditioner techniques.*

## Classical alternating Schwarz method
- **Hermann Amandus Schwarz, 1870**. Решал уравнение Пуассона (Poisson equation) spectral method — доступно только на **регулярных** областях (regular domains: круг, прямоугольник), поэтому сложную область представил как объединение двух **перекрывающихся** (overlapping) регулярных: $\Omega_1$ (круг) и $\Omega_2$ (прямоугольник); $\Gamma_1$ — часть границы $\Omega_1$ внутри $\Omega_2$, $\Gamma_2$ — часть границы $\Omega_2$ внутри $\Omega_1$.
  - EN: *Classical Alternating Schwarz method: Hermann Amandus Schwarz, 1870, solving Poisson equation using spectral method — available only on regular domains.*
- **Alternating iterative process** (также **multiplicative overlapping Schwarz method**), итерация $n$:
  $$-\nabla^2 u_1^n = f_1 \text{ в } \Omega_1,\quad u_1^n = g \text{ на } \partial\Omega_1\setminus\Gamma_1,\quad u_1^n = u_2^{n-1}|_{\Gamma_1} \text{ на } \Gamma_1$$
  $$-\nabla^2 u_2^n = f_2 \text{ в } \Omega_2,\quad u_2^n = g \text{ на } \partial\Omega_2\setminus\Gamma_2,\quad u_2^n = u_1^{n}|_{\Gamma_2} \text{ на } \Gamma_2$$
  - EN: *Alternating iterative process, called also multiplicative overlapping Schwarz method.*
- Подобласти решаются **по очереди** (multiplicative) — каждая использует свежее граничное значение от другой.

## Почему iterative методы и зачем preconditioner
- Для больших sparse систем iterative методы лучше из-за **memory restrictions** и **sparsity**.
  - EN: *Solving large systems with sparse matrices: iterative methods are the best due to memory restrictions and sparsity of the matrices.*
- Но скорость сходимости (convergence rate) зависит от **спектра** (spectrum, распределения eigenvalues) матрицы.
  - EN: *But iterative methods' convergence rate depends on spectrum (eigenvalue distribution) of the matrices.*
- Пример: $N = 10^6$ ⇒ число итераций порядка $N$ — 1 миллион итераций, слишком много ⇒ решение: **preconditioner**.
  - EN: *If, e.g. the system dimension is N = 10^6, the number of iterations would be of order N — 1 million iterations, way too many! Solution: to use a preconditioner.*
- **Eigenvalues**: скаляры $\lambda$, для которых $\exists x \ne 0$: $Ax = \lambda x$ (A лишь масштабирует eigenvector); корни характеристического уравнения (characteristic equation) $\det(A - \lambda I) = 0$ ($A - \lambda I$ singular).
  - EN: *Eigenvalues of a square matrix A are the special scalars λ for which there exists a nonzero vector x (called an eigenvector) satisfying Ax = λx; applying A to x simply scales the vector by λ without changing its direction.*
  - EN: *Equivalently, eigenvalues are the roots of the characteristic equation det(A − λI) = 0, which ensures that A − λI is singular (non-invertible).*

## Preconditioners
- Вместо $Ax = b$ решаем $M^{-1}Ax = M^{-1}b$.
  - EN: *Instead of solving Ax = b, solve M⁻¹Ax = M⁻¹b.*
- Как выбрать $M$:
  - A. задача $Mz = r$ должна **легко решаться**;
  - B. $B = M^{-1}A$ должна быть **лучше обусловлена** (better conditioned), чем $A$: $\kappa_2(B) < \kappa_2(A)$, где **condition number** $\kappa_2$ = {largest eigenvalue}/{smallest eigenvalue}.
  - EN: *How to choose a preconditioner? A. Problem Mz = r being easy to solve; B. Matrix B = M⁻¹A being better conditioned than A, meaning that κ₂(B) < κ₂(A), where κ₂ — condition number = {largest eigenvalue}/{smallest eigenvalue}.*
- Крайние случаи: $M = I$ (решать легко, но улучшения нет) и $M = A$ (идеальная обусловленность, но решать $Mz=r$ так же трудно, как исходную задачу). Хороший preconditioner — компромисс.
  - EN: *In extreme cases: M = I, M = A.*
  - EN: *M = I is trivial to apply but does not improve conditioning; M = A gives perfect conditioning but Mz = r is as hard as the original problem, so a good preconditioner is a compromise.* **[доп.]**

## Пример: FEM для уравнения Пуассона
- **Poisson equation**: $-\Delta u(\mathbf{x}) = f(\mathbf{x})\ \forall \mathbf{x}\in\Omega$, $u(\mathbf{x}) = g(\mathbf{x})\ \forall \mathbf{x}\in\Gamma$; $\Delta u = \frac{\partial^2 u}{\partial x^2} + \frac{\partial^2 u}{\partial y^2}$.
- $u$ — например, температура, электромагнитный потенциал, прогиб упругой мембраны, закреплённой на границе, под поперечной нагрузкой.
  - EN: *u can be for example temperature, electro-magnetic potential, displacement of an elastic membrane fixed at the boundary under a transversal load of intensity f.*
- На единичном квадрате (unit square): $-u_{xx} - u_{yy} = f$, $0 \le x, y \le 1$.
- **Variational formulation**: $V_h$ — пространство кусочно-линейных функций на $\Omega$, нулевых на $\Gamma$, со значениями во внутренних узлах. Найти $u_h \in V_h$:
  $$a(u_h, v) = (f, v)\quad \forall v \in V_h,\qquad a(u,v) = \int_\Omega \nabla u\cdot\nabla v\,dx$$
  - EN: *Variational formulation: Vh — space of piecewise linear functions on Ω with zero on Γ and values defined on inner nodes. Discretised problem: find uh ∈ Vh such that a(uh, v) = (f, v) for all v ∈ Vh.*
- Тестовые функции — **hat-functions** $\varphi_i$: $\varphi_i(x_i) = 1$, $\varphi_i(x_j) = 0$ при $j \ne i$; требуем выполнения (1) для каждого $v = \varphi_i$, $i = 1..N$ ⇒ линейная система.
  - EN: *In FEM the equation (1) needs to be satisfied on a set of testfunctions (called also hat-functions) φi, and it is demanded that (1) is satisfied with each v = φi (i = 1, ..., N); as a result, a matrix of the linear equations is obtained.*
- Для регулярной сетки — $n^2\times n^2$ **Laplace matrix** (блочно-трёхдиагональная):
  $$A = \begin{bmatrix} B & -I & & \\ -I & B & \ddots & \\ & \ddots & \ddots & -I \\ & & -I & B\end{bmatrix},\quad B = \begin{bmatrix} 4 & -1 & & \\ -1 & 4 & \ddots & \\ & \ddots & \ddots & -1 \\ & & -1 & 4\end{bmatrix}$$
  (5-point stencil: 4 на диагонали, −1 для соседей.)
  - EN: *In regular domain case the n²×n² Laplace's matrix has form A = tridiag(−I, B, −I), B = tridiag(−1, 4, −1).*

## Preconditioned Conjugate Gradient (PCG)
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
- $M = I$ ⇒ обычный **CG**; CG сходится только для **symmetric** $A$ (точнее symmetric positive definite).
  - EN: *If M = I ⇒ CG (without preconditioning), converges only in case of symmetric matrix A.*
- В **PCG** применение $M^{-1}$ тоже должно быть **symmetric**.
  - EN: *Preconditioned CG method (PCG): application of M⁻¹ needs to be symmetric as well.*

### Параллелизация PCG
| Операция | Параллелизация |
|---|---|
| **matrix-vector** $q = Ap$ | параллельная версия операции (обмен граничными значениями между соседними подобластями) |
| **dot product** | параллелизуема (локальные суммы), но требует **all-to-all communication** (global reduction) |
| **preconditioner solve** $Mz = r$ | нужен подходящий $M$: **symmetric**, **допускающий параллелизацию**, **легко решаемый** |
| axpy-обновления $x$, $r$, $p$ | локальные, без коммуникации |

EN: *Matrix-vector operation — parallel version of the operation; dot product — parallelizable, all-to-all communication; preconditioner solve — suitable M needed: symmetric, allowing parallelization, easy to solve.*

- Вопрос: какие операции можно реализовать со скрытием коммуникации за вычислениями? — matrix-vector (non-blocking обмен границами, пока считаются внутренние точки; см. лекцию 4 «overlapping communication and computations»).
  - EN: *Which of the above operations can be implemented with hiding communication behind computations?*

## Block-Jacobi method
- $A = \begin{bmatrix} A_{11} & A_{12} \\ A_{21} & A_{22}\end{bmatrix}$ (две подобласти $\Omega_1$, $\Omega_2$ без перекрытия).
- Preconditioner $M = \operatorname{diag}(M_1, M_2)$, например $M_1 = A_{11}^{-1}$, $M_2 = A_{22}^{-1}$ — блоки решаются независимо (параллельно).
  - EN: *Block-Jacobi method: take M1 and M2 as preconditioners for matrix A diagonal blocks A11 and A22, for example M1 = A11⁻¹, M2 = A22⁻¹.*
- **Но всё ещё $\kappa_2(B) \sim \kappa_2(A)$** — обусловленность почти не улучшается.
  - EN: *But still, κ₂(B) ~ κ₂(A).*

## One-level Additive Schwarz preconditioner
- $N$ (или $P$) **перекрывающихся** подобластей (overlapping subdomains; пример: 3×3 = 9 подобластей $\Omega_1..\Omega_9$).
  - EN: *Multiple subdomain case: N overlapping subdomains.*
- **Restriction operator** $R_i$ — матрица, которая из глобального вектора $\mathbf{x}$ выбирает компоненты подобласти $\Omega_i$: $\mathbf{x}_i = R_i\mathbf{x}$. $R_i^T$ — продолжение обратно (нулями).
  - EN: *Restriction operator Ri — matrix applied to global vector x returns components xi = Ri x belonging to subdomain i.*
- Локальная матрица $A_i = R_i A R_i^T$; $A_i^{-1}$ — **i-th subdomain solve**.
  $$M_i^{-1} \stackrel{def}{=} R_i^T (R_i A R_i^T)^{-1} R_i,\quad i = 1..P$$
  $$M_{1AS}^{-1} \stackrel{def}{=} \sum_{i=1}^{P} M_i^{-1}$$
  - EN: *One-level Additive Schwarz preconditioner. Denote: Ri — restriction operator, Ai⁻¹ — i-th subdomain solve.*
- **Additive** — все подобласти решаются **одновременно/независимо** (параллельно), затем результаты **складываются на перекрытиях** (в отличие от multiplicative — последовательно).
  - EN: *Additive Schwarz method: subdomain solves; after the solves — adding up the values on overlaps!*
- Subdomain solvers — **exact** или **inexact**; типичные inexact: (symmetric) **Gauss-Seidel**, **ILU** (Incomplete LU-factorization).
  - EN: *Subdomain solvers — exact or inexact. Typical inexact solvers: (symmetric) Gauss-Seidel method, Incomplete LU-factorization (ILU).*
- Для CG **symmetry $M^{-1}$ — обязательное условие** (поэтому symmetric Gauss-Seidel).
  - EN: *In case of CG — symmetry of M⁻¹ — prerequisite!*
- Пример на слайде: регулярная 2D сетка, $P = p^2$ подобластей; при $p = 3$ — 9 подобластей ($P_0..P_8$), каждая решает свою подзадачу, значения на overlaps суммируются.

## Multilevel (two-level) methods — coarse grid
- Одноуровневый метод передаёт информацию только между соседями ⇒ с ростом числа подобластей сходимость ухудшается; **coarse grid** обеспечивает глобальный обмен информацией.
  - EN: *A one-level method exchanges information only between neighbouring subdomains, so convergence degrades as the number of subdomains grows; the coarse grid provides global exchange of information.* **[доп.]**
- **Interpolation operator** $R_0^T$ — линейно (билинейно) интерполирует значения с coarse grid на узлы fine grid; **restriction** $R_0$ — его транспонированный.
  - EN: *Restriction operator R0 is defined as transpose operator of interpolation operator R0ᵀ interpolating linearly (or bilinearly) values on coarse grid to fine grid nodes.*
- **Coarse grid matrix** $A_0$: собирается аналитически или по формуле $A_0 = R_0 A R_0^T$.
  $$M_0^{-1} \stackrel{def}{=} R_0^T A_0^{-1} R_0 = R_0^T (R_0 A R_0^T)^{-1} R_0$$
  - EN: *Coarse grid matrix A0 assembled analytically or through formula A0 = R0 A R0ᵀ.*
- **Two-level Additive Schwarz**:
  $$M_{2AS}^{-1} = \sum_{i=0}^{P} M_i^{-1}$$
  (сумма с $i=0$ — добавлен coarse-grid term.)
  - EN: *Two-level Additive Schwarz method defined as M⁻¹ = Σ_{i=0..P} Mi⁻¹.*
- **Требования к coarse grid**:
  - покрывать все узлы fine grid;
  - каждая ячейка coarse grid должна содержать узлы fine grid;
  - при неравномерной плотности fine grid coarse grid должна адаптироваться по числу узлов в ячейке.
  - EN: *Requirements to the coarse grid: coarse grid should cover all the fine grid nodes; each coarse grid cell must contain fine grid nodes; if fine grid is with uneven density, coarse grid must adapt according to the fine grid in terms of nodes numbers in each cell.*

## In-class exercise 9
- Интерактивное приложение «DD Schwarz Lab» (domain decomposition learning explorer) — оценка учебного материала.
