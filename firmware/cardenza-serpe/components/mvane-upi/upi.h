/* SPDX-License-Identifier: GPL-3.0-only */
/* UPI, Serpe's rhythm notation (music-suite packages/upi), on the device: a pattern written as text becomes a loop
 * of steps, which the ARP plays (an onset: the next note; a rest: none) with accents.
 *
 * The subset here is what fits a pattern of up to 64 steps and needs no randomness or floating point. The page and
 * the suite parse the same text the same way (core/upi_test.c checks this against vectors made by the JS engine,
 * tools/gen_upi_vectors.mjs):
 *   E(k,n) E(k,n,r)       Euclidean (Bjorklund, first onset on step 0, then rotated by r)
 *   P(k,o) P(k,o,x)       a regular k-gon, offset o, over k*x steps
 *   D(k,n)                Dilcue: the complement of E(n-k,n)
 *   A(2,2,3)              additive: groups of steps, an onset each
 *   10010010 b1001        steps as digits, leftmost the first (= bit 0)
 *   0x94 o44 d73 (:w)     the same as a number, leftmost = least significant (digits little-endian), :w the width
 *   [0,3,6]:8             the onsets' steps, :n the length
 *   ...-  M:sos  D:2,3 ...-   Morse: . an onset, - an onset and a rest (or D:short,long steps), a space a rest;
 *                         a word is spelled in Morse
 *   tresillo cinquillo tri pent hex hept oct   names
 *   a+b a-b               combined: each term spread over the lcm of the lengths, then OR (+) or AND NOT (-)
 *   {1010}...             accents, one per onset in turn (cycling, and carrying on across loops: they precess)
 *   B(k,n) W(k,n)         Barlow, Wolrab: from the downbeat, k onsets by Barlow's indispensability
 * Not here (an error): R() (random), ;N, LS(), PD(). Leftmost = LSB, as everywhere in the
 * suite (CONVENTIONS.md): tresillo = 10010010 = 0x94. */
#ifndef MVANE_UPI_H
#define MVANE_UPI_H
#include <stdint.h>

#define UPI_MAX 64u                      /* steps */
#define UPI_ACC_MAX 32u                  /* accent pattern's length */

typedef struct {
    uint8_t n;                           /* steps, 1..UPI_MAX */
    uint8_t acc_n;                       /* accents: 0 none, else the accent pattern's length */
    uint8_t pad[2];
    uint64_t on;                         /* bit i: step i is an onset */
    uint32_t acc;                        /* bit j: the j-th onset (mod acc_n) is accented */
} upi_pattern;

/* 0: parsed into *p; -1: not understood (or longer than UPI_MAX steps), *p left as E(0,1)'s silence */
int upi_parse(const char *text, upi_pattern *p);
static inline int upi_onset(const upi_pattern *p, uint32_t step) { return (int)(p->on >> (step % p->n) & 1u); }
uint32_t upi_onsets(const upi_pattern *p);
/* steps from `step` (an onset) to the next onset, cyclically: 1..n */
uint32_t upi_ioi(const upi_pattern *p, uint32_t step);
/* The panel's transforms, the same whatever the notation (docs/RHYTHMS.md): ONSETS first, toward that many onsets by
 * Barlow's indispensability (fewer: the weakest go first, the downbeat last; more: the strongest rests fill first; 0:
 * as written), then ROTATE, to the right by that many steps (step 0 moves to step r). As the suite's barlowTransform
 * and rotate (packages/upi), checked against them in core/upi_test.c. Accents stay per onset. */
void upi_transform(upi_pattern *p, uint32_t onsets, uint32_t rotate);
/* SHORT and LONG (the suite's shortLong): the shortest intervals between onsets to `shrt` steps, the others to `lng`
 * (0: as they are); the lead-in before the first onset kept; over UPI_MAX steps or no onset: unchanged */
void upi_short_long(upi_pattern *p, uint32_t shrt, uint32_t lng);

/* Progressive notation (Serpe's, the suite's progressive.js): a rhythm that changes each time it comes round.
 *   base>N  baseB>N  baseW>N  baseE>N  baseD>N   one onset a trigger toward N (Barlow, Wolrab, Euclidean, Dilcue),
 *                                                back to the base after reaching N; with no letter, the base's own
 *                                                generator (E(1,8)>8 Euclid, B() Barlow, W() Wolrab, D() Dilcue),
 *                                                Barlow for any other base (2026-12-02, as Serpe and the suite)
 *   base%N  base+N                               turned N steps a trigger
 * Trigger 1 is the base as written. base*N (lengthening, random) is not here: an error. */
typedef struct {
    uint8_t kind;                        /* 0 none, 1 transform (>N), 2 offset (%N) */
    char type;                           /* the transform's: 'b' 'w' 'e' 'd' */
    int16_t n;                           /* its target, or the offset's step */
} upi_prog;
/* a bare '>''s transformer for this base (s[0..n)): its own generator's letter if a single E() B() W() D(), else 'b' */
char upi_default_transformer(const char *s, uint32_t n);
/* the text, its progressive tail apart: the base into *p, the tail into *g (kind 0: none). 0: ok; -1: not understood */
int upi_parse_prog(const char *text, upi_pattern *p, upi_prog *g);
/* the next trigger's pattern from this one's (cur, at trigger k), toward k + 1; base: trigger 1's */
void upi_prog_next(const upi_prog *g, const upi_pattern *base, upi_pattern *cur, uint32_t k);

/* the k-th onset (counting from 0 and across loops) accented? */
static inline int upi_accent(const upi_pattern *p, uint32_t k) { return p->acc_n ? (int)(p->acc >> (k % p->acc_n) & 1u) : 0; }

#endif
