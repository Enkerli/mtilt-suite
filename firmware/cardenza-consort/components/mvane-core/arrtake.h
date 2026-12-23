/* SPDX-License-Identifier: GPL-3.0-only */
/* A recording arranged for a section (the playflow, docs/ARRANGE.md): a take (core/rec.h) split into a line and the
 * chords under it, the line voiced by the arranger (core/arrange.h) in three versions, and the take then played, or
 * saved, with the section in place of the line and the chords. Portable C99, no allocation.
 *
 * The take itself is never changed. An arrangement is what to do with each of its notes:
 *   - a line note:  struck as a chord of the section, one note per part, each part on its own channel
 *                   (ART_CH0 + part: MIDI channels 2 to 6), at the line note's velocity;
 *   - a note under: left out (the chords are what the section now plays);
 *   - a note past the arrangement (after ART_MAX_LINE line notes): played as it was.
 * The line's controllers go to every part (breath, expression, pressure: the section breathes with the player);
 * its pitch bend to the lead only. Changes of sound pass. Everything else under is left out.
 *
 * How a take is split (the suite's lineAndChords, for live playing rather than a sequencer's grid):
 *   - notes starting within ART_ONSET_MS of each other are one onset (a chord struck by hand is never exactly together);
 *   - an onset's highest note is a line note when it is above every note under still sounding, and, when it is below
 *     the line note sounding, that one ends within ART_LEGATO_MS (a line moving down legato, not a chord changing
 *     under a held note);
 *   - each line note is cut where the next one starts;
 *   - the chords: the notes under, in spans of two beats, by the suite's chord detection (its dictionary, generated
 *     into chord_dict.h), equal neighbours merged, the first stretched back to the start. A note counts in a span
 *     when it sounds there for a quarter of the span or half of itself (the suite: at all), so a chord changed a
 *     little late by hand leaves nothing in the next span. Fewer than three notes under: no chords
 *     (ART_ERR_NO_CHORDS). */
#ifndef MVANE_ARRTAKE_H
#define MVANE_ARRTAKE_H

#include <stdint.h>
#include "arrange.h"
#include "intone.h"
#include "rec.h"

#define ART_MAX_LINE 64u        /* line notes arranged (in chunks of ARR_MAX_NOTES); after them, the take as it was */
#define ART_MAX_ONS 512u        /* notes a take may have to be split (more: the rest are played as they were) */
#define ART_MAX_FRAMES 32u      /* chords (more: the last one lasts) */
#define ART_VERSIONS 3u
#define ART_ONSET_MS 40u
#define ART_LEGATO_MS 80u
#define ART_CH0 1u              /* the first part's channel (0-based): 1, MIDI channel 2, the first MPE member */

enum { ART_OK = 0, ART_ERR_NO_LINE = -1, ART_ERR_NO_CHORDS = -2 };
enum { ART_UNDER = 0, ART_PASS = 255 };   /* a note-on's class, else its line note + 1 */

/* the split's working memory, the caller's (it may share the arranger's scratch: the split is done by then) */
typedef struct {
    uint32_t start, dur;
    uint8_t pitch, vel, ch, cls;
} art_raw;

typedef struct {
    /* the split */
    arr_note line[ART_MAX_LINE];      /* the line, cut, moved by octaves to the lead's range (shift) */
    uint16_t nline, nons;
    arr_frame frame[ART_MAX_FRAMES];
    uint8_t nframes, lost;            /* lost: the take went past a limit (the rest plays as it was, or a chord lasts) */
    int8_t shift;
    uint8_t first_ch;                 /* the first line note's channel (its controllers at the start go to the parts) */
    uint8_t on_cls[ART_MAX_ONS];     /* per note-on of the take, in order: ART_UNDER, ART_PASS, or line note + 1 */
    uint32_t beat_ms;
    /* the arrangement */
    const arr_section *section;
    uint8_t nver, chunks, done;       /* versions found (1..3), chunks of ARR_MAX_NOTES, chunks arranged */
    int8_t pitch[ART_VERSIONS][ART_MAX_LINE][ARR_MAX_PARTS];
    uint8_t tied[ART_VERSIONS][ART_MAX_LINE];
    uint8_t tech[ART_VERSIONS][ART_MAX_LINE];
    uint8_t chord[ART_VERSIONS][ART_MAX_LINE];   /* the frame each line note is heard against (an anticipation: the next) */
    uint8_t lean[ART_VERSIONS];       /* the first chunk's (ARR_NTECH: none) */
    float features[ART_VERSIONS][ARR_NFEAT];   /* the whole line's totals: the chunks' summed (learning) */
    float cost[ART_VERSIONS];
} art_take;

/* The suite's detectChordFromPcs: pcs (n of them, all different, in any order) to a root and a quality of
 * chord_dict.h. Returns the quality's index, or -1. */
int art_detect(const uint8_t *pcs, unsigned n, uint8_t *root);
uint16_t art_quality_mask(unsigned q);   /* over the root (bit 0) */

/* Split a take (beat_ms: a beat at the tempo it was played to). raw: working memory, ART_MAX_ONS of them */
int art_split(art_take *a, const rec_take *take, uint32_t beat_ms, art_raw *raw);

/* Arrange: start, then one chunk per call (each is a few arrangements: call it between frames, the panel keeps
 * moving). Returns 1 while chunks remain, 0 when done. r: ART_VERSIONS results, the caller's */
void art_begin(art_take *a, const arr_section *section);
int art_step(art_take *a, const float *weights, uint32_t seed, arr_scratch *s, arr_result r[ART_VERSIONS]);

/* Playing: the take's messages, as its player emits them, in; the arrangement's out.
 * Tuned (art_play_tune, docs/INTONATION.md): each chord the section strikes in is read as one harmonic series
 * (core/intone.h), from the chord before; a part held over keeps its pitch, and the reading is made around it. Before
 * each part's note, its bend: the note's offset from equal temperament (the lead's: plus the line's own bend), in the
 * synths' member range, ART_BEND_RANGE semitones. The reading is made when the section strikes, against the chord the
 * note is heard against (a chord passing under a held line note is not read: nothing new sounds in it) */
#define ART_BEND_RANGE 48u
#define ART_BEND_MASTER 2u              /* the line's bend, recorded on channel 1: the synths' range there */
typedef void (*art_emit_fn)(void *ctx, uint8_t st, uint8_t d1, uint8_t d2);
/* (tuned) a part's bend, semis semitones on channel ch (0-based), when the player is given one: the app sends it to
 * each destination in its own range. Without one, the bend is emitted as 0xE0 in ART_BEND_RANGE */
typedef void (*art_bend_fn)(void *ctx, uint8_t ch, float semis);
typedef struct {
    const art_take *a;
    uint8_t ver, cur_ch, cur_pitch, line_ch, vel;
    uint8_t passing;                  /* past the arrangement: everything as it was */
    int16_t cur;                      /* the line note sounding, or -1 */
    uint16_t k;                       /* note-ons so far */
    int8_t on[ARR_MAX_PARTS];         /* each part's note sounding, or ARR_REST */
    uint8_t passed[16][16];           /* per channel, the notes passed as they were (their note-offs pass too) */
    /* tuning (0: none, as recorded) */
    const int_options *tune;
    art_bend_fn bend;                 /* (0: emitted as 0xE0) */
    int_reading rd;                   /* the chord the section last struck in, read */
    uint8_t rd_ok, rd_frame;
    float cents[ARR_MAX_PARTS];       /* each part's note: its offset from equal temperament (cents) */
    float line_bend;                  /* the line's own bend (semitones) */
} art_player;
void art_play_start(art_player *p, const art_take *a, unsigned ver);
void art_play_tune(art_player *p, const int_options *o, art_bend_fn bend);   /* after start: tuned by o (0: equal
                                                                              * temperament); bend may be 0 */
void art_play(art_player *p, uint8_t st, uint8_t d1, uint8_t d2, art_emit_fn emit, void *ctx);
void art_play_end(art_player *p, art_emit_fn emit, void *ctx);   /* every part let go */
/* another version from now on: the line note sounding struck again in it (comparing versions as the take loops) */
void art_play_version(art_player *p, unsigned ver, art_emit_fn emit, void *ctx);

/* Saving: the arranged take's words (core/rec.h's), a few at a time, from the take's. Returns how many were put in
 * out (at most max, at least 8 asked), 0 at the end. The duration stays the take's */
typedef struct {
    art_player p;
    const rec_take *take;
    uint32_t i, pend, q[3 * ARR_MAX_PARTS + 4];   /* a strike: each part's off, bend and on, and the line's own */
    uint8_t nq, ended;
} art_words;
void art_words_start(art_words *w, const art_take *a, unsigned ver, const rec_take *take);
unsigned art_words_next(art_words *w, uint32_t *out, unsigned max);

#endif
