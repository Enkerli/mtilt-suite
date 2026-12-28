"""python3 -m unittest tools/training/test_guard.py   (no PyTorch needed)"""
import sys
import unittest
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
from guard import Guard, steps  # noqa: E402


def line(pitches, src="p", gap=240):
    return {"src": src, "events": [[i * gap, p, gap, 0, 0b10010001] for i, p in enumerate(pitches)]}


TUNE = [67, 69, 71, 72, 74, 72, 71, 69, 67, 64, 62, 64, 67]


class GuardTest(unittest.TestCase):
    def setUp(self):
        self.g = Guard(8)
        self.g.learn([line(TUNE, "the private tune")])

    def test_a_copy_is_caught_even_transposed(self):
        self.assertEqual(self.g.copied_from(line(TUNE)["events"]), "the private tune")
        up_a_fourth = [p + 5 for p in TUNE[2:11]]
        self.assertEqual(self.g.copied_from(line([60, 62] + up_a_fourth)["events"]), "the private tune")

    def test_a_short_shared_figure_passes(self):
        figure = TUNE[:6]  # five steps, under the guard's eight
        self.assertIsNone(self.g.copied_from(line(figure + [55, 60, 59, 57, 52])["events"]))

    def test_same_pitches_other_rhythm_pass(self):
        ev = line(TUNE)["events"]
        ev = [[on * 2 if i % 2 else on, p, d, r, m] for i, (on, p, d, r, m) in enumerate(ev)]
        self.assertIsNone(self.g.copied_from(ev))

    def test_steps(self):
        self.assertEqual(steps(line([60, 64, 62])["events"]), [(4, 240), (-2, 240)])

    def test_too_short_a_stretch_is_refused(self):
        with self.assertRaises(ValueError):
            Guard(3)


if __name__ == "__main__":
    unittest.main()
