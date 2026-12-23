/* SPDX-License-Identifier: GPL-3.0-only */
/* Retrospective performance recorder: an always-on history of MIDI-like events, takes captured from it after the
 * fact, and a player. Portable C99: no allocation, no platform calls. The firmware, the desktop tools and a future
 * plugin share it, so a take means the same everywhere.
 *
 * An event is one 32-bit word: dt (8 bits, ms since the previous word) | status | data1 | data2, most significant
 * byte first. A status of 0 is a time word, for pauses of 255 ms or more: a 24-bit gap in ms (up to about 4.6 hours
 * each), its top byte in the dt field and its low 16 bits in data1:data2. Everything else is an ordinary MIDI channel message (0x80..0xEF), so a take converts to a
 * standard MIDI file one word at a time. */
#ifndef MVANE_REC_H
#define MVANE_REC_H

#include <stdint.h>

#define REC_TIME 0x00u
#define REC_MAGIC 0x3154564Du /* "MVT1" little-endian: the take file's first four bytes */
#define REC_HEAD_WORDS 4u     /* magic, version, word count, duration in ms */
#define REC_MAX_HELD 32u      /* notes and controllers carried across a capture boundary */

typedef struct {
    uint32_t *buf;   /* capacity words, a power of two */
    uint32_t mask;   /* capacity - 1 */
    uint32_t head;   /* words ever written (the next one goes at head & mask) */
    uint32_t last_ms;
    uint32_t sleep_ms; /* pauses longer than this are kept this long (0: as they were): the history sleeps */
    uint32_t lock;   /* with locked: the oldest word a capture still reads, never written over */
    uint8_t started, locked, full;   /* full: the history reached a locked capture; events since are lost */
} rec_ring;

/* A take is never copied: its prefix (what sounded at its start: notes held, the latest controller values, at time 0)
 * and then either a run of the history it was captured from (ring: locked there until rec_unlock) or words read
 * in place (flat: a saved take in the flash, any array of words) */
#define REC_PRE (2u * REC_MAX_HELD)
typedef struct {
    uint32_t pre[REC_PRE], npre;
    const rec_ring *ring;
    uint32_t start, nring;           /* the ring's words [start, start + nring), absolute */
    const uint32_t *flat;            /* without a ring */
    uint32_t count, duration_ms;     /* count: all the words, the prefix's too */
} rec_take;

uint32_t rec_word(const rec_take *take, uint32_t i);   /* word i of the take */

typedef void (*rec_emit_fn)(void *ctx, uint8_t status, uint8_t d1, uint8_t d2);

typedef struct {
    const rec_take *take;
    uint32_t pos, t_ms, start_ms, next_ms;
    uint8_t playing;
    uint8_t held[16][16]; /* per channel, a bitmap of the 128 notes this player started */
} rec_player;

void rec_init(rec_ring *r, uint32_t *buf, uint32_t capacity_pow2);
/* one message at time now_ms (any monotonic ms clock; wraps are fine) */
void rec_put(rec_ring *r, uint32_t now_ms, uint8_t status, uint8_t d1, uint8_t d2);
uint32_t rec_count(const rec_ring *r);            /* words held */
uint32_t rec_span_ms(const rec_ring *r, uint32_t now_ms);   /* how far back the history reaches, in playing time */
int rec_sleeping(const rec_ring *r, uint32_t now_ms);       /* 1: idle past sleep_ms (nothing new since) */

/* A take from the history: gap_ms 0 = everything held; otherwise only what follows the most recent silence of at
 * least gap_ms (the last phrase). Notes still sounding and the latest controller values at the capture's start come
 * first, at time 0, from the history before it. The ring is locked from the take's start (the history goes on until
 * it would write over it: full). Returns the words captured (0: nothing). */
uint32_t rec_capture(rec_ring *r, uint32_t now_ms, uint32_t gap_ms, rec_take *take);
/* Overdub: a time word at now_ms (its index: where a pass starts), and the take from that word to the head, its
 * length as given (a loop's), locked as a capture is */
uint32_t rec_mark(rec_ring *r, uint32_t now_ms);
/* Overdub from now, in a pass under way (0.17: "start right away instead of waiting for the next loop"): a mark
 * at now_ms, then the take's first n words copied (what the pass has played so far, the take's prefix with them: a
 * player's pos) and a time word bringing them to at_ms (the pass's time now). From the mark the history then holds the
 * pass from its top, as an overdub from the top would, and a capture from it at the pass's end is the whole pass. The
 * take's own words may be in the same ring (locked: never written over). Returns the mark, or r->head when the
 * history has no room (full set) */
uint32_t rec_mark_splice(rec_ring *r, uint32_t now_ms, const rec_take *take, uint32_t n, uint32_t at_ms);
uint32_t rec_capture_from(rec_ring *r, uint32_t start, uint32_t duration_ms, rec_take *take);
void rec_unlock(rec_ring *r);            /* the capture is saved, or let go: the history may write over it again */

/* take <-> file bytes (little-endian words, REC_HEAD_WORDS of header). rec_load returns 0 on a good file and reads
 * its words in place (bytes 4-aligned, the machine little-endian: the FM-1 and every desktop) */
uint32_t rec_file_size(const rec_take *take);
void rec_file_head(const rec_take *take, uint32_t head[REC_HEAD_WORDS]);
int rec_load(rec_take *take, const uint8_t *bytes, uint32_t n);
uint32_t rec_crc32(uint32_t crc, const uint8_t *p, uint32_t n);   /* zlib's crc32: chains */

void rec_play_start(rec_player *p, const rec_take *take, uint32_t now_ms);
/* emits everything due by now_ms; returns 1 while playing. At the end, every note it started is released */
int rec_play_poll(rec_player *p, uint32_t now_ms, rec_emit_fn emit, void *ctx);
void rec_play_stop(rec_player *p, rec_emit_fn emit, void *ctx);

#endif
