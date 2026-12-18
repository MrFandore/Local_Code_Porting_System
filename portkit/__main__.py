import argparse
from functools import partial
from pathlib import Path
import sys

from . import ollama
from .checks import validate
from .core import DEFAULT_MODEL, LANGUAGES, PortError, translate
from .web import serve


def main():
    parser = argparse.ArgumentParser(prog="portkit")
    commands = parser.add_subparsers(dest="command", required=True)
    web = commands.add_parser("serve", help="Open a local review workspace")
    web.add_argument("--port", type=int, default=8765)
    port = commands.add_parser("port", help="Translate one UTF-8 file")
    port.add_argument("source", choices=LANGUAGES)
    port.add_argument("target", choices=LANGUAGES)
    port.add_argument("file", type=Path)
    port.add_argument("--model", default=DEFAULT_MODEL)
    port.add_argument("--attempts", type=int, choices=range(1, 6), default=3)
    port.add_argument("-o", "--out-dir", type=Path, default=Path("OutputCode"))
    port.add_argument("--require-check", action="store_true")
    for command in (port, web):
        command.add_argument("--external-checks", action="store_true",
                             help="Allow local compiler tools for trusted inputs")
    args = parser.parse_args()
    check = partial(validate, external=args.external_checks)
    try:
        if args.command == "serve":
            return serve(args.port, check)
        result = translate(args.file.read_text(encoding="utf-8-sig"), args.source,
                           args.target, args.model, ollama.generate, check, args.attempts)
        if args.require_check and result.status != "passed":
            raise PortError(result.detail)
        args.out_dir.mkdir(exist_ok=True, parents=True)
        path = args.out_dir / result.filename
        with path.open("x", encoding="utf-8") as output:
            output.write(result.code)
        print(f"{path} | {result.status}: {result.detail} | attempts: {result.attempts}")
    except FileExistsError:
        parser.exit(1, "Output already exists. Choose another --out-dir.\n")
    except (PortError, OSError, ValueError, OverflowError) as error:
        parser.exit(1, f"{error}\n")
    except KeyboardInterrupt:
        return 130


if __name__ == "__main__":
    sys.exit(main())
