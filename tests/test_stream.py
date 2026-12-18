import json
from unittest.mock import patch
import test_portkit
import unittest


class Events(unittest.TestCase):
    setUp = test_portkit.WebTests.setUp

    @patch("portkit.ollama.generate", side_effect=["x =", "x = 2"])
    def test_feedback(self, model):
        from http.client import HTTPConnection
        conn = HTTPConnection(self.host, timeout=4)
        self.addCleanup(conn.close)
        body = dict(source="javascript", target="python", model="test", code="let x = 2")
        conn.request("POST", "/stream", json.dumps(body),
                     {"Origin": "http://" + self.host, "Content-Type": "application/json"})
        events = [json.loads(line) for line in conn.getresponse()]
        self.assertEqual([e["stage"] for e in events],
                         ["generate", "check", "invalid", "generate", "check", "done"])
        self.assertEqual(events[-1]["result"]["attempts"], 2)
        self.assertIn("invalid syntax", model.call_args.args[1])
