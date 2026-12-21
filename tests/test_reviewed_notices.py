import runpy
from pathlib import Path


def test_override_evidence():
    module = runpy.run_path(str(Path(__file__).parents[1] / "backend/app/calendar/overrides.py"))
    lookup = module["get_festival_override_info"]
    for key, year, expected in [("yomari-punhi", 2026, "2026-12-24"), ("maghe-sankranti", 2027, "2027-01-15")]:
        row = lookup(key, year)
        assert str(row["start"]) == expected
        assert row["reviewed"] and "page 3" in row["authority_note"]
    assert not lookup("gai-jatra", 2025)["reviewed"]
