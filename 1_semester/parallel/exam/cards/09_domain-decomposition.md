# Карточки — Лекция 09: Domain Decomposition Method

<details>
<summary><b>Q:</b> Что такое domain decomposition? / *What is domain decomposition?*</summary>

Data decomposition больших научных/инженерных задач: физическая область (mesh) делится на подобласти, каждая обрабатывается своим процессором. Используется как метод (preconditioner) для решения линейных систем со sparse matrices.

**EN:** Domain decomposition is data decomposition of large scientific and engineering problems: the domain is split into subdomains, each handled by its own processor. The Domain Decomposition Method is used for solving linear systems with sparse matrices, as domain decomposition preconditioner techniques.

</details>

<details>
<summary><b>Q:</b> Назовите этапы serial direct solver для sparse систем и их относительную стоимость. / *Name the stages of a serial direct solver for sparse systems and their relative cost.*</summary>

Анализ/ordering неизвестных (~100 time units) → sparse LU-factorisation (~10) → решение треугольных систем (~1).

**EN:** Analysis for best ordering of unknowns (typically 100 time units), then sparse LU-factorisation (10 time units), then solving corresponding triangular systems (1 time unit).

</details>

<details>
<summary><b>Q:</b> Какие serial и parallel solvers упоминаются для sparse систем? / *Which serial and parallel solvers are mentioned for sparse systems?*</summary>

- Serial iterative: Gauss-Seidel, CG, GMRES.
- Parallel direct: MUMPS.
- Parallel iterative: Krylov subspace methods — PCG, PGMRES, FGMRES; для больших задач нужны хорошие preconditioners → domain decomposition preconditioners.

**EN:** Serial iterative methods: Gauss-Seidel, Conjugate Gradient (CG), General Minimal RESidual (GMRES). Parallel solvers: direct solvers, e.g. MUMPS, and iterative parallel solvers, the most efficient ones based on Krylov subspace methods: PCG, PGMRES, FGMRES. For large problems good preconditioners are needed — Domain Decomposition preconditioner techniques.

</details>

<details>
<summary><b>Q:</b> Почему для больших sparse систем предпочитают iterative методы и в чём их проблема? / *Why are iterative methods preferred for large sparse systems, and what is their problem?*</summary>

Из-за memory restrictions и sparsity (direct методы дают fill-in). Проблема: скорость сходимости зависит от спектра (eigenvalues) матрицы; при $N = 10^6$ может потребоваться ~$N$ итераций. Решение — preconditioner.

**EN:** Iterative methods are the best due to memory restrictions and sparsity of the matrices. But their convergence rate depends on the spectrum (eigenvalue distribution) of the matrices: for N = 10^6 the number of iterations would be of order N. Solution: to use a preconditioner.

</details>

<details>
<summary><b>Q:</b> Что такое eigenvalue и eigenvector? / *What are an eigenvalue and an eigenvector?*</summary>

$\lambda$ и $x \ne 0$ такие, что $Ax = \lambda x$ — A лишь масштабирует $x$. Eigenvalues — корни $\det(A - \lambda I) = 0$.

**EN:** Eigenvalues of a square matrix A are the special scalars λ for which there exists a nonzero vector x (an eigenvector) satisfying Ax = λx; applying A to x simply scales it by λ. Equivalently, eigenvalues are the roots of the characteristic equation det(A − λI) = 0.

</details>

<details>
<summary><b>Q:</b> Что такое preconditioning и как выбрать preconditioner $M$? / *What is preconditioning and how to choose a preconditioner $M$?*</summary>

Вместо $Ax=b$ решать $M^{-1}Ax = M^{-1}b$. Требования: (A) $Mz = r$ легко решать; (B) $B = M^{-1}A$ лучше обусловлена: $\kappa_2(B) < \kappa_2(A)$.

**EN:** Instead of solving Ax = b, solve M⁻¹Ax = M⁻¹b. How to choose a preconditioner: A. problem Mz = r being easy to solve; B. matrix B = M⁻¹A being better conditioned than A, meaning that κ₂(B) < κ₂(A).

</details>

<details>
<summary><b>Q:</b> Что такое condition number $\kappa_2$ (по слайдам)? / *What is the condition number $\kappa_2$ (per the slides)?*</summary>

$\kappa_2$ = largest eigenvalue / smallest eigenvalue. Чем меньше, тем быстрее сходятся iterative методы.

**EN:** κ₂ — condition number = {largest eigenvalue}/{smallest eigenvalue}. The smaller it is, the faster iterative methods converge.

</details>

<details>
<summary><b>Q:</b> Каковы крайние случаи preconditioner и почему они плохи? / *What are the extreme cases of a preconditioner and why are they bad?*</summary>

- $M = I$: $Mz=r$ тривиально, но обусловленность не улучшается.
- $M = A$: идеальная обусловленность ($\kappa=1$), но решить $Mz=r$ так же трудно, как исходную задачу.

**EN:** In extreme cases M = I or M = A. With M = I the problem Mz = r is trivial but conditioning is not improved; with M = A the conditioning is perfect, but solving Mz = r is as hard as the original problem. **[доп.]**

</details>

<details>
<summary><b>Q:</b> Опишите classical alternating Schwarz method. / *Describe the classical alternating Schwarz method.*</summary>

Schwarz, 1870. Область = объединение двух перекрывающихся регулярных $\Omega_1$, $\Omega_2$ (где работает spectral method). Итеративно и **по очереди** решается Poisson в $\Omega_1$ с граничным условием на $\Gamma_1$ из последнего $u_2$, затем в $\Omega_2$ с условием на $\Gamma_2$ из нового $u_1$. Также называется **multiplicative overlapping Schwarz method**.

**EN:** Hermann Amandus Schwarz, 1870, solved the Poisson equation using a spectral method, available only on regular domains, so the domain was covered by two overlapping regular subdomains. It is an alternating iterative process: each subdomain is solved in turn using the latest boundary values from the other; called also multiplicative overlapping Schwarz method.

</details>

<details>
<summary><b>Q:</b> Запишите уравнение Пуассона с граничным условием Дирихле. / *Write the Poisson equation with a Dirichlet boundary condition.*</summary>

$-\Delta u = f$ в $\Omega$, $u = g$ на $\Gamma$; $\Delta u = u_{xx} + u_{yy}$. $u$ — температура, электромагнитный потенциал, прогиб мембраны.

**EN:** −Δu = f in Ω, u = g on Γ, where the Laplacian Δu = u_xx + u_yy. u can be for example temperature, electro-magnetic potential, or displacement of an elastic membrane fixed at the boundary under a transversal load.

</details>

<details>
<summary><b>Q:</b> Какова variational formulation для FEM-решения уравнения Пуассона? / *What is the variational formulation for the FEM solution of the Poisson equation?*</summary>

Найти $u_h \in V_h$ (кусочно-линейные функции, 0 на $\Gamma$): $a(u_h, v) = (f, v)\ \forall v\in V_h$, где $a(u,v) = \int_\Omega \nabla u\cdot\nabla v\,dx$. Тестовые функции — hat-functions $\varphi_i$ ($\varphi_i(x_i)=1$, $\varphi_i(x_j)=0$).

**EN:** Vh is the space of piecewise linear functions on Ω with zero on Γ and values defined on inner nodes; find uh ∈ Vh such that a(uh, v) = (f, v) for all v ∈ Vh. The equation is satisfied on a set of testfunctions (hat-functions) φi, and as a result a matrix of the linear equations is obtained.

</details>

<details>
<summary><b>Q:</b> Какую структуру имеет Laplace matrix на регулярной сетке $n\times n$? / *What is the structure of the Laplace matrix on a regular $n\times n$ grid?*</summary>

$n^2\times n^2$, блочно-трёхдиагональная: диагональные блоки $B = \mathrm{tridiag}(-1, 4, -1)$, внедиагональные $-I$. Каждая строка: 4 на диагонали, −1 для (до) 4 соседей.

**EN:** In the regular domain case the n²×n² Laplace's matrix is block-tridiagonal: diagonal blocks B = tridiag(−1, 4, −1) and off-diagonal blocks −I, so each row has 4 on the diagonal and −1 for up to 4 neighbours.

</details>

<details>
<summary><b>Q:</b> Запишите шаги одной итерации PCG. / *Write the steps of one PCG iteration.*</summary>

1. solve $Mz = r$
2. $\rho = r^T z$
3. $\beta = \rho_{i-1}/\rho_{i-2}$, $p = z + \beta p$ (на первой итерации $p = z$)
4. $q = Ap$
5. $\alpha = \rho/(p^T q)$
6. $x = x + \alpha p$, $r = r - \alpha q$
7. проверка сходимости

**EN:** Solve Mz = r (preconditioner solve); ρ = rᵀz (dot product); β = ρ(i−1)/ρ(i−2) and p = z + βp (p = z on the first iteration); q = Ap (matrix-vector); α = ρ/(pᵀq) (dot product); x = x + αp, r = r − αq; check for convergence, continue if needed.

</details>

<details>
<summary><b>Q:</b> Какие ограничения на A и M у CG/PCG? / *What restrictions on A and M do CG/PCG have?*</summary>

CG ($M = I$) сходится только для **symmetric** (positive definite) $A$. В PCG применение $M^{-1}$ также должно быть **symmetric**.

**EN:** If M = I we get CG without preconditioning, which converges only in case of a symmetric matrix A. In the Preconditioned CG method (PCG) the application of M⁻¹ needs to be symmetric as well.

</details>

<details>
<summary><b>Q:</b> Какие операции PCG требуют коммуникации при параллелизации и какой? / *Which PCG operations need communication when parallelized, and what kind?*</summary>

- matrix-vector $Ap$ — обмен граничными значениями с соседями (parallel version);
- dot products (2 на итерацию) — global reduction, **all-to-all communication**;
- preconditioner solve — зависит от $M$ (должен быть symmetric, параллелизуемый, легко решаемый).
axpy-обновления — локальны.

**EN:** The matrix-vector operation needs a parallel version of the operation (exchange of boundary values with neighbours); the dot product is parallelizable but needs all-to-all communication; the preconditioner solve needs a suitable M: symmetric, allowing parallelization, easy to solve. The vector updates are local.

</details>

<details>
<summary><b>Q:</b> Какую операцию PCG можно реализовать со скрытием коммуникации за вычислениями? / *Which PCG operation can be implemented with hiding communication behind computations?*</summary>

Matrix-vector product: начать non-blocking обмен граничными значениями, вычислять внутренние точки подобласти, затем досчитать граничные. Dot product требует глобальной синхронизации (all-reduce) — скрыть сложнее.

**EN:** The matrix-vector operation: start a non-blocking exchange of boundary values, compute the interior points of the subdomain meanwhile, then finish the boundary points. The dot product needs a global all-to-all reduction, so it is harder to hide. **[доп.]**

</details>

<details>
<summary><b>Q:</b> Что такое Block-Jacobi preconditioner и в чём его недостаток? / *What is the Block-Jacobi preconditioner and what is its drawback?*</summary>

$M = \mathrm{diag}(M_1, M_2)$ с $M_1 = A_{11}^{-1}$, $M_2 = A_{22}^{-1}$ — диагональные блоки (подобласти без перекрытия) решаются независимо и параллельно. Недостаток: $\kappa_2(B) \sim \kappa_2(A)$ — обусловленность почти не улучшается.

**EN:** In the Block-Jacobi method we take M1 and M2 as preconditioners for the diagonal blocks A11 and A22 of matrix A, for example M1 = A11⁻¹, M2 = A22⁻¹, so the blocks are solved independently in parallel. But still, κ₂(B) ~ κ₂(A).

</details>

<details>
<summary><b>Q:</b> Что такое restriction operator $R_i$? / *What is the restriction operator $R_i$?*</summary>

Матрица, которая из глобального вектора $\mathbf{x}$ извлекает компоненты подобласти $\Omega_i$: $\mathbf{x}_i = R_i\mathbf{x}$. $R_i^T$ продолжает локальный вектор обратно в глобальный (нулями вне $\Omega_i$).

**EN:** Restriction operator Ri is a matrix applied to the global vector x that returns the components xi = Ri x belonging to subdomain i. Its transpose Riᵀ extends a local vector back to the global one.

</details>

<details>
<summary><b>Q:</b> Запишите one-level Additive Schwarz preconditioner. / *Write the one-level Additive Schwarz preconditioner.*</summary>

$$M_i^{-1} = R_i^T (R_i A R_i^T)^{-1} R_i,\qquad M_{1AS}^{-1} = \sum_{i=1}^{P} M_i^{-1}$$
$A_i = R_i A R_i^T$ — матрица подобласти, $A_i^{-1}$ — subdomain solve.

**EN:** With N overlapping subdomains, denote Ri — restriction operator and Ai⁻¹ — i-th subdomain solve, Ai = Ri A Riᵀ. The one-level Additive Schwarz preconditioner is the sum over all subdomains of Riᵀ Ai⁻¹ Ri.

</details>

<details>
<summary><b>Q:</b> Additive vs multiplicative Schwarz? / *Additive vs multiplicative Schwarz?*</summary>

- **Multiplicative** (alternating): подобласти решаются **последовательно**, каждая использует свежие значения от предыдущих.
- **Additive**: все subdomain solves независимы и выполняются **параллельно**, затем результаты **складываются на перекрытиях**.

**EN:** The multiplicative (alternating) Schwarz method solves the subdomains one after another, each using the newest values from the others. In the Additive Schwarz method the subdomain solves are independent and done in parallel; after the solves — adding up the values on overlaps.

</details>

<details>
<summary><b>Q:</b> Exact vs inexact subdomain solvers? Примеры inexact. / *Exact vs inexact subdomain solvers? Examples of inexact ones.*</summary>

Exact — точное решение $A_i^{-1}$ (например, LU). Inexact — приближённое: (symmetric) Gauss-Seidel, ILU (Incomplete LU). Для CG нужна symmetry $M^{-1}$, поэтому symmetric Gauss-Seidel.

**EN:** Subdomain solvers are exact or inexact. Typical inexact solvers: (symmetric) Gauss-Seidel method and Incomplete LU-factorization (ILU). In case of CG, symmetry of M⁻¹ is a prerequisite, hence symmetric Gauss-Seidel.

</details>

<details>
<summary><b>Q:</b> Что такое two-level Additive Schwarz и зачем coarse grid? / *What is two-level Additive Schwarz and why is a coarse grid needed?*</summary>

Добавляется coarse-grid term $M_0^{-1} = R_0^T (R_0 A R_0^T)^{-1} R_0$:
$$M_{2AS}^{-1} = \sum_{i=0}^{P} M_i^{-1}$$
Coarse grid обеспечивает глобальный обмен информацией между подобластями (одноуровневый метод передаёт её лишь между соседями, и сходимость ухудшается с ростом числа подобластей).

**EN:** The Two-level Additive Schwarz method adds a coarse grid term M0⁻¹ = R0ᵀ A0⁻¹ R0 to the sum of subdomain terms (sum from i = 0 to P). The coarse grid gives global exchange of information, since a one-level method only passes it between neighbours and converges worse as the number of subdomains grows. **[доп.]**

</details>

<details>
<summary><b>Q:</b> Как определяются $R_0$ и $A_0$ в двухуровневом методе? / *How are $R_0$ and $A_0$ defined in the two-level method?*</summary>

$R_0^T$ — интерполяция (линейная/билинейная) с coarse grid на fine grid; $R_0$ — её транспонированный (restriction). $A_0$ собирается аналитически или $A_0 = R_0 A R_0^T$.

**EN:** Restriction operator R0 is defined as the transpose of the interpolation operator R0ᵀ, interpolating linearly (or bilinearly) values on the coarse grid to fine grid nodes. The coarse grid matrix A0 is assembled analytically or through the formula A0 = R0 A R0ᵀ.

</details>

<details>
<summary><b>Q:</b> Какие требования к coarse grid? / *What are the requirements to the coarse grid?*</summary>

1. Покрывать все узлы fine grid.
2. Каждая coarse-ячейка должна содержать узлы fine grid.
3. При неравномерной плотности fine grid coarse grid адаптируется по числу узлов в ячейках.

**EN:** The coarse grid should cover all the fine grid nodes; each coarse grid cell must contain fine grid nodes; if the fine grid is with uneven density, the coarse grid must adapt according to the fine grid in terms of node numbers in each cell.

</details>

<details>
<summary><b>Q:</b> Почему domain decomposition хорошо параллелится? / *Why does domain decomposition parallelize well?*</summary>

Каждая подобласть — локальная задача на своём процессоре; subdomain solves независимы (additive Schwarz), matrix-vector требует обмена лишь граничными/overlap значениями с соседями, а глобальная коммуникация нужна только для dot products (и coarse problem).

**EN:** Each subdomain is a local problem on its own processor and the subdomain solves in Additive Schwarz are independent. The matrix-vector operation needs only exchange of overlap values with neighbours, and all-to-all communication is needed only for dot products (and the coarse problem). **[доп.]**

</details>
