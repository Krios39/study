# Карточки — Лекция 10: OpenCL II

<details>
<summary><b>Q:</b> What is a kernel in OpenCL?</summary>

Программа, которая **дублируется на compute devices**: много её экземпляров выполняются **параллельно** и обрабатывают массив данных. Это код, предназначенный для выполнения на GPU.

**EN:** A kernel is a program that gets duplicated on compute devices, and multiple instances of the kernel run in parallel to process a data array. In other words, an OpenCL Kernel is code designed to execute on a GPU.

</details>

<details>
<summary><b>Q:</b> OpenGL compute shader vs OpenCL compute kernel?</summary>

- **Compute shader (OpenGL)**: вид kernel, выполняется **в 3D graphics pipeline**.
- **Compute kernel (OpenCL)**: **не является частью** 3D graphics pipeline.

**EN:** The compute shader in OpenGL is a type of kernel that is executed on the 3D graphics pipeline, while the compute kernel in OpenCL is not part of the 3D graphics pipeline.

</details>

<details>
<summary><b>Q:</b> What is an NDRange?</summary>

N-мерное (1D/2D/3D) пространство индексов, которое задаёт **число work-items** на compute device. Задаётся global size (и local size) в `clEnqueueNDRangeKernel`.

**EN:** NDRange is to specify the number of work items on a compute device; it is a 1D, 2D or 3D index space given by the global (and local) size in clEnqueueNDRangeKernel.

</details>

<details>
<summary><b>Q:</b> Order from largest to smallest and mark software vs hardware: wavefront, NDRange, work-item, work-group.</summary>

**NDRange ⊃ work-group ⊃ wavefront ⊃ work-item**
- Work-group — понятие **software**.
- Wavefront — **hardware** (AMD), размер зависит от железа (у NVIDIA аналог warp).

**EN:** NDRange contains work groups, a work group contains wavefronts, and a wavefront is a group of work items. Work items are divided into work groups in software; work groups are divided into wavefronts in hardware (AMD).

</details>

<details>
<summary><b>Q:</b> In a 2D kernel processing a matrix, how does a work-item find its row and column?</summary>

```c
int row = get_global_id(0);
int col = get_global_id(1);
```
(как в примере слайда: `get_global_id(0) = row`, `get_global_id(1) = column`)

**EN:** Threads can determine their global ID in each dimension: get_global_id(0) = row, get_global_id(1) = column.

</details>

<details>
<summary><b>Q:</b> Complete the identity: `get_global_size(0) == ? * ?`</summary>

`get_global_size(0) == get_num_groups(0) * get_local_size(0)`

**EN:** get_global_size(0) == get_num_groups(0) * get_local_size(0).

</details>

<details>
<summary><b>Q:</b> How is `get_global_id` related to `get_group_id`, `get_local_size`, `get_local_id` (no offset)?</summary>

$$\text{global\_id} = \text{group\_id} \cdot \text{local\_size} + \text{local\_id}$$

**EN:** Without an offset, the global ID equals the work-group ID times the number of work-items per work-group plus the ID of the work-item within the work-group. **[доп.]**

</details>

<details>
<summary><b>Q:</b> 1D NDRange, global size 256, local size 32. Work-item with global id 100: what are group id, local id, number of groups?</summary>

- `get_num_groups(0)` $= 256/32 = 8$
- `get_group_id(0)` $= \lfloor 100/32 \rfloor = 3$
- `get_local_id(0)` $= 100 \bmod 32 = 4$

**EN:** The number of work-groups is 256/32 = 8, the ID of the current work-group is 100/32 rounded down = 3, and the ID of the work-item within the work-group is 100 mod 32 = 4.

</details>

<details>
<summary><b>Q:</b> What do `get_work_dim()` and `get_global_offset(dim)` return?</summary>

- `get_work_dim()`: **число измерений** NDRange (1–3).
- `get_global_offset(dim)`: **offset**, переданный в `clEnqueueNDRangeKernel` (global_work_offset), в измерении `dim`.

**EN:** get_work_dim() returns the number of dimensions; get_global_offset(dim) returns the offset as specified in the enqueueNDRangeKernel API in that dimension.

</details>

<details>
<summary><b>Q:</b> Describe the 5 memory regions of the OpenCL memory model and who can access each.</summary>

- **Host memory**: RAM хоста (CPU).
- **Global memory**: память устройства, **любой work-item** читает и пишет любое место.
- **Constant memory**: память устройства, **read-only**.
- **Local memory**: общая для **work-items одной work-group**.
- **Private memory**: только **один work-item** (`__private`).

**EN:** Host memory is the memory attached to the host device, usually the computer's main memory. Global memory is part of the computing device's memory, and any work item can read/write any location within it. Constant memory is part of the compute device memory and is read-only. Local memory is accessible to all work-items within a workgroup, and private memory can only be accessed by one work item.

</details>

<details>
<summary><b>Q:</b> What is a buffer object?</summary>

Блок памяти, выделенный OpenCL-программой (`clCreateBuffer`, тип `cl_mem`). Обычно хранит **входные и выходные данные**, которые work-items обрабатывают или генерируют.

**EN:** Buffer object is a block of memory allocated by an OpenCL program. Usually, it stores the input/output data that will be processed/generated by work items.

</details>

<details>
<summary><b>Q:</b> Which address space qualifiers match which memory? (`__global`, `__constant`, `__local`, `__private`)</summary>

- `__global`: global memory (буферы, видно всем)
- `__constant`: constant memory (read-only)
- `__local`: local memory (одна work-group)
- `__private`: private memory (один work-item). Локальные переменные kernel private по умолчанию.

**EN:** __global is global memory, __constant is read-only constant memory, __local is local memory of one work group, and a kernel program can allocate a variable in private memory by using the qualifier __private. **[доп.]**

</details>

<details>
<summary><b>Q:</b> What are the two types of synchronization in OpenCL?</summary>

1. Among **work-items within a work-group**: atomics, fences, barrier.
2. Among **command queues within a context**: events, последовательные kernels.

**EN:** Two types of synchronization: synchronization among work items within a work group, and synchronization among command queues within a context.

</details>

<details>
<summary><b>Q:</b> What's the problem in this code, and what fixes it?

```c
// Thread A
x--;
if (x > 0) { /* To do */ }
```
</summary>

Между `x--` и `if (x > 0)` **другой поток (B) может изменить x**. Кроме того, сам `x--` — неатомарный read-modify-write. Результат: race condition.

Решение: **atomic variables / atomic operations**, например `int old = atomic_dec(&x); if (old - 1 > 0) ...`. Используется значение, возвращённое атомарной операцией, а `x` повторно не читается.

**EN:** Thread B may change the value of x before the next line is executed, so this is a race condition. If one thread reads or writes an atomic variable, an atomic operation keeps the current thread from interfering with another, so we use atomic variables, e.g. the value returned by atomic_dec(&x).

</details>

<details>
<summary><b>Q:</b> What is `atomic_work_item_fence()`, which flags does it take, and what older functions does it replace?</summary>

Memory fence: обеспечивает **упорядочение памяти** для атомарных операций и доступа work-item.
- Flags: `CLK_GLOBAL_MEM_FENCE`, `CLK_LOCAL_MEM_FENCE`.
- Эквивалент старых `mem_fence()`, `read_mem_fence()`, `write_mem_fence()`.

**EN:** atomic_work_item_fence() is used to provide memory ordering and synchronization for atomic operations within a work-group. It has two flags CLK_GLOBAL_MEM_FENCE and CLK_LOCAL_MEM_FENCE and is equivalent to older mem_fence(), read_mem_fence(), write_mem_fence().

</details>

<details>
<summary><b>Q:</b> What does a barrier do in OpenCL? What flags does `barrier()` take?</summary>

Каждый work-item **ждёт, пока все work-items его work-group** дойдут до этого барьера, затем все продолжают.

`barrier(flags)`:
- `CLK_LOCAL_MEM_FENCE`: для local memory;
- `CLK_GLOBAL_MEM_FENCE`: для global memory.

**EN:** Barrier operation lets work item waits until all work items have reached the same barrier, and then all work items continue to run. barrier() has two flags: CLK_GLOBAL_MEM_FENCE (only for global memory) and CLK_LOCAL_MEM_FENCE (only for local memory).

</details>

<details>
<summary><b>Q:</b> `work_group_barrier()` vs `barrier(CLK_LOCAL_MEM_FENCE)`: what's the difference according to the lecture?</summary>

- `work_group_barrier()` синхронизирует **execution flow** work-items внутри work-group (**Execution**).
- `barrier(CLK_LOCAL_MEM_FENCE)` синхронизирует **доступ к local memory** внутри work-group (**Memory**).

(По спецификации Khronos оба являются execution barrier + memory fence. `work_group_barrier` — имя из OpenCL 2.0.)

**EN:** work_group_barrier() synchronizes the execution flow of work-items within a work-group (execution); barrier(CLK_LOCAL_MEM_FENCE) synchronizes access to local memory within a work-group (memory).

</details>

<details>
<summary><b>Q:</b> Atomic vs barrier?</summary>

- **Atomic**: управляет **одновременным доступом** нескольких потоков к **одной ячейке памяти**. Операцию в каждый момент выполняет только один, данные не портятся.
- **Barrier**: **точка синхронизации** work-group. Все должны закончить свою фазу, **прежде чем двигаться дальше**, порядок операций сохраняется.

**EN:** In short, atomic operations manage simultaneous memory access to prevent conflicts, while barriers synchronize processes within a group to maintain order and avoid issues caused by simultaneous actions.

</details>

<details>
<summary><b>Q:</b> Can a barrier synchronize work-items from different work-groups? How do you get global synchronization?</summary>

**Нет**, barrier действует только **внутри одной work-group**.

Глобальная синхронизация: разбить задачу на **несколько kernel-запусков**. Следующий kernel начинается после завершения всех work-items предыдущего (слайд «Multiple kernels: global (not only workgroup) synchronization»).

**EN:** No, a barrier is a synchronization point within a work-group only. Global (not only workgroup) synchronization is obtained with multiple kernels: the next kernel starts after the previous one has finished.

</details>

<details>
<summary><b>Q:</b> What's wrong with this kernel?

```c
__kernel void k(__global int *a) {
    if (get_local_id(0) < 16) {
        a[get_global_id(0)] = 0;
        barrier(CLK_GLOBAL_MEM_FENCE);
    }
}
```
</summary>

Barrier находится внутри ветки, которую проходят **не все work-items группы**. Барьер должен быть выполнен **всеми** work-items work-group, иначе undefined behaviour (обычно deadlock или зависание). Барьер нужно вынести из `if`.

**EN:** The barrier is inside a branch that not all work-items of the group reach, but work-items in a work-group must all execute the barrier before any thread can continue; otherwise the behaviour is undefined, usually a deadlock. **[доп.]**

</details>

<details>
<summary><b>Q:</b> What are events in OpenCL used for?</summary>

Для синхронизации **команд в command queue**: управление потоком выполнения, гарантия, что одни операции завершились до начала других. Через `event_wait_list` и выходной `event` в `clEnqueue*`.

**EN:** Events in OpenCL allow for synchronization between commands in a command queue. They can be used to control the execution flow and ensure that certain operations are completed before proceeding to the next ones.

</details>

<details>
<summary><b>Q:</b> Host code executes sequentially, so why do we need events?</summary>

Команды в очередь только **ставятся** (enqueue выполняется асинхронно). Events нужны, когда используются **несколько command queues**, связанных с **разными devices или contexts**: зависимости между такими очередями сам порядок host-кода не обеспечивает.

**EN:** In the host code, the execution is sequential, but events are needed when using multiple command queues associated with different devices or contexts.

</details>

<details>
<summary><b>Q:</b> Describe the "multiple kernels" execution flow.</summary>

Host: `load_problem()` → `kernel()` (execute_kernel на device: kernel_start … kernel_end) → `sync()` (finish) → `get_results()` → затем то же для Kernel 2.

Kernels могут быть одинаковыми или разными, и все вызываются из host-кода CPU.

**EN:** The GPU's main function, kernel, is invoked from the CPU host code: load the problem, execute the kernel, synchronize (finish), get the results, then run kernel 2. CPU host code can process multiple kernels codes, each with the same or different functionality.

</details>

<details>
<summary><b>Q:</b> Which functions release OpenCL objects at the end?</summary>

- `clReleaseMemObject(cl_mem)`
- `clReleaseKernel(cl_kernel)`
- `clReleaseProgram(cl_program)`
- `clReleaseCommandQueue(cl_command_queue)`
- `clReleaseContext(cl_context)`

**EN:** We need to release memory from the objects, kernels, and program once we finish the processing: clReleaseMemObject, clReleaseKernel, clReleaseProgram, clReleaseCommandQueue and clReleaseContext.

</details>

<details>
<summary><b>Q:</b> How do you find out how much global memory a device has?</summary>

`clGetDeviceInfo(device, CL_DEVICE_GLOBAL_MEM_SIZE, sizeof(cl_ulong), &size, NULL);`

**EN:** To find out the amount of global memory, call clGetDeviceInfo() with CL_DEVICE_GLOBAL_MEM_SIZE.

</details>
