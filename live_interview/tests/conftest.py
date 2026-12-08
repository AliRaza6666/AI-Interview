from __future__ import annotations

import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
sys.path.insert(0, str(ROOT / "live_interview" / "src"))
sys.path.insert(0, str(ROOT / "voice_module" / "src"))
