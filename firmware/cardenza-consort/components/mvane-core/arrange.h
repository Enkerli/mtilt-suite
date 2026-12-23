/* SPDX-License-Identifier: GPL-3.0-only */
/* The arranger: one line in, a section out. A port of music-suite's @enkerli/arrange (docs/ARRANGE.md there): a sax
 * soli, a barbershop quartet or an SATB choir, every melody note voiced by candidates (block voicings, approaches,
 * barbershop's and the chorale's own), the whole phrase chosen at once by a Viterbi search over weighted features,
 * and the weights learned from your choices between versions.
 *
 * Checked against the suite's engine by core/arrange_test.c (vectors made by tools/gen_arrange_vectors.mjs). The suite
 * sums costs in doubles, this in floats (the FM-1 has a single-precision FPU and no double): where two paths cost the
 * same, either may be chosen, and the test accepts a different one only when it costs the same under both.
 *
 * Portable C99, no library calls, no allocation: the caller owns the scratch (about 63 KB: take it from the pool,
 * and run this on the control side, never in audio rendering). docs/ARRANGE.md has the measurements and the plan
 * for the FM-1. */
#ifndef MVANE_ARRANGE_H
#define MVANE_ARRANGE_H

#include <stdint.h>

#define ARR_MAX_PARTS 5u
/* The scratch is ARR_MAX_NOTES x ARR_MAX_CANDS candidates: 24 KB at the FM-1's 16 x 36 (these defaults: what its
 * pool has room for), 63 KB at 32 x 48 (the desktop test's, so the suite's longest test phrases fit whole). Both stay
 * under 256. */
#ifndef ARR_MAX_NOTES
#define ARR_MAX_NOTES 16u  /* a phrase: longer lines are arranged a chunk at a time (core/arrtake.c) */
#endif
#ifndef ARR_MAX_CANDS
#define ARR_MAX_CANDS 36u  /* per note: the suite's test phrases need at most 33; a note with more keeps its first 36
                            * (arr_result.truncated says so) */
#endif
#define ARR_REST (-1)      /* a part resting on a note */

/* ── Sections ── */
enum { ARR_SOLI, ARR_BARBERSHOP, ARR_SATB };
typedef struct {
    uint8_t lo, hi;           /* full concert range: outside it a candidate is rejected */
    uint8_t comf_lo, comf_hi; /* comfortable range: outside it, a cost per semitone */
    uint8_t channel;          /* MIDI channel 0-15 */
    uint8_t lead;             /* this part carries the melody */
    uint8_t crossing;         /* may cross the parts next to it (a barbershop baritone) */
} arr_part;
typedef struct {
    const char *name;
    uint8_t style;            /* ARR_SOLI, ARR_BARBERSHOP, ARR_SATB */
    uint8_t n;                /* parts, top to bottom */
    arr_part part[ARR_MAX_PARTS];
} arr_section;
extern const arr_section ARR_SAX_SOLI, ARR_QUARTET, ARR_CHOIR;

/* ── Techniques, in the suite's order ── */
enum {
    ARR_T_CLOSE, ARR_T_DROP2, ARR_T_DROP3, ARR_T_DROP24, ARR_T_FIVE, ARR_T_SPREAD, ARR_T_QUARTAL, ARR_T_FOUR,
    ARR_T_TRIO, ARR_T_UNISON, ARR_T_APP_CHROMATIC, ARR_T_APP_DIATONIC, ARR_T_APP_DOMINANT, ARR_T_APP_DIMINISHED,
    ARR_T_BB_ROOT, ARR_T_BB_FIFTH, ARR_T_BB_PASSING, ARR_T_BB_DOMINANT,
    ARR_T_SATB_ROOT, ARR_T_SATB_INV1, ARR_T_SATB_INV2, ARR_T_SATB_INV3, ARR_T_SATB_PASSING,
    ARR_NTECH
};
extern const char *const ARR_TECH_NAMES[ARR_NTECH]; /* "close", "drop2", ... "satb-passing": the suite's names */

/* ── Features: what a cost is made of, in the order of the suite's defaultWeights() ── */
enum {
    ARR_F_RANGE, ARR_F_CROWD, ARR_F_RESTS, ARR_F_FLAT9, ARR_F_MOTION, ARR_F_LEAP, ARR_F_SWITCH, ARR_F_DIVISI,
    ARR_F_PARALLEL, ARR_F_RING, ARR_F_DOUBLE5, ARR_F_BARI_ABOVE, ARR_F_GAP, ARR_F_CLASH, ARR_F_OMIT5, ARR_F_DOUBLE3,
    ARR_F_TOP_SECOND, ARR_F_PAR58, ARR_F_HIDDEN58, ARR_F_OVERLAP, ARR_F_LEADING_TONE, ARR_F_SEVENTH_RES,
    ARR_F_INNER_LEAP, ARR_F_AWKWARD, ARR_F_BASS_MOTION, ARR_F_OUTER_SIMILAR, ARR_F_MOVE_ON_PASSING,
    ARR_F_TECH,               /* then "tech:<technique>@<short|mid|long>": ARR_F_TECH + 3 * technique + bucket */
    ARR_NFEAT = ARR_F_TECH + 3 * ARR_NTECH
};
/* A feature's name as the suite's taste files have it ("motion", "tech:drop2@mid"): at most 31 characters. */
void arr_feature_name(unsigned f, char out[32]);
/* The feature with that name, or -1. */
int arr_feature_index(const char *name);
/* The starting weights (lower cost is preferred): a plain, sensible soli, as the suite's. */
void arr_default_weights(float w[ARR_NFEAT]);

/* ── Input ── */
typedef struct {
    uint8_t root;             /* pitch class 0-11 */
    uint16_t mask;            /* the chord's pitch classes: bit k = pitch class k (absolute, not above the root) */
    uint16_t id;              /* the chord symbol's identity: two frames of one symbol share it */
} arr_chord;
typedef struct { uint32_t start, end; arr_chord chord; } arr_frame;   /* ticks, [start, end) */
typedef struct { uint32_t start, dur; uint8_t pitch, vel; } arr_note; /* ticks */

typedef struct {
    const arr_section *section;   /* default ARR_SAX_SOLI */
    const float *weights;         /* ARR_NFEAT, or 0 for the defaults */
    uint16_t tpb;                 /* ticks per beat, default 480 */
    uint8_t no_anticipation;      /* 1: a note that anticipates the next chord keeps its own */
    uint8_t no_fit_lead;          /* 1: leave the melody's octave alone */
    uint8_t quartal_perfect_only; /* 1: no diatonic (augmented) fourths in quartal voicings */
    uint32_t exclude;             /* techniques left out (bit per ARR_T_*); unison stays */
} arr_options;

/* ── Output ── */
typedef struct {
    uint32_t start, dur;
    uint8_t lead, vel;
    uint8_t tech;                 /* ARR_T_* */
    uint8_t cands;                /* how many it was chosen from */
    int8_t pitch[ARR_MAX_PARTS];  /* per part, top to bottom; ARR_REST */
    uint8_t tied;                 /* bit per part: SATB holds the previous note (not struck again) */
    uint8_t chord;                /* the frame it is heard against (an anticipation takes the next) */
    /* the runner-up: the best whole path through another candidate, and what decided against it */
    uint8_t runner_tech;          /* ARR_NTECH: there was no other candidate */
    int8_t runner_pitch[ARR_MAX_PARTS];
    float margin;                 /* its extra cost */
    int16_t decided;              /* the feature that counted most against it, or -1 (a tie) */
    float decided_by;             /* how much it counted (its weight times the difference) */
} arr_voiced;

typedef struct {
    uint8_t n;                    /* notes (the melody made monophonic) */
    int8_t shift;                 /* semitones the melody moved to fit the lead's range */
    uint8_t truncated;            /* 1: some note had more than ARR_MAX_CANDS candidates (the rest were left out) */
    float cost;
    float features[ARR_NFEAT];    /* the chosen path's totals, what learning compares */
    arr_voiced note[ARR_MAX_NOTES];
} arr_result;

typedef struct {
    int8_t notes[ARR_MAX_PARTS];
    uint8_t tech, has_chord;
    uint8_t range, rests, flat9, clash, double5, gap, bari_above, omit5, double3, top_second;
    float crowd, ring;
    float node;                   /* its own cost under the weights in use */
} arr_cand;
typedef struct {
    arr_cand cand[ARR_MAX_NOTES][ARR_MAX_CANDS];
    uint8_t count[ARR_MAX_NOTES];
    float alpha[ARR_MAX_NOTES][ARR_MAX_CANDS], beta[ARR_MAX_NOTES][ARR_MAX_CANDS];
    uint8_t back[ARR_MAX_NOTES][ARR_MAX_CANDS];
    arr_chord chord[ARR_MAX_NOTES];   /* per note, as the candidates voiced it (SATB's sixth for a major seventh) */
    uint8_t frame[ARR_MAX_NOTES];
    uint8_t bucket[ARR_MAX_NOTES];
    uint8_t used[ARR_NTECH];          /* techniques among the candidates (for versions) */
} arr_scratch;

enum { ARR_OK = 0, ARR_ERR_EMPTY = -1, ARR_ERR_TOO_LONG = -2, ARR_ERR_NO_FRAMES = -3 };

/* Voice a melody over its frames. Notes past ARR_MAX_NOTES (after it is made monophonic): ARR_ERR_TOO_LONG. */
int arr_arrange(const arr_note *melody, unsigned n, const arr_frame *frames, unsigned nframes,
                const arr_options *opt, arr_scratch *s, arr_result *out);

/* Up to `count` distinct versions: the first with the given weights, the others with the weights jittered and one
 * technique favoured (lean[i]: that technique, or ARR_NTECH for the first), kept when at least a fifth of the notes
 * differ from every earlier one. Seeded: the same call gives the same versions. Returns how many. */
unsigned arr_versions(const arr_note *melody, unsigned n, const arr_frame *frames, unsigned nframes,
                      const arr_options *opt, unsigned count, uint32_t seed, arr_scratch *s, arr_result *out,
                      uint8_t *lean);

/* Learn from a pick: the chosen version's feature totals over each rejected one's (a step of a logistic,
 * Bradley-Terry, model; rate 0.15 is the suite's). The weights move toward what was chosen. */
void arr_learn(float w[ARR_NFEAT], const float *chosen, const float *const *rejected, unsigned nrejected, float rate);

/* The cost of a path's feature totals under some weights. */
float arr_cost(const float w[ARR_NFEAT], const float f[ARR_NFEAT]);

/* The cost of another path (a candidate index per note) through the candidates the last arr_arrange left in the
 * scratch, under some weights: what tells a tie from a difference. */
float arr_path_cost(const arr_scratch *s, const arr_section *sec, const float w[ARR_NFEAT], const uint8_t *path,
                    unsigned n);

#endif
