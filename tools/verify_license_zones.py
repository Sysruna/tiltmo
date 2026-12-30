#!/usr/bin/env python3
# SPDX-License-Identifier: Apache-2.0
"""Four-Zone license hygiene gate for tiltmo (rejects GPL/AGPL/SSPL/BSL/CC-BY-NC-SA in core manifests)."""
from __future__ import annotations

import json
import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
FORBIDDEN = re.compile(
    r"\b(AGPL-3\.0|AGPL-1\.0|GPL-2\.0-only|GPL-3\.0|SSPL-1\.0|ELv2|Elastic-2\.0|BSL-1\.1|PolyForm|CC-BY-NC-SA|omnilimb-face|paperManu/splash)\b",
    re.I,
)

def main() -> int:
    errors: list[str] = []
    manifest = ROOT / "manifest" / "sysruna-service.json"
    if manifest.is_file():
        m = json.loads(manifest.read_text(encoding="utf-8"))
        if m.get("license") != "Apache-2.0":
            errors.append(f"manifest license must be Apache-2.0, got {m.get('license')!r}")
    for p in list(ROOT.glob("package.json")) + list((ROOT / "packages").glob("*/package.json")):
        txt = p.read_text(encoding="utf-8")
        if FORBIDDEN.search(txt):
            errors.append(f"{p.relative_to(ROOT)} references a forbidden copyleft/non-commercial package or license")
    if errors:
        for e in errors:
            print(f"ERROR: {e}", file=sys.stderr)
        return 1
    print("OK: Four-Zone license gate passed (Apache-2.0 core, 0 copyleft/NC refs).")
    return 0

if __name__ == "__main__":
    raise SystemExit(main())
