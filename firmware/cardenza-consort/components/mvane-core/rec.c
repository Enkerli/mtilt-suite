/* SPDX-License-Identifier: GPL-3.0-only */
#include "rec.h"

#include "port.h"

#define W_DT(w) ((w) >> 24)
#define W_ST(w) (((w) >> 16) & 0xFFu)
#define W_D1(w) (((w) >> 8) & 0xFFu)
#define W_D2(w) ((w) & 0xFFu)
#define W_GAP(w) (((w) >> 24) << 16 | ((w) & 0xFFFFu))   /* a time word: the gap's top byte rides in dt */

static uint32_t rec__word_dt(uint32_t w) { return W_ST(w) == REC_TIME ? W_GAP(w) : W_DT(w); }
static uint32_t rec__make(uint32_t dt, uint32_t st, uint32_t d1, uint32_t d2)
{
    return dt << 24 | st << 16 | (d1 & 0x7Fu) << 8 | (d2 & 0x7Fu);
}

void rec_init(rec_ring *r, uint32_t *buf, uint32_t capacity_pow2)
{
    mvane_zero(r, sizeof *r);
    r->buf = buf;
    r->mask = capacity_pow2 - 1u;
}

static void rec__push(rec_ring *r, uint32_t w)
{
    r->buf[r->head & r->mask] = w;
    r->head++;
}

static uint32_t rec__room(const rec_ring *r)   /* words the ring can take before a locked capture */
{
    return r->locked ? r->mask + 1u - (r->head - r->lock) : 0xFFFFFFFFu;
}

void rec_put(rec_ring *r, uint32_t now_ms, uint8_t status, uint8_t d1, uint8_t d2)
{
    uint32_t gap = 0;
    if (status < 0x80u || status >= 0xF0u)
        return;
    if (rec__room(r) < 4u) {             /* (a time word or two and the event) */
        r->full = 1;
        return;
    }
    if (r->started)
        gap = now_ms - r->last_ms;
    if (r->sleep_ms && gap > r->sleep_ms)
        gap = r->sleep_ms;
    r->started = 1;
    r->last_ms = now_ms;
    while (gap >= 255u) {
        uint32_t g = gap > 0xFFFFFFu ? 0xFFFFFFu : gap;
        rec__push(r, (g >> 16) << 24 | (g & 0xFFFFu)); /* a time word: status 0 */
        gap -= g;
    }
    rec__push(r, rec__make(gap, status, d1, d2));
}

uint32_t rec_count(const rec_ring *r) { return r->head <= r->mask ? r->head : r->mask + 1u; }

uint32_t rec_span_ms(const rec_ring *r, uint32_t now_ms)
{
    uint32_t n = rec_count(r), i, t = 0;
    if (!n)
        return 0;
    for (i = r->head - n + 1u; i != r->head; i++) /* the oldest word's own dt reaches before the history */
        t += rec__word_dt(r->buf[i & r->mask]);
    t += now_ms - r->last_ms > r->sleep_ms && r->sleep_ms ? r->sleep_ms : now_ms - r->last_ms;
    return t;
}

int rec_sleeping(const rec_ring *r, uint32_t now_ms) { return r->sleep_ms && now_ms - r->last_ms > r->sleep_ms; }

/* ---------------------------------------------------------- capture --- */
typedef struct {
    uint8_t st[REC_MAX_HELD], d1[REC_MAX_HELD], d2[REC_MAX_HELD];
    uint32_t n;
} rec__held_set;

static void rec__held_note(rec__held_set *h, uint32_t st, uint32_t d1, uint32_t d2)
{
    uint32_t ch = st & 0x0Fu, i;
    int on = (st & 0xF0u) == 0x90u && d2;
    for (i = 0; i < h->n; i++)
        if ((h->st[i] & 0x0Fu) == ch && h->d1[i] == d1)
            break;
    if (i < h->n && !on) { /* released: the last one takes its place */
        h->n--;
        h->st[i] = h->st[h->n], h->d1[i] = h->d1[h->n], h->d2[i] = h->d2[h->n];
    } else if (on && (i < h->n || h->n < REC_MAX_HELD)) {
        if (i == h->n)
            h->n++;
        h->st[i] = (uint8_t)(0x90u | ch), h->d1[i] = (uint8_t)d1, h->d2[i] = (uint8_t)d2;
    }
}

static void rec__held_ctl(rec__held_set *h, uint32_t st, uint32_t d1, uint32_t d2)
{
    uint32_t i, kind = st & 0xF0u;
    for (i = 0; i < h->n; i++)
        if (h->st[i] == st && (kind != 0xB0u || h->d1[i] == d1))
            break;
    if (i == h->n) {
        if (h->n == REC_MAX_HELD)
            return;
        h->n++;
    }
    h->st[i] = (uint8_t)st, h->d1[i] = (uint8_t)d1, h->d2[i] = (uint8_t)d2;
}

static void rec__track(rec__held_set *notes, rec__held_set *ctls, uint32_t w)
{
    uint32_t st = W_ST(w), kind = st & 0xF0u;
    if (st == REC_TIME)
        return;
    if (kind == 0x80u || kind == 0x90u)
        rec__held_note(notes, st, W_D1(w), W_D2(w));
    else if (kind == 0xB0u || kind == 0xC0u || kind == 0xD0u || kind == 0xE0u)   /* (0xC0: the sound, 0.20) */
        rec__held_ctl(ctls, st, W_D1(w), W_D2(w));
}

void rec_unlock(rec_ring *r) { r->locked = r->full = 0; }

uint32_t rec_word(const rec_take *k, uint32_t i)
{
    uint32_t w;
    if (i < k->npre)
        return k->pre[i];
    i -= k->npre;
    if (!k->ring)
        return k->flat[i];
    w = k->ring->buf[(k->start + i) & k->ring->mask];
    return i ? w : (W_ST(w) == REC_TIME ? 0u : w & 0x00FFFFFFu);   /* the capture starts on its first event */
}

/* the take from the history's word start to its head: what sounds at start as its prefix; t, the time of its
 * end; last_t, of its last event; the count of notes still held at its end */
static uint32_t rec__build(rec_ring *r, uint32_t start, rec_take *take, uint32_t *t_end, uint32_t *last_end, int trim);

uint32_t rec_capture(rec_ring *r, uint32_t now_ms, uint32_t gap_ms, rec_take *take)
{
    uint32_t n = rec_count(r), oldest = r->head - n, start = oldest, i, t, last_t, held;
    rec_unlock(r);
    if (!n)
        return 0;
    if (gap_ms) { /* the most recent silence of gap_ms or more, before the last event */
        uint32_t run = 0, ev = r->head; /* ev: the event the time words before it lead to */
        for (i = r->head; i-- != oldest + 1u;) {
            uint32_t w = r->buf[i & r->mask];
            if (W_ST(w) == REC_TIME)
                run += W_GAP(w);
            else if ((W_ST(w) & 0xF0u) == 0xC0u)   /* (a change of sound breaks no silence: it goes in the prefix) */
                run += W_DT(w);
            else
                ev = i, run = W_DT(w);
            if (run >= gap_ms && ev != r->head) {
                start = ev;
                break;
            }
        }
    }
    /* (0.20) it starts on its first event that is not a change of sound: those before it go in the prefix (the
     * latest), so a change of sound just before a phrase adds no silence ahead of it */
    while (start != r->head && (W_ST(r->buf[start & r->mask]) == REC_TIME || (W_ST(r->buf[start & r->mask]) & 0xF0u) == 0xC0u))
        start++;
    held = rec__build(r, start, take, &t, &last_t, 1);
    if (!take->nring) {                  /* (changes of sound only: nothing played) */
        take->count = 0;
        return 0;
    }
    /* notes still held at the press last until the press; otherwise the take ends on its last event */
    {
        uint32_t tail = now_ms - r->last_ms;
        if (r->sleep_ms && tail > r->sleep_ms)
            tail = r->sleep_ms;
        take->duration_ms = held ? t + tail : last_t;
    }
    r->lock = start;
    r->locked = 1;
    return take->count;
}

uint32_t rec_mark(rec_ring *r, uint32_t now_ms)
{
    uint32_t gap = r->started && (int32_t)(now_ms - r->last_ms) > 0 ? now_ms - r->last_ms : 0;
    if (rec__room(r) < 2u) {
        r->full = 1;
        return r->head;
    }
    if (gap > 0xFFFFFFu)
        gap = 0xFFFFFFu;
    if (!r->started || gap)              /* (an event already after now_ms: the mark goes with it) */
        r->last_ms = now_ms;
    r->started = 1;
    rec__push(r, (gap >> 16) << 24 | (gap & 0xFFFFu));   /* a time word, even a short gap */
    return r->head - 1u;
}

uint32_t rec_mark_splice(rec_ring *r, uint32_t now_ms, const rec_take *take, uint32_t n, uint32_t at_ms)
{
    uint32_t i, t = 0, m, gap;
    if (n > take->count)
        n = take->count;
    if (rec__room(r) < n + 8u) {         /* (the mark, the words, the time words to at_ms, and room after) */
        r->full = 1;
        return r->head;
    }
    m = rec_mark(r, now_ms);
    for (i = 0; i < n; i++) {
        uint32_t w = rec_word(take, i);
        t += rec__word_dt(w);
        rec__push(r, w);
    }
    for (gap = at_ms > t ? at_ms - t : 0u; gap;) {   /* to the pass's time now: the next event's dt counts from now_ms */
        uint32_t g = gap > 0xFFFFFFu ? 0xFFFFFFu : gap;
        rec__push(r, (g >> 16) << 24 | (g & 0xFFFFu));
        gap -= g;
    }
    return m;
}

uint32_t rec_capture_from(rec_ring *r, uint32_t start, uint32_t duration_ms, rec_take *take)
{
    uint32_t n = rec_count(r), t, last_t;
    if (!n || r->head - start > n || r->head == start)
        return 0;
    rec_unlock(r);
    rec__build(r, start, take, &t, &last_t, 0);   /* (a layer: its pass's length, whatever comes last) */
    take->duration_ms = duration_ms;
    r->lock = start;
    r->locked = 1;
    return take->count;
}

static uint32_t rec__build(rec_ring *r, uint32_t start, rec_take *take, uint32_t *t_end, uint32_t *last_end, int trim)
{
    uint32_t n = rec_count(r), oldest = r->head - n, i, out, t, last_t;
    rec__held_set pre_n, pre_c, end_n;
    mvane_zero(&pre_n, sizeof pre_n);    /* what sounds at the start */
    mvane_zero(&pre_c, sizeof pre_c);
    for (i = oldest; i != start; i++)
        rec__track(&pre_n, &pre_c, r->buf[i & r->mask]);
    out = 0;
    for (i = 0; i < pre_c.n; i++)
        take->pre[out++] = rec__make(0, pre_c.st[i], pre_c.d1[i], pre_c.d2[i]);
    for (i = 0; i < pre_n.n; i++)
        take->pre[out++] = rec__make(0, pre_n.st[i], pre_n.d1[i], pre_n.d2[i]);
    take->npre = out;
    take->ring = r;
    take->flat = 0;
    take->start = start;
    take->nring = r->head - start;
    take->count = take->npre + take->nring;
    mvane_zero(&end_n, sizeof end_n);
    for (i = 0; i < pre_n.n; i++)
        rec__held_note(&end_n, pre_n.st[i], pre_n.d1[i], pre_n.d2[i]);
    t = last_t = 0;
    {
        uint32_t last_i = 0, pcs = 0, pcs_in = 0;   /* past the last event that is not a change of sound; the changes
                                                     * of sound in it, and before that event */
        for (i = 0; i < take->nring; i++) {
            uint32_t w = rec_word(take, take->npre + i);
            t += rec__word_dt(w);
            if (W_ST(w) != REC_TIME) {
                if ((W_ST(w) & 0xF0u) != 0xC0u)
                    last_t = t, last_i = i + 1u, pcs_in = pcs;
                else
                    pcs++;
                rec__track(&end_n, &pre_c, w);
            }
        }
        if (trim && !end_n.n)            /* nothing held at the end: it ends on its last note (a change of sound after it,
                                          * the next take's) */
            take->nring = last_i, pcs = pcs_in;
        if (!pcs) {                      /* no change of sound in it: it plays through the sound set, whatever it is
                                          * (its own sound in the prefix only for a take that changes sound) */
            uint32_t k, w2 = 0;
            for (k = 0; k < take->npre; k++)
                if ((W_ST(take->pre[k]) & 0xF0u) != 0xC0u)
                    take->pre[w2++] = take->pre[k];
            take->npre = w2;
        }
        take->count = take->npre + take->nring;
    }
    *t_end = t, *last_end = last_t;
    return end_n.n;
}

/* ------------------------------------------------------------- files --- */
uint32_t rec_file_size(const rec_take *take) { return 4u * (REC_HEAD_WORDS + take->count); }

void rec_file_head(const rec_take *take, uint32_t head[REC_HEAD_WORDS])
{
    head[0] = REC_MAGIC;
    head[1] = 1u;
    head[2] = take->count;
    head[3] = take->duration_ms;
}

static uint32_t rec__le32(const uint8_t *b) { return b[0] | (uint32_t)b[1] << 8 | (uint32_t)b[2] << 16 | (uint32_t)b[3] << 24; }

int rec_load(rec_take *take, const uint8_t *bytes, uint32_t n)
{
    uint32_t count;
    if (n < 4u * REC_HEAD_WORDS || rec__le32(bytes) != REC_MAGIC || rec__le32(bytes + 4) != 1u)
        return -1;
    count = rec__le32(bytes + 8);
    if (n < 4u * (REC_HEAD_WORDS + count) || ((uintptr_t)bytes & 3u))
        return -1;
    take->npre = take->nring = take->start = 0;
    take->ring = 0;
    take->flat = (const uint32_t *)(const void *)(bytes + 4u * REC_HEAD_WORDS);
    take->count = count;
    take->duration_ms = rec__le32(bytes + 12);
    return 0;
}

uint32_t rec_crc32(uint32_t c, const uint8_t *p, uint32_t n)
{
    static const uint32_t T[16] = {
        0x00000000u, 0x1DB71064u, 0x3B6E20C8u, 0x26D930ACu, 0x76DC4190u, 0x6B6B51F4u, 0x4DB26158u, 0x5005713Cu,
        0xEDB88320u, 0xF00F9344u, 0xD6D6A3E8u, 0xCB61B38Cu, 0x9B64C2B0u, 0x86D3D2D4u, 0xA00AE278u, 0xBDBDF21Cu};
    c = ~c;
    while (n--) {
        c ^= *p++;
        c = (c >> 4) ^ T[c & 15u];
        c = (c >> 4) ^ T[c & 15u];
    }
    return ~c;
}

/* ------------------------------------------------------------ player --- */
void rec_play_start(rec_player *p, const rec_take *take, uint32_t now_ms)
{
    mvane_zero(p, sizeof *p);
    p->take = take;
    p->start_ms = now_ms;
    p->playing = take && take->count;
}

static void rec__release_all(rec_player *p, rec_emit_fn emit, void *ctx)
{
    uint32_t ch, note;
    for (ch = 0; ch < 16u; ch++)
        for (note = 0; note < 128u; note++)
            if (p->held[ch][note >> 3] >> (note & 7u) & 1u)
                emit(ctx, (uint8_t)(0x80u | ch), (uint8_t)note, 0);
    mvane_zero(p->held, sizeof p->held);
}

int rec_play_poll(rec_player *p, uint32_t now_ms, rec_emit_fn emit, void *ctx)
{
    uint32_t elapsed = now_ms - p->start_ms;
    const rec_take *k = p->take;
    if (!p->playing)
        return 0;
    while (p->pos < k->count) {
        uint32_t w = rec_word(k, p->pos), st = W_ST(w), due = p->t_ms + rec__word_dt(w);
        if (due > elapsed)
            break;
        p->t_ms = due;
        p->pos++;
        if (st == REC_TIME)
            continue;
        if ((st & 0xF0u) == 0x90u || (st & 0xF0u) == 0x80u) {
            uint32_t ch = st & 0x0Fu, note = W_D1(w);
            if ((st & 0xF0u) == 0x90u && W_D2(w))
                p->held[ch][note >> 3] |= (uint8_t)(1u << (note & 7u));
            else
                p->held[ch][note >> 3] &= (uint8_t)~(1u << (note & 7u));
        }
        emit(ctx, (uint8_t)st, (uint8_t)W_D1(w), (uint8_t)W_D2(w));
    }
    if (p->pos >= k->count && elapsed >= k->duration_ms) {
        rec__release_all(p, emit, ctx);
        p->playing = 0;
    }
    return p->playing;
}

void rec_play_stop(rec_player *p, rec_emit_fn emit, void *ctx)
{
    if (p->playing)
        rec__release_all(p, emit, ctx);
    p->playing = 0;
}
