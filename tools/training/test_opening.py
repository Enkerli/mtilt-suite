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
    def read(self, sources, pieces, **more):
        f = Path(tempfile.mkdtemp()) / "c.json"
        f.write_text(json.dumps({"sources": sources, "pieces": pieces, "notCleared": {}, **more}))
        return clearances.reader(f)

    def test_the_real_file(self):
        cleared = clearances.reader()
        self.assertTrue(cleared("lieder", "any") and cleared("mutopia", "any"))
        for private in ("oneills", "nottingham", "takes", "taught", "something new"):
            self.assertIsNone(cleared(private, "any"))
        # PDMX is open only while "accepts" takes CC BY, and then with a credit.
        accepts = clearances.load()["accepts"]
        for pdmx in ("pdmx", "pdmx-own"):
            c = cleared(pdmx, "any")
            self.assertEqual(bool(c), "CC-BY-4.0" in accepts)
            if c:
                self.assertIn("PDMX", c["credit"])

    def test_accepts_moves_cc_by_to_the_private_side(self):
        by = {**GOOD, "licence": "CC-BY-4.0", "credit": "Someone, CC BY 4.0"}
        self.assertTrue(self.read({"x": by}, [], accepts=["CC0-1.0", "CC-BY-4.0"])("x", "any"))
        self.assertIsNone(self.read({"x": by}, [], accepts=["CC0-1.0"])("x", "any"))
        self.assertIsNone(self.read({"x": by}, [])("x", "any"))  # no list: public domain and CC0 only
        with self.assertRaises(SystemExit):
            self.read({"x": GOOD}, [], accepts=["CC-BY-NC-4.0"])

    def test_cc_by_needs_a_credit(self):
        with self.assertRaises(SystemExit):
            self.read({"x": {**GOOD, "licence": "CC-BY-4.0"}}, [], accepts=["CC-BY-4.0"])

    def test_one_piece_opens_only_itself(self):
        cleared = self.read({}, [{**GOOD, "source": "takes", "src": "mine"}])
        self.assertTrue(cleared("takes", "mine"))
        self.assertIsNone(cleared("takes", "another"))
        self.assertIsNone(cleared("pdmx", "mine"))

    def test_mistakes_stop(self):
        for bad in ({"licence": "CC-BY-SA-4.0"}, {"licence": "GPL-2.0"}, {"evidence": " "}, {"by": ""}, {"on": "today"}):
            with self.assertRaises(SystemExit):
                self.read({"x": {**GOOD, **bad}}, [])


class Teachers(unittest.TestCase):
    T = {**GOOD, "route": "rank", "model": "ab" * 32}

    def read(self, teachers, routes=("rank",)):
        f = Path(tempfile.mkdtemp()) / "c.json"
        f.write_text(json.dumps({"sources": {}, "pieces": [], "notCleared": {}, "teachers": teachers, "routes": list(routes)}))
        return clearances.reader(f)

    def test_taught_lines_are_private_unless_their_teacher_is_named(self):
        self.assertIsNone(clearances.reader()("taught", "2027-01-05-private-lines/rank/3/x"))
        cleared = self.read({"2027-01-05-private-lines": self.T})
        self.assertEqual(cleared("taught", "2027-01-05-private-lines/rank/3/x")["route"], "rank")
        self.assertIsNone(cleared("taught", "another-run/rank/3/x"))

    def test_only_the_routes_allowed_teach(self):
        self.assertEqual(clearances.load()["routes"], ["rank"])  # Alex, 2026-12-28: "Rank only"
        by_example = {"run": {**self.T, "route": "example"}}
        self.assertIsNone(self.read(by_example)("taught", "run/0/x"))
        self.assertTrue(self.read(by_example, routes=("rank", "example"))("taught", "run/0/x"))
        self.assertIsNone(self.read({"run": self.T}, routes=())("taught", "run/rank/0/x"))
        with self.assertRaises(SystemExit):
            self.read({}, routes=("copy",))

    def test_a_teacher_needs_its_route_model_and_evidence(self):
        for bad in ({"route": "copy"}, {"model": "abc"}, {"evidence": ""}):
            with self.assertRaises(SystemExit):
                self.read({"run": {**self.T, **bad}})


if __name__ == "__main__":
    unittest.main()
