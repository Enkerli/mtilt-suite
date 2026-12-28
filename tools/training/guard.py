"""
The memorisation guard for taught lines: a line a private model plays may teach
the open model only if it doesn't repeat a long stretch of a piece that only
the private side knows. Needs only Python 3.

A stretch is n steps in a row, each step being the interval to the next note
and the time to it, so a transposed copy counts as a copy. Eight steps (nine
notes) is the default: long enough that common figures (a scale, an arpeggio)
pass, short enough that a tune's phrase doesn't.

What it catches is copying, not influence: a line in the style of a private
piece passes. That is the grey zone the plan describes.
"""
from __future__ import annotations

from typing import Iterable

Step = tuple[int, int]


def steps(events: list) -> list[Step]:
    """(interval, time to the next onset) between each note and the next."""
    return [(b[1] - a[1], b[0] - a[0]) for a, b in zip(events, events[1:])]


class Guard:
    def __init__(self, n: int = 8):
        if n < 4:
            raise ValueError("a stretch shorter than four steps would stop ordinary scales and arpeggios")
        self.n = n
        self.seen: dict[tuple[Step, ...], str] = {}

    def learn(self, lines: Iterable[dict]) -> int:
        """Index the private-only lines. Gives how many stretches it holds."""
        for line in lines:
            s = steps(line["events"])
            for i in range(len(s) - self.n + 1):
                self.seen.setdefault(tuple(s[i:i + self.n]), line.get("src", "?"))
        return len(self.seen)

    def copied_from(self, events: list) -> str | None:
        """The private piece a line repeats a stretch of, or None if it repeats none."""
        s = steps(events)
        for i in range(len(s) - self.n + 1):
            if (src := self.seen.get(tuple(s[i:i + self.n]))) is not None:
                return src
        return None
