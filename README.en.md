<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="docs/brand/portkit-dark.svg">
    <img src="docs/brand/portkit-light.svg" width="160" alt="Portkit">
  </picture>
</p>

# Portkit · Local Code Porting System

[Русский](README.md) · [Architecture and API (Russian)](docs/architecture.md) · [Windows build](https://github.com/MrFandore/Local_Code_Porting_System/actions/workflows/windows.yml)

Translate one source file with a local Ollama model. Compare both versions, inspect compiler feedback, retry invalid generations and download the result.

![Portkit in light mode](docs/light.png)

The screenshot shows a browser integration test with a fixture model and a real Node.js syntax check. [Dark mode](docs/workspace.png) · [Live Ollama integration workflow](.github/workflows/docker.yml)

## Start the application

```bash
git clone https://github.com/MrFandore/Local_Code_Porting_System.git
cd Local_Code_Porting_System
docker compose up -d --build --wait
docker compose exec ollama ollama pull qwen2.5-coder:3b
```

Open [127.0.0.1:8765](http://127.0.0.1:8765), refresh the model list and choose an installed tag. Open a UTF-8 file up to 12,000 bytes or choose a sample. Select two different languages and press Ctrl + Enter. Use the center control to inspect the current stage. Review the result before running it.

Compose uses Linux containers and a named volume. Stop with `docker compose down`. Adding `-v` deletes stored weights. For a configured NVIDIA runtime, include `-f compose.yaml -f compose.gpu.yaml` after `docker compose` when starting the stack.

## Use models already installed on the workstation

With Python 3.10+ and a running Ollama instance, use `python -m portkit serve`. No Python packages are required. Choose `python -m portkit serve --external-checks` for trusted inputs and installed toolchains. The host service defaults to 127.0.0.1:11434. The dropdown refreshes on startup and on demand. It filters cloud tags and checks membership again before generation.

Alternatively run `docker compose -f compose.host.yaml up -d --build` if Ollama is reachable from the container at host.docker.internal:11434. The default two-container stack has its own model inventory.

## Windows

Keep the API running at port 8765. Run `python desktop/build.py` on Windows x64 and open `dist/Portkit/Portkit.exe` with its DLLs. Requires .NET Framework 4.8 and WebView2 Runtime. The optional CMD tab opens a real host shell with your user privileges. No shell endpoint is exposed by the server.

## CLI

```bash
python -m portkit port python javascript portkit/examples/math_port.py --model qwen2.5-coder:3b --external-checks --require-check
```

The CLI will not overwrite files. Change the output directory with `-o review`. The default retry budget is three generations. Use `--attempts` for a limit between one and five.

| Target | Check |
| --- | --- |
| python | Built-in compile |
| javascript | node --check |
| java | javac -proc:none |
| c, cpp | gcc or g++ in syntax-only mode |
| go, rust | gofmt or rustfmt parsing |
| ruby, php, swift | ruby -c, php -n -l, swiftc -parse |
| kotlin, csharp | Translation only |

The image includes Python and Node.js. Missing or disabled checks report skipped. External tools may read files referenced in the candidate. Use isolation for untrusted code. Generated programs are never executed automatically. A passing syntax check cannot guarantee equivalent behavior.

## Tests

Run `python -m unittest discover -s tests -v` from the repository root. Node.js is required for the reviewed fixture comparison. For a running Docker stack, pull qwen2.5-coder:0.5b inside the Ollama container and run `python scripts/smoke.py qwen2.5-coder:0.5b`. This sends a fixed JavaScript addition function and checks the Python translation without executing it.

Based on [UniversalTranslator by MrFandore](https://github.com/MrFandore/Portirovanie_PO/tree/2f3005daacb8c45627ebf627f8d67bec2df8fad2/Prac1/PR1_1). [Font and icon licenses](portkit/static/LICENSES.txt).
