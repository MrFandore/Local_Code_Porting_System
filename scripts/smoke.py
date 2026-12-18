"""Exercise the running Compose stack using a public, fixed input."""
import json
import sys
from http.client import HTTPConnection

host = "127.0.0.1:8765"
conn = HTTPConnection(host, timeout=600)
conn.request("GET", "/config")
config = json.load(conn.getresponse())
assert sys.argv[1] in config["models"], config
data = dict(source="javascript", target="python", model=sys.argv[1],
            code="function add(a, b) { return a + b; }")
conn.request("POST", "/stream", json.dumps(data),
             {"Origin": "http://" + host, "Content-Type": "application/json"})
response = conn.getresponse()
assert response.status == 200, response.status
events = []
for line in response:
    event = json.loads(line)
    events.append(event["stage"])
    print(event["stage"], event["attempt"], flush=True)
assert "generate" in events and "check" in events and events[-1] == "done", events
assert event["result"]["status"] == "passed"
print(event["result"]["code"])
