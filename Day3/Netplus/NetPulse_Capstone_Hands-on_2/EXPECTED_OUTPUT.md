# Expected Output

## Swagger walkthrough

With a fresh server process, register `RTR-101` and `SW-102` as online devices.
`GET /devices/summary` returns:

```json
{"total_devices":2,"online_count":2,"offline_count":0,"device_types":["router","switch"]}
```

After patching `RTR-101` to offline, the summary returns:

```json
{"total_devices":2,"online_count":1,"offline_count":1,"device_types":["router","switch"]}
```

`GET /alerts` contains one alert for `RTR-101`. Repeating the offline patch
leaves the alert count at one. `GET /devices/RTR-101/probe` returns:

```json
{"device_id":"RTR-101","reachable":true,"simulated":true}
```

## Async demo

Run `python -m examples.async_probe_demo`. Both result lists contain the three
sample IDs with `reachable=True` and `simulated=True`. The sequential run takes
about 0.6 seconds and the concurrent run about 0.2 seconds; exact timings vary.

## Tests

Run `python -m pytest -q`; all seven unit tests should pass without SQLite,
`httpx`, or external network access.