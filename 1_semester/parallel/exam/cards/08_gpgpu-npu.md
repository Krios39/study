# Карточки — Лекция 08: General-Purpose GPU and NPU Programming

<details>
<summary><b>Q:</b> What is a GPGPU?</summary>

A general-purpose GPU — это GPU, который выполняет **неспециализированные вычисления**, то есть задачи, которые обычно делает CPU. Примеры: physics, encryption/decryption, scientific computations, cryptocurrencies (Bitcoin), image processing.

**EN:** A general-purpose GPU (GPGPU) is a graphics processing unit (GPU) that performs non-specialized calculations, which are tasks typically conducted by the CPU. We use it for physics calculations, encryption/decryption, scientific computations, cryptocurrencies such as Bitcoin, and image processing.

</details>

<details>
<summary><b>Q:</b> CPU vs GPU: cores, clock speed, and which workloads each is better at?</summary>

- **CPU:** few cores, оптимизированы для serial processing. Clock speed выше, поэтому CPU быстрее на одиночных вычислениях и эффективнее в **small-scale iterative** algorithms.
- **GPU:** thousands of smaller, more efficient cores. Лучше в **large-scale parallel** iterations.
- Комбинация CPU + GPU даёт лучшую производительность.

**EN:** CPUs consist of a few cores optimized for serial processing or a limited parallel, and with a higher clock speed CPUs are faster at individual calculations and more efficient in small-scale iterative algorithms. GPUs consist of a thousand smaller, more efficient cores and perform better in large-scale parallel computing iterations; a GPU and CPU combination can deliver much better performance.

</details>

<details>
<summary><b>Q:</b> What are host code and kernel code?</summary>

- **Host code**: последовательная часть, выполняется на **CPU**. Управляет устройством, памятью и запуском kernels.
- **Kernel code**: параллельная часть, выполняется на **GPU** (device), во многих экземплярах.

**EN:** We use one code consisting of two parts, Host and Kernel codes. A serial portion of the code runs on the CPU (Host Code), and a parallel portion of the code runs on the GPU (Kernel code).

</details>

<details>
<summary><b>Q:</b> What is CUDA and what is its main limitation?</summary>

Parallel computing platform and programming model от **NVIDIA** для GPGPU. Работает на Windows, Linux, macOS, но **только на NVIDIA hardware**. Это proprietary framework.

**EN:** CUDA is a parallel computing platform and programming model developed by NVIDIA for general computing on graphical processing units (GPUs). CUDA is able to run on Windows, Linux, and MacOS, but only using NVIDIA hardware.

</details>

<details>
<summary><b>Q:</b> What are the 4 steps of a typical CUDA program (host side)?</summary>

1. Allocate memory on the GPU
2. Transfer input data to the GPU
3. Launch kernel on the GPU
4. Transfer output data to CPU

Kernel помечается `__global__`.

**EN:** A typical CUDA program will allocate memory on the GPU, transfer input data to the GPU, launch kernel on the GPU, and transfer output data to CPU. The kernel is marked `__global__` and contains the code executed on the GPU.

</details>

<details>
<summary><b>Q:</b> What is OpenCL? Who maintains it, and which devices can it run on?</summary>

**Open Computing Language**: открытый стандарт для параллельных программ на устройствах разных вендоров. Поддерживает **Khronos Group**, основные сторонники Apple, AMD, Intel. Рассчитан на **heterogeneous computing**: CPUs, GPUs, DSPs, FPGAs.

**EN:** OpenCL (Open Computing Language) is a framework for writing programs that execute in parallel on different compute devices (such as CPUs and GPUs) from different vendors. Its standards are maintained by the Khronos group, its major backers are Apple, AMD and Intel, and it is designed for "heterogenous computing", executable on CPUs, GPUs, DSPs, and FPGAs.

</details>

<details>
<summary><b>Q:</b> Name the restrictions of OpenCL kernels mentioned in the lecture.</summary>

- No **recursion**
- No **variadic** functions
- No **function pointers**
- **Cannot dynamically allocate memory** on the device (нет malloc в kernel)

**EN:** OpenCL has some restrictions: no recursion, variadic, or function pointer. It also cannot dynamically allocate memory from device (GPU).

</details>

<details>
<summary><b>Q:</b> CUDA vs OpenCL: vendor, portability, licence, libraries, community?</summary>

| | CUDA | OpenCL |
|---|---|---|
| Vendor | только NVIDIA | множество (AMD, NVIDIA, Intel, Apple…) |
| Portability | только NVIDIA HW | переносим, если без vendor extensions |
| Licence | proprietary | open standard |
| Libraries | extensive | меньше |
| Community | больше | растёт, меньше |
| Performance | зависит от кода и железа | то же самое |

**EN:** CUDA is implemented by only NVIDIA, is a proprietary framework of NVIDIA, has extensive high-performance libraries and a larger community. OpenCL is implemented by TONS of vendors, can be ported to various other hardware as long as vendor-specific extensions are avoided, is an open-source standard, and has a growing community not as large as CUDA; performance of both depends on code quality, hardware type and other variables.

</details>

<details>
<summary><b>Q:</b> Translate CUDA terms to OpenCL: Grid, Block, Thread, Shared Memory, Registers.</summary>

- Grid → **NDRange**
- Block → **Work group**
- Thread → **Work item**
- Shared Memory → **Local Memory**
- Registers → **Private Memory**

(и ещё: Thread ID → Global ID, Block Index → Block/Group ID, Thread Index → Local ID)

**EN:** In the terminology table, CUDA Grid corresponds to OpenCL NDRange, Block to Work group, Thread to Work item, Shared Memory to Local Memory, and Registers to Private Memory. Thread ID maps to Global ID, Block Index to Block ID and Thread Index to Local ID.

</details>

<details>
<summary><b>Q:</b> Is "local memory" the same thing in CUDA and OpenCL?</summary>

**Нет.**
- В OpenCL **local memory** общая для work-group, это аналог CUDA **shared memory**.
- В CUDA **local memory** — приватные данные потока, физически лежащие в global memory. В таблице слайда она сопоставлена OpenCL **Global Memory**.

**EN:** No: in OpenCL, local memory is accessible to all work-items within a workgroup, which corresponds to CUDA Shared Memory. CUDA Local Memory maps to OpenCL Global Memory in the terminology table, because it is per-thread data stored in device memory.

</details>

<details>
<summary><b>Q:</b> Match framework to developer and key advantage: oneAPI, SYCL, HIP, Numba, Triton.</summary>

- **oneAPI**: Intel, C++/DPC++. Единое программирование для CPU, GPU, FPGA.
- **SYCL**: Khronos, C++. Portable **single-source** GPU programming.
- **HIP**: AMD, CUDA-like C++. Работает на AMD **и** NVIDIA.
- **Numba**: Anaconda, Python. **JIT**-компиляция Python для GPU.
- **Triton**: OpenAI, Python. Простые custom GPU kernels для deep learning.

**EN:** oneAPI from Intel (C++, DPC++) gives unified programming for CPU, GPU, FPGA; SYCL from the Khronos Group (C++) gives portable single-source GPU programming; HIP from AMD (CUDA-like C++) runs on AMD and NVIDIA GPUs. Numba from Anaconda can JIT compile Python code for GPU, and Triton from OpenAI gives easy custom GPU kernels for deep learning.

</details>

<details>
<summary><b>Q:</b> PyTorch vs CUDA/OpenCL/SYCL/oneAPI: what is the main difference?</summary>

- **PyTorch:** high-level Python API для DL. GPU control и tuning автоматические (cuDNN, TorchScript, Triton), пример `torch.matmul(a, b)`.
- **CUDA/OpenCL/SYCL/oneAPI:** low-level C/C++ kernels для general-purpose вычислений. Разработчик сам пишет kernels и оптимизирует вручную.

**EN:** PyTorch is high-level (Python API) for deep learning and AI model training, GPU control is automatic and performance tuning is automated via cuDNN, TorchScript and Triton. CUDA / OpenCL / SYCL / oneAPI are low-level (C/C++ kernels) for general-purpose GPU computation, with manual control where the developer writes kernels and fully manual optimization.

</details>

<details>
<summary><b>Q:</b> Place in High / Mid / Low level: PyTorch, cuDNN, OpenCL, JAX, ROCm, SYCL, TensorFlow, Triton, CUDA, oneAPI.</summary>

- **High:** PyTorch, TensorFlow, JAX
- **Mid:** cuDNN, ROCm, Triton
- **Low:** OpenCL, CUDA, SYCL, oneAPI

**EN:** High-level: PyTorch, TensorFlow, JAX. Mid-level: cuDNN, ROCm, Triton. Low-level: OpenCL, CUDA, SYCL, oneAPI.

</details>

<details>
<summary><b>Q:</b> What is an NPU and how does it differ from a GPU?</summary>

**Neural Processing Unit** — специализированный процессор только для **AI/ML**, «mimics how the human brain works».
- **GPU** — generalist: параллельная математика и графика, высокое энергопотребление.
- **NPU** — specialist для AI (inference), **гораздо меньше энергии и батареи**.

**EN:** An NPU is a specialized processor built strictly for artificial intelligence (AI) and machine learning tasks, designed to mimic how the human brain works. A GPU is a powerful generalist for heavy graphics and parallel math, while an NPU is a specialist designed strictly for AI tasks while using less battery and power.

</details>

<details>
<summary><b>Q:</b> CPU vs GPU vs NPU execution models: name and primary role of each.</summary>

- **CPU (The Brain):** general-purpose logic & control, fast serial execution, limited parallelism.
- **GPU (Massive SIMD):** heavy parallel math & graphics, thousands of ops simultaneously, high power draw, programmed via OpenCL/CUDA.
- **NPU (Spatial Tensor):** dedicated AI & neural workloads (matrix math), ultra-low power, targeted via OpenVINO.

**EN:** CPU (The Brain) does general-purpose logic and control, with fast serial execution and limited parallel power. GPU (Massive SIMD) does heavy parallel math and graphics with high power draw, programmed with OpenCL or CUDA, and NPU (Spatial Tensor) handles dedicated AI and neural workloads with ultra-low power, targeted using frameworks like OpenVINO.

</details>

<details>
<summary><b>Q:</b> What do TOPS, W and TOPS/W mean? Which processor has the best TOPS/W?</summary>

- **TOPS** — Tera Operations Per Second, то есть скорость.
- **W** — мощность (watts).
- **TOPS/W** — работа на 1 Вт, то есть энергоэффективность. Чем выше, тем лучше.

Порядок по слайду: CPU ~0.3, iGPU ~1.2, **NPU 8.0+ TOPS/W** (NPU: 45–120+ TOPS при 2–10 W).

**EN:** TOPS (Tera Operations Per Second) is how many trillions of math calculations the chip can do in one second, W (Watts) is how much electrical power it burns, and TOPS/W is how much work the chip gets done for every single watt. A higher TOPS/W number means the chip is much more energy-efficient: about 0.3 for the CPU, 1.2 for the iGPU and 8.0+ TOPS/W for the dedicated NPU.

</details>

<details>
<summary><b>Q:</b> Memory access model and optimal tasks for CPU, iGPU and NPU (from the metrics table)?</summary>

- **CPU:** L3 Cache → DRAM, sequential logic.
- **iGPU:** shared system RAM, batch image/video.
- **NPU:** direct local SRAM, continuous local AI.

**EN:** From the metrics table: the host CPU uses L3 cache and DRAM and suits sequential logic, the iGPU uses shared system RAM and suits batch image/video. The dedicated NPU uses direct local SRAM and suits continuous local AI.

</details>

<details>
<summary><b>Q:</b> How is a GPU vs an NPU programmed in heterogeneous systems? What is the modern trend?</summary>

- GPU: low-level фреймворки **OpenCL / CUDA** (custom kernels).
- NPU: AI-фреймворки, например **Intel OpenVINO** (inference).
- Trend: **CPU + GPU + NPU** в одной системе, каждая нагрузка идёт на подходящее железо.

**EN:** The GPU is programmed using low-level frameworks like OpenCL or CUDA, and the NPU is programmed using specialized AI frameworks like Intel OpenVINO for AI inference. The modern trend is that heterogeneous systems now combine CPU + GPU + NPU to run different workloads on the best hardware for the job.

</details>

<details>
<summary><b>Q:</b> What does this OpenVINO code print on the lecturer's laptop?

```cpp
ov::Core core;
std::string full_name = core.get_property("NPU", ov::device::full_name);
std::cout << "Success! Connected to: " << full_name << std::endl;
```
</summary>

`Success! Connected to: Intel(R) AI Boost`

Мысль слайда: в отличие от OpenCL (свои kernels и buffers вручную), OpenVINO позволяет обратиться к NPU в несколько строк.

**EN:** Output on our test laptop: Success! Connected to: Intel(R) AI Boost. Unlike OpenCL, where you write custom kernel code and manage buffers manually, AI runtimes like OpenVINO let you target the NPU with just a few lines of code.

</details>

<details>
<summary><b>Q:</b> Steps of adding two vectors on an NPU with OpenVINO?</summary>

1. Создать `ov::op::v0::Parameter` (f32, Shape{1024}) ×2
2. Узел `ov::op::v1::Add(p1, p2)`, то есть граф операций
3. `ov::Model(...)` из outputs и parameters
4. `core.compile_model(model, "NPU")`
5. `create_infer_request()`
6. Заполнить `ov::Tensor`, вызвать `set_input_tensor(i, t)`
7. `infer()`
8. `get_output_tensor().data<float>()`

Вместо kernel здесь **model/graph**.

**EN:** With OpenVINO the computation is described as a model, a graph of operations: two Parameter inputs, an Add node, then the model is compiled for the NPU and run through an infer request with input and output tensors. There is no hand-written kernel as in OpenCL. **[доп.]**

</details>

<details>
<summary><b>Q:</b> Define NDRange, work-group, wavefront, work-item.</summary>

- **NDRange**: index space, задаёт **число work-items** на устройстве (1–3 измерения).
- **Work-item**: один экземпляр kernel (поток).
- **Work-group**: группа work-items. На неё делится NDRange.
- **Wavefront**: аппаратная группа work-items (AMD, HW-specific size), на которые делится work-group. Аналог NVIDIA warp.

**EN:** NDRange is to specify the number of work items on a compute device. Work items are divided into work groups, the work group is divided into wavefronts, and a wavefront is a group of work items.

</details>

<details>
<summary><b>Q:</b> What do `get_global_id`, `get_local_id`, `get_group_id`, `get_local_size`, `get_num_groups`, `get_global_size` return?</summary>

- `get_global_id(d)`: ID work-item во всём NDRange, $[0, WI)$
- `get_local_id(d)`: ID внутри work-group, $[0, WI/WG)$
- `get_group_id(d)`: ID work-group, $[0, WG)$
- `get_local_size(d)`: work-items в группе $= WI/WG$
- `get_num_groups(d)`: число групп $WG$
- `get_global_size(d)`: всего work-items $WI$

(+ `get_work_dim()` даёт число измерений, `get_global_offset(d)` — offset из `clEnqueueNDRangeKernel`)

**EN:** get_global_id gives the ID of the current work-item [0,WI), get_local_id the ID of the work-item within the work-group [0, WI/WG), and get_group_id the ID of the current work-group [0, WG). get_local_size is the number of work-items per work-group = WI/WG, get_num_groups the total number of work-groups (WG), and get_global_size the total number of work-items (WI).

</details>

<details>
<summary><b>Q:</b> global size = 1024, local size = 64. How many work-groups? What are `get_group_id(0)` and `get_local_id(0)` for global id 200?</summary>

- Work-groups: $1024/64 = 16$
- `get_group_id(0)` $= \lfloor 200/64 \rfloor = 3$
- `get_local_id(0)` $= 200 \bmod 64 = 8$

(проверка: $3\cdot 64 + 8 = 200$)

**EN:** With a global size of 1024 and a local size of 64 there are 16 work-groups. Global id 200 is in work-group 3 with local id 8, since 3 times 64 plus 8 is 200. **[доп.]**

</details>

<details>
<summary><b>Q:</b> Describe the OpenCL memory model: who can access global, constant, local, private, host memory?</summary>

- **Global**: любой work-item читает и пишет любое место (память устройства).
- **Constant**: память устройства, **read-only** для kernels.
- **Local**: общая для **всех work-items одной work-group**.
- **Private**: только **один work-item** (`__private`).
- **Host**: основная RAM хоста. Обмен с device идёт через buffers.

**EN:** Global memory is part of the compute device memory and any work item can read/write any location within it, while constant memory is part of the compute device memory and is read-only. Local memory is accessible to all work-items within a workgroup, private memory can only be accessed by one work item (qualifier `__private`), and host memory is the memory attached to the host device, usually the computer's main memory.

</details>

<details>
<summary><b>Q:</b> How do you find out the amount of global memory of a device?</summary>

`clGetDeviceInfo(device, CL_DEVICE_GLOBAL_MEM_SIZE, sizeof(cl_ulong), &mem, NULL);`

(аналогично `CL_DEVICE_LOCAL_MEM_SIZE`, `CL_DEVICE_MAX_MEM_ALLOC_SIZE`, `CL_DEVICE_MAX_WORK_GROUP_SIZE`, `CL_DEVICE_MAX_COMPUTE_UNITS`)

**EN:** To find out the amount of global memory, call clGetDeviceInfo() with CL_DEVICE_GLOBAL_MEM_SIZE.

</details>

<details>
<summary><b>Q:</b> What are the two types of synchronization in OpenCL?</summary>

1. Among **work-items** within a **work-group** (barrier).
2. Among **command queues** within a **context**.

**EN:** Two types of synchronization: synchronization among work items within a work group, and synchronization among command queues within a context.

</details>

<details>
<summary><b>Q:</b> What does `barrier(CLK_LOCAL_MEM_FENCE)` / `work_group_barrier()` do? What flags exist?</summary>

Каждый work-item ждёт, пока **все work-items его work-group** дойдут до этого барьера, затем все продолжают.

Flags:
- `CLK_LOCAL_MEM_FENCE`: упорядочивает доступ к local memory;
- `CLK_GLOBAL_MEM_FENCE`: упорядочивает доступ к global memory.

Барьер действует **только внутри work-group**, не между группами.

**EN:** Barrier operation lets work item waits until all work items have reached the same barrier, and then all work items continue to run; work-items in a work-group must execute work_group_barrier() before any thread can continue. barrier() has two flags: CLK_GLOBAL_MEM_FENCE (only for global memory) and CLK_LOCAL_MEM_FENCE (only for local memory).

</details>

<details>
<summary><b>Q:</b> List the OpenCL objects you need to run a kernel (context, program, …) with one-line roles.</summary>

- **Context**: связывает устройства и память.
- **Program**: содержит kernels и компилирует под устройства.
- **Kernel**: функция на устройстве.
- **Command Queue**: исполнение и передача данных host↔device.
- **Buffer** (`cl_mem`): данные на устройстве.

Операции: **Write to buffer → Execute kernel → Read from buffer**.

**EN:** To use the GPU/CPU through OpenCL one needs a context (establishes connections between different devices and memory), a program (hosts kernels and compiles code for different devices), a kernel (method running in the device), a command queue (manages task execution and data transfers between the CPU and devices) and a buffer (holds data that kernels will process). The operations are write to buffer, execute kernel, and read from a buffer to get the result back into the HOST program.

</details>

<details>
<summary><b>Q:</b> Put the OpenCL host program steps in order.</summary>

1. `clGetPlatformIDs`
2. `clGetDeviceIDs`
3. `clCreateContext`
4. `clCreateCommandQueue` (`...WithProperties`)
5. `clCreateBuffer`
6. `clEnqueueWriteBuffer`
7. `clCreateProgramWithSource`
8. `clBuildProgram`
9. `clCreateKernel`
10. `clSetKernelArg`
11. `clEnqueueNDRangeKernel`
12. `clEnqueueReadBuffer`
13. `clRelease*` (MemObject, Kernel, Program, CommandQueue, Context)

**EN:** The host program first gets information about the platform and the devices, creates an OpenCL context, a command queue and memory buffer objects, and transfers data to memory buffers on the device. It then creates and builds the program object, creates the kernel object, sets kernel arguments, executes the kernel, reads memory objects back, and finally releases the memory, kernels and program.

</details>

<details>
<summary><b>Q:</b> Explain the arguments: `clEnqueueNDRangeKernel(queue, kernel, 1, NULL, &global, &local, 0, NULL, NULL)`.</summary>

- `1`: work_dim (1D NDRange)
- `NULL`: global work offset
- `&global`: global work size (всего work-items)
- `&local`: local work size (work-items в группе)
- `0, NULL`: wait list событий (пусто)
- `NULL`: выходное event не нужно

**EN:** The call executes the kernel with work_dim 1, no global offset, the global work size and the local work size, followed by an empty event wait list and no output event. **[доп.]**

</details>

<details>
<summary><b>Q:</b> What does `CL_TRUE` mean in `clEnqueueWriteBuffer(queue, buf, CL_TRUE, 0, size, A, 0, NULL, NULL)`?</summary>

**Blocking write**: вызов возвращается только после того, как данные скопированы и host-буфер `A` можно снова использовать. `0` — это offset в буфере, `size` — число байт.

**EN:** CL_TRUE makes clEnqueueWriteBuffer a blocking write: the call returns only after the data has been copied, so the host array can be reused. The 0 is the offset in the buffer and size is the number of bytes. **[доп.]**

</details>

<details>
<summary><b>Q:</b> What is the difference between online and offline compilation of OpenCL kernels?</summary>

- **Online:** kernel source компилируется **во время выполнения** программы (`clCreateProgramWithSource` + `clBuildProgram`).
- **Offline:** используется **заранее скомпилированная** программа, которую загружают перед запуском.

**EN:** To compile the kernel while the program is running is online execution, or you can use a precompiled OpenCL program that you load before running, which is offline execution.

</details>

<details>
<summary><b>Q:</b> Write the OpenCL kernel for C = A + B and explain how it replaces the loop.</summary>

```c
__kernel void vector_add(__global const int *A, __global const int *B, __global int *C) {
    int i = get_global_id(0);
    C[i] = A[i] + B[i];
}
```
Цикла `for` нет: запускается N work-items, каждый обрабатывает **свой** индекс `i`.

**EN:** The kernel program is the program that will be processed in the GPU platform: each work-item gets the index of the current element with get_global_id(0) and computes C[i] = A[i] + B[i]. The traditional loop disappears, and the data-parallel kernel is executed over "n" work-items.

</details>

<details>
<summary><b>Q:</b> How do you pass a scalar vs a buffer to a kernel with `clSetKernelArg`?</summary>

```c
clSetKernelArg(kernel, 0, sizeof(int),    (void*)&alpha);     // скаляр по значению
clSetKernelArg(kernel, 1, sizeof(cl_mem), (void*)&a_mem_obj); // буфер — handle cl_mem
```
Индекс аргумента — его позиция в сигнатуре `__kernel`.

**EN:** A scalar is passed by value with clSetKernelArg(kernel, 0, sizeof(int), &alpha), and a buffer is passed as its cl_mem handle with sizeof(cl_mem). The argument index is the position of the parameter in the `__kernel` signature. **[доп.]**

</details>

<details>
<summary><b>Q:</b> Why do the example programs call `clGetPlatformIDs` twice?</summary>

Идиома двух вызовов:
1. `clGetPlatformIDs(0, NULL, &count)` узнаёт **количество**.
2. Выделяется массив, затем `clGetPlatformIDs(count, platforms, NULL)` **заполняет** его.

Так же делают `clGetDeviceIDs` и `clGetDeviceInfo` для строк (сначала размер, потом данные).

**EN:** The first call clGetPlatformIDs(0, NULL, &count) returns only the number of platforms, then an array is allocated and the second call fills it. The same two-call pattern is used for clGetDeviceIDs and for string values of clGetDeviceInfo. **[доп.]**

</details>

<details>
<summary><b>Q:</b> What is wrong with this timing in the example host code?

```c
clock_t start = clock();
...
ret = clEnqueueNDRangeKernel(queue, kernel, 1, NULL, &g, &l, 0, NULL, NULL);
clock_t end = clock();
ret = clEnqueueReadBuffer(queue, c_mem, CL_TRUE, ...);
```
</summary>

`clEnqueueNDRangeKernel` **неблокирующий**: он только ставит kernel в очередь. `end` берётся до того, как kernel реально выполнился, поэтому время kernel не измеряется. Нужно сначала `clFinish(queue)` (или event profiling), а потом брать `end`.

**EN:** clEnqueueNDRangeKernel is non-blocking, it only enqueues the kernel, so the end time is taken before the kernel has actually run. One should call clFinish(queue), or use event profiling, before taking the end time. **[доп.]**

</details>

<details>
<summary><b>Q:</b> Kernel `C[i] = alpha*A[i] + B[i]` with alpha=2, A[i]=i, B[i]=1024-i. What is C[i]?</summary>

$C[i] = 2i + 1024 - i = i + 1024$. Например, C[0]=1024, C[9]=1033.

**EN:** With alpha = 2, A[i] = i and B[i] = 1024 - i, the kernel gives C[i] = 2i + 1024 - i = i + 1024, for example C[0] = 1024. **[доп.]**

</details>

<details>
<summary><b>Q:</b> How can host code run multiple kernels, and why can that give global synchronization?</summary>

Host последовательно запускает Kernel 1 (`kernel() → sync() → get_results()`), потом Kernel 2 и т.д. Kernels могут быть одинаковыми или разными. Между запусками **все** work-items предыдущего kernel уже завершены. Это синхронизация по всему NDRange, которой не даёт barrier внутри work-group.

**EN:** The GPU's main function, kernel, is invoked from the CPU host code, and CPU host code can process multiple kernels codes, each with same or different functionality. When the host launches the next kernel, all work-items of the previous kernel have finished, which gives synchronization over the whole NDRange that a work-group barrier cannot give.

</details>

<details>
<summary><b>Q:</b> Which functions release OpenCL resources?</summary>

`clReleaseMemObject(buf)`, `clReleaseKernel(kernel)`, `clReleaseProgram(program)`, `clReleaseCommandQueue(queue)`, `clReleaseContext(context)`.

(перед этим можно вызвать `clFlush` / `clFinish(queue)`)

**EN:** We need to release memory from the objects, kernels, and program once we finish the processing. The functions are clReleaseMemObject, clReleaseKernel, clReleaseProgram, clReleaseCommandQueue and clReleaseContext.

</details>
