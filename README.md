<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="docs/brand/portkit-dark.svg">
    <img src="docs/brand/portkit-light.svg" width="190" alt="Portkit">
  </picture>
</p>

<h1 align="center">Portkit</h1>
<p align="center"><strong>Локальное портирование кода с проверкой и повторной генерацией</strong><br>
12 языков · Python 3.10+ · Ollama · веб-интерфейс, CLI и Windows-клиент</p>
<p align="center">
  <a href="#start">Запуск</a> ·
  <a href="#models">Первый перевод</a> ·
  <a href="docs/architecture.md">Архитектура и API</a> ·
  <a href="desktop/README.md">Windows</a> ·
  <a href="README.en.md">English</a>
</p>

[![Tests](https://github.com/MrFandore/Local_Code_Porting_System/actions/workflows/tests.yml/badge.svg)](https://github.com/MrFandore/Local_Code_Porting_System/actions/workflows/tests.yml)
[![Docker and Ollama](https://github.com/MrFandore/Local_Code_Porting_System/actions/workflows/docker.yml/badge.svg)](https://github.com/MrFandore/Local_Code_Porting_System/actions/workflows/docker.yml)
[![Windows desktop](https://github.com/MrFandore/Local_Code_Porting_System/actions/workflows/windows.yml/badge.svg)](https://github.com/MrFandore/Local_Code_Porting_System/actions/workflows/windows.yml)

Portkit переводит **один исходный файл** на другой язык с помощью локальной модели Ollama. Исходник и результат видны рядом. Если проверяющий инструмент нашёл ошибку, Portkit отправляет модели предыдущий вариант и диагностику. В интерфейсе можно увидеть номер попытки и результат проверки, а не только готовый текст.

| Возможность | Зачем она нужна |
| :--- | :--- |
| **Локальная модель** | Выбирайте из тегов установленной Ollama; модели из установки на хосте и из контейнера хранятся отдельно. |
| **Проверка результата** | Для поддерживаемого языка Portkit проверяет синтаксис. Если нужной утилиты нет, это отмечается как `skipped`. |
| **Повтор с диагностикой** | Модель получает сообщение проверяющего инструмента и предыдущий вариант, чтобы попытаться исправить найденную ошибку. |
| **Просмотр двух версий** | Сравните исходник и перевод, изучите отчёт, скачайте результат. Код автоматически не выполняется. |

## Рабочее пространство

[![Интерфейс Portkit: редактор исходника, результат и отчёт о попытках](docs/workspace.png)](docs/workspace.png)

*На снимке интеграционный тест: тестовая модель сначала вернула ошибочный JavaScript, затем исправленный; оба ответа проверены Node.js. Это демонстрация повторной попытки, не оценка качества реальной модели. [Светлая тема](docs/light.png).*

<a id="start"></a>
## Запуск

| Ситуация | Как запустить |
| --- | --- |
| На машине уже есть Ollama и модели | [Python и локальная Ollama](#native) |
| Нужна чистая установка без Python на хосте | [Два контейнера](#docker) |
| Ollama на хосте доступна контейнерам | [Только Portkit в Docker](#host) |
| Нужна системная командная строка | [Windows-клиент](#windows) поверх любого варианта |

```bash
git clone https://github.com/MrFandore/Local_Code_Porting_System.git
cd Local_Code_Porting_System
```

<a id="native"></a>
### Python и локальная Ollama

Нужны Python 3.10+ и [Ollama](https://ollama.com/download). Если сервис ещё не работает, откройте отдельный терминал и выполните `ollama serve`.

```bash
ollama list
python -m portkit serve
```

Откройте [127.0.0.1:8765](http://127.0.0.1:8765). При пустом списке установите модель, например `ollama pull qwen2.5-coder:3b`, затем нажмите **↻**. В Windows можно использовать `py -3`, в Linux — `python3`. Для работы из исходников достаточно стандартной библиотеки Python.

<a id="docker"></a>
### Docker Compose

Нужен Docker с Compose v2 и Linux-контейнерами. Запускайте команды из корня репозитория.

```bash
docker compose up -d --build --wait
docker compose exec ollama ollama pull qwen2.5-coder:3b
docker compose exec ollama ollama list
```

Откройте [локальный интерфейс](http://127.0.0.1:8765). Первый запуск загружает образы и веса. Том `models` хранит модели между перезапусками. `docker compose down` останавливает стек и сохраняет том. Не добавляйте `-v`, если хотите сохранить веса.

По умолчанию стек работает на CPU. Для NVIDIA с настроенной передачей GPU в Docker используйте `docker compose -f compose.yaml -f compose.gpu.yaml up -d --build --wait`. Проверьте загрузку модели командой `docker compose exec ollama ollama ps` во время перевода. Память и скорость зависят от модели и длины контекста.

<a id="host"></a>
### Использовать существующие веса хоста из Docker

```bash
docker compose -f compose.host.yaml up -d --build --wait
```

Этот вариант запускает один сервис. Из контейнера должен быть доступен `host.docker.internal:11434`. Если Ollama слушает только loopback и соединение невозможно, используйте запуск через Python. Не открывайте API Ollama для всей сети. Выбирайте один вариант запуска на порту 8765.

<a id="models"></a>
## От исходника до результата

1. Выберите тег модели из выпадающего списка. Portkit запрашивает [локальный список Ollama](https://docs.ollama.com/api/tags) при загрузке, по нажатию ↻ и перед отправкой кода. Модели из контейнера и из установки на хосте хранятся отдельно.
2. Нажмите папку и откройте UTF-8 файл до 12 000 байт или выберите пример. Проверьте исходный язык и выберите другой язык результата.
3. Выберите «Сохранить структуру» либо «Адаптировать стиль». Это указания модели. Нажмите **Ctrl + Enter**.
4. Нажмите на шестерёнки во время генерации или на глаз во время проверки. Итоговый отчёт открывается также по подписи под результатом. Быстрые проверки могут завершиться за один кадр.
5. Сравните обе версии, скопируйте или скачайте файл. Проверьте его на своих данных в изолированной среде.

В истории хранится до 20 переводов текущей вкладки. После перезагрузки они исчезают. Тема сохраняется отдельно. Для справки нажмите F1.

<a id="windows"></a>
## Windows-клиент и CMD

Запустите один из серверов выше, затем скачайте артефакт **Portkit-Windows-x64** из [успешной сборки Windows](https://github.com/MrFandore/Local_Code_Porting_System/actions/workflows/windows.yml) или выполните `python desktop/build.py`. Откройте `dist/Portkit/Portkit.exe`. Нужны WebView2 Runtime и .NET Framework 4.8.

Вкладка CMD запускает настоящий cmd.exe на Windows-хосте. В браузере и контейнере доступен только журнал приложения. [Устройство и ограничения клиента](desktop/README.md).

## Командная строка

```bash
python -m portkit port python javascript portkit/examples/math_port.py --model qwen2.5-coder:3b --external-checks --require-check
```

Эта команда использует Ollama хоста и Node.js. Файл появится в `OutputCode/output.js`. Ключ `-o review` меняет каталог. Существующие файлы защищены от перезаписи. `--attempts` задаёт 1–5 попыток, по умолчанию 3. В CLI без `--model` используется `qwen3-coder:30b`. Интерфейс выбирает доступный локальный тег.

## Границы автоматических проверок

| Язык | Ключ CLI | Инструмент |
| --- | --- | --- |
| Python | python | Встроенный compile без выполнения |
| JavaScript | javascript | node --check |
| Java | java | javac -proc:none |
| C / C++ | c / cpp | gcc / g++ с -fsyntax-only |
| Go / Rust | go / rust | gofmt / rustfmt для разбора исходника |
| Swift | swift | swiftc -parse |
| PHP / Ruby | php / ruby | php -n -l / ruby -c |
| C# / Kotlin | csharp / kotlin | Перевод без автоматической проверки |

Python проверяется всегда. Для остальных утилит на хосте используйте `python -m portkit serve --external-checks` и установите нужные инструменты в PATH. Docker-образ включает Python и Node.js с включёнными проверками. При отсутствии инструмента статус **skipped** остаётся видимым, а CLI с `--require-check` не записывает файл.

> [!IMPORTANT]
> Работайте с одним файлом за раз. Зависимости проекта и его тесты автоматически не переносятся. Portkit не запускает сгенерированную программу. Компилятор может читать упомянутые в ней файлы. Для недоверенного ввода отключите внешние проверки или используйте изолированное окружение. Проверяйте, что Ollama использует локальную модель.

## Архитектура

```mermaid
flowchart LR
  Web[Браузер] --> API[Python HTTP]
  Desktop[WebView2] --> API
  Desktop --> CMD[Windows ConPTY]
  API --> Core[Ядро перевода]
  CLI --> Core
  Core --> Ollama
  Ollama --> Candidate[Вариант кода]
  Candidate --> Check{Проверка}
  Check -->|Ошибка и есть попытки| Core
  Check -->|passed или skipped| Output[Результат]
  Check -->|Лимит исчерпан| Error[Диагностика]
```

[Подробное описание модулей, протокола событий, анимации и границ доверия](docs/architecture.md)

## Когда синтаксической проверки недостаточно

В [первой версии переводчика](https://github.com/MrFandore/Portirovanie_PO/tree/2f3005daacb8c45627ebf627f8d67bec2df8fad2/Prac1/PR1_1) функция `complex_math` складывала арифметические выражения, факториал и число Фибоначчи. В [Java-файле](https://github.com/MrFandore/Portirovanie_PO/blob/2f3005daacb8c45627ebf627f8d67bec2df8fad2/Prac1/PR1_1/OutputCode/output.java) итог вычислялся как `double`, а строка `return (int) result;` отбрасывала дробную часть.

При вызове `complex_math(5, 3, 2)` частное равно `1.5`. Приведение к целому меняет итог с **155.5** на **155**. Компилятор разрешает такое преобразование. Поэтому в репозитории есть [тест поведения](tests/test_portkit.py), который сравнивает две заранее проверенные реализации.

| Входные данные | Что проверяем | [Python](portkit/examples/math_port.py) | [JavaScript](portkit/examples/math_port.js) |
| --- | --- | ---: | ---: |
| `5, 3, 2` | Дробная часть | 155.5 | 155.5 |
| `0, 4, 0` | Защита от деления на ноль | 25 | 25 |
| `1, -3, 2` | Отрицательный аргумент | 5.5 | 5.5 |
| `7, 1, -2` | Отрицательный делитель | 5045.5 | 5045.5 |

**Как выглядел прототип** · Два оригинальных снимка из [Portirovanie_PO / Prac1](https://github.com/MrFandore/Portirovanie_PO/tree/2f3005daacb8c45627ebf627f8d67bec2df8fad2/Prac1/photos).

| Вывод переводчика в терминале | Сохранённый файл в IDE |
|:---:|:---:|
| [![Терминал](docs/terminal.png)](docs/terminal.png) | [![Редактор](docs/editor.png)](docs/editor.png) |


## Проверки проекта

```bash
python -m unittest discover -s tests -v
node --check portkit/static/app.js
```

Для проверки работающего стека установите `docker compose exec ollama ollama pull qwen2.5-coder:0.5b` и выполните `python scripts/smoke.py qwen2.5-coder:0.5b`. Тест передаёт короткую функцию сложения, требует событий генерации и проверки, затем проверяет статус компиляции Python. Он не доказывает эквивалентность произвольного перевода.

Проект вырос из [UniversalTranslator](https://github.com/MrFandore/Portirovanie_PO/tree/2f3005daacb8c45627ebf627f8d67bec2df8fad2/Prac1/PR1_1). Значки языков — [Devicon](https://devicon.dev/). [Лицензии шрифтов и значков](portkit/static/LICENSES.txt).
