# Карточки — Лекция 09: OpenCL I

<details>
<summary><b>Q:</b> Define GPGPU and give example applications.</summary>

A general-purpose GPU — GPU, который выполняет **non-specialized calculations**, то есть задачи, которые обычно делает CPU. Примеры: physics, encryption/decryption, scientific computations, Bitcoin mining, image processing.

**EN:** A general-purpose GPU (GPGPU) is a graphics processing unit that performs non-specialized calculations, which are tasks typically conducted by the CPU. Examples: physics calculations, encryption/decryption, scientific computations, cryptocurrencies such as Bitcoin, image processing.

</details>

<details>
<summary><b>Q:</b> Why is a GPU faster than a CPU for some tasks, yet a CPU is faster for others?</summary>

- **GPU:** тысячи небольших ядер, parallel architecture, поэтому выигрывает на **large-scale parallel** iterations.
- **CPU:** несколько мощных ядер с **higher clock speed**, поэтому быстрее на **отдельных вычислениях** и в **small-scale iterative** algorithms.
- Лучше всего работает комбинация CPU + GPU.

**EN:** GPUs consist of a thousand smaller, more efficient cores, so GPU performance is better than CPU in large-scale parallel computing iterations. CPU has a higher clock speed, so CPUs are faster at individual calculations and more efficient in small-scale iterative algorithms. A GPU and CPU combination can deliver much better performance.

</details>

<details>
<summary><b>Q:</b> Which part of the code runs on the CPU and which on the GPU?</summary>

- **Host code** (serial part) выполняется на **CPU**.
- **Kernel code** (parallel part) выполняется на **GPU**.

**EN:** A serial portion of the code runs on the CPU (Host Code). A parallel portion of the code runs on the GPU (Kernel code).

</details>

<details>
<summary><b>Q:</b> CUDA: who develops it, and where does it run?</summary>

**NVIDIA**. Работает на Windows, Linux, macOS, но **только на NVIDIA hardware**. OpenCL работает почти на любой ОС и большинстве видов железа.

**EN:** CUDA is a parallel computing platform and programming model developed by NVIDIA. CUDA is able to run on Windows, Linux, and MacOS, but only using NVIDIA hardware, while OpenCL is available to run on almost any operating system and most hardware varieties.

</details>

<details>
<summary><b>Q:</b> What is OpenCL and what are its two code parts?</summary>

**Open Computing Language**: framework для параллельных программ на compute devices разных вендоров (CPU, GPU, …). Две части:
- **Host code**: общая структура, вызывает kernel;
- **Kernel code**: функции на OpenCL C, выполняются на devices.

**EN:** OpenCL (Open Computing Language) is a framework for writing programs that execute in parallel on different compute devices (such as CPUs and GPUs) from different vendors. It has two parts: Host code, which has the general structure and calls the kernel, and Kernel code, the functions which are to run on the compute devices.

</details>

<details>
<summary><b>Q:</b> Who maintains OpenCL, which version is the de-facto standard, and who are the major backers?</summary>

**Khronos Group**. Версии 1.0–2.2, **1.2** — de-facto standard. Major backers: **Apple, AMD, Intel**.

**EN:** OpenCL standards are maintained by the Khronos group; 1.2 still seems to be a sort of de-facto standard. Major backers of OpenCL: Apple, AMD, Intel.

</details>

<details>
<summary><b>Q:</b> On which kinds of devices can OpenCL run?</summary>

CPUs, GPUs, **DSPs**, **FPGAs**. OpenCL рассчитан на **heterogeneous computing**.

**EN:** OpenCL is executable on many devices, including CPUs, GPUs, DSPs, and FPGAs; it is designed for "heterogenous computing".

</details>

<details>
<summary><b>Q:</b> Name OpenCL kernel language restrictions.</summary>

- No recursion
- No variadic functions
- No function pointers
- Cannot dynamically allocate memory on the device

**EN:** No recursion, variadics, or function pointers, and you cannot dynamically allocate memory from the device.

</details>

<details>
<summary><b>Q:</b> Give 4 differences between CUDA and OpenCL.</summary>

1. Vendor: CUDA only NVIDIA, OpenCL — много вендоров.
2. Portability: CUDA only NVIDIA HW, OpenCL переносим (без vendor extensions).
3. Licence: CUDA proprietary, OpenCL open standard.
4. Libraries/community: у CUDA больше, у OpenCL меньше, но растёт.

Performance у обоих не определена заранее: зависит от кода и железа.

**EN:** CUDA is implemented by only NVIDIA and only works using NVIDIA hardware; OpenCL is implemented by tons of vendors and can be ported to various other hardware as long as vendor-specific extensions are avoided. CUDA is a proprietary framework of NVIDIA, OpenCL is an open-source standard. CUDA has extensive libraries and a larger community; OpenCL has a growing community not as large as CUDA.

</details>

<details>
<summary><b>Q:</b> CUDA → OpenCL: Grid, Block, Thread, Thread ID, Block Index, Thread Index?</summary>

- Grid → **NDRange**
- Block → **Work group**
- Thread → **Work item**
- Thread ID → **Global ID**
- Block Index → **Block ID**
- Thread Index → **Local ID**

**EN:** Grid is NDRange, Block is Work group, Thread is Work item, Thread ID is Global ID, Block Index is Block ID, Thread Index is Local ID.

</details>

<details>
<summary><b>Q:</b> CUDA → OpenCL memory names: Shared Memory, Registers, Global/Device Memory?</summary>

- Shared Memory → **Local Memory** (одна work-group)
- Registers → **Private Memory** (один work-item)
- Global/Device Memory → **Global Memory** (доступна всем)

**EN:** Shared Memory becomes Local Memory (one workgroup), Registers become Private Memory (one kernel), and Global/Device Memory becomes Global Memory (all kernels).

</details>

<details>
<summary><b>Q:</b> Platform vs device in OpenCL?</summary>

- **Platform** — **реализация** OpenCL от вендора (Intel, NVIDIA, AMD).
- **Device** — реальное **железо** в машине (конкретный GPU, CPU).

Одна платформа может содержать несколько devices.

**EN:** Platform is an implementation (Intel, Nvidia), device is actual hardware in the machine (a GPU...). One platform can have several devices.

</details>

<details>
<summary><b>Q:</b> What is an OpenCL context?</summary>

Окружение, которое объединяет **одно или несколько devices** и **память** (buffers), а также programs, kernels и command queues для них.

**EN:** A context is one or several devices (like GPUs and CPUs) and memory; programs, kernels and command queues are created in a context.

</details>

<details>
<summary><b>Q:</b> Program vs kernel in OpenCL?</summary>

- **Program** (`cl_program`): контейнер исходного кода/бинарника, **содержит kernels** и компилируется (`clBuildProgram`) под devices.
- **Kernel** (`cl_kernel`): конкретная `__kernel`-функция из программы, «метод», который выполняется на device. Создаётся через `clCreateKernel(program, "name", &ret)`.

**EN:** A Program is the program to host Kernels that will compile code for different devices. A Kernel is a method running in the device, usually the GPU, but it can run on the CPU; it is created from the program by name.

</details>

<details>
<summary><b>Q:</b> What does a command queue do?</summary>

Управляет **выполнением** команд и **передачей данных** между host (CPU) и device. Через неё ставятся в очередь write buffer, NDRange kernel и read buffer. Очередь создаётся для пары context + device.

**EN:** A Command Queue manages task execution and data transfers between the CPU and devices like GPUs: write buffer, execute kernel and read buffer are enqueued into it.

</details>

<details>
<summary><b>Q:</b> What is a buffer, and what are the three buffer-related operations of an OpenCL program?</summary>

**Buffer** (`cl_mem`): память на device с данными для kernel или для обмена host↔device.
1. **Write to buffer**: host → Global Memory устройства.
2. **Execute kernel**: поставить параллельное выполнение.
3. **Read from buffer**: результат device → host.

**EN:** A Buffer holds data that kernels will process or that the host needs to transfer to/from devices. Write to Buffer passes arguments into the Global Memory of the GPU device, Execute Kernel enqueues the parallel execution in the GPU/CPU, and Read from a buffer gets the result from the device back into the HOST program.

</details>

<details>
<summary><b>Q:</b> Put the OpenCL host program steps in the correct order.</summary>

1. Get platform: `clGetPlatformIDs`
2. Get device: `clGetDeviceIDs`
3. Create context: `clCreateContext`
4. Create command queue: `clCreateCommandQueue`
5. Create buffers: `clCreateBuffer`
6. Write input: `clEnqueueWriteBuffer`
7. Load source and create program: `clCreateProgramWithSource`
8. Build: `clBuildProgram`
9. Create kernel: `clCreateKernel`
10. Set args: `clSetKernelArg`
11. Execute: `clEnqueueNDRangeKernel`
12. Read result: `clEnqueueReadBuffer`

**EN:** Get the platform, get the device, create an OpenCL context, create a command queue, create memory buffer objects, transfer the input data to the buffers, create the program object from the kernel source, build it, create the kernel object, set the kernel arguments, execute the kernel, and read the memory objects back.

</details>

<details>
<summary><b>Q:</b> In `cl_int ret = clGetPlatformIDs(1, &platform_id, &ret_num_platforms);`, what is input, what is output, and what is `ret`?</summary>

- `1`: **input**, сколько платформ запрашиваем.
- `&platform_id`, `&ret_num_platforms`: **output**. Функции OpenCL возвращают значения **через аргументы**.
- `ret`: **status/error code** (`CL_SUCCESS` = 0).

**EN:** Functions return values in arguments: 1 is the input, &platform_id and &ret_num_platforms are outputs, and ret is the status/error code.

</details>

<details>
<summary><b>Q:</b> What do `CL_MEM_READ_ONLY` and `CL_MEM_WRITE_ONLY` mean in `clCreateBuffer`, and how are they used in vector add?</summary>

Флаги задают, как **kernel** обращается к буферу:
- A, B — `CL_MEM_READ_ONLY` (kernel только читает);
- C — `CL_MEM_WRITE_ONLY` (kernel только пишет результат).

Host при этом может записывать и читать их через Enqueue Write/Read.

**EN:** The flags say how the kernel accesses the buffer: A and B are CL_MEM_READ_ONLY because the kernel only reads them, C is CL_MEM_WRITE_ONLY because the kernel only writes the result. **[доп.]**

</details>

<details>
<summary><b>Q:</b> Explain the parameters of `clEnqueueWriteBuffer(queue, a_mem_obj, CL_TRUE, 0, LIST_SIZE*sizeof(int), A, 0, NULL, NULL)`.</summary>

- `queue`: куда ставится команда
- `a_mem_obj`: целевой буфер на device
- `CL_TRUE`: **blocking** (возврат после завершения копирования)
- `0`: offset в буфере
- `LIST_SIZE*sizeof(int)`: размер в **байтах**
- `A`: указатель на host-данные
- `0, NULL, NULL`: wait list событий и выходное событие (не используются)

**EN:** It transfers data (list A) to the memory buffer on the device: the command queue, the target buffer, CL_TRUE for a blocking write, offset 0, the size in bytes, the host pointer A, and no events. **[доп.]**

</details>

<details>
<summary><b>Q:</b> Online vs offline kernel compilation?</summary>

- **Online:** исходник kernel компилируется **во время работы** программы (`clCreateProgramWithSource` → `clBuildProgram`). Работает на любом device, но тратит время при запуске.
- **Offline:** используется **заранее скомпилированный** бинарник, его загружают перед запуском.

**EN:** Online execution means to compile the kernel while the program is running; offline execution means to use a precompiled OpenCL program that you load before running.

</details>

<details>
<summary><b>Q:</b> What string must be passed to `clCreateKernel(program, "...", &ret)`?</summary>

**Имя `__kernel`-функции** в исходнике программы, например `"vector_add"` для `__kernel void vector_add(...)`. Если имя не совпадает, kernel не будет создан (ошибка в `ret`).

**EN:** The name of the __kernel function, for example clCreateKernel(program, "vector_add", &ret) for __kernel void vector_add(...).

</details>

<details>
<summary><b>Q:</b> Explain `clEnqueueNDRangeKernel(queue, kernel, 1, NULL, &global_item_size, &local_item_size, 0, NULL, NULL)` with global = 1024, local = 64.</summary>

- `1`: 1-мерное NDRange
- `NULL`: без global offset
- `global = 1024`: всего work-items
- `local = 64`: размер work-group, то есть $1024/64 = 16$ work-groups
- `0, NULL, NULL`: без событий

Вызов **неблокирующий**: только ставит kernel в очередь.

**EN:** It executes the kernel over a one-dimensional NDRange with no offset: 1024 work-items in total, grouped into work groups of 64, so 16 work groups; the call only enqueues the kernel. **[доп.]**

</details>

<details>
<summary><b>Q:</b> Write the vector-add kernel and explain each keyword.</summary>

```c
__kernel void vector_add(__global const int *A, __global const int *B, __global int *C) {
    int i = get_global_id(0);
    C[i] = A[i] + B[i];
}
```
- `__kernel`: точка входа, вызываемая с host (возвращает void)
- `__global`: данные в global memory
- `get_global_id(0)`: индекс этого work-item в измерении 0

**EN:** Kernel program is the program that will be processed in the GPU platform. __kernel marks the entry function, __global marks pointers to global memory, and get_global_id(0) gets the index of the current element to be processed.

</details>

<details>
<summary><b>Q:</b> How does a traditional `for` loop map to a data-parallel OpenCL kernel?</summary>

```c
for (i = 0; i < n; i++) c[i] = a[i] * b[i];
```
превращается в
```c
kernel void dp_mul(global const float *a, global const float *b, global float *c) {
    int id = get_global_id(0);
    c[id] = a[id] * b[id];
}   // execute over n work-items
```
Цикл исчезает: каждая итерация — отдельный work-item, `n` задаётся global size.

**EN:** In data-parallel OpenCL the loop disappears: the loop body becomes the kernel, int id = get_global_id(0) replaces the loop counter, and it executes over "n" work-items.

</details>

<details>
<summary><b>Q:</b> What do you need to install to use OpenCL on AMD, NVIDIA, Intel, and macOS?</summary>

Прежде всего свежий драйвер с поддержкой OpenCL. Плюс:
- AMD → **AMD APP SDK**
- NVIDIA → **CUDA Toolkit**
- Intel → **Intel OpenCL SDK**
- macOS → OpenCL от Apple уже установлен

**EN:** First of all you need to download the newest drivers to your graphics card, since OpenCL will not work without drivers that support OpenCL. For AMD GPUs and CPUs download the AMD APP SDK, for NVIDIA GPUs the CUDA Toolkit, for Intel CPUs/GPUs the Intel OpenCL SDK; on Mac OS X Apple's OpenCL implementation should already be installed.

</details>

<details>
<summary><b>Q:</b> In which language is the host program written?</summary>

На **C** (OpenCL API — это C API). Есть bindings для **C++** и **Python** (например, PyOpenCL).

**EN:** The host program is written in C, but bindings for other languages like C++ and Python exist.

</details>

<details>
<summary><b>Q:</b> What's wrong here?

```c
__kernel void add(__global int *A, __global int *B, __global int *C) {
    for (int i = 0; i < 1024; i++) C[i] = A[i] + B[i];
}
```
(launched with global size 1024)
</summary>

Каждый из 1024 work-items выполняет **весь цикл**: работа повторяется 1024 раза, параллелизма нет, и все пишут в одни и те же ячейки. Должно быть `int i = get_global_id(0); C[i] = A[i] + B[i];`.

**EN:** Every one of the 1024 work-items runs the whole loop, so the work is repeated 1024 times and there is no parallelism; the kernel should use int i = get_global_id(0) and compute only C[i] = A[i] + B[i]. **[доп.]**

</details>
