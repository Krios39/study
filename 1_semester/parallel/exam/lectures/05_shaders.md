# Лекция 05: Теневая сторона параллельных вычислений — введение в шейдеры (The Shady Side of Parallel Computing: An Introduction to Shaders)

Слайды: parcomp-slides-shaders.pdf

Гостевая лекция Ulrich Norbisrath. Слайды почти полностью интерактивные: видео, обсуждение, программирование в реальном времени (live-coding) в The Book of Shaders и Godot 4, лабораторные задания. Фактического материала на самих слайдах мало. Раздел «Что стоит знать» ниже — это короткие пояснения из общих знаний о том, что разбиралось на занятии (The Book of Shaders, язык шейдеров Godot). Он помечен отдельно, чтобы не путать его с текстом слайдов.

---

## 1. Что есть на слайдах

### Пара слов о GPU (A Word on GPUs): видео и обсуждение
- Видео (короткий ролик на YouTube). Вопросы к нему: *What is the point of the movie? Why is this significant for parallel computing?*
  - Скорее всего, это известная демонстрация «CPU против GPU» (MythBusters для NVIDIA): один робот рисует картинку по точке, последовательно (CPU), а другой «выстреливает» всю картинку разом из тысяч трубок (GPU). Мысль простая: GPU выполняет **одну и ту же простую операцию над огромным числом элементов одновременно**.
  - EN: *A CPU paints the picture point by point, sequentially, while a GPU executes the same simple operation on a huge number of elements at once.* **[доп.]**
- Вопрос для обсуждения: *What type of parallel problems can be solved on a GPU, and what might be the issues?*
  - Подходят задачи с **параллелизмом по данным** (data-parallel) и **тривиально параллельные** (embarrassingly parallel): каждый пиксель или элемент обрабатывается независимо (графика, обработка изображений, матрицы, моделирование).
    - EN: *GPUs suit data-parallel, embarrassingly parallel problems where every pixel or element is processed independently.* **[доп.]**
  - Проблемы: расхождение ветвлений (divergence), зависимости между элементами, обмен данными между потоками, пересылка данных CPU↔GPU, отладка.
    - EN: *Issues: branch divergence, dependencies between elements, communication between threads, CPU-GPU data transfer, and debugging.* **[доп.]**

### Подготовка (Get Ready): запасной вариант, если сайт не работает
```bash
git clone --recursive https://github.com/ulno/ShaderTeaching
python3 -m http.server          # в этой папке
# открыть http://localhost:8000/sample.html
```

### Начинаем эксперимент (Let the experiment begin)
- Повторять за лектором на **https://thebookofshaders.com**.
- Вопросы к итоговому обсуждению: *What works well? What could be problematic programming in such a way (why could people hate it)?*

### В игровом движке: Godot (In a game engine: Godot)
- Распаковать Godot 4, запустить, создать проект, повторять за лектором.

### Дальше сложнее (Getting Advanced)
- Обзор: вводное видео Furcifer по Godot (Furcifer's Godot intro). Вопросы: какая новая возможность самая интересная, что было самым страшным или сложным.
  - EN: *What is the most interesting new feature presented here? What was the most scary/difficult thing?*

### Лабораторные задания (Lab Tasks)
1. Решить **главу 7 «Book of Shaders»** (Chapter 7, Shapes — фигуры): написать функцию, которая перемещает и размещает разные прямоугольники на одной плоскости (billboard), и собрать композицию в стиле **Piet Mondrian** (сдать код шейдера и текстуры).
   - EN: *Implement a function to move and place different rectangles in the same billboard. Make a composition of rectangles and colors that resembles a Piet Mondrian painting.*
2. Взять шейдер «средней» сложности с **Shadertoy** и **перенести (портировать) его в Godot** (сдать код шейдера и текстуры).
   - EN: *Check out shaders at shadertoy - port a "medium" difficult one into Godot.*

### Итоговое обсуждение (End Discussion)
- *How can we take this to parallel computing? What is cool/exciting about shaders? What is hard/difficult?*

---

## 2. Что стоит знать о шейдерах (пояснения из общих знаний)

### Что такое шейдер (shader)
- **Шейдер** (shader) — маленькая программа, которая выполняется на **GPU** как одна из стадий графического конвейера (graphics pipeline).
  - EN: *A shader is a small program that runs on the GPU as a stage of the graphics pipeline.* **[доп.]**
- Основные виды:
  - **Вершинный шейдер** (vertex shader) — выполняется для каждой вершины и вычисляет её положение.
    - EN: *A vertex shader runs once per vertex and computes its position.* **[доп.]**
  - **Фрагментный, или пиксельный, шейдер** (fragment / pixel shader) — выполняется для **каждого пикселя (фрагмента, fragment)** и вычисляет его **цвет**. The Book of Shaders посвящена в основном фрагментным шейдерам.
    - EN: *A fragment (pixel) shader runs once per pixel and computes its colour.* **[доп.]**
  - **Вычислительный шейдер** (compute shader) — вычисления общего назначения внутри графического API (см. лекции по OpenCL: вычислительный шейдер в OpenGL является частью конвейера 3D-графики, а ядро OpenCL (OpenCL kernel) — нет).
    - EN: *A compute shader performs general-purpose computation inside a graphics API.* **[доп.]**
- Языки: **GLSL** (OpenGL/WebGL, The Book of Shaders), HLSL (DirectX), **язык шейдеров Godot** (Godot Shading Language, похож на GLSL).

### Почему это параллельное программирование
- Один и тот же код запускается **одновременно для каждого пикселя**: это модель **SIMD / параллелизма по данным** (data parallelism), по сути «ядро» (kernel) над двумерной сеткой пикселей.
  - EN: *The same shader code runs simultaneously for every pixel: a SIMD / data-parallel model, essentially a kernel over a 2D grid of pixels.* **[доп.]**
- Каждый экземпляр (пиксель) **не знает, что посчитали соседи**, и не может записать значение в соседний пиксель. Входные данные у него только такие: его координата + общие `uniform`-значения.
  - EN: *Each pixel instance does not know what its neighbours computed and cannot write to another pixel; its only inputs are its own coordinate and shared uniform values.* **[доп.]**
- Отсюда «почему это могут ненавидеть» (why people hate it): нет общего состояния и общей памяти между пикселями, всё приходится выражать как **функцию от координаты** (математически, без циклов по картинке), отладка неудобна (нет `printf`, отлаживают с помощью цвета), ветвления (`if`) дорогие, нужно следить за точностью float.
  - EN: *Why people could hate it: no shared state between pixels, everything must be expressed as a function of the coordinate, debugging only through colour, expensive branches, and float precision issues.* **[доп.]**

### Ключевые понятия из The Book of Shaders (GLSL)
```glsl
#ifdef GL_ES
precision mediump float;
#endif
uniform vec2  u_resolution;  // размер холста в пикселях
uniform vec2  u_mouse;       // позиция мыши
uniform float u_time;        // время в секундах

void main() {
    vec2 st = gl_FragCoord.xy / u_resolution;   // нормализуем координату пикселя в [0,1]
    vec3 color = vec3(st.x, st.y, abs(sin(u_time)));
    gl_FragColor = vec4(color, 1.0);             // выходной цвет пикселя (RGBA)
}
```
- **`uniform`** — значение, одинаковое для всех пикселей (передаётся с CPU): время, разрешение, положение мыши.
  - EN: *A uniform is a read-only value that is the same for all pixels and is sent from the CPU, such as time, resolution and mouse position.* **[доп.]**
- **`gl_FragCoord`** — координата текущего пикселя (у каждого экземпляра своя, аналог `get_global_id`).
  - EN: *gl_FragCoord holds the coordinate of the current pixel; each instance has its own.* **[доп.]**
- **`gl_FragColor`** — результат (цвет пикселя).
  - EN: *gl_FragColor is the output colour of the pixel.* **[доп.]**
- Типы: `float`, `vec2/vec3/vec4`, перестановка компонент (swizzling: `color.rgb`, `st.xy`).
- Формообразующие функции (shaping functions): `step(edge, x)`, `smoothstep(a, b, x)`, `mix`, `fract`, `sin`, `abs`, `clamp`, `length`, `distance`.
  - EN: *Shaping functions such as step and smoothstep map an input value to an output value and are used to draw shapes and gradients.* **[доп.]**
- **Глава 7 (Shapes, фигуры)**: прямоугольник через `step`:
  ```glsl
  float rect(vec2 st, vec2 pos, vec2 size) {
      vec2 bl = step(pos, st);                  // left/bottom borders
      vec2 tr = step(1.0 - pos - size, 1.0 - st); // right/top borders
      return bl.x * bl.y * tr.x * tr.y;          // 1 внутри, 0 снаружи
  }
  ```
  Комбинируя несколько `rect` и цвета, получают картину в стиле Mondrian.

### Шейдеры в Godot 4 (Godot 4 shaders), кратко
```glsl
shader_type canvas_item;   // 2D (spatial — для 3D)
uniform vec4 tint : source_color;
void fragment() {
    COLOR = vec4(UV, abs(sin(TIME)), 1.0);
}
```
- Встроенные переменные: `UV` (координата 0..1), `TIME`, `COLOR`, `TEXTURE`, `SCREEN_UV`. Функции — точки входа: `vertex()`, `fragment()`, `light()`.
  - EN: *Godot shaders use built-in variables such as UV, TIME and COLOR and entry-point functions vertex(), fragment() and light().* **[доп.]**
- При переносе с Shadertoy: `mainImage(out vec4 fragColor, in vec2 fragCoord)` → `fragment()`, `iTime` → `TIME`, `fragCoord/iResolution.xy` → `UV`, `fragColor` → `COLOR`.

### Связь с параллельными вычислениями (вывод)
| Мир шейдеров | GPGPU (OpenCL/CUDA) |
|---|---|
| пиксель / фрагмент | рабочий элемент (work-item) / поток (thread) |
| `gl_FragCoord` / `UV` | `get_global_id()` |
| `uniform` | аргумент ядра (kernel) / константная память (constant memory) |
| итоговая картинка | выходной буфер (buffer) |
| нет связи между пикселями | независимые рабочие элементы (синхронизация только внутри рабочей группы, work-group) |

EN: *A pixel corresponds to a GPGPU work-item, gl_FragCoord to get_global_id(), a uniform to a kernel argument, and the output image to an output buffer.* **[доп.]**

GPGPU возник именно отсюда: сначала вычисления «маскировали» под отрисовку текстур шейдерами, а потом появились CUDA и OpenCL (лекция 08).

EN: *GPGPU grew out of shaders: computations were first disguised as texture rendering, and later CUDA and OpenCL appeared.* **[доп.]**
