"""Direct loopback HTTP, without proxy discovery or redirects."""
from http.client import HTTPConnection, HTTPException
import json
import os

from .core import PortError


def request(path, payload=None):
    conn = HTTPConnection(os.getenv("PORTKIT_OLLAMA", "127.0.0.1:11434"), timeout=600 if payload else 3)
    try:
        body = json.dumps(payload).encode() if payload else None
        conn.request("POST" if body else "GET", "/api/" + path, body,
                     {"Content-Type": "application/json"})
        response = conn.getresponse()
        if response.status == 404:
            raise PortError("Model unavailable. Check ollama list and ollama pull.")
        if response.status != 200:
            raise PortError(f"Ollama returned HTTP {response.status}. Check server logs.")
        data = json.loads(response.read(2_000_000))
        if not isinstance(data, dict) or "error" in data:
            raise PortError("Unexpected Ollama response.")
        return data
    except (OSError, HTTPException, ValueError) as exc:
        raise PortError("Cannot read local Ollama. Check ollama serve on port 11434.") from exc
    finally:
        conn.close()


def models():
    items = request("tags").get("models")
    if not isinstance(items, list):
        raise PortError("Invalid model list.")
    return [m["name"] for m in items if isinstance(m, dict)
            and isinstance(m.get("name"), str) and not m.get("remote_host") and not m.get("remote_model")
            and not m["name"].lower().endswith("cloud")]


def generate(model, prompt):
    if model not in models():
        raise PortError("Use a locally installed tag from ollama list.")
    data = request("generate", {"model": model, "prompt": prompt, "stream": False,
                                "options": {"temperature": 0, "top_p": 0.1, "num_ctx": 16384}})
    if data.get("done_reason") == "length" or data.get("done") is not True:
        raise PortError("Incomplete generation. Try a shorter file.")
    if not isinstance(data.get("response"), str):
        raise PortError("Missing response from Ollama.")
    return data["response"]
