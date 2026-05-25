#!/usr/bin/env python3
"""Validate config YAML against docs/config/schema.json."""
from __future__ import annotations

import json
import sys
from pathlib import Path

try:
    import yaml
except ImportError:
    print("PyYAML required: pip install pyyaml", file=sys.stderr)
    sys.exit(1)

try:
    import jsonschema
except ImportError:
    print("jsonschema required: pip install jsonschema", file=sys.stderr)
    sys.exit(1)


def main() -> int:
    if len(sys.argv) != 3:
        print(f"Usage: {sys.argv[0]} <config.yaml> <schema.json>", file=sys.stderr)
        return 2

    config_path = Path(sys.argv[1])
    schema_path = Path(sys.argv[2])

    if not config_path.is_file():
        print(f"Config not found: {config_path}", file=sys.stderr)
        return 1
    if not schema_path.is_file():
        print(f"Schema not found: {schema_path}", file=sys.stderr)
        return 1

    with config_path.open(encoding="utf-8") as f:
        config = yaml.safe_load(f)
    with schema_path.open(encoding="utf-8") as f:
        schema = json.load(f)

    jsonschema.validate(config, schema)
    print(f"OK: {config_path} validates against {schema_path.name}")
    return 0


if __name__ == "__main__":
    sys.exit(main())
