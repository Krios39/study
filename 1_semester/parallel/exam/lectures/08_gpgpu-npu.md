# Лекция 08: Программирование GPU общего назначения и NPU (general-purpose GPU and NPU programming)

Слайды: gpgpu-npu-guest.pdf

Гостевая лекция Mohammad Anagreh. Примеры кода лежат в `code/Codes/` (OpenCL Codes, NPU Codes).
Структура лекции: **Раздел 1:** GPU / GPGPU, CUDA, OpenCL, фреймворки. **Раздел 2:** NPU. **Раздел 3:** архитектура и программирование OpenCL.

---

## 1. GPGPU

**Определение.** *A general-purpose GPU (GPGPU) is a GPU that performs non-specialized calculations, which are tasks typically conducted by the CPU.*

Задачи, которые переносят с CPU на GPU: физические расчёты (physics calculations), шифрование и расшифровка (encryption/decryption), научные вычисления (scientific computations), криптовалюты (Bitcoin), обработка изображений (image processing).

EN: *We use the GPU to perform some formerly conducted on high-power CPUs, such as physics calculations, encryption/decryption, scientific computations, cryptocurrencies such as Bitcoin, image processing.*

EN: *A GPU can render images more quickly than a CPU due to its parallel processing architecture, which enables it to execute multiple calculations simultaneously.*

### CPU и GPU (CPU vs GPU)
| | CPU | GPU |
|---|---|---|
| Ядра | **немного ядер** (few cores), оптимизированы для последовательной обработки (serial processing) или ограниченного параллелизма | **тысячи более мелких и экономичных ядер** (thousands of smaller, more efficient cores) |
| Тактовая частота (clock speed) | выше, поэтому быстрее на **одиночных вычислениях** | ниже, но много вычислений одновременно |
| Где лучше | **небольшие итеративные** алгоритмы (small-scale iterative) | **крупномасштабные параллельные** вычисления (large-scale parallel) |

EN: *CPUs consist of a few cores optimized for serial processing or a limited parallel. GPUs consist of a thousand smaller, more efficient cores. CPU has a higher clock speed, CPUs are faster at individual calculations.*

EN: *CPU is more efficient in small-scale iterative algorithms. GPU performance is better than CPU in large-scale parallel computing iterations.*

- Комбинация CPU + GPU даёт лучшую производительность.
  - EN: *A GPU and CPU combination can deliver much better performance.*
- Программа состоит из двух частей:
  - **код хоста** (host code): последовательная часть, выполняется на CPU;
  - **код ядра** (kernel code): параллельная часть, выполняется на GPU.
  - EN: *A serial portion of the code runs on the CPU (Host Code). A parallel portion of the code runs on the GPU (Kernel code).*

---

## 2. CUDA

- **CUDA** — платформа параллельных вычислений и модель программирования (parallel computing platform and programming model) от **NVIDIA** для вычислений общего назначения на GPU.
  - EN: *CUDA is a parallel computing platform and programming model developed by NVIDIA for general computing on graphical processing units (GPUs).*
- Работает на Windows, Linux, macOS, но **только на оборудовании NVIDIA**. OpenCL работает почти на любой ОС и на большинстве видов оборудования.
  - EN: *CUDA is able to run on Windows, Linux, and MacOS, but only using NVIDIA hardware. OpenCL is available to run on almost any operating system and most hardware varieties.*
- **Типичная структура программы** (typical program structure):
  ```c
  void function(...) {
      // Allocate memory on the GPU
      // Transfer input data to the GPU
      // Launch kernel on the GPU
      // Transfer output data to CPU
  }
  __global__ void kernel(...) { /* code executed on the GPU */ }
  ```

---

## 3. OpenCL

- **OpenCL (Open Computing Language)** — фреймворк (framework) для программ, которые выполняются параллельно на разных вычислительных устройствах (compute devices: CPU, GPU…) от разных производителей (AMD, Intel, ATI, Nvidia…).
  - EN: *OpenCL (Open Computing Language) is a framework for writing programs that execute in parallel on different compute devices (such as CPUs and GPUs) from different vendors (AMD, Intel, ATI, Nvidia etc.).*
- Две части: **код хоста** (host code: общая структура программы, вызов ядра) и **код ядра** (kernel code). OpenCL задаёт язык для ядер (kernels), то есть функций, выполняемых на устройствах.
  - EN: *Host code has the general structure of the OpenCL code and calling of the kernel code. The framework defines a language to write "kernels" in. These kernels are the functions which are to run on the different compute devices.*
- Нужны **свежие драйверы** видеокарты с поддержкой OpenCL, иначе OpenCL работать не будет.

### Возможности OpenCL (OpenCL features)
- Стандарт поддерживает **Khronos Group** (на слайде версии 1.0, 1.1, 1.2).
- Основные сторонники: **Apple, AMD, Intel**.
- Альтернатива CUDA, рассчитан на **«гетерогенные вычисления»** (heterogeneous computing).
  - EN: *Alternative to CUDA. Designed for "heterogenous computing".*
- Работает на **CPU, GPU, DSP, FPGA**.
  - EN: *Executable on many devices, including CPUs, GPUs, DSPs, and FPGAs.*
- Структура «программа хоста + ядра» такая же, как в CUDA.
- **Ограничения языка ядер:**
  - **нет рекурсии, функций с переменным числом аргументов и указателей на функции** (no recursion, no variadic functions, no function pointers);
  - **нельзя динамически выделять память на устройстве** (нет `malloc` внутри ядра).
  - EN: *No recursion, variadic, or function pointer. Cannot dynamically allocate memory from device (GPU).*
- Рабочая группа OpenCL (OpenCL working group): AMD, ARM, Intel, NVIDIA, IBM, Samsung, Nokia, Apple, TI, EA, Activision Blizzard и др.

### CUDA и OpenCL (CUDA vs OpenCL)
| Критерий | CUDA | OpenCL |
|---|---|---|
| Производительность (performance) | не определена заранее: зависит от качества кода, оборудования и т.д. | то же самое |
| Реализации у производителей (vendor implementation) | **только NVIDIA** | **очень много производителей** (AMD, NVIDIA, Intel, Apple…) |
| Переносимость (portability) | только оборудование NVIDIA | переносим, если не использовать расширения конкретного производителя (vendor-specific extensions) |
| Открытый или коммерческий (open-source vs commercial) | **закрытая разработка** NVIDIA (proprietary) | **открытый стандарт** (open standard) |
| Поддержка ОС (OS support) | все основные ОС, но нужен GPU NVIDIA | разные ОС |
| Библиотеки (libraries) | **обширные** высокопроизводительные библиотеки | много библиотек для любого OpenCL-совместимого оборудования, но меньше, чем у CUDA |
| Сообщество (community) | **больше** | растёт, но меньше |

EN: *CUDA: implemented by only NVIDIA, proprietary framework of NVIDIA, has extensive high-performance libraries and a larger community. OpenCL: implemented by TONS of vendors, can be ported to various other hardware as long as vendor-specific extensions are avoided, open-source standard.*

### Терминология: CUDA → OpenCL (terminology)
| CUDA | OpenCL |
|---|---|
| Host Memory | Host Memory |
| Global/Device Memory | Global Memory |
| Local Memory | Global Memory |
| Constant Memory | Constant Memory |
| **Shared Memory** | **Local Memory** |
| **Registers** | **Private Memory** |
| **Grid** | **NDRange** |
| **Block** | **Work group** |
| **Thread** | **Work item** |
| Thread ID | Global ID |
| Block Index | Block ID (group ID) |
| Thread Index | Local ID |

Ловушка: «локальная память» (local memory) в CUDA и в OpenCL — **разные вещи**. Локальная память в OpenCL = разделяемая (shared) в CUDA (общая на рабочую группу). Локальная память CUDA — это приватные данные потока, которые физически лежат в глобальной памяти (global memory).

EN: *Shared Memory → Local Memory, Registers → Private Memory, Grid → NDRange, Block → Work group, Thread → Work item.*

---

## 4. Современные модели программирования GPU (modern GPU programming models)

| Фреймворк | Разработчик | Язык | Главное преимущество |
|---|---|---|---|
| **oneAPI** | Intel | C++, DPC++ | единое программирование для CPU, GPU, FPGA |
| **SYCL** | Khronos Group | C++ | переносимое программирование GPU **в одном исходном файле** (single-source) |
| **HIP** | AMD | C++ (похож на CUDA) | работает на GPU **AMD и NVIDIA** |
| **Numba** | Anaconda | Python | **JIT**-компиляция кода Python для GPU |
| **Triton** | OpenAI | Python | простое написание собственных ядер GPU для глубокого обучения |

- CUDA по-прежнему лидирует по производительности на NVIDIA.
  - EN: *CUDA still dominates in performance on NVIDIA cards.*
- SYCL и oneAPI быстро растут как открытые кроссплатформенные решения.
- Инструменты на Python (Numba, Triton) упрощают работу с GPU в ИИ и науке.

### PyTorch и низкоуровневые фреймворки (PyTorch vs low-level frameworks)
| Характеристика | PyTorch | CUDA / OpenCL / SYCL / oneAPI |
|---|---|---|
| Уровень программирования | высокий (Python API) | низкий (ядра на C/C++) |
| Основное применение | глубокое обучение и обучение моделей ИИ | вычисления общего назначения на GPU |
| Управление GPU | автоматическое | ручное (разработчик пишет ядра) |
| Простота использования | очень просто | сложно, нужна экспертиза |
| Настройка производительности | автоматическая (cuDNN, TorchScript, Triton) | полностью ручная |
| Поддерживаемые GPU | NVIDIA (CUDA), AMD (ROCm/HIP) | по-разному (NVIDIA, AMD, Intel…) |
| Пример | `x = torch.matmul(a, b)` | ядро + код хоста |

**Стек уровней:**
- **Высокий уровень:** PyTorch, TensorFlow, JAX
- **Средний уровень:** cuDNN, ROCm, Triton
- **Низкий уровень:** OpenCL, CUDA, SYCL, oneAPI

EN: *PyTorch: high-level (Python API), deep learning & AI model training, GPU control automatic. CUDA / OpenCL / SYCL / oneAPI: low-level (C/C++ kernels), general-purpose GPU computation, manual (developer writes kernels).*

---

## 5. NPU (нейронный процессор, Neural Processing Unit)

- **NPU** — специализированный процессор, созданный **исключительно для ИИ и машинного обучения** (AI / machine learning).
  - EN: *An NPU is a specialized processor built strictly for artificial intelligence (AI) and machine learning tasks.*
- **GPU** — универсальный параллельный исполнитель: «создан делать много вещей одновременно», изначально для игр, хорош для любой математики и графики.
  - EN: *GPU: Built to do many things at the same time. It was originally made for video games, but it is great at handling all kinds of math and graphics very quickly.*
- **NPU** — «устроен по образцу работы человеческого мозга», быстрый и энергоэффективный на распознавании речи, генерации изображений и подобных задачах.
  - EN: *NPU: It is designed to mimic how the human brain works, making it super fast and efficient at tasks like voice recognition and image generation.*
- **Главное преимущество:** GPU — мощный универсал (generalist), NPU — специалист (specialist) по ИИ, расходует **меньше энергии и заряда батареи**.
  - EN: *Key Benefit: A GPU is a powerful generalist for heavy graphics and parallel math, while an NPU is a specialist designed strictly for AI tasks while using less battery and power.*

### Модели выполнения CPU, GPU и NPU (execution models)
| | CPU («мозг», The Brain) | GPU (массовый SIMD, Massive SIMD) | NPU (пространственный тензорный, Spatial Tensor) |
|---|---|---|---|
| Основная роль | логика и управление общего назначения | тяжёлая параллельная математика и графика | выделенные нагрузки ИИ и нейросетей |
| Особенности | мастер на все руки: ОС, пошаговая логика; быстрое последовательное выполнение; ограниченная параллельная мощность | массовый параллелизм (тысячи операций одновременно); **высокое энергопотребление**; низкоуровневое управление через OpenCL/CUDA | создан специально для матричной математики нейросетей; **сверхнизкое энергопотребление** (фоновый ИИ); целевое устройство для фреймворков вроде **OpenVINO** |

EN: *CPU (The Brain): General-Purpose Logic & Control. GPU (Massive SIMD): Heavy Parallel Math & Graphics. NPU (Spatial Tensor): Dedicated AI & Neural Workloads.*

### Энергоэффективность и показатели производительности ИИ (energy efficiency & AI performance metrics)
| Показатель | CPU хоста | Встроенный GPU (iGPU) | Отдельный NPU |
|---|---|---|---|
| Пиковая производительность (INT8) | 5–15 TOPS | 20–50 TOPS | **45–120+ TOPS** |
| Типичное энергопотребление | 28–65 W | 15–45 W | **2–10 W** |
| Энергоэффективность | ~0.3 TOPS/W | ~1.2 TOPS/W | **8.0+ TOPS/W** |
| Модель доступа к памяти | кэш L3 → DRAM | общая системная RAM | **прямой доступ к локальной SRAM** |
| Оптимальные задачи | последовательная логика | пакетная обработка изображений и видео | **непрерывный локальный ИИ** |

- **TOPS** (Tera Operations Per Second) — триллионы операций в секунду, то есть скорость.
- **W** (ватты, Watts) — потребляемая мощность.
- **TOPS/W** — сколько работы делается на 1 Вт. **Чем выше, тем энергоэффективнее.**
  - EN: *TOPS (Tera Operations Per Second): How many trillions of math calculations the chip can do in one second. TOPS/W: How much work the chip gets done for every single watt of energy it uses. A higher TOPS/W number means the chip is much more energy-efficient.*

### GPU и NPU в гетерогенных вычислениях (heterogeneous computing)
- **GPU:** параллельные вычисления общего назначения, физика, графика, собственные математические ядра. Программируется на **OpenCL / CUDA**.
  - EN: *GPU: Great for general parallel computing, physics, graphics, and custom math kernels. Programmed using low-level frameworks like OpenCL or CUDA.*
- **NPU:** **вывод нейросетей** (AI inference: распознавание изображений, обработка речи, глубокое обучение). Программируется фреймворками ИИ, например **Intel OpenVINO**.
  - EN: *NPU: Specialized for AI inference (image recognition, voice processing, deep learning). Programmed using specialized AI frameworks like Intel OpenVINO.*
- **Современная тенденция:** гетерогенные системы объединяют **CPU + GPU + NPU** и запускают каждую нагрузку на подходящем оборудовании.
  - EN: *Heterogeneous systems now combine CPU + GPU + NPU to run different workloads on the best hardware for the job.*

### OpenVINO: работа с NPU
В отличие от OpenCL (своё ядро + ручное управление буферами), OpenVINO позволяет обратиться к NPU в несколько строк:

EN: *Unlike OpenCL (where you write custom kernel code and manage buffers manually), AI runtimes like OpenVINO let you target the NPU with just a few lines of code.*

```cpp
ov::Core core;                                                     // Initialize OpenVINO
std::string full_name = core.get_property("NPU", ov::device::full_name);
std::cout << "Success! Connected to: " << full_name << std::endl;
// Output: Success! Connected to: Intel(R) AI Boost
```
**Сложение векторов на NPU** (`NPU Codes/1-Adding two vectors.txt`). Вычисление описывается **графом операций (моделью, model)**, а не ядром:
1. `ov::op::v0::Parameter(ov::element::f32, ov::Shape{1024})` ×2: входные параметры.
2. `ov::op::v1::Add(param1, param2)`: узел-операция графа.
3. `ov::Model(OutputVector{add_node}, ParameterVector{param1, param2}, "vector_add_model")`.
4. `core.compile_model(model, "NPU")`: компиляция **под NPU**.
5. `compiled_model.create_infer_request()`.
6. Заполнить `ov::Tensor` и вызвать `infer_request.set_input_tensor(i, tensor)`.
7. `infer_request.infer()`: запуск на NPU.
8. `infer_request.get_output_tensor()` → `data<float>()`.

Если драйверы NPU не установлены, бросается исключение (в коде есть подсказка «Make sure your Intel NPU drivers are fully updated!»). NPU **может не отображаться через OpenCL** (комментарий в коде сканера: «an NPU may not be exposed through OpenCL»).

---

## 6. Архитектура OpenCL

### NDRange, рабочие группы, рабочие элементы, волновые фронты (work-groups, work-items, wavefronts)
- **NDRange** задаёт **число рабочих элементов** (work-items) на вычислительном устройстве (одно-, двух- или трёхмерное пространство индексов).
  - EN: *NDRange is to specify the number of work items on a compute device.*
- **Рабочие элементы** делятся на **рабочие группы** (work-groups).
- **Рабочая группа** делится на **волновые фронты** (wavefronts: аппаратная единица AMD, размер зависит от оборудования; у NVIDIA аналог — warp).
- **Волновой фронт** — группа рабочих элементов, которые выполняются вместе.
  - EN: *Work items are divided into work groups. Work group divided into wavefronts. Wavefront is a group of work items.*

### Структура потоков (thread structure: встроенные функции ядра)
| Функция | Описание |
|---|---|
| `uint get_work_dim()` | число измерений |
| `get_global_id(dim)` | ID текущего рабочего элемента, $[0, WI)$ |
| `get_global_size(dim)` | общее число рабочих элементов (WI) |
| `get_global_offset(dim)` | смещение (offset), заданное в `clEnqueueNDRangeKernel` |
| `get_group_id(dim)` | ID текущей рабочей группы, $[0, WG)$ |
| `get_local_id(dim)` | ID рабочего элемента внутри группы, $[0, WI/WG)$ |
| `get_local_size(dim)` | рабочих элементов в группе $= WI/WG$ |
| `get_num_groups(dim)` | число рабочих групп (WG) |

Связи: `global_size = num_groups * local_size`. Без смещения: `global_id = group_id * local_size + local_id`.

### Модель памяти (memory model)
```
Host:   Host Memory
          ↕
Device: Global/Constant Memory      (все work-items)
          ↕
        Local Memory                (одна work-group)
          ↕
        Private Memory              (один work-item)
```
- **Буферный объект** (buffer object) — блок памяти, выделенный OpenCL-программой; обычно хранит входные и выходные данные рабочих элементов.
  - EN: *Buffer object is a block of memory allocated by an OpenCL program. Usually it stores the input/output data that will be processed/generated by work items.*
- **Глобальная память** (global memory) — часть памяти устройства, **любой рабочий элемент может читать и писать в любое место**. Объём узнают через `clGetDeviceInfo()` (`CL_DEVICE_GLOBAL_MEM_SIZE`).
  - EN: *Global memory is part of the compute device memory. Any work item can read/write any location within the global memory.*
- **Константная память** (constant memory) — часть памяти устройства, **только для чтения**.
  - EN: *Constant memory is part of the compute device memory and is read-only.*
- **Локальная память** (local memory) — доступна **всем рабочим элементам одной рабочей группы**.
  - EN: *Local memory accessible to all work-items (threads) within a workgroup.*
- **Приватная память** (private memory) — доступна **только одному рабочему элементу**. Квалификатор **`__private`**.
  - EN: *Private memory can only be accessed by one work item. A kernel program can allocate a variable private memory by using the qualifier `__private`.*
- **Память хоста** (host memory) — память хоста (обычно основная оперативная память компьютера).
  - EN: *Host memory is the memory attached to the host device. Usually, it is the computer's main memory.*

### Синхронизация (synchronization)
- Синхронизация часто означает **последовательное выполнение** (serialization): поток ждёт другой поток или завершения процедуры.
  - EN: *Synchronization often means serialization, a thread waiting for another thread to finish or a thread waiting for a procedure.*
- **Два типа:**
  1. между **рабочими элементами** внутри **рабочей группы**;
  2. между **очередями команд** (command queues) внутри **контекста** (context).
  - EN: *Two types of synchronization: synchronization among work items within a work group; synchronization among command queues within a context.*
- **Барьер** (barrier): рабочий элемент ждёт, пока **все рабочие элементы группы** дойдут до того же барьера, затем все продолжают.
  - EN: *Barrier operation lets work item waits until all work items have reached the same barrier, and then all work items continue to run.*
  - `work_group_barrier();` — все рабочие элементы группы должны выполнить его, прежде чем кто-либо продолжит.
  - `barrier(CLK_LOCAL_MEM_FENCE);` — флаги `CLK_GLOBAL_MEM_FENCE` (глобальная память) и `CLK_LOCAL_MEM_FENCE` (локальная память).
  - Барьер работает **только внутри рабочей группы**. Глобальную синхронизацию получают, разбивая работу на несколько запусков ядра.
    - EN: *A work-group barrier synchronizes only the work-items of one work-group; global synchronization requires splitting the work into separate kernel launches.* **[доп.]**

---

## 7. Программирование OpenCL: компоненты

- **Контекст** (context): связывает устройства (GPU, CPU) и память.
  - EN: *A context establishes connections between different devices (like GPUs and CPUs) and memory.*
- **Программа** (program): содержит ядра и компилирует код под разные устройства.
  - EN: *A Program to host Kernels that will compile code for different devices.*
- **Ядро** (kernel): функция, выполняемая на устройстве (обычно GPU, но может и CPU).
  - EN: *A Kernel: method running in the device, properly GPU, but it can on CPU.*
- **Очередь команд** (command queue): управляет выполнением задач и передачей данных CPU↔устройство.
  - EN: *A Command Queue manages task execution and data transfers between the CPU and devices like GPUs.*
- **Буфер** (buffer): данные для ядра или для передачи хост↔устройство.
  - EN: *A Buffer holds data that kernels will process or that the host needs to transfer to/from devices.*
- **Запись в буфер** (write to buffer): передача аргументов в глобальную память устройства.
- **Выполнение ядра** (execute kernel): постановка параллельного выполнения в очередь.
- **Чтение из буфера** (read from buffer): получение результата обратно на хост.

Установка: NVIDIA → **CUDA Toolkit**, AMD → **AMD APP SDK**, Intel → **Intel OpenCL SDK**, macOS → OpenCL от Apple уже установлен.

## 8. Программа хоста: шаги (host program, сложение векторов)

Программа хоста управляет выполнением ядер. Пишется на C, есть привязки (bindings) для C++ и Python.

EN: *The host program controls the execution of kernels on the computing devices. The host program is written in C, but bindings for other languages like C++ and Python exist.*

```c
// 1. Platform (NVIDIA, AMD, Intel)
cl_int ret = clGetPlatformIDs(1, &platform_id, &ret_num_platforms);
// 2. Device (GPU/CPU)
ret = clGetDeviceIDs(platform_id, CL_DEVICE_TYPE_DEFAULT, 1, &device_id, &ret_num_devices);
// 3. Context
cl_context context = clCreateContext(NULL, 1, &device_id, NULL, NULL, &ret);
// 4. Command queue  (в новых версиях: clCreateCommandQueueWithProperties(context, device_id, NULL, &ret))
cl_command_queue command_queue = clCreateCommandQueue(context, device_id, 0, &ret);
// 5. Buffers
cl_mem a_mem_obj = clCreateBuffer(context, CL_MEM_READ_ONLY,  LIST_SIZE*sizeof(int), NULL, &ret);
cl_mem b_mem_obj = clCreateBuffer(context, CL_MEM_READ_ONLY,  LIST_SIZE*sizeof(int), NULL, &ret);
cl_mem c_mem_obj = clCreateBuffer(context, CL_MEM_WRITE_ONLY, LIST_SIZE*sizeof(int), NULL, &ret);
// 6. Host → device
ret = clEnqueueWriteBuffer(command_queue, a_mem_obj, CL_TRUE, 0, LIST_SIZE*sizeof(int), A, 0, NULL, NULL);
ret = clEnqueueWriteBuffer(command_queue, b_mem_obj, CL_TRUE, 0, LIST_SIZE*sizeof(int), B, 0, NULL, NULL);
// 7. Program from source (source читается из файла "vector_add_kernel.cl" через fopen/fread)
cl_program program = clCreateProgramWithSource(context, 1, (const char**)&source_str, (const size_t*)&source_size, &ret);
// 8. Build (online — компиляция во время выполнения; offline — заранее скомпилированный)
ret = clBuildProgram(program, 1, &device_id, NULL, NULL, NULL);
// 9. Kernel object (имя = имя __kernel функции)
cl_kernel kernel = clCreateKernel(program, "vector_add", &ret);
// 10. Arguments (индекс = позиция параметра)
ret = clSetKernelArg(kernel, 0, sizeof(cl_mem), (void*)&a_mem_obj);
ret = clSetKernelArg(kernel, 1, sizeof(cl_mem), (void*)&b_mem_obj);
ret = clSetKernelArg(kernel, 2, sizeof(cl_mem), (void*)&c_mem_obj);
// 11. Execute: work_dim=1, offset=NULL, global, local
size_t global_item_size = LIST_SIZE, local_item_size = 64;
ret = clEnqueueNDRangeKernel(command_queue, kernel, 1, NULL, &global_item_size, &local_item_size, 0, NULL, NULL);
// 12. Device → host
ret = clEnqueueReadBuffer(command_queue, c_mem_obj, CL_TRUE, 0, LIST_SIZE*sizeof(int), C, 0, NULL, NULL);
// 13. Cleanup
clFlush(command_queue); clFinish(command_queue);
clReleaseKernel(kernel); clReleaseProgram(program);
clReleaseMemObject(a_mem_obj); clReleaseMemObject(b_mem_obj); clReleaseMemObject(c_mem_obj);
clReleaseCommandQueue(command_queue); clReleaseContext(context);
```
Пояснения к аргументам:
- `CL_TRUE` в Write/ReadBuffer означает **блокирующую** (blocking) операцию: функция возвращается после завершения копирования.
- Три последних аргумента `0, NULL, NULL`: число событий в списке ожидания (wait list), сам список ожидания и выходное событие.
- Все функции возвращают значения **через аргументы-указатели**, а статус (`cl_int`, `CL_SUCCESS`) — как возвращаемое значение или через последний `&ret`.

### Ядро (kernel)
```c
__kernel void vector_add(__global const int *A, __global const int *B, __global int *C) {
    int i = get_global_id(0);   // индекс текущего элемента
    C[i] = A[i] + B[i];
}
```
**Обычный цикл → ядро с параллелизмом по данным (traditional loop → data-parallel kernel):**
```c
void trad_mul(int n, const float *a, const float *b, float *c) {
    for (int i = 0; i < n; i++) c[i] = a[i] * b[i];
}
kernel void dp_mul(global const float *a, global const float *b, global float *c) {
    int id = get_global_id(0);
    c[id] = a[id] * b[id];
}   // execute over "n" work-items
```
Цикл исчезает: каждую итерацию выполняет отдельный рабочий элемент.

### Несколько ядер (multiple kernels)
- Ядро (главная функция GPU) вызывается из кода хоста на CPU.
- Хост может запускать **несколько ядер** подряд, с одинаковой или разной функциональностью.
  - EN: *The GPU's main function, kernel, is invoked from the CPU host code. CPU host code can process multiple kernels codes. Each Kernel code has same or different functionality.*
- Схема: `load_problem() → kernel() → sync() → get_results()` для ядра 1, затем то же для ядра 2.

### Освобождение ресурсов (release)
`clReleaseMemObject`, `clReleaseKernel`, `clReleaseProgram`, `clReleaseCommandQueue`, `clReleaseContext`.

---

## 9. Примеры кода (code/Codes)

- **0-Detecting OpenCL platforms**: приём **двух вызовов**:
  ```cpp
  clGetPlatformIDs(0, NULL, &platformCount);              // 1) узнать количество
  std::vector<cl_platform_id> platforms(platformCount);
  clGetPlatformIDs(platformCount, platforms.data(), NULL); // 2) получить список
  clGetPlatformInfo(platforms[i], CL_PLATFORM_NAME, 128, name, NULL);
  ```
- **1-Specification of devices / CPU GPU NPU scanner**: для каждой платформы `clGetDeviceIDs(..., CL_DEVICE_TYPE_ALL, ...)`, затем `clGetDeviceInfo` с параметрами:
  - `CL_DEVICE_NAME`, `CL_DEVICE_VENDOR`, `CL_DEVICE_VERSION`, `CL_DEVICE_OPENCL_C_VERSION`, `CL_DRIVER_VERSION`;
  - `CL_DEVICE_TYPE` (`CL_DEVICE_TYPE_GPU / CPU / ACCELERATOR`);
  - `CL_DEVICE_MAX_COMPUTE_UNITS`, `CL_DEVICE_MAX_CLOCK_FREQUENCY` (МГц), `CL_DEVICE_ADDRESS_BITS`;
  - `CL_DEVICE_GLOBAL_MEM_SIZE`, `CL_DEVICE_MAX_MEM_ALLOC_SIZE`, `CL_DEVICE_LOCAL_MEM_SIZE`;
  - `CL_DEVICE_MAX_WORK_GROUP_SIZE`, `CL_DEVICE_MAX_WORK_ITEM_DIMENSIONS`, `CL_DEVICE_MAX_WORK_ITEM_SIZES`.

  Для строк тоже два вызова: сначала узнать размер (`param_value_size_ret`), потом прочитать.
  NPU может определиться как `CL_DEVICE_TYPE_ACCELERATOR` или не появиться совсем. Совпадение имени ("NPU"/"Neural") — только подсказка.
- **2-1 Host + 2-2 Kernel** (ядро в отдельном файле `vector_add_kernel.cl`): `C = alpha*A + B` (похоже на SAXPY, int), 4 аргумента. Скаляр передаётся как `clSetKernelArg(kernel, 0, sizeof(int), &alpha)`, буферы — как `sizeof(cl_mem)`. Устройство `CL_DEVICE_TYPE_GPU`, очередь `clCreateCommandQueueWithProperties` (старая `clCreateCommandQueue` устарела — deprecated). Глобальный размер 1024, локальный 64, то есть 16 рабочих групп.
  - Подвох: `endTime = clock()` берётся **сразу после `clEnqueueNDRangeKernel`**, а это неблокирующий вызов. Измеряется время постановки в очередь, а не выполнения (ядро реально завершается к блокирующему `clEnqueueReadBuffer`).
- **3-host and kernel**: ядро `saxpy_kernel` хранится **строкой в коде хоста** (`const char*`), передаётся в `clCreateProgramWithSource(context, 1, &saxpy_kernel, NULL, ...)`. `NULL` вместо длин означает, что строка завершается нулём (null-terminated). Результат `C[i] = 2*i + (1024 - i) = i + 1024`.
