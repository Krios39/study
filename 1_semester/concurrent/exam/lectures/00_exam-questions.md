# Экзамен: формат и примеры вопросов

Источник: главная страница курса (courses.cs.ut.ee, LTAT.06.022).

## 1. Формат

- Итоговая оценка: **Exam 50%** + **Project 50%**, минимум **25%** в каждой части.
- Спрашивают **концепции, а не мелкие детали** («we will try to ask for concepts, not remote details»).
  - EN: *We will try to ask for concepts, not remote details.*
- Первую попытку можно выбрать: перед Рождеством или в середине января. Resit — только для не сдавших, в конце января.
- Лекция в день первого слота — для last minute questions / revision.
- Домашки необязательные, только для практики.

## 2. Примеры вопросов со страницы курса

1. Explain the general purpose of a **Future**. → лекция 06 (Java Future / CompletableFuture), лекция 12 (asyncio)
   - EN: *Future, Promise, Delay or Deferred largely refers to the same thing. They mean a mechanism where an object serves as a placeholder for a result yet to arrive.*
2. **Who decides** if a thread runs or is suspended? Explain the consequences of your answer. → лекция 04 (thread states, non-determinism, race conditions)
   - EN: *Start() makes the thread ready to start. When it will actually start (when run() will be executed) is decided by the OS.*
3. In **Foster's methodology** the four steps are partitioning, communication, agglomeration, and mapping. Explain the **communication** step. → лекция 02
   - EN: *Communication: Which communication is needed between tasks? Is it local (a few tasks) or global (all tasks)? Is there any pattern in it?*
4. Explain **data parallelism**. → лекции 01, 02, 06 (parallel streams), 08 (OpenMP), 09–10 (OpenCL)
   - EN: *Domain Decomposition: Decompose the data into many small pieces to which parallel computations may be applied. This is ideal for data parallelism.*

Ответы-образцы (sample answers) — в карточках ниже. По этим примерам видно, что вопрос обычно звучит «Explain X» и требует определения + зачем + последствия/пример.
