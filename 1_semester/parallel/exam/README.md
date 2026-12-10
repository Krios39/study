# Parallel Computing (MTAT.08.020) — подготовка к экзамену

Всё в одном файле: [parallel_exam.html](parallel_exam.html)

Экзаменационные темы (47, официальный список [Parallel Computing 2026 exam topics.txt](Parallel%20Computing%202026%20exam%20topics.txt)): ответы на английском и русском + ссылки на слайды и разделы — [exam_topics.html](exam_topics.html) (исходник [exam_topics.md](exam_topics.md))

Доски можно править прямо на странице: кнопка «✎ Редактировать доску» над каждой доской → печатать на доске и в объяснении под ней (пример, порядок рассказа, вопросы), «✓ Готово» или Esc — закончить; двойной клик по формуле или подписи на схеме — изменить её. Правки сразу запоминаются в браузере. «Сохранить в файл» (или Ctrl+S) пишет их в `exam_topics_edits.json` — положить рядом со страницей и пересобрать (`node ..\..\exam_build\build_exam.js`), тогда правки станут частью страницы. Файл правок важнее текста досок в exam_topics.md: если менять доску в .md, убери её номер из json.

Слайды: `slides/` · код гостевой лекции 08: `code/Codes/` · домашки: [homeworks.md](homeworks.md)

| # | Лекция | Выжимка | Карточки |
|---|---|---|---|
| 01 | Introduction to parallel computing | [lectures/01](lectures/01_intro.md) | [cards/01](cards/01_intro.md) |
| 02 | Motivation for parallel computing and HPC | [lectures/02](lectures/02_motivation-hpc.md) | [cards/02](cards/02_motivation-hpc.md) |
| 03 | What is parallel computing | [lectures/03](lectures/03_what-is-parallel-computing.md) | [cards/03](cards/03_what-is-parallel-computing.md) |
| 04 | Parallel architectures; Analytical modelling | [lectures/04](lectures/04_architectures-modelling.md) | [cards/04](cards/04_architectures-modelling.md) |
| 05 | Shaders (guest, U. Norbisrath) | [lectures/05](lectures/05_shaders.md) | [cards/05](cards/05_shaders.md) |
| 06 | Design principles; Fault tolerance | [lectures/06](lectures/06_design-fault-tolerance.md) | [cards/06](cards/06_design-fault-tolerance.md) |
| 07 | Decomposition, task graphs, mapping | [lectures/07](lectures/07_decomposition-mapping.md) | [cards/07](cards/07_decomposition-mapping.md) |
| 08 | GPGPU and NPU programming (guest, M. Anagreh) | [lectures/08](lectures/08_gpgpu-npu.md) | [cards/08](cards/08_gpgpu-npu.md) |
| 09 | Domain Decomposition Method | [lectures/09](lectures/09_domain-decomposition.md) | [cards/09](cards/09_domain-decomposition.md) |
| 10 | Benchmarks; Programming models and languages | [lectures/10](lectures/10_benchmarks-models.md) | [cards/10](cards/10_benchmarks-models.md) |
| 11 | MapReduce distributed computing model (P. Jakovits) | [lectures/11](lectures/11_mapreduce.md) | [cards/11](cards/11_mapreduce.md) |
| 12 | Parallel data structures and Apache Spark (P. Jakovits) | [lectures/12](lectures/12_spark.md) | [cards/12](cards/12_spark.md) |
| 13 | Distributed DataFrames; graph processing models (P. Jakovits) | [lectures/13](lectures/13_dataframes-graphs.md) | [cards/13](cards/13_dataframes-graphs.md) |

Пометки «[доп.]» / «уточнение» — дополнения не со слайдов.
