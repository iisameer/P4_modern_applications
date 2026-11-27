# Expected Output

Run the app on port 8001 and open `http://127.0.0.1:8001/docs`.

- Existing routes remain available with the same response shapes and status codes.
- Every handled HTTP response includes `X-Request-ID`.
- A safe supplied ID such as `lab-trace-401` is returned unchanged; an invalid
  value is replaced by a 32-character UUID hex value.
- An online-to-offline update creates one alert; repeating the offline update
  does not add another alert.
- JSON application events from the status update and its alert share
  `request_id=lab-trace-401`.
- An unknown device remains HTTP 404 and emits one warning event; its completion
  event includes `status_code: 404` and `duration_ms`.
- `token="DEMO-DO-NOT-USE"` is rendered as `token="***"`; `device_id` remains
  visible.

Representative log events (timestamps and durations vary):

```json
{"event":"device_status_changed","level":"info","timestamp":"2026-11-26T12:00:00Z","request_id":"lab-trace-401","device_id":"RTR-401","old_status":"online","new_status":"offline"}
{"event":"offline_alert_created","level":"info","timestamp":"2026-11-26T12:00:00Z","request_id":"lab-trace-401","device_id":"RTR-401"}
{"event":"request_completed","level":"info","timestamp":"2026-11-26T12:00:00Z","request_id":"lab-trace-401","method":"PATCH","path":"/devices/{device_id}/status","status_code":200,"duration_ms":4.2}
```

Run tests with `python -m pytest -q`. The expected test output is all tests
passing; test sessions use temporary SQLite databases, not `netpulse.db`.