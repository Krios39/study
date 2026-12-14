# Лекция 09: OpenCL I

Слайды: GPGPU-Lecture_1.pdf

(Заголовок слайдов: «Introduction of OpenCL and GPU Computing».)

---

## 1. GPU общего назначения (GPGPU)

**Определение.** **GPU общего назначения** (general-purpose GPU, GPGPU) — это GPU, который выполняет **неспециализированные вычисления** (non-specialized calculations), то есть задачи, которые обычно выполняет CPU.

EN: *A general-purpose GPU (GPGPU) is a graphics processing unit (GPU) that performs non-specialized calculations, which are tasks typically conducted by the CPU.*

Применения: физические расчёты, шифрование и расшифровка, научные вычисления, криптовалюты (Bitcoin), обработка изображений.

### GPU и CPU (GPU vs CPU)
- GPU строит изображения быстрее CPU благодаря **архитектуре параллельной обработки** (parallel processing architecture): много вычислений одновременно. Эту особенность используют не только для графики.
  - EN: *GPU can render images more quickly than CPU, thanks to its parallel processing architecture, enabling it to execute multiple calculations simultaneously.*
- У **CPU** **выше тактовая частота** (clock speed), поэтому он быстрее на **отдельных** вычислениях и эффективнее в **небольших итеративных** алгоритмах.
  - EN: *CPU has a higher clock speed, CPUs are faster at individual calculations. CPU is more efficient in small-scale iterative algorithms.*
- **GPU** лучше в **крупномасштабных параллельных** вычислениях.
  - EN: *GPU performance is better than CPU in large-scale parallel computing iterations.*
- Сочетание **CPU + GPU** даёт лучшую производительность.
  - EN: *A GPU and CPU combination can deliver much better performance.*
- У CPU **мало ядер**, они оптимизированы для последовательной обработки или ограниченного параллелизма. У GPU **тысячи более мелких и более эффективных ядер**.
  - EN: *CPUs consist of a few cores optimized for serial processing or a limited parallel. GPUs consist of a thousand smaller, more efficient cores.*
- Программа состоит из двух частей:
  - **код хоста** (host code): последовательная часть, выполняется на **CPU**;
    - EN: *A serial portion of the code runs on the CPU (Host Code).*
  - **код ядра** (kernel code): параллельная часть, выполняется на **GPU**.
    - EN: *A parallel portion of the code runs on the GPU (Kernel code).*

![CPU: несколько крупных ядер, GPU: тысячи мелких](img/09/cpu-vs-gpu-cores.png)

*Рис.: у CPU мало крупных ядер для последовательного кода, у GPU — тысячи мелких для параллельного. Источник: слайды GPGPU-Lecture_1.pdf, с. 5*

---

## 2. CUDA

- **CUDA** — платформа параллельных вычислений и модель программирования от **NVIDIA** для вычислений общего назначения на GPU.
  - EN: *CUDA is a parallel computing platform and programming model developed by NVIDIA for general computing on graphical processing units (GPUs).*
- Работает на Windows, Linux, macOS, но **только на оборудовании NVIDIA**.
  - EN: *CUDA is able to run on Windows, Linux, and MacOS, but only using NVIDIA hardware.*
- OpenCL работает почти на любой ОС и на большинстве видов оборудования.
  - EN: *OpenCL is available to run on almost any operating system and most hardware varieties.*
- **Типичная структура программы на хосте** (typical program structure):
  1. Выделить память на GPU
  2. Передать входные данные на GPU
  3. Запустить ядро (kernel) на GPU
  4. Передать выходные данные на CPU

  Ядро: `__global__ void kernel(...) { /* code executed on the GPU */ }`

<svg class="bd" viewBox="0 0 600 190" width="600" role="img" aria-label="CUDA host and device flow"><rect x="20" y="20" width="200" height="150" rx="4" class="box"/><text x="120" y="45" class="tb tc">Хост (CPU)</text><text x="120" y="70" class="ts tc">RAM: A, B, C</text><text x="120" y="150" class="ts tc">последовательный код</text><rect x="380" y="20" width="200" height="150" rx="4" class="box3"/><text x="480" y="45" class="tb tc">Устройство (GPU)</text><text x="480" y="70" class="ts tc">память GPU</text><text x="480" y="150" class="ts tc">ядро: тысячи потоков</text><text x="300" y="55" class="ts tc">1. выделить память</text><line x1="222" y1="62" x2="376" y2="62" class="arr"/><text x="300" y="90" class="ts tc">2. копировать вход</text><line x1="222" y1="97" x2="376" y2="97" class="arr"/><text x="300" y="125" class="ts tc">3. запустить ядро</text><line x1="222" y1="132" x2="376" y2="132" class="arr"/><text x="300" y="155" class="ts tc">4. результат на CPU</text><line x1="378" y1="162" x2="224" y2="162" class="arr-r"/></svg>

*Рис.: четыре шага типичной программы CUDA — хост выделяет память на GPU, копирует данные, запускает ядро и забирает результат. Источник: своя схема*

---

## 3. OpenCL

- **OpenCL (Open Computing Language)** — программная платформа (framework) для программ, которые выполняются параллельно на разных вычислительных устройствах (CPU, GPU) от разных производителей (AMD, Intel, ATI, Nvidia…).
  - EN: *OpenCL (Open Computing Language) is a framework for writing programs that execute in parallel on different compute devices (such as CPUs and GPUs) from different vendors (AMD, Intel, ATI, Nvidia etc.).*
- Код состоит из двух частей: **код хоста** (host code: общая структура и вызов ядра) и **код ядра** (kernel code).
  - EN: *OpenCL code has two parts: Host code and Kernel code. Host code has the general structure of the OpenCL code and calling of the kernel code.*
- Платформа задаёт **язык для ядер**, то есть для функций, которые выполняются на устройствах.
  - EN: *The framework defines a language to write "kernels" in. These kernels are the functions which are to run on the different compute devices.*
- Нужны **новейшие драйверы** (drivers) видеокарты с поддержкой OpenCL.
  - EN: *OpenCL will not work if you don't have drivers that support OpenCL.*

### Особенности OpenCL (OpenCL Features)
- Стандарт **Khronos Group**, версии 1.0, 1.1, 1.2, 2.0, 2.1, 2.2. **Версия 1.2 остаётся фактическим стандартом** (de-facto).
  - EN: *Standards maintained by the Khronos group, currently 1.0, 1.1, 1.2, 2.0, 2.1, and 2.2 (1.2 still seems to be a sort of de-facto standard).*
- Основные сторонники: **Apple, AMD, Intel**.
- **Альтернатива CUDA**, создан для **«гетерогенных вычислений»** (heterogeneous computing).
  - EN: *Alternative to CUDA. Designed for "heterogenous computing".*
- Выполняется на **CPU, GPU, DSP, FPGA**.
  - EN: *Executable on many devices, including CPUs, GPUs, DSPs, and FPGAs.*
- Структура «программа хоста + ядра» похожа на CUDA.
- **Ограничения:** **нет рекурсии, функций с переменным числом аргументов (variadics) и указателей на функции**; **нельзя динамически выделять память со стороны устройства**.
  - EN: *No recursion, variadics, or function pointer. Cannot dynamically allocate memory from device.*
- Рабочая группа OpenCL: AMD, ARM, Intel, NVIDIA, IBM, Samsung, Nokia, Apple, Texas Instruments, EA, Activision Blizzard и др.

### Сравнение CUDA и OpenCL (CUDA vs OpenCL)
| | CUDA | OpenCL |
|---|---|---|
| Производительность | не определена, зависит от качества кода, оборудования и т.д. | то же |
| Реализации производителей | только NVIDIA | ОЧЕНЬ МНОГО производителей (AMD, NVIDIA, Intel, Apple…) |
| Переносимость | только оборудование NVIDIA | переносим, если избегать расширений конкретных производителей |
| Открытый или коммерческий | проприетарный (NVIDIA) | открытый стандарт |
| Поддержка ОС | все основные ОС, но нужно оборудование NVIDIA | разные ОС |
| Библиотеки | обширные, высокопроизводительные | много, но меньше, чем у CUDA |
| Сообщество | больше | растёт, но меньше |

EN: *CUDA is implemented by only NVIDIA and only works using NVIDIA hardware. OpenCL is implemented by TONS of vendors and can be ported to various other hardware as long as vendor-specific extensions are avoided. CUDA has a larger community, OpenCL has a growing community not as large as CUDA.*

### Терминология (terminology): CUDA ↔ OpenCL (с пометками со слайда)
| CUDA | OpenCL | Пометка на слайде |
|---|---|---|
| Host Memory | Host Memory | RAM (доступна CPU) |
| Global/Device Memory | Global Memory | RAM в GPU, **все ядра** |
| Local Memory | Global Memory | RAM в GPU |
| Constant Memory | Constant Memory | RAM в GPU |
| Shared Memory | **Local Memory** | **одна рабочая группа** |
| Registers | **Private Memory** | **одно ядро** (один экземпляр, то есть рабочий элемент) |
| Grid | **NDRange** | |
| Block | **Work group** | **группа ядер** (группа экземпляров ядра) |
| Thread | **Work item** | |
| Thread ID | Global ID | |
| Block Index | Block ID | |
| Thread Index | Local ID | |

На этом слайде «ядро» (kernel) означает **один выполняющийся экземпляр** ядра, то есть рабочий элемент (work-item).

EN: *CUDA Grid / Block / Thread = OpenCL NDRange / Work group / Work item. Shared Memory = Local Memory (one workgroup), Registers = Private Memory (one kernel).*

![Соответствие терминов CUDA и OpenCL](img/09/cuda-opencl-terms.png)

*Рис.: слайд с терминами — смотрите на выноски: Local Memory = одна рабочая группа, Private Memory = один рабочий элемент. Источник: слайды GPGPU-Lecture_1.pdf, с. 13*

---

## 4. Установка и настройка

- Нужны свежие драйверы (drivers): без поддержки OpenCL в драйвере ничего не работает.
  - EN: *First of all you need to download the newest drivers to your graphics card. OpenCL will not work if you don't have drivers that support OpenCL.*
- NVIDIA и AMD выпустили реализации OpenCL для своих GPU, у Intel есть своя. На **macOS** OpenCL от Apple уже установлен.
  - GPU и CPU AMD → **AMD APP SDK**
  - GPU NVIDIA → **CUDA Toolkit**
  - CPU и GPU Intel → **Intel OpenCL SDK**
- OpenCL работает с **любым компилятором**, если есть библиотеки. Можно использовать Visual Studio (2022).
  - EN: *You can use OpenCL with any compiler as long as the libraries are there.*

---

## 5. Программирование на OpenCL (programming in OpenCL): основные понятия («Important»)

- **Платформа** (platform) — **реализация** OpenCL (Intel, Nvidia). **Устройство** (device) — реальное **оборудование** в машине (GPU…).
  - EN: *Platform is an implementation (Intel, Nvidia), device is actual hardware in the machine (a GPU...).*
- Для работы с GPU/CPU через OpenCL нужны:
  - **контекст** (context): одно или несколько устройств (GPU, CPU) и память;
    - EN: *A context (one or several devices (like GPUs and CPUs) and memory).*
    - **программа** (program): содержит ядра, которые компилируются для разных устройств;
      - EN: *A Program (Program to host Kernels that will compile code for different devices).*
    - **ядро** (kernel): функция, которая выполняется на устройстве (обычно на GPU, но может и на CPU);
      - EN: *A Kernel (method running in the device, properly GPU, but it can on CPU).*
  - **очередь команд** (command queue): управляет выполнением задач и передачей данных между CPU и устройствами;
    - EN: *A Command Queue (Manages task execution and data transfers between the CPU and devices like GPUs).*
  - **буфер** (buffer): данные, которые обработает ядро или которые нужно передать между хостом и устройством:
    - EN: *A Buffer (Holds data that kernels will process or that the host needs to transfer to/from devices.)*
    - **запись в буфер** (write to buffer): передать аргументы в **глобальную память** (global memory) устройства;
      - EN: *Write to Buffer (passing arguments into the Global Memory of the GPU Device).*
    - **выполнение ядра** (execute kernel): поставить параллельное выполнение в очередь;
      - EN: *Execute Kernel (enqueueing the parallel execution in the GPU/CPU).*
    - **чтение из буфера** (read from buffer): получить результат обратно в программу хоста.
      - EN: *Read from a buffer (Get the result from the device back into the HOST program).*

<svg class="bd" viewBox="0 0 640 230" width="640" role="img" aria-label="OpenCL context structure"><rect x="10" y="85" width="90" height="50" rx="4" class="box2"/><text x="55" y="107" class="tb tc">Хост</text><text x="55" y="124" class="ts tc">(CPU)</text><rect x="125" y="8" width="505" height="214" rx="6" class="dash"/><text x="137" y="30" class="tb">Context</text><rect x="145" y="90" width="130" height="44" rx="4" class="box2"/><text x="210" y="117" class="ts tc">Command queue</text><text x="210" y="155" class="ts tc">write / run / read</text><rect x="320" y="45" width="135" height="50" rx="4" class="box3"/><text x="387" y="66" class="tb tc">Device</text><text x="387" y="84" class="ts tc">GPU или CPU</text><rect x="320" y="135" width="135" height="70" rx="4" class="box"/><text x="387" y="157" class="tb tc">Program</text><text x="387" y="177" class="ts tc">kernel vector_add</text><text x="387" y="195" class="ts tc">(компилируется)</text><rect x="485" y="45" width="135" height="160" rx="4" class="box"/><text x="552" y="68" class="tb tc">Buffers</text><text x="552" y="98" class="ts tc">A: READ_ONLY</text><text x="552" y="122" class="ts tc">B: READ_ONLY</text><text x="552" y="146" class="ts tc">C: WRITE_ONLY</text><text x="552" y="180" class="ts tc">глобальная память</text><line x1="100" y1="110" x2="143" y2="110" class="arr"/><line x1="275" y1="104" x2="318" y2="78" class="arr"/><line x1="387" y1="135" x2="387" y2="98" class="arr"/><line x1="456" y1="70" x2="483" y2="70" class="arr"/><line x1="483" y1="80" x2="458" y2="80" class="arr"/></svg>

*Рис.: контекст объединяет устройство, программу с ядрами и буферы; хост отдаёт команды устройству через очередь команд (command queue). Источник: своя схема*

---

## 6. Программа хоста (host program) шаг за шагом

Программа хоста **управляет выполнением ядер** (kernels) на устройствах. Пишется на C, есть привязки (bindings) для C++ и Python.

EN: *The host program controls the execution of kernels on the computing devices. The host program is written in C, but bindings for other languages like C++ and Python exist.*

Общий принцип API: **функции возвращают значения через аргументы-указатели**, а возвращаемое значение (`cl_int`) — это **код состояния или ошибки** (`CL_SUCCESS` = 0). Функции `clCreate*` возвращают объект, а статус записывают в последний аргумент `&ret`.

EN: *Functions return values in arguments; the returned cl_int is the status/error.*

<svg class="bd" viewBox="0 0 640 115" width="640" role="img" aria-label="OpenCL host program phases"><rect x="1" y="10" width="110" height="95" rx="4" class="box"/><text x="56" y="32" class="tb tc">Настройка</text><text x="56" y="50" class="ts tc">шаги 1–4</text><text x="56" y="72" class="ts tc">platform, device</text><text x="56" y="90" class="ts tc">context, queue</text><line x1="112" y1="57" x2="131" y2="57" class="arr"/><rect x="133" y="10" width="110" height="95" rx="4" class="box2"/><text x="188" y="32" class="tb tc">Память</text><text x="188" y="50" class="ts tc">шаги 5–6</text><text x="188" y="72" class="ts tc">createBuffer</text><text x="188" y="90" class="ts tc">write A, B</text><line x1="244" y1="57" x2="263" y2="57" class="arr"/><rect x="265" y="10" width="110" height="95" rx="4" class="box"/><text x="320" y="32" class="tb tc">Ядро</text><text x="320" y="50" class="ts tc">шаги 7–11</text><text x="320" y="72" class="ts tc">source → build</text><text x="320" y="90" class="ts tc">kernel, args</text><line x1="376" y1="57" x2="395" y2="57" class="arr"/><rect x="397" y="10" width="110" height="95" rx="4" class="box3"/><text x="452" y="32" class="tb tc">Запуск</text><text x="452" y="50" class="ts tc">шаг 12</text><text x="452" y="72" class="ts tc">NDRangeKernel</text><line x1="508" y1="57" x2="527" y2="57" class="arr"/><rect x="529" y="10" width="110" height="95" rx="4" class="box2"/><text x="584" y="32" class="tb tc">Результат</text><text x="584" y="50" class="ts tc">шаг 13</text><text x="584" y="72" class="ts tc">read C</text></svg>

*Рис.: 13 шагов программы хоста, сгруппированные в пять этапов — подробности по шагам ниже. Источник: своя схема*

**1. Платформа** (NVIDIA, AMD, Intel):
```c
cl_int ret = clGetPlatformIDs(1, &platform_id, &ret_num_platforms);
//  1 — вход: сколько платформ хотим; &platform_id — выход; &ret_num_platforms — выход: сколько есть
```
**2. Устройство** (GPU или CPU):
```c
ret = clGetDeviceIDs(platform_id, CL_DEVICE_TYPE_DEFAULT, 1, &device_id, &ret_num_devices);
// типы: CL_DEVICE_TYPE_DEFAULT / _GPU / _CPU / _ACCELERATOR / _ALL
```
**3. Контекст:**
```c
cl_context context = clCreateContext(NULL, 1, &device_id, NULL, NULL, &ret);
```
**4. Очередь команд:**
```c
cl_command_queue command_queue = clCreateCommandQueue(context, device_id, 0, &ret);
// с OpenCL 2.0: clCreateCommandQueueWithProperties(context, device_id, NULL, &ret)
```
**5. Объекты буферов памяти:**
```c
cl_mem a_mem_obj = clCreateBuffer(context, CL_MEM_READ_ONLY,  LIST_SIZE * sizeof(int), NULL, &ret);
cl_mem b_mem_obj = clCreateBuffer(context, CL_MEM_READ_ONLY,  LIST_SIZE * sizeof(int), NULL, &ret);
cl_mem c_mem_obj = clCreateBuffer(context, CL_MEM_WRITE_ONLY, LIST_SIZE * sizeof(int), NULL, &ret);
```
Флаги задают доступ **со стороны ядра**: A и B только читаются, C только записывается.

**6. Передать A и B на устройство:**
```c
ret = clEnqueueWriteBuffer(command_queue, a_mem_obj, CL_TRUE, 0, LIST_SIZE * sizeof(int), A, 0, NULL, NULL);
ret = clEnqueueWriteBuffer(command_queue, b_mem_obj, CL_TRUE, 0, LIST_SIZE * sizeof(int), B, 0, NULL, NULL);
// CL_TRUE = blocking; 0 = offset; size; host ptr; 0, NULL, NULL = event wait list / event
```
**7. Загрузить исходный код ядра** (ядро лежит в отдельном файле):
```c
FILE *fp = fopen("vector_add_kernel.cl", "r");
if (!fp) { fprintf(stderr, "Failed to load kernel.\n"); exit(1); }
char *source_str = (char*)malloc(MAX_SOURCE_SIZE);
size_t source_size = fread(source_str, 1, MAX_SOURCE_SIZE, fp);
fclose(fp);
```
**8. Объект программы:**
```c
cl_program program = clCreateProgramWithSource(context, 1, (const char **)&source_str,
                                                (const size_t *)&source_size, &ret);
```
**9. Сборка:** **онлайн** (компиляция ядра во время выполнения программы) или **офлайн** (заранее скомпилированная программа, которую загружают перед запуском):

EN: *To compile the kernel while the program is running (online execution) or use a precompiled OpenCL program that you load before running (offline execution).*
```c
ret = clBuildProgram(program, 1, &device_id, NULL, NULL, NULL);
```
**10. Объект ядра** (строка = имя функции с `__kernel`):
```c
cl_kernel kernel = clCreateKernel(program, "vector_add", &ret);
```
**11. Аргументы ядра** (индекс = позиция параметра):
```c
ret = clSetKernelArg(kernel, 0, sizeof(cl_mem), (void *)&a_mem_obj);
ret = clSetKernelArg(kernel, 1, sizeof(cl_mem), (void *)&b_mem_obj);
ret = clSetKernelArg(kernel, 2, sizeof(cl_mem), (void *)&c_mem_obj);
```
**12. Выполнение:**
```c
size_t global_item_size = LIST_SIZE;  // всего рабочих элементов
size_t local_item_size  = 64;         // рабочих элементов в рабочей группе
ret = clEnqueueNDRangeKernel(command_queue, kernel, 1, NULL,
                             &global_item_size, &local_item_size, 0, NULL, NULL);
// 1 = work_dim, NULL = global offset
```

<svg class="bd" viewBox="0 0 630 150" width="630" role="img" aria-label="NDRange split into work-groups"><rect x="20" y="40" width="140" height="40" rx="4" class="box"/><text x="90" y="32" class="ts tc">work-group 0</text><rect x="24" y="46" width="14" height="28" class="box3"/><rect x="40.8" y="46" width="14" height="28" class="box3"/><rect x="57.6" y="46" width="14" height="28" class="box3"/><rect x="74.4" y="46" width="14" height="28" class="box3"/><rect x="91.2" y="46" width="14" height="28" class="box3"/><rect x="108" y="46" width="14" height="28" class="box3"/><rect x="124.80000000000001" y="46" width="14" height="28" class="box3"/><rect x="141.60000000000002" y="46" width="14" height="28" class="box3"/><rect x="168" y="40" width="140" height="40" rx="4" class="box"/><text x="238" y="32" class="ts tc">work-group 1</text><rect x="172" y="46" width="14" height="28" class="box3"/><rect x="188.8" y="46" width="14" height="28" class="box3"/><rect x="205.6" y="46" width="14" height="28" class="hl"/><rect x="222.4" y="46" width="14" height="28" class="box3"/><rect x="239.2" y="46" width="14" height="28" class="box3"/><rect x="256" y="46" width="14" height="28" class="box3"/><rect x="272.8" y="46" width="14" height="28" class="box3"/><rect x="289.6" y="46" width="14" height="28" class="box3"/><rect x="316" y="40" width="140" height="40" rx="4" class="box"/><text x="386" y="32" class="ts tc">work-group 2</text><rect x="320" y="46" width="14" height="28" class="box3"/><rect x="336.8" y="46" width="14" height="28" class="box3"/><rect x="353.6" y="46" width="14" height="28" class="box3"/><rect x="370.4" y="46" width="14" height="28" class="box3"/><rect x="387.2" y="46" width="14" height="28" class="box3"/><rect x="404" y="46" width="14" height="28" class="box3"/><rect x="420.8" y="46" width="14" height="28" class="box3"/><rect x="437.6" y="46" width="14" height="28" class="box3"/><rect x="464" y="40" width="140" height="40" rx="4" class="box"/><text x="534" y="32" class="ts tc">work-group 3</text><rect x="468" y="46" width="14" height="28" class="box3"/><rect x="484.8" y="46" width="14" height="28" class="box3"/><rect x="501.6" y="46" width="14" height="28" class="box3"/><rect x="518.4" y="46" width="14" height="28" class="box3"/><rect x="535.2" y="46" width="14" height="28" class="box3"/><rect x="552" y="46" width="14" height="28" class="box3"/><rect x="568.8" y="46" width="14" height="28" class="box3"/><rect x="585.6" y="46" width="14" height="28" class="box3"/><line x1="20" y1="92" x2="608" y2="92" class="ln"/><line x1="20" y1="86" x2="20" y2="98" class="ln"/><line x1="608" y1="86" x2="608" y2="98" class="ln"/><text x="314" y="112" class="ts tc">NDRange: global size = 32, local size = 8 → 4 группы</text><text x="314" y="140" class="tr tc">красный: get_global_id(0) = 10, get_local_id(0) = 2, группа 1</text></svg>

*Рис.: NDRange делится на рабочие группы (work-groups) по local size элементов; числа уменьшены для наглядности. Источник: своя схема*
**13. Прочитать результат C:**
```c
int *C = (int*)malloc(sizeof(int) * LIST_SIZE);
ret = clEnqueueReadBuffer(command_queue, c_mem_obj, CL_TRUE, 0, LIST_SIZE * sizeof(int), C, 0, NULL, NULL);
```
(Освобождение ресурсов через `clRelease*` — в OpenCL II.)

---

## 7. Программа ядра (kernel program)

Ядро выполняется на GPU:

EN: *Kernel program is the program that will be processed in the GPU platform.*
```c
__kernel void vector_add(__global const int *A, __global const int *B, __global int *C) {
    int i = get_global_id(0);   // индекс текущего элемента
    C[i] = A[i] + B[i];
}
```
- `__kernel` (или `kernel`): функция — точка входа, вызывается с хоста (host), возвращает `void`.
- `__global`: указатель на глобальную память (global memory), то есть на буферы.
- `get_global_id(0)`: уникальный индекс рабочего элемента (work-item) в измерении 0.
  - EN: *get_global_id(0): Get the index of the current element to be processed.*

### Обычный цикл → параллельный по данным код OpenCL (traditional loop → data-parallel OpenCL)
```c
void trad_mul(int n, const float *a, const float *b, float *c) {
    int i;
    for (i = 0; i < n; i++) c[i] = a[i] * b[i];
}
kernel void dp_mul(global const float *a, global const float *b, global float *c) {
    int id = get_global_id(0);
    c[id] = a[id] * b[id];
}   // execute over "n" work-items
```
Тело цикла становится ядром, а **каждая итерация превращается в рабочий элемент**. Число итераций задаёт глобальный размер (global size) в `clEnqueueNDRangeKernel`.

EN: *Traditional loops become Data-Parallel OpenCL: the kernel body is executed over "n" work-items.*

<svg class="bd" viewBox="0 0 600 180" width="600" role="img" aria-label="loop vs work-items"><line x1="12" y1="30" x2="12" y2="160" class="arr"/><text x="18" y="172" class="ts">время</text><text x="30" y="20" class="tb">Цикл: по очереди</text><text x="340" y="20" class="tb">OpenCL: work-items сразу</text><rect x="30" y="32" width="180" height="24" rx="4" class="box2"/><text x="38" y="49" class="ts">i=0: c[0]=a[0]×b[0]</text><rect x="30" y="64" width="180" height="24" rx="4" class="box2"/><text x="38" y="81" class="ts">i=1: c[1]=a[1]×b[1]</text><rect x="30" y="96" width="180" height="24" rx="4" class="box2"/><text x="38" y="113" class="ts">i=2: c[2]=a[2]×b[2]</text><rect x="30" y="128" width="180" height="24" rx="4" class="box2"/><text x="38" y="145" class="ts">i=n-1: c[n-1]=…</text><rect x="340" y="32" width="58" height="24" rx="4" class="box3"/><text x="369" y="49" class="ts tc">id=0</text><rect x="404" y="32" width="58" height="24" rx="4" class="box3"/><text x="433" y="49" class="ts tc">id=1</text><rect x="468" y="32" width="58" height="24" rx="4" class="box3"/><text x="497" y="49" class="ts tc">id=2</text><rect x="532" y="32" width="58" height="24" rx="4" class="box3"/><text x="561" y="49" class="ts tc">id=n-1</text><text x="465" y="80" class="ts tc">каждый: c[id]=a[id]×b[id]</text><line x1="215" y1="100" x2="335" y2="50" class="arr"/><text x="300" y="120" class="ts tc">тело цикла → ядро</text></svg>

*Рис.: цикл выполняет итерации по очереди, а в OpenCL каждая итерация — отдельный рабочий элемент, и все они идут параллельно. Источник: своя схема*

Исходник примера (Hello World / сложение векторов): eriksmistad.no «Getting started with OpenCL and GPU computing».
