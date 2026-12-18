"""Check syntax without launching the translated program."""
from pathlib import Path
import shutil
import subprocess
import tempfile

from .core import PortError

COMMANDS = {
    "ruby": ["ruby", "-c"],
    "php": ["php", "-n", "-l"],
    "swift": ["swiftc", "-parse"],
    "javascript": ["node", "--check"],
    "java": ["javac", "-proc:none", "-encoding", "UTF-8"],
    "go": ["gofmt", "-e"],
    "rust": ["rustfmt", "--edition", "2021", "--emit", "stdout"],
    "cpp": ["g++", "-std=c++17", "-fsyntax-only"],
    "c": ["gcc", "-std=c11", "-fsyntax-only"],
}


def validate(code, target, name, *, external=False):
    if target == "python":
        try:
            compile(code, name, "exec")
        except (SyntaxError, ValueError, RecursionError) as error:
            return "failed", str(error)
        return "passed", "Python compile()"
    if target not in COMMANDS:
        return "skipped", f"No standalone checker configured for {target}."
    command, *args = COMMANDS[target]
    if not external:
        return "skipped", f"Enable --external-checks to use {command}."
    binary = shutil.which(command)
    if not binary:
        return "skipped", f"{command} missing from PATH."
    try:
        with tempfile.TemporaryDirectory() as folder:
            (Path(folder) / name).write_text(code, encoding="utf-8")
            run = subprocess.run([binary, *args, name], cwd=folder, timeout=15,
                                 stdin=subprocess.DEVNULL, stdout=subprocess.DEVNULL,
                                 stderr=subprocess.PIPE, encoding="utf-8", errors="replace")
            if run.returncode:
                return "failed", run.stderr[:1500] or f"{command} exited {run.returncode}"
            return "passed", command
    except (OSError, subprocess.TimeoutExpired) as error:
        raise PortError(f"Could not run {command}: {error}") from error
