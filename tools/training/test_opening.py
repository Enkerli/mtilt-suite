"""python3 -m unittest tools/training/test_opening.py   (no PyTorch needed)"""
import json
import sys
import tempfile
import unittest
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "scores"))
import clearances  # noqa: E402

GOOD = {"licence": "CC0-1.0", "evidence": "its page says so", "by": "Alex", "on": "2026-12-24"}


class Clearances(unittest.TestCase):
    def read(self, sources, pieces):
        f = Path(tempfile.mkdtemp()) / "c.json"
        f.write_text(json.dumps({"sources": sources, "pieces": pieces, "notCleared": {}}))
        return clearances.reader(f)

    def test_the_real_file(self):
        cleared = clearances.reader()
        self.assertTrue(cleared("lieder", "any") and cleared("mutopia", "any"))
        for private in ("pdmx", "oneills", "nottingham", "takes", "something new"):
            self.assertIsNone(cleared(private, "any"))

    def test_one_piece_opens_only_itself(self):
        cleared = self.read({}, [{**GOOD, "source": "takes", "src": "mine"}])
        self.assertTrue(cleared("takes", "mine"))
        self.assertIsNone(cleared("takes", "another"))
        self.assertIsNone(cleared("pdmx", "mine"))

    def test_mistakes_stop(self):
        for bad in ({"licence": "CC-BY-4.0"}, {"evidence": " "}, {"by": ""}, {"on": "today"}):
            with self.assertRaises(SystemExit):
                self.read({"x": {**GOOD, **bad}}, [])


if __name__ == "__main__":
    unittest.main()
