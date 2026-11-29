# Карточки — Лекция 05: The Shady Side of Parallel Computing (An Introduction to Shaders)

> На слайдах лекции в основном вопросы для обсуждения и лабораторные задания. Ответы про GLSL/Godot взяты из общих знаний о том, что разбиралось на занятии (The Book of Shaders, Godot).

<details>
<summary><b>Q:</b> What is a shader?</summary>

Небольшая программа, которая выполняется на **GPU** как часть graphics pipeline. Пишется на GLSL / HLSL / Godot Shading Language.

**EN:** A shader is a small program that runs on the GPU as part of the graphics pipeline. It is written in a shading language such as GLSL, HLSL or the Godot Shading Language. **[доп.]**

</details>

<details>
<summary><b>Q:</b> Vertex shader vs fragment shader?</summary>

- **Vertex shader** запускается для каждой **вершины** и считает её позицию и трансформацию.
- **Fragment (pixel) shader** запускается для каждого **пикселя** и считает его **цвет**.

The Book of Shaders работает с fragment shaders.

**EN:** A vertex shader runs once per vertex and computes its position and transformation; a fragment (pixel) shader runs once per pixel and computes its colour. The Book of Shaders works with fragment shaders. **[доп.]**

</details>

<details>
<summary><b>Q:</b> Why is a fragment shader an example of parallel computing?</summary>

Один и тот же код выполняется **одновременно для каждого пикселя** (data parallelism / SIMD). Каждый экземпляр независим: он знает только свою координату и общие `uniform`-значения. По сути это kernel над 2D-сеткой.

**EN:** The same code runs simultaneously for every pixel, which is data parallelism in SIMD style. Each instance is independent and knows only its own coordinate and the shared uniform values, so a fragment shader is essentially a kernel over a 2D grid. **[доп.]**

</details>

<details>
<summary><b>Q:</b> What was the point of the GPU video (CPU vs GPU painting demo) and why is it significant for parallel computing?</summary>

- CPU рисует картинку **последовательно**, точку за точкой (мало мощных ядер).
- GPU рисует **всю картинку сразу** множеством простых исполнителей.
- Вывод: GPU выгоден, когда одну простую операцию нужно применить к огромному числу независимых элементов (massive data parallelism).

**EN:** The CPU paints the picture sequentially, point by point, while the GPU paints the whole picture at once with many simple units. It is significant for parallel computing because a GPU wins when one simple operation must be applied to a huge number of independent elements: massive data parallelism. **[доп.]**

</details>

<details>
<summary><b>Q:</b> What type of parallel problems suit a GPU, and what are the issues?</summary>

**Подходят:** data-parallel / embarrassingly parallel задачи, где каждый элемент считается независимо (пиксели, изображения, матрицы, симуляции частиц).

**Проблемы:**
- зависимости между элементами;
- ветвления (divergence);
- обмен данными между потоками;
- накладные расходы на пересылку CPU↔GPU;
- сложная отладка.

**EN:** GPUs suit data-parallel, embarrassingly parallel problems where each element is computed independently, such as pixels, images, matrices and particle simulations. The issues are dependencies between elements, branch divergence, communication between threads, CPU-GPU transfer overhead and difficult debugging. **[доп.]**

</details>

<details>
<summary><b>Q:</b> Why could people "hate" programming in shader style?</summary>

- Нет общего изменяемого состояния: пиксель не видит результат соседей и не может в него писать.
- Всё нужно выражать как **функцию от координаты**, математически.
- Нет `printf`: отлаживают выводом цвета.
- `if`/ветвления дороги, проблемы с точностью float.
- Мышление «одна программа на пиксель» непривычно.

**EN:** There is no shared mutable state, so a pixel cannot see or write its neighbours' results, and everything must be expressed mathematically as a function of the coordinate. There is no printf, so you debug by outputting colours; branches are expensive, float precision causes problems, and the "one program per pixel" mindset is unusual. **[доп.]**

</details>

<details>
<summary><b>Q:</b> What is a `uniform` in GLSL?</summary>

Входное значение, **одинаковое для всех** экземпляров шейдера (всех пикселей) в одном draw call. Его задаёт CPU. Примеры: `u_time`, `u_resolution`, `u_mouse`. Аналог аргумента kernel или constant memory в OpenCL.

**EN:** A uniform is an input value that is the same for all shader instances (all pixels) in one draw call and is set by the CPU, for example u_time, u_resolution and u_mouse. It corresponds to a kernel argument or constant memory in OpenCL. **[доп.]**

</details>

<details>
<summary><b>Q:</b> What do `gl_FragCoord` and `gl_FragColor` mean?</summary>

- `gl_FragCoord`: координата **текущего пикселя** в пикселях (у каждого экземпляра своя, аналог `get_global_id`).
- `gl_FragColor`: выходной RGBA-**цвет** пикселя (`vec4`).

**EN:** gl_FragCoord is the coordinate of the current pixel in pixels, different for each instance, similar to get_global_id. gl_FragColor is the output RGBA colour of the pixel as a vec4. **[доп.]**

</details>

<details>
<summary><b>Q:</b> What does this fragment shader draw?

```glsl
uniform vec2 u_resolution;
void main() {
    vec2 st = gl_FragCoord.xy / u_resolution;
    gl_FragColor = vec4(st.x, st.y, 0.0, 1.0);
}
```
</summary>

Градиент: `st` — нормализованная координата в [0,1].
- Красный растёт слева направо (`st.x`), зелёный снизу вверх (`st.y`).
- Левый нижний угол чёрный, правый нижний красный, левый верхний зелёный, правый верхний жёлтый.

**EN:** It draws a gradient: st is the pixel coordinate normalised to [0,1], red grows from left to right and green from bottom to top. The bottom-left corner is black, bottom-right red, top-left green and top-right yellow. **[доп.]**

</details>

<details>
<summary><b>Q:</b> What does `step(edge, x)` return, and how is it used to draw a rectangle?</summary>

`step(edge, x) = 0.0`, если `x < edge`, иначе `1.0`.

Прямоугольник — это произведение четырёх step-функций (левая, нижняя, правая, верхняя граница):
```glsl
vec2 bl = step(pos, st);
vec2 tr = step(1.0 - pos - size, 1.0 - st);
float inside = bl.x * bl.y * tr.x * tr.y;  // 1 внутри, 0 снаружи
```

**EN:** step(edge, x) returns 0.0 if x is less than edge and 1.0 otherwise. A rectangle is the product of four step functions for the left, bottom, right and top borders, which gives 1 inside and 0 outside. **[доп.]**

</details>

<details>
<summary><b>Q:</b> What was the lab task based on The Book of Shaders Chapter 7?</summary>

Написать функцию, которая двигает и размещает несколько **прямоугольников** на одном billboard, и собрать из прямоугольников и цветов композицию в стиле **Piet Mondrian**. Сдать shader code + textures.

**EN:** Solve "Book of Shaders" Chapter 7: implement a function to move and place different rectangles in the same billboard, and make a composition of rectangles and colors that resembles a Piet Mondrian painting. Submit shader code and textures.

</details>

<details>
<summary><b>Q:</b> What was the second lab task?</summary>

Взять шейдер средней сложности с **Shadertoy** и **портировать его в Godot** (сдать shader code + textures).

**EN:** Check out shaders at shadertoy and port a "medium" difficult one into Godot, submitting shader code and textures.

</details>

<details>
<summary><b>Q:</b> Porting from Shadertoy to Godot: how do the main names map?</summary>

| Shadertoy | Godot 4 |
|---|---|
| `mainImage(out vec4 fragColor, in vec2 fragCoord)` | `void fragment()` |
| `iTime` | `TIME` |
| `fragCoord / iResolution.xy` | `UV` (или `SCREEN_UV`) |
| `fragColor = ...` | `COLOR = ...` |

Плюс в начале файла нужен `shader_type canvas_item;` (2D) или `spatial` (3D).

**EN:** Shadertoy's mainImage function becomes Godot's fragment() function, iTime becomes TIME, fragCoord divided by iResolution becomes UV, and assigning fragColor becomes assigning COLOR. A Godot shader also starts with shader_type canvas_item for 2D or spatial for 3D. **[доп.]**

</details>

<details>
<summary><b>Q:</b> Map shader concepts to GPGPU (OpenCL/CUDA) concepts.</summary>

- pixel / fragment ↔ work-item / thread
- `gl_FragCoord` / `UV` ↔ `get_global_id()`
- `uniform` ↔ kernel argument / constant memory
- output image ↔ output buffer
- fragment shader ↔ kernel, который запускается над NDRange размером с картинку

**EN:** A pixel or fragment corresponds to a work-item or thread, gl_FragCoord or UV to get_global_id(), a uniform to a kernel argument or constant memory, and the output image to an output buffer. A fragment shader is a kernel launched over an NDRange the size of the image. **[доп.]**

</details>

<details>
<summary><b>Q:</b> How do you run the backup version of the lecture material locally?</summary>

```bash
git clone --recursive https://github.com/ulno/ShaderTeaching
python3 -m http.server
# открыть http://localhost:8000/sample.html
```

**EN:** Clone the ShaderTeaching repository with git clone --recursive, run a webserver in this folder with python3 -m http.server, and open the website http://localhost:8000/sample.html.

</details>

<details>
<summary><b>Q:</b> Which tools/environments were used in the shader lecture?</summary>

- **The Book of Shaders** (thebookofshaders.com): GLSL fragment shaders в браузере (WebGL).
- **Godot 4**: game engine со своим shading language.
- **Shadertoy**: галерея шейдеров, источник для портирования.

**EN:** The Book of Shaders (thebookofshaders.com) for GLSL fragment shaders in the browser, the Godot 4 game engine with its own shading language, and shadertoy as a gallery of shaders to port into Godot.

</details>
