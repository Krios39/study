# Лекция 10: OpenCL II

Слайды: GPGPU-Lecture_2.pdf

(Заголовок слайдов: «Introduction of OpenCL and GPU Computing — Lecture 2».)

---

## 1. Ядро и вычислительное ядро (kernel и compute kernel)

- **Ядро** (kernel) — программа, которая **дублируется на вычислительных устройствах** (compute devices): **множество экземпляров** ядра выполняются параллельно и обрабатывают массив данных.
  - EN: *A kernel is a program that gets duplicated on compute devices, and multiple instances of the kernel run in parallel to process a data array.*
- Проще говоря, **ядро OpenCL** — код, предназначенный для выполнения на **GPU**.
  - EN: *In other words, an OpenCL Kernel is code designed to execute on a GPU.*
- **Вычислительный шейдер в OpenGL** (compute shader) — тоже вид ядра, но он выполняется **внутри конвейера 3D-графики** (3D graphics pipeline).
  - EN: *The compute shader in OpenGL is a type of kernel that is executed on the 3D graphics pipeline.*
- **Вычислительное ядро в OpenCL** (compute kernel) **не является частью** конвейера 3D-графики.
  - EN: *The compute kernel in OpenCL is not part of the 3D graphics pipeline.*

## 2. NDRange и рабочие элементы (work-items)

- **NDRange** задаёт **число рабочих элементов** (work-items) на вычислительном устройстве (N-мерное пространство индексов, N = 1, 2, 3; оси Dimension X/Y/Z).
  - EN: *NDRange is to specify the number of work items on a compute device.*
- Рабочие элементы делятся на **рабочие группы** (work-groups). Это **программный** уровень.
  - EN: *Work items are divided into work groups.*
- Рабочая группа делится на **волновые фронты** (wavefronts). Это **аппаратный** уровень (у AMD), размер зависит от оборудования. **[доп.]** У NVIDIA аналог — warp (32).
  - EN: *Work group divided into wavefronts.*
- **Волновой фронт** — группа рабочих элементов, которые выполняются одновременно.
  - EN: *Wavefront is a group of work items.*

Иерархия: `NDRange ⊃ work-group ⊃ wavefront ⊃ work-item`.

![Иерархия NDRange, рабочей группы, волнового фронта и рабочего элемента](img/10/ndrange-hierarchy.png)

*Рис.: всё пространство NDRange режется на рабочие группы (программный уровень), группа — на волновые фронты (аппаратный уровень AMD), внутри — отдельные рабочие элементы. Источник: слайды GPGPU-Lecture_2.pdf, с. 3*


## 3. Структура потоков (thread structure): встроенные функции

Каждый рабочий элемент (work-item) может узнать свой **глобальный ID** (global ID) по каждому измерению:

EN: *Threads can determine their global ID in each dimension.*
- `get_global_id(dim)`, `get_global_size(dim)`
- Пример для 2D (матрица): `get_global_id(0) = row`, `get_global_id(1) = column`.

Или **ID своей рабочей группы** (work-group) и **ID внутри рабочей группы**:

EN: *Or they can determine their work-group ID and ID within the workgroup.*
- `get_group_id(dim)`, `get_num_groups(dim)`, `get_local_id(dim)`, `get_local_size(dim)`
- `get_global_size(0) == get_num_groups(0) * get_local_size(0)`

| Функция | Описание |
|---|---|
| `uint get_work_dim()` | число измерений |
| `get_global_id(uint dim)` | ID текущего рабочего элемента, $[0, WI)$ |
| `get_global_size(uint dim)` | общее число рабочих элементов $WI$ |
| `get_global_offset(uint dim)` | смещение (offset), заданное в `clEnqueueNDRangeKernel` |
| `get_group_id(uint dim)` | ID текущей рабочей группы, $[0, WG)$ |
| `get_local_id(uint dim)` | ID рабочего элемента внутри группы, $[0, WI/WG)$ |
| `get_local_size(uint dim)` | рабочих элементов в группе $= WI/WG$ |
| `get_num_groups(uint dim)` | число рабочих групп $WG$ |

**[доп.]** Без смещения: `get_global_id(d) = get_group_id(d) * get_local_size(d) + get_local_id(d)`.

<svg class="bd" viewBox="0 0 580 162" width="580" role="img" aria-label="1D NDRange из 12 рабочих элементов в 3 группах"><rect class="box" x="80" y="40" width="40" height="34"/><text class="t tc" x="100" y="62">0</text><text class="ts tc" x="100" y="94">0</text><rect class="box" x="120" y="40" width="40" height="34"/><text class="t tc" x="140" y="62">1</text><text class="ts tc" x="140" y="94">1</text><rect class="box" x="160" y="40" width="40" height="34"/><text class="t tc" x="180" y="62">2</text><text class="ts tc" x="180" y="94">2</text><rect class="box" x="200" y="40" width="40" height="34"/><text class="t tc" x="220" y="62">3</text><text class="ts tc" x="220" y="94">3</text><rect class="box2" x="240" y="40" width="40" height="34"/><text class="t tc" x="260" y="62">4</text><text class="ts tc" x="260" y="94">0</text><rect class="box2" x="280" y="40" width="40" height="34"/><text class="t tc" x="300" y="62">5</text><text class="ts tc" x="300" y="94">1</text><rect class="box2" x="320" y="40" width="40" height="34"/><text class="t tc" x="340" y="62">6</text><text class="ts tc" x="340" y="94">2</text><rect class="box2" x="360" y="40" width="40" height="34"/><text class="t tc" x="380" y="62">7</text><text class="ts tc" x="380" y="94">3</text><rect class="box3" x="400" y="40" width="40" height="34"/><text class="t tc" x="420" y="62">8</text><text class="ts tc" x="420" y="94">0</text><rect class="box3" x="440" y="40" width="40" height="34"/><text class="t tc" x="460" y="62">9</text><text class="ts tc" x="460" y="94">1</text><rect class="box3" x="480" y="40" width="40" height="34"/><text class="t tc" x="500" y="62">10</text><text class="ts tc" x="500" y="94">2</text><rect class="box3" x="520" y="40" width="40" height="34"/><text class="t tc" x="540" y="62">11</text><text class="ts tc" x="540" y="94">3</text><text class="tb tc" x="160" y="28">group_id = 0</text><line class="dash" x1="80" y1="32" x2="80" y2="100"/><text class="tb tc" x="320" y="28">group_id = 1</text><line class="dash" x1="240" y1="32" x2="240" y2="100"/><text class="tb tc" x="480" y="28">group_id = 2</text><line class="dash" x1="400" y1="32" x2="400" y2="100"/><text class="ts" x="8" y="62">global_id</text><text class="ts" x="8" y="94">local_id</text><text class="t" x="80" y="128">local_size = 4, num_groups = 3, global_size = 12</text><text class="tr" x="80" y="150">global_id = group_id * 4 + local_id (пример: 2*4+1 = 9)</text></svg>

*Рис.: 1D-пример: 12 рабочих элементов в 3 группах по 4; цвет — группа, сверху глобальный ID, снизу локальный. Источник: своя схема*


## 4. Модель памяти (memory model)

```
┌──────────── OpenCL Device ────────────┐
│  Workgroup              Workgroup     │
│  [Private][Private]     [Private][Private]
│  WorkItem WorkItem      WorkItem WorkItem
│  [ Local Memory ]       [ Local Memory ]
│        Global / Constant Memory        │
└───────────────────────────────────────┘
                 ↕
           Host Memory (Host)
```
- **Объект-буфер** (buffer object) — блок памяти, выделенный программой OpenCL. Обычно хранит входные и выходные данные рабочих элементов.
  - EN: *Buffer object is a block of memory allocated by an OpenCL program. Usually, it stores the input/output data that will be processed/generated by work items.*
- **Константная память** (constant memory) — часть памяти устройства, **только для чтения** (`__constant`).
  - EN: *Constant memory is part of the compute device memory and is read-only.*
- **Глобальная память** (global memory) — часть памяти устройства. **Любой рабочий элемент может читать и писать в любое место.** Объём узнают через `clGetDeviceInfo()` (`CL_DEVICE_GLOBAL_MEM_SIZE`).
  - EN: *Global memory is part of the computing device's memory. Any work item can read/write any location within the global memory. To find out the amount of global memory, call clGetDeviceInfo().*
- **Память хоста** (host memory) — память хоста, обычно основная оперативная память компьютера.
  - EN: *Host memory is the memory attached to the host device. Usually, it is the computer's main memory.*
- **Локальная память** (local memory) — доступна **всем рабочим элементам одной рабочей группы** (`__local`).
  - EN: *Local memory accessible to all work-items (threads) within a workgroup.*
- **Частная память** (private memory) — доступна **только одному рабочему элементу**. Квалификатор **`__private`** (локальные переменные ядра по умолчанию частные).
  - EN: *Private memory can only be accessed by one work item. A kernel program can allocate a variable private memory by using the qualifier __private.*

![Модель памяти OpenCL: частная, локальная, глобальная/константная и память хоста](img/10/memory-model.png)

*Рис.: у каждого рабочего элемента своя частная память, у группы — общая локальная, у всего устройства — глобальная/константная, а хост общается только с глобальной. Источник: слайды GPGPU-Lecture_2.pdf, с. 7*


| Память | Видимость | Квалификатор |
|---|---|---|
| Хоста | CPU | — |
| Глобальная | все рабочие элементы (все ядра) + хост через буферы | `__global` |
| Константная | все рабочие элементы, только чтение | `__constant` |
| Локальная | одна рабочая группа | `__local` |
| Частная | один рабочий элемент | `__private` |

## 5. Синхронизация (synchronization)

Одна из самых сложных задач параллельного программирования — управлять **порядком** выполнения потоков. Синхронизация часто означает **сериализацию** (serialization): поток ждёт другой поток или завершения процедуры.

EN: *One of the most difficult tasks of parallel programming is how to manage the sequence of multiple threads or processes. Synchronization often involves serialization, where a thread waits for another thread to finish or for a procedure to complete.*

**Два типа синхронизации:**
1. Между **рабочими элементами** (work-items) внутри **рабочей группы** (work-group): атомарные операции, барьеры памяти, барьеры.
   - EN: *Synchronization among work items within a work group.*
2. Между **очередями команд** (command queues) внутри **контекста** (context): события, несколько ядер.
   - EN: *Synchronization among command queues within a context.*

### 5.1 Атомарные операции (atomics)
- Обеспечивают упорядочение памяти (memory ordering) и синхронизацию **атомарных операций**: пока один поток читает или пишет атомарную переменную, атомарная операция не даёт другому потоку вмешаться.
  - EN: *Atomics provide memory ordering and synchronization for atomic operations within a work-group. If one thread reads or writes an atomic variable, an atomic operation keeps the current thread from interfering with another.*
- Проблемный пример:
  ```c
  // Thread A
  x--;
  // Thread B may change the value of x before the next line is executed.
  if (x > 0) { /* To do */ }
  ```
  Для таких случаев существуют **атомарные переменные** и атомарные функции. **[доп.]** Например `atomic_inc(&x)`, `atomic_add(&x, v)`, `atomic_dec`, `atomic_cmpxchg`; в OpenCL 2.0 есть `atomic_int` + `atomic_fetch_sub`. Решение примера: `int old = atomic_dec(&x); if (old - 1 > 0) ...`, то есть использовать **возвращённое** значение, а не перечитывать `x`.

  <svg class="bd" viewBox="0 0 620 200" width="620" role="img" aria-label="Гонка на x-- без атомарной операции"><text class="ts" x="10" y="20">x = 2 в начале</text><line class="arr" x1="110" y1="180" x2="600" y2="180" marker-end="url(#ah)"/><text class="ts" x="560" y="196">время</text><text class="tb" x="10" y="60">Thread A</text><text class="tb" x="10" y="130">Thread B</text><rect class="box" x="110" y="40" width="130" height="32"/><text class="t tc" x="175" y="61">x--  (x = 1)</text><rect class="box2" x="260" y="110" width="130" height="32"/><text class="t tc" x="325" y="131">x--  (x = 0)</text><rect class="hl" x="410" y="40" width="190" height="32"/><text class="t tc" x="505" y="61">if (x &gt; 0) читает 0</text><line class="arr-r" x1="390" y1="118" x2="440" y2="76" marker-end="url(#ah)"/><text class="tr" x="110" y="100">A ждал x = 1, но B успел вмешаться</text><text class="ts" x="410" y="160">исправление: old = atomic_dec(&amp;x)</text></svg>

  *Рис.: между x-- и проверкой x другой поток успел изменить x, поэтому A видит не своё значение; атомарная операция возвращает старое значение сразу. Источник: своя схема*

- **`atomic_work_item_fence(flags, ...)`** — барьер памяти (memory fence). Флаги `CLK_GLOBAL_MEM_FENCE` и `CLK_LOCAL_MEM_FENCE`. Эквивалент старых `mem_fence()`, `read_mem_fence()`, `write_mem_fence()`.
  - EN: *atomic_work_item_fence() has two flags CLK_GLOBAL_MEM_FENCE and CLK_LOCAL_MEM_FENCE. Equivalent to older mem_fence(), read_mem_fence(), write_mem_fence().*

### 5.2 Барьер (barrier)
- **Барьер**: рабочий элемент ждёт, пока **все рабочие элементы** его рабочей группы дойдут до того же барьера, затем все продолжают.
  - EN: *Barrier operation lets work item waits until all work items have reached the same barrier, and then all work items continue to run.*
- `work_group_barrier();`: все рабочие элементы рабочей группы должны выполнить его, прежде чем любой поток продолжит.
  - EN: *work_group_barrier(): Work-items in a work-group must execute this before any thread can continue.*
- `barrier(CLK_LOCAL_MEM_FENCE);` — два флага:
  - `CLK_GLOBAL_MEM_FENCE`: для глобальной памяти;
  - `CLK_LOCAL_MEM_FENCE`: для локальной памяти.
- **Разница (по слайду):**
  - `work_group_barrier()` синхронизирует **ход выполнения** (**Execution**) рабочих элементов внутри рабочей группы;
    - EN: *work_group_barrier() synchronizes the execution flow of work-items within a work-group (Execution).*
  - `barrier(CLK_LOCAL_MEM_FENCE)` синхронизирует **доступ к локальной памяти** (**Memory**) внутри рабочей группы.
    - EN: *barrier(CLK_LOCAL_MEM_FENCE) synchronizes access to local memory within a work-group (Memory).*
  - Авторитетный источник — справочная страница Khronos `barrier.html`. **[доп.]** По спецификации оба делают и барьер выполнения, и барьер памяти по указанным флагам. `work_group_barrier` — имя из OpenCL 2.0, `barrier` — из 1.x.
- **[доп.]** Барьер должны встретить **все** рабочие элементы группы. Барьер внутри ветки `if`, которую проходят не все, — неопределённое поведение (undefined behaviour), обычно взаимная блокировка (deadlock).

<svg class="bd" viewBox="0 0 520 210" width="520" role="img" aria-label="Барьер рабочей группы"><text class="ts" x="10" y="57">WI 0</text><rect class="box" x="70" y="40" width="120" height="24"/><line class="dash" x1="190" y1="52" x2="270" y2="52"/><rect class="box3" x="290" y="40" width="150" height="24"/><text class="ts" x="10" y="93">WI 1</text><rect class="box" x="70" y="76" width="200" height="24"/><rect class="box3" x="290" y="76" width="110" height="24"/><text class="ts" x="10" y="129">WI 2</text><rect class="box" x="70" y="112" width="80" height="24"/><line class="dash" x1="150" y1="124" x2="270" y2="124"/><rect class="box3" x="290" y="112" width="180" height="24"/><text class="ts" x="10" y="165">WI 3</text><rect class="box" x="70" y="148" width="160" height="24"/><line class="dash" x1="230" y1="160" x2="270" y2="160"/><rect class="box3" x="290" y="148" width="130" height="24"/><line class="hl" x1="280" y1="28" x2="280" y2="190" stroke-width="3"/><text class="tr tc" x="280" y="20">barrier</text><text class="ts tc" x="160" y="20">фаза 1</text><text class="ts tc" x="390" y="20">фаза 2</text><text class="ts" x="70" y="200">пунктир = ожидание</text><text class="ts" x="300" y="200">фаза 2 видит все записи фазы 1</text></svg>

*Рис.: рабочие элементы приходят к барьеру в разное время, ждут самого медленного и только потом вместе начинают следующую фазу. Источник: своя схема*


### 5.3 Атомарные операции и барьер (atomic vs barrier)
- **Атомарные операции** (atomic operations) управляют тем, как несколько процессов **одновременно** обращаются к **одной и той же памяти** и изменяют её. Целостность данных обеспечивается тем, что конкретную операцию в каждый момент выполняет только один процесс.
  - EN: *Atomic operations manage how multiple processes access and modify the same memory simultaneously, ensuring data integrity by allowing only one process at a time to perform specific operations.*
- **Барьер** (barrier) — **точка синхронизации** внутри группы процессов (рабочей группы): все заканчивают свою часть, **прежде чем двигаться дальше**. Так сохраняется правильный порядок операций.
  - EN: *Barrier is synchronization points within a group of processes (work-group) that ensure all processes finish their tasks before moving forward, maintaining the correct order of operations and preventing conflicts.*
- **Коротко:** атомарные операции защищают **одновременный доступ к памяти**, барьеры задают **порядок и фазы** выполнения внутри группы.
  - EN: *In short, atomic operations manage simultaneous memory access to prevent conflicts, while barriers synchronize processes within a group to maintain order and avoid issues caused by simultaneous actions.*

### 5.4 События (events)
- **События** синхронизируют **команды в очереди команд** (command queue): управляют ходом выполнения и гарантируют, что определённые операции завершены, прежде чем начнутся следующие.
  - EN: *Events in OpenCL allow for synchronization between commands in a command queue. It can be used to control the execution flow and ensure that certain operations are completed before proceeding to the next ones.*
- *Код хоста выполняется последовательно, так зачем нужны события?* Они нужны, когда используются **несколько очередей команд**, связанных с **разными устройствами или контекстами**.
  - EN: *In the host code, the execution is sequential. So, why do we need events? When using multiple command queues associated with different devices or contexts.*
- **[доп.]** Последние три аргумента `clEnqueue*`: `num_events_in_wait_list, event_wait_list, &event`. Ещё есть `clWaitForEvents`, `clFinish(queue)`, `clFlush(queue)`.

<svg class="bd" viewBox="0 0 620 190" width="620" role="img" aria-label="Событие связывает две очереди команд"><text class="tb" x="10" y="45">Queue 1 (GPU)</text><text class="tb" x="10" y="135">Queue 2 (CPU)</text><rect class="box" x="130" y="25" width="130" height="32"/><text class="t tc" x="195" y="46">write buffer</text><line class="arr" x1="260" y1="41" x2="290" y2="41" marker-end="url(#ah)"/><rect class="box" x="295" y="25" width="140" height="32"/><text class="t tc" x="365" y="46">kernel A</text><circle class="hl" cx="455" cy="41" r="10"/><text class="tr" x="472" y="46">event e</text><rect class="box2" x="130" y="115" width="130" height="32"/><text class="t tc" x="195" y="136">другая работа</text><line class="dash" x1="260" y1="131" x2="440" y2="131"/><rect class="box3" x="450" y="115" width="140" height="32"/><text class="t tc" x="520" y="136">kernel B</text><line class="arr-r" x1="458" y1="52" x2="510" y2="112" marker-end="url(#ah)"/><text class="ts" x="130" y="175">kernel B стоит в очереди с wait list = { e } и стартует после kernel A</text></svg>

*Рис.: событие e от kernel A в одной очереди служит условием старта kernel B в другой очереди. Источник: своя схема*


## 6. Несколько ядер (multiple kernels)

- Ядро (главная функция GPU) **вызывается из кода хоста** на CPU.
  - EN: *The GPU's main function, kernel, is invoked from the CPU host code.*
- Хост может запускать **несколько ядер** с **одинаковой или разной** функциональностью.
  - EN: *CPU host code can process multiple kernels codes. Each Kernel code has same or different functionality.*
- Схема: `load_problem() → kernel() [execute_kernel → device: kernel_start…kernel_end] → sync() [finish] → get_results()`, затем Kernel 2.
- Граница между запусками ядер даёт **глобальную синхронизацию** (не только внутри рабочей группы). Барьер синхронизирует лишь рабочую группу, а следующее ядро начинается, когда предыдущее завершено целиком.
  - EN: *Global (not only workgroup) synchronization.*

![Хост запускает два ядра подряд с синхронизацией между ними](img/10/multiple-kernels.png)

*Рис.: хост вызывает kernel(), ждёт finish в sync(), забирает результат и только потом запускает следующее ядро — это и есть глобальная синхронизация. Источник: слайды GPGPU-Lecture_2.pdf, с. 14*


## 7. Освобождение памяти (release the memory)

После обработки освобождают объекты памяти, ядра и программу:

EN: *We need to release memory from the objects, kernels, and program once we finish the processing.*
```c
clReleaseMemObject(bufC);                 // cl_mem
clReleaseKernel(kernel_1);                // cl_kernel
clReleaseProgram(program);                // cl_program
clReleaseCommandQueue(command_queue);     // cl_command_queue
clReleaseContext(context);                // cl_context
```
**[доп.]** Обычно освобождают в порядке, обратном созданию (сначала ядро и буферы, в конце контекст), предварительно вызвав `clFinish(queue)`.
