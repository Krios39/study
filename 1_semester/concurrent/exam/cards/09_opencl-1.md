# Карточки — Лекция 09: OpenCL I

<details>
<summary><b>Q:</b> What is GPGPU, and why is a GPU faster than a CPU for some tasks but slower for others?</summary>

**GPGPU** (general-purpose GPU) — видеокарту используют не для графики, а для **обычных вычислений** (non-specialized calculations), которые раньше делал CPU: физика, шифрование, научные расчёты, Bitcoin, обработка изображений.
- **GPU**: **тысячи маленьких ядер**, parallel processing architecture, поэтому выигрывает, когда одну и ту же операцию надо сделать над огромным количеством данных (**large-scale parallel**).
- **CPU**: **мало мощных ядер** с высокой тактовой частотой (clock speed), поэтому быстрее на **отдельных вычислениях** и в небольших итеративных (small-scale iterative) алгоритмах.
- Вывод: лучше всего **комбинация CPU + GPU** — последовательную часть делает CPU, массово-параллельную GPU.

**EN:** A general-purpose GPU (GPGPU) is a GPU that performs non-specialized calculations, which are tasks typically conducted by the CPU, for example physics, encryption, scientific computations, Bitcoin or image processing. CPUs consist of a few cores optimized for serial processing or limited parallelism; GPUs consist of a thousand smaller, more efficient cores, so thanks to their parallel processing architecture they execute many calculations simultaneously and are better in large-scale parallel computing iterations. The CPU has a higher clock speed, so it is faster at individual calculations and more efficient in small-scale iterative algorithms. A GPU and CPU combination can deliver much better performance.

</details>

<details>
<summary><b>Q:</b> Explain the split of a GPU program into host code and kernel code. Why is it split this way?</summary>

- **Host code** — **последовательная** часть, выполняется на **CPU**. Это «управляющий»: готовит данные, выбирает устройство, копирует данные на него, запускает kernel и забирает результат.
- **Kernel code** — **параллельная** часть, выполняется на **GPU** (device): одна функция, которую одновременно запускают тысячи экземпляров, каждый над своим кусочком данных.

Зачем: каждая часть работает там, где она эффективна (см. CPU vs GPU). Следствие: у host и device **разная память**, поэтому данные приходится явно передавать туда и обратно (allocate → copy in → run kernel → copy out), и эта передача стоит времени.

**EN:** A serial portion of the code runs on the CPU (host code), and a parallel portion of the code runs on the GPU (kernel code). The host code has the general structure of the program and calls the kernel. A typical program structure is: allocate memory on the GPU, transfer the input data to the GPU, launch the kernel on the GPU, and transfer the output data back to the CPU.

</details>

<details>
<summary><b>Q:</b> What is OpenCL, and what does it mean that it is designed for heterogeneous computing?</summary>

**OpenCL** (Open Computing Language) — **открытый стандарт** (framework) для параллельных программ, которые работают на **разных устройствах от разных производителей** (AMD, Intel, NVIDIA…).
- **Heterogeneous computing**: одна программа может использовать устройства **разных типов** — CPU, GPU, DSP, FPGA.
- Framework задаёт **язык для kernels** (OpenCL C) и API для host-программы (на C, есть bindings для C++ и Python).
- Почему переносим: каждый вендор даёт свою **реализацию** (platform) стандарта через драйвер, а код пишется под стандарт, а не под конкретное железо.
- Цена переносимости: язык kernels ограничен — **нет рекурсии, variadic-функций, указателей на функции, нельзя динамически выделять память** на device.

**EN:** OpenCL (Open Computing Language) is a framework for writing programs that execute in parallel on different compute devices (such as CPUs and GPUs) from different vendors. It is an alternative to CUDA designed for heterogeneous computing: it is executable on many devices, including CPUs, GPUs, DSPs and FPGAs. The framework defines a language to write kernels in; these kernels are the functions which are to run on the compute devices, and the host code calls them. The kernel language has restrictions: no recursion, variadics or function pointers, and you cannot dynamically allocate memory from the device.

</details>

<details>
<summary><b>Q:</b> CUDA vs OpenCL: what is the difference and when would you choose which?</summary>

Идея одна и та же: host-программа + kernels, тысячи параллельных потоков. Разница — в **открытости и переносимости**:
- **CUDA**: проприетарная платформа **NVIDIA**, работает **только на железе NVIDIA**; зато больше библиотек и сообщество.
- **OpenCL**: **открытый стандарт**, реализован многими вендорами, работает на CPU/GPU/FPGA разных производителей — переносим, если не использовать vendor-specific extensions.
- Производительность заранее не определена ни у кого: зависит от кода и железа.

Понятия совпадают, отличаются названия: CUDA thread = OpenCL **work-item**, block = **work-group**, grid = **NDRange**.

Выбор: только NVIDIA и нужны готовые библиотеки → CUDA; нужна переносимость на разное железо → OpenCL.

**EN:** Both have the same structure of a host program plus kernels. CUDA is a parallel computing platform and programming model developed by NVIDIA; it is proprietary and only works on NVIDIA hardware, but it has extensive libraries and a larger community. OpenCL is an open standard implemented by tons of vendors and can be ported to various hardware as long as vendor-specific extensions are avoided; its community is growing but smaller. Performance is not determined by the framework but by the quality of the code and the hardware. The concepts map directly: a CUDA grid, block and thread are an OpenCL NDRange, work group and work item.

</details>

<details>
<summary><b>Q:</b> Explain the main OpenCL objects (platform, device, context, command queue, program, kernel, buffer) and why each is needed.</summary>

- **Platform** — **реализация** OpenCL от вендора (Intel, NVIDIA); нужна, чтобы найти доступное железо.
- **Device** — **реальное устройство** (конкретный GPU или CPU), на котором будет счёт.
- **Context** — «рабочее окружение»: одно или несколько devices + их память; внутри него создаётся всё остальное.
- **Command queue** — канал host → device: через неё ставятся команды (передать данные, запустить kernel, прочитать результат).
- **Program** — контейнер с исходником kernels, который **компилируется под выбранные devices**.
- **Kernel** — конкретная функция из program, которая выполняется на device.
- **Buffer** — память на device с данными для kernel или для обмена с host.

Смысл: host не может просто «вызвать функцию на GPU» — нужно выбрать железо, скомпилировать под него код и явно гонять данные через очередь.

**EN:** A platform is an implementation (Intel, NVIDIA), a device is actual hardware in the machine (a GPU). To work with a device we need a context (one or several devices and memory); a program, which hosts kernels and compiles the code for different devices; a kernel, a method running on the device, usually the GPU but it can be the CPU; a command queue, which manages task execution and data transfers between the CPU and devices; and buffers, which hold data that kernels will process or that the host needs to transfer to or from devices.

</details>

<details>
<summary><b>Q:</b> Describe the steps of an OpenCL host program and why each is needed.</summary>

Host-программа **управляет выполнением kernels** на устройствах. Шаги группируются в пять этапов:
1. **Настройка**: выбрать platform и device, создать context и command queue — понять, на чём считаем, и получить канал для команд.
2. **Память**: создать buffers на device и **записать** туда входные данные (write to buffer) — kernel видит только память устройства.
3. **Kernel**: загрузить исходник kernel, создать program, **собрать** (build) под device, создать kernel и задать его аргументы (buffers).
4. **Запуск**: поставить kernel в очередь над NDRange — задать, сколько work-items (global size) и по сколько в группе (local size).
5. **Результат**: **прочитать** buffer обратно в память host (read from buffer).

Общий стиль API: функции возвращают **код ошибки**, а результаты отдают через аргументы-указатели.

**EN:** The host program controls the execution of kernels on the computing devices. It gets the platform and the device, creates an OpenCL context and a command queue, creates memory buffer objects and transfers the input data into them (passing arguments into the global memory of the device), creates the program object from the kernel source and builds it, creates the kernel object and sets its arguments, executes the kernel (enqueueing the parallel execution over an NDRange of work items), and finally reads the result from the device back into the host program. Functions return values in arguments, and the returned value is the status or error code.

</details>

<details>
<summary><b>Q:</b> How does a traditional <code>for</code> loop become a data-parallel OpenCL kernel?</summary>

Это **data parallelism**: одна и та же операция над разными элементами данных. **Цикл исчезает**: тело цикла становится kernel, а **каждая итерация — отдельный work-item**. Вместо счётчика цикла work-item узнаёт свой индекс через `get_global_id(0)`, а число итераций задаёт host как **global size** при запуске.

```c
for (i = 0; i < n; i++) c[i] = a[i] * b[i];
```
становится
```c
kernel void dp_mul(global const float *a, global const float *b, global float *c) {
    int id = get_global_id(0);
    c[id] = a[id] * b[id];
}
```
и запускается над n work-items (они делятся на work-groups по local size).

Следствие: если оставить цикл внутри kernel, каждый work-item повторит всю работу — параллелизма не будет.

**EN:** Traditional loops become data-parallel OpenCL: the loop body becomes the kernel, and instead of the loop counter each work item gets the index of the current element to be processed with `get_global_id(0)`. The kernel is executed over n work items, so every iteration of the loop becomes one work item running in parallel; the global size given by the host at launch replaces the loop bound, and the work items are grouped into work groups.

</details>

<details>
<summary><b>Q:</b> Online vs offline kernel compilation: what is the difference and why does OpenCL compile kernels at all?</summary>

Kernel должен быть скомпилирован **под конкретный device**, а заранее неизвестно, на каком железе программа запустится — поэтому program «компилирует код для разных устройств».
- **Online**: исходник kernel (обычно отдельный файл `.cl`) загружается и **компилируется во время работы** программы (build program). Код собирается под тот device, который реально нашёлся, но компиляция тратит время при запуске.
- **Offline**: используют **заранее скомпилированную** программу и загружают её перед запуском, так что компилировать при старте не нужно.

**EN:** A program hosts kernels and compiles the code for different devices. We can compile the kernel while the program is running (online execution), where the kernel source is loaded, a program object is created from it and built for the chosen device, or use a precompiled OpenCL program that we load before running (offline execution).

</details>
