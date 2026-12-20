# Blind comparisons

The listening protocol from [LOCAL_MODEL_METHOD.md](../../docs/LOCAL_MODEL_METHOD.md): nothing the local model
does counts as better until it wins here, by ear, without knowing which version is which.

| File | What it does |
|---|---|
| `make_session.py` | Makes a session: the same lines written before and after a change (same chords, shapes and random draws, played by one WindCore patch), your marked takes as real playing, and the pairs to hear, sides drawn at random, a quarter of them repeated later with the sides swapped. Or any folders of .wav files (`folders=`) |
| `ab.py` | The page: X and Y, which do you prefer (or about the same), a notes box; results only at the end, with the versions named, how steady the repeated answers were, and your notes by version |

The first session compares lines before and after the repeated-notes fix of 2026-12-20, about 22 pairs (15
minutes or so). Answers and notes stay in the session's folder (`answers.jsonl`).

```sh
python3 tools/listen/make_session.py name=repeats-fix model=build/lines/demo/lines-tuned.pt corpus=build/lines/corpus.jsonl vane=../Vane
python3 tools/listen/ab.py session=build/listen/repeats-fix
```
