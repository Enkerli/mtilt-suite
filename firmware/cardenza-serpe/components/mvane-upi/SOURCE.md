# mvane-upi

These files are mvane yard's UPI parser, copied unchanged from
[Enkerli/mvane-yard](https://github.com/Enkerli/mvane-yard) at commit 624a99f
(2026-12-23). They are GPL-3.0-only (LICENSE here), so the Serpe firmware is too.

- `upi.c/h`: UPI, Serpe's rhythm notation, a pattern of up to 64 steps from its text (Euclidean, polygons,
  Barlow and Wolrab, binary, hex, octal, decimal, onset lists, Morse, names, combinations, accents), the
  panel's transforms (onsets by Barlow's indispensability, rotation) and the progressive notation (>N, %N).
- `upi_barlow.h`: Barlow's ranks, made from the suite's weights.
- `port.h`: what they need from C's library.

Its test and vectors (against the suite's JS engine) stay in mvane yard (`core/upi_test.c`,
`core/upi_vectors.h`). Not in this subset: R() (random), LS(), PD(), ;N, lengthening (*N).
