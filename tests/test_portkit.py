import contextlib
from http.client import HTTPConnection
import io
import json
from pathlib import Path
import shutil
import subprocess
import tempfile
from threading import Thread
import unittest
from unittest.mock import Mock, patch

from portkit import ollama
from portkit.__main__ import main
from portkit.checks import validate
from portkit.core import PortError, extract, filename, translate
from portkit.examples.math_port import complex_math
from portkit.web import server


class TranslationTests(unittest.TestCase):
    def test_fences(self):
        self.assertEqual(extract("Result:\n```c++\nint n;\n```"), "int n;\n")
        for malformed in ["", "```py\nx", "```\na\n```\n```\nb\n```"]:
            with self.assertRaises(PortError):
                extract(malformed)

    def test_retry_includes_broken_code_and_diagnostic(self):
        generate = Mock(side_effect=["bad = ", "x = 1"])
        result = translate("let x = 1", "javascript", "python", "m", generate, validate)
        self.assertEqual((result.status, result.attempts), ("passed", 2))
        prompt = generate.call_args.args[1]
        self.assertIn("bad =", prompt)
        self.assertIn("invalid syntax", prompt)

    def test_retry_budget(self):
        generate = Mock(return_value="!")
        with self.assertRaisesRegex(PortError, "after 2"):
            translate("x", "go", "python", "m", generate, validate, 2)
        self.assertEqual(generate.call_count, 2)

    def test_input_guards(self):
        generate = Mock()
        for data in [("", "go", "m"), ("x", "python", "m"), ("x", "go", "m:cloud"),
                     ("я" * 6001, "go", "m"), ("x", "unknown", "m")]:
            code, target, model = data
            with self.assertRaises(PortError):
                translate(code, "python", target, model, generate, validate)
        generate.assert_not_called()

    def test_java_filename(self):
        self.assertEqual(filename("public final class ComplexMath {}", "java"), "ComplexMath.java")

    def test_python_is_never_executed(self):
        self.assertEqual(validate("raise RuntimeError()", "python", "a.py")[0], "passed")

    @patch("portkit.checks.shutil.which", return_value=None)
    def test_missing_tool_is_skipped(self, _):
        self.assertEqual(validate("x", "go", "a.go", external=True)[0], "skipped")

    @patch("portkit.ollama.request")
    def test_local_models_only(self, request):
        request.return_value = {"models": [{"name": "local:1"}, {"name": "remote:cloud"},
                                           {"name": "other", "remote_host": "example.org"}]}
        self.assertEqual(ollama.models(), ["local:1"])
        with self.assertRaises(PortError):
            ollama.generate("other", "secret")
        self.assertTrue(all(call.args == ("tags",) for call in request.call_args_list))

    @patch("portkit.ollama.request")
    def test_truncation(self, request):
        request.side_effect = [{"models": [{"name": "m"}]},
                               {"done": True, "done_reason": "length", "response": "x"}]
        with self.assertRaisesRegex(PortError, "Incomplete"):
            ollama.generate("m", "input")

    @patch("portkit.ollama.generate", return_value="let x = 2")
    def test_cli_protects_files(self, _):
        with tempfile.TemporaryDirectory() as folder, contextlib.redirect_stderr(io.StringIO()):
            path = Path(folder) / "input.py"
            path.write_text("x = 2")
            output = Path(folder) / "output.js"
            args = ["portkit", "port", "python", "javascript", str(path), "-o", folder]
            with patch("sys.argv", args + ["--require-check"]), self.assertRaises(SystemExit):
                main()
            self.assertFalse(output.exists())
            output.write_text("original")
            with patch("sys.argv", args), self.assertRaises(SystemExit):
                main()
            self.assertEqual(output.read_text(), "original")

    @unittest.skipUnless(shutil.which("node"), "Node.js unavailable")
    def test_reviewed_example(self):
        # Only the fixed, reviewed repository fixture is executed here.
        script = Path("portkit/examples/math_port.js").read_text(encoding="utf-8")
        self.assertEqual(validate(script, "javascript", "output.js", external=True)[0], "passed")
        cases = [[5, 3, 2], [0, 4, 0], [1, -3, 2], [7, 1, -2]]
        script += f"\nconsole.log(JSON.stringify({cases}.map(args=>complex_math(...args))))"
        results = json.loads(subprocess.check_output(["node", "-e", script], timeout=10))
        self.assertEqual(results, [complex_math(*case) for case in cases])
        self.assertEqual(results[0], 155.5)


class WebTests(unittest.TestCase):
    def setUp(self):
        self.httpd = server(0, validate)
        Thread(target=self.httpd.serve_forever, daemon=True).start()
        self.addCleanup(self.httpd.server_close)
        self.addCleanup(self.httpd.shutdown)
        self.host = f"127.0.0.1:{self.httpd.server_port}"

    def post(self, origin, body):
        conn = HTTPConnection(self.host, timeout=5)
        self.addCleanup(conn.close)
        conn.request("POST", "/port", json.dumps(body),
                     {"Content-Type": "application/json", "Origin": origin})
        response = conn.getresponse()
        return response.status, json.loads(response.read())

    def test_cross_origin_blocked(self):
        self.assertEqual(self.post("https://example.org", {})[0], 403)

    @patch("portkit.ollama.generate", return_value="print(1)")
    def test_port(self, _):
        status, data = self.post("http://" + self.host, dict(
            source="javascript", target="python", code="console.log(1)", model="m"))
        self.assertEqual((status, data["status"], data["code"]), (200, "passed", "print(1)\n"))
