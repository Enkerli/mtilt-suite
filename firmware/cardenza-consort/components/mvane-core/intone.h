/* SPDX-License-Identifier: GPL-3.0-only */
/* Adaptive intonation by chord context: the suite's engine (music-suite packages/theory, intonation.ts; its
 * docs/INTONATION.md), in portable C99, single precision, no allocation. The suite's is the reference: core/intone_test.c
 * checks this one against its answers (core/intone_vectors.h, made by tools/gen_intone_vectors.mjs).
 *
 * Each chord is a slice of one harmonic series: its notes are harmonics of a fundamental (the root, or a pitch below the
 * chord), each divided down by octaves, so every ratio has a power of two under it (5/4, 3/2, 7/4, 9/8, 15/8 ...).
 * Three rules, as the maintainer set them (2026-12-04):
 *   1. inside a chord, voices tune to one another: of every way to read the chord as harmonics of one fundamental, the
 *      one whose notes make the simplest intervals with one another, pair by pair (log2(a*b), a/b in lowest terms);
 *   2. the minor seventh is the root's 7th harmonic (7/4): INT_SEV_ALL (every chord with a third), INT_SEV_DOMINANT
 *      (over a major third), INT_SEV_NONE (rule 1 alone). A chord without a third (sus, quartal) is never bound by it;
 *   3. between chords, common tones stay where they were (a held note practically never moves: the fundamental moves
 *      instead); drift from equal temperament is free.
 * Every pitch comes out as cents away from 12-tone equal temperament: a pitch bend per note. */
#ifndef MVANE_INTONE_H
#define MVANE_INTONE_H

#include <stdint.h>

enum { INT_SEV_ALL = 0, INT_SEV_DOMINANT = 1, INT_SEV_NONE = 2 };

typedef struct {
    uint8_t seventh;                     /* rule 2: INT_SEV_* */
    float max_dev;                       /* harmonics farther than this from equal temperament are not used (cents): 35 */
    float common_w, held_w;              /* rule 3: bits a common tone, a held one, is worth per cent it moves: 0.2, 2 */
} int_options;
void int_default_options(int_options *o);

/* a chord read: its pitch classes as harmonics of one fundamental, placed in pitch */
typedef struct {
    uint8_t root;                        /* the chord's root (pitch class) */
    uint8_t fund;                        /* the fundamental's pitch class */
    uint16_t mask;                       /* the pitch classes read (the chord's, the root and any note held into it) */
    uint8_t h[12];                       /* each one's odd harmonic of the fundamental (0: not read) */
    float level;                         /* the fundamental's offset from equal temperament (cents): the pitch level */
    float off[12];                       /* each pitch class read: its offset (cents) */
    float complexity;                    /* rule 1's measure (bits, summed over pairs) */
} int_reading;

/* what a reading starts from: the last chord's offsets (mask: which), its root, and the pitch classes held into this one
 * (their offsets: where they sound) */
typedef struct {
    float off[12];
    uint16_t mask, held;
    uint8_t root;
} int_prev;
void int_prev_of(int_prev *p, const int_reading *r);   /* the last reading, nothing held */

/* Read a chord (its root, and its pitch classes as a 12-bit mask, bit 0 C) at the level that keeps prev's common tones
 * (prev 0: the root at equal temperament) */
void int_read(unsigned root, uint16_t pcs, const int_prev *prev, const int_options *o, int_reading *r);

/* Any pitch class in a reading's context (cents): a chord tone as read; any other (a tension, a melody note) as the
 * harmonic of the same fundamental that agrees best with the chord's tones */
float int_offset(const int_reading *r, unsigned pc, const int_options *o);

/* (tests) a harmonic's cents above its fundamental, in [0, 1200); the pair measure of two odd harmonics below 64 */
float int_harmonic_cents(unsigned h);
float int_pair(unsigned a, unsigned b);

#endif
