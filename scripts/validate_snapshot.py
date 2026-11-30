#!/usr/bin/env python3
"""Validate the public dashboard snapshot before release."""
from __future__ import annotations

import json
import re
import sys
from pathlib import Path
from typing import Any

SNAPSHOT = Path(__file__).resolve().parents[1] / "data" / "public_snapshot.json"
REQUIRED = {
    "schema_version", "release_status", "research_status", "data_status",
    "generated_at_utc", "as_of_utc", "approval", "metrics", "market_watch",
    "latest_research", "release_policy",
}
METRIC_KEYS = {
    "gold_spot_usd_oz", "dxy", "us10y_nominal_pct", "us10y_real_pct",
    "vix", "gold_etf_flow_usd",
}
SENSITIVE_KEY = re.compile(
    r"(api[_-]?key|password|passwd|secret|access[_-]?token|private[_-]?key)", re.I
)
SECRET_VALUE = re.compile(
    r"(gh[pousr]_[A-Za-z0-9_]{20,}|github_pat_[A-Za-z0-9_]{20,}|"
    r"AKIA[0-9A-Z]{16}|-----BEGIN (?:RSA|OPENSSH|EC) PRIVATE KEY-----|"
    r"Bearer\s+\S{16,})",
    re.I,
)


def fail(message: str) -> None:
    print("ERROR: " + message, file=sys.stderr)
    raise SystemExit(1)


def validate_source_record(record: dict[str, Any], label: str) -> None:
    if not record.get("as_of_utc"):
        fail(f"{label} with a value requires its own as_of_utc")
    if not record.get("source_url") or not str(record["source_url"]).startswith("https://"):
        fail(f"{label} with a value requires an HTTPS source_url")
    if not record.get("unit"):
        fail(f"{label} with a value requires a unit")
    if not record.get("freshness"):
        fail(f"{label} with a value requires a freshness label")


def walk_values(value: Any, path: str = "$") -> None:
    if isinstance(value, dict):
        for key, child in value.items():
            if SENSITIVE_KEY.search(str(key)):
                fail(f"sensitive-looking key is not allowed: {path}.{key}")
            walk_values(child, path + "." + str(key))
    elif isinstance(value, list):
        for index, child in enumerate(value):
            walk_values(child, f"{path}[{index}]")
    elif isinstance(value, str) and SECRET_VALUE.search(value):
        fail(f"secret-like value detected at {path}")


def main() -> int:
    try:
        data = json.loads(SNAPSHOT.read_text(encoding="utf-8"))
    except FileNotFoundError:
        fail(f"snapshot not found: {SNAPSHOT}")
    except json.JSONDecodeError as exc:
        fail(f"invalid JSON: {exc}")

    if not isinstance(data, dict):
        fail("snapshot root must be an object")
    missing = REQUIRED - set(data)
    if missing:
        fail("missing required keys: " + ", ".join(sorted(missing)))
    if data["release_status"] not in {"UNPUBLISHED", "PUBLISHED"}:
        fail("release_status must be UNPUBLISHED or PUBLISHED")
    if not isinstance(data["metrics"], dict):
        fail("metrics must be an object")
    missing_metrics = METRIC_KEYS - set(data["metrics"])
    if missing_metrics:
        fail("missing metric keys: " + ", ".join(sorted(missing_metrics)))
    if not isinstance(data["market_watch"], list):
        fail("market_watch must be an array")
    if not isinstance(data["approval"], dict):
        fail("approval must be an object")

    if data["release_status"] == "UNPUBLISHED":
        for key in METRIC_KEYS:
            metric = data["metrics"][key]
            if not isinstance(metric, dict) or metric.get("value") is not None:
                fail(f"unpublished snapshot must not expose a value for metrics.{key}")
        if data["approval"].get("status") == "APPROVED":
            fail("unpublished snapshot cannot be marked approved")
        for index, item in enumerate(data["market_watch"]):
            if not isinstance(item, dict):
                fail("each market_watch entry must be an object")
            if item.get("value") is not None or item.get("change_pct") is not None:
                fail(f"unpublished snapshot cannot expose market_watch[{index}] values")
    else:
        if data["approval"].get("status") != "APPROVED":
            fail("published snapshot requires approval.status=APPROVED")
        if not data["approval"].get("approved_by") or not data["approval"].get("approved_at_utc"):
            fail("published snapshot requires approved_by and approved_at_utc")
        if not data.get("generated_at_utc") or not data.get("as_of_utc"):
            fail("published snapshot requires generated_at_utc and as_of_utc")
        for key in METRIC_KEYS:
            metric = data["metrics"][key]
            if not isinstance(metric, dict):
                fail(f"metrics.{key} must be an object")
            if metric.get("value") is not None:
                validate_source_record(metric, f"metrics.{key}")
        for index, item in enumerate(data["market_watch"]):
            if not isinstance(item, dict):
                fail("each market_watch entry must be an object")
            if item.get("value") is not None:
                validate_source_record(item, f"market_watch[{index}]")
        research_url = data.get("latest_research", {}).get("url")
        if research_url is not None and not str(research_url).startswith("https://"):
            fail("latest_research.url must use HTTPS")

    walk_values(data)
    print("PASS: public snapshot schema, provenance and release gates are valid.")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
